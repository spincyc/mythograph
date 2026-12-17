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
const { tree } = require("../kit/tree");
const plate = require("../../data/plates/sacred.json")["water-margin"];
const groupId = "water-margin", title = "Water Margin", sources = plate.sources.map(s => s[1]);
const common = { companion: groupId, title, author: "Attributed to Shi Nai’an",
  category: "Classical & mythic", sources, preview: [0, 0, 1400, 960] };
const red = "#97382c", blue = "#2d6486", green = "#206658", gold = "#955807";
const books = (routes = []) => [{ title, sources, limits: "The Chinese text has a prologue and seventy chapters. Line numbers include the Gutenberg header. Lu’s dream supplies no death dates. This reading ends when Lu wakes to the plaque.", routes }];
const cite = (locator, note) => ({ locator, note, refs: [0] });
const chapter = (n, lines) => "Ch. " + n + " · L" + lines;
const outline = pts => "M" + pts.map(p => p.map(v => Math.round(v * 10) / 10).join(" ")).join("L") + "Z";

function write({ anchors, ...sheet }) {
  const dir = process.argv[2] || path.join("data", sheet.id);
  if (path.basename(dir) !== sheet.id) return;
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
  ruled([[431, 51], [431, 905]], 1.4);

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
  const episodes = {
    1: "Ch. 35 · L8366–8377 and ch. 59 · L14353–14372. The guest who left under escort takes the first chair provisionally. Now Song calls this order Heaven’s own (L16794–16797).",
    2: "Ch. 61 · L14672–14689. Below the three barriers Song kneels first. Lu kneels in reply and protests that he is a captive. Only then do they reach the hall, where Lu refuses the first chair. His bow gives no proof of consent.",
    6: "Ch. 10 · L2521–2539. Zhu Gui brings Lin from the snowy inn to Jinsha and up to Wang Lun. Lin later helps Song to the first chair (ch. 59 · L14367).",
    46: "Ch. 70 · L16794. The man who copies the writing has his own place on the back.",
    58: "The man called 王矮虎 at the feast is Wang Ying. Song uses both names when arranging his marriage to Hu Sanniang (ch. 49 · L12098–12103).",
    76: "Ch. 35 · L8319–8323 and ch. 70 · L16876–16877. Song’s younger brother stays home to care for their father. At Liangshan he arranges the feasts.",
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
    card(x, y, 50, 32, String(n), undefined, n === 106 ? 15 : n === 1 ? 22 : 20, {
      ...item("rank-" + n, "Rank " + n + " · " + names[i], locator + (seat ? " · " + chairs : ""),
        [(front ? "Front" : "Back") + " · " + star + name + ".", before, episodes[n]].filter(Boolean).join(" ")),
      refs: [ref - 1],
    }, extra);
  });
  ruled([[504, 656], [802, 656]], 1.2);
  words(653, 703, "1   Song Jiang", 34, "label", "red");
  words(653, 745, "2   Lu Junyi", 28);
  words(653, 783, "6   Lin Chong", 22, "caption");
  words(893, 870, "Double frames mark the chairs.", 20);
  words(893, 904, "Round for the left, square for the right.", 21, "caption");
  return { ...common, id: groupId, name: "Chair and stone",
    note: "How does a visitor who refuses to stay at Liangshan come to head its roll? Follow Song from the second chair to the double frame at number one. The other frames pick out the same people in chapter 40 and chapter 70. Plain numbers have no seat marked here. Read each face across, then down. Open a number for the star, epithet and name together. The outlines and spacing are symbolic.",
    geography: { chart: "diagram", archetype: "board", cartouche: [220, 96], spec }, books: books() };
}
write(roll());

// One step is one selected passage. Two speeches in the same exchange have
// separate positions. The breaks stand for intervening chapters.
function succession() {
  const events = [];
  const event = (id, name, track, ch, lines, note, kind = "milestone", narrativeRole = "main") => {
    const t = events.length + 1, segment = ch < 59 ? "chairs" : ch < 67 ? "trust" : ch < 70 ? "contest" : "stone";
    events.push({ id, name, t, track, era: segment, segment, date: "Ch. " + ch, books: [title],
      readingOrder: t, kind, narrativeRole, major: true, ...cite(chapter(ch, lines), note) });
  };
  event("orders", "His father’s warning", "claim", 35, "8313–8323",
    "On the day Song leaves under guard his father warns him against joining Liangshan. Song asks his brother to stay home and look after the old man.");
  event("visitor", "A night in a cangue", "song", 35, "8363–8383",
    "Song invokes his father’s orders. The most Chao can win is a night. Song keeps his cangue on and sits with the two guards.");
  event("exile", "Jiangzhou", "song", 36, "8692–8708",
    "Song takes a boat with his escorts and reaches the city where he must serve his sentence.");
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
  event("chao", "Chao’s last wish", "claim", 59, "14339–14342",
    "Chao says that whoever captures the man who shot him should be chief. He dies in front of the company.", "death");
  event("appeal", "No day without a chief", "company", 59, "14350–14361",
    "Lin Chong leads the appeal to Song. Wu Yong asks him to act while the killer remains at large.");
  event("acting", "First for now", "song", 59, "14360–14372",
    "Song reserves the succession for whoever catches Shi Wengong. Lin and Wu lead him to the first chair. Song gives the hall a new name.");
  event("mission", "A plan to recruit Lu", "company", 60, "14411–14421, 14438–14449",
    "Wu Yong sets out for Daming with Li Kui. They will have to pass the gate in disguise.");
  event("road", "Tai’an in prospect", "lu", 60, "14522–14528, 14561–14585",
    "Yan Qing warns that the road to Tai’an passes the marsh. Lu presses on and advertises his challenge to the band.");
  event("kneeling", "Song kneels first", "song", 61, "14672–14678",
    "Lu has been taken from the water and put in a sedan chair. Song comes to meet him, dismounts and kneels.");
  event("protest", "A captive replies", "lu", 61, "14678–14682",
    "Lu kneels and asks to die as a captive. They still have the three barriers to pass before they reach the hall. His kneeling leaves consent open.");
  event("offer", "A chair refused", "claim", 61, "14685–14689",
    "Only in the hall does Song invite Lu to take the first chair. Lu hears mockery in the invitation.");
  event("capture", "Lu takes Shi alive", "lu", 67, "16242–16246",
    "Lu wounds Shi Wengong in the thigh, unhorses him and has him bound. The captive’s identity matters because of Chao’s last words.", "battle");
  event("terms", "Chao’s terms", "song", 67, "16255–16260",
    "Wu proposes Song first and Lu second. Song cites Chao’s instructions and insists Lu has earned the first place.");
  event("decline", "Lu declines again", "lu", 67, "16262–16271",
    "Lu says he scarcely deserves the last place. Song argues his case again and Lu bows, still refusing.");
  event("outcry", "The chiefs protest", "company", 67, "16270–16278",
    "Wu signals to the company. Li Kui, Wu Song, Liu Tang and Lu Zhishen speak up against the change.");
  event("lots", "Two cities by lot", "claim", 68, "16287–16293",
    "Song proposes that the first to take a city should lead. Lu says Song should remain chief. They draw lots anyway. Song draws Dongping and Lu draws Dongchang.");
  event("dongping", "Dongping taken", "song", 69, "16467–16478",
    "Song has already taken his city when Bai Sheng reports Lu’s two defeats. Song heads for Dongchang to help.");
  event("count", "108 before the stone", "company", 69, "16624–16629",
    "Before the ceremony Song counts the assembled chiefs. The company already numbers 108.", "convergence");
  event("reading", "Two faces read", "claim", 70, "16669–16684",
    "He Xuantong deciphers the writing and Xiao Rang copies it. The stone bears thirty-six names on the front and seventy-two on the back.", "revelation");
  event("first", "Song heads the roll", "song", 70, "16684, 16794–16797",
    "Song Jiang stands first and Lu Junyi second. Song tells the others that Heaven has fixed the order.");
  event("tablet", "Chao apart", "company", 70, "16800–16804",
    "Chao has a memorial tablet in the main hall. His name stands outside the roll.");
  event("oath", "The oath", "song", 70, "16884–16905",
    "The company kneels together. Song leads the oath in which they name Heaven and Earth as parents and take the stars as brothers.");
  event("dream", "A dream of execution", "lu", 70, "16907–16927",
    "Lu dreams the whole company condemned and executed. The judge in his dream refuses a pardon. The vision gives the 108 no dates of death.", "revelation", "vision");
  event("waking", "A plaque of peace", "lu", 70, "16926–16930",
    "Lu opens his eyes. The plaque promises peace under heaven. The seventy chapters end here.", "milestone", "epilogue");

  const eras = [["chairs", "First and second", 0, 8.5], ["trust", "An acting chief", 8.5, 16.5],
    ["contest", "The succession", 16.5, 23.5], ["stone", "The inscription", 23.5, 30]]
    .map(([id, label, t0, t1]) => ({ id, label, segment: id, t0, t1 }));
  const segments = eras.map(({ id, t0, t1 }, i) => ({ id, t0, t1, weight: t1 - t0, mode: "linear", breakAfter: i < 2 }));
  const tracks = [["claim", "Who should lead?", "Terms and offers", gold], ["song", "Song Jiang", "From second to first", red],
    ["company", "The company", "Word and deed", green], ["lu", "Lu Junyi", "Captive and rival", blue]]
    .map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const find = id => events.find(e => e.id === id);
  const link = (from, to, label, note) => ({
    from, to, kind: "causal", label, note, books: [title], locator: find(from).locator + " · " + find(to).locator, refs: [0],
  });
  const links = [
    link("orders", "visitor", "Filial duty", "Song explains why he must go on."),
    link("elder", "second", "Seniority", "Song gives way to the older man."),
    link("appeal", "acting", "A temporary seat", "Lin and Wu lead him to the chair."),
    link("capture", "terms", "Shi alive", "Song says Lu meets Chao’s condition."),
    link("lots", "dongping", "The first city", "The lots send Song to Dongping."),
    link("reading", "first", "Heaven’s order", "Song invokes the reading to settle precedence."),
  ];
  const route = (name, note, select) => ({ name, note, refs: [0], stops: events.filter(select).map(e => e.name) });
  return { ...common, id: groupId + "-timeline", name: "Who takes the chair?",
    note: "Read across in passage order. At the feast Song gives way to Chao. Later he takes the chair on condition that he give it up. Follow Lu to see who fulfils the condition and who refuses the prize.",
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Selected passages in chapter order", cartouche: [278, 39],
      chronology: { basis: "Chapters 35–41 follow Song from his father’s warning to their reunion. Chapter 59 makes his first chair provisional. In 67 Lu captures Shi Wengong, yet in 70 Song heads the inscription.",
        uncertainty: "Each step is a selected passage. The breaks skip intervening chapters. Lu’s final vision belongs to the night of the oath. It supplies no later history for the band.", refs: [0] },
      scale: { unit: "passage", xLeft: 163, xRight: 1361, segments, breakGap: 16 }, eras, tracks, events, links,
      annotations: [{ at: [185, 804], width: 275, title: "A seat for a newcomer?", text: "In chapter 40 Song puts the newcomers on the right to wait for a reckoning of merit. A later arrival will have a claim on the first chair." }],
      axis: { label: "Chapter", ticks: events.filter((e, i) => i === 0 || e.date !== events[i - 1].date)
        .map(e => ({ t: e.t, segment: e.segment, label: e.date.slice(4), major: true })) } },
    books: books([route("The succession", "Chapters 35–70 · Follow each claim on the first chair.", e => e.track !== "lu"),
      route("Lu Junyi", "Chapters 60–70 · Start on the road and end at the plaque beyond the dream.", e => e.track === "lu" || ["kneeling", "offer", "first"].includes(e.id))]) };
}
write(succession());

// The three households enter the same conversation in chapter 41. Only
// descent lines run between rows. The oath belongs beneath the families.
function kin() {
  const t = tree({ rows: [208, 430], left: 55, right: 1345, gap: 43 });
  const member = (id, row, name, epithet, house, locator, note, rank) => {
    const locus = rank ? " · " + inscription[rank - 1][0] : "";
    t.person(id, row, name, epithet, { w: 218, h: 94, house, size: 18,
      major: id === "jiang" || id === "father", solid: id === "jiang", ...cite(locator + locus, note) });
  };
  member("gongsun", 0, "Gongsun’s mother", "At home in Jizhou", "gongsun", chapter(41, "10024–10029, 10037–10040"),
    "Gongsun Sheng says his mother loves quiet and could not bear a fright. When Song suggests bringing her to Liangshan, her son speaks for her.");
  member("father", 0, "Song Taigong", "A father’s warning", "song", chapter(35, "8313–8319") + " · " + chapter(41, "10013–10020"),
    "He warns his son against joining the band. At the reunion he tells how the men came in the night and put him in a sedan chair before he could ask why.");
  member("mother", 0, "Li Kui’s mother", "Waiting for Li Da", "li", chapter(42, "10174–10184, 10220–10224"),
    "She asks Li Kui to wait for his elder brother. Later on the ridge Li Kui leaves her to fetch water. He finds blood and tiger cubs and takes her for dead.");
  member("sheng", 1, "Gongsun Sheng", "Rank 4 · front", "gongsun", chapter(41, "10024–10043"),
    "The feast for the Song family makes him think of his own mother. Chao Gai lets him leave. Gongsun Sheng crosses Jinsha beach on his way home.", 4);
  member("qing", 1, "Song Qing", "Rank 76 · back", "song", chapter(17, "3892–3895") + " · " + chapter(35, "8319–8323"),
    "Song Jiang asks his younger brother to look after their father at home. At Liangshan Song Qing oversees the feasts (ch. 70 · L16877).", 76);
  member("jiang", 1, "Song Jiang", "Rank 1 · front", "song", chapter(35, "8366–8374") + " · " + chapter(41, "10012–10021"),
    "He cites his father when he refuses to stay at Liangshan. Once seated second, he greets that same father in the hall and thanks the company for reuniting them.", 1);
  member("kui", 1, "Li Kui", "Rank 22 · front", "li", chapter(41, "10045–10056") + " · " + chapter(42, "10174–10182"),
    "He asks why Song can bring his father up the mountain while his own mother suffers. At home he tells her that he has become an official.", 22);
  member("da", 1, "Li Da", "The elder brother", "li", chapter(42, "10079–10081, 10180–10189"),
    "Li Da arrives with food and contradicts his brother. He says the authorities have come after him on Li Kui’s account.");
  const ties = [
    ["gongsun", "sheng", "41 · L10024–10029", "At the feast Gongsun Sheng remembers his mother."],
    ["father", "qing", "17 · L3892–3895", "The younger son farms with his father."],
    ["father", "jiang", "35 · L8313–8319", "The father speaks to Song Jiang in private."],
    ["mother", "kui", "42 · L10174–10182", "Li Kui returns for his mother."],
    ["mother", "da", "42 · L10180–10184", "Li Da addresses their mother."],
  ];
  for (const [from, to, where, fact] of ties) t.link(from, to, "parent", { note: "Ch. " + where + " · " + fact });
  const { nodes, edges, crossings } = t.layout();
  if (crossings.length) throw Error(crossings.join("\n"));

  const words = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
  const draw = (part, fill = "card") => part.structures.map(s => ({ path: outline(s.points), fill, stroke: "pen", weight: 1.2 }));
  const man = (x, pose, flip = false) => draw(F.person(x, 650, { pose, flip, dress: "robe", scale: 6 }));
  const scene = (name, lines, note, marks) => ({ name, ...cite(chapter(41, lines), note), marks });
  const stage = (x, first, second) => [
    { path: outline(box(x - 148, 651, 296, 3)), fill: "trim" },
    words(x, 695, first, 25), words(x, 730, second, 21, true),
  ];
  const sedan = group(shape(box(526, 618, 230, 6)), shape(box(592, 552, 99, 76)),
    shape([[570, 552], [603, 542], [633, 526], [650, 526], [677, 542], [713, 552]]),
    shape(box(607, 565, 70, 53)), shape(box(575, 622, 133, 11)), shape(box(584, 633, 8, 18)), shape(box(691, 633, 8, 18)));
  const vignettes = [
    scene("A visit", "10024–10043", "Gongsun Sheng takes his leave. He declines Song’s suggestion to bring his mother to Liangshan.",
      [...man(205, "walk", true), ...stage(204, "A son leaves", "He will visit his mother.")]),
    scene("The reunion", "10010–10021", "Song Qing comes with the sedan chair. Song Jiang bows to his father in the hall. The chair here recalls how his father arrived.",
      [...draw(sedan), ...man(814, "bow", true), ...stage(695, "A father arrives", "His sons meet in the hall.")]),
    scene("An objection", "10045–10056", "Li Kui cries out after Gongsun Sheng has gone. He wants the same chance for his mother.",
      [...man(1185, "spread", true), ...stage(1184, "A son protests", "Why leave his mother behind?")]),
    { name: "The oath", ...cite(chapter(70, "16884–16905"),
      "Song leads the oath of the 108. Their appeal to Heaven and Earth creates a new way of speaking about family."),
      marks: [{ path: outline(box(76, 779, 1248, 2)), fill: "trim" },
        words(700, 834, "On the mountain, Song leads the oath", 35),
        words(700, 885, "They take the stars as brothers and Heaven and Earth as parents.", 27, true)] },
  ];
  return { ...common, id: groupId + "-kin", name: "Whose parents?",
    note: "Follow three households through chapter 41. The feast for Song’s father prompts a request to leave, then a protest. The lines show family ties. In chapter 70 the oath gives the company another language for kinship. Numbers refer to the stone. The figures and sedan chair are imagined.",
    geography: { chart: "genealogy", cartouche: [700, 66], subtitle: "Three households in chapter 41", nodes, edges, vignettes,
      houses: [{ id: "gongsun", name: "Gongsun", color: green }, { id: "song", name: "Song", color: red },
        { id: "li", name: "Li", color: blue }] }, books: books() };
}
write(kin());

// The modern city points cannot place either landing. Use two profiles of
// the approach, separated in time. The later party's shore has no name.
function marsh() {
  const divide = 519, highWater = 409, lowWater = 793;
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
  const leg = (from, to, via, mode = "land") => passages.push({ from, to, directed: true, via, mode });
  leg(huangmen, inn, [[173, 363], [239, 371]]);
  leg(inn, jinsha, [[396, 407], [490, 419], [615, 413]], "river");
  leg(jinsha, pavilion, [[737, 381], [798, 364]]);
  const gates = [[947, 323], [1024, 292], [1101, 261]];
  leg(pavilion, assembly, gates);
  leg(jinsha, assembly, [[759, 375], anchors.pavilion, ...gates]);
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
      "Zhu Gui introduces Lin. Wang Lun reads the letter and invites him to the fourth chair. His place on the later stone is sixth.", 6),
  ]);
  const guest = route("Song Jiang under guard", "Chapter 35", gold, "The visitor agrees to one night. He goes on to Jiangzhou in chapter 36.", [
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
  const lu = route("Lu Junyi", "Chapters 60–61", blue, "Yan Qing warns against taking the road to Tai’an. The hollow circle marks the intended destination. The journey shown ends at Liangshan.", [
    stop(daming, "lu/warning", "Yan Qing warns Lu", 60, "14438–14449, 14522–14528",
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
  const label = (x, y, size, kind = "plain") => [x, y, 0, size, kind];
  return { ...common, id: groupId + "-land", name: "Up to Liangshan", anchors, passages,
    note: "Lin crosses in winter. Song returns by the same beach in chapter 40. The lower scene follows Lu to an unnamed shore and a greeting before the three barriers. The hall has changed its name since chapter 59. Read both approaches from left to right. The slopes, water depths, buildings, clothing, relative positions and spacing are schematic.",
    geography: { chart: "land", allEstimated: true, climate: "none", cartouche: [223, 63], panels: { y: [divide] } },
    books: books([lin, guest, song, lu]), land: { coast: [] }, scene: group(parts), places: { settlements,
      regions: { "Jinsha beach and the ascent": panel(22, 22, 1378, divide), "The capture": panel(22, divide, 1378, 936) },
      titles: {
        "Lin comes by boat": label(696, 91, 38, "warning"),
        "Song returns by the same beach": label(696, 135, 26),
        "10 and 40  ·  The same landing": label(694, 179, 20),
        "A signal to the reeds": label(433, 266, 19),
        "Three barriers": label(1024, 194, 20),
        "Chao keeps the first chair": label(1235, 376, 18, "warning"),
        "Lu comes as a captive": label(696, 582, 35, "warning"),
        "60 and 61  ·  Song kneels first": label(696, 628, 23),
        "Tai’an proposed": label(308, 622, 19),
        "Lu refuses the chair": label(1253, 795, 18, "warning"),
        "Two approaches  ·  No distance scale": label(687, 919, 19),
      } } };
}
write(marsh());
