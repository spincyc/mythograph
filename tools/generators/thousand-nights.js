// node tools/generators/thousand-nights.js [output root]
// Burton’s night headings, page breaks and the Barber’s changes of listener.
const assert = require("node:assert/strict");
const path = require("node:path");
const { arc, ring, round, smooth, times, turned } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");

const group = "thousand-nights";
const title = "The Thousand and One Nights";
const author = "Anonymous storytellers and compilers";
const sources = [
  "https://www.gutenberg.org/cache/epub/51252/pg51252-images.html",
  "https://www.gutenberg.org/cache/epub/51775/pg51775-images.html",
];
const output = process.argv[2] || path.resolve(__dirname, "../../data");
const write = sheet => {
  const result = writeSheet(path.join(output, sheet.id), {
    title, author, category: "Classical & mythic", companion: group, preview: [0, 0, 1400, 960], ...sheet,
  });
  console.log(sheet.id, result.bytes, "/", result.limit);
};

function board() {
  const spec = [];
  function cite(id, name, pages, note) {
    return { id, name, locator: "Burton I, " + pages, note, refs: [0], books: [title] };
  }
  const text = (at, text, size, style = "label", tint) => spec.push({ mark: "text", at, text, style, size, tint });
  const pts = points => points.map(p => p.map(round));
  const rule = (points, tint, weight = 1.2, line = "solid") =>
    spec.push({ mark: "rule", points: pts(points), tint, weight, line });
  const shape = (points, tint, weight = 1.5, fill = tint) =>
    spec.push({ mark: "shape", points: pts([...points, points[0]]), tint, fill, weight });
  function card(box, title, text, size, facts, opts = {}) {
    spec.push({ mark: "card", box, title, text, shape: "plain", size, ...opts, ...facts });
  }

  // One bracket at each interruption. The second reaches just one telling.
  const dawn = (x, y, bottom, radius, id, name, pages, note) => {
    const xy = (angle, r) => [x + r * Math.cos(angle), y - r * Math.sin(angle)];
    for (let i = 1; i < 12; i++) {
      const a = Math.PI * i / 12;
      rule([xy(a, radius + 4), xy(a, radius * (i % 2 ? 1.35 : 1.6))], "gold", 1.7);
    }
    shape(arc(x, y, radius, radius, 180, 360, 18), "gold", 1.7);
    rule([[x - radius - 10, y], [x + radius + 10, y]], "gold", 2);
    card([x - 56, y + 3, 112, 34], "Dawn", undefined, 23, cite(id, name, pages, note));
    for (const side of [-1, 1]) {
      rule([[x + side * 21, y + 41], [x + side * 9, y + 41],
        [x + side * 9, bottom], [x + side * 21, bottom]], "gold", 2, "dotted");
    }
  };

  text([558, 108], "Night 32", 31);
  text([1046, 108], "Night 33", 31);
  text([558, 140], "Before the interruption", 19, "caption");
  text([1046, 140], "Shahrazad repeats the end of the display", 19, "caption");
  dawn(739, 111, 829, 38, "dawn", "A wedding interrupted", "p. 337 · end of Night 32",
    "Daybreak stops Shahrazad. Her listeners must keep four tellings in mind, plus the bride the fifth brother imagines. There is still only one tray on the bench.");
  dawn(1101, 716, 829, 20, "next-dawn", "The next interruption", "p. 349 · end of Night 33",
    "The King of China orders the Barber brought to court. By this dawn the Tailor has finished, leaving only the Hunchback story inside Shahrazad’s audience.");

  // Read up the left margin, from the royal chamber to the seller’s thoughts.
  const layers = [
    [876, "The royal chamber", "Dunyazad asks for a story", "court", "p. 24 · first night",
      "Shahryar gives Shahrazad leave to tell a story. His court provides the starting point for the count."],
    [796, "Shahrazad", "To Shahryar and Dunyazad", "hunchback", "p. 255 · Hunchback, note 496",
      "Shahrazad places the Tailor in China. Burton says he prefers this setting for its distance. His note also reports Bassorah and a reading that pairs Bassorah with Kájkár."],
    [705, "The Tailor", "To the King of China", "tailor", "pp. 300–301, 316–317",
      "The Tailor recounts yesterday’s gathering. A young guest speaks against the Barber and leaves. The Barber then answers the company in his own defence."],
    [613, "The Barber", "To the company", "company", "pp. 317–319",
      "The Barber tells the company how he came before the Caliph in Baghdad. In that recollection the Caliph hears his tales about his brothers."],
    [449, "The Barber", "To the Caliph", "caliph", "pp. 319, 335, 338",
      "The speaker is still the Barber. His listener in this scene is the Caliph. The Barber addresses him again as soon as the glass breaks."],
    [265, "The fifth brother", "To himself", "forecast", "pp. 335–336",
      "Al-Nashshar counts on doubling his capital, then doubling it again. In his thoughts he is soon rich enough to demand the minister’s eldest daughter in marriage."],
  ];
  layers.forEach(([y, label, audience, id, pages, note], i) => {
    const tint = i === 5 ? "violet" : i === 4 ? "teal" : "ink";
    shape(i === 5 ? [[74,y-27],[101,y],[74,y+27],[47,y]] : ring(74, y, 23, 23, 30), tint);
    text([74, y + 8], String(i), 23, "label", tint);
    card([112, y - 30, 191, 60], label, audience, 23, cite(id, i ? label + " · " + audience : "The royal listeners", pages, note));
  });
  for (let i = 0; i < 5; i++) {
    const y = layers[i][0], next = layers[i+1][0];
    rule([[74, y - 30], [74, next + 33]], i === 4 ? "violet" : "ink", 1, i === 4 ? "dashed" : "solid");
  }

  const thought = { tint: "violet", shape: "box", line: "dashed", weight: 1.7 };
  card([338, 227, 152, 76], "200 dirhams", "His first hoped-for sale", 21,
    cite("profit", "The first imagined sale", "p. 335", "He prices his stock at twice its cost. No buyer has appeared."), thought);
  card([523, 227, 169, 76], "The bride", "He lowers his head", 24,
    cite("display", "The bride before dawn", "pp. 336–337 · Night 32",
      "The brother imagines himself so grand that the bride’s attendants must beg him to glance at her. He lowers his head until the display ends."), thought);
  card([786, 227, 167, 76], "The bride again", "He lowers his head", 22,
    cite("resume", "The bride after dawn", "p. 337 · Night 33",
      "Shahrazad repeats the bowed head and the end of the display. The wedding still belongs to the brother’s thoughts."), thought);
  card([986, 227, 158, 76], "500 dinars", "He gives to attendants", 22,
    cite("largesse", "The gift he imagines giving", "p. 337 · Night 33",
      "He pictures himself distributing a bag of five hundred dinars among the women who dress the bride."), thought);
  card([1177, 227, 172, 76], "He kicks at her", "She offers a cup", 22,
    cite("kick", "The gesture he acts out", "pp. 337–338 · Night 33",
      "The bride he imagines presses wine to his lips. As he pictures himself kicking her, his own foot moves."), thought);
  for (const [start, end] of [[490, 523], [692, 786], [953, 986], [1144, 1177]]) {
    rule([[start, 265], [end, 265]], "violet", 2, "dashed");
  }
  text([506, 201], "He imagines a fortune", 15, "heading", "violet");
  text([1066, 201], "The same imagined wedding", 15, "heading", "violet");

  // A rack of stylised vessels, then the fallen tray and detached shards.
  // Arrangement, profiles and number of pieces are illustration only.
  function flask(x, base, height, width, neck) {
    const edge = [[0, 0], [.72, 0], [1, -.24], [.94, -.48], [neck, -.74], [neck, -.96]];
    const side = sign => smooth(edge.map(([a, b]) => [x + sign * width * a, base + height * b]));
    const outline = [...side(-1), ...side(1).reverse()];
    shape(outline, "teal", 2);
    shape(ring(x, base - height * .96, width * neck + 3, 3, 16), "teal", 1.3, "paper");
    rule(arc(x, base - height * .39, width * .84, height * .34, 132, 194), "teal", 2.4);
  }
  flask(475, 444, 55, 19, .51);
  flask(532, 444, 86, 27, .32);
  flask(591, 444, 67, 21, .45);
  shape([[418, 446], [646, 446], [632, 459], [432, 459]], "gold", 2);
  rule([[385, 465], [669, 465]], "ink", 3.5);
  card([393, 477, 281, 66], "100 dirhams", "His glass stands on the bench", 30,
    cite("tray", "The glassware on the bench", "pp. 335–336",
      "The brother invests his entire share of the inheritance in glassware. The Barber interrupts the calculation to remind the Caliph how little the tray still holds."));

  shape(turned([[805, 376], [973, 376], [961, 389], [817, 389]], 22, 889, 383), "gold", 2);
  const pieces = [
    [[829,417],[859,424],[850,445]], [[874,411],[918,450],[891,449]],
    [[931,423],[963,467],[939,457]], [[982,430],[993,402],[1003,422]],
    [[1009,465],[1020,432],[1046,418]], [[1062,442],[1042,462],[1053,441]],
    [[1010,398],[1020,379],[1033,386]], [[961,426],[977,448],[969,455]],
    [[793,463],[819,442],[824,462]], [[851,465],[873,444],[883,461]],
    [[890,463],[913,457],[920,466]], [[980,465],[1001,449],[997,467]],
  ];
  pieces.forEach((p,i) => shape(p, i % 3 === 1 ? "red" : "teal", 2.2));
  card([786, 480, 293, 74], "The glass breaks", "His toe tips the tray off the bench", 32,
    cite("glass", "The glass breaks", "p. 338 · Night 33",
      "The kick lands on his merchandise. In the Barber’s account of his fifth brother, the tray falls from the bench and the stock shatters. The bride and the sale remain imaginary."),
    { shape: "box", tint: "red", weight: 3.4 });
  spec.push({ mark: "link", from: "kick", to: [1044, 403], bend: "arc", via: [[1178, 369]],
    arrow: "end", line: "dashed", weight: 3, tint: "red",
    ...cite("gesture", "What reaches the bench?", "p. 338",
      "He performs the kick he imagines. His outstretched toe is enough to explain why the glass breaks.") });
  card([1115, 440, 224, 101], "500 dinars", "He receives a stranger’s gift", 28,
    cite("purse", "The money he actually receives", "p. 338 · after the fall",
      "A woman on a mule sees his distress and tells a servant to help. The servant gives him a purse. Its contents match the sum he imagined giving away."), { shape: "round", tint: "teal" });

  // The outer voices close in order. The royal audience stays open.
  const rows = [
    ["defence", "The guest has left", "The Barber answers the company", "pp. 316–318",
      "The defence and the guest’s complaint are successive accounts at the same gathering.", "The defence ends", "The Barber finishes his sixth tale", "pp. 343–348",
      "After the fifth brother comes a sixth. The Barber finishes his defence and returns the telling to the Tailor."],
    ["gathering", "Yesterday’s feast", "The Tailor recalls both speakers", "pp. 300–301, 316–317",
      "The young guest and the Barber both speak in the gathering the Tailor describes.", "The Tailor resumes", "He finishes telling the king", "pp. 348–349",
      "The Tailor takes up his interrupted account and reports how the Hunchback came to dinner."],
    ["dinner", "A guest seems dead", "A piece of fish sticks in his throat", "p. 255",
      "The Hunchback’s apparent death sets the accounts before the King of China in motion.", "A burial order", "The king sends for the Barber", "p. 349",
      "Shahrazad repeats the order when Night 34 begins. The King of China still believes the man is dead."],
  ];
  rows.forEach(([id, left, sub, loc, detail, right, desc, end, note], k) => {
    const y = layers[3-k][0], edge = 994 + k * 32;
    card([355, y-32, 231, 64], left, sub, 22, cite(id, left, loc, detail));
    card([edge-206, y-32, 206, 64], right, desc, 22, cite(id+"-end", right, end, note));
    rule([[310,y],[346,y]], "blue", 1.8);
    rule([[598,y],[717,y]], "blue", 1.8);
    rule([[762,y],[edge-213,y]], "blue", 1.8);
    if (k < 2) rule([[edge+5,y],[edge+19,y],[edge+19,y+11]], "blue", 2.2);
  });
  text([1228, 739], "Night 34", 25);
  card([1141, 763, 212, 69], "A sneeze", "The Hunchback springs up", 25,
    cite("alive", "The Barber finds life", "pp. 349–351 · Night 34",
      "The Barber returns as a character at the King of China’s court. He removes the piece of fish and its bone. The Hunchback sneezes and jumps up."), { shape: "box", tint: "teal" });
  rule([[1065,796],[1135,796]], "blue", 1.8);
  rule([[310,876],[1353,876]], "ink", 1.6, "double");
  text([821, 915], "Count up from the chamber. Four tellings carry the glass. Only the fifth step needs an imagined bride.", 20, "caption");

  return {
    id: group, name: "A wedding above a tray", sources: sources.slice(0, 1),
    geography: { chart: "diagram", archetype: "board", cartouche: [231, 106], spec },
    note: "Read up from the royal chamber, then across dawn. The dotted brackets hold open every voice Shahrazad needs to resume. Dashes follow the brother’s thoughts. His foot moves on the solid row below. Compare the two gifts of five hundred dinars.",
    books: [{ title, sources: sources.slice(0, 1), routes: [],
      limits: "Burton I, pp. 24, 255 and 300–351. The levels count tellings to different listeners. The wedding adds a fifth level only if we count a thought. The vessels and shards are emblems. Their shapes and number are unknown." }],
  };
}
write(board());

// Use the checked sequence of interruptions as an index into Burton. A label
// belongs to the innermost unfinished account, not to every speaker present.
function timeline() {
  const { breaks, frames } = require("../../research/expansion-v3/thousand-nights.json");
  const tracks = [
    ["court", "Royal chamber", "Shahrazad begins", "#7a5531"],
    ["tale", "One telling", "Shahrazad", "#326278"],
    ["inside", "Two tellings", "A voice in her tale", "#43764c"],
    ["within", "Three tellings", "A story in reply", "#895928"],
    ["brothers", "Four tellings", "To the Caliph", "#146862"],
    ["thought", "A fifth level", "In his thoughts", "#813976"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));

  const cues = [
    ["The calf", "The first Shaykh would spare the calf. The woman who is now a gazelle insists on its sacrifice."],
    ["Last third", "The third Shaykh wins the last share of the trader’s life. Night 3 tells of the same release again."],
    ["The jar", "The fisherman demands to see how the jinni could have fitted inside the jar."],
    ["Envy", "King Yunan suspects envy behind his adviser’s accusation. He is about to tell the story of a falcon."],
    ["A warning", "The fisherman has finished his example. He turns the lesson of Yunan’s death on the jinni."],
    ["Fish in verse", "The fish answer in verse. Shahrazad breaks off at the end of their reply."],
    ["The sword", "The prince remembers striking at the man’s neck. At the break he believes the blow fatal."],
    ["Lake water", "The woman takes water from the lake. Night 9 restores the fish to human form."],
    ["A game", "The Porter makes a game of the women’s guesses."],
    ["Laughter", "The lady laughs at the end of the Porter’s verse."],
    ["The uncle", "The first Kalandar recalls his uncle pronouncing judgment on his own son."],
    ["A kick", "The second Kalandar ignores the warning and kicks the alcove. Shahrazad stops at the blow."],
    ["The circle", "A wide circle takes shape in the second Kalandar’s account. His parable for the Ifrit has already ended."],
    ["Stone steps", "The third Kalandar sees a way to the summit by steps cut in the rock."],
    ["The melon", "The third Kalandar wishes he had never tried to cut the melon and protests his innocence."],
    ["Summoned", "The eldest lady steps forward. Her history gets its own beginning after the night heading."],
    ["Persuasion", "The eldest lady recalls winning the young man’s consent."],
    ["A record", "The Caliph orders the stories set down and kept."],
    ["Judgment", "The Caliph excuses the young man. He now wants the slave hanged."],
    ["Welcome", "In Ja’afar’s tale the Wazir welcomes his visitor."],
    ["Two faces", "A comparison of the young woman and the handsome young man holds the story open."],
    ["The groom", "The unwilling groom curses the man who arranged his wedding."],
    ["The cook", "Ajib praises a cook’s dish at his grandmother’s expense. Her angry look falls on the servant."],
    ["A fish bone", "The Hunchback chokes at supper. Shahrazad calls him dead. The Barber will find life on Night 34."],
    ["The fountain", "The merchant in the Broker’s story takes a seat in a hall with a fountain at its centre."],
    ["Refusal", "The king rejects the Broker’s story. The threat of hanging stands."],
    ["A prayer", "The merchant in the Reeve’s account fears discovery. He recites the profession of faith."],
    ["The collar", "The visitor from Mosul tells the broker to take a thousand dirhams for the collar."],
    ["A fear", "The young guest recalls telling the Barber that he would be the death of him."],
    ["The judge", "The judge asks what cause he could have to kill the man. The young guest still has the floor."],
    ["Second brother", "In the Barber’s account to the Caliph the second brother takes off his clothes."],
    ["The bride", "The fifth brother’s bride is still on display in his imagination. Four tellings carry the thought through dawn."],
    ["Burial order", "The Tailor has finished. The King of China summons the Barber before the burial. Night 34 repeats that order."],
    ["A rival", "The Wazir fears what his rival may say to the Sultan. Night 35 opens in the middle of that fear."],
  ];
  assert.equal(cues.length, breaks.length);
  const events = [];
  function event(id, depth, night, name, locator, note, extras = {}) {
    events.push({ id, name, track: tracks[depth].id, t: night, date: "Night " + night, books: [title],
      major: true, kind: "milestone", refs: [0], locator: "Burton " + locator, note, ...extras });
  }
  const names = new Map(frames.map(f => [f.id, f.title]));
  names.set("court", "Royal chamber");
  names.set("barber", "Barber’s defence");
  for (const b of breaks) {
    const { night, suspend, resume, nextNight } = b;
    assert.deepEqual(suspend, resume);
    const [name, note] = cues[night - 1];
    const inner = frames.find(f => f.id === suspend.at(-1));
    assert.deepEqual(inner.path, suspend);
    const active = suspend.map(id => names.get(id)).join(" › ");
    const locator = b.locator + " · " + b.restart.locator;
    event("dawn-" + night, inner.depth, night, name, locator,
      note + " Open at the start of Night " + nextNight + " · " + active + ".",
      { refs: [night === 34 ? 1 : 0], date: "Dawn " + night, ...(night === 32 && { narrativeRole: "vision" }) });
  }

  // The chamber changes stories *within* a numbered night. Keep these
  // introductions apart from the dawn marks, even across a volume seam.
  event("permission", 0, 1, "The trader", "I p. 24", "Dunyazad asks for a story. Shahryar agrees and Shahrazad begins with the trader and the jinni.");
  event("release", 1, 3, "Released", "I p. 37 · opening of Night 3",
    "The jinni confirms the trader’s release. The third old man had already earned that last share before dawn.", { kind: "convergence", narrativeRole: "recap" });
  event("fisherman", 0, 3, "The fisherman", "I pp. 37–38", "The trader departs. Shahrazad begins a new tale of a fisherman and another jinni.");
  event("porter", 0, 9, "The Porter", "I p. 82", "The fisherman’s tale gives way to the Porter and three ladies in Baghdad.");
  event("apples", 0, 19, "Three apples", "I pp. 184–186", "With the order to preserve the stories behind her, Shahrazad comes to the three apples.");
  event("falcon", 3, 5, "A falcon", "I pp. 50–52",
    "The fisherman quotes Yunan telling his minister about a king and a falcon. The tale ends within the night.", { kind: "divergence" });
  event("envier", 3, 13, "The envier", "I pp. 123–126",
    "The second Kalandar tells an Ifrit a parable. The traveller is back in his own story by dawn.", { kind: "divergence" });
  event("son", 3, 19, "The eldest son", "I p. 192",
    "In the husband’s confession his son explains what happened to the apple. The boy has finished when Shahrazad stops.", { kind: "divergence" });
  event("fox", 3, 24, "The fox", "I pp. 252–254",
    "Ja’afar’s tale contains Hasan’s short explanation about Shurayh and the fox. The telling returns to the Caliph before the Hunchback story begins.", { kind: "divergence" });
  event("hunchback", 0, 24, "The Hunchback", "I pp. 254–255, note 496",
    "The Caliph releases the servant. Shahrazad begins the Hunchback in China. Burton’s note reports alternative settings in other editions.");
  event("wazirs", 0, 34, "Two Wazirs", "I p. 352 and II p. 1",
    "Dunyazad asks for the story of Anis al-Jalis. The first volume ends and the second begins in Bassorah, all on Night 34.", { refs: [0, 1] });
  event("repeat", 5, 33, "Bride again", "I p. 337 · Night 33",
    "Shahrazad repeats the end of the bride’s display. The brother imagines giving five hundred dinars to the attendants.", { kind: "convergence", narrativeRole: "recap" });
  event("glass", 4, 33, "Broken glass", "I p. 338 · Night 33",
    "As he imagines kicking the bride the brother strikes the tray with his toe. The Barber tells the Caliph how the glass falls from the bench. A stranger gives the brother five hundred dinars.", { kind: "revelation" });
  event("return", 2, 33, "The Tailor", "I pp. 348–349", "The Barber has told the last of his six tales. The Tailor resumes his testimony before the king.", { kind: "convergence" });
  event("life", 1, 34, "A sneeze", "I pp. 349–351 · Night 34", "After the repeated burial order the Barber removes the bone. The Hunchback sneezes and springs up.", { kind: "discovery" });
  event("fear", 1, 35, "Still speaking", "II p. 7 · opening of Night 35",
    "The Wazir repeats his fear that his enemy will report to the Sultan. The selection ends here.", { kind: "convergence", narrativeRole: "recap", refs: [1] });

  // A night is the unit, with ties resolved in print order. The heading
  // precedes any new tale and dawn is last.
  const last = e => e.id.startsWith("dawn-") ? 2 : ["wazirs", "fisherman", "hunchback"].includes(e.id) ? 1 : 0;
  events.sort((a, b) => a.t - b.t || last(a) - last(b));
  events.forEach((e, i) => e.readingOrder = i + 1);
  const links = [
    ["dawn-2", "release", "One release", "The new heading repeats the jinni’s remission."],
    ["dawn-24", "life", "Still alive", "Compare the apparent death at supper with the Barber’s discovery ten nights later."],
    ["dawn-32", "repeat", "One bride", "The same imaginary display spans the night heading."],
    ["repeat", "glass", "His foot moves", "A gesture in the projected wedding topples the real tray.", "causal"],
    ["dawn-34", "fear", "A speech resumes", "The Wazir’s warning spans the dawn in Burton’s second volume."],
  ].map(([from, to, label, note, kind = "convergence"]) => {
    const pair = [from, to].map(id => events.find(e => e.id === id));
    return { from, to, label, note, kind, books: [title], refs: [...new Set(pair.flatMap(e => e.refs))],
      locator: pair.map(e => e.locator).join(" · ") };
  });
  const ticks = times(35, i => ({ t: i + 1, label: String(i + 1), major: true }));
  const phases = [
    ["Trader", 0.5, 2.5], ["Fisherman", 2.5, 8.5], ["Porter", 8.5, 18.5],
    ["Three apples", 18.5, 23.5], ["Hunchback", 23.5, 33.5], ["Wazirs", 33.5, 35.5],
  ].map(([label,t0,t1]) => ({ label, t0, t1 }));
  const chronology = {
    basis: "Columns follow Burton’s night numbers. A dawn marks the innermost unfinished account. Follow the bride across the heading on I p. 337, then go up one row to the broken glass on p. 338.",
    travel: "Night 34 runs across the volume break. Shahrazad introduces Anis al-Jalis on I p. 352. The Wazir’s fear in II p. 6 carries over to Night 35 on p. 7.",
    uncertainty: "A night measures the telling alone. Counting the imagined marriage adds a fifth level to four tellings. The count belongs to this selection and ends at the opening of Night 35.",
    refs: [0, 1],
  };
  return {
    id: group + "-timeline", name: "Thirty-four dawns", sources,
    note: "Find a night number and read down. The top row gives the new tales Shahrazad begins. Below it, a circle marks the deepest account open at dawn. Diamonds pick out brief detours and returns. Open any dawn to see the voices that resume.",
    geography: {
      chart: "timeline",
      annotations: [
        { at: [238, 776], width: 290, title: "One speaker, two audiences",
          text: "I pp. 317–319. The Barber tells the company how he once stood before the Caliph. The Caliph hears his tales of the brothers." },
        { at: [701, 776], width: 270, title: "The same sum twice", kind: "warning",
          text: "I pp. 337–338. The fifth brother imagines giving five hundred dinars away. Once the tray has fallen, a stranger gives him that much." },
        { at: [343, 860], width: 269, title: "Whose wedding?",
          text: "I pp. 335–338. Count only stories told to other people and the brother’s wedding drops out. The broken glass stays." },
        { at: [824, 860], width: 266, title: "One night in two volumes",
          text: "I p. 352 and II pp. 1–7. Shahrazad changes stories before the volume ends. The Wazir is still speaking when Night 35 begins." },
      ],
      archetype: "clock", calendar: "Burton · Nights 1–35", cartouche: [700, 43],
      tracks, events, links, chronology, axis: { ticks },
      clock: { t0: .5, t1: 35.5, format: "day", stepMajor: 1, stepMinor: 1, phases,
        chimes: [2, 24, 32, 33, 34].map(t => ({ t, major: true })) },
      dynamic: { defaultProjection: "clock-strip", projections: ["clock-strip", "reading"], timeUnit: "Night", bookOrder: [title],
        presets: [
          {id: "all", label: "Every dawn", projection: "clock-strip"},
          {id: "at-court", label: "New tales", projection: "clock-strip", trackIds: ["court"]},
          {id: "brothers", label: "The Barber", projection: "clock-strip", domain: [28.5, 35.5]},
        ] },
    },
    books: [{ title, sources, limits: "Burton I, pp. 24–352 and II, pp. 1–7. The titles above the numbers follow the story open at each dawn. Rows count voices within voices. Equal spacing gives no duration inside any tale.",
      routes: [{ name: "The first 34 dawns", note: "From the first Shaykh’s calf in Burton I, p. 29 to the Wazir’s fear in II, pp. 6–7. Each stop carries the story into the next night.", refs: [0, 1],
        stops: events.filter(e => e.id.startsWith("dawn-")).map(e => e.name) }] }],
  };
}
write(timeline());
