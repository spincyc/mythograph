// node tools/generators/liaisons.js [data/liaisons[-timeline]]
// The printed headings, datelines and line numbers belong to the French
// Gutenberg 52006 text, including its header. XL closes on its second appearance.
const assert = require("node:assert/strict");
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { segments, cast, source } = require("../../research/expansion-v6/liaisons.json");
const { round } = require("../kit/shapes");
const title = "Les Liaisons dangereuses";
const companion = "liaisons";
const sources = [source.url];
const names = new Map(cast.map(c => [c.id, c.label]));
const letters = new Map(segments.map(s => [s.letter, s]));
const months = new Map([
  ["août", ["August", 0]], ["septembre", ["September", 31]], ["octobre", ["October", 61]],
  ["novembre", ["November", 92]], ["décembre", ["December", 122]], ["janvier", ["January", 153]],
]);
const date = ({ day, month }) => day + " " + months.get(month)[0];
const cite = (locator, note) => ({ locator, note, refs: [0], books: [title] });
const refs = {
  wager: "LXXXI · ll. 7700–7708, 8086–8095",
  bell: "LXXXV · ll. 8379–8391, 8660–8707, 8725–8727",
  story: "LXXXVII · ll. 8771–8779, 8823–8844",
  transfer: "CLXIII · ll. 15517–15530",
  rumour: "CLXVIII · ll. 15832–15851",
  numbers: "CLXVIII · note 54, l. 15853",
  doubt: "CLXVIII · ll. 15855–15865",
  disclosure: "CLXIX · ll. 15937–15946",
  revenge: "CLXIX · ll. 15954–15960",
  defence: "CLXIX · ll. 15962–15966",
  copies: "CLXIX · ll. 15968–15982",
  guard: "CLXXI · ll. 16120–16130",
  applause: "CLXXIII · ll. 16274–16305",
};
const wager = "Merteuil tells Valmont she means to win Prévan and keep him from boasting about it. She boasts first.";
const bell = "Merteuil tells Valmont that she opened the door to Prévan. When she rang the bell, Victoire summoned the servants Merteuil had ordered her to keep waiting.";
const chance = "Writing to Mme de Volanges, Merteuil credits good luck for the servants still being awake. She says all Paris knows of the scandal and Prévan is in prison.";
const transfer = "Bertrand sees Valmont have a great bundle of papers handed to Danceny. He knows how much Valmont valued them. He cannot say what they contain.";
const rumour = "Mme de Volanges hears that Danceny let anyone read the letters. Two attract particular notice. She reports what people say in Paris and questions their story.";
const doubt = "Mme de Volanges doubts that either man still cared for Merteuil. How could she have been the object or the author of their quarrel?";
const revenge = "Danceny blames Merteuil alone for his quarrel with Valmont. He says Valmont charged him to take revenge for them both.";
const defence = "Danceny says he barely knows Prévan. He publishes LXXXV so Prévan can answer the judgement of society. Merteuil’s instructions to Victoire undermine her story of good luck.";
const applause = "Volanges passes on a spectator’s account. The women leave Merteuil sitting alone. The crowd welcomes Prévan with applause. The return of his rank is still only an expectation.";
const guard = "Rosemonde promises to guard the papers. She asks leave to withhold them even from Danceny unless he needs them for his defence.";

// In both views a reader can open the same passages. Use the writer’s date,
// even when the scene described happened earlier or an enclosure contradicts it.
function passages() {
  const events = [];
  function add(t, id, name, lines, note, options = {}) {
    const { sender, heading, dateline, addressee } = letters.get(t);
    const track = ["rosemonde", "bertrand", "tourvel"].includes(sender) ? "other" : sender;
    const locator = (t === 1 ? "I" : heading) + " · ll. " + lines;
    events.push({ id, name, t, track, readingOrder: t, date: date(dateline), clockValue: t === 1 ? "I" : heading,
      worldT: months.get(dateline.month)[1] + dateline.day, actors: [sender, addressee].filter(Boolean),
      ...cite(locator, note), ...options });
  }
  const major = { major: true };
  const disputed = { certainty: "disputed", major: true };
  add(1, "desk", "The desk key", "1460–1465, 1518–1521",
    "Cécile has her own key to the desk. She still needs someone to carry her letter to Sophie.");
  add(2, "match", "A marriage planned", "1551–1558",
    "Merteuil tells Valmont of the intended match between Cécile and Gercourt. She sees a chance for revenge.");
  add(16, "harp", "Among the strings", "2513–2523",
    "Cécile finds Danceny’s folded letter in her harp. She rereads the unsealed page four times and puts it in her desk.", major);
  add(17, "overture", "Danceny’s letter", "2567–2582, 2605 / XVI · ll. 2513–2523, 2562",
    "We have already read Cécile’s account dated 19 August. Only now do we see his letter dated the 18th.");
  add(18, "promise", "A pencilled promise", "2659–2671",
    "Cécile leaves a slip among the harp strings promising a reply. Her answer is still to come.");
  add(34, "dijon", "The false postmark", "3827–3848",
    "Valmont admits forging a Dijon postmark. He watches Rosemonde open the box and Tourvel break the seal. He tells us nothing of Rosemonde reading it.", major);
  add(40, "insert", "Pause to read", "4308–4312, 4440–4454, 4502",
    "Valmont asks Merteuil to read two letters. His own breaks off, resumes after XLII and carries 27 August at its close.", major);
  add(41, "first-insert", "Tourvel objects", "4317–4333, 4374",
    "Tourvel reproaches Valmont for slipping letters to her. Her letter dated 25 August interrupts the one Valmont dates two days later.");
  add(42, "second-insert", "Valmont’s answer", "4379–4388, 4435",
    "The reply to Tourvel ends on 26 August. Turn back to XL for the conversation with Merteuil.");
  add(44, "threat", "A private grievance", "4684–4718",
    "Valmont reads Volanges’s warnings to Tourvel. In fury he threatens to hurt Volanges through her daughter. He has a motive of his own.");
  add(47, "relay", "Read, seal and post", "4925–4936",
    "Valmont says Émilie has read the letter. He now asks Merteuil to read it, seal it and put it in the post.");
  add(61, "seizure", "The desk unlocked", "5776–5800, 5815–5819",
    "Cécile’s mother demands the desk key and takes Danceny’s letters. Cécile suspects her maid and hopes Merteuil will help. A note says her letter for Danceny never came to hand.", major);
  add(62, "return", "A return demanded", "5844–5850",
    "Volanges encloses Danceny’s letters and asks him to send her Cécile’s in return.");
  add(63, "betrayal", "Who told her mother?", "5885–5908, 5998–6018",
    "Merteuil says she herself pointed Volanges to the drawer. She refused to carry Cécile’s letter and suggests bringing Victoire into the secret.", { kind: "revelation", ...major });
  add(64, "draft", "The draft · 7 Sept", "6082–6086, 6184",
    "Danceny’s draft for Volanges bears 7 September. The heading attaches this draft to Valmont’s letter LXVI.", major);
  add(65, "open", "Open · 9 Sept", "6189–6200, 6262",
    "Danceny writes to Cécile. His letter, dated 9 September, goes open to Merteuil inside LXVI.");
  add(66, "yesterday", "Both written on 8 Sept?", "6272–6277, 6325",
    "On 9 September Valmont says Danceny wrote both enclosures in front of him yesterday and dated both today. That puts composition on the eighth by his account. The seventh on LXIV remains unexplained.", disputed);
  add(81, "wager", "Prévan must keep quiet", "7700–7708, 8086–8095", wager, major);
  add(85, "bell", "Servants on cue", "8379–8391, 8660–8707, 8725–8727", bell, major);
  add(87, "chance", "Servants by chance", "8771–8779, 8823–8844", chance, disputed);
  add(88, "refusal", "Cécile refuses", "8880–8894",
    "Cécile fears what could happen with a duplicate key to her room. She would sooner wait for the letters.");
  add(95, "pressure", "Pressure over the key", "9309–9319",
    "Cécile gives way over the key and reproaches Valmont for writing to Danceny about her refusal.");
  add(96, "withhold", "A calculated delay", "9437–9454",
    "Valmont admits he deliberately held back a letter. He then offered a duplicate key as the remedy and enlisted Danceny to press Cécile.");
  add(97, "assault", "Expecting a letter", "9581–9605",
    "Cécile tells Merteuil that Valmont used the key while she slept. She expected a letter. He threatened to blame her. Her agreement about the key gave no consent to his assault.", major);
  add(102, "confession", "Love without a name", "10211–10246",
    "Tourvel tells Rosemonde she is leaving. She puts in writing the confession of love she longs to make to the man himself.");
  add(103, "guess", "Rosemonde knows", "10305–10319",
    "Rosemonde points out that Tourvel has never once written the man’s name. She says she knows whom Tourvel means.");
  add(105, "mockery", "A cruel answer", "10544–10580",
    "Merteuil mocks Cécile’s distress and suggests that confiding in her mother would have meant spending her life in a convent.");
  add(109, "hidden", "Hidden for four days", "11028–11037",
    "Cécile gives Valmont a letter from Merteuil. She says she hid it for four days, locking herself away to reread it.");
  add(118, "secret", "Too private for paper", "11919–11923, 11989–12000",
    "Danceny asks Merteuil to return. Some things that he can tell a friend, he says, are too delicate to commit to writing.", major);
  add(125, "victory", "A boast with a doubt", "12438–12464",
    "Valmont announces his triumph to Merteuil. A feeling he cannot name threatens to make him as helpless as a schoolboy.");
  add(127, "silence-read", "Silence misread", "12842–12859",
    "Merteuil says Valmont has taken her silence for agreement. Now she writes an explicit refusal.");
  add(128, "named", "Valmont named", "12912–12935",
    "Tourvel tells Rosemonde that her life belongs to Valmont. This time the name is there on the page.");
  add(136, "reclaim", "Letters demanded back", "13597–13609",
    "Tourvel asks Valmont for her letters back. She wishes the pages had never existed.");
  add(141, "model", "Words for a parting", "14031–14061",
    "Merteuil tells a story that includes a ready-made dismissal. Valmont can borrow every word of it.");
  add(142, "copy", "Valmont copies it", "14084–14093",
    "Valmont says he copied the dismissal and sent it to Tourvel the previous evening.");
  add(143, "forward", "Tourvel’s enclosure", "14142–14149, 14164 / CXLII · ll. 14084–14093, 14124",
    "Tourvel encloses for Rosemonde a letter she received yesterday. Valmont’s dispatch and her receipt both point to 26 November. It may be his copy, though she gives no quotation.", { certainty: "inferred" });
  add(153, "war", "A reply declares war", "14990–15000",
    "Valmont asks for a brief answer. Merteuil writes her declaration of war at the foot of his letter.", major);
  add(161, "dictation", "No named recipient", "15387–15394",
    "Tourvel dictates to her maid. Three dots leave the intended reader unnamed.");
  add(162, "challenge", "The challenge", "15468–15482",
    "Danceny says he has seen proof in Valmont’s hand. He proposes that they meet at Saint-Mandé the following morning.");
  add(163, "transfer", "Bertrand sees papers", "15500–15530", transfer, major);
  add(168, "rumour", "Volanges doubts it", "15832–15865",
    "Volanges hears that letters are circulating in Paris. She doubts that Merteuil caused the duel. Note 54 identifies the pair everyone singles out as LXXXI and LXXXV.", disputed);
  add(169, "publish", "Two made public", "15937–15946, 15954–15982",
    "Danceny admits publishing two letters from Valmont’s papers. The second defends Prévan.", { kind: "revelation", ...major });
  add(169, "blame", "Merteuil alone?", "15954–15960", revenge, disputed);
  add(171, "guard", "Rosemonde’s promise", "16120–16130", guard);
  add(173, "applause", "Applause for Prévan", "16274–16305", applause, major);
  add(174, "packet", "Cécile’s letters", "16331–16337",
    "Danceny tells Rosemonde the packet he is sending contains all of Cécile’s letters. Her mother asked for them back in September.");
  add(175, "silence", "The sequel withheld", "16457–16474",
    "Volanges dates the last letter 14 January. In note 57 the editor declines to tell us what happened next to Cécile and Merteuil.");
  return events;
}

function board() {
  const spec = [];
  const text = (at, text, size, style, tint, anchor) => spec.push({ mark: "text", at, text, size, style, tint, anchor });
  const card = (id, box, title, text, locator, note, style = {}) =>
    spec.push({ mark: "card", id, box, title, text, ...cite(locator, note), size: 23, ...style });
  const link = (id, from, to, name, locator, note, style) =>
    spec.push({ mark: "link", id, from, to, name, ...cite(locator, note), ...style });

  text([890, 57], "Did Merteuil cause the duel?", 24, "title");
  card("doubt", [445, 74, 370, 75], "Volanges doubts it", "CLXVIII · To Rosemonde", refs.doubt, doubt,
    { line: "dashed", tint: "blue", size: 28 });
  card("blame", [965, 74, 370, 75], "Danceny blames her", "CLXIX · He holds her solely responsible", refs.revenge, revenge,
    { tint: "red", size: 28 });
  link("quarrel", "doubt", "blame", "Two accounts of the quarrel", refs.doubt + " / " + refs.revenge,
    "The two letters offer opposite explanations. Danceny’s admission tells us how many letters he released. It cannot settle who caused the quarrel.",
    { line: "dotted", label: "or", size: 22 });

  // Each heading gets a column. The one unnumbered answer shares its
  // column with the letter above it, outside the count of segments.
  const rows = [
    ["valmont", "Valmont"], ["tourvel", "Tourvel"], ["cecile", "Cécile"], ["danceny", "Danceny"],
    ["mother", "Volanges"], ["rosemonde", "Rosemonde"], ["other", "Other hands"], ["merteuil", "Merteuil"],
  ];
  const x = i => round(176 + 1170 * i / (segments.length - 1));
  const row = id => 234 + 28 * rows.findIndex(r => r[0] === id);
  const ticks = [];
  for (const [i, s] of segments.entries()) {
    if ([1, 175].includes(s.letter) || (s.letter % 10 === 0 && s.id !== "l040b")) ticks.push([i, String(s.letter)]);
  }
  text([98, 199], "Print order", 15, "heading");
  spec.push({ mark: "axis", from: [x(0), 208], to: [x(175), 208], range: [0, 175], ticks, side: "above", size: 16 });
  for (const [i, [id, label]] of rows.entries()) {
    const y = row(id);
    if (i % 2) spec.push({ mark: "band", box: [159, y - 11, 1203, 22], tint: id === "merteuil" ? "red" : "ink" });
    text([142, y + 5], label, 18, "label", id === "merteuil" ? "red" : "ink", "end");
  }
  const choices = new Map(passages().filter(e => e.id !== "blame").map(e => [e.t, e]));
  segments.forEach((s, i) => {
    const { letter, sender, addressee, lines, id, dateline } = s;
    const name = letter === 1 ? "I" : s.heading;
    const shown = name + (id === "l040b" ? " resumed" : "");
    const y = row(rows.some(([key]) => key === sender) ? sender : "other");
    const featured = [81, 85].includes(letter), extra = choices.get(letter);
    const address = names.get(sender) + (addressee ? " to " + names.get(addressee) : " to an unnamed reader");
    const closing = dateline ? "Dated " + date(dateline) + "." : "The date comes at the end of XL, after XLII.";
    const detail = extra && id !== "l040" ? " " + extra.note : "";
    spec.push({ mark: "dot", id, name: shown + " · " + (dateline ? date(dateline) : "first part"),
      at: [x(i), y], r: featured ? 7 : 3, shape: featured ? "diamond" : "circle",
      tint: featured ? "red" : sender === "merteuil" ? "rose" : "ink",
      ...cite(shown + " · ll. " + lines.join("–"), address + ". " + closing + detail) });
  });
  link("resume", "l040", "l040b", "XL holds two letters", "XL–XLII · ll. 4308–4319, 4435–4454",
    "Valmont interrupts his letter for Merteuil to read XLI and XLII. The heading after XLII picks up XL again.",
    { bend: "arc", via: [[x(40.5), 219]], tint: "teal", weight: 2.6 });
  spec.push({ mark: "dot", at: [x(segments.findIndex(s => s.letter === 153)), row("merteuil")],
    shape: "ring", tint: "teal", r: 3.7, id: "answer", name: "CLIII · Merteuil answers",
    ...cite("CLIII · ll. 14990–15000", "Merteuil adds her reply at the foot of Valmont’s letter. The two hands share a single number.") });

  // The first and last columns distinguish reports, admissions and the
  // editor’s numbering. No path leads from hearsay to a physical paper.
  text([187, 495], "Who saw what?", 18, "heading");
  card("bundle", [46, 519, 282, 87], "Bertrand sees papers", "CLXIII · He cannot name them", refs.transfer, transfer, { shape: "plain" });
  card("gossip", [46, 664, 282, 87], "All Paris reads them?", "CLXVIII · Volanges hears the talk", refs.rumour, rumour,
    { line: "dotted", tint: "blue", weight: 1.6 });
  card("numbers", [46, 809, 282, 87], "Note 54 names two", "LXXXI and LXXXV", refs.numbers,
    "The two numbers come from the note attached to Volanges’s account of Paris gossip. In the next letter Danceny himself gives the reasons for each disclosure.", { shape: "plain" });
  link("gloss", "gossip", "numbers", "The numbers in the note", refs.rumour + " / " + refs.numbers,
    "Where Volanges describes a life story and a defence of Prévan, the note supplies two letter numbers.", { line: "dotted", tint: "blue" });
  text([1213, 495], "What Paris hears", 18, "heading");
  card("chance", [1072, 519, 282, 87], "By sheer good luck", "LXXXVII · Merteuil to Volanges", refs.story, chance, { line: "dashed", tint: "blue" });
  card("applause", [1072, 664, 282, 87], "Applause for Prévan", "CLXXIII · A spectator’s story", refs.applause, applause, { shape: "plain" });
  card("guard", [1072, 809, 282, 87], "Under her guard", "CLXXI · Rosemonde to Danceny", refs.guard, guard, { shape: "plain" });

  const publications = [
    [81, 527, "The wager", "She will silence Prévan", refs.wager, wager, "Shared revenge", refs.revenge, revenge],
    [85, 873, "The bell", "She had the servants wait", refs.bell, bell, "Prévan’s defence", refs.defence, defence],
  ];
  for (const [number, cx, heading, detail, locus, story, reason, motive, explanation] of publications) {
    const { id, heading: roman } = letters.get(number);
    const original = "original-" + number, copy = "copy-" + number, star = "publish-" + number;
    const linkX = cx + (number === 81 ? -120 : 120);
    const locator = refs.numbers + " / " + refs.disclosure + " / " + refs.copies;
    card(original, [cx - 143, 496, 286, 110], roman + " · " + heading, detail, locus + " / " + locator,
      story + " Danceny says he keeps this original.", { size: 29, shape: "page", tint: "red", weight: 2 });
    link("paper-" + number, id, original, roman + " in Valmont’s papers", locus + " / " + locator,
      "Merteuil addresses Valmont. Danceny names Valmont as the source of the papers and singles out two letters. Note 54 supplies their numbers.",
      { tint: "red", weight: 2.5, bend: "elbow" });
    card(copy, [cx - 143, 812, 286, 84], roman + " · Copy", "Danceny sends it to Rosemonde",
      locator + " / " + refs.guard, "Danceny sends Rosemonde a copy of " + roman + " with the rest of the correspondence. She promises to keep the deposit safe.",
      { tint: "teal", shape: "page", size: 26 });
    link("duplicate-" + number, original, copy, roman + " copied for Rosemonde", locator,
      "Danceny’s packet contains a copy of " + roman + ". He keeps the original. He leaves the copyist unnamed.",
      { bend: "elbow", via: [[linkX, 705]], arrow: "end", tint: "teal", weight: 2 });
    // An eight-point printer’s star for each admission, with the larger
    // star opening the case for Prévan. Its size carries no count of readers.
    const radius = number === 81 ? 39 : 53;
    const points = Array.from({ length: 17 }, (_, j) => {
      const a = j * Math.PI / 8, r = j % 2 ? radius * 0.44 : radius;
      return [round(cx + r * Math.sin(a)), round(694 - r * Math.cos(a))];
    });
    const publication = [refs.numbers, refs.disclosure, motive, ...(number === 85 ? [refs.bell, refs.story] : [])].join(" / ");
    const starClaim = number === 85
      ? cite("LXXXV · 8675–8678 / CLXVIII · note 54, 15853 / CLXIX · 15962–15966",
        "Merteuil had the servants wait for her signal. Danceny publishes her own account to defend Prévan.")
      : cite("CLXVIII · note 54, 15853 / CLXIX · 15944–15960", revenge);
    spec.push({ mark: "shape", points, fill: "gold", tint: "red", weight: 3, id: star, name: roman + " · " + reason,
      ...starClaim });
    link("release-" + number, original, star, roman + " made public", publication,
      explanation, { weight: 3, tint: "red" });
    text([cx, 783], reason, number === 81 ? 24 : 29, "label", "red");
  }
  link("stories", "original-85", "chance", "Two versions of the bell", refs.bell + " / " + refs.story,
    "For Valmont the servants wait by design. For Volanges their presence comes as a happy surprise.", { line: "dashed", tint: "blue", weight: 1.8 });
  link("deposit", "copy-85", "guard", "The deposit with Rosemonde", refs.copies + " / " + refs.guard,
    "Rosemonde undertakes to keep the whole deposit, including both copies.", { arrow: "end", tint: "teal" });
  text([700, 925], "Danceny publishes two letters and keeps both originals.", 18, "caption");
  return {
    name: "Two letters exposed",
    note: "Each dot opens a letter in print order. XL bridges two enclosures. The ring marks Merteuil’s reply on Valmont’s own page in CLIII. Follow the two diamonds from Merteuil’s row to the originals Danceny keeps. Each star opens his reason for making a letter public. Compare the servants in LXXXV with the same servants in LXXXVII.",
    limits: "The 175 numbered letters take 176 places in print. Headings give intended readers. They cannot establish delivery. The stars show Danceny’s two admissions. Volanges hears of wider circulation. Note 55’s claim about the heirs of Rosemonde leaves the later fate of these two originals unclear.",
    geography: { chart: "diagram", archetype: "board", cartouche: [221, 102], subtitle: "175 letters · 176 passages", spec },
    routes: [],
  };
}

function generate(id, make) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const { routes, limits, ...sheet } = make();
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { bytes, limit } = writeSheet(dir, {
    id, title, companion, author: "Pierre Choderlos de Laclos", category: "Literary & historical",
    sources, preview: [0, 0, 1400, 960], ...sheet,
    books: [{ title, sources, routes, limits: "Lines include the header of Gutenberg 52006, French edition of 1913. " + limits }],
  });
  assert.ok(bytes < limit, id);
  console.log(id, bytes, limit);
}
generate(companion, board);

function timeline() {
  const events = passages();
  const tracks = [
    ["cecile", "Cécile", "#904c74"], ["valmont", "Valmont", "#235480"],
    ["merteuil", "Merteuil", "#9a2d22"], ["danceny", "Danceny", "#1b5f5c"],
    ["mother", "Volanges", "#835208"], ["other", "Other writers", "#623878"],
  ].map(([id, label, tint]) => ({ id, label, tint, kind: "thread" }));
  const writers = new Set(events.flatMap(e => e.actors));
  const actors = cast.filter(c => writers.has(c.id));
  const byId = new Map(events.map(e => [e.id, e]));
  function join(from, to, label, note, kind = "convergence", certainty = "canonical") {
    const locator = [from, to].map(id => byId.get(id).locator).join(" / ");
    return { from, to, label, kind, certainty, ...cite(locator, note) };
  }
  const links = [
    join("harp", "seizure", "The desk key", "Cécile puts the first letter in her desk. Her mother later demands the key."),
    join("seizure", "betrayal", "The informer", "Cécile suspects her maid. Merteuil tells Valmont how she pointed Volanges to the correspondence."),
    join("draft", "yesterday", "Two datelines", "The heading joins the draft to Valmont’s letter. The draft is dated two days earlier than he says.", "divergence", "disputed"),
    join("withhold", "assault", "The same key", "Valmont explains how he obtained the key. Cécile describes waking to find him in her room."),
    join("guess", "named", "The missing name", "Rosemonde supplies the name in her own mind. Tourvel eventually commits it to paper."),
    join("model", "copy", "Borrowed words", "Valmont tells Merteuil that he copied her dismissal."),
    join("bell", "publish", "Prévan’s defence", "Danceny invokes justice for Prévan. Note 54 in CLXVIII, line 15853, identifies the second letter as LXXXV."),
    join("rumour", "blame", "Who caused the duel?", "The two writers take opposite views of Merteuil’s role in the quarrel.", "divergence", "disputed"),
    join("return", "packet", "Cécile’s letters", "Volanges asks Danceny to return Cécile’s letters in September. In December he says he is sending them all to Rosemonde."),
  ];
  const phases = [
    ["Secrets", 0.5, 33.5], ["Opened letters", 33.5, 60.5], ["Two enclosures", 60.5, 80.5],
    ["Two stories", 80.5, 98.5], ["Confidences", 98.5, 135.5], ["The dismissal", 135.5, 152.5], ["Public papers", 152.5, 175.5],
  ].map(([label, t0, t1]) => ({ label, t0, t1 }));
  const ticks = [1, 34, 61, 81, 99, 136, 153].map(t => ({ t, label: t === 1 ? "I" : letters.get(t).heading, major: true }));
  const unrolledTicks = Array.from(months.values(), ([month, offset]) => ({ t: offset + 1, label: "1 " + month, major: true }));
  return {
    name: "When the letters surface",
    note: "Read across by letter number and down by writer. Unrolled follows the dates at the foot of the letters. Look for the enclosures in LXVI. The draft for Volanges and the open letter for Cécile travel together, yet carry different dates. At the end, compare the two accounts addressed to Rosemonde on 11 and 12 December.",
    limits: "The axis follows numbered letters. XL gets its date from its continuation after XLII. Each date belongs to a letter. Delivery, copying and the incidents recalled may fall on other days. The year is withheld.",
    places: { settlements: {}, titles: {} },
    geography: {
      chart: "timeline", archetype: "clock", cartouche: [295, 39], calendar: "Letters I–CLXXV · August to January",
      chronology: {
        basis: "The compiler says he usually follows the dates (lines 1293–1308). Compare XVI with XVII or XL with XLI and XLII. The strip counts letters. Unrolled aligns their printed dates from August to January.",
        uncertainty: "LXIV bears 7 September and LXV the ninth. On the ninth Valmont says both were written yesterday and dated today (LXVI, lines 6272–6277 and 6325). His account implies the eighth. The difference remains unresolved.",
        refs: [0],
      },
      axis: { ticks },
      clock: { t0: 0.5, t1: 175.5, format: "letter", stepMajor: 10, stepMinor: 1,
        phases, chimes: ticks, dial: { startAngle: 15, sweep: 330, innerLabel: "175 letters" },
        unrolledScale: { unit: "day", segments: [{ id: "dates", t0: 0, t1: 169 }] }, unrolledTicks },
      tracks, events, links,
      dynamic: {
        actors, projections: ["clock-strip", "unrolled", "reading"], defaultProjection: "clock-strip", timeUnit: "letter",
        presets: [
          { id: "dates", label: "Printed dates", projection: "unrolled", note: "Danceny dates XVII a day earlier than Cécile dates XVI." },
          { id: "september", label: "Two enclosures", projection: "clock-strip", domain: [60, 68], fitAxes: true,
            note: "The two letters Valmont sends to Merteuil carry different dates." },
          { id: "prevan", label: "Merteuil’s two stories", projection: "clock-strip", domain: [80, 89], fitAxes: true,
            note: "She tells Valmont the servants waited on her orders. She tells Volanges they happened to be awake." },
          { id: "papers", label: "The papers change hands", projection: "clock-strip", domain: [160, 176], fitAxes: true,
            note: "Bertrand sees the transfer. Only Danceny tells us what he retained." },
        ],
      },
    },
    routes: [{ name: "Letters in print order", stops: events.map(e => e.name), refs: [0], major: true,
      note: "Read from Cécile’s new key in I to note 57 after CLXXV. In CLXIX compare Danceny’s admission of publication with his explanation of the duel." }],
  };
}
generate(companion + "-timeline", timeline);
