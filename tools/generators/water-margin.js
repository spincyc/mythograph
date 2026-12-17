// node tools/generators/water-margin.js [data/water-margin-...]
// Line numbers count the Gutenberg header and blank lines, starting at one.
// The plate supplies the intact inscription. Match it by rank, never by
// splitting off the last two characters of a name.
const path = require("node:path");
const fs = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { group, shape, line, place, smooth, box, ring, times, ground, hachures, arrow } = require("../kit/shapes");
const F = require("../kit/figures");
const { panel } = require("../kit/map");
const plate = require("../../data/plates/sacred.json")["water-margin"];
const groupId = "water-margin", title = "Water Margin", sources = plate.sources.map(s => s[1]);
const common = { companion: groupId, title, author: "Attributed to Shi Nai’an",
  category: "Classical & mythic", sources, preview: [0, 0, 1400, 960] };
const red = "#97382c", blue = "#2d6486", green = "#206658", gold = "#955807";
const books = (routes = []) => [{ title, sources, limits: "The Chinese text has a prologue and seventy chapters. Line numbers include the Gutenberg header. Lu’s dream supplies no death dates. This reading ends when Lu wakes to the plaque.", routes }];
const cite = (locator, note) => ({ locator, note, refs: [0] });
const chapter = (n, lines) => (n ? "Ch. " + n : "Prologue") + " · L" + lines;
const outline = pts => "M" + pts.map(p => p.map(v => Math.round(v * 10) / 10).join(" ")).join("L") + "Z";

// The cited passages all belong to the Chinese witness linked at index zero.
// Keep the text URL available on its own, then index the relevant chapters
// locally for each sheet. A route can draw on several passages.
function write({ anchors, citations = [], ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
  const bibliography = [...sources, ...citations.map(([ch, lines, scene]) =>
    "Shi Nai’an (attrib.), Water Margin, Gutenberg 23863, Chinese · " + chapter(ch, lines) + " · " + scene)];
  const references = locator => {
    const chapters = new Set([...locator.matchAll(/Ch\. (\d+)|Prologue/g)].map(m => Number(m[1] || 0)));
    return [0, ...citations.flatMap(([ch], i) => chapters.has(ch) ? [sources.length + i] : [])];
  };
  const g = sheet.geography;
  g.sources = bibliography;
  for (const entry of [...(g.nodes || []), ...(g.vignettes || []), ...(g.spec || []), ...(g.events || []), ...(g.links || [])]) {
    if (entry.locator) entry.refs = references(entry.locator);
  }
  for (const book of sheet.books) {
    if (book.routes.length) book.sources = bibliography;
    for (const route of book.routes) {
      if (g.chart === "timeline") {
        const locators = route.stops.map(name => g.events.find(e => e.name === name).locator);
        route.refs = references(locators.join(" · "));
        continue;
      }
      if (!route.visits) continue;
      for (const visit of route.visits) visit.refs = references(visit.locator);
      route.refs = [...new Set(route.visits.flatMap(v => v.refs))];
    }
  }
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit checks numerical coordinates. Keep named positions in the
    // finished map so subsequent moves carry the passage endpoints too.
    const keys = new Map(Object.entries(anchors).map(([k, v]) => [v, k]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const spot of Object.values(sheet.places.settlements)) spot.at = keys.get(spot.at);
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec);
  if (bytes >= plateLimit({ geography: { ...sheet.geography, ...sheet.scene } })) throw Error(sheet.id);
  console.log(sheet.id, bytes);
}

// Personal names read from the paired lines of chapter 70. Preserve the
// printed forms, including 彭圯 and 單廷珪, in each rank's own note.
const names = [
  "Song Jiang", "Lu Junyi", "Wu Yong", "Gongsun Sheng", "Guan Sheng", "Lin Chong",
  "Qin Ming", "Huyan Zhuo", "Hua Rong", "Chai Jin", "Li Ying", "Zhu Tong",
  "Lu Zhishen", "Wu Song", "Dong Ping", "Zhang Qing", "Yang Zhi", "Xu Ning",
  "Suo Chao", "Dai Zong", "Liu Tang", "Li Kui", "Shi Jin", "Mu Hong",
  "Lei Heng", "Li Jun", "Ruan Xiao’er", "Zhang Heng", "Ruan Xiaowu", "Zhang Shun",
  "Ruan Xiaoqi", "Yang Xiong", "Shi Xiu", "Xie Zhen", "Xie Bao", "Yan Qing",
  "Zhu Wu", "Huang Xin", "Sun Li", "Xuan Zan", "Hao Siwen", "Han Tao",
  "Peng Yi", "Shan Tinggui", "Wei Dingguo", "Xiao Rang", "Pei Xuan", "Ou Peng",
  "Deng Fei", "Yan Shun", "Yang Lin", "Ling Zhen", "Jiang Jing", "Lü Fang",
  "Guo Sheng", "An Daoquan", "Huangfu Duan", "Wang Ying", "Hu Sanniang", "Bao Xu",
  "Fan Rui", "Kong Ming", "Kong Liang", "Xiang Chong", "Li Gun", "Jin Dajian",
  "Ma Lin", "Tong Wei", "Tong Meng", "Meng Kang", "Hou Jian", "Chen Da",
  "Yang Chun", "Zheng Tianshou", "Tao Zongwang", "Song Qing", "Yue He", "Gong Wang",
  "Ding Desun", "Mu Chun", "Cao Zheng", "Song Wan", "Du Qian", "Xue Yong",
  "Shi En", "Li Zhong", "Zhou Tong", "Tang Long", "Du Xing", "Zou Yuan",
  "Zou Run", "Zhu Gui", "Zhu Fu", "Cai Fu", "Cai Qing", "Li Li",
  "Li Yun", "Jiao Ting", "Shi Yong", "Sun Xin", "Gu Dasao", "Zhang Qing",
  "Sun Erniang", "Wang Dingliu", "Yu Baosi", "Bai Sheng", "Shi Qian", "Duan Jingzhu",
];
const inscription = plate.events.filter(e => e[1].startsWith("Rank "));
const chairs = chapter(40, "9795–9807");
const left = [6, 21, 27, 29, 31, 83, 82, 92, 106];
const right = [9, 7, 38, 20, 22, 26, 24, 28, 30, 50, 54, 55, 46, 58, 84, 66, 80, 96, 48, 53, 68, 69, 67, 99, 71, 74, 75];
function roll() {
  const spec = [];
  const put = m => spec.push(m);
  const item = (id, name, locator, note) => ({ id, name, ...cite(locator, note), books: [title] });
  const words = (x, y, text, size, style = "label", tint) => put({ mark: "text", at: [x, y], text, size, style, tint });
  const card = (x, y, w, h, title, text, size, evidence, extra) =>
    put({ mark: "card", box: [x - w / 2, y - h / 2, w, h], title, text, size, shape: "plain", ...evidence, ...extra });
  const ruled = (points, weight = 1, tint) => put({ mark: "rule", points, weight, tint });
  const ornament = (pts, tint, weight, fill) => put({ mark: "shape", path: outline(pts), tint, fill, weight });

  // Three people from the four chairs reappear on the stone. The others
  // seated to left and right retain their marks across both faces.
  card(219, 212, 352, 65, "35  ·  A night as a guest", "Song leaves with his escort", 26,
    item("guest", "Song Jiang refuses to stay", chapter(35, "8363–8385"),
      "Song keeps his escorts close and refuses to take off his cangue. Chao Gai can win one night from him. In the morning Song obeys his father and goes on to Jiangzhou."));
  ruled([[51, 261], [391, 261]]);
  words(221, 295, "40  ·  Four chairs", 19, "heading");
  for (const [x, tint] of [[133, "ink"], [306, "red"]]) {
    for (const s of F.chair(x, 401, { scale: 6, flip: x > 200 }).structures) ornament(s.points, tint, 2, tint);
  }
  card(132, 434, 156, 52, "1  Chao Gai", "He offers his chair", 24,
    item("chao", "Chao Gai sits first", chairs, "Chao says he owes his life to Song. Song insists that Chao, the elder by ten years, keep the first chair."));
  card(306, 434, 160, 54, "2  Song Jiang", "He accepts second", 23,
    item("second", "Song Jiang sits second", chairs, "Song has chosen to come back to Liangshan. This time he refuses only the first chair."),
    { shape: "box", weight: 2.8, tint: "red" });
  card(220, 493, 350, 40, "3  Wu Yong    ·    4  Gongsun Sheng", undefined, 20,
    item("advisers", "Third and fourth chairs", chairs, "Wu Yong and Gongsun Sheng take the next two places. Both keep their numbers on the stone."));
  const wing = (x, label, count, tint, id, note) => {
    card(x, 555, 162, 56, label, count, 22, item(id, label, chairs, note),
      { shape: id === "left" ? "round" : "box", tint, weight: 2 });
  };
  wing(131, "Veterans", "9 on the left", "teal", "left", "Lin Chong heads the left side. Song postpones a reckoning of merit. Find these nine again by their round frames.");
  wing(310, "Newcomers", "27 on the right", "blue", "right", "Hua Rong heads the right side. Their square frames on both faces of the stone show how far the newcomers spread.");
  ruled([[51, 613], [391, 613]]);
  card(220, 655, 345, 63, "59  ·  An acting chief", "Lin and Wu lead Song to the chair", 26,
    item("acting", "Song takes the first chair for now", chapter(59, "14339–14372"),
      "Chao dies asking that whoever captures his killer take charge. Song agrees to preside while the company waits. He renames the assembly hall the Hall of Loyalty."));
  // Chao’s tablet stands outside the numbered field.
  ornament([[66, 835], [66, 738], [72, 728], [89, 721], [106, 728], [112, 738], [112, 835]], "ink", 2, "gold");
  ornament(box(54, 835, 70, 10), "ink", 2, "ink");
  ruled([[89, 741], [89, 815]], 4, "ink");
  card(267, 765, 242, 100, "Chao’s tablet", "In the main hall", 30,
    item("memorial", "A place apart for Chao", chapter(70, "16794–16804"),
      "Chao’s memorial tablet has its place in the main hall. No number on the stone belongs to him."));
  words(266, 837, "Outside the roll", 23, "caption");
  ruled([[431, 51], [431, 351]], 1.4);
  ruled([[431, 395], [431, 905]], 1.4);

  words(893, 74, "70  ·  Two faces of the stone", 21, "heading");
  card(894, 131, 610, 78, "Song Jiang heads the 108", "He Xuantong reads the writing. Xiao Rang copies it.", 43,
    item("copy", "The writing on the stone", chapter(70, "16669–16684, 16794–16797"),
      "The Daoist identifies thirty-six lines on the front and seventy-two on the back. Song tells the company that Heaven has fixed the order."));
  for (const [cx, width, heading, tint] of [[653, 378, "Front  ·  36", "red"], [1110, 464, "Back  ·  72", "ink"]]) {
    const l = cx - width / 2, r = cx + width / 2;
    const top = [[l, 823], [l, 282], [l + 24, 266], [l + 38, 234], [cx - 62, 224],
      [cx - 36, 203], [cx + 36, 203], [cx + 62, 224], [r - 38, 234], [r - 24, 266], [r, 282], [r, 823]];
    ornament(top, tint, 3.1);
    ruled([[l + 10, 811], [l + 10, 290], [l + 34, 272], [l + 46, 245],
      [cx - 56, 234], [cx - 29, 214], [cx + 29, 214], [cx + 56, 234], [r - 46, 245], [r - 34, 272], [r - 10, 290], [r - 10, 811], [l + 10, 811]], 1, tint);
    words(cx, 276, heading, 27, "label", tint);
    ruled([[l + 52, 291], [r - 52, 291]], 1, tint);
    ornament(box(l - 7, 823, width + 14, 12), tint, 2, tint);
  }
  // Read the appointment notice in its own order. Rank keys distinguish the
  // two Zhang Qing entries (張清 and 張青) without guessing at name length.
  const offices = [
    ["16825", "Joint commander of Liangshan", [1, 2]],
    ["16827", "Strategist for confidential affairs", [3, 4]],
    ["16827–16828", "Adviser on military affairs", [37]],
    ["16830", "Keeper of funds and provisions", [10, 11]],
    ["16832–16833", "One of the Five Tiger Generals of cavalry", [5, 6, 7, 8, 15]],
    ["16835–16836", "Cavalry vanguard commander", [9, 18, 17, 19, 16, 12, 23, 24]],
    ["16838–16841", "Cavalry officer on distant patrol", [38, 39, 40, 41, 42, 43, 44, 45, 48, 49, 50, 67, 72, 73, 51, 87]],
    ["16843–16844", "Infantry commander", [13, 14, 21, 25, 22, 36, 32, 33, 34, 35]],
    ["16846–16849", "Infantry officer", [61, 60, 64, 65, 84, 85, 80, 86, 74, 82, 83, 90, 91, 78, 79, 98, 99]],
    ["16851–16852", "Commander in the four water camps", [26, 28, 30, 27, 29, 31, 68, 69]],
    ["16854", "News and guests at the east inn", [100, 101]],
    ["16854–16855", "News and guests at the west inn", [102, 103]],
    ["16855", "News and guests at the south inn", [92, 89]],
    ["16855–16856", "News and guests at the north inn", [96, 104]],
    ["16858", "Chief of intelligence", [20]],
    ["16860–16861", "Courier of military secrets", [77, 107, 108, 106]],
    ["16863", "Mounted guard at headquarters", [54, 55]],
    ["16865", "Foot guard at headquarters", [62, 63]],
    ["16867", "Executioner", [94, 95]],
    ["16869", "Mounted scout for the armies", [58, 59]],
    ["16871", "Military orders and dispatches", [46]],
    ["16871–16872", "Rewards and punishments", [47]],
    ["16872", "Accounts for money and grain", [53]],
    ["16872–16873", "Warship construction", [70]],
    ["16873", "Tallies and seals", [66]],
    ["16873–16874", "Banners and uniforms", [71]],
    ["16874", "Veterinary care of horses", [57]],
    ["16874–16875", "Medical and surgical care", [56]],
    ["16875", "Weapons and ironwork", [88]],
    ["16875–16876", "Artillery manufacture", [52]],
    ["16876", "Building and repairs", [97]],
    ["16876", "Butchering cattle, horses and other livestock", [81]],
    ["16877", "Arrangement of feasts", [76]],
    ["16877", "Wine and vinegar supplies", [93]],
    ["16877–16878", "Construction of Liangshan’s walls", [75]],
    ["16878", "Bearer of the commander’s flag", [105]],
  ];
  const duty = new Map();
  for (const [lines, office, ranks] of offices) for (const rank of ranks) {
    if (duty.has(rank)) throw Error("Duplicate appointment for rank " + rank);
    duty.set(rank, { lines, office });
  }
  const citations = [
    [10, "2521–2539", "Lin Chong’s first appearance in the hall"],
    [11, "2644–2650", "A confirmed place after Yang Zhi leaves"],
    [19, "4318–4347", "The first four under Chao Gai"],
    [35, "8319–8323, 8363–8385", "Song’s brother and the refusal to stay"],
    [40, "9795–9807", "Four chairs, nine veterans and twenty-seven newcomers"],
    [49, "12098–12104", "Wang Ying and Hu Sanniang at the wedding feast"],
    [59, "14339–14372", "The last wish and the acting chief"],
    [61, "14672–14689, 14707–14714", "A captive’s answer and a false report about second place"],
    [67, "16255–16278", "Song proposes Lu and the chiefs protest"],
    [70, "16669–16804, 16820–16883", "The two faces of the stone, Chao’s tablet and the appointment notice"],
  ];
  const episodes = {
    1: ["The visitor who kept his cangue on took the first chair provisionally. Now Song calls this order Heaven’s own.",
      chapter(35, "8366–8377"), chapter(59, "14353–14372"), chapter(70, "16794–16797")],
    2: ["Below the barriers Song kneels first. Lu kneels as a captive and refuses first place in the hall. His bow gives no proof of consent.",
      chapter(61, "14672–14689")],
    3: ["Wu Yong once took second under Chao. He later proposes Song first and Lu second, after falsely claiming that Lu had taken second.",
      chapter(19, "4330–4334"), chapter(61, "14707–14714"), chapter(67, "16255–16260")],
    4: ["Lin argues that the first three are like the legs of a tripod. Gongsun Sheng accepts third place under Chao.", chapter(19, "4334–4341")],
    6: ["Zhu Gui introduces Lin to Wang Lun. Lin takes fourth after Yang Zhi leaves and later seats Song first.",
      chapter(10, "2521–2539"), chapter(11, "2644–2650"), chapter(59, "14367")],
    13: ["Lu Zhishen threatens to break up the company if Song keeps standing on ceremony.", chapter(67, "16276–16277")],
    14: ["Wu Song questions whether officers with court commissions would defer to anyone but Song Jiang.", chapter(67, "16274–16275")],
    21: ["Liu Tang appeals to the intentions of the seven who first came up together. Why give way to a late arrival?", chapter(67, "16275–16276")],
    22: ["Li Kui invokes the risk he ran in Jiangzhou and threatens a violent split.", chapter(67, "16272–16274")],
    45: ["The appointment notice shortens Wei Dingguo’s epithet from 神火將軍 to 神火將.", chapter(70, "16839")],
    46: ["The man who copies the writing has his own place on the back.", chapter(70, "16794")],
    58: ["Song uses both 王矮虎 and Wang Ying’s name when arranging his marriage to Hu Sanniang.", chapter(49, "12098–12103")],
    59: ["Song calls her sister and praises her superior fighting skill when he gives her in marriage to Wang Ying. They serve together here.",
      chapter(49, "12100–12104")],
    76: ["Song’s younger brother stays home to care for their father. At Liangshan he arranges the feasts.", chapter(35, "8319–8323")],
    102: ["The innkeeper’s name is written 張青. The mounted officer at rank 16 is 張清.", chapter(70, "16698, 16835–16836")],
  };
  inscription.forEach(([locator, label, text, ref], i) => {
    const n = i + 1, front = n <= 36, pos = front ? i : i - 36, cols = front ? 6 : 8;
    const x = (front ? 653 : 1110) + (pos % cols - (cols - 1) / 2) * 54;
    const y = 328 + Math.floor(pos / cols) * 56;
    const seat = left.includes(n) ? "left" : right.includes(n) ? "right" : [1, 3, 4].includes(n) ? "chair" : "";
    const before = seat === "chair" ? "At the feast, chair " + (n === 1 ? 2 : n) + "." :
      seat ? "At the feast, " + (seat === "left" ? "a veteran on the left." : "a newcomer on the right.") : "";
    const extra = seat ? { tint: { left: "teal", right: "blue", chair: "red" }[seat],
      shape: seat === "left" ? "round" : "box", line: seat === "chair" ? "double" : "solid", weight: n === 1 ? 3.5 : 1.8 } : {};
    const star = label.split(" · ")[1], name = text.split(" · ")[1].slice(0, -1);
    const { lines, office } = duty.get(n);
    const [episode, ...scenes] = episodes[n] || [];
    const locators = [locator, ...(seat ? [chairs] : []), ...scenes, chapter(70, lines)];
    card(x, y, 50, 32, String(n), undefined, n === 106 ? 15 : n === 1 ? 22 : 20, {
      ...item("rank-" + n, "Rank " + n + " · " + names[i], locators.join(" · "),
        [(front ? "Front" : "Back") + " · " + star + name + ".", before, episode, "Appointment · " + office + "."].filter(Boolean).join(" ")),
      refs: [ref - 1],
    }, extra);
  });
  put({ mark: "link", from: "second", to: "rank-1", via: [[406, 434], [455, 328]], tint: "red", weight: 2.7, arrow: "end",
    ...item("change", "From second chair to first rank", chairs + " · " + chapter(59, "14360–14372") + " · " + chapter(70, "16684, 16794–16797"),
      "The change takes thirty chapters. Song accepts second beneath Chao, agrees to act as chief and finally reads his own priority as Heaven’s decision.") });
  ruled([[504, 656], [802, 656]], 1.2);
  words(653, 703, "1   Song Jiang", 34, "label", "red");
  words(653, 745, "2   Lu Junyi", 28);
  words(653, 783, "6   Lin Chong", 22, "caption");
  put({ mark: "key", at: [503, 852], columns: 3, width: 274, size: 19, items: [
    { text: "Double frame · chair", tint: "red", line: "double" },
    { text: "Round · veteran", tint: "teal", shape: "ring" },
    { text: "Square · newcomer", tint: "blue", shape: "square" },
  ] });
  words(893, 907, "Open a rank for the name and the duty assigned after the reading.", 20, "caption");
  return { ...common, citations, id: groupId, name: "Chair and stone",
    note: "How does a visitor who refuses to stay at Liangshan come to head its roll? Follow Song from the second chair to the double frame at number one. The other frames pick out the same people in chapter 40 and chapter 70. Plain numbers have no seat marked here. Read each face across, then down. Open a number for the star, epithet, name and later appointment. The outlines and spacing are symbolic.",
    geography: { chart: "diagram", archetype: "board", cartouche: [220, 96], spec }, books: books() };
}
write(roll());

// One step is one selected passage. Two speeches in the same exchange have
// separate positions. The breaks stand for intervening chapters.
function succession() {
  const events = [];
  const event = (id, name, track, ch, lines, note, kind = "milestone", narrativeRole = "main") => {
    const t = events.length + 1;
    const segment = ch < 34 ? "visitors" : ch < 46 ? "chairs" : ch < 59 ? "command" : ch < 67 ? "trust" : ch < 70 ? "contest" : "stone";
    events.push({ id, name, t, track, era: segment, segment, date: ch ? "Ch. " + ch : "Prologue", books: [title],
      readingOrder: t, kind, narrativeRole, major: true, ...cite(chapter(ch, lines), note) });
  };
  event("seal", "The broken seal", "company", 0, "209–225",
    "Hong has the stone raised. After the lights escape, the Daoist gives the count of the spirits once confined there, thirty-six and seventy-two. The division recurs at Liangshan.", "revelation", "prologue");
  event("fourth", "Lin’s chair", "claim", 10, "2534–2554, 2565–2568",
    "Wang Lun seats Lin Chong fourth, then offers him money to leave. To stay, Lin must bring a stranger’s head as proof of commitment.");
  event("admit", "Fourth after all", "company", 11, "2644–2650",
    "Only after Yang Zhi refuses to join does Wang Lun confirm Lin Chong as fourth among five chiefs. The seat offered to a visitor has become a place in the band.");
  event("warning", "A clerk’s warning", "song", 17, "3942–3950",
    "Song Jiang delays the arrest party and rides ahead to warn Chao Gai. Chao acknowledges a debt he can scarcely repay.");
  event("vacancy", "Lin refuses first", "claim", 18, "4290–4304",
    "Lin Chong kills Wang Lun after accusing him of driving away the very men who would strengthen the band. Wu Yong pulls up a chair for Lin. He refuses it.");
  event("host", "A guest made chief", "company", 19, "4318–4329",
    "Lin nominates Chao. Chao protests that a guest should never displace a host. Lin pushes him into the chair. In the hall the party seats him in the centre.");
  event("eleven", "Eleven places", "allies", 19, "4330–4347",
    "Wu Yong and Gongsun Sheng take second and third. Lin still ranks fourth. Eleven chiefs now have seats, with Zhu Gui last.");
  event("gold", "A bar of gold", "papers", 19, "4546–4564",
    "Chao sends Liu Tang with a letter of thanks and a hundred taels in gold. Song keeps the letter and one bar. When Liu fears punishment for returning the rest, Song writes him a reply to carry back.");
  event("discover", "The open pouch", "allies", 20, "4738–4745",
    "Yan Poxi shakes out the gold and unfolds the letter. Now she can prove Song has dealings with Liangshan. She puts the letter back in his pouch.");
  event("bargain", "Yan’s price", "claim", 20, "4771–4784",
    "In exchange for the letter Yan demands the whole gift. She refuses to believe a clerk could send gold back. Song asks for three days to sell his property and raise the money.");
  event("burn", "The letter burnt", "song", 20, "4786–4796",
    "Yan threatens to take her evidence to court. In the struggle for the pouch Song seizes a knife, kills her and burns Chao’s letter in the flame of the dying lamp.");
  event("letter", "His father lives", "papers", 34, "8243–8260",
    "The letter announcing his father’s death brings Song home. Song Taigong emerges from behind a screen and admits he ordered the lie to keep his son from joining outlaws.");
  event("orders", "His father’s warning", "claim", 35, "8313–8323",
    "On the day Song leaves under guard his father warns him against joining Liangshan. Song asks his brother to stay home and look after the old man.");
  event("visitor", "A night in a cangue", "song", 35, "8363–8383",
    "Song invokes his father’s orders. The most Chao can win is a night. Song keeps his cangue on and sits with the two guards.");
  event("exile", "Jiangzhou", "song", 36, "8692–8708",
    "Song takes a boat with his escorts and reaches the city where he must serve his sentence.");
  event("poem", "Signed at Xunyang", "song", 38, "9070–9086",
    "Song imagines coming back in triumph to read what he wrote in exile. He writes two pieces on a white wall, signing with his name and county. By morning he has forgotten the whole episode.");
  event("copy", "Copied verses", "papers", 38, "9095–9110",
    "Huang Wenbing reads the boast about outdoing Huang Chao as evidence of rebellion. He asks the server who wrote the verses, copies them and orders him to leave the writing on the wall.");
  event("confess", "A confession", "song", 38, "9181–9186",
    "Under torture Song admits to writing rebellious verse while drunk but denies further intent. He cannot walk to the condemned cell. Dai Zong sees that he is fed.");
  event("dispatch", "Birthday gifts", "papers", 38, "9190–9197, 9201–9206",
    "Prefect Cai sends Dai to the capital with birthday gifts and a family letter for his father. Huang has advised asking whether Song should travel to the capital alive or die in Jiangzhou.");
  event("plaque", "Dai’s badge", "allies", 38, "9240–9249",
    "Zhu Gui opens the letter at his inn and reads Song’s name. A badge slips into view as the servants carry the unconscious courier away. Recognising Dai Zong’s name, Zhu orders an antidote.");
  event("counter", "Wu’s plan", "claim", 38, "9273–9282",
    "Chao wants to march on Jiangzhou. Wu Yong proposes sending a forged answer ordering Song transferred to the capital. Once the prisoner is on the road, they can intercept him.");
  event("craft", "Two families seized", "company", 38, "9284–9289, 9340–9343",
    "Wu knows Xiao Rang can imitate Cai Jing’s handwriting. Xiao Rang and Jin Dajian give in and join the outlaws when they learn that their families have been carried up the mountain under false pretences.");
  event("answer", "Forgery", "papers", 38, "9345–9349",
    "Jin Dajian knows how to cut Cai Jing’s seals. He and Xiao Rang finish the answer together. The chiefs brief Dai Zong on the contents before he sets off.");
  event("error", "Too late for recall", "company", 39, "9365–9372",
    "Wu sees the mistake. A father writing to his son would hardly use a seal with his own personal name. Dai travels too fast for anyone to overtake him.");
  event("imprint", "The Hanlin seal", "papers", 39, "9394–9403",
    "The prefect trusts the handwriting. Huang notices a fresh seal impression. Its title dates from an earlier office and the personal name looks wrong for a family letter. He suggests questioning the courier.");
  event("porter", "Which gatekeeper?", "allies", 39, "9417–9434",
    "Dai thinks the porter had a beard. Cai says the old porter died years ago and that even a reply would have taken three days. Beaten, Dai admits he brought a forgery from Liangshan.");
  event("verdict", "Two sentences", "claim", 39, "9440–9442, 9464–9466",
    "The prefect wants both men executed before he sends his report. The charges read out at the scaffold link them both to Liangshan, Song through the verse and Dai through the letters.");
  event("rescue", "At the scaffold", "company", 39, "9483–9508",
    "The rescue party breaks in at the place of execution. The men Song refused to join come to save him.", "battle");
  event("invitation", "Four more guests", "song", 40, "9777–9794",
    "On his way back Song invites the four chiefs at Huangmen to join him. The parties land in groups at Jinsha.");
  event("elder", "Chao keeps first", "claim", 40, "9794–9800",
    "Chao wants Song to take his chair. Song calls him his senior by ten years and insists that he stay at the head.");
  event("second", "Song takes second", "song", 40, "9800–9807",
    "Song accepts the second place. He seats veterans to the left and newcomers to the right, deferring any comparison of merit.");
  event("family", "A family reunited", "company", 41, "10010–10021",
    "The father who warned Song away appears in the assembly hall. Song gives his companions the credit for bringing the family together.", "convergence");
  event("command", "Song leads", "song", 46, "11326–11338, 11345–11352",
    "Song stops Chao from executing Shi Xiu and Yang Xiong. Arguing that the chief should stay at Liangshan, Song takes the field against the Zhu himself.");
  event("welcome", "The gate opens", "allies", 49, "11995–12005, 12093–12096",
    "Sun Li blocks Zhu Hu at the bridge. The Sun brothers welcome Song inside the estate. Back on the mountain a feast celebrates twelve new leaders.", "battle");
  event("marriage", "A sister at the feast", "company", 49, "12098–12104",
    "Song calls Hu Sanniang his sister and fulfils a promise to find Wang Ying a wife. The narrator credits Song with loyalty while describing her inability to refuse.");
  event("recall", "Luo consents", "allies", 53, "12850–12855",
    "Master Luo teaches Gongsun Sheng how to aid Song and promises care for the disciple’s mother. With that assurance Gongsun leaves home again.");
  event("arrow", "A name on an arrow", "allies", 59, "14317–14329",
    "Chao falls in a volley. The men read Shi Wengong’s name on the poisoned arrow. The account of the ambush does not show whose hand drew the bow.", "battle");
  event("chao", "Chao’s last wish", "claim", 59, "14339–14342",
    "Chao says that whoever captures the man who shot him should be chief. He dies in front of the company.", "death");
  event("appeal", "No day without a chief", "company", 59, "14350–14361",
    "Lin Chong leads the appeal to Song. Wu Yong asks him to act until the condition can be met.");
  event("acting", "First for now", "song", 59, "14360–14372",
    "Song reserves the succession for whoever catches Shi Wengong. Lin and Wu lead him to the first chair. Song gives the hall a new name.");
  event("mission", "A plan to recruit Lu", "company", 60, "14411–14421, 14438–14449",
    "Wu Yong sets out for Daming with Li Kui. They will have to pass the gate in disguise.");
  event("dictation", "A blank wall", "papers", 60, "14482–14494",
    "In the guise of a fortune teller Wu dictates four lines for Lu to write on a white wall. The first begins with 盧. The closing pair speak of fate and how to escape disaster.");
  event("road", "Tai’an in prospect", "lu", 60, "14522–14528, 14561–14585",
    "Yan Qing warns that the road to Tai’an passes the marsh. Lu presses on and advertises his challenge to the band.");
  event("kneeling", "Song kneels first", "song", 61, "14672–14678",
    "Lu has been taken from the water and put in a sedan chair. Song comes to meet him, dismounts and kneels.");
  event("protest", "A captive replies", "lu", 61, "14678–14682",
    "Lu kneels and asks to die as a captive. They still have the three barriers to pass before they reach the hall. His kneeling leaves consent open.");
  event("offer", "A chair refused", "claim", 61, "14685–14689",
    "Only in the hall does Song invite Lu to take the first chair. Lu hears mockery in the invitation.");
  event("report", "A false second", "allies", 61, "14707–14714",
    "Wu Yong tells Lu’s steward Li Gu that his master has accepted the second chair. He sends him home to spread the news.");
  event("acrostic", "The four initials", "papers", 61, "14708–14713",
    "Wu quotes the verses to Li Gu. The first character here is 蘆 and the last two lines now speak of a sword and a beheading. Wu reads the initials as 盧俊義反, an accusation that Lu Junyi rebels.", "revelation");
  event("betrayal", "Yan Qing’s warning", "lu", 61, "14737–14749",
    "Lu leaves by Jinsha. Near the northern capital Yan Qing tells him that Li Gu repeated the story of the second chair and informed the authorities.");
  event("accused", "Second chair in court", "claim", 61, "14769–14775",
    "Liang asks why Lu joined the band and took the second chair. Lu says a false fortune teller tricked him and the band held him for more than two months. Liang treats the long stay as evidence against him.");
  event("testimony", "Li Gu testifies", "papers", 61, "14777–14785",
    "Li Gu cites the acrostic on the wall as proof. Lu’s wife fears punishment for the whole family. Both urge Lu to confess. Under the blows Lu says he will make a false confession.");
  event("arrows", "Two bolts", "allies", 61, "14886–14905",
    "Yan Qing shoots the two guards as they prepare to kill Lu. He argues that there is nowhere left for Lu to go except Liangshan.");
  event("leap", "The leap at Daming", "company", 61, "14971–14978",
    "Shi Xiu leaps down with a knife to rescue Lu at the scaffold. He cannot find the way out. The gates close behind them.", "battle");
  event("release", "A prison opened", "lu", 65, "15759–15765",
    "At the fire signal the rescue party breaks in. Chai Jin frees Lu and Shi Xiu from their cangues. This time the men leave the prison together.");
  event("capture", "Lu takes Shi alive", "lu", 67, "16242–16246",
    "Lu wounds Shi Wengong in the thigh, unhorses him and has him bound. The captive’s identity matters because of Chao’s last words.", "battle");
  event("terms", "Chao’s terms", "song", 67, "16255–16260",
    "Wu proposes Song first and Lu second. Song cites Chao’s instructions and insists Lu has earned the first place.");
  event("decline", "Lu declines again", "lu", 67, "16262–16271",
    "Lu says he scarcely deserves the last place. Song argues his case again and Lu bows, still refusing.");
  event("outcry", "The outcry", "claim", 67, "16270–16278",
    "Wu signals to the company. Li Kui, Wu Song, Liu Tang and Lu Zhishen speak up against the change.");
  event("lots", "Two cities by lot", "claim", 68, "16287–16293",
    "Song proposes that the first to take a city should lead. Lu says Song should remain chief. They draw lots anyway. Song draws Dongping and Lu draws Dongchang.");
  event("dongping", "Dongping taken", "song", 69, "16467–16478",
    "Song has already taken his city when Bai Sheng reports Lu’s two defeats. Song heads for Dongchang to help.");
  event("dongchang", "Dongchang", "allies", 69, "16599–16612",
    "After the Ruan brothers catch Zhang Qing in the water, Dongchang falls. Song breaks an arrow to bind the injured men against revenge on their new companion.");
  event("vet", "A horse doctor", "allies", 69, "16614–16620",
    "The newly accepted Zhang Qing recommends Huangfu Duan. Song invites him to join and the doctor agrees.");
  event("count", "108 before the stone", "company", 69, "16624–16629",
    "Before the ceremony Song counts the assembled chiefs. The company already numbers 108.", "convergence");
  event("prayer", "A pardon requested", "song", 70, "16637–16646",
    "Song proposes a service of thanksgiving. He wants a pardon from the court, prayers for Chao and rites for innocent victims. The request leaves the court’s answer open.");
  event("dig", "Fire under the altar", "allies", 70, "16664–16670",
    "A ball of fire vanishes into the ground south of the altar. At Song’s command the men dig and find a stone with writing they cannot read.", "revelation");
  event("reading", "Two faces read", "claim", 70, "16669–16684",
    "He Xuantong deciphers the writing and Xiao Rang copies it. The stone bears thirty-six names on the front and seventy-two on the back.", "revelation");
  event("first", "Song heads the roll", "song", 70, "16684, 16794–16797",
    "Song Jiang stands first and Lu Junyi second. Song tells the others that Heaven has fixed the order.");
  event("tablet", "Chao apart", "company", 70, "16800–16804",
    "Chao has a memorial tablet in the main hall. His name stands outside the roll.");
  event("duties", "Passes and camps", "papers", 70, "16806–16814, 16869–16877",
    "The appointments distribute the company among passes, land and water camps and other duties. Hu Sanniang and Wang Ying scout together. Song Qing oversees feasts.");
  event("oath", "The oath", "song", 70, "16884–16905",
    "The company kneels together. Song leads the oath in which they name Heaven and Earth as parents and take the stars as brothers.");
  event("dream", "A dream of execution", "lu", 70, "16907–16927",
    "Lu dreams the whole company condemned and executed. The judge in his dream refuses a pardon. The vision gives the 108 no dates of death.", "revelation", "vision");
  event("waking", "A plaque of peace", "lu", 70, "16926–16936",
    "Lu opens his eyes. A plaque promises peace under heaven. The closing verses turn to an image of settled life.", "milestone", "epilogue");

  const eras = [["visitors", "The first chairs"], ["chairs", "First and second"], ["command", "In command"],
    ["trust", "An acting chief"], ["contest", "The succession"], ["stone", "The inscription"]]
    .map(([id, label], i, list) => ({
      id, label, segment: id,
      t0: i ? events.find(e => e.segment === id).t - .5 : 0,
      t1: i === list.length - 1 ? events.length + 1 : events.find(e => e.segment === list[i + 1][0]).t - .5,
    }));
  const segments = eras.map(({ id, t0, t1 }, i) => ({ id, t0, t1, weight: t1 - t0, mode: "linear", breakAfter: i < 4 }));
  const tracks = [["claim", "Decisions", "Terms and offers", gold], ["song", "Song Jiang", "From second to first", red],
    ["company", "The company", "Word and deed", green], ["allies", "Allies and rivals", "Recruitment and war", "#71426b"],
    ["papers", "Written evidence", "Verses, seals and lists", "#6a6330"], ["lu", "Lu Junyi", "Captive and rival", blue]]
    .map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const find = id => events.find(e => e.id === id);
  const link = (from, to, label, note) => ({
    from, to, kind: "causal", label, note, books: [title], locator: find(from).locator + " · " + find(to).locator, refs: [0],
  });
  const links = [
    link("vacancy", "host", "Lin’s nominee", "Having refused the chair, Lin names Chao and presses him to take it."),
    link("gold", "discover", "A gift kept", "The packet Song takes home lets Yan identify Chao’s gift."),
    link("orders", "visitor", "Filial duty", "Song explains why he must go on."),
    link("dispatch", "plaque", "A message intercepted", "The address and the news about Song make Zhu stop and identify the courier."),
    link("imprint", "porter", "A test for Dai", "Huang suggests asking whom Dai spoke to in the capital. The prefect asks him to describe the gatekeeper."),
    link("elder", "second", "Seniority", "Song gives way to the older man."),
    link("appeal", "acting", "A temporary seat", "Lin and Wu lead him to the chair."),
    link("report", "betrayal", "A story carried home", "Li Gu repeats Wu Yong’s tale about the second chair. Yan Qing tells Lu how he used it."),
    link("capture", "terms", "Shi alive", "Song says Lu meets Chao’s condition."),
    link("lots", "dongping", "The first city", "The lots send Song to Dongping."),
    link("vet", "count", "A last recruit", "Song includes the horse doctor when he counts the assembled company."),
    link("reading", "first", "Heaven’s order", "Song invokes the reading to settle precedence."),
  ];
  const route = (name, note, ids) => ({ name, note, stops: ids.split(" ").map(id => find(id).name) });
  const routes = [
    route("The succession", "A first chair passes from Wang Lun to Chao Gai, then to an acting chief. Follow each test of the new chief’s right to keep it.",
      "vacancy host elder second command arrow chao appeal acting offer capture terms decline outcry lots dongping first"),
    route("Lu Junyi", "The second place first appears as a lie told to a servant. Follow Lu from the road to the plaque beyond the dream.",
      "mission road kneeling protest offer report betrayal arrows leap release capture terms decline lots first dream waking"),
    route("Lin Chong’s fourth chair", "A place offered at supper can still be withdrawn. Lin secures places for others and twice helps to install a chief.",
      "fourth admit vacancy host eleven appeal acting duties"),
    route("A debt to Song", "An arrest warning earns a debt. Trace the changing direction of rescue and hospitality between Chao and Song.",
      "warning gold discover bargain burn letter orders visitor exile rescue invitation elder second family"),
    route("Who can bring in a recruit?", "Chao almost executes two petitioners. Follow Song’s intervention and the different bargains that bring others to the mountain.",
      "command welcome marriage recall mission report release dongchang vet count"),
    route("A letter to his father", "A plea for instructions travels with a birthday gift. Follow the intercepted letter from Jiangzhou to Liangshan and its forged answer back to the prefect.",
      "confess dispatch plaque counter craft answer error imprint porter verdict rescue"),
    route("Who wrote these lines?", "Song signs his own work. Lu writes what a visitor tells him. Compare how each wall becomes evidence in court and how a third inscription settles their rank.",
      "poem copy confess verdict dictation offer report acrostic betrayal accused testimony dig reading first"),
    route("What does the stone settle?", "Start with the prologue’s two numbers. Compare the head count with the reading, then separate the oath from the sentence Lu dreams.",
      "seal eleven second count prayer dig reading first tablet duties oath dream waking"),
  ];
  const citations = [
    [0, "209–225", "Hong opens the chamber and hears the count"],
    [10, "2534–2554, 2565–2568", "A fourth chair and a condition"],
    [11, "2644–2650", "Yang Zhi’s departure and Lin Chong’s admission"],
    [17, "3942–3950", "Song warns Chao"],
    [18, "4290–4304", "Lin Chong removes Wang Lun and refuses his chair"],
    [19, "4318–4347, 4546–4564", "A guest is made chief and sends thanks to Song"],
    [20, "4738–4745, 4771–4796", "Yan Poxi finds the gold and Song burns the letter"],
    [34, "8243–8260", "The false report of a father’s death"],
    [35, "8313–8323, 8363–8383", "The injunction and the visit"],
    [36, "8692–8708", "Song reports for exile"],
    [38, "9070–9086, 9095–9110, 9181–9186, 9190–9197, 9201–9206, 9240–9249, 9273–9289, 9340–9349", "Two poems, a confession and a forged reply"],
    [39, "9365–9372, 9394–9403, 9417–9434, 9440–9442, 9464–9466, 9483–9508", "The seal betrays the forgery and both men face execution"],
    [40, "9777–9807", "New guests and a seating order"],
    [41, "10010–10021", "Reunion in the hall"],
    [46, "11326–11338, 11345–11352", "Song takes the expedition from Chao"],
    [49, "11995–12005, 12093–12104", "An opened gate and a marriage"],
    [53, "12850–12855", "Master Luo’s permission"],
    [59, "14317–14329, 14339–14372", "The arrow, the last wish and provisional rule"],
    [60, "14411–14421, 14438–14449, 14482–14494, 14522–14528, 14561–14585", "The fortune teller dictates four lines to Lu"],
    [61, "14672–14689, 14707–14714, 14737–14749, 14769–14785, 14886–14905, 14971–14978", "A refused offer, an acrostic and two rescue attempts"],
    [65, "15759–15765", "Lu and Shi Xiu leave prison"],
    [67, "16242–16246, 16255–16278", "The disputed prize"],
    [68, "16287–16293", "Lots for two cities"],
    [69, "16467–16478, 16599–16629", "Dongchang and the last recruits"],
    [70, "16637–16646, 16664–16684, 16794–16814, 16869–16936", "Service, inscription, assignments, oath and dream"],
  ];
  return { ...common, citations, id: groupId + "-timeline", name: "Who takes the chair?",
    note: "Read across in passage order. Lin Chong refuses first place after killing Wang Lun. At the feast Song gives way to Chao. Later he takes the chair on condition that he give it up. Follow Lu to see who fulfils the condition and who refuses the prize.",
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Selected passages · P for prologue", cartouche: [278, 39],
      chronology: { basis: "The prologue counts 36 and 72. Chapters 10–19 seat Lin and Chao. Chapters 35–41 bring the Songs together. Chapter 59 makes his first chair provisional. In 67 Lu captures Shi Wengong, yet in 70 Song heads the inscription.",
        uncertainty: "Each step is a selected passage. The breaks skip intervening chapters. Lu’s final vision belongs to the night of the oath. It supplies no later history for the band.", refs: [0] },
      scale: { unit: "passage", xLeft: 163, xRight: 1361, segments, breakGap: 24 }, eras, tracks, events, links,
      annotations: [{ at: [364, 820], width: 158, title: "A seat for a newcomer?", text: "In chapter 40 newcomers wait on the right for a reckoning of merit. A later arrival will have a claim on the first chair." },
        { at: [531, 820], width: 142, title: "Lu’s four lines", text: "Compare chapters 60 and 61. The verses Wu quotes as proof of treason differ from those he dictated." }],
      axis: { label: "Chapter", ticks: events.filter((e, i) => i === 0 || e.date !== events[i - 1].date)
        .map(e => ({ t: e.t, segment: e.segment, label: e.date === "Prologue" ? "P" : e.date.slice(4), major: true })) } },
    books: books(routes) };
}
write(succession());

// Each pair of rows is one generation of parents above their children.
// The gap between the Song brothers carries the adopted daughter's line
// into the second group. Zhu Biao's betrothal is distinct from marriage.
function kin() {
  const citations = [
    [17, "3892–3895", "The Song household at Yuncheng"],
    [34, "8239–8264", "A death notice and its author"],
    [35, "8313–8323, 8355–8385", "Parting instructions and a refusal"],
    [41, "10010–10056", "The reunion and the two petitions"],
    [42, "10065–10078, 10172–10195, 10202–10245", "Li Da disputes his brother’s claim and Li Kui crosses Yi Ridge"],
    [46, "11208–11215, 11418–11422", "The three estates and Zhu Biao’s betrothal"],
    [47, "11539–11553, 11587–11608", "The two captures and the order to send Hu Sanniang away"],
    [49, "11896–11909, 12002–12025, 12093–12104", "Hu Cheng’s bargain, the fall of the estates and the wedding"],
    [50, "12120–12128, 12155–12160, 12170–12197, 12199–12236", "The quarrel at the theatre and Zhu Tong’s release of Lei Heng"],
    [52, "12688–12712", "Li Kui forces Gongsun Sheng out of hiding"],
    [53, "12850–12855", "Luo promises care for the mother"],
    [70, "16684–16792, 16869–16905", "Star order, duties and the oath"],
  ];
  const nodes = [];
  const positions = {
    gongsun: [139, 159], "lei-mother": [333, 159], yuqiao: [506, 159],
    father: [700, 159], "song-mother": [893, 159], mother: [1152, 159],
    sheng: [139, 277], heng: [319, 277], xiuying: [474, 277], qing: [616, 277],
    jiang: [809, 277], kui: [1040, 277], da: [1250, 277],
    zhu: [292, 396], hu: [1086, 396],
    long: [125, 517], tiger: [292, 517], biao: [459, 517], sanniang: [700, 517], wang: [925, 517], cheng: [1191, 517],
  };
  const widths = { gongsun: 189, "lei-mother": 166, yuqiao: 149, father: 178, "song-mother": 156, mother: 207,
    sheng: 183, heng: 141, xiuying: 151, qing: 117, jiang: 156, kui: 160, da: 157 };
  const member = (id, generation, name, epithet, house, locator, note, rank) => {
    const locus = rank ? " · " + inscription[rank - 1][0] : "";
    const w = widths[id] ?? (generation === 0 ? 218 : house === "zhu" ? 146 : 177);
    nodes.push({ id, generation, at: positions[id], name, epithet, w, h: 70, house, size: 18,
      major: ["jiang", "father", "sanniang"].includes(id), solid: ["jiang", "sanniang"].includes(id), ...cite(locator + locus, note) });
  };
  member("gongsun", 0, "Gongsun’s mother", "At home in Jizhou", "gongsun", chapter(41, "10024–10029, 10037–10040") + " · " + chapter(52, "12691–12699"),
    "Gongsun Sheng says his mother loves quiet and could not bear a fright. When Song suggests bringing her to Liangshan, her son speaks for her. Later Li Kui frightens her at her own door.");
  member("lei-mother", 0, "Lei’s mother", "Food for her son", "lei", chapter(50, "12199–12206, 12219–12224"),
    "She comes twice with food. Outside the theatre she challenges the guards. In prison she asks Zhu Tong to save her son. If he can, she says, he will have given Lei Heng life a second time.");
  member("yuqiao", 0, "Bai Yuqiao", "On stage", "bai", chapter(50, "12155–12160, 12186–12191, 12225–12227"),
    "His daughter supports him with her singing and dancing. At first it is his own injuries that he records in a complaint. Later he presses the magistrate to make Lei Heng pay for her death with his life.");
  member("father", 0, "Song Taigong", "A father’s warning", "song", chapter(34, "8254–8259") + " · " + chapter(35, "8313–8319") + " · " + chapter(41, "10013–10020"),
    "He has his own death announced to call Song Jiang home. He warns his son against joining the band. At the reunion he tells how the men came in the night and put him in a sedan chair before he could ask why.");
  member("song-mother", 0, "Song’s mother", "An early death", "song", chapter(17, "3892–3895"),
    "The narrator records her early death while introducing Song Jiang. The account names his younger brother and their father but leaves the mother unnamed.");
  member("mother", 0, "Li Kui’s mother", "Waiting for Li Da", "li", chapter(42, "10174–10184, 10220–10224"),
    "She asks Li Kui to wait for his elder brother. Later on the ridge Li Kui leaves her to fetch water. He finds blood and tiger cubs and takes her for dead.");
  member("sheng", 1, "Gongsun Sheng", "Rank 4 · front", "gongsun", chapter(41, "10024–10043") + " · " + chapter(53, "12850–12855"),
    "The feast for the Song family makes him think of his own mother. Chao Gai lets him leave. Gongsun Sheng crosses Jinsha beach on his way home. He leaves again when Master Luo promises care for her.", 4);
  member("heng", 1, "Lei Heng", "Rank 25 · front", "lei", chapter(50, "12123–12128, 12211–12217, 12229–12236"),
    "He declines Song’s invitation because of his mother’s age. After killing the singer who struck her, he goes home for his mother and takes her to join the band.", 25);
  member("xiuying", 1, "Bai Xiuying", "The singer", "bai", chapter(50, "12170–12178, 12186–12197, 12206–12213"),
    "She asks the man in the best seat to give first. When he beats her father, she takes her complaint directly to a magistrate she knew in the capital. She then insists on watching the punishment.");
  member("qing", 1, "Song Qing", "Rank 76 · back", "song", chapter(17, "3892–3895") + " · " + chapter(35, "8319–8323"),
    "Song Jiang asks his younger brother to look after their father at home. At Liangshan Song Qing oversees the feasts (ch. 70 · L16877).", 76);
  member("jiang", 1, "Song Jiang", "Rank 1 · front", "song", chapter(35, "8366–8374") + " · " + chapter(41, "10012–10021"),
    "He cites his father when he refuses to stay at Liangshan. Once seated second, he greets that same father in the hall and thanks the company for reuniting them.", 1);
  member("kui", 1, "Li Kui", "Rank 22 · front", "li", chapter(41, "10045–10056") + " · " + chapter(42, "10174–10182"),
    "He asks why Song can bring his father up the mountain while his own mother suffers. At home he tells her that he has become an official.", 22);
  member("da", 1, "Li Da", "The elder brother", "li", chapter(42, "10079–10081, 10180–10189"),
    "Li Da arrives with food and contradicts his brother. He says the authorities have come after him on Li Kui’s account.");
  member("zhu", 0, "Zhu Chaofeng", "The central estate", "zhu", chapter(46, "11208–11215"),
    "His three sons defend the central village. The estates on either side have sworn to come to one another’s aid. A marriage is also in prospect to the west.");
  member("hu", 0, "Hu Taigong", "The western estate", "hu", chapter(46, "11208–11215") + " · " + chapter(49, "12010–12025"),
    "His daughter rides to aid the Zhu. Li Kui later destroys the household. Two children are already out of his reach, one a captive and the other a fugitive.");
  member("long", 1, "Zhu Long", "Eldest son", "zhu", chapter(46, "11209–11211") + " · " + chapter(49, "12007–12009"),
    "Driven back by Lin Chong, he turns from the bodies falling at the rear gate and runs into Li Kui.");
  member("tiger", 1, "Zhu Hu", "Second son", "zhu", chapter(46, "11209–11211") + " · " + chapter(49, "12002–12005"),
    "He tries to get back to the fire. Sun Li holds the bridge against him and he dies between the armies.");
  member("biao", 1, "Zhu Biao", "Third son · betrothed", "zhu", chapter(46, "11418–11422") + " · " + chapter(49, "12010–12011"),
    "The old man tells Shi Xiu that the youngest son is promised Hu Sanniang. Seeking refuge with her people, he is bound on her brother’s orders. Li Kui kills him.");
  member("sanniang", 1, "Hu Sanniang", "Rank 59 · back", "hu", chapter(47, "11539–11553, 11587–11608") + " · " + chapter(49, "12098–12104"),
    "She lifts Wang Ying out of the saddle. Captured in turn by Lin Chong, she is sent to Song Taigong. Song Jiang calls her sister when he arranges her marriage to her former prisoner.", 59);
  member("wang", 1, "Wang Ying", "Rank 58 · back", "wang", chapter(49, "12098–12104") + " · " + chapter(70, "16869"),
    "Song Jiang recalls a promise to find him a wife and acknowledges Hu Sanniang’s superior skill. Later the two lead mounted scouts together.", 58);
  member("cheng", 1, "Hu Cheng", "The brother escapes", "hu", chapter(49, "11896–11909, 12010–12015"),
    "He tries to win back his sister by agreeing to seize anyone who flees from the Zhu. Li Kui attacks him even as he brings the prisoner in. He rides away to Yan’an.");
  const ties = [
    ["gongsun", "sheng", "41 · L10024–10029", "At the feast Gongsun Sheng remembers his mother."],
    ["lei-mother", "heng", "50 · L12219–12223", "She tells Zhu Tong that she is over sixty and depends on this son."],
    ["yuqiao", "xiuying", "50 · L12158–12160", "He introduces his daughter to the audience."],
    ["father", "qing", "17 · L3892–3895", "The younger son farms with his father."],
    ["father", "jiang", "35 · L8313–8319", "The father speaks to Song Jiang in private."],
    ["song-mother", "jiang", "17 · L3892–3895", "Song Jiang lost his mother early. The account does not specify Song Qing’s mother."],
    ["mother", "kui", "42 · L10174–10182", "Li Kui returns for his mother."],
    ["mother", "da", "42 · L10180–10184", "Li Da addresses their mother."],
    ["zhu", "long", "46 · L11209–11211", "The elder son heads the list of the three brothers."],
    ["zhu", "tiger", "46 · L11209–11211", "Zhu Hu stands between Long and Biao in birth order."],
    ["zhu", "biao", "46 · L11418–11422", "Shi Xiu asks who the young horseman is."],
    ["hu", "sanniang", "46 · L11212–11213", "His daughter fights with paired blades."],
    ["hu", "cheng", "46 · L11212–11213", "Du Xing names the son before describing his sister."],
  ];
  const edges = ties.map(([from, to, where, fact]) => ({ from, to, kind: "parent", note: "Ch. " + where + " · " + fact }));
  edges.push(
    { from: "father", to: "sanniang", kind: "adoptive", label: "Adopted daughter", pinLabel: true,
      note: "Ch. 49 · L12100–12103 · Song Jiang says Hu Sanniang has acknowledged his father as her own." },
    { from: "biao", to: "sanniang", kind: "bond", label: "Betrothed",
      note: "Ch. 46 · L11420–11421 · A match is promised. Zhu Biao dies before the wedding in chapter 49." });
  const unions = [{ partners: ["sanniang", "wang"], kind: "marriage",
    note: "Ch. 49 · L12098–12104 · Song appoints the chiefs as matchmakers. The narrator says she could not refuse." }];

  const words = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const draw = (part, fill = "card") => part.structures.map(s => ({ path: outline(s.points), fill, stroke: "pen", weight: 1.2 }));
  const man = (x, pose, flip = false) => draw(F.person(x, 713, { pose, flip, dress: "robe", scale: 6 }));
  const scene = (name, lines, note, marks) => ({ name, ...cite(chapter(41, lines), note), marks });
  const stage = (x, first, second) => [
    { path: outline(box(x - 148, 714, 296, 3)), fill: "trim" },
    words(x, 749, first, 23), words(x, 777, second, 19, true),
  ];
  const sedan = group(shape(box(526, 618, 230, 6)), shape(box(592, 552, 99, 76)),
    shape([[570, 552], [603, 542], [633, 526], [650, 526], [677, 542], [713, 552]]),
    shape(box(607, 565, 70, 53)), shape(box(575, 622, 133, 11)), shape(box(584, 633, 8, 18)), shape(box(691, 633, 8, 18)));
  const vignettes = [
    scene("A visit", "10024–10043", "Gongsun Sheng takes his leave. He declines Song’s suggestion to bring his mother to Liangshan.",
      [...man(205, "walk", true), ...stage(204, "A son leaves", "He will visit his mother.")]),
    scene("The reunion", "10010–10021", "Song Qing comes with the sedan chair. Song Jiang bows to his father in the hall. The chair here recalls how his father arrived.",
      [...draw(place(sedan, 0, 63)), ...man(814, "bow", true), ...stage(695, "A father arrives", "His sons meet in the hall.")]),
    scene("An objection", "10045–10056", "Li Kui cries out after Gongsun Sheng has gone. He wants the same chance for his mother.",
      [...man(1185, "spread", true), ...stage(1184, "A son protests", "Why leave his mother behind?")]),
    { name: "The oath", ...cite(chapter(70, "16884–16905"),
      "Song leads the oath of the 108. Their appeal to Heaven and Earth creates a new way of speaking about family."),
      marks: [{ path: outline(box(76, 807, 1248, 2)), fill: "trim" },
        words(700, 852, "On the mountain, Song leads the oath", 31),
        words(700, 899, "They take the stars as brothers and Heaven and Earth as parents.", 24, true)] },
  ];
  const follow = (key, name, note, entries) => {
    const visits = entries.map(([id, ch, lines, label, action], i) => {
      const seen = entries.slice(0, i).filter(e => e[0] === id).length;
      const suffix = seen === 0 ? "" : seen === 1 ? "-again" : "-" + (seen + 1);
      return { id: key + "/" + id + suffix, place: nodes.find(n => n.id === id).name,
        label, ...cite(chapter(ch, lines), action) };
    });
    return { name, note, visits, stops: visits.map(v => v.place) };
  };
  const routes = [
    follow("letter", "The false death notice", "Who keeps the household together while the elder son is away?", [
      ["song-mother", 17, "3892–3895", "One parent already lost", "The narrator introduces a clerk known for his filial devotion. His mother died early and his father farms with his younger brother."],
      ["qing", 34, "8245–8247", "A letter in his name", "Song Jiang shows the innkeeper a letter from his younger brother summoning him for their father’s funeral."],
      ["jiang", 34, "8251–8254", "No mourning clothes", "He turns on his brother for writing a lie that nearly drove him to suicide."],
      ["father", 34, "8254–8259", "From behind the screen", "Their father steps out alive. He dictated the ruse to get his son home before he could join the outlaws."],
      ["qing", 35, "8319–8323", "Care passes to Qing", "Song Jiang asks him to care for their father and stay away from Jiangzhou. He can rely on friends there."],
      ["jiang", 35, "8357–8374", "He must go on", "Song Jiang tells the band the story of the letter. His father’s warning still holds him to the road to exile."],
      ["father", 41, "10013–10020", "A house burned", "In the hall he explains how the outlaws took him away, had Qing pack the chests and burned the family estate."],
    ]),
    follow("petition", "Two sons ask to leave", "A feast for one father provokes competing claims on behalf of two mothers.", [
      ["father", 41, "10019–10025", "A third feast", "Chao Gai sets another table in honour of the father’s reunion with his sons."],
      ["sheng", 41, "10024–10030", "Leave to visit", "Gongsun Sheng says the chiefs have treated him like flesh and blood. He asks to spend several months away."],
      ["jiang", 41, "10037–10038", "An invitation", "Song suggests that Gongsun bring his mother to the mountain so he can care for her every day."],
      ["gongsun", 41, "10039–10040", "Quiet at home", "Her son replies that she can run her estate and would suffer from the shock of a move."],
      ["kui", 41, "10045–10049", "A worker’s wages", "Li Kui doubts his elder brother can support their mother comfortably as a hired hand."],
      ["jiang", 41, "10050–10056", "Equal treatment?", "Song urges delay because Li Kui is wanted. Accused of favouring his own father, he sets conditions instead."],
    ]),
    follow("care", "Who will look after her?", "An older brother contests one removal. A master makes another departure possible.", [
      ["kui", 42, "10065–10070", "Alone and without axes", "Li Kui accepts Song’s conditions and sets off to collect his mother."],
      ["mother", 42, "10172–10178", "Wait for your brother", "Hearing that her younger son holds office, she still wants to consult the elder."],
      ["da", 42, "10180–10188", "A different account", "Li Da describes the punishment he has suffered and the notice offering a reward for his brother."],
      ["kui", 42, "10189–10195, 10220–10245", "An ingot on the bed", "He leaves silver for Li Da and carries their mother away. On Yi Ridge he finds her remains and buries them behind a temple."],
      ["gongsun", 52, "12691–12699", "Another doorway", "When Li Kui comes with axes to fetch her son, she denies he is at home. His threat brings Gongsun Sheng running."],
      ["sheng", 53, "12850–12855", "A promise of care", "Master Luo promises to send someone to look in on her. Gongsun Sheng takes leave of his mother and sets out with Li Kui and Dai Zong."],
    ]),
    follow("pledge", "The broken village pact", "The betrothal binds two estates until a brother bargains for his sister’s return.", [
      ["zhu", 46, "11208–11215", "Three sworn neighbours", "The Zhu estate stands between the other two in a pact of mutual aid."],
      ["biao", 46, "11420–11421", "The promised bride", "A villager identifies the third son by his match with the daughter of the western estate."],
      ["sanniang", 47, "11539–11551", "Aid from the west", "She brings men to help the Zhu and captures Wang Ying in the saddle."],
      ["cheng", 49, "11896–11909", "A bargain", "His sister is now a captive. Hu Cheng agrees to withhold aid and to bind any fugitives in return for her release."],
      ["tiger", 49, "12002–12005", "The bridge", "Sun Li turns Zhu Hu back into the enemy line. Lü Fang and Guo Sheng bring him down."],
      ["long", 49, "12007–12009", "The rear gate", "Zhu Long tries the other way. Li Kui kills him as he turns north."],
      ["biao", 49, "12010–12011", "A fatal refuge", "He turns to the family of his intended bride. Hu Cheng orders him bound and Li Kui kills him on the way to Song Jiang."],
      ["hu", 49, "12012–12015", "The western estate falls", "Hu Cheng escapes, but Li Kui kills the people left in Hu Taigong’s house and burns the gate."],
    ]),
    follow("wedding", "From prisoner to son-in-law", "A victory in the saddle and a promise at a feast give Wang Ying two different places in Hu Sanniang’s story.", [
      ["wang", 47, "11543–11553, 11600–11602", "A prisoner", "He expects an easy capture and becomes the captive instead. The Hu send him to the Zhu estate."],
      ["sanniang", 47, "11587–11598", "A pursuit cut short", "She pursues Song Jiang and meets Lin Chong, who catches her alive."],
      ["father", 47, "11604–11608", "In his keeping", "Song Jiang orders the escort to bind her hands and deliver her to his father that night."],
      ["jiang", 49, "12098–12102", "A promise remembered", "He announces that his father has a daughter and can take Wang Ying as a son-in-law."],
      ["sanniang", 49, "12100–12104", "Called sister", "Song tells her that the assembled chiefs will serve as matchmakers. The narrator says she cannot refuse."],
      ["wang", 70, "16742–16744, 16869", "A shared command", "Adjacent on the back of the stone, husband and wife are also listed together as mounted scouts."],
    ]),
    follow("theatre", "Two parents at court", "Why does the mother who kept Lei Heng away from Liangshan go there with him? Follow two families from the theatre to the prison.", [
      ["heng", 50, "12123–12128", "A visit of five days", "Song sounds him out about staying on the mountain. Lei says he will come to Liangshan once his mother has lived out her days."],
      ["yuqiao", 50, "12155–12160", "The first seat", "Lei takes the place of honour in the theatre. The old man steps out with a fan and introduces himself as a native of the capital."],
      ["xiuying", 50, "12170–12178", "An empty purse", "She comes first to Lei with her tray. His offer to pay tomorrow will do nothing to encourage the rest of the audience to give today."],
      ["yuqiao", 50, "12178–12184", "A father intervenes", "He mocks the spectator as a country bumpkin. Even a warning about Lei’s office fails to stop him. Lei hits and kicks him, knocking out teeth."],
      ["xiuying", 50, "12186–12197", "Punishment in public", "She gets Lei put in a cangue outside the theatre. His colleagues hesitate to bind him until she threatens to report them."],
      ["lei-mother", 50, "12199–12206", "The ropes", "She demands to know how a complainant can supervise the punishment of the accused. She starts to untie her son herself."],
      ["xiuying", 50, "12206–12211", "From the teahouse", "She hears the insults, comes over and trades abuse with Lei’s mother. When the older woman challenges her authority, she strikes her repeatedly."],
      ["heng", 50, "12211–12217", "One blow", "Seeing his mother beaten, he swings the edge of his cangue at the singer and kills her. He admits the act and goes to prison."],
      ["lei-mother", 50, "12219–12224", "Another meal", "At the jail she appeals to Zhu Tong in the name of his friendship with her son. He promises to feed Lei and to look for a chance to save him."],
      ["yuqiao", 50, "12225–12227", "A life for a life", "The singer’s father presses for a capital sentence. After sixty days the case goes on to Jizhou (濟州). Zhu Tong must take the prisoner there."],
      ["heng", 50, "12229–12236", "Through the rear door", "Zhu Tong frees him behind an inn. With no parents of his own to worry about, Zhu will face the consequences. Lei collects his mother and travels by night to Liangshan."],
    ]),
  ];
  return { ...common, citations, id: groupId + "-kin", name: "Whose parents?",
    note: "The three scenes recall the Song reunion in chapter 41. Compare the Lei and Bai families in chapter 50, where each child sees a parent beaten. In the lower families, follow the broken betrothal to Hu Sanniang’s marriage. The long dashed line shows her adoption by Song Taigong. Numbers refer to the stone. The oath recasts family ties for all 108. Figures and sedan chair are imagined.",
    geography: { chart: "genealogy", cartouche: [700, 56], subtitle: "Parents, promises and the mountain oath", nodes, unions, edges, vignettes,
      houses: [{ id: "gongsun", name: "Gongsun", color: green }, { id: "lei", name: "Lei", color: "#545085" },
        { id: "bai", name: "Bai", color: "#875129" }, { id: "song", name: "Song", color: red },
        { id: "li", name: "Li", color: blue }, { id: "zhu", name: "Zhu", color: "#6f485e" },
        { id: "hu", name: "Hu", color: gold }, { id: "wang", name: "Wang", color: "#596b35" }] }, books: books(routes) };
}
write(kin());

// The modern city points cannot place either landing. Use two profiles of
// the approach, separated in time. The later party's shore has no name.
function marsh() {
  const highWater = 409, lowWater = 793;
  const anchors = {}, settlements = {}, passages = [], parts = [];
  const spot = (id, name, x, y, dy) => {
    anchors[id] = [x, y];
    settlements[name] = { at: anchors[id], kind: "illustrated", offset: [0, dy], major: true };
    return name;
  };
  const huangmen = spot("huangmen", "Huangmen", 100, 356, 128);
  const inn = spot("inn", "Zhu Gui’s inn", 312, 387, 97);
  const jinsha = spot("jinsha", "Jinsha beach", 672, 404, 80);
  const pavilion = spot("pavilion", "Duanjin pavilion", 850, 342, 142);
  const assembly = spot("assembly", "Assembly hall", 1244, 232, 72);
  const daming = spot("daming", "Daming", 116, 757, 121);
  const road = spot("road", "Marsh road", 351, 769, 109);
  const reeds = spot("reeds", "Reed bank", 521, 783, 95);
  const boat = spot("boat", "Capsized boat", 696, lowWater, 85);
  const foot = spot("foot", "Below the barriers", 899, 754, 124);
  const loyalty = spot("loyalty", "Hall of Loyalty", 1252, 665, 85);
  const ford = spot("ford", "Reed ferry", 445, 407, 77);
  const leg = (from, to, via, mode = "land") => passages.push({ from, to, directed: true, via, mode });
  leg(huangmen, inn, [[173, 363], [239, 371]]);
  leg(inn, jinsha, [[396, 407], [490, 419], [615, 413]], "river");
  leg(jinsha, pavilion, [[737, 381], [798, 364]]);
  leg(ford, pavilion, [[498, 414], [570, 418], [651, 403], [709, 394], [792, 358]], "river");
  const gates = [[947, 323], [1024, 292], [1101, 261]];
  leg(pavilion, assembly, gates);
  leg(jinsha, assembly, [[759, 375], [...anchors.pavilion], ...gates]);
  leg(daming, road, [[182, 751], [272, 769]]);
  leg(road, reeds, [[406, 758], [463, 773]]);
  leg(reeds, boat, [[604, 791]], "river");
  leg(boat, foot, [[766, 805], [809, 783], [848, 762]]);
  const upper = [[1004, 735], [1064, 713], [1124, 691]];
  leg(foot, loyalty, upper);
  const stop = (place, id, label, ch, lines, note, number) => ({
    id, place, label, ...cite(chapter(ch, lines), note),
    ...(number && { links: [{ label: "Rank " + number + " · " + names[number - 1], hash: "#water-margin?item=rank-" + number }] }),
  });
  const route = (name, time, tint, note, visits) => ({ name, time, refs: [0], major: true, tint, note, visits, stops: visits.map(v => v.place) });
  const lin = route("Lin Chong", "Chapter 10", green, "Chai Jin’s letter opens the way. The last few li require a boat.", [
    stop(inn, "lin/inn", "A signal before dawn", 10, "2479–2495, 2521–2526",
      "Snow drives Lin into the inn. The keeper says there is no dry road. Before dawn Zhu Gui fires a signal arrow. A boat comes out of the reeds."),
    stop(jinsha, "lin/beach", "Trees above the sand", 10, "2526–2531",
      "Zhu Gui lands with Lin. Above them stand trees so large it would take an embrace to reach round a trunk."),
    stop(pavilion, "lin/pavilion", "Halfway up", 10, "2530–2533",
      "Lin sees the Duanjin pavilion halfway up. Three barriers stand between him and the stronghold."),
    stop(assembly, "lin/hall", "Before Wang Lun", 10, "2534–2539",
      "Zhu Gui introduces Lin. Wang Lun reads the letter and invites him to the fourth chair. He confirms that place after Yang Zhi leaves (ch. 11 · L2644–2650). Lin ranks sixth on the later stone.", 6),
  ]);
  const guest = route("Song Jiang under guard", "Chapter 35", gold, "The visitor agrees to one night. He goes on to Jiangzhou in chapter 36.", [
    stop(ford, "guest/ferry", "The guards come too", 35, "8331–8338, 8350–8356",
      "After Liu Tang intercepts them, Song asks the party to spare his escorts. A boat waits at the reeds. This passage gives no name for the landing."),
    stop(pavilion, "guest/pavilion", "A pause on the way", 35, "8355–8357",
      "The party crosses from a bank of reeds. They rest at Duanjin pavilion before going up to meet Chao Gai."),
    stop(assembly, "guest/hall", "The guest leaves", 35, "8357–8383",
      "Song cites his father’s warning and keeps the guards close. After a night at Liangshan he takes leave of the company."),
  ]);
  const song = route("Song Jiang returns", "Chapter 40", red, "Song now invites other men to Liangshan. The landing he shares with Lin comes thirty chapters later.", [
    stop(huangmen, "song/invite", "Four recruits", 40, "9777–9787",
      "At Huangmen Song asks the four chiefs to come to Liangshan. They agree and follow in the last party."),
    stop(inn, "song/inn", "The road back", 40, "9788–9793",
      "On the road with Chao, Song speaks of sharing life and death. They reach Zhu Gui’s inn. Boats have been coming down each day to meet them."),
    stop(jinsha, "song/beach", "The parties land", 40, "9792–9795",
      "Party by party they come ashore at Jinsha. Drums and flutes greet them. They go up by horse and sedan chair."),
    stop(assembly, "song/chair", "The second chair", 40, "9795–9807",
      "Song refuses the first chair and seats the veterans to the left and the newcomers to the right. Rank remains open.", 1),
  ]);
  const lu = route("Lu Junyi", "Chapters 60–61", blue, "Yan Qing warns against taking the road to Tai’an. The hollow circle marks the intended destination. The journey shown ends at Liangshan. Chapter 60 names Jinsha Ferry in its heading. Chapter 61 calls the arrival bank only the opposite shore.", [
    stop(daming, "lu/warning", "Yan Qing warns Lu", 60, "14409, 14438–14449, 14522–14528",
      "The disguised Wu Yong has come to Daming to recruit Lu. Yan Qing suspects the fortune teller. He warns Lu that the road to Tai’an passes Liangshan."),
    stop(road, "lu/flags", "Four flags", 60, "14562–14585",
      "An innkeeper advises quiet. Lu ties four white silk flags to his carts in open challenge. A whistle stops the party at the trees."),
    stop(reeds, "lu/boat", "An offer of passage", 60, "14629–14640",
      "Lu flees to the reeds and finds the way blocked by water. A supposed fisherman offers him passage."),
    stop(boat, "lu/capsize", "Zhang Shun surfaces", 60, "14656–14664",
      "The boatman declares himself Li Jun and dives. Zhang Shun comes up at the stern and overturns the boat."),
    stop(foot, "lu/captive", "Song kneels first", 61, "14672–14680",
      "Zhang Shun takes Lu to the opposite bank. The party puts him in a sedan chair. Song kneels first. Lu kneels in reply and protests that he is a captive. They have yet to pass the barriers.", 2),
    stop(loyalty, "lu/hall", "A chair refused", 61, "14680–14689",
      "Only after they remount and pass the three gates does the party dismount again at the hall. Song offers Lu his own chair. Lu refuses."),
  ]);

  // Rounded eaves on an unmeasured profile. A single figure scale per view.
  const timber = (x, y, w, h, tint = "#98603d") => shape(box(x, y, w, h), "masonry", tint);
  const eaves = (x, y, w, rise, snow = false) => {
    const ridge = smooth([[x - w / 2, y - 9], [x - w * .33, y - 8], [x - w * .18, y - rise * .72],
      [x - w * .13, y - rise], [x + w * .13, y - rise], [x + w * .18, y - rise * .72], [x + w * .33, y - 8], [x + w / 2, y - 9]], 6);
    return group(shape([...ridge, [x + w * .4, y], [x - w * .4, y]], "roof", "#644937"),
      snow && shape([...ridge.map(([a, b]) => [a, b - 6]), ...ridge.reverse()], "interior", "#fff9e7"));
  };
  const building = (x, y, w, h, snow, gate = false) => {
    const rise = gate ? 17 : 33;
    return group(timber(x - w * .46, y - 8, w * .92, 8), timber(x - w * .42, y - h, w * .84, h - 8, gate ? "#b59168" : "#e3ceb1"),
      timber(x - w * .15, y - h * .8, w * .30, h * .8 - 8, "#503a2d"),
      [-1, 1].map(s => timber(x + s * w * .37 - 3, y - h, 6, h - 8, red)),
      !gate && [-1, 1].map(s => timber(x + s * w * .26 - 8, y - h * .75, 16, h * .42, "#d99e48")),
      eaves(x, y - h, w * 1.22, rise, snow));
  };
  const battlements = (p, scale) => p.map(([x, y]) => building(x, y, 52 * scale, 43 * scale, false, true));
  const slope = (pts, y) => group(ground(pts, y, { tint: "#bca77f" }), hachures(pts, { gap: 12, length: 12 }));
  const sedge = (x, y) => group(times(12, i => {
    const base = x + 4 * i, tip = base + 9 * Math.sin(i * 2.3), top = y - 20 - (i * 13 % 25);
    return group(line([[base, y], [tip, top]], 1.4), shape([[tip - 2, top + 2], [tip, top - 9], [tip + 2, top + 1]], "roof", "#916634"));
  }));
  const { water } = require("../kit/shapes");
  const rise = (points, w) => points.flatMap(([x, y]) => [[x - w, y], [x + w, y]]);
  parts.push(
    water(341, highWater, 359, 32, { tint: "#8cb9b3", waves: 5 }),
    slope([[54, 356], [144, 356], [175, 368], [217, 373], [232, 387], [387, 387], [417, 417]], 441),
    slope([[600, 421], [625, 408], [650, 407], [672, 404], [712, 399], [745, 377], [787, 368], [810, 342], [892, 342],
      ...rise(gates, 25), [1154, 232], [1345, 232]], 441),
    building(...anchors.huangmen, 78, 53, false, true), building(...anchors.inn, 125, 70, true),
    sedge(425, highWater), F.boat(540, 407, { crew: 3, scale: 2.85 }),
    F.tree(710, 397, { kind: "bare", h: 154 }), F.tree(756, 374, { kind: "bare", h: 130 }),
    building(...anchors.pavilion, 76, 51, false, true), battlements(gates, 1),
    building(...anchors.assembly, 155, 87),
    shape(arrow([[378, 343], [408, 314], [443, 322], [457, 348]], { tail: 2.3, neck: 3, head: 12, length: 13 }), "metal", red),
    F.person(627, 408, { pose: "walk", dress: "robe", scale: 2.85, tint: green }),
    F.person(655, 407, { pose: "walk", dress: "robe", scale: 2.85, tint: blue }));

  parts.push(
    water(481, lowWater, 350, 39, { tint: "#8cb9b3", waves: 5 }),
    slope([[48, 757], [205, 757], [239, 764], [385, 769], [438, 766], [459, 783], [534, 783], [568, 802]], 832),
    slope([[777, 806], [807, 779], [832, 754], [970, 754], ...rise(upper, 20), [1176, 665], [1345, 665]], 832),
    building(...anchors.daming, 109, 68, false, true), F.cart(345, 766, { scale: 2.6 }),
    times(4, i => group(line([[304 + 22 * i, 738], [304 + 22 * i, 661 - i * 4]], 2),
      shape([[304 + 22 * i, 661 - i * 4], [321 + 22 * i, 666 - i * 4], [321 + 22 * i, 698 - i * 4], [304 + 22 * i, 694 - i * 4]], "interior", "#fff9e7"))),
    sedge(472, 781), sedge(527, lowWater), F.boat(...anchors.boat, { crew: 0, scale: 4, turn: 180 }),
    F.person(865, 754, { pose: "kneel", scale: 4.5, dress: "robe", tint: blue }),
    F.person(928, 754, { pose: "kneel", scale: 4.5, dress: "robe", flip: true, tint: red }),
    battlements(upper, .83), building(...anchors.loyalty, 142, 80),
    line(ring(221, 615, 10), 2.4));
  // Keep the two narrated ascents as profiles. The adjoining plans are
  // independent views, so no passage crosses from one frame to another.
  const k = .69, col = 966, rows = [358, 643];
  const reduce = n => Math.round(n * k * 10) / 10;
  const profiles = place(group(parts), 0, 0, { scale: k });
  for (const s of Object.values(settlements)) {
    s.offset = s.offset.map(reduce);
    for (const i of [0, 1]) s.at[i] = reduce(s.at[i]);
  }
  for (const p of passages) p.via = p.via.map(pt => pt.map(reduce));
  const site = (id, name, x, y, kind = "landmark", dy = 25, dx = 0) => {
    spot(id, name, x, y, dy);
    Object.assign(settlements[name], { kind, offset: [dx, dy] });
    return name;
  };
  const roads = [];
  const trail = (from, to, via, kind = "road") => {
    leg(from, to, via);
    roads.push({ kind, minZoom: 1, points: [settlements[from].at, ...via, settlements[to].at] });
  };
  const capital = site("capital", "Dongjing", 1030, 99, "capital");
  const forest = site("forest", "Wild Boar Forest", 1152, 97);
  const pine = site("pine", "Pine grove", 1310, 107);
  const estate = site("estate", "Chai Jin’s estate", 1300, 196, "camp");
  const city = site("city", "Cangzhou", 1165, 184, "city");
  const depot = site("depot", "Fodder depot", 1038, 186, "camp");
  const shrine = site("shrine", "Old shrine", 1026, 276, "temple");
  const east = site("east", "East estate", 1163, 278, "camp");
  const post = site("post", "Checkpoint", 1315, 275, "pass");
  trail(capital, forest, [[1076, 85], [1120, 91]]);
  trail(forest, pine, [[1204, 93], [1242, 106]]);
  trail(pine, estate, [[1350, 124], [1351, 162], [1332, 185]]);
  trail(estate, city, [[1252, 180], [1208, 191]]);
  trail(city, depot, [[1113, 194], [1074, 177]]);
  trail(depot, shrine, [[994, 204], [997, 243], [1012, 263]], "track");
  trail(shrine, east, [[1066, 262], [1120, 281]], "track");
  trail(east, post, [[1201, 260], [1258, 272]]);
  const exile = route("Lin on the Cangzhou road", "Chapters 7–10", green,
    "Follow the sentence from the capital to the fire. Chai Jin helps Lin twice, first with letters and then in person.", [
    stop(capital, "sentence/letter", "The divorce letter", 7, "1904–1914, 1923–1941",
      "Lin puts his destination in writing. Before leaving under guard he hands his father-in-law a letter freeing his wife to remarry."),
    stop(forest, "sentence/staff", "A staff from the pines", 8, "2026–2033",
      "On the road named in chapter 7 (L1998–2007), Lu Zhishen knocks the raised cudgel away. Lin asks him to spare the guards, laying the blame on the man who sent them.", 13),
    stop(pine, "sentence/parting", "Seventy li left", 8, "2068–2076",
      "Lu parts from the prisoner only when he has made sure that the rest of the way passes inhabited places."),
    stop(estate, "sentence/letters", "Two introductions", 8, "2184–2189",
      "Chai sends Lin on his way with letters for the authorities. Lin puts the cangue back on.", 10),
    stop(city, "sentence/delivery", "The handover", 8, "2190–2194",
      "The two guards deliver Lin to the authorities and present the papers for his sentence."),
    stop(depot, "sentence/snow", "A roof gives way", 9, "2314–2317, 2324–2333, 2351–2356",
      "Sent fifteen li outside the east gate to guard the fodder, Lin returns from buying wine to find the halls crushed by snow."),
    stop(shrine, "sentence/fire", "A stone against the door", 9, "2356–2375",
      "A stone keeps three men outside. Watching the depot burn from the shrine, Lin can hear them discussing the plot to kill him."),
    stop(east, "sentence/advice", "A second refuge", 10, "2439–2445, 2450–2462",
      "Chai hears the story of the fire. At his eastern estate he recommends Liangshan and offers another letter."),
    stop(post, "sentence/hunt", "Among the riders", 10, "2464–2474",
      "Chai rides out as if hunting. The guards know him and let the whole party through. Lin can now take the road to the marsh.", 6),
  ]);

  const innRidge = site("ridge", "Jieyang Ridge", 1039, 440, "pass");
  const jun = site("jun", "Li Jun’s house", 1043, 518, "camp");
  const market = site("market", "Jieyang town", 1171, 445, "city");
  const mu = site("mu", "Mu estate", 1308, 441, "camp");
  const shore = site("shore", "River reeds", 1218, 517, "landmark", -18);
  const skiff = site("skiff", "Zhang’s boat", 1120, 563, "port", 26);
  const ferry = site("ferry", "Second ferry", 1318, 564, "port", -23);
  const jiangzhou = site("jiangzhou", "Jiangzhou", 1280, 594, "city", 26);
  trail(innRidge, jun, [[1005, 465], [1016, 498]], "track");
  trail(jun, market, [[1092, 501], [1111, 468]]);
  trail(market, mu, [[1208, 442], [1264, 427]]);
  trail(mu, shore, [[1262, 459], [1242, 491]], "track");
  leg(shore, skiff, [[1199, 539], [1165, 560]], "river");
  leg(skiff, shore, [[1161, 541], [1191, 530]], "river");
  leg(shore, mu, [[1257, 498], [1295, 485]]);
  trail(mu, ferry, [[1340, 459], [1350, 497], [1341, 528]]);
  leg(ferry, jiangzhou, [[1302, 561], [1293, 586]], "river");
  const jieyang = route("Song on the Xunyang", "Chapters 35–36", gold,
    "The fugitives come back as guests. Keep Zhang Heng’s boat apart from the one Mu Hong calls for later.", [
    stop(innRidge, "jieyang/drug", "Documents at the inn", 35, "8387–8395, 8411–8416, 8436–8448",
      "Song and the guards collapse at Li Li’s inn. Li Jun checks the escort papers and calls for an antidote.", 96),
    stop(jun, "jieyang/oath", "An elder brother", 35, "8465–8469",
      "Li Jun takes Song home below the ridge. They swear brotherhood before Song leaves in his cangue.", 26),
    stop(market, "jieyang/silver", "A gift makes an enemy", 36, "8495–8504, 8512–8519",
      "A gift of five taels to the performer angers Mu Chun. The local innkeepers dare not serve the travellers."),
    stop(mu, "jieyang/wall", "A hole in the wall", 36, "8548–8570",
      "They have sought shelter in their pursuer’s own home. Song and the guards break out through the rear wall."),
    stop(shore, "jieyang/reeds", "River and creek", 36, "8570–8579",
      "Reeds offer cover but the party is trapped between the river and a broad channel. A boat appears."),
    stop(skiff, "jieyang/recognition", "Two boats meet", 36, "8607–8616, 8624–8644",
      "The boatman threatens his passengers. Li Jun suspects the prisoner is Song. Song recognises his voice and calls for help. He introduces Zhang Heng, the boatman.", 28),
    stop(shore, "jieyang/landing", "Back on the bank", 36, "8644–8651, 8676–8681",
      "The boats row side by side to land. Li Jun explains who holds sway on the ridge, in the town and on the river."),
    stop(mu, "jieyang/hosts", "The same household", 36, "8686–8693",
      "The Mu brothers now bring the party back for a feast. Song insists on leaving in time to report for his sentence.", 24),
    stop(ferry, "jieyang/letter", "A letter for Zhang Shun", 36, "8695–8699",
      "Zhang Heng entrusts Song with a letter for his brother. Mu Hong calls a boat. The bank is shown separately to distinguish the two departures."),
    stop(jiangzhou, "jieyang/arrival", "Cangue back on", 36, "8700–8710",
      "The new boatman lands the party without mishap. Song puts on his cangue for the appearance before the prefect."),
  ]);

  // Chapter 46 puts the Zhu estate in the middle, surrounded by a broad
  // channel. West and east are textual. The bends and the orientation of
  // the two gates are conjectural. Leave the island inside the channel.
  const west = site("west", "Hu estate", 100, 777, "fortress");
  const centre = site("centre", "Zhu estate", 456, 754, "fortress", 22);
  const eastern = site("eastern", "Li estate", 865, 776, "fortress");
  const battle = site("battle", "Rear gate", 327, 763, "battlefield", 26);
  const bridge = site("bridge", "Drawbridge", 586, 757, "pass");
  const duel = site("duel", "Dulong Ridge", 715, 800, "battlefield");
  const grove = site("grove", "Wood’s edge", 224, 844, "landmark", -18);
  const maze = site("maze", "Winding paths", 543, 866);
  const tavern = site("tavern", "Village inn", 703, 866);
  const house = site("house", "Zhongli’s house", 828, 886, "camp");
  const poplar = site("poplar", "Poplar turn", 419, 854);
  const mouth = site("mouth", "Village entrance", 317, 901);
  const camp = site("camp", "Song’s camp", 123, 900, "camp");
  trail(eastern, duel, [[812, 774], [760, 791]]);
  trail(duel, bridge, [[661, 785], [624, 754]]);
  leg(bridge, duel, [[625, 765], [664, 790]]);
  leg(duel, eastern, [[770, 808], [822, 786]]);
  const challenge = route("Li Ying at Dulong Ridge", "Chapter 46", "#75476d",
    "Two refusals to release Shi Qian turn a mutual defence pact into an armed quarrel.", [
    stop(eastern, "pact/letters", "Two letters fail", 46, "11226–11249, 11266–11270",
      "Shi Xiu and Yang Xiong appeal to Li Ying for help. When the second messenger returns empty-handed, Li Ying arms his men.", 11),
    stop(duel, "pact/ridge", "A ring of water", 46, "11270–11273",
      "He deploys his men before the ridge. A broad channel surrounds the central estate, which has three layers of stone walls and two drawbridges."),
    stop(bridge, "pact/gate", "The third son answers", 46, "11275–11283",
      "Li Ying calls out the Zhu brothers. Zhu Biao replies that the pact binds the estates to fight Liangshan. The precise bridge is uncertain."),
    stop(duel, "pact/arrow", "A shot behind", 46, "11285–11292",
      "Zhu Biao wheels away from the duel and shoots backwards, hitting Li Ying’s arm. Yang Xiong and Shi Xiu force him off."),
    stop(eastern, "pact/return", "A change of plan", 46, "11295–11299",
      "Back at the estate the household removes the arrow. The two visitors decide to appeal to Liangshan."),
  ]);
  trail(camp, mouth, [[171, 890], [250, 910]]);
  trail(mouth, maze, [[354, 920], [460, 904], [488, 884]], "track");
  trail(maze, tavern, [[582, 843], [640, 866]], "track");
  trail(tavern, house, [[752, 848], [787, 865]], "track");
  leg(house, maze, [[749, 921], [605, 917]]);
  trail(maze, poplar, [[490, 847], [453, 868]], "track");
  trail(poplar, mouth, [[383, 841], [346, 850]], "track");
  const scout = route("Shi Xiu finds the way out", "Chapters 46–47", blue,
    "A wood seller learns which turns lead out. Even knowing the sign, the army still has to put out a light.", [
    stop(camp, "scout/orders", "A load of wood", 46, "11355–11370",
      "At the camp before Dulong Ridge, Song sends in two scouts. Shi Xiu chooses his old trade as cover.", 33),
    stop(mouth, "scout/entry", "First in", 46, "11363–11373",
      "Shi Xiu goes ahead of Yang Lin. He listens for the sound of his companion’s rings."),
    stop(maze, "scout/trees", "Lookalike turns", 46, "11370–11376",
      "The roads twist through dense trees. He sets down his load and takes the broad road on Yang Lin’s advice."),
    stop(tavern, "scout/yellow", "Weapons outside", 46, "11378–11392",
      "In front of an inn he sees yellow coats marked with the Zhu name. An old man explains the call to arms."),
    stop(house, "scout/key", "A bowl and a secret", 46, "11394–11412",
      "Zhongli feeds him and tells him to turn only at white poplars. Outside, soldiers lead the bound Yang Lin past."),
    stop(maze, "scout/relief", "Rescue in the maze", 47, "11464–11472",
      "When Song’s army circles back on itself, Shi Xiu reaches the commander and passes on the rule about the trees."),
    stop(poplar, "scout/lamp", "The moving lamp", 47, "11472–11479",
      "Following the poplars, the army still runs into ambushes. Hua Rong spots a lamp that follows their turns and shoots it down.", 9),
    stop(mouth, "scout/escape", "Reinforcements", 47, "11479–11485",
      "Shi Xiu scouts ahead and finds the second force coming to help. The troops break out and gather at the entrance."),
  ]);
  trail(west, battle, [[152, 758], [217, 772], [266, 756]]);
  leg(battle, grove, [[296, 802], [252, 808]]);
  trail(grove, mouth, [[258, 873], [282, 876]], "track");
  leg(mouth, camp, [[263, 894], [211, 887]]);
  const hu = route("Hu Sanniang rides to the rescue", "Chapter 47", "#935812",
    "The western ally takes a prisoner at the Zhu estate. The day ends with her own hands bound.", [
    stop(west, "hu/riders", "Help from the west", 47, "11539–11543",
      "Hu Sanniang rides in with mounted men and retainers to aid the Zhu. The western estate is the home of her force.", 59),
    stop(battle, "hu/prisoner", "A man out of the saddle", 47, "11539–11553",
      "Near the rear of the Zhu position she fights Wang Ying, lifts him from his horse and has him taken away alive.", 58),
    stop(grove, "hu/counter", "Lin Chong appears", 47, "11587–11596",
      "She pursues Song Jiang, turns towards the trees at Li Kui’s approach and is herself seized by Lin Chong."),
    stop(mouth, "hu/escort", "Under escort", 47, "11596–11598",
      "Lin escorts his prisoner back to the village entrance while protecting Song Jiang."),
    stop(camp, "hu/dispatch", "A night journey ordered", 47, "11604–11608",
      "At camp Song orders her sent to his father at Liangshan. The map stops at the order, since the escort’s route is unstated."),
  ]);
  trail(battle, centre, [[354, 752], [389, 752], [417, 762]]);
  trail(centre, bridge, [[495, 755], [536, 763]]);
  leg(bridge, centre, [[539, 750], [491, 744]]);
  const inside = route("Sun Li inside the walls", "Chapter 49", "#38614c",
    "A former fellow pupil opens the rear gate. The visitor wins the defenders’ confidence, then holds a bridge against them.", [
    stop(battle, "sun/welcome", "A familiar banner", 49, "11911–11921",
      "Luan Tingyu recognises Sun Li’s name. The two trained under one master, so Luan lowers the bridge to welcome him.", 39),
    stop(centre, "sun/show", "A staged victory", 49, "11948–11951, 11972–11978",
      "After Shi Xiu deliberately lets him make a capture, Sun Li is honoured with a feast. His people check the entrances."),
    stop(bridge, "sun/block", "A closed way back", 49, "11995–12005",
      "Sun Li takes his stand on a drawbridge. As the estate burns, he blocks Zhu Hu’s return. Which bridge he holds is left open."),
    stop(centre, "sun/welcome-song", "New guests", 49, "12003–12005",
      "Sun Li and his brother Sun Xin now welcome Song Jiang into the captured estate."),
  ]);

  const jizhou = site("jizhou", "Jizhou", 1030, 750, "city");
  const county = site("county", "Jiugong", 1144, 752, "city");
  const spur = site("spur", "Mountain spur", 1296, 741);
  const stone = site("stone", "Stone bridge", 1308, 853, "pass");
  const home = site("home", "Gongsun’s home", 1160, 896, "camp");
  const master = site("master", "Master Luo", 1041, 853, "temple");
  trail(jizhou, county, [[1060, 734], [1104, 741]]);
  trail(county, spur, [[1180, 741], [1237, 755]]);
  trail(spur, stone, [[1344, 774], [1338, 816]], "track");
  trail(stone, home, [[1276, 859], [1235, 886]], "track");
  trail(home, master, [[1127, 877], [1088, 840]], "track");
  leg(master, home, [[1083, 871], [1124, 893]]);
  const search = route("Dai Zong and Li Kui", "Chapters 52–53", "#683e6b",
    "An accident in a noodle shop reveals Gongsun Sheng’s other name. Two kinds of permission still stand between the envoys and their goal.", [
    stop(jizhou, "envoys/noodles", "A stranger’s directions", 52, "12651–12669",
      "Li Kui spills a stranger’s noodles. Dai Zong apologises and learns that the man lives near a Daoist known as Qing.", 20),
    stop(county, "envoys/county", "Ask again", 52, "12672–12675",
      "Dai Zong uses his travelling magic. At the county seat the pair are told to go east for five li."),
    stop(spur, "envoys/woodcutter", "A bend in the mountain", 52, "12675–12677",
      "At the foot of Mount Erxian a woodcutter tells them to go round the spur and look for a small stone bridge."),
    stop(stone, "envoys/fruit", "A basket of fruit", 52, "12677–12680",
      "A young woman coming out of the house says the Daoist is at home. Dai Zong tells Li Kui to hide."),
    stop(home, "envoys/name", "An alias explained", 52, "12682–12699, 12702–12712",
      "Li Kui frightens the mother into a fall. Her son appears and explains why he changed his name. He has a mother to care for and a master to obey.", 4),
    stop(master, "envoys/refusal", "A path through pines", 52, "12719–12730",
      "Gongsun Sheng leads the visitors up the mountain. In the pavilion Master Luo refuses to send his disciple back into the fray."),
    stop(home, "envoys/leave", "Leave at last", 53, "12850–12855",
      "Once Luo has agreed and promised care for his mother, Gongsun Sheng returns home for his swords and robes. He takes leave of her and departs."),
  ]);

  const citations = [
    [7, "1904–1941, 1998–2007", "From Dongjing to Wild Boar Forest"],
    [8, "2026–2033, 2068–2076, 2184–2194", "The rescue, the pine grove and the escort’s destination"],
    [9, "2314–2333, 2351–2375", "The snowbound depot and the mountain god’s shrine"],
    [10, "2439–2474, 2479–2495, 2521–2539", "Chai Jin’s eastern estate and the way to Jinsha"],
    [35, "8331–8357, 8363–8385, 8387–8469", "Detour to Liangshan and rescue on Jieyang Ridge"],
    [36, "8495–8519, 8548–8579, 8607–8645, 8676–8710", "The Mu household and the two boats"],
    [40, "9777–9807", "From Huangmen to the second chair"],
    [46, "11208–11216, 11226–11249, 11266–11299, 11355–11412", "Three ridges, two bridges and a way out"],
    [47, "11464–11485, 11539–11553, 11587–11608", "A lamp shot down and a pursuit reversed"],
    [49, "11911–11921, 11948–11951, 11972–12005", "The welcome at the rear gate and the seizure of the estate"],
    [52, "12651–12730", "From the noodle shop to Mount Erxian"],
    [53, "12850–12855", "A promise and a farewell"],
    [60, "14409, 14438–14449, 14522–14528, 14562–14585, 14629–14664", "Lu’s challenge and the overturning of the boat"],
    [61, "14672–14689", "The unnamed bank and the three barriers"],
  ];
  // An inland channel, not a seacoast. Its trace follows the ring around
  // Dulong Ridge. The three walls stop at openings for the two drawbridges.
  const channel = [[357, 752], [369, 724], [423, 713], [498, 717], [543, 732], [552, 757], [535, 785],
    [499, 797], [448, 804], [391, 793], [361, 779], [357, 752]];
  for (let i = 0; i < 3; ++i) {
    const a = 375 + 6 * i, b = 535 - 6 * i, y = 732 + 5 * i, z = 786 - 5 * i;
    roads.push({ kind: "wall", points: [[a, 747], [a, y], [b, y], [b, 748]] },
      { kind: "wall", points: [[a, 760], [a, z], [b, z], [b, 764]] });
  }
  const land = {
    coast: [], roads,
    rivers: [channel, [[994, 583], [1052, 567], [1120, 563], [1174, 552], [1218, 518], [1274, 564], [1314, 564], [1365, 579]],
      [[1160, 469], [1168, 487], [1194, 507], [1218, 518]]],
    // The three village heights in Du Xing's description, Jieyang Ridge
    // at the inn and Mount Erxian on the approach to Luo's pavilion.
    hills: [[[56, 745], [107, 729], [159, 740]], [[393, 735], [429, 728], [465, 733], [516, 738]],
      [[783, 733], [843, 722], [915, 741]]],
    ridges: [[[998, 417], [1033, 410], [1089, 422]], [[1016, 819], [1064, 798], [1118, 806], [1165, 819], [1222, 792], [1271, 795]]],
    forests: [
      [[1097, 87], [1121, 63], [1178, 57], [1211, 91], [1192, 107], [1146, 112]],
      [[1262, 99], [1277, 69], [1328, 60], [1352, 91], [1336, 110], [1298, 106]],
      [[188, 787], [211, 745], [242, 740], [275, 778], [254, 807], [209, 818]],
      [[472, 837], [504, 814], [562, 822], [612, 800], [652, 834], [596, 858], [540, 852]],
      [[1030, 845], [1064, 817], [1129, 822], [1155, 847], [1123, 870], [1088, 850]],
    ],
    marshes: [[[1166, 505], [1199, 494], [1248, 506], [1240, 527], [1218, 522], [1184, 538]]],
  };
  const label = (x, y, size, kind = "plain") => [x, y, 0, size, kind];
  return { ...common, citations, id: groupId + "-land", name: "Up to Liangshan", anchors, passages,
    note: "Lin and Song land at Jinsha. Zhang Shun brings Lu ashore as a captive. The lower approach ends in the hall renamed in chapter 59 (L14367–14372). Read the smaller maps separately, in order of travel. The Zhu estate stands between its neighbours, with the Hu to the west. The roads, walls, gate positions, watercourses, clothing and terrain are schematic. No distance scale or period boundaries can be recovered from these episodes.",
    geography: { chart: "land", allEstimated: true, climate: "none", cartouche: [210, 45], symbolScale: .68,
      panels: { x: [col], y: rows } },
    books: books([lin, guest, song, lu, exile, jieyang, challenge, scout, hu, inside, search]), land, scene: profiles, places: { settlements,
      regions: { "Jinsha beach and the ascent": panel(22, 22, col, rows[0]), "The capture": panel(22, rows[0], col, rows[1]),
        "The Cangzhou road": panel(col, 22, 1378, rows[0]), "The Xunyang": panel(col, rows[0], 1378, rows[1]),
        "The three estates": panel(22, rows[1], col, 936), "Mount Erxian": panel(col, rows[1], 1378, 936) },
      titles: {
        "Lin comes by boat": label(552, 62, 28, "warning"),
        "Song returns by the same beach": label(552, 98, 20),
        "10 and 40  ·  The same landing": label(553, 132, 16),
        "A signal to the reeds": label(323, 200, 15),
        "Three barriers": label(714, 122, 16),
        "Chao keeps the first chair": label(850, 263, 15, "warning"),
        "Lu comes as a captive": label(477, 398, 26, "warning"),
        "60 and 61  ·  Song kneels first": label(477, 431, 18),
        "Tai’an proposed": label(221, 429, 15),
        "Lu refuses the chair": label(863, 549, 16, "warning"),
        "7–10  ·  Lin under guard": label(1174, 49, 22, "warning"),
        "From the hunt to the marsh": label(1174, 336, 15),
        "35–36  ·  Song’s two boats": label(1174, 392, 22, "warning"),
        "Xunyang River": label(1063, 617, 16, "river"),
        "46–49  ·  The three estates": label(479, 682, 24, "warning"),
        "Hu in the west": label(118, 693, 17),
        "Li in the east": label(834, 693, 17),
        "52–53  ·  Finding Gongsun Sheng": label(1174, 686, 21, "warning"),
        "Mount Erxian": label(1169, 850, 16, "range"),
      } } };
}
write(marsh());
