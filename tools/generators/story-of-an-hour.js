// node tools/generators/story-of-an-hour.js [data/<sheet-id>]
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { writeJSON, writeSheet, weigh } = require("../kit/write");

const companion = "story-of-an-hour", title = "The Story of an Hour";
const sources = require("../../data/plates/stories.json")[companion].sources.map(([, url]) => url);
const story = { companion, title, author: "Kate Chopin", category: "Literary & historical", preview: [0, 0, 1400, 960], sources };
const proof = (locator, note, refs = [0]) => ({ locator, note, refs });
const nameChange = "In the penultimate sentence Vogue and the Society call the friend Richards. St. Louis Life calls him Richard.";
const pronoun = "After “live for”, Vogue omits “her”. St. Louis Life and the Society include it. Who made the change remains open.";
const ink = "#513839", chestnut = "#925442", brass = "#e0b359", teal = "#247064", red = "#a63d36";
const rect = (x, y, w, h, tint, kind = "interior", hatch) => K.shape(K.box(x, y, w, h), kind, tint, hatch);
const label = (x, y, size = 19, kind = "chamber") => ({ at: [x, y], size, kind });
const spot = (at, dy, major = true) => ({ at, offset: [0, dy], major, kind: "illustrated" });
const arrow = (points, tint) => K.shape(K.arrow(points, { tail: 3, neck: 6, head: 20, length: 18 }), "metal", tint);
const disc = (x, y, r, tint) => K.shape(K.ring(x, y, r, r, 24), "metal", tint);

// A room seen in section. The lock is turned to face the reader and enlarged.
// The drawing holds at the exchange in ¶¶17–18. The journey continues in ¶20.
const top = 128, upper = 488, floor = 856, left = 55, right = 1345;
const door = 724, lock = upper - 148, scale = 13.8;
const louise = 457, foot = 860, landing = 1280;
const incline = t => [foot + (landing - foot) * t, floor + (upper - floor) * t];

function escutcheon() {
  const plate = K.group(
    K.shape([[0, -48], [13, -34], [11, -25], [26, -14], [26, 17], [16, 27],
      [18, 40], [0, 60], [-18, 40], [-16, 27], [-26, 17], [-26, -14], [-11, -25], [-13, -34]], "metal", brass),
    [-30, 40].map(y => disc(0, y, 3, ink)),
    K.shape([...K.arc(0, 0, 12, 12, 119, 421, 22), [11, 28], [-11, 28]], "roof", "#321d25"),
  );
  return [rect(door - 29, top, 58, upper - top, ink, "roof"),
    rect(door - 20, top + 45, 40, upper - top - 45, chestnut),
    rect(door - 13, lock + 72, 26, upper - lock - 82, "#c2865b", "roof", "diagonal"),
    rect(door - 38, top + 40, 76, 11, brass, "metal"), K.place(plate, door, lock)];
}

function windowView() {
  const x = 107, y = 183, w = 207, h = 210;
  return [
    rect(x - 9, y - 10, w + 18, h + 20, chestnut, "roof"),
    rect(x, y, w, h, "#99c7d6", "cutaway"),
    K.cloud(122, 228, 76, 15, "#f6eee1"), K.cloud(229, 206, 64, 10, "#eee8da"),
    // The crowns fill the bottom of the opening. Neither a street plan nor a species key.
    [[151, 2.1, "#78a284"], [260, 2.4, "#62947e"], [208, 1.7, "#abb369"]].map(([u, s, tint]) =>
      F.tree(u, y + h + 18, { scale: s, h: 58, tint, seed: u })),
    [-1, 1].map(side => {
      const a = side === 1 ? x + w : x, b = a + 34 * side;
      const sash = (dx, dy) => [[a + dx, y + dy], [b - dx, y - 12 + dy],
        [b - dx, y + h + 12 - dy], [a + dx, y + h - dy]];
      return [K.shape(sash(0, 0), "roof", "#ac835b"), K.shape(sash(5 * side, 7), "glass", "#cee1df"),
        [0.33, 0.67].map(t => K.line([[a, y + h*t], [b, y + h*t + 24*t - 12]], 2))];
    }),
    rect(x - 42, y + h + 14, w + 84, 11, "#b18453", "roof"),
    arrow([[427, 327], [371, 294], [285, 263], [223, 259]], teal),
    [0, 1, 2].map(i => K.line(K.arc(350, 343, 18 + i*13, 25 + i*14, -34, 34, 10), 2.4)),
  ];
}

function chair() {
  const c = "#49616a", velvet = "#819189";
  const seat = K.group(F.chair(0, 0, { flip: true, scale, back: 11.6, tint: ink }),
    K.shape(K.smooth([[-59,-77], [10,-82], [34,-161], [74,-166], [82,-80], [60,-40],
      [-54,-41], [-66,-59]], 11, true), "interior", c),
    K.shape(K.smooth([[22,-95], [27,-159], [58,-158], [57,-96]], 8, true), "interior", velvet),
    F.person(0, 0, { pose: "sit", scale, flip: true, dress: "gown", tint: teal, hat: "bun" }),
    K.shape(K.smooth([[-29,-76], [48,-83], [60,-63], [40,-43], [-27,-46], [-47,-68]], 9, true), "interior", velvet),
    K.times(5, i => disc(38 - 15*i, -60, 2.4, brass)));
  return K.place(seat, louise, upper);
}

// Lean her face toward the lock, keeping her knees on the landing.
function josephine() {
  const kneeling = F.person(796, upper, { scale, flip: true, pose: "kneel", dress: "gown", hat: "bun", tint: red });
  const lean = ([x, y]) => [x - Math.max(0, upper - y - 92) * 0.46, y + Math.max(0, upper - y - 95) * 0.17];
  for (const part of [...kneeling.structures, ...kneeling.lines]) part.points = part.points.map(lean);
  return kneeling;
}

function staircase() {
  const n = 16, wood = "#814934";
  return [
    K.stairs(foot, floor, landing - foot, floor - upper, n, { tint: "#b88858", solid: false }),
    K.times(n, i => {
      const [x, y] = incline(i / n), tread = (landing - foot) / n, rise = (floor - upper) / n;
      return [rect(x - 3, y - rise, tread + 3, 5, wood, "roof"),
        K.column(x + 13, y - rise - 84, 4, 84, "#c99c68"),
        disc(x + 13, y - rise - 40, 4.5, wood)];
    }),
    K.shape(K.ribbon([[foot, floor - 94], [landing, upper - 94]], 10), "roof", wood),
    [incline(0), incline(1)].map(([a,b]) => [K.column(a, b - 102, 15, 102, wood), disc(a, b - 112, 13, brass)]),
    rect(landing, upper - 3, right - landing, 12, wood, "roof"),
  ];
}

// The downstairs door stays shut. The loose key is an emblem of the next scene.
function entrance() {
  const x = 581, width = 141, h = 278, y = floor - h;
  const key = K.group(disc(-66, 0, 28, brass), disc(-66, 0, 18, "#f4ebd4"),
    rect(-45, -6, 130, 12, brass, "metal"), rect(-36, -12, 12, 24, brass, "metal"),
    rect(47, 4, 12, 22, brass, "metal"), rect(58, 4, 18, 10, brass, "metal"),
    rect(73, 4, 9, 25, brass, "metal"));
  return [
    rect(x - 10, y - 11, width + 20, h + 11, ink, "roof"), rect(x, y, width, h, chestnut, "roof"),
    [y + 14, y + 155].map(b => [x + 12, x + 79].map(a => [
      rect(a, b, 51, 108, "#cf976b"), rect(a + 5, b + 6, 41, 96, "#8c4b39", "roof", "diagonal")])),
    disc(x + width - 23, y + 138, 9, brass),
    F.person(787, floor, { scale, hat: "hair", dress: "coat", tint: "#495869" }),
    K.place(key, 1212, 708, { turn: -18 }),
  ];
}

// ¶19 belongs to the armchair. The branches below it compare two thoughts,
// with a solid loop back to yesterday and dashes toward days yet to come.
function prayer() {
  const branch = end => {
    const path = K.smooth([[313, 695], [344, 695], [377, end], [404, end]], 6);
    return path.slice(1).map((p, i) => i % 3 ? K.line([path[i], p], 2.2) : null);
  };
  return [
    rect(65, 522, 467, 313, "#f8f0db", "cutaway"),
    K.line([[88, 602], [509, 602]], 1.5),
    K.line(K.smooth([[269, 695], [237, 695], [206, 725], [152, 725], [152, 702]], 8), 2),
    disc(152, 700, 4.5, ink), disc(291, 695, 21, brass), disc(291, 695, 10, teal),
    [646, 742].map(branch),
    [646, 742].map(y => disc(408, y, 4.5, teal)),
  ];
}

const [midX, midY] = incline(0.5);
const anchors = { chair: [louise, upper - 18], doorway: [door, upper - 18], landing: [landing - 36, upper - 24],
  flight: [midX, midY - 30], foot: [foot - 15, floor - 23], entrance: [617, floor - 22], inside: [743, floor - 22] };

function scene() {
  const wall = (x, y, w, h) => rect(x, y, w, h, "#926648", "foundation", "diagonal");
  return K.group(
    wall(left - 17, top - 17, right - left + 34, floor - top + 36),
    rect(left, top, right - left, floor - top, "#ebe1c9", "cutaway"),
    rect(left, top, door - left, upper - top, "#f4eed9", "cutaway"),
    rect(door, top, right - door, upper - top, "#ddd7c2", "cutaway"),
    wall(left, upper, 892, 16),
    rect(left, upper - 10, door - left, 10, "#d8c7a3", "interior", "horizontal"),
    windowView(), chair(), escutcheon(),
    josephine(),
    // Josephine’s plea and Louise’s answer cross. The whisper has no listener drawn for it.
    arrow([[941, 204], [787, 197], [612, 193], [486, 211]], red),
    arrow([[477, 236], [611, 259], [782, 263], [941, 251]], teal),
    [0, 1, 2].map(i => K.line(K.arc(550, 346, 12 + i*11, 18 + i*12, -53, 53, 10), 2)),
    staircase(), entrance(), prayer());
}

function cutaway() {
  const [seat, room, head, steps, end, front, inside] = [
    "The armchair", "The bedroom door", "The landing", "The stairs", "Foot of the stairs",
    "The front door", "Inside",
  ];
  const link = (item, label) => ({ label, hash: "#" + companion + "-testimony?item=" + item });
  const visit = (id, place, label, text, item, ...more) => ({
    id, place, label, ...text, links: [link(item, "Compare the accounts"), ...more],
  });
  const route = (name, note, visits, tint) => ({ name, note, major: true, refs: [0], tint, stops: visits.map(v => v.place), visits });
  const routes = [
    route("Louise Mallard", "¶¶3–20 · Follow Louise from her chair to the door. She takes her sister by the waist and they go down together.", [
      visit("sisters/chair", seat, "A private word", proof("¶¶3–16 · Printings at ¶14", "Louise sees treetops, hears sparrows and whispers of freedom. In ¶14 she imagines living for herself. " + pronoun, [0, 1, 2]), "whisper", link("word", "Compare the printings")),
      visit("sisters/answer", room, "Through the door", proof("¶¶17–20", "Louise answers Josephine from inside the room. She denies making herself ill. Only after she has pictured the seasons ahead does she rise and open the door."), "answer"),
      visit("sisters/together", head, "The sisters meet", proof("¶20", "Louise clasps Josephine around the waist. The landing stands for the head of the stairs. Chopin gives no distance from the bedroom."), "descent"),
      visit("sisters/down", steps, "The descent", proof("¶20", "The sisters descend together. Only a paragraph ago Louise was imagining years in which she could decide for herself."), "descent"),
      visit("sisters/foot", end, "Richards waits", proof("¶¶20–22", "Richards waits at the foot of the stairs. His attempt to block Louise’s view comes too late. " + nameChange, [0, 1, 2]), "entrance", link("richards", "The friend’s surname")),
    ], teal),
    route("Brently Mallard", "¶21 · Brently turns his key and steps inside. He had been far from the accident. The short path marks only this crossing.", [
      visit("brently/key", front, "His own key", proof("¶21", "Brently opens the door with a latchkey. He knew nothing of the accident. His appearance overturns the news that Richards had checked so carefully."), "entrance"),
      visit("brently/inside", inside, "Josephine cries out", proof("¶¶21–23", "Brently stands amazed at Josephine’s cry and Richards’s gesture. The doctors later attribute Louise’s death to joy. Chopin gives no last thought from Louise."), "verdict"),
    ], red),
  ];
  const leg = (from, to, via) => ({ from, to, via, mode: "land", directed: true });
  const nearStep = t => { const [x, y] = incline(t); return [x, y - 30]; };
  const levels = { label: "The Mallard house", description: "¶20 places Louise’s room above the foot of the stairs.",
    levels: [
      { level: 1, name: "Louise’s room", code: "I", canonical: true, yTop: top, yBottom: upper, xLeft: left, xRight: right },
      { level: 0, name: "The entrance", code: "G", canonical: true, yTop: upper, yBottom: floor, xLeft: 553, xRight: right },
    ] };
  return {
    ...story, id: companion, name: "What crosses the door",
    note: "¶¶4–8 · Louise looks out at the square. The curved strokes mark sound. ¶¶11–18 · The arrows carry Josephine’s plea and Louise’s reply. No listener is named for the whispers. ¶19 · Below the chair, dashes lead to the seasons Louise imagines. ¶¶20–22 · Follow the sisters down to Richards. Brently’s key turns next. The room sizes, clothes and stair layout are illustrative. The lock and key are enlarged.",
    geography: { chart: "elevation", horizon: 938, cartouche: [700, 52], allEstimated: true, scale: { label: "A schematic cut through the house" } },
    scene: scene(), anchors, levels,
    places: {
      settlements: {
        [seat]: spot(anchors.chair, -319), [room]: spot(anchors.doorway, -301), [head]: spot(anchors.landing, -121, false),
        [steps]: spot(anchors.flight, -138), [end]: spot(anchors.foot, 76), [front]: spot(anchors.entrance, 75),
        [inside]: spot(anchors.inside, 75, false),
      },
      titles: {
        "Louise · alone": label(224, 63, 24, "polity"), "Josephine · outside": label(1166, 63, 24, "polity"),
        "The open window": label(211, 157, 18),
        "Sparrows in the eaves": label(209, 453, 18),
        "Does her sister hear?": label(607, 410, 16),
        "¶20 · Together": label(983, 538, 20),
        "“free, free, free!”": label(571, 298, 23, "warning"),
        "¶17 · Josephine pleads": label(1135, 170, 17),
        "“Louise, open the door!”": label(1135, 199, 24, "warning"),
        "¶18 · Louise replies": label(1135, 239, 17),
        "“I am not making myself ill.”": label(1135, 268, 23),
        "¶19 · A long life": label(291, 560, 24, "polity"),
        "What Louise imagines": label(291, 586, 17),
        "Yesterday": label(152, 653, 19), "She shuddered": label(152, 678, 16),
        "Now": label(291, 644, 19), "She prays": label(291, 667, 16),
        "Spring": label(451, 653, 17), "Summer": label(460, 749, 17),
        "The years would be hers": label(291, 798, 21, "warning"),
        "Richards": label(790, 590, 17),
        "¶21 · Brently returns": label(1203, 792, 20),
        "The report was wrong": label(1203, 821, 18, "warning"),
      },
      details: {
        "Blue in the west": { at: [209, 245], offset: [0, -5], minZoom: 1.7 },
        "The square": { at: [241, 337], offset: [0, -8], minZoom: 2 },
        "The keyhole": { at: [door, lock], offset: [0, 76], minZoom: 1.8 },
        "The latchkey": { at: [1214, 706], offset: [0, 51], minZoom: 1.75 },
      },
      regions: { "The sisters": [322, 112, 985, 400], "At the window": [59, 118, 582, 382],
        "A long life": [50, 509, 497, 344], "At the foot of the stairs": [549, 440, 804, 490] },
    },
    passages: [leg(seat, room, [[581, upper - 18]]), leg(room, head, [[912, upper - 18], [1170, upper - 18]]),
      leg(head, steps, [nearStep(0.94), nearStep(0.75)]), leg(steps, end, [nearStep(0.25), nearStep(0.04)]),
      leg(front, inside, [[685, floor - 22]])],
    books: [{ title, sources, limits: "¶¶3–23 · The upper floor follows from the descent. The view through the window belongs to Louise’s chair. No town or clock time is supplied.", routes }],
  };
}

// Keep the two private acts on a different line from the words exchanged.
// The opening news and the doctors’ conclusion are reported claims. Their
// speakers’ confidence cannot turn either claim into an observed death scene.
function testimony() {
  const propositions = [
    ["news", "A name among the dead", "¶¶1–2", "A second telegram satisfies Richards. We cannot tell whether the messages came from independent sources."],
    ["freedom", "A life of her own", "¶¶11–16, 19", "Louise can grieve for Brently and welcome the years she thinks she has ahead."],
    ["illness", "A fear of illness", "¶¶17–18", "Josephine begs for admission. Louise answers her fear of illness."],
    ["return", "Brently comes home", "¶¶20–22", "The man listed among the dead opens the door himself."],
    ["joy", "The doctors’ verdict", "¶23", "Chopin gives the doctors the last word. We never hear Louise describe that moment."],
  ].map(([key, label, locator, summary]) => ({ id: "claim-" + key, key, label, locator, summary, refs: [0] }));
  const carriers = [
    ["list", "The casualty list", "Office report", "news", "¶2", "Brently heads the list received at the newspaper office."],
    ["wire", "A second telegram", "Richards’s check", "news", "¶2", "Richards trusts the second message. Chopin gives neither its sender nor its wording."],
    ["telling", "Josephine’s hints", "News at home", "news", "¶¶1–3", "Josephine tells her sister the news in fragments, with Richards close by."],
    ["alone", "In the room", "Whisper and prayer", "freedom", "¶¶11–16, 19", "Louise speaks of freedom, then imagines whole seasons. No listener is named."],
    ["door", "At the keyhole", "Plea and answer", "illness", "¶¶17–18", "Josephine asks to come in. Louise tells her to go away and denies making herself ill."],
    ["stairs", "The front door", "Narrated action", "return", "¶¶20–22", "The sisters come down together. Brently’s entrance disproves the report."],
    ["opinion", "The doctors’ words", "Cause they propose", "joy", "¶23", "The doctors name an emotion. Louise’s final thought goes unrecorded."],
  ].map(([id, label, medium, contentKey, locator, note]) => ({ id, label, medium, contentKey, ...proof(locator, note) }));
  const witnesses = [
    ["richards", "Richards", "¶¶2, 20–22", "He checks the news. His later attempt to shield Louise comes too late. " + nameChange, [0, 1, 2]],
    ["louise", "Louise", "¶¶3–19", "She weeps, whispers, answers her sister and imagines how she might live."],
    ["josephine", "Josephine", "¶¶2, 17–21", "She brings the news, pleads at the door and cries out when Brently returns."],
    ["narrator", "Narrator", "¶¶20–22", "The narrator tells us how far Brently was from the accident and how little he knew."],
    ["doctors", "Doctors", "¶23", "Only the doctors attribute Louise’s death to joy."],
  ].map(([id, name, locator, note, refs]) => ({ id, name, ...proof(locator, note, refs) }));
  const action = (id, actor, kind, carrier, locator, claim, recipient, transmission = "direct") =>
    ({ id, actor, kind, carrier, locator, claim, recipient, transmission, evidence: "primary", refs: [0] });
  const actions = [
    action("report", "Richards", "receive", "list", "¶2", "At the newspaper office Brently’s name heads the list of those reported dead.", undefined, "hearsay"),
    action("check", "Richards", "act", "wire", "¶2", "A second telegram convinces Richards. Its source goes unnamed."),
    action("break-news", "Josephine", "report", "telling", "¶¶1–2", "Josephine tells Louise of the reported death.", "Louise", "hearsay"),
    action("grief", "Louise", "hear", "telling", "¶3", "Louise hears the news, weeps and withdraws alone."),
    action("whisper", "Louise", "act", "alone", "¶¶11–16", "Louise whispers of freedom. The story names no listener."),
    action("plea", "Josephine", "report", "door", "¶17", "Josephine begs for admission, afraid that Louise will make herself ill.", "Louise"),
    action("answer", "Louise", "report", "door", "¶18", "Louise denies making herself ill. She says nothing to Josephine about freedom.", "Josephine"),
    action("seasons", "Louise", "act", "alone", "¶19", "She imagines spring and summer, praying for the long life she dreaded yesterday."),
    action("descent", "Narrator", "report", "stairs", "¶20", "Louise opens the door. The sisters descend to Richards."),
    action("entrance", "Narrator", "report", "stairs", "¶¶21–22", "Brently enters alive. Richards moves too late to shield Louise’s view."),
    action("verdict", "Doctors", "report", "opinion", "¶23", "The doctors blame heart disease and joy. No final thought from Louise confirms their reading.", undefined, "hearsay"),
  ].map((a, i) => ({ ...a, order: i + 1 }));
  const attributions = [
    { id: "mistake", label: "One report checked", speaker: "Richards", carrier: "wire", status: "excluded",
      ...proof("¶¶2, 21", "Brently returns alive. The telegram had convinced Richards of a falsehood.") },
    { id: "word", label: "A change in print", speaker: "The two printings", carrier: "alone", status: "attested",
      ...proof("¶14 · right columns", pronoun, [0, 1, 2]) },
    { id: "reply", label: "What Josephine hears", speaker: "Louise", carrier: "door", status: "attested",
      ...proof("¶¶16–19", "Louise answers the plea. Whether Josephine heard the earlier whispers remains open.") },
    { id: "last", label: "Whose joy?", speaker: "Doctors", carrier: "opinion", status: "inferred",
      ...proof("¶¶12, 23", "Louise’s earlier joy concerned her freedom. The doctors give joy a second, fatal meaning.") },
  ];
  const dynamic = {
    defaultMode: "all", clickAction: "trace",
    modes: [{ id: "all", label: "All accounts" }, { id: "firsthand-only", label: "Direct acts" },
      { id: "disputed-highlight", label: "Reported claims" }],
    lenses: [{ id: "all", label: "Everyone" }, ...witnesses.map(({ id, name }) => ({ id, label: name, group: "Voices" })),
      ...carriers.map(({ id, label }) => ({ id, label, group: "Accounts" }))],
    scrubber: { kind: "stage", label: "In story order", min: 0, max: actions.length - 1,
      step: 1, playable: true, nullable: true, nullLabel: "The whole story",
      stops: actions.map(({ id, locator, claim, actor }, value) => ({ id, value, label: locator + " · " + actor, detail: claim })) },
    presets: [
      { id: "through-door", label: "What crosses the door", lens: "josephine", step: 6,
        note: "Look for Josephine’s name beside the whispered words. Only the reply addresses her." },
      { id: "at-home", label: "The report fails", focusId: "entrance", step: 9,
        note: "Brently enters alive, overturning the report of his death." },
      { id: "two-claims", label: "Two explanations", mode: "disputed-highlight",
        note: "The first report proves false. The last explanation has no word from Louise to confirm it." },
    ],
  };
  return {
    ...story, id: companion + "-testimony", name: "Who hears Louise?",
    note: "Trace Josephine’s name to the keyhole. Louise answers her, but the whisper of freedom has no named listener. Solid links follow direct acts and speech. Open arrows point to addressees. Question marks flag the death report and the doctors’ explanation of Louise’s death. Each numbered step follows a passage, with no time assigned.",
    geography: { chart: "diagram", archetype: "testimony",
      kicker: "Kate Chopin · The Story of an Hour", edition: "Society text · ¶¶1–23",
      subtitle: "An answer about illness, whispers of freedom",
      spec: { work: title, title: "Who hears Louise?", propositions, carriers, witnesses, actions, attributions,
        colophon: "Choose Josephine to follow her part in the story. Question marks flag the reported death and the doctors’ explanation." },
      dynamic,
    },
    books: [{ title, sources, routes: [],
      limits: "¶¶1–23 · The numbers follow the Society text. Paragraphs 14 and 22 also draw on the right columns of Vogue and St. Louis Life. Neither variant identifies who made the change." }],
  };
}

function write(view, dir) {
  const { spec } = writeSheet(dir, view);
  if (view.anchors) {
    // The kit checks numeric points. Keep the named vertices in the portable files.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    const keys = new Map(Object.entries(view.anchors).map(([key, at]) => [at, key]));
    writeJSON(path.join(dir, "levels.json"), view.levels);
    writeJSON(path.join(dir, map.places), JSON.parse(JSON.stringify(view.places, (_, v) => keys.get(v) ?? v)));
    writeJSON(spec, { ...map, levels: "levels.json", anchors: view.anchors });
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(view.id + " over budget");
  console.log(view.id, bytes, "bytes");
}

if (require.main === module) {
  for (const view of [cutaway(), testimony()]) {
    const dir = process.argv[2] || path.resolve(__dirname, "../../data", view.id);
    if (path.basename(dir) === view.id) write(view, dir);
  }
}
