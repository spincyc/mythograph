// node tools/generators/diamond-age.js [data/diamond-age[-timeline]]
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { arc, box, smooth } = require("../kit/shapes");
const plate = require("../../data/plates/stephenson.json")["the-diamond-age"];

const group = "diamond-age", title = "The Diamond Age";
const [sample, thesis, review, guide] = [2, 4, 5, 7].map(n => plate.sources[n - 1][1]);
function write(id, name, note, limits, sources, geography, routes = []) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", id);
  if (path.basename(dir) !== id) return;
  const { bytes, limit } = writeSheet(dir, {
    id, name, title, author: "Neal Stephenson", category: "Science fiction",
    companion: group, preview: [0, 0, 1400, 960], note, sources, geography,
    books: [{ title, limits, sources, routes }],
  });
  console.log(id, bytes, limit);
}

// Three bindings. Only the middle one follows successive hands.
// The open leaves below it distinguish reader and heroine in one passage.
function bindings() {
  const spec = [];
  function words(x, y, text, size, style = "label", tint = "ink") {
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  }
  function outline(points, tint, weight, fill) {
    spec.push({ mark: "shape", points: points.map(p => p.map(Math.round)), tint, weight, fill });
  }
  function frame(x, y, w, h, tint, weight, fill) {
    outline([...box(x, y, w, h), [x, y]], tint, weight, fill);
  }
  function spine(y, h, tint) {
    const top = y - h, bottom = y + h;
    const cover = [...arc(73, top + 21, 21, 21, 180, 270), ...arc(1327, top + 21, 21, 21, 270, 360),
      ...arc(1327, bottom - 21, 21, 21, 0, 90), ...arc(73, bottom - 21, 21, 21, 90, 180)];
    outline([...cover, cover[0]], tint, 3, tint);
    // Narrow gilt bands over the sewing supports.
    frame(66, top + 10, 1268, h * 2 - 20, tint, 1, "paper");
    for (const x of [88, 290, 1312]) {
      frame(x - 8, top + 5, 16, h * 2 - 10, tint, 1.3, "gold");
      outline([[x, top + 9], [x, bottom - 9]], tint, 1.3);
      outline([[x, y - 18], [x + 8, y], [x, y + 18], [x - 8, y], [x, y - 18]], tint, 1, "paper");
    }
    for (const sign of [-1, 1]) {
      const v = y + sign * (h - 22);
      outline([[110, v], [176, v], [189, v - sign * 6], [202, v], [268, v]], tint, 1.5);
    }
  }
  function detail(id, name, locator, refs, note) {
    return { id, name, locator, refs, note, books: [title] };
  }
  function caption(x, y, width, title, text, size, fields, tint) {
    spec.push({ mark: "card", shape: "plain", box: [x - width / 2, y - 30, width, 60],
      title, text, size, ...fields, tint });
  }
  function point(x, y, label, tint, fields, r = 13, shape = "circle") {
    spec.push({ mark: "dot", at: [x, y], shape, label, side: "below", size: r > 16 ? 32 : 24, r, tint, ...fields });
  }
  function link(from, to, fields, style) {
    spec.push({ mark: "link", from, to, arrow: "end", ...fields, ...style });
  }
  const plan = "Part 1 · airship boarding and Finkle-McGraw’s conversation with Hackworth";
  const theft = "Publisher’s description · Hackworth and Harv’s gang";
  const copies = "McCormack, PDF pp. 157–158 · Elizabeth’s original and the two copies";
  const readers = "Chapter 61 · Carl and Finkle-McGraw on the Thames · McCormack, PDF p. 161";
  const voice = "Allbery · Miranda’s assignments · McCormack, PDF p. 161, quoting pp. 95 and 367";
  const page = "Chapter 71 · the heading and the last page at Madame Ping’s";
  const first = 268, middle = 464, last = 660;
  const red = "red", teal = "teal", gold = "gold";

  words(865, 90, "Who is reading to Nell?", 45, "title");
  spec.push({ mark: "key", at: [500, 128], columns: 4, width: 198, size: 21, items: [
    { shape: "ring", text: "Intended reader" }, { shape: "circle", text: "Holds the book" },
    { line: "solid", arrow: true, tint: red, text: "Book passes" },
    { line: "dotted", arrow: true, tint: teal, text: "Reads for" },
  ] });
  spine(first, 72, gold);
  spine(middle, 101, red);
  spine(last, 72, teal);

  caption(189, first, 168, "Commission", "Finkle-McGraw", 25,
    detail("commission", "Finkle-McGraw’s commission", plan, [0, 1, 2],
      "On the airship Finkle-McGraw asks Hackworth to make a book for his granddaughter Elizabeth. Allbery’s review calls her his daughter. The airship passage settles the generation."), gold);
  point(395, first - 12, "Elizabeth", gold, detail("grandchild", "The duke’s grandchild", plan, [0, 1],
    "The duke wants a book that will teach Elizabeth to think for herself."), 14, "ring");
  caption(625, first, 265, "One book by design", "For the duke’s granddaughter", 23,
    detail("original", "The original Primer", copies, [1, 3],
      "McCormack distinguishes Elizabeth’s commissioned book from the two others. All three girls have a Primer by the time Carl and the duke compare their educations."), gold);
  point(855, first - 12, "Elizabeth", gold, detail("elizabeth", "Elizabeth’s own Primer", readers, [1, 3],
    "Elizabeth reads the very book her grandfather ordered. He can choose the engineer more readily than the people who will speak through it."));
  caption(1170, first, 240, "Many actors", "A changing cast", 27,
    detail("cast", "Elizabeth’s many performers", readers, [1, 3],
      "In the duke’s reckoning, hundreds of performers take turns in Elizabeth’s book."), gold);
  link("cast", "elizabeth", detail("voices", "A succession of voices", readers, [1, 3],
    "The duke compares a succession of voices in Elizabeth’s Primer with the continuity Nell has enjoyed."), {
    tint: gold, weight: 2, line: "dotted", bend: "arc", via: [[970, first - 32]],
  });

  caption(189, middle, 168, "Illicit copy", "Hackworth’s secret", 28,
    detail("copy", "The illicit copy", "Publisher’s description · the engineer’s offence", [0],
      "Hackworth makes another Primer for his own child. The book he means for her reaches a different household."), red);
  point(395, middle, "Fiona", red, detail("intention", "The intended reader", "Part 1 · the surprise for Fiona · publisher’s description", [0, 1],
    "Fiona is Hackworth’s daughter. This ring marks his intention. Follow the solid arrows to see who actually handles this book."), 14, "ring");
  point(540, middle, "Hackworth", red, detail("maker", "Hackworth carries the copy", theft, [0],
    "Hackworth has the extra Primer with him when he encounters Harv and his companions."));
  point(696, middle, "Harv", red, detail("harv", "Harv takes the book home", theft, [0],
    "Harv takes part in the attack on Hackworth and brings his sister a present. He has no part in the commission."));
  point(855, middle, "Nell", red, detail("nell", "Nell listens to the Primer", voice, [1, 2],
    "Nell hears a low voice. When she shuts her eyes the sound reminds her of surf. A paid actor is reading to her."), 21);
  link("maker", "harv", detail("theft", "The theft", theft, [0],
    "The encounter with Harv’s gang breaks the path Hackworth had in mind for the book."), { weight: 4, tint: red });
  link("harv", "nell", detail("gift", "A brother’s present", theft, [0],
    "An act of care by Harv gives Nell the book that will bring another carer into her life."), { weight: 4, tint: red });
  caption(1170, middle, 240, "Miranda", "The actor who keeps returning", 40,
    detail("miranda", "Miranda returns to read", voice, [1, 2],
      "The first job comes anonymously. As the parts keep coming, Miranda glimpses Nell’s life through the stories she performs. She comes to care for the child she has never met."), red);
  link("miranda", "nell", detail("voice", "A voice through the page", voice, [1, 2],
    "Harv can give Nell the book in a moment. It takes many readings for Miranda to become a mother to her across the distance."), {
    tint: teal, weight: 3, line: "dotted", bend: "arc", via: [[989, middle - 64]],
  });
  words(1058, middle + 67, "One familiar voice through the years", 22, "caption", teal);

  caption(189, last, 168, "Other copy", "A separate gift", 25,
    detail("other", "Another copy for Fiona", copies, [1],
      "McCormack identifies the Primer given to Fiona as a separate copy. Nell keeps the one Harv brought home."), teal);
  point(395, last - 12, "Fiona", teal, detail("daughter", "Hackworth’s gift for his daughter", copies, [1],
    "Hackworth can still give his daughter a Primer. This is the copy she reads."), 14, "ring");
  caption(625, last, 265, "A book of her own", "Her father gives it to her", 23,
    detail("separate", "Fiona receives another book", copies, [1],
      "No transfer from Nell to Fiona joins the two copies. The girls read their own stories."), teal);
  point(855, last - 12, "Fiona", teal, detail("fiona", "Fiona remembers the stories", "Chapter 67 · Fiona and her father in London · McCormack, PDF p. 162", [1, 3],
    "Fiona remembers seeds that grew into whole castles. Even in tales about pirates or fairies, she could sense her father."));
  caption(1170, last, 240, "Hackworth", "Her father, far away", 27,
    detail("father", "Hackworth as storyteller", readers, [1, 3],
      "The same man who made the book tells stories for Fiona while he is away among the Drummers."), teal);
  link("father", "fiona", detail("stories", "A father’s voice", "Chapter 67 · Fiona’s memories · McCormack, PDF p. 162, quoting p. 409", [1, 3],
    "Fiona tells her father how she recognised him in the stories she read each night."), {
    tint: teal, weight: 2, line: "dotted", bend: "arc", via: [[970, last - 32]],
  });

  words(210, 821, "Chapter 71", 17, "heading");
  words(210, 863, "The last page", 33, "title");
  const gutter = 846;
  for (const side of [-1, 1]) {
    for (const depth of [12, 6, 0]) {
      const edge = v => smooth([[0, 0], [90, -18], [254, -24], [460, -19]], 24)
        .map(([x, y]) => [gutter + side * x, v + depth + y]);
      const leaf = [...edge(805), ...edge(913).reverse(), [gutter, 805 + depth]];
      outline(leaf, depth ? gold : "ink", depth ? 1.2 : 2, "paper");
    }
  }
  caption(617, 839, 385, "Nell reads in the dormitory", "Madame Ping’s", 28,
    detail("page", "The reader at Madame Ping’s", page, [3],
      "At Madame Ping’s, Nell reaches the end of the story in the dormitory. Her own search for Miranda comes later."));
  caption(1076, 839, 398, "Princess Nell seeks her mother", "Inside the Primer", 27,
    detail("princess", "The princess’s quest", page, [3],
      "The chapter heading assigns the quest to Princess Nell. The name on the page belongs to a heroine whose reader is also called Nell."));

  write(group, "Three Primers",
    "Read each binding from left to right. An open ring names the child in mind. The filled marks show whose hands hold the book. Focus on Harv to follow the theft and gift. Focus on Nell to see where the book and Miranda’s voice meet. The bindings and open leaves are schematic.",
    "The airship passage identifies the duke’s granddaughter. The publisher follows the extra copy as far as Nell. McCormack distinguishes Fiona’s book, and the chapter guide places the last page. The three bindings compare readers without dating the gifts.",
    [sample, thesis, review, guide], { chart: "diagram", archetype: "board", cartouche: [218, 104],
      subtitle: "A commission and two copies", spec });
}
bindings();

// Follow the guide’s closing chapters. Chapter 71 contains a heading,
// a reading and a signal. Chapter 73 contains two distinct rescues.
function searches() {
  const events = [], ticks = [];
  let preceding;
  const segment = "scenes", books = [title];
  function event(id, track, name, chapter, scene, note, kind = "milestone", refs = [0]) {
    const t = events.length + 1;
    if (chapter !== preceding) {
      ticks.push({ t, label: "Ch. " + chapter, segment, major: true });
      preceding = chapter;
    }
    events.push({ id, track, name, t, segment, readingOrder: t, kind, books, major: true,
      locator: "Chapter " + chapter + " · " + scene, refs, note });
  }
  event("comparison", "readers", "Three Primers", 61, "Finkle-McGraw compares the Primers · McCormack, PDF p. 161",
    "The duke contrasts the many actors in Elizabeth’s Primer with two constant storytellers. Hackworth reads for Fiona and Miranda reads for Nell.", "revelation", [0, 1]);
  event("report", "carl", "Miranda’s hope", 61, "the walk beside the Thames",
    "Carl tells Finkle-McGraw why Miranda went to the Drummers. She hoped they could help her find Nell. The duke in turn asks Carl to find Miranda.", "revelation");
  event("work", "nell", "Writing scripts", 62, "the interview at Madame Ping’s",
    "Nell takes a job writing parts for performers. For the first time in this sequence she stands on the other side of a story.");
  event("market", "princess", "The lost keys", 64, "the Cipherers’ Market",
    "After repairing castles, the princess learns to read and write coded messages. The work pays enough to buy her lost keys back.", "discovery");
  event("presence", "nell", "A familiar presence", 65, "after the performance for Napier",
    "Napier senses a change when Nell rewrites his script. She realises that she too has felt a steady, almost maternal presence behind the stories in her Primer.", "discovery");
  event("teahouse", "carl", "Kwan’s teahouse", 66, "Carl’s return to Shanghai",
    "At Mrs. Kwan’s teahouse Carl starts looking for Miranda over the network. His search runs in the opposite direction from the one he described in London.");
  event("seeds", "readers", "Fiona remembers", 67, "in London · McCormack, PDF p. 162, quoting p. 409",
    "Fiona remembers the many seeds in her stories. She tells her father she could always sense him behind them.", "revelation", [0, 1]);
  event("keys", "carl", "A way to find both", 68, "the keys Carl obtains",
    "Carl now has a way to trace both Miranda and Nell. He has yet to reach them.", "discovery");
  event("king", "princess", "King Coyote", 69, "the audience at the castle",
    "The wizard seems to be a machine. The king explains that he himself answers every message sent to the castle.", "revelation");
  event("closed", "nell", "Nell shuts the book", 69, "Nell’s response to the king",
    "Nell closes her Primer and cries. She wonders whether a person might be answering her from the other side of this machine too.", "discovery");
  event("march", "readers", "Jade Primers", 70, "the procession on the road",
    "Hackworth sees the Mouse Army advancing on Shanghai. The girls carry jade Primers. Some study plans for engineering work as they travel.");
  event("quest", "princess", "Seeking her mother", 71, "the chapter heading",
    "The heading gives Princess Nell a quest to find her mother. It names the heroine of the inner tale.");
  event("last-page", "nell", "Last page", 71, "the last page",
    "Nell finishes the story in Madame Ping’s dormitory.");
  event("beacon", "readers", "A signal to the girls", 71, "the displays at Madame Ping’s",
    "Nell draws the book, the seed and the keys on the control for the displays. The Mouse Army follows the signal to her.", "convergence");
  event("camp", "carl", "At the encampment", 72, "the waterfront and New Atlantis",
    "Carl reaches the New Atlantis encampment and continues to look for Miranda.");
  event("sea", "nell", "Watching the sea", 73, "Carl watches Nell",
    "Carl sees Nell studying a book and the sea as she looks for Miranda. The reader now seeks the woman who read to her.");
  event("descent", "carl", "Into the colony", 73, "the descent with Nell",
    "Carl goes with Nell into the Drummers’ colony. They follow the refugees and find Miranda in danger.", "convergence");
  event("kiss", "nell", "A kiss", 73, "in the Drummers’ colony",
    "Nell and Carl reach Miranda. Nell saves the woman whose voice came through the Primer by kissing her.", "convergence");
  event("surf", "readers", "Out of the water", 73, "the Mouse Army in the surf",
    "Members of the Mouse Army bring Nell, Carl and Miranda out of the water. The chapter guide names the three. The rescue alone cannot tell us what moved the girls to act.", "convergence");

  function link(from, to, kind, locator, note, options) {
    return { from, to, kind, books, refs: [0], locator, note, ...options };
  }
  const links = [
    link("comparison", "seeds", "foreshadow", "Chapters 61 and 67 · the duke’s account and Fiona’s recollection",
      "The duke names Fiona’s storyteller. Later, Fiona describes what it was like to recognise him.", { curve: -85, certainty: "inferred" }),
    link("keys", "camp", "causal", "Chapters 68 and 72 · the keys and the encampment",
      "Carl can trace the two women through the network. He continues the search after reaching safety.", { curve: -95, certainty: "inferred" }),
    link("report", "teahouse", "causal", "Chapters 61 and 66 · the duke’s request and Carl’s return",
      "Carl takes up the search the duke asked him to make.", { label: "Find Miranda", curve: -90 }),
    link("work", "presence", "causal", "Chapters 62 and 65 · Madame Ping’s",
      "Rewriting another person’s part gives Nell a way to recognise the work someone did for her.", { curve: 67 }),
    link("presence", "seeds", "foreshadow", "Chapters 65 and 67 · the two readers’ memories",
      "Fiona can name the parent behind her stories. Nell has only begun to recognise a presence in hers.", { certainty: "inferred", label: "Two readers" }),
    link("king", "closed", "causal", "Chapter 69 · the king’s explanation and Nell’s tears",
      "A revelation inside the story makes its reader close the book."),
    link("quest", "last-page", "foreshadow", "Chapter 71 · heading and dormitory",
      "The chapter pairs the princess’s quest with Nell’s last page. The reader’s own search appears in chapter 73.", { certainty: "inferred" }),
    link("last-page", "beacon", "causal", "Chapter 71 · the vision and the displays",
      "The three images from the end of the story become a signal the other girls recognise."),
    link("sea", "descent", "convergence", "Chapters 72–73 · Carl’s search and the descent with Nell",
      "Carl joins Nell. They find Miranda among the Drummers."),
    link("descent", "kiss", "causal", "Chapter 73 · the Drummers’ colony",
      "Reaching the colony brings Nell close enough to save Miranda."),
    link("kiss", "surf", "convergence", "Chapter 73 · the colony and the water",
      "The girls rescue all three after Nell saves Miranda."),
  ];
  const track = (id, label, sublabel, tint) => ({ id, label, sublabel, tint, kind: "thread" });
  const geography = {
    chart: "timeline", archetype: "chronicle", calendar: "Chapters in reading order", cartouche: [700, 44],
    chronology: {
      basis: "The sequence follows the chapter guide from Carl’s conversation beside the Thames in chapter 61 to the water in chapter 73. Each step advances one selected passage.",
      travel: "Read up from Princess Nell’s quest in the heading of chapter 71 to the last page in the dormitory. In chapter 73 it is the reader who looks for Miranda.",
      uncertainty: "Carl reports Miranda’s hope of finding Nell. His conversation dates neither her departure nor the length of her search. The two rescues occupy separate steps in the same final chapter.",
      refs: [0],
    },
    tracks: [track("carl", "Carl Hollywood", "Seeking Miranda", "#406676"),
      track("nell", "Nell", "The reader", "#aa382c"),
      track("princess", "Princess Nell", "Inside the Primer", "#876422"),
      track("readers", "Other readers", "Fiona and the girls", "#456b50")],
    scale: { unit: "passage", xLeft: 165, xRight: 1360, segments: [{ id: segment, mode: "linear", t0: 0, t1: events.length + 0.6 }] },
    axis: { ticks }, events, links,
  };
  write(group + "-timeline", "Finding Miranda",
    "How does Nell recognise a person behind the stories? Follow the reader from her work for Madame Ping to the moment she closes the Primer. The princess’s quest and the reader’s search belong to different chapters.",
    "Chapter numbers follow the guide to Part 2. McCormack quotes Fiona’s recollection. The spacing follows the order of scenes and leaves the intervals open.",
    [guide, thesis], geography, [{ name: "From the Thames to the surf", stops: events.map(e => e.name),
      refs: [0, 1], note: "Chapters 61–73 · Carl tells the duke about Miranda’s search. By the end, Carl and Nell are looking for her together." }]);
}
searches();
