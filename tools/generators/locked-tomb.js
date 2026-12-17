// node tools/generators/locked-tomb.js [data/locked-tomb-VIEW]
// The scene keys connect three different orders. Only the star chart follows
// travellers. The chronicle follows disclosures and the board compares witnesses.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const group = "locked-tomb";
const series = { companion: group, title: "The Locked Tomb", author: "Tamsyn Muir",
  category: "Science fiction", preview: [0, 0, 1400, 960] };
const shared = {
  g: {
    title: "Gideon the Ninth",
    limits: "The opening and the assembly come from excerpts. A reading group lists the Third’s pair of heirs. Chapter guides supply the arrivals and the exposure. The podcast transcribes part of Camilla’s account.",
    sources: {
      stairs: "https://bingebooks.com/book/gideon-the-ninth",
      summons: "https://reactormag.com/read-gideon-the-ninth-chapter-3/",
      roster: "https://lambdascifi.org/wp-content/uploads/2025/11/gideontheninth.pdf#page=1",
      gideon: "https://www.supersummary.com/gideon-the-ninth/act-1-chapters-1-8-summary/",
      seventh: "https://www.supersummary.com/gideon-the-ninth/act-4-chapters-26-36-summary/",
      letters: "https://www.onefleshonepod.com/transcripts/transcript-20-the-seventh-saint-to-serve-the-king-undying",
    },
  },
  h: {
    title: "Harrow the Ninth",
    limits: "The printed roster preserves a false name. The Act Five guide supplies the chapter order. A partial transcription leaves the face at the counter uncertain. The manuscript’s role is explicit in the novel.",
    sources: {
      saint: "https://reactormag.com/we-can-now-reveal-the-dramatis-personae-from-harrow-the-ninth-which-is-not-at-all-incredibly-spoilery/",
      shuttle: "https://www.supersummary.com/harrow-the-ninth/prologue-act-1-summary/",
      acts: "https://www.supersummary.com/harrow-the-ninth/act-5-epilogue-summary/",
      coffee: "https://www.reddit.com/r/TheNinthHouse/comments/12jq7zl",
      verse: "https://books.google.com/books?id=SgWrDwAAQBAJ&pg=PT363&vq=Nonius",
    },
  },
  n: {
    title: "Nona the Ninth",
    limits: "Chapter 1 gives Nona’s answers, the sound of the pencil and the end of the recording. The later recognition and journey follow a guide. Neither identifies the dreamer.",
    sources: {
      interview: "https://bingebooks.com/book/nona-the-ninth",
      return: "https://www.supersummary.com/nona-the-ninth/summary/",
    },
  },
};
const books = Object.values(shared);
const sources = books.flatMap(b => Object.values(b.sources));
const indexes = Object.fromEntries(books.flatMap(b => Object.keys(b.sources)).map((s, i) => [s, i]));
const refs = keys => keys.split(" ").map(k => {
  assert.ok(k in indexes, k);
  return indexes[k];
});
function volume(b, routes = []) {
  const urls = Object.values(b.sources);
  const used = routes.length ? [...new Set(routes.flatMap(r => r.refs))] : urls.map(u => sources.indexOf(u));
  const remap = r => ({ ...r, refs: r.refs.map(i => used.indexOf(i)) });
  return { title: b.title, limits: b.limits, sources: used.map(i => sources[i]),
    routes: routes.map(r => ({ ...remap(r), visits: r.visits?.map(remap) })) };
}
const jump = (label, key, id) => ({ label, hash: "#" + group + (key === "item" ? "-voices" : "-timeline") + "?" + key + "=" + id });

function voyages() {
  // Two crossings of the same River, at different times. The curves are
  // separate so following the shuttle cannot lead to the truck's exit.
  const anchors = { ninth: [220, 297], sun: [687, 144], first: [1150, 220],
    ship: [148, 804], immersion: [518, 575], station: [1240, 485],
    city: [1115, 805], truck: [792, 721] };
  const points = {
    ninth: ["Ninth House", -109], first: ["First House", -96], sun: ["Dominicus", -64],
    ship: ["Erebos", 38], immersion: ["Shuttle in the River", -37], station: ["Mithraeum", 39],
    city: ["Refugee city", 88], truck: ["Truck in the River", 47],
  };
  const settlements = Object.fromEntries(Object.entries(points).filter(([key]) => key !== "sun").map(([key, [name, dy]]) =>
    [name, { at: anchors[key], major: true, offset: [0, dy] }]));
  const passages = [], lanes = [];
  function leg(a, b, via, mode) {
    const from = points[a][0], to = points[b][0];
    passages.push({ from, to, via, mode, directed: true });
    lanes.push({ name: from + " to " + to, points: [anchors[a], ...via, anchors[b]],
      kind: "hyperlane", minZoom: 1 });
  }
  leg("ninth", "first", [[423, 333], [680, 301], [885, 228]], "starship");
  leg("ship", "immersion", [[289, 719], [358, 602]], "portal");
  leg("immersion", "station", [[731, 591], [942, 479], [1102, 465]], "portal");
  leg("city", "truck", [[1009, 760], [907, 749]], "portal");
  leg("truck", "ninth", [[572, 669], [396, 506], [356, 395]], "portal");
  const body = (key, r, tint, kind = "terrestrial") => ({ at: anchors[key], name: points[key][0], r, tint, kind });
  function visit(id, key, label, locator, source, note, ...links) {
    return { id, place: points[key][0], label, locator, refs: refs(source), note, links };
  }
  function route(b, name, note, ...visits) {
    return volume(b, [{ name, note, major: true, stops: visits.map(v => v.place), visits,
      refs: [...new Set(visits.flatMap(v => v.refs))] }]);
  }
  return {
    ...series, id: group, name: "Out from the Ninth", anchors, passages,
    sources: refs("stairs summons gideon shuttle acts interview return").map(i => sources[i]),
    note: "Gideon leaves as the Ninth’s new cavalier. The next two journeys take different vehicles through the River. Follow Harrow to the station where Gideon will fight in her body. Follow Nona back to the world Gideon left. The River appears twice to keep those passages apart. Positions, sizes, colours and curves are schematic. Only the travellers’ stops fix the order. Dominicus is the light Gideon sees up the shaft in chapter 1.",
    geography: { chart: "stars", allEstimated: true, scale: { label: "Three journeys · schematic" }, core: anchors.sun,
      lanes, bodies: [body("sun", 43, "#f4bb51", "star"), body("first", 72, "#6197bf"),
        body("ninth", 86, "#967a9d"), body("city", 60, "#bf8453")],
      arms: [
        [[25, 539], [294, 433], [515, 476], [749, 612], [1042, 660], [1370, 599]],
        [[53, 585], [315, 481], [512, 514], [731, 672], [1040, 695], [1367, 646]],
      ] },
    places: { settlements, titles: {
      "Dominicus": [687, 73, 0, 17, "region"],
      "Gideon and Harrow": [496, 193, 0, 21, "polity"],
      "A new cavalier": [488, 234, 0, 18, "region"],
      "Canaan House": [1151, 329, 0, 18, "region"],
      "Gideon keeps silent": [1132, 369, 0, 16, "region"],
      "The River": [709, 473, 19, 32, "nebula"],
      "Harrow’s crossing": [210, 576, -20, 19, "polity"],
      "Mercy pilots": [342, 765, -14, 17, "region"],
      "44 · Gideon takes control": [1152, 567, 0, 16, "region"],
      "Nona’s return": [499, 850, 0, 21, "polity"],
      "Paul drives · Nona navigates": [674, 897, 0, 16, "region"],
      "The Tomb opens": [167, 433, 0, 18, "region"],
    } },
    books: [
      route(shared.g, "The Ninth pair", "Chapters 3–7. The missing shuttle costs Gideon her escape. She earns a place on another flight.",
        visit("pair/leave", "ninth", "After training", "Chapters 1, 3–6 · Drearburh", "stairs summons gideon",
          "Gideon first sees Dominicus from the landing field. Ortus and his mother take the shuttle she expected. The guide follows her later departure with Harrow.",
          jump("Ortus at the summons", "item", "ortus")),
        visit("pair/land", "first", "Arrival at Canaan", "Chapter 7 · Landing", "gideon",
          "Gideon takes the office under her own name. Harrow uses a vow of silence to hide her lack of experience.",
          jump("The position changes hands", "item", "offer"), jump("On the landing pad", "event", "landing"))),
      route(shared.h, "Harrow and the Lyctors", "Chapters 6–7. The shuttle leaves the Erebos and travels through the River. The station is the scene of a later struggle.",
        visit("harrow/ship", "ship", "To the hangar", "Chapter 6 · Erebos", "shuttle",
          "In the chapter guide Mercy brings Harrow to the hangar. John names their destination once the shuttle has left."),
        visit("harrow/river", "immersion", "In the shuttle", "Chapters 6–7 · Immersion", "shuttle",
          "Mercy pilots the shuttle through the River. John pulls Harrow clear. The later versions of Canaan House are separate encounters."),
        visit("harrow/station", "station", "The station", "Chapters 7 and 44 · Mithraeum", "shuttle acts",
          "The guide puts the shuttle’s arrival in chapter 7. Only in chapter 44 does Gideon Nav fight a Herald here in Harrow’s body.",
          jump("Whose hand?", "item", "control"), jump("Chapter 44", "event", "control"))),
      route(shared.n, "Paul and Nona", "The return to the Ninth. Paul drives and Nona navigates. The earlier water in her dream has no fixed location.",
        visit("return/city", "city", "A new driver", "The convoy · After the fusion", "return",
          "The guide describes the emergence of Paul from Camilla and Palamedes. Paul takes the wheel of a truck."),
        visit("return/river", "truck", "The crossing", "Return · Truck in the River", "return",
          "Nona guides Paul through the River. Their crossing ends at the Ninth, far from Harrow’s destination."),
        visit("return/ninth", "ninth", "Under the Ninth", "Return · The Tomb opens", "interview return",
          "The party surfaces at the Ninth. The guide follows Nona underground to the awakening of Alecto. That arrival cannot tell Camilla where the dream took place.",
          jump("Nona’s first answer", "item", "hands"), jump("The recorder starts", "event", "record"))),
    ],
  };
}

function publish(sheet) {
  const arg = process.argv[2];
  if (arg && path.basename(arg) !== sheet.id) return;
  const { dir, spec } = writeSheet(arg || path.resolve(__dirname, "../../data", sheet.id), sheet);
  if (sheet.anchors) {
    // The kit needs points to measure. Keep the common controls named in
    // the finished chart so moving a stop also moves its world and lanes.
    const keys = new Map(Object.entries(sheet.anchors).map(([k, xy]) => [xy, k]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors: sheet.anchors });
    const geo = sheet.geography;
    writeJSON(path.join(dir, "geography.json"), {
      note: sheet.note, sources: sheet.sources, ...geo, core: keys.get(geo.core),
      bodies: geo.bodies.map(b => ({ ...b, at: keys.get(b.at) })),
      lanes: geo.lanes.map(l => ({ ...l, points: l.points.map(p => keys.get(p) ?? p) })),
    });
    const settlements = Object.fromEntries(Object.entries(sheet.places.settlements)
      .map(([name, spot]) => [name, { ...spot, at: keys.get(spot.at) }]));
    writeJSON(path.join(dir, "places.json"), { ...sheet.places, settlements });
  }
  const { bytes, limit } = weigh(spec);
  assert.ok(bytes < limit, sheet.id);
  console.log(sheet.id, bytes, limit);
}
publish(voyages());

// Each row belongs to one telling. A memory enters when it is told.
const passages = [];
const evidence = {};
function claim(book, id, name, locator, source, note) {
  assert.ok(!evidence[id], id);
  evidence[id] = { id, name, books: [shared[book].title], locator, refs: refs(source), note };
}
function moment(book, id, track, name, date, locator, source, note, kind = "milestone", certainty = "canonical") {
  claim(book, id, name, locator, source, note);
  passages.push({ ...evidence[id], track, date: /^\d+$/.test(date) ? "Ch. " + date : date, kind, certainty, era: book, segment: book,
    major: true, t: passages.length + 0.5, readingOrder: passages.length + 1 });
}
moment("g", "wait", "body", "Gideon waits", "1", "Chapter 1 · From cell to balcony", "stairs",
  "Five flights down to her mother’s empty niche. Twenty-two up towards the landing field. Gideon reckons two hours to her shuttle on the climb and forty minutes left after First Bell.");
moment("g", "ortus", "name", "Ortus Nigenad", "3", "Chapter 3 · Drearburh assembly", "summons",
  "The Ninth has a cavalier when Harrow reads the invitation. Gideon sees Ortus beside his mother.");
moment("g", "offer", "voice", "Harrow’s offer", "4", "Chapters 3–4 · Missing shuttle and offer", "gideon",
  "Harrow tells Gideon that Ortus and his mother took her shuttle. The loss of her escape gives Gideon a way out as Harrow’s cavalier.");
moment("g", "landing", "body", "Gideon arrives", "7", "Chapters 6–7 · The First House landing pad", "gideon roster",
  "In the guide, Gideon keeps silent to hide her inexperience. The Third arrives with two heirs and a single cavalier, as listed in the reading group’s handout.");
moment("g", "head", "body", "The head", "29", "Chapters 29–30 · Harrow’s closet", "seventh",
  "Finding Protesilaus’s head leads Gideon to suspect Harrow. Harrow says she found him dead.", "discovery");
moment("g", "death", "voice", "Dead on arrival", "30", "Chapter 30 · Seventh House sickroom", "seventh",
  "The chapter guide credits Palamedes with dating the death to before the landing. The apparent Dulcinea supplies the story of an accident.", "revelation");
moment("g", "letters", "page", "Fewer letters", "35", "Chapter 35 · Camilla’s account · Episode 20, 03:05–05:16", "letters seventh",
  "Camilla recalls twelve years of correspondence with Dulcinea. At first she takes the dwindling letters as a personal rejection. Her account here survives in a partial transcription.");
moment("g", "mask", "name", "Cytherea", "35", "Chapter 35 · Confrontation with Palamedes", "seventh",
  "The guide identifies the woman Gideon met on the landing pad as Cytherea. She used Dulcinea’s name and moved the dead cavalier. The earlier letters still belong to Dulcinea.", "revelation");

moment("h", "saint", "page", "Ortus the First", "Roster", "Dramatis Personae · Saint of Duty", "saint",
  "The printed list pairs ORTUS the First with Pyrrha Dve, whose name is struck through. This is a Lyctor’s place in the Emperor’s circle.");
moment("h", "recast", "name", "The poet again", "Parados", "Parados · Fourteen months before", "shuttle",
  "The altered summons gives Ortus Nigenad the part Gideon took. The reconstruction cannot put the poet aboard the first book’s flight.", "divergence", "disputed");
moment("h", "nova", "body", "The challenge", "40", "Chapter 40 · River reconstruction", "acts",
  "One version has Harrow Nova challenge Ortus for the position of cavalier.", "divergence");
moment("h", "ball", "name", "The ball", "41", "Chapter 41 · River reconstruction", "acts",
  "A ball replaces the challenge. Harrow tries out another version of the encounter in the River.", "divergence");
moment("h", "coffee", "body", "A stranger", "42", "Chapter 42 · Coffee counter", "coffee acts",
  "Abigail cuts the scene short. The guide reads the stranger as Gideon. The excerpt shared by readers leaves Harrow staring at an unfamiliar face.", "divergence", "disputed");
moment("h", "voice", "voice", "A voice returns", "43", "Chapter 43 · Reconstructed Canaan", "acts",
  "Harrow remembers Gideon and speaks her name. Readers can recognize the voice that has been addressing Harrow.", "discovery");
moment("h", "control", "body", "Gideon acts", "44", "Chapter 44 · Mithraeum", "acts",
  "Gideon Nav wakes in Harrow’s body and fights a Herald with it. The guide places that act of control one chapter after the recognition.", "revelation");
moment("h", "initials", "name", "Gideon the First", "45", "Chapter 45 · Laboratory initials", "saint acts",
  "The guide dates Harrow’s reading of the initials to chapter 45. They stand for Gideon the First and Pyrrha Dve. The roster calls this Lyctor ORTUS the First.", "revelation");
moment("h", "poem", "page", "The manuscript", "49", "Chapter 49 · Nonius · Ebook PT363", "acts verse",
  "Ortus Nigenad recites his poem. The manuscript gives Abigail her only link to the ghost of Matthias Nonius.", "discovery");

moment("n", "record", "page", "Camilla starts", "1", "Chapter 1 · First line", "interview",
  "Camilla presses the recorder button. Nona lies still at home and describes water and a painted face.");
moment("n", "hands", "voice", "Her hands", "1", "Chapter 1 · First answers", "interview",
  "Nona first gives the hands around her in the water to the woman with the painted face.");
moment("n", "own", "body", "Her own?", "1", "Chapter 1 · Camilla repeats the question", "interview",
  "Nona allows that the hands could be her own. Both possibilities remain audible on the recording.", "divergence", "disputed");
moment("n", "paper", "page", "The pencil", "1", "Chapter 1 · Question about the writing", "interview",
  "The pencil scratches as Camilla asks about the face. Nona imagines what Camilla looks like writing. We hear the pencil without reading a word of this page.");
moment("n", "arms", "voice", "Her arms", "1", "Chapter 1 · The embrace", "interview",
  "Nona is emphatic about the woman’s arms tightening around her. The earlier answer concerned hands.");
moment("n", "click", "page", "Camilla stops", "1", "Chapter 1 · End of interview", "interview",
  "The final clack releases Nona from lying still. She starts dressing while Camilla continues to write.");
moment("n", "message", "voice", "For Palamedes", "1", "Chapter 1 · After dressing", "interview",
  "Nona dictates a message to Palamedes after the recording has ended.");
moment("n", "screen", "name", "Kiriona Gaia", "Later", "Broadcast · The Crown Prince", "return",
  "The synopsis describes Nona recognizing a face on the broadcast. That recognition cannot decide whose hands she felt in the dream.", "discovery");

function pair(id, from, to, name, note) {
  const a = evidence[from], b = evidence[to];
  return { id, from, to, name, note, books: [...new Set([...a.books, ...b.books])],
    locator: [...new Set([a.locator, b.locator])].join(" · "), refs: [...new Set([...a.refs, ...b.refs])] };
}

function chronicle() {
  const segments = Object.keys(shared).map((id, i) => {
    const row = passages.filter(p => p.era === id);
    return { id, mode: "linear", t0: row[0].t - 0.5, t1: row.at(-1).t + 0.5, weight: row.length, breakAfter: i < 2 };
  });
  function tie(from, to, kind, label, note) {
    const { refs, books, locator } = pair(null, from, to, label, note);
    return { from, to, kind, label, shortLabel: label, locator, refs, note, books, certainty: "inferred" };
  }
  const links = [
    tie("offer", "landing", "causal", "A new post", "Harrow’s offer makes Gideon’s journey possible."),
    tie("head", "death", "causal", "An earlier death", "The discovery prompts an accusation. Palamedes puts the death before the landing."),
    tie("voice", "control", "foreshadow", "A change of hands", "The voice belongs to Gideon Nav. The next chapter gives her control of Harrow’s body."),
    tie("hands", "own", "divergence", "Second thought", "Nona’s answer changes as Camilla questions her."),
    tie("record", "click", "convergence", "On tape", "The recorder brackets the exchange. Camilla’s writing continues afterwards."),
  ];
  const basis = "Follow each disclosure in reading order. Camilla’s twelve years of letters enter when she recalls them. Harrow remembers Gideon in chapter 43. Gideon fights in chapter 44.";
  const uncertainty = "Equal steps count selected passages. The River alternatives have no common clock with the Mithraeum. Nona’s revisions fit between two clicks, with no duration assigned.";
  const travel = "From the Ninth’s landing to the Seventh’s exposure, follow the name Dulcinea. A new book starts beyond each break. In Nona, the message to Palamedes falls beyond the recording.";
  const cuts = [
    ["wait", "ortus", "Chapter 3 moves from the morning of the escape attempt to the assembly."],
    ["offer", "landing", "Chapters 5–6 intervene between the offer and the arrival in chapter 7."],
    ["landing", "head", "The next selection resumes in chapters 29–30 at Harrow’s closet."],
    ["death", "letters", "Chapter 35 turns to Camilla’s account of an earlier correspondence."],
    ["saint", "recast", "The Parados begins a reconstructed summons after the printed cast list and prologue."],
    ["recast", "nova", "Chapter 40 returns to the struggle in the River."],
    ["nova", "ball", "Chapter 41 replaces the challenge with a ball."],
    ["ball", "coffee", "Chapter 42 offers a different encounter at the counter."],
    ["coffee", "voice", "In chapter 43 Harrow wakes in the reconstructed Canaan House."],
    ["voice", "control", "Chapter 44 cuts from the River to Gideon aboard the Mithraeum."],
    ["control", "initials", "Chapter 45 returns to Harrow in the River."],
    ["initials", "poem", "Chapter 49 returns to the summoning after intervening scenes."],
    ["message", "screen", "The synopsis places the broadcast well after the interview at home."],
  ];
  return {
    ...series, id: group + "-timeline", name: "When the name returns", sources, note: basis + " " + uncertainty,
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Order of disclosure", cartouche: [289, 38],
      chronology: { basis, uncertainty, travel, refs: refs("letters seventh acts interview return") },
      tracks: [
        { id: "name", label: "Names", sublabel: "Who fits?", tint: "#644278" },
        { id: "voice", label: "Voices", sublabel: "Who speaks?", tint: "#936724" },
        { id: "body", label: "Bodies", sublabel: "Who acts?", tint: "#a1322b" },
        { id: "page", label: "Records", sublabel: "What survives?", tint: "#136360" },
      ],
      eras: segments.map(({ id, t0, t1 }) => ({ id, t0, t1, segment: id, label: shared[id].title })),
      scale: { unit: "passage", xLeft: 164, xRight: 1350, breakGap: 26, segments },
      axis: { ticks: segments.map(({ id, t0, t1 }, i) => ({ segment: id, t: (t0 + t1) / 2,
        label: ["Chapters 1–35", "Roster to chapter 49", "Chapter 1 and the broadcast"][i], major: true })) },
      events: passages, links,
      annotations: [
        { at: [264, 177], width: 195, title: "The Seventh", text: "Gideon takes a post openly. At Canaan House a stranger takes a name." },
        { at: [618, 379], width: 158, title: "The River", text: "Each version breaks off. Then Harrow says Gideon’s name." },
        { at: [622, 761], width: 218, title: "Two men called Ortus", text: "The initials point to a Lyctor. Only the poet’s manuscript can summon Nonius." },
        { at: [1014, 176], width: 218, title: "A face on the screen", text: "Recognition comes later. The recording preserves both answers about the hands." },
      ] },
    passages: cuts.map(([from, to, reason]) => ({ from: evidence[from].name, to: evidence[to].name, directed: true, break: reason })),
    books: books.map((b, i) => {
      const read = passages.filter(e => e.books[0] === b.title);
      return volume(b, [{ name: ["The two replacements", "A voice takes hold", "Between clicks"][i],
        note: ["Chapters 1–35. Follow the post that changes hands and the stranger who keeps a familiar name.",
          "Roster to chapter 49. Three alternatives break off before Gideon takes control in chapter 44.",
          "Chapter 1 and the broadcast. The recorder stops before Nona’s message."][i],
        stops: read.map(e => e.name), refs: [...new Set(read.flatMap(e => e.refs))] }]);
    }),
  };
}
publish(chronicle());

function voices() {
  const { group, shape, line, smooth, place, round, arc } = require("../kit/shapes");
  const spec = [];
  const mark = (mark, fields) => spec.push({ mark, ...fields });
  const title = (x, y, text, size = 18, style = "heading", tint = "ink") =>
    mark("text", { at: [x, y], text, size, style, tint });
  const rule = (points, tint = "ink", weight = 1) => mark("rule", { points, tint, weight });
  const card = (id, box, title, text, tint, size = 23, more = {}) =>
    mark("card", { ...evidence[id], box, title, text, tint, size, ...more });
  const join = (from, to, name, note, more = {}) =>
    mark("link", { ...pair(from + "-" + to, from, to, name, note), weight: 2, arrow: "end", ...more });

  // Beside the changed Ninth and concealed Seventh, two heirs share one office.
  claim("g", "ianthe", "Ianthe Tridentarius", "Reading group handout · Third House, p. 1", "roster",
    "Ianthe and Coronabeth each have a claim on the services of Naberius Tern.");
  claim("g", "corona", "Coronabeth Tridentarius", "Reading group handout · Third House, p. 1", "roster",
    "The Third lists Coronabeth beside her sister. The pair have one cavalier between them.");
  claim("g", "tern", "Naberius Tern", "Third House · Chapter 7, landing", "roster gideon",
    "Both sisters arrive with Naberius. The Third can send three people without replacing its cavalier.");
  title(521, 81, "Gideon", 32, "title");
  title(521, 121, "Third", 18, "heading", "gold");
  card("ianthe", [636, 43, 161, 44], "Ianthe", undefined, "gold", 22);
  card("corona", [636, 110, 161, 44], "Coronabeth", undefined, "gold", 22);
  card("tern", [922, 64, 203, 68], "Naberius Tern", "One cavalier", "gold", 24);
  for (const id of ["ianthe", "corona"])
    join(id, "tern", id === "ianthe" ? "Ianthe’s cavalier" : "Coronabeth’s cavalier", "The Third assigns Naberius Tern to both heirs.",
      { arrow: "none", tint: "gold", bend: "elbow", via: [[854, id === "ianthe" ? 65 : 132]] });
  title(1242, 91, "Two heirs", 24, "label");
  title(1242, 122, "One post", 20, "caption");
  rule([[433, 178], [1350, 178]], "gold");

  title(119, 235, "Ninth", 20, "heading", "red");
  card("ortus", [213, 198, 238, 65], "Ortus Nigenad", "3 · At the summons", "ink", 25);
  card("offer", [613, 194, 238, 73], "Gideon Nav", "4 · Harrow offers the post", "red", 30, { weight: 2.6,
    locator: "Chapters 1, 3–4 · Waiting for a shuttle and Harrow’s offer", refs: refs("stairs gideon") });
  card("landing", [1010, 198, 257, 65], "A vow of silence", "7 · She arrives as herself", "ink", 24);
  join("ortus", "offer", "A vacant post", "Ortus takes the shuttle Gideon meant to use. Harrow offers her the vacant post.",
    { tint: "red", weight: 4, label: "Ortus flees", side: "above", size: 17 });
  join("offer", "landing", "Gideon takes the post", "Training and a vow of silence cover Gideon’s inexperience.",
    { tint: "red", label: "After training", side: "above", size: 17 });

  title(119, 343, "Seventh", 20, "heading", "teal");
  card("head", [213, 303, 165, 66], "Protesilaus", "29 · In the closet", "ink", 22);
  card("death", [444, 303, 192, 66], "Already dead", "30 · Palamedes", "teal", 22);
  join("head", "death", "A body at Canaan", "Palamedes dates the death before arrival. The apparent Dulcinea supplies the accident story.",
    { tint: "teal" });
  rule([[673, 292], [673, 380]], "teal");
  card("letters", [706, 303, 213, 66], "Dulcinea’s letters", "35 · Twelve years", "teal", 22, { shape: "page" });
  card("mask", [1137, 299, 206, 74], "“Dulcinea”", "35 · Who landed?", "teal", 28, { name: "The impostor", line: "dashed", weight: 2.4 });
  join("letters", "mask", "The second bearer", "Camilla first suspects rejection. The woman who came to Canaan House turns out to be Cytherea.",
    { label: "Cytherea", tint: "teal", size: 24, line: "dashed", onFocus: "mask" });

  // The three branches converge in reading order, with no travel between them.
  rule([[48, 398], [1350, 398]], "red", 1.6);
  title(124, 495, "Harrow", 32, "title");
  title(124, 535, "River", 18, "heading", "violet");
  card("recast", [39, 555, 170, 55], "Ortus again?", "Altered summons", undefined, 20, { shape: "plain" });
  for (const [i, id, label, text] of [
    [0, "nova", "40 · Challenge", "Harrow Nova"],
    [1, "ball", "41 · Ball", "Another encounter"],
    [2, "coffee", "42 · Coffee", "A stranger’s face"],
  ]) {
    card(id, [240, 418 + i * 83, 178, 61], label, text, "violet", 21, { shape: "round", line: "dashed" });
    join(id, "voice", ["After the challenge", "After the ball", "After the counter"][i], "This version breaks off. Only in chapter 43 does Harrow speak Gideon’s name.",
      { tint: "violet", line: "dashed", weight: 1.7 });
  }
  card("voice", [498, 495, 163, 73], "43 · Voice", "Harrow remembers", "violet", 25);
  title(873, 443, "Mithraeum", 19, "heading", "red");

  // A palm stands for the first action in chapter 44, not for a scene
  // in the River. The hand and its engraved creases move as one emblem.
  const outline = [[-19, 56], [-23, 37], [-39, 11], [-52, -11], [-46, -17], [-35, -10], [-25, 2],
    [-27, -43], [-22, -49], [-17, -46], [-12, -11], [-11, -56], [-5, -63], [1, -59], [3, -12],
    [9, -48], [15, -52], [20, -47], [18, -5], [26, -31], [32, -34], [36, -30], [33, 4],
    [29, 24], [21, 39], [20, 56]];
  const palm = place(group(shape([...smooth(outline, 4), outline[0]]),
    line(smooth([[-24, 1], [-11, 12], [-5, 32]], 4), 1.8),
    line(smooth([[-10, 10], [9, 7], [23, 0]], 4), 1.8),
    line([[-16, 45], [16, 45]], 2.2)), 769, 533);
  const rounded = points => points.map(p => p.map(round));
  evidence.hand = { ...evidence.control, id: "hand", name: "Harrow’s hand" };
  mark("shape", { ...evidence.hand, points: rounded(palm.structures[0].points),
    fill: "red", tint: "red", weight: 2.8 });
  for (const l of palm.lines) rule(rounded(l.points), "red", l.weight);
  for (const start of [26, 206]) rule(rounded(arc(763, 532, 73, 73, start, start + 128, 28)), "red", 1.5);
  card("control", [867, 485, 191, 94], "44 · Nav acts", "In Harrow’s body", "red", 29, { weight: 3.5 });
  join("voice", "hand", "From voice to hand", "The new chapter cuts to Gideon Nav awake in Harrow’s body.",
    { tint: "red", weight: 4 });
  join("hand", "control", "Gideon fights", "The guide describes Gideon fighting a Herald with Harrow’s body.",
    { tint: "red", weight: 4 });
  title(890, 631, "Gideon Nav fights a Herald", 21, "caption", "red");

  rule([[1090, 418], [1090, 645]], "violet");
  card("saint", [1120, 416, 224, 50], "Ortus the First", "In the printed list", undefined, 22, { shape: "plain" });
  card("initials", [1120, 498, 224, 65], "Gideon the First", "45 · The Lyctor’s initials", "ink", 22);
  join("saint", "initials", "Reading the note", "The hidden name belongs to the Lyctor paired with Pyrrha Dve.");
  card("poem", [1120, 585, 224, 61], "Ortus Nigenad", "49 · His verse calls Nonius", "gold", 22, { shape: "page" });

  // A bounded recording juxtaposed with an audible, unread page.
  rule([[48, 666], [1350, 666]], "teal", 1.6);
  title(120, 755, "Nona", 32, "title");
  title(120, 795, "At home", 17, "heading", "teal");
  title(120, 833, "Chapter 1", 20, "caption");
  rule([[253, 730], [253, 707], [1020, 707], [1020, 730]], "teal", 2);
  title(636, 739, "Camilla records the dream", 17, "heading", "teal");
  for (const [id, x, label] of [["record", 253, "Start"], ["click", 1020, "Stop"]])
    mark("dot", { ...evidence[id], at: [x, 800], r: 12, shape: id === "record" ? "circle" : "square",
      tint: "teal", label, side: "below", size: 20 });
  card("hands", [324, 769, 173, 62], "Her hands", "The woman’s", "teal", 24);
  card("own", [550, 769, 173, 62], "My hands?", "A second thought", "teal", 24, { line: "dashed" });
  card("arms", [776, 769, 173, 62], "Her arms", "Nona is sure", "teal", 24, { weight: 2.7 });
  join("record", "hands", "The first answer", "Nona tells Camilla about the painted woman in the water.", { tint: "teal" });
  join("hands", "own", "Nona hesitates", "Camilla’s question prompts another possibility for the hands.", { tint: "teal", line: "dashed" });
  join("own", "arms", "The embrace", "After asking about the pencil, Nona insists that the arms belong to the woman.", { tint: "teal" });
  join("arms", "click", "End of the account", "The dream fades before Camilla stops the recorder.", { tint: "teal" });
  card("paper", [519, 862, 235, 60], "Camilla writes", "We cannot read the page", "gold", 21, { shape: "page" });
  join("own", "paper", "The pencil scratches", "The sound of the pencil follows the revision about the hands.",
    { tint: "gold", arrow: "none", weight: 1.5 });
  rule([[1090, 691], [1090, 911]], "teal");
  title(1230, 724, "After the click", 16, "heading");
  card("message", [1115, 757, 229, 64], "For Palamedes", "Nona dictates", "ink", 22, { shape: "page" });
  card("screen", [1115, 851, 229, 61], "The broadcast", "Later · A familiar face", undefined, 22, { shape: "plain" });
  return {
    ...series, id: "locked-tomb-voices", name: "Whose hands?", sources, books: books.map(b => volume(b)),
    note: "Open the name in quotation marks to see who arrives in Dulcinea’s place. Gideon takes a post. The stranger takes a name. Below, the three broken lines follow versions of an encounter in the River. The hand marks chapter 44, when the speaker acts aboard the Mithraeum. At the foot, follow Nona’s corrections between the two clicks. Camilla keeps writing afterwards.",
    geography: { chart: "diagram", archetype: "board", cartouche: [216, 102],
      subtitle: "A borrowed name, a borrowed body", spec },
  };
}
publish(voices());
