// node tools/generators/winesburg.js [data/winesburg[-land|-timeline]]
// Line numbers include the header of Project Gutenberg 416, 30 January 2026.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { box, group, line, place, times, ring, shape, wall, door, smooth, ribbon, round, dice } = require("../kit/shapes");
const { house, church, bridge } = require("../kit/buildings");
const { person, tree, fire } = require("../kit/figures");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const plate = require("../../data/plates/stories.json")["winesburg-ohio"];

const companion = "winesburg";
const title = "Winesburg, Ohio";
const textSource = plate.sources[0][1];
const endpaper = "https://digitalsc.lib.vt.edu/items/show/10209";
const chapters = ["The Strength of God", "The Teacher", "Godliness (Parts I and II)", "Terror (Part IV)",
  "The Thinker", "Death", "Sophistication", "Departure"];
const readings = chapters.map(name => "https://en.wikisource.org/wiki/Winesburg,_Ohio/" + name.replaceAll(" ", "_"));
const boardSources = [textSource, ...readings.slice(0, 2), endpaper];
const storySources = [textSource, ...readings];
const townSources = [...storySources, endpaper];
const first = chapters[0], second = chapters[1];
const question = "Why does Hartman’s certainty about Kate leave George more bewildered the second time we read his entrance?";
const paired = [24, 28];
// Preserve plate references and give the additional passages their own
// story or numbered part. Both sets use the same one-based line count.
const index = require("../../research/expansion-v6/winesburg.json").readingIndex;
function cite(where, note) {
  const locator = [where].flat().map(n => {
    const range = typeof n === "number" ? plate.events[n - 1][0].slice(4) : n;
    const [a, b] = range.split("–").map(Number);
    const unit = index.find(u => a >= u.lines[0] && b <= u.lines[1]);
    assert.ok(unit && a <= b, range);
    const heading = unit.heading.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()).replace(/ (Of|The)\b/g, s => s.toLowerCase());
    return heading + (unit.part ? " · " + unit.part : "") + " · ll. " + range;
  }).join(" / ");
  return { locator, refs: [0], note };
}
// The line references always point at the text file. The reading paths
// also open the corresponding stories of the 1919 edition.
function pathSources(items) {
  const refs = new Set([0]);
  for (const { locator } of items) {
    chapters.forEach((s, i) => {
      if (locator.includes(s.split(" (")[0] + " ·")) refs.add(i + 1);
    });
  }
  return [...refs];
}

function generate(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { routes = [], limits, anchors, sources, ...sheet } = make();
  const { spec } = writeSheet(dir, {
    id, companion, title, author: "Sherwood Anderson", category: "Literary & historical", preview: [0, 0, 1400, 960],
    sources, books: [{ title, sources, limits: "Lines count from the header of Project Gutenberg 416. " + limits, routes }], ...sheet,
  });
  if (anchors) {
    // The kit checks points before the compiler can resolve anchor names.
    const key = new Map(Object.entries(anchors).map(([name, point]) => [point, name]));
    const named = point => key.get(point) || point;
    for (const stop of Object.values(sheet.places.settlements)) stop.at = named(stop.at);
    for (const road of sheet.land.roads) road.points = road.points.map(named);
    for (const leg of sheet.passages) if (leg.via) leg.via = leg.via.map(named);
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const file of ["places", "land", "passages"]) writeJSON(path.join(dir, file + ".json"), sheet[file]);
  }
  const [world] = compile({ spec }).worlds;
  const size = Buffer.byteLength(renderThumbSVG(world));
  assert.ok(size < plateLimit(world), id);
  console.log(id, size, plateLimit(world));
}

// The two halves of the window stop at the same breach. The vertical
// comparison stays unbroken even where its two flanks splinter.
function glass(x, y) {
  const pane = (points, fill, weight = 1.4) =>
    ({ mark: "shape", points: [...points, points[0]], fill, tint: "ink", weight });
  const pieces = [];
  const random = dice(416);
  for (const side of [-1, 1]) {
    const p = (a, b) => [x + a * side, y + b];
    const end = 137;
    const edge = [-140, -104, -75, -42, -9, 31, 74, 106, 140];
    const torn = edge.map((b, i) => p(round(random(19, 52) + (4 - Math.abs(i - 4)) * 11), b));
    const rim = edge.map((b, i) => p(end, i && i < 8 ? round(b + random(-14, 14)) : b));
    const glints = ["blue", "ink", "red", "gold", "blue", "gold", "ink", "teal"];
    for (let i = 0; i < 8; ++i) {
      const cut = p(round(random(96, 116)), round(edge[i] + random(8, 27)));
      pieces.push(pane([rim[i], rim[i + 1], cut, torn[i]], glints[i]));
      pieces.push(pane([torn[i], cut, rim[i + 1], torn[i + 1]], i % 3 ? "paper" : "blue"));
    }
    for (const sign of [-1, 1]) {
      const pt = (a, b) => p(a, b * sign);
      for (let i = 0; i < 3; i++) {
        const a = i * 42 + 11;
        pieces.push(pane([pt(a, 259), pt(a + 42, 259), pt(a + 21, 296)], i === 1 ? "red" : "gold", 2));
        pieces.push(pane([pt(a, 259), pt(a + 21, 296), pt(a, 316)], "blue"));
        pieces.push(pane([pt(a + 42, 259), pt(a + 21, 296), pt(a, 316), pt(a + 42, 316)], "teal"));
      }
    }
    for (const sign of [-1, 1]) {
      pieces.push({ mark: "rule", points: [p(0, sign * 316), p(145, sign * 316), p(145, sign * 258)], weight: 2.1, line: "double" });
    }
    pieces.push({ mark: "rule", points: [p(145, -140), p(145, 140)], weight: 2.1, line: "double" });
  }
  return pieces;
}

function entrance() {
  const x = 800, mid = 490, high = 290, low = 690;
  const text = (x, y, text, size, style = "label", tint) => ({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (x1, x2, y) => ({ mark: "rule", points: [[x1, y], [x2, y]], weight: 1.4 });
  const card = (id, cx, cy, w, title, text, where, note, extra = {}) => ({
    mark: "card", id, box: [cx - w / 2, cy - 48, w, 96], title, text, size: 25, shape: "plain", ...cite(where, note), ...extra,
  });
  const link = (id, from, to, name, where, note, extra = {}) => ({
    mark: "link", id, from, to, name, arrow: "end", weight: 2.1, ...cite(where, note), ...extra,
  });
  const same = "Both stories tell of one visit. The bleeding fist and the message to George match. Kate has already fled.";
  const spec = [
    ...glass(x, mid),
    text(x, 84, first, 37), text(x, 122, "Hartman tells George what he saw.", 22, "caption"),
    rule(465, 594, 75), rule(1006, 1331, 75),
    text(x, 875, second, 37), text(x, 912, "Now we know what George has just felt.", 22, "caption"),
    rule(68, 644, 866), rule(956, 1331, 866),
    text(174, 230, "The bell tower", 16, "heading"), text(469, 230, "Next door", 16, "heading"),
    text(174, 765, "The printshop", 16, "heading"), text(469, 765, "By the door", 16, "heading"),
    card("window", 174, high, 222, "A broken corner", "Hartman waits for a light", ["4113–4117", "4215–4222"],
      "On an earlier Sunday Hartman used a stone to break a corner of the window. Now he waits in the freezing tower, intent on looking through the hole."),
    card("prayer", 469, high, 220, "Kate prays", "She resembles the child in glass", "4250–4260",
      "From the tower Hartman watches Kate beat her pillow and then pray. In the lamplight she resembles the child in the design of his window."),
    card("hartman", x, high, 274, "Hartman runs in", "The bleeding fist · 4262–4286", paired,
      "Hartman sees God in Kate. At the door he shows George his wound. " + same,
      { shape: "box", size: 28, weight: 3.5, tint: "red" }),
    card("delivered", 1180, high, 330, "“I am delivered.”", "Hartman at the door", 24,
      "He thinks his trial is over. To show George why the whole window must be replaced, he raises his injured hand.", { size: 36 }),
    card("lesson", 174, low, 222, "Kate teaches", "An hour beside the stove", 26,
      "While Hartman waits in church, Kate talks about life with her former pupil. She thinks he has a gift for understanding it."),
    card("flight", 469, low, 220, "Kate runs out", "George paces alone", 27,
      "Kate accepts George’s embrace, stiffens and strikes him. He paces the same floor on which Hartman finds him in the earlier story."),
    card("george", x, low, 274, "George hears him", "The bleeding fist · 4540–4544", paired,
      "George thinks the town has gone mad. Hartman calls the woman George just held a divine messenger. " + same,
      { shape: "box", size: 28, weight: 3.5, tint: "red" }),
    card("four", 1180, low, 334, "“I have missed\nsomething.”", "George at four", 29,
      "George goes home to the hotel. The minister’s words still ring in his ears, but what he wants to recover as he falls asleep is what Kate was trying to tell him.", { size: 32 }),
    text(1180, 230, "At the Eagle", 16, "heading"), text(1180, 765, "At the hotel", 16, "heading"),
    card("fists", 469, mid, 248, "Kate’s fists", "On his face, then on her pillow", [27, "4250–4260"],
      "The order in the book reverses the blows. We read first of Kate striking her pillow at home. Only in the next story do we learn that she has struck George’s face.", { shape: "round", tint: "blue" }),
    text(175, 456, "One gesture", 25, "label", "blue"),
    text(175, 496, "Read upward here.", 20, "caption"),
    text(175, 528, "Who saw both?", 20, "caption"),
    rule(1030, 1330, 391), rule(1030, 1330, 589),
    text(1180, 432, "Hartman asks George", 16, "heading"),
    card("question", 1180, mid, 365, "“Do you know\nKate Swift?”", undefined, [24, 27, 29],
      "Hartman asks if George knows Kate. We already know that George is struggling. Only the next story lets us hear how much the word “know” asks of him.", { size: 35 }),
    text(1180, 565, "The Strength of God · 4277", 17, "caption"),
    link("watch", "window", "prayer", "A view through glass", ["4239–4248", "4250–4260"], "The opening frames only the bed. Hartman cannot see what happened at the printshop."),
    link("rush", "prayer", "hartman", "From church to office", "4250–4268", "When the lamp next door goes out, Hartman rushes down the stairs and along the street."),
    link("voice", "hartman", "delivered", "The minister’s conclusion", 24, "Hartman takes his broken window as proof of the strength of God."),
    link("counter", "lesson", "flight", "At the low counter", "4517–4538", "Hands that turned George to face her now strike him."),
    link("alone", "flight", "george", "Alone before the visit", [27, 28], "The teacher has gone. Hartman interrupts George’s angry pacing."),
    link("echo", "george", "four", "Words that linger", [28, 29], "George hears the minister’s words again in bed. He goes on trying to make sense of Kate’s."),
    link("face", "flight", "fists", "What George feels", 27, "George can feel the blows on his face.", { line: "dashed", tint: "blue" }),
    link("pillow", "fists", "prayer", "What Hartman sees", "4250–4260", "Later Hartman watches Kate’s fists strike her pillow.", { line: "dashed", tint: "blue" }),
    link("one-visit", "hartman", "george", "One visit to the Eagle", paired,
      same + " Hartman shows his wound as he turns back at the door in the first account. The second compresses gesture and proclamation into one sentence.",
      { arrow: "none", tint: "red", weight: 7, label: "One visit", size: 28 }),
  ];
  for (const mark of spec.filter(m => m.locator)) mark.refs = pathSources([mark]);
  const rush = spec.find(m => m.id === "rush");
  rush.refs.push(boardSources.indexOf(endpaper));
  rush.note += " Harald Toksvig’s 1919 map keys the Eagle office as 1 at Main and Buckeye. It gives no itinerary for the minister.";
  return {
    sources: boardSources,
    name: "The bleeding fist", note: question + " Read across each story. The broken window joins the accounts. Follow Kate’s fists upward to put the two blows back in order.",
    geography: { chart: "diagram", archetype: "board", cartouche: [242, 117], subtitle: "Two accounts of one visit", spec },
    limits: "The broken pane stands for a single visit told twice. Its pattern is decorative. The blue dashes compare gestures in their likely order. Neither man sees both scenes.",
  };
}
generate("", entrance);

function night() {
  // Each column folds back over its own sequence. The order between
  // unrelated stories is always editorial, even in the story projection.
  const events = [], tracks = [], eras = [];
  function strand(id, label, tint, dates) {
    tracks.push({ id, label, kind: "thread", tint });
    eras.push({ id, label, tint, dates, segment: "page", t0: events.length + .5 });
  }
  const actors = new Map();
  function actor(label) {
    const id = label.toLowerCase().replaceAll(" ", "-");
    actors.set(id, { id, label, kind: "character" });
    return id;
  }
  function scene(id, name, t, date, where, note, narrativeRole = "main", cast, kind = "milestone") {
    const order = events.length + 1;
    const meeting = id === "arrival" || id === "replay";
    const track = tracks.at(-1).id;
    events.push({ id, name, t, date, order, readingOrder: order, track, segment: "night", orderSegment: "page",
      kind: meeting ? "convergence" : kind, major: meeting || ["walk", "lesson", "prayer", "four", "flight",
        "procession", "first-flight", "note", "stone", "room", "train", "stand"].includes(id),
      actors: cast.map(actor), narrativeRole, books: [title], ...cite(where, note) });
    eras.at(-1).t1 = order + .5;
  }
  const g = "George Willard", e = "Elizabeth Willard", reefy = "Doctor Reefy", h = "Helen White";
  const jesse = "Jesse Bentley", david = "David Hardy", louise = "Louise Bentley";
  strand("beginnings", "Stories for a writer", "#947041", "1–6");
  scene("carpenter", "A higher bed", 3, "An old soldier", [1, "418–424"],
    "A writer wants the carpenter to raise a bed. Prompted to talk of the war, the old soldier weeps for his brother. The instructions lapse and the writer will need a chair to climb in.", "prologue", ["The writer", "The carpenter"]);
  scene("procession", "A procession", 7, "An hour awake", "450–468",
    "The writer is still conscious as figures drawn from the people he has known pass before him. One makes him whimper. After an hour he gets up to make a description.", "vision", ["The writer"]);
  scene("manuscript", "Unpublished", 11, undefined, ["470–475", "490–509"],
    "A narrator claims to have seen the unpublished book that grew from this work. It warns of the danger of making a truth exclusively one’s own, then returns to the carpenter as an example of a lovable grotesque.", "main", ["The writer", "The carpenter"]);
  scene("wing", "Wing waits", 7, undefined, [2, 3],
    "A voice from the highway reaches Wing across the field. He looks out for a different visitor, the young reporter who sometimes comes to talk. The visit that follows on the page is a memory.", "main", ["Wing Biddlebaum", g]);
  scene("dream", "Wing teaches", 4, "Another afternoon", ["600–608", "622–640"],
    "Wing urged George to let himself dream. His hands came to rest on George’s shoulders, then disappeared into his pockets. The talk ended so abruptly that George was left frightened on the slope.", "flashback", ["Wing Biddlebaum", g]);
  scene("myers", "Driven out", 1, "Pennsylvania", "695–715",
    "A crowd threatened the schoolmaster Adolph Myers and chased him out in the rain. The account discloses the name he left behind and how he found Biddlebaum on a freight-station box.", "flashback", ["Wing Biddlebaum"]);
  scene("crumbs", "Crumbs", 10, "After the train", "717–737",
    "The light fails on the highway. After the berry train passes, Wing’s fingers move rapidly again, this time picking up crumbs in the lamplight. The anticipated listener has never arrived.", "main", ["Wing Biddlebaum"]);
  scene("widower", "The stuck window", 12, "After a death", 4,
    "We meet Reefy as a widower before we see his courtship. The window that he once tried and failed to open helps the narrator picture an office the town has all but forgotten.", "main", [reefy]);
  scene("scraps", "Scraps of paper", 3, "A summer courtship", "796–810",
    "At forty-five the doctor already carries unfinished thoughts that gather into imposing truths and dissolve again. A frightened young woman comes for help. The account turns back to how she came to need it.", "flashback", [reefy]);
  scene("winter-reading", "Reading aloud", 8, "Before spring", "850–859",
    "The last paragraph covers their autumn marriage and her spring death, then turns back into the intervening winter. For once we know who heard the thoughts before the papers hardened in Reefy’s pockets.", "flashback", [reefy]);
  scene("listen", "A closed door", 3, "A July evening", ["961–973", 7],
    "Elizabeth listens to her son talking to himself at the hotel. To her this private murmur sounds like something of herself struggling to survive in him.", "main", [e, g]);
  scene("tom", "Tom at the door", 6, "Farther down the hall", [8, "1017–1026"],
    "George’s father opens the door. His advice about getting on in the world reaches an unintended listener. Elizabeth hears the chance of a different future for George slipping away.", "main", ["Tom Willard", e, g]);
  scene("plan", "A year or two", 11, "That evening", ["1114–1123", "1131–1147"],
    "George’s own response to his father is to imagine leaving, perhaps in a year or two. He can describe wanting to look at people and think. Elizabeth can scarcely express her delight.", "main", [e, g]);
  scene("refusal", "Nobody hears", 4, "A child dies", "1361–1367",
    "The other doctors have found the child dead. Parcival refuses a summons from the street, but the man who called upstairs is already hurrying away. The reader knows how little of this refusal will get around.", "main", ["Doctor Parcival"]);
  scene("commission", "A book for George", 9, undefined, ["1369–1381", "1383–1396"],
    "Parcival thinks the town will hang him. In the absence of the crowd he fears, he asks George to remember the idea of universal crucifixion and perhaps write the book for him.", "main", ["Doctor Parcival", g]);
  scene("alley", "The back way", 2, "Before eight", "1404–1425",
    "George slips out of the Eagle. He jumps over a strip of light and stumbles over a sleeping man. These glimpses of others sharpen the question of who can see him.", "main", [g]);
  scene("louise", "By the fence", 6, "Five minutes", "1443–1455",
    "A potato patch separates George from Louise Trunnion. After five minutes he manages to call. She comes over to question his confidence that she even wants to go out.", "main", [g, "Louise Trunnion"]);
  scene("nobody", "Under the awning", 10, "Past ten", 10,
    "After talking to a clerk George turns toward the hotel, then stops to listen beside a fence. He asserts the privacy of his adventure aloud in the very street where he strains to catch a call.", "main", [g]);

  strand("bentley", "The Bentley family", "#46775d", "7–10");
  scene("sons", "Four brothers lost", 1, "Civil War", ["1558–1563", "1610–1616", "1663–1668"],
    "Four brothers enlist and die. Old Tom sends for the youngest, Jesse, and turns the farm over to him within two weeks of his return. Only now can we see why the modern barns of the opening belong to the youngest son.", "flashback", [jesse, "Tom Bentley"]);
  scene("son", "A son named David", 2, "Before Louise", ["1813–1829", "2014–2018"],
    "Jesse imagines his neighbors as biblical enemies and asks for a son to help secure their lands. Part II supplies the disappointment. Katherine bears a daughter, Louise.", "main", [jesse]);
  scene("move", "David moves", 7, undefined, 12,
    "Part II opens by moving David Hardy from town to his grandfather’s farm. One generation separates him from the son Jesse asked for. The narration now backs up to his childhood.", "main", [david, louise, jesse]);
  scene("lost", "David lost", 5.5, undefined, ["1900–1921", "1928–1945"],
    "On the way home from a visit David tried to return to his grandfather and lost his way. A farmer brought him home. His mother held him while men kept coming to the door with news of the search.", "flashback", [david, louise]);
  scene("consent", "Louise agrees", 6.5, undefined, ["1952–1969", "1999–2007"],
    "Jesse asks for the boy. Louise says the farm may suit a boy even though it poisoned her own childhood. Jesse sees a long-delayed answer to his prayer in the arrival of a grandson.", "flashback", [louise, jesse, david]);
  scene("first-flight", "The prayer", 8, undefined, ["2129–2140", "2159–2196"],
    "Jesse seizes David’s shoulders and calls to heaven. The boy runs downhill, hurts his head and wakes beside the gentle grandfather he knows. That grandfather and the man he feared in the woods still seem two people to him.", "main", [jesse, david]);
  scene("note", "A note for John", 3, "Louise before marriage", ["2219–2225", 14],
    "Surrender returns to the mother’s youth. Sent into town as a girl, Louise listens in the Hardy house and finally pushes a note under John’s door. We encounter the message after we have already seen their son at twelve.", "flashback", [louise, "John Hardy"]);
  scene("birth", "David is born", 4, "After the wedding", "2470–2495",
    "A pregnancy scare brings the pair to the county seat to marry. It proves unfounded. David arrives later, and Louise alternates between approaching her son tenderly and staying away from him.", "flashback", [louise, david, "John Hardy"], "birth");
  scene("missing", "No return", 12, "A later search", "2504–2511",
    "Terror gives away the result first. David leaves at fifteen and no one in town sees him again. His father spends money searching. The narrator turns from that later search to the year on the farm.", "main", [david, "John Hardy"]);
  scene("sling", "A squirrel sling", 9, "Late fall", "2540–2557",
    "David makes the weapon from a forked stick and rubber bands. A successful shot at a squirrel encourages him to carry it every time he enters the woods. The detail will matter as soon as he is frightened again.", "flashback", [david]);
  scene("return", "The wood", 9.7, undefined, ["2571–2579", "2608–2625"],
    "Out for a drive with Jesse, David recognizes the site of the earlier prayer. The lamb tied in his arms offers a possible companion in flight. He loosens the string as he follows his grandfather.", "main", [david, jesse]);
  scene("stone", "A stone flies", 10.4, undefined, "2633–2655",
    "Knife in hand, Jesse is pursuing the lamb. David turns in the water and sees the knife coming his way. A stone from the sling fells Jesse. Only the narrator can separate the two pursuits.", "main", [david, jesse]);
  scene("road", "West on foot", 11, undefined, "2657–2664",
    "David says he has killed the man of God. He resolves to stay away from farm and town alike, slows to a walk and follows Wine Creek west. This is the last glimpse of him.", "main", [david]);
  scene("rises", "Jesse rises", 11.6, undefined, 16,
    "Back beside the water the man David left for dead opens his eyes and eventually stands up. His later explanation gives a divine messenger credit for taking the boy. The account of the road has already shown how David left.", "main", [jesse]);

  strand("town", "What the town hears", "#85684c", "11–15");
  scene("kings", "Two Kings wait", 3, "Saturday", "2872–2892",
    "George spots Tom and Edward King waiting in Joe Welling’s hotel room. His own hand trembles too much to write. At half past seven he sees Joe coming along the platform with an armful of plants.", "main", [g, "Joe Welling"]);
  scene("plants", "An experiment", 7, "Through the door", "2894–2923",
    "George laughs in relief as Joe’s voice takes over the room. Behind the closed door Joe is asking what would happen if the county had to live on wild plants. The imagined fence belongs to his experiment.", "main", ["Joe Welling", g]);
  scene("milkweed", "Milkweed", 11, undefined, "2937–2952",
    "The scraping of chairs drives George back to his room. From the window he can see Tom King leaning over to listen as he matches Joe’s pace. Sarah is the audience Joe hopes to reach next.", "main", ["Joe Welling", g]);
  scene("ned", "A promise", 1, "Alice at sixteen", ["2973–2979", 18],
    "The account of Alice at twenty-seven turns back to her evenings with another Eagle employee. Ned Currie has promised constancy. When he cannot get newspaper work in Cleveland he goes on to Chicago.", "flashback", ["Alice Hindman", "Ned Currie"]);
  scene("call", "In the rain", 8, "Years later", ["3166–3186", 19],
    "By the night she runs into the rain, the need for an answer has outgrown the particular man Alice waited for. She calls to a passerby. Hard of hearing, he can only ask what she said.", "main", ["Alice Hindman"]);
  scene("bolt", "A door barred", 12, "Back upstairs", "3202–3213",
    "When the man is gone Alice crawls to the house. She bolts the door and moves the dressing table against it. In bed she tries to face the possibility of lifelong solitude.", "main", ["Alice Hindman"]);
  scene("wash", "Wash speaks", 6, undefined, "3334–3344",
    "George leans forward to see Wash Williams as darkness falls. His imagination gives the telegraph operator a younger face as he listens to the story of the marriage.", "main", ["Wash Williams", g]);
  scene("parlor", "The parlor", 2, undefined, "3400–3416",
    "Wash describes a long wait to see his estranged wife. He attributes her entrance to her mother’s intervention. George’s shudder belongs to the later conversation in which this scene is being told.", "flashback", ["Wash Williams"]);
  scene("fever", "Back in Main", 10, undefined, "3418–3426",
    "George feels ill as the pair come into the light. Wash says that he struck his mother-in-law with a chair and that she died of fever a month later. His violent wish and the cause of death differ even in his telling.", "main", ["Wash Williams", g]);
  scene("politics", "On the stairs", 3, "A June evening", [21, "3584–3594"],
    "Seth Richmond listens to arguments about money and political friendship in the hotel, then turns to watch the baker through a side window. The talk downstairs has left him thinking about loneliness.", "main", ["Seth Richmond"]);
  scene("favor", "Seth refuses", 7, "In George’s room", ["3639–3648", "3655–3676"],
    "George asks Seth to sound out Helen for him. Seth refuses, slams the door and crosses to the station yard, resolved to talk to Helen on his own account.", "main", ["Seth Richmond", g]);
  scene("hedge", "Through the hedge", 11, "After the walk", ["3732–3747", "3865–3894"],
    "Seth has told Helen his plans to leave. At the end of their evening she asks to go alone. Watching the light where his mother sews, he predicts the talkative George will win the love he cannot.", "main", ["Seth Richmond", h]);
  scene("tandy", "A new word", 4, "Outside the hotel", "3976–3988",
    "A visitor gives an invented name to the courage to be loved. Kneeling to a little girl, he turns that word into an appeal addressed directly to her.", "main", ["The stranger", "Tom Hard", "Tandy Hard"]);
  scene("cleveland", "The visitor goes", 11, "A day or two later", "3990–3993",
    "In a single sentence the stranger is already on a train back to Cleveland. The narration immediately turns back to the summer night, before that departure.", "main", ["The stranger"]);
  scene("rename", "Tandy Hard", 7, "That same evening", "3992–4008",
    "Tom Hard has forgotten the speech. His daughter has heard enough to reject the name he uses for her. Under a tree she insists on the name that began as the stranger’s word for a quality.", "flashback", ["Tandy Hard", "Tom Hard"]);

  strand("telling", "The two stories", "#9a3928", "16–17");
  const kate = "Kate Swift", hartman = "Curtis Hartman";
  scene("church", "To the tower", 4, "Past nine", "4196–4206",
    "Hartman sets out for church through deep January snow. George is at work in the Eagle office.", "main", [hartman, g]);
  scene("wait", "The cold vigil", 5, "Hours in the tower", "4215–4237",
    "The room next door stays dark. Hartman grips his desk and waits until his teeth chatter. The Teacher will put Kate outside in the snow during this wait.", "main", [hartman]);
  scene("prayer", "Kate at prayer", 9, "When the lamp burns", "4250–4260",
    "Hartman sees Kate’s fists strike the pillow. As she prays, her figure recalls the child in the leaded window.", "main", [hartman, kate]);
  scene("arrival", "Hartman runs in", 10, "At the Eagle", paired,
    "George is already pacing. Hartman proclaims Kate a messenger of God, then shows George his bleeding fist. The Teacher returns to this visit at lines 4540–4544.", "main", [hartman, g]);
  scene("walk", "Skates in a pocket", 3, "Thursday at eight", 25,
    "Turn the page and it is morning again. George passes Waterworks Pond and goes along Wine Creek to build a fire. His skates stay in his pocket.", "flashback", [g]);
  scene("book", "A book to borrow", 2, "Wednesday evening", "4318–4324",
    "By the fire George remembers the evening before. Kate talked for an hour, and he wonders if she loves him.", "flashback", [g, kate]);
  scene("three", "Three awake", 5, "Past ten", "4373–4395",
    "With the watchman in his chair by the stove, the narrator picks out George in the office, Hartman in the tower and Kate setting out. This scene falls within the vigil.", "main", [g, hartman, kate, "Hop Higgins"]);
  scene("hill", "Over Gospel Hill", 6, "During the walk", "4409–4418",
    "Kate turns east at Ned Winters’ barn. A street of frame houses takes her over the hill.", "main", [kate]);
  scene("lesson", "A writer’s task", 1, "One summer day", "4467–4484",
    "The walk gives way to a summer conversation at the fairground. Kate urges George to learn to read people’s thoughts behind their words.", "flashback", [kate, g]);
  scene("cheek", "A kiss on the cheek", 2, "Wednesday evening", "4486–4502",
    "We return to the visit George recalled that morning. Now the narration follows Kate’s wish to teach him and the sudden touch of her lips on his cheek.", "recap", [kate, g]);
  scene("stove", "By the stove", 7, "An hour in the office", 26,
    "Back in the storm, Kate spots the light of the office on the snow. She talks to George while Hartman is still waiting.", "main", [kate, g]);
  scene("flight", "Kate runs out", 8, "Before the minister", 27,
    "After the embrace she strikes his face and flees. Now we can account for the pacing that Hartman interrupted.", "main", [kate, g]);
  scene("replay", "The same fist", 10, "At the Eagle", [28, 24],
    "George hears the proclamation about the woman he has just held. The bleeding fist, the message and the listener bring us back to a single visit. Kate has left.", "recap", [hartman, g]);
  scene("hotel", "An unlit stove", 11, "Back at the hotel", "4547–4551",
    "George locks the printshop and passes Hop Higgins by the hotel stove. The fire in his own room has gone out.", "main", [g, "Hop Higgins"]);
  scene("four", "George’s doubt", 12, "Four in the morning", "4553–4565",
    "The minister’s words keep sounding in George’s ears. As he finally falls asleep he reaches out a hand and mutters about what he missed in Kate’s words.", "main", [g]);

  strand("testimony", "Difficult listeners", "#665488", "18–22");
  scene("square", "A room of his own", 2, "New York", ["4617–4624", "4687–4696"],
    "The long room facing Washington Square fills first with other artists and then with people Enoch can invent and overrule. He can talk as much as he likes in this second company.", "main", ["Enoch Robinson"]);
  scene("awning", "An invitation", 8, "One wet night", 30,
    "In Winesburg Enoch invites George up to his room in the Heffner Block after ten minutes under a wagon shop awning. His request for belief precedes the story of how he lost the other room.", "main", ["Enoch Robinson", g]);
  scene("room", "At the window", 11, "Before George leaves", "4871–4901",
    "George insists on the ending when his host wants to stop. Enoch says his whole imagined company followed one woman out the New York door. Here in Winesburg George himself goes out, leaving another room empty of listeners.", "main", ["Enoch Robinson", g]);
  scene("voice", "An outside voice", 3, "By a lamp", ["5046–5055", "5078–5095"],
    "George is startled by his own thoughts. They seem to come from a voice beyond him. The alley and the vacant lot intensify his sense that he has been remade.", "main", [g]);
  scene("handby", "In the bushes", 7, "On the hillside", "5175–5206",
    "The narrative anticipates George’s anger back in his room and returns to the humiliation that provoked it. Ed Handby flings George aside, repels each new charge and leads Belle Carpenter away.", "main", [g, "Belle Carpenter", "Ed Handby"]);
  scene("echo", "Listening again", 10, "On the way down", 32,
    "The pair are audible in the bushes. George stops in the dark and hopes to hear the earlier voice of encouragement. Passing the same streets again, he can no longer bear to look at them.", "main", [g]);
  scene("shed", "Through glass", 2, "Cowley’s shed", [33, 35],
    "From the shed Elmer sees George at the back of the printshop and thinks he can hear a salesman’s pitch. Elmer’s father is listening. George’s apparent attention is a different kind of evidence.", "main", ["Elmer Cowley", g]);
  scene("town", "The town in one boy", 5, "Looking back", 36,
    "The men hardly know each other. Yet George has come to stand for the judgment of Winesburg in Elmer’s eyes. The thought of striking one boy as a way of striking the whole town comes before the actual blows.", "main", ["Elmer Cowley", g]);
  scene("brooms", "An aborted talk", 7, undefined, ["5467–5483", "5489–5499"],
    "Elmer calls at the Eagle. George goes out expecting news or perhaps a new friend. In front of Hern’s Grocery Elmer finds he can only send his companion back.", "main", ["Elmer Cowley", g]);
  scene("freight", "The midnight local", 12, "At the depot", ["5537–5549", "5552–5571"],
    "Elmer has George summoned again. He hands back the stolen money for his father, beats George and jumps aboard the freight. From a flat car he tries to see the man he left on the platform.", "main", ["Elmer Cowley", g]);
  scene("hal", "Hal asks", 3, "Late October", ["5643–5652", "5663–5674"],
    "While the two hired men husk corn, Hal asks Ray Pearson whether a man has to marry. His confession about Nell Gunther follows the question. The answer will occupy Ray long after they leave the field.", "main", ["Hal Winters", "Ray Pearson"]);
  scene("run", "Ray runs", 7, "Toward dusk", "5733–5759",
    "Ray runs across the field to warn Hal. His old dreams of going west compete with the remembered touch of his children. The words he shouts go out across empty space.", "main", ["Ray Pearson"]);
  scene("answer", "Already decided", 11, "At the fence", [37, 38],
    "Hal declares that he wants to marry before Ray can advise him. Only after Hal has gone does Ray say that any answer would have been a lie. This final sentence reaches the reader alone.", "main", ["Ray Pearson", "Hal Winters"]);
  scene("whiskey", "A bottle", 4, "Spring night", "6003–6026",
    "On his walk Tom Foster turns Helen into a flame and a wind in his mind. He buys whiskey and takes it to a bank beside an orchard, a mile north of town. The imagined sea precedes the first drink.", "main", ["Tom Foster"]);
  scene("coach", "The coach", 1, undefined, ["6028–6034", 39],
    "Lying beside the road Tom recalls riding with his grandmother. The stillness of the seat and the force of the engine return together in a memory of the trip that brought him here.", "flashback", ["Tom Foster"]);
  scene("shore", "An impossible shore", 8, "Eleven o’clock", "6047–6060",
    "George brings Tom to the printshop. Tom claims a meeting with Helen by the sea. George has seen her with her father in town that evening and reacts angrily to what he takes for a statement of fact.", "main", ["Tom Foster", g]);
  scene("comparison", "A comparison", 12, "After the walk", ["6062–6077", "6084–6101"],
    "After a walk to a log and back, Tom tries again. A comparison replaces the literal claim. The experience he sought was a hurt he could inflict on himself without harming anyone else.", "main", ["Tom Foster", g]);

  strand("leaving", "Leaving Winesburg", "#316e7b", "23–25");
  scene("visits", "Reefy’s office", 5, undefined, ["6109–6124", "6141–6160"],
    "When George is still a boy Elizabeth sometimes consults Reefy. The ostensible subject is health. The two spend longer on what their lives have meant. The doctor later speaks more freely of those afternoons to his young wife.", "main", [e, reefy]);
  scene("gift", "Her father’s offer", 1, undefined, "6253–6276",
    "Before her marriage Elizabeth’s father tells her of eight hundred dollars in a tin box. He urges her to leave and asks at least that Tom be kept ignorant of the money. We will learn its hiding place only at the end.", "flashback", [e]);
  scene("box", "A loud bang", 6, undefined, "6332–6359",
    "Reefy embraces Elizabeth while she is still trying to tell him about a wild ride. A clerk dumping an empty box in the hall interrupts them. She leaves at once. He will next see her after her death.", "main", [e, reefy]);
  scene("news", "In the hallway", 9, "March", "6379–6394",
    "The doctor stops George in the hallway. On his walk the boy resents the disruption of his plans with Helen. The narrator has given the month of Elizabeth’s death but has yet to supply the precise hour.", "main", [g, e]);
  scene("friday", "Friday at three", 8, "Six days without speech", ["6396–6406", "6371–6376"],
    "After the boy’s walk the account returns to the mother’s last days. For three days of her paralysis she struggles to speak about her son’s future. The precise time of death can be given even though the words never come.", "flashback", [e], "death");
  scene("grief", "A changed answer", 11, "After dark", ["6412–6427", "6448–6460"],
    "Beside the body George decides to try a newspaper in a city. He leaves the room denying the woman is his mother. Taking Aunt Elizabeth Swift’s hand in the hall he is able to say she is dead.", "main", [g, e]);
  scene("money", "Behind the plaster", 2, "A week after marriage", 40,
    "At the very end we go back to the moment Elizabeth hid the money at the foot of her bed. The wall was mended. What would have financed George’s start in the city is still there.", "flashback", [e]);
  scene("crowd", "The fair in town", 6, "Late fall", "6480–6511",
    "Wagons are leaving on the pike but Main Street is still full. George takes refuge on the stairs to Reefy’s office. The reporter who expects to leave for a city feels alone and is watching for Helen.", "main", [g]);
  scene("escort", "The visitor", 4, "Earlier at the fair", "6559–6568",
    "Helen liked being seen beside her well-dressed escort in the grandstand. The instructor read her attention in terms of marriage and money. By nightfall she wants him to go.", "flashback", [h]);
  scene("summer", "The summer walk", 1, "Young corn", ["6570–6585", "6602–6610"],
    "George and Helen are both remembering an awkward summer walk. The account returns to the field and his boasts, then to the stairs on Main Street where the memory now embarrasses him.", "flashback", [g, h]);
  scene("tree", "By the barn", 8, "In the side street", ["6641–6647", "6650–6679"],
    "George means to walk right into the White house. Helen has already slipped down its back steps. Their separate attempts to find one another end under a tree before he can make his grand entrance.", "main", [g, h]);
  scene("stand", "The empty stand", 10, "Above the pond", ["6689–6700", "6720–6737", "6747–6755"],
    "They climb past the pond and sit in the grandstand. The same place where Helen welcomed an audience earlier now offers privacy. Across the ground a handful of men still tend the horses by firelight.", "main", [g, h]);
  scene("descent", "Down the hill", 12, "The way back", "6757–6782",
    "An embrace at the crest breaks into horseplay and a tumble. At the bottom Helen takes George’s arm. The quiet that follows the laughter is the last shared moment of the story.", "main", [g, h]);
  scene("dawn", "Four in April", 3, "Awake since two", [43, 29],
    "At four George gets up after two hours awake. With his trunk ready he carries a brown bag past the boy asleep on a cot by the hotel door. The first light is just showing when he reaches Main Street.", "main", [g]);
  scene("pike", "The turn", 5, "Two miles out", "6815–6825",
    "On the pike George has known in every season he walks as far as a little stream and turns home. Clerks are already sweeping Main Street when he returns. His first journey of the morning makes a circuit.", "main", [g]);
  scene("farewell", "Good luck", 7.5, undefined, 46,
    "Tom carries George’s bag down from the hotel. On the platform the crowd soon turns to its own concerns, but Gertrude Wilmot, who has scarcely noticed him before, stops to wish him luck.", "main", [g, "Tom Willard", "Gertrude Wilmot"]);
  scene("train", "Helen runs", 10, "7.45 westbound", [47, 45],
    "George finds a seat. Helen races down Main Street hoping for one more word but he misses her. To the conductor, who punches the ticket without comment, this is a familiar kind of adventure.", "main", [h, g, "Tom Little"]);
  scene("window", "Town gone", 12, undefined, "6862–6893",
    "After counting his money George finds the train still in town. He remembers Turk’s boards, a hotel guest, the lamplighter and Helen stamping a letter. By the next look out the window, Winesburg has disappeared.", "epilogue", [g]);
  // The cross-story scale keeps unrelated stories in book order. Each
  // reordering is confined to one tale or one connected sequence.
  for (const event of events) {
    const unit = index.findIndex(u => Number(event.locator.match(/ll\. (\d+)/)[1]) <= u.lines[1]) + 1;
    const group = { beginnings: [1, 6], town: [11, 5], testimony: [18, 5], leaving: [23, 3] }[event.track];
    if (group) event.t = round(.5 + (unit - group[0]) * 11.5 / group[1] + event.t * 11.5 / (12 * group[1]));
  }
  function join(from, to, label, where, note, kind = "convergence") {
    return { from, to, label, kind, books: [title], ...cite(where, note) };
  }
  const links = [
    join("arrival", "replay", "One visit", paired, "The second story comes back to the same entrance through George’s bewilderment."),
    join("book", "cheek", "One book", ["4318–4324", "4486–4502"], "The book under George’s arm brings us back to his Wednesday visit to Kate."),
    join("wait", "three", "During the vigil", ["4215–4237", "4378–4388"], "Kate leaves home while Hartman is in the tower. The waiting lasts for hours."),
    join("widower", "winter-reading", "The winter before", [4, "850–859"],
      "Paper Pills gives the fact of the wife’s death at the start, then ends inside the winter when she could still hear the thoughts in the doctor’s pockets.", "retrograde"),
    join("move", "consent", "Who agreed?", [12, "1952–1969"],
      "David’s move is given first. The account returns through the incident of the lost boy to the meeting at which his mother agreed to let him go.", "retrograde"),
    join("first-flight", "return", "A remembered place", ["2129–2139", "2179–2196", "2608–2614"],
      "The later drive returns to the site of the first appeal. David’s fear begins as soon as he recognizes the place, before the wood is stacked or the knife appears.", "causal"),
    join("cleveland", "rename", "Back under the trees", "3990–4008",
      "The departure follows the stranger’s appeal on the page. The child’s demand for his word as her name belongs to the evening of his speech.", "retrograde"),
    join("shed", "town", "Judge by appearance", [33, 36],
      "Elmer’s fear that George can hear the sale becomes the larger conviction that George embodies the town’s judgment. They have yet to make each other’s acquaintance.", "causal"),
    join("news", "friday", "Return to the hour", ["6379–6389", "6396–6406"],
      "After following George out past the school, the story turns back to the time and circumstances of Elizabeth’s death.", "retrograde"),
    join("gift", "money", "One tin box", ["6264–6276", 40],
      "The father’s instruction to conceal the money from Tom finds its answer in the account of Elizabeth breaking the wall shortly after her marriage.", "causal"),
  ];

  function path(name, ids, note) {
    const stops = ids.map(id => {
      const event = events.find(e => e.id === id);
      assert.ok(event, id);
      return event;
    });
    return { name, note, major: true, refs: pathSources(stops), stops: stops.map(e => e.name) };
  }
  const selected = track => events.filter(e => e.track === track).map(e => e.id);
  const routes = [
    path("The two stories", selected("telling"),
      "Follow the order of telling from Hartman’s walk to George’s last words in bed. Look for the vigil and the borrowed book before matching the two accounts of the bloody hand."),
    path("An audience for the page", ["carpenter", "procession", "manuscript", "dream", "scraps", "winter-reading", "commission", "lesson", "four", "window"],
      "Whose experience will make a book? The carpenter distracts one writer, Reefy reads scraps to his wife, Parcival tries to recruit the reporter and Kate questions George’s understanding. At the end it is small scenes that hold George’s attention."),
    path("The Bentley inheritance", ["sons", "son", "note", "birth", "lost", "consent", "move", "first-flight", "sling", "return", "stone", "road", "rises", "missing"],
      "Read the family history forward. Restore Louise’s youth before her son’s childhood, set the consent before the move, and keep the later search until after the last two views of the creek."),
    path("From a window or a door", ["listen", "tom", "kings", "plants", "milkweed", "politics", "favor", "shed", "town", "brooms", "freight"],
      "Elizabeth hears a private murmur, George waits outside Joe’s door and Seth stops above the hotel office. Compare their access to what Elmer imagines the reporter can hear from across the alley."),
    path("The end of a conversation", ["refusal", "commission", "call", "bolt", "wash", "parlor", "fever", "rename", "room", "hal", "run", "answer", "shore", "comparison"],
      "A messenger misses a refusal and a caller gets a question in reply. Follow George as a listener, then step away from him to hear what Ray says too late for Hal. Tom Foster gets another chance to explain."),
    path("The vigil in scene order", ["lesson", "book", "cheek", "walk", "church", "wait", "three", "hill", "stove", "flight", "prayer", "arrival", "replay", "hotel", "four"],
      "Start with the summer lesson, then the Wednesday visit. The two sides of that visit, the two views of the vigil and the two accounts of the entrance share heights. Kate has gone before the minister comes."),
    path("What the hotel keeps", ["listen", "plan", "visits", "gift", "box", "news", "friday", "grief", "money", "dawn", "farewell"],
      "In reading order, trace Elizabeth’s private hopes for her son. Her father’s offer emerges in her story, the whereabouts of his gift only after George resolves to leave. Watch who carries the bag from the hotel."),
    path("Helen’s two seats", ["favor", "hedge", "shore", "crowd", "escort", "summer", "tree", "stand", "descent", "train", "window"],
      "First George would have Seth speak for him. Later Tom’s story rouses his jealousy. Compare a daytime grandstand under the eyes of schoolmates with the empty benches at night, then look for Helen once George has a seat of his own."),
    path("Ways out", ["road", "missing", "ned", "cleveland", "freight", "grief", "pike", "farewell", "train", "window"],
      "Compare the boy who vanishes on foot, the newspaperman who moves on to Chicago, a visitor going home, Elmer’s leap to the freight and George’s ticket. A line serving several cities supplies no destination for George."),
  ];
  const ticks = (segment, pairs) => pairs.map(([t, label]) => ({ t, label, segment, major: true }));
  return {
    sources: storySources,
    name: "The hour by the stove",
    note: "Read across all twenty-five units. Read up for the sequence within a tale. Each of the six columns starts afresh. Keep unrelated tales in print order. The Bentley parts share a sequence, as do the two winter stories. Select The two stories to follow Hartman through the same door twice in the telling.",
    limits: "The heights compare earlier and later scenes within a story. The line resets at each colored border. Equal heights across separate tales give no common date. The April four in Departure is distinct from George’s four in the morning in The Teacher.",
    geography: {
      chart: "timeline", archetype: "warp", calendar: "From the carpenter’s visit to the westbound train", cartouche: [310, 43],
      chronology: {
        basis: "Follow each column up to restore local scene order. Keep separate tales in book order. The four parts of Godliness and the winter pair each have a shared sequence. In the latter, three joins mark a vigil, a book and an entrance.",
        uncertainty: "Heights express sequence, with room for earlier lives and later recollections. They do not date one independent tale against another. In the winter pair Hartman waits for hours. Kate goes out during that interval. Neither telling fixes an hour for the arrival.",
        refs: pathSources(events),
      },
      tracks, eras, events, links,
      dynamic: {
        actors: [...actors.values()],
        presets: [
          { id: "winter", label: "The two stories", projection: "curve-2d", trackIds: ["telling"], fitAxes: true,
            note: "Match the vigil, the borrowed book and Hartman’s entrance. The second telling supplies the missing hour." },
          { id: "family", label: "Three generations", projection: "curve-2d", trackIds: ["bentley"], fitAxes: true,
            note: "Restore the girlhood of David’s mother before the two appeals in the woods." },
          { id: "departure", label: "The last three stories", projection: "curve-2d", trackIds: ["leaving"], fitAxes: true,
            note: "Follow the hidden money, the two meetings at the grandstand and the missed farewell." },
        ],
      },
      annotations: [
        { at: [181, 126], width: 265, title: "How to follow a recollection",
          text: "Read right for the next passage. Read up for later action. Within each colored column, a dashed fall signals an earlier scene." },
        { at: [478, 126], width: 229, title: "One generation back · 2390–2413",
          text: "Four parts share a clock. We meet David at twelve before we hear his mother as a girl. Follow the drop to her note." },
        { at: [743, 126], width: 285, title: "One doorway · 4262–4286 and 4540–4544",
          text: "The two winter stories also share a clock. Hartman finds George pacing. On the second approach we know who has just run out." },
        { at: [1064, 126], width: 270, title: "The hidden gift · 6264–6276 and 6463–6472",
          text: "The money that might have taken Elizabeth away stays in a wall. Her son leaves without learning of the gift meant for him." },
      ],
      axis: { label: "Order of telling", ticks: ticks("page", [
        [2, "The writer"], [8, "Reefy"], [13, "George"], [21, "Godliness"], [27, "Terror"],
        [34, "Joe"], [39, "Wash"], [43, "Seth"], [50, first], [57, second],
        [64, "Enoch"], [71, "Elmer"], [76, "Tom"], [82, "Death"], [90, "Sophistication"], [96, "Departure"],
      ]) },
      warp: {
        mode: "narrative", readingScale: { unit: "passage", segments: [{ id: "page", t0: 0, t1: events.length + 1 }] },
        storyScale: { unit: "place within a tale", segments: [{ id: "night", t0: 0, t1: 14 }] }, storyLabel: "Scene sequence",
        storyTicks: ticks("night", [[1, "Earlier"], [6, "Middle"], [12, "Later"]]),
      },
    },
    routes,
  };
}
generate("-timeline", night);

// The office is enlarged so the street light and the single occupant
// can be seen together. All figures in this vignette use scale 4.
function printshop([x, y]) {
  const ash = "#374654", brass = "#cc9032", wood = "#90563e";
  const left = x - 199, top = y - 150;
  return group(
    shape([[left + 15, y - 34], [left + 91, y - 34], [left + 93, y + 90], [left - 136, y + 90]], "glass", "#f5d67b"),
    wall(left, top, 258, 150, { stuff: "brick", tint: "#b56d45" }),
    shape(box(left - 8, top - 8, 274, 12), "roof", ash),
    shape(box(left - 12, top - 12, 282, 6), "interior", "#f4eee0"),
    shape(box(left + 9, top + 11, 240, 33), "interior", "#ecd7ae"),
    shape(box(left + 14, top + 54, 159, 84), "cutaway", "#f7cb77"),
    shape(box(left + 23, top + 60, 141, 72), "interior", "#f5dea7"),
    // The stove and its flue, the lamp at the window and George pacing.
    shape(box(left + 142, y - 88, 7, 43), "metal", ash),
    shape(box(left + 131, y - 58, 29, 40), "metal", ash),
    shape(box(left + 136, y - 45, 19, 17), "glass", brass),
    line([[left + 127, y - 58], [left + 164, y - 58]], 2.8),
    person(left + 90, y - 18, { pose: "walk", scale: 4, tint: ash, flip: true }),
    shape(box(left + 33, y - 32, 25, 14), "interior", wood),
    shape(ring(left + 45, y - 38, 9, 6), "metal", brass),
    shape([[left + 41, y - 43], [left + 39, y - 54], [left + 42, y - 65], [left + 48, y - 65],
      [left + 51, y - 54], [left + 49, y - 43]], "glass", "#fff8dc"),
    line([[left + 45, y - 44], [left + 44, y - 55]], 2),
    line([[left + 65, top + 54], [left + 65, y - 12]], 2),
    line([[left + 119, top + 54], [left + 119, y - 12]], 2),
    door(x - 14, y - 90, 48, 90, { style: "flat", open: true }),
    shape([[x - 14, y - 90], [x + 2, y - 81], [x + 2, y - 9], [x - 14, y]], "interior", wood),
    line([[x - 14, y - 76], [x + 34, y - 76]], 2.4),
    shape(box(left - 9, y, 278, 7), "foundation", ash),
  );
}

function storm() {
  const anchors = {
    swift: [590, 252], church: [845, 252], scales: [289, 373], pike: [53, 393], bend: [53, 560], barn: [116, 560],
    hill: [368, 514], road: [522, 608], pond: [410, 745], grove: [124, 821],
    main: [657, 689], eagle: [943, 620], hotel: [1213, 786],
    street: [943, 689], turn: [1072, 325], corner: [1072, 689],
  };
  const { swift, church: tower, scales, pike, bend, barn, hill, road, pond, grove, main, eagle, hotel, street, turn, corner } = anchors;
  const streetTint = "#e7e0c9", iron = "#3b4b57", rust = "#ad462b";
  const roofs = { snow: true, lit: false, roofTint: iron };
  const part = (at, floor, ...drawing) => group(line([[at[0] - floor, at[1]], [at[0] + floor, at[1]]], 1.6), ...drawing);
  const pathToOffice = [tower, [845, 325], turn, corner, street, eagle];
  const track = [
    ["Kate’s house", swift, [465, 373]], ["Hay scales", scales, [164, 373]], ["Trunion Pike", pike, bend],
    ["Ned Winters’ barn", barn, [220, 542]], ["Gospel Hill", hill, [451, 534]], ["Sucker Road", road],
  ];
  const out = track.flatMap(([, ...points]) => points);
  const valley = smooth([road, [564, 662], [534, 719], pond], 20);
  const brook = smooth([[49, 904], [146, 898], [247, 876], [337, 822], [444, 842], [530, 886], [685, 910]], 21);
  const home = [eagle, street, corner, [1072, 824], [1213, 824], hotel];
  const groveWalk = [pond, [343, 757], [240, 824], grove];
  const walk = (points, w) => shape(ribbon(points.flatMap((a, i) => {
    // Keep both sides of the snowy street the same width round a corner.
    const near = p => a.map((n, j) => n + (p[j] - n) * 0.12);
    return i && i < points.length - 1 ? [near(points[i-1]), a, near(points[i+1])] : [a];
  }), w), "interior", streetTint);
  const drift = (x, y, w, height) => shape(smooth([
    [x - w/2, y], [x - w/5, y - height], [x + w/5, y - height * 0.6], [x + w/2, y],
    [x, y + height * 0.2]], 14, true), "interior", "#e2e9e9");
  const feedBarn = (x, y, scale) => house(x, y, { ...roofs, scale, w: 37, chimney: false, tint: "#b8735a", stuff: "timber" });
  const [cx, cy] = tower;
  const winter = group(
    drift(343, 491, 279, 27), drift(937, 260, 311, 16), drift(560, 262, 211, 21),
    drift(1197, 789, 283, 18), drift(278, 353, 168, 10), drift(142, 548, 168, 13),
    drift(475, 694, 112, 10), drift(858, 625, 202, 16),
    walk(groveWalk, 6), walk(pathToOffice, 12), walk(out, 11), walk(home.slice(2), 11), walk(valley, 7), walk([main, street], 12),
    part(swift, 80, house(...swift, { ...roofs, w: 42, floors: 2, scale: 3, lit: false, tint: "#d9c4ab" })),
    part(tower, 43, church(cx + 70, cy, { scale: 1.9, w: 98, roofTint: iron })),
    // A dotted line joins the window of the tower to the room next door.
    times(16, i => shape(ring(658 + i * 10, 158 + i * 0.1, 2.6, 2.6, 6), "metal", rust)),
    feedBarn(scales[0], scales[1] - 20, 2), feedBarn(barn[0], barn[1] - 17, 2.3),
    shape(box(scales[0] - 41, scales[1] - 8, 82, 16), "metal", "#99845f", "diagonal"),
    line([[scales[0] - 41, scales[1]], [scales[0] + 41, scales[1]]], 1.1),
    [[217, 511], [284, 487], [358, 472], [439, 489]].map(([x, y], i) =>
      house(x, y, { ...roofs, scale: 1.75, w: 30, tint: i % 2 ? "#b98d65" : "#d8c2a7" })),
    house(476, 691, { ...roofs, scale: 1.75, w: 41, chimney: false, tint: "#b17b57" }),
    // Morning. The grove, the log and the fire follow The Teacher, 4311–4316.
    [[82, 817], [126, 768], [201, 781], [238, 815]].map(([x, y], i) =>
      tree(x, y, { kind: "bare", seed: i + 27, scale: 2.7 })),
    shape(box(99, 808, 60, 13), "roof", "#794830"),
    fire(171, 815, { scale: 4.7 }),
    // Evening. Kate is still outside and Hartman has yet to leave church.
    printshop(eagle),
    times(6, i => shape(ring(618 + 11*i, 668 - i*2 + 3*(i%2), 3.5, 1.3, 8), "metal", iron)),
    person(694, 656, { scale: 4, dress: "cloak", pose: "walk", hat: "bun", tint: rust }),
    house(...hotel, { ...roofs, w: 79, floors: 3, roofs: "hip", pitch: 16, scale: 2.4, tint: "#c39c7a" }),
  );
  const settlement = (at, dx, dy) => ({ at, offset: [dx, dy], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Kate’s house": settlement(swift, -76, -14), "Church": settlement(tower, 193, -15),
      "Hay scales": settlement(scales, 0, 45), "Trunion Pike": settlement(pike, 31, 8),
      "Ned Winters’ barn": settlement(barn, 0, 42), "Gospel Hill": settlement(hill, 0, 47),
      "Sucker Road": settlement(road, -58, -4), "Waterworks Pond": settlement(pond, 50, 74),
      "Beech grove": settlement(grove, 0, 42), "Main Street": settlement(main, 55, 48),
      "Eagle office": settlement(eagle, -36, -118), "New Willard House": settlement(hotel, 0, 85),
    },
    titles: {
      "Kate sees a light": [879, 417, 0, 23, "warning"],
      "Tower to window": [715, 118, 0, 16, "plain"],
      "After ten at night": [558, 382, 0, 19, "warning"],
      "At eight that morning": [309, 650, 0, 20, "warning"],
      "Chicken farm": [453, 722, 0, 16, "plain"],
      "Wine Creek": [373, 889, 9, 17, "river"],
      "Kate leaves first": [862, 800, 0, 25, "warning"],
      "Hartman finds George alone": [862, 837, 0, 18, "chamber"],
      "At four": [1263, 560, 0, 21, "warning"],
      "George still wonders": [1263, 590, 0, 17, "chamber"],
    },
  };
  const time = (label, id) => ({ label, hash: "#winesburg-timeline?event=" + id });
  const board = (label, id) => ({ label, hash: "#winesburg?item=" + id });
  function route(name, note, tint, rows) {
    const visits = rows.map(([id, place, label, where, note, ...links]) =>
      ({ id, place, label, ...cite(where, note), ...(links.length && { links }) }));
    return { name, note, major: true, tint, refs: pathSources(visits), stops: visits.map(v => v.place), visits };
  }
  const routes = [
    route("Curtis Hartman", "The Strength of God · While Kate is out Hartman waits in the tower. Her prayer sends him running to George.", "#b1392c", [
      ["hartman/tower", "Church", "The tower window", ["4215–4222", "4250–4260"],
        "The room next door stays dark for hours. When the lamp comes on, Hartman sees Kate weep and pray.", board("What he sees", "prayer")],
      ["hartman/door", "Eagle office", "The bleeding fist", paired,
        "Hartman runs in and declares that Kate carries a message from God. The Teacher returns to this entrance after Kate has left.", board("One visit", "one-visit"), time("The second telling", "replay")],
    ]),
    route("George Willard in the morning", "The Teacher · Before the heavy snow George walks past the pond. He thinks about an earlier visit to Kate.", "#146884", [
      ["george/pond", "Waterworks Pond", "Skates in his pocket", 25,
        "George walks up after the morning train passes. He goes on without skating.", time("Back to morning", "walk")],
      ["george/fire", "Beech grove", "A fire by a log", "4311–4324",
        "He follows Wine Creek and stops to build a fire. He thinks Kate may be in love with him.", time("What he remembers", "book")],
    ]),
    route("Kate Swift", "The Teacher · Follow the walk after ten. The story pauses to recall Kate’s lessons, then finds her on Main Street.", "#ab6424", [
      ["kate/home", "Kate’s house", "Into the snow", ["4378–4395", "4079–4083"],
        "Kate takes a cloak and goes out. George is at the printshop. Hartman waits in the church beside Kate’s house.", time("Three awake", "three")],
      ["kate/scales", "Hay scales", "The feed barn", "4409–4414",
        "At the end of her street Kate crosses the hay scales in front of a feed barn."],
      ["kate/pike", "Trunion Pike", "Out on the pike", "4411–4414", "The scales bring her onto Trunion Pike."],
      ["kate/barn", "Ned Winters’ barn", "The turn east", "4413–4415", "She follows the pike as far as Ned Winters’ barn and turns east."],
      ["kate/hill", "Gospel Hill", "Frame houses", "4414–4417", "Low frame houses line the street leading over the hill.", time("On the hill", "hill")],
      ["kate/road", "Sucker Road", "Toward the pond", "4414–4418",
        "The street leads into Sucker Road. The road goes past the chicken farm to the pond. How far Kate follows it stays open."],
      ["kate/main", "Main Street", "Light on the snow", 26,
        "After memories of teaching and of George, the story finds Kate on Main Street. She sees lamplight on the snow."],
      ["kate/office", "Eagle office", "Beside the stove", [26, 27],
        "Kate comes in from the cold and talks with George for an hour. When she runs out, he is alone.", board("Kate’s fists", "fists")],
    ]),
    route("George Willard at night", "The Teacher · After Hartman’s visit George locks the office and goes home. The text gives no street names on his way back.", "#376641", [
      ["george/lamp", "Eagle office", "The lamp goes out", [28, 29],
        "The minister’s announcement leaves George bewildered. He puts out the lamp by the window and locks the door.", board("What George hears", "george")],
      ["george/room", "New Willard House", "The last to sleep", ["4331–4334", "4547–4565"],
        "Upstairs in the hotel, George lies awake hearing the minister’s words. At four he is still trying to understand Kate.", time("At four", "four")],
    ]),
    route("Elizabeth in the corridors", "Mother · Elizabeth fears George will open the door. Farther away, she hears enough to want to confront Tom.", "#965042", [
      ["mother/room", "Elizabeth’s room", "An absence", "961–982",
        "Ill for days, Elizabeth has missed her son’s visits. From the obscure room she has chosen in her own hotel she sets out to find him."],
      ["mother/listens", "George’s room", "Outside the door", 7,
        "She kneels in the hall. Hearing him speak to himself reassures her that he still has some private life of his own.", time("Inside the July evening", "listen")],
      ["mother/corner", "Hall corner", "A second voice", ["995–1010", "1017–1026"],
        "She has nearly reached another hallway when Tom appears at the door. He wants George to wake up and get ahead. She hears a threat in the advice."],
      ["mother/lamp", "Elizabeth’s room", "The lamp goes out", ["1096–1123", "1131–1147"],
        "Her furious descent with scissors happens only in imagination. George comes to her with his own wish to leave. She cannot tell him how glad she is.", time("George’s plan", "plan")],
    ]),
    route("David loses his way", "Godliness II · The first attempt to leave town ends with the boy hidden in plain sight while the search continues.", "#9c7734", [
      ["lost/farm", "Bentley farm", "End of a visit", "1894–1902",
        "David has been happy at his grandfather’s. A hired man brings him back to town in the fall twilight."],
      ["lost/street", "Elm Street", "Left at the head of the street", [12, "1900–1907"],
        "The hired man is in a hurry. Unable to face the Hardy house, David decides to make his own way back to the farm."],
      ["lost/fence", "Field fence", "Frightened by horses", "1906–1915",
        "Hours pass on unfamiliar roads. Lightning and wind fill the dark. A team approaches and David scrambles over a fence to get away."],
      ["lost/road", "Second road", "A cry in the rain", "1915–1921",
        "Across the field he kneels to feel the wet road. A farmer walking home from town hears him and brings him back."],
      ["lost/house", "Hardy house", "A search goes on", "1923–1945",
        "His father is still out searching. Louise feeds and holds David and has him keep quiet when the searchers come to the door. To him it seems a game.", time("Before David moved", "lost")],
    ]),
    route("The first appeal", "Godliness II · Jesse’s grandson hears two different men in the same voice during an afternoon drive.", "#256d84", [
      ["appeal/farm", "Bentley farm", "A summer of drives", "2115–2127",
        "Jesse takes the boy with him in his phaeton on his rounds of the farms along Wine Creek. An afternoon breaks their growing ease together."],
      ["appeal/road", "Valley road", "The buggy stops", "2129–2138",
        "Miles from home Jesse stops beside woods. Thoughts of the enemy he once imagined and the son he prayed for have returned."],
      ["appeal/bank", "Wooded bank", "A rabbit bolts", "2137–2147",
        "They cross the fence and follow the bank on foot. David throws a pebble into the bushes to rouse an animal."],
      ["appeal/prayer", "Prayer in the trees", "Over a log", "2159–2177",
        "In an opening Jesse turns the boy’s face upward. The harsh demand for a sign terrifies David.", time("The first appeal", "first-flight")],
      ["appeal/hill", "Tree roots", "A head wound", "2179–2188",
        "David struggles free, runs downhill and trips. He tries to go on, then collapses among the trees."],
      ["appeal/buggy", "Valley road", "A familiar hand", "2188–2196",
        "Carried back to the buggy, David wakes to a caress. He begs to be taken away from the terrible man in the woods, even as that man drives him away."],
    ]),
    route("David and the lamb", "Terror · The phaeton returns to the old woods. This time the boy continues on foot alone.", "#b35939", [
      ["terror/bag", "Bentley farm", "A change of plans", "2559–2572",
        "David is equipped for gathering nuts. Jesse interrupts him and the two set out together behind the white horse."],
      ["terror/lamb", "Sheep pasture", "A late lamb", "2573–2578",
        "They catch a lamb born out of season. David holds the bound animal as they drive on."],
      ["terror/bridge", "Creek bridge", "A place recognized", "2608–2614",
        "The sky clouds over. Before they stop by the bridge David knows these woods from the earlier appeal for a sign.", time("An earlier fear", "return")],
      ["terror/wood", "Wooded bank", "The string comes off", "2616–2625",
        "He follows Jesse over the fence. Feeling the lamb’s rapid heartbeat in his arms calms him enough to untie its legs."],
      ["terror/fire", "Brush clearing", "The knife", "2627–2642",
        "Jesse builds a fire on rising ground. When he approaches with a knife the boy releases the lamb and both run. The story brings us back to the same wood without identifying the exact opening."],
      ["terror/stone", "Shallows", "Who is being chased?", "2643–2655",
        "In the stream David turns, sees the knife and fires a stone. The narrator says Jesse is after the lamb. The blow drops him almost at his grandson’s feet.", time("Two pursuits", "stone")],
      ["terror/west", "Creek road", "A departure on foot", ["2657–2664", 16],
        "Certain he has killed Jesse, David leaves along the road winding west. Behind him Jesse gets up and later explains the absence as the work of a divine messenger.", time("The survivor speaks", "rises")],
    ]),
    route("Seth goes to Helen", "The Thinker · Asked to speak for George, Seth makes his way to the Whites with a message of his own.", "#5c793c", [
      ["seth/main", "Main Street", "After rain", "3560–3565",
        "As the sky clears Seth walks through the business street on his way to see George. The hotel is around a corner."],
      ["seth/door", "New Willard House", "Voices in the office", "3563–3568",
        "He turns in at the hotel. Tom and two traveling men are arguing about politics in the office below the stairs."],
      ["seth/stairs", "Hotel stairs", "Overheard", 21,
        "He stops on his way up. Tom claims the bond between McKinley and Hanna runs deeper than money. A guest challenges him.", time("On the stairs", "politics")],
      ["seth/window", "Side window", "A view of the bakery", ["3584–3594", "3610–3617"],
        "From a side hall he watches Abner Groff clutch an empty bottle. Seth envies the very ease with which the baker gets angry."],
      ["seth/george", "George’s room", "A favor refused", ["3639–3646", "3655–3672"],
        "George is trying to write a love story. Asked to tell Helen that George loves her, Seth slams the door and decides to find her himself.", time("The favor refused", "favor")],
      ["seth/yard", "Station yard", "Over the railing", "3674–3694",
        "He crosses the street from the hotel, climbs the rail and sits on the grass. Nearby the berry crop is going into express cars."],
      ["seth/decision", "Main Street", "A resolution", "3696–3703",
        "Back in Main Street he decides to leave for a city and find work. He passes Wacker’s cigar store and the Town Hall."],
      ["seth/buckeye", "Buckeye Street", "Turk’s wheelbarrow", "3702–3723",
        "Under a tree near Doctor Welling’s house he watches Turk Smollet balance boards. He imagines how readily George could join in the fun."],
      ["seth/white", "White house", "The brass knocker", "3732–3747",
        "Helen answers him herself. He mentions Columbus as a possibility and asks if she will walk with him.", time("The end of their walk", "hedge")],
    ]),
    route("Elmer’s two attempts", "“Queer” · Elmer can bring George out twice in one night. He cannot deliver the challenge he has prepared.", "#a1545c", [
      ["elmer/door", "Eagle office", "Eight in the evening", "5467–5473",
        "Elmer opens the front door while George is writing. Keeping a hand on the knob he insists the reporter come outside.", time("Elmer’s fear", "shed")],
      ["elmer/main", "Main Street", "A possible story", "5475–5483",
        "George is pleased at the chance of friendship. As they walk he tries to work out what news the young shopkeeper could have."],
      ["elmer/apples", "Hern’s Grocery", "Beside the brooms", "5485–5499",
        "Elmer stops in the cold facing George. He can only tell him to go back. Three hours of wandering the residential streets follow."],
      ["elmer/cash", "Cowley & Son", "The barrel", ["5244–5254", "5505–5518"],
        "Returning to the family store on Maumee, Elmer takes twenty dollars from the tin box under the shavings. He puts the box back."],
      ["elmer/hotel", "New Willard House", "A summons", "5531–5543",
        "He pounds on the office door and orders the boy on the cot to get George out of bed. The meeting is to be down at the depot."],
      ["elmer/platform", "Station platform", "The money changes hands", "5545–5567",
        "As the freight starts to move, the speech fails again. Elmer thrusts the bills at George for his father and knocks the reporter down."],
      ["elmer/train", "Eastbound freight", "Looking back", ["5520–5529", "5567–5571"],
        "Elmer crosses the roofs and drops to a flat car. He looks back for George. Cleveland is the plan he made in town. The scene ends on the moving car.", time("The midnight local", "freight")],
    ]),
    route("The Friday walk", "Death · George circles back to the room where his mother’s plan for his future lies hidden.", "#78548d", [
      ["death/hall", "Hotel hallway", "A few words", "6379–6383",
        "In March, the year George turns eighteen, the doctor stops him with news of his mother’s death.", time("The time of death", "friday")],
      ["death/door", "George’s room", "An empty feeling", "6385–6388",
        "He closes the door, sits a moment looking at the floor and jumps up to take a walk."],
      ["death/platform", "Station platform", "Out of doors", "6387–6394",
        "He walks the platform that will later be his point of departure. Just now he can hardly think beyond his own affairs."],
      ["death/school", "High school", "A date put off", "6388–6394",
        "He follows residential streets past the school. He resents having to postpone a visit to Helen, who has just answered his note."],
      ["death/return", "Main Street", "At dark", "6412–6415",
        "The narrative returns from the exact hour of Elizabeth’s death to George on his way home at dusk."],
      ["death/brush", "George’s room", "Hair and clothes", "6412–6416",
        "He brushes himself before going down the hall to his mother’s room. Reefy is there ahead of him."],
      ["death/bed", "Elizabeth’s room", "What he cannot see", ["6415–6427", "6448–6450", 40],
        "Reefy withdraws his hand and leaves. George decides to try a city newspaper, then barely lifts the sheet. The money meant for that start remains sealed in the wall.", time("The hidden money", "money")],
      ["death/hand", "Hotel hallway", "A hand accepted", "6450–6460",
        "George props himself against the wall. When Aunt Elizabeth Swift comes out he takes her hand and at last says his mother is dead.", time("His first words of grief", "grief")],
    ]),
    route("George on fair night", "Sophistication · A flight from the crowd leads to a seat in the deserted grandstand.", "#bd7530", [
      ["fair/main", "Main Street", "Music everywhere", ["6559–6568", 41, "6620–6623"],
        "Fiddles, voices and band music crowd in on George. Helen has a visitor from college and George is trying to convince himself he does not care.", time("An earlier walk", "summer")],
      ["fair/shop", "Hern’s Grocery", "Through the shop", "6620–6628",
        "He uses the grocery as a passage to a side street. The race that afternoon is still the talk of the barn ahead."],
      ["fair/barn", "Moyer’s barn", "A horseman boasts", "6626–6639",
        "In the shadows George listens to Moyer celebrate Tony Tip’s victory. Tonight the story irritates a usually avid listener."],
      ["fair/lot", "Vacant lot", "A torn trouser leg", "6641–6647",
        "A nail on a discarded barrel stops him. He mends the tear with a pin and climbs a fence, rehearsing how he will enter Helen’s house."],
      ["fair/tree", "Side street", "They meet outside", "6666–6679",
        "George arrives still talking himself into a visit. Helen has come out to look for him. Taking her hand is easier than finding the right words.", time("Helen’s approach", "tree")],
      ["fair/pond", "Waterworks Pond", "The climb", "6682–6692",
        "The path passes the pond as they climb together. From the fairground one can see the town’s light above a cornfield."],
      ["fair/stand", "Grandstand", "Under the roof", ["6695–6700", "6720–6737", "6747–6755"],
        "They sit close on a long bench in silence. At the upper end of the ground a fire under kettles of water lights the legs of men tending the racehorses.", time("In daylight", "escort")],
      ["fair/corn", "Cornfield", "The walk back", "6757–6761",
        "They set off toward town past standing corn. The wind in the dry leaves breaks the quiet of the empty stand."],
      ["fair/hill", "Waterworks Hill", "At the crest", "6760–6782",
        "They draw apart at the tree, then tumble laughing down the slope. At the bottom Helen takes George’s arm and the two are quiet again.", time("The descent", "descent")],
    ]),
    route("The westbound train", "Departure · George rehearses leaving on a familiar road, then takes the morning train out of Winesburg.", "#39775a", [
      ["april/up", "George’s room", "Awake since two", [43, 29],
        "April leaves are just opening. George gets up at four, the hour at which he finally slept on the night of the storm.", time("Another four o’clock", "four")],
      ["april/cot", "New Willard House", "The sleeping boy", "6796–6802",
        "His trunk packed, George carries a brown bag past the cot by the hotel office door. The boy sleeps on."],
      ["april/dawn", "Main Street", "A pink dawn", "6800–6803",
        "He steps out while stars still show in the east. The street is empty."],
      ["april/fields", "Trunion Pike", "Beyond the last house", "6805–6821",
        "Berry fields open into a flat basin. He has walked here in every season and wants to hear the silence once more."],
      ["april/turn", "Two-mile stream", "The dip in the road", "6820–6823",
        "He turns beside a little stream two miles from town. Anderson gives it no name here.", time("The return", "pike")],
      ["april/clerks", "Main Street", "The town wakes", 44,
        "On his return clerks are sweeping the sidewalks. They call out to ask what it feels like to leave."],
      ["april/bag", "New Willard House", "Seven o’clock", "6837–6839",
        "By seven he is back at the hotel. His father now carries the bag down the incline. George has grown taller than Tom."],
      ["april/goodbye", "Station platform", "A post office worker speaks", 46,
        "After the handshakes, people fall to talking among themselves. Gertrude Wilmot stops just long enough to wish him luck.", time("Helen runs", "train")],
      ["april/train", "Westbound train", "The view disappears", [45, 47, 48],
        "George boards before Helen can reach him. The conductor punches his ticket. Later, after an interval of small memories, George looks again and the town has gone. His destination stays unnamed.", time("The last look", "window")],
    ]),
  ];
  const leg = (from, to, via) => ({ from, to, directed: true, via });
  const passages = [
    leg("Church", "Eagle office", pathToOffice.slice(1, -1)),
    leg("Waterworks Pond", "Beech grove", groveWalk.slice(1, -1)),
    ...track.slice(0, -1).map(([name, , via], i) => leg(name, track[i + 1][0], [via])),
    { from: "Sucker Road", to: "Main Street", directed: true,
      break: "The Teacher · Lines 4414–4510 leave the walk for memories. The next glimpse of Kate on Main Street gives no intervening streets." },
    leg("Main Street", "Eagle office", [street]), leg("Eagle office", "New Willard House", home.slice(1, -1)),
  ];
  // Leave the old walk intact at its own scale. The hall and outlying
  // country are inset views. A break takes the reader across each gutter.
  const k = 0.69;
  const inset = ([x, y]) => [round(25 + k * x), round(10 + k * y)];
  const town = Object.fromEntries(Object.entries(anchors).map(([id, xy]) => [id, inset(xy)]));
  const key = new Map(Object.entries(anchors).map(([name, point]) => [point, town[name]]));
  const shrink = xy => key.get(xy) || inset(xy);
  const roads = [out, valley, pathToOffice, [main, street], home.slice(2), groveWalk].map((points, i) =>
    ({ kind: i === 5 ? "track" : "street", points: points.map(shrink) }));
  for (const path of passages) if (path.via) path.via = path.via.map(shrink);
  for (const item of Object.values(places.settlements)) {
    item.at = shrink(item.at);
    item.offset = item.offset.map(d => round(d * k));
  }
  places.settlements["Kate’s house"].offset = [50, 20];
  for (const [name, [x, y, tilt, size, kind]] of Object.entries(places.titles))
    places.titles[name] = [...inset([x, y]), tilt, Math.max(14, round(size * .85)), kind];
  places.settlements["Hay scales"].offset = [-38, -14];
  places.settlements["Trunion Pike"].offset = [24, 23];
  places.titles["At four"] = [844, 205, 0, 18, "warning"];
  places.titles["George still wonders"] = [844, 227, 0, 14, "chamber"];
  const newPlace = (name, x, y, dy = 24, dx = 0) => {
    const xy = [x, y];
    places.settlements[name] = settlement(xy, dx, dy);
    return xy;
  };
  const stream = newPlace("Two-mile stream", 77, 229, -24, 25);
  newPlace("Elizabeth’s room", 973, 135, -58);
  newPlace("George’s room", 1136, 135, -58);
  const hall = newPlace("Hotel hallway", 1041, 152, 31);
  const elbow = newPlace("Hall corner", 1228, 152, 31, 66);
  newPlace("Hotel stairs", 1150, 213, 5, -48);
  newPlace("Side window", 1307, 135, -58);
  const hern = newPlace("Hern’s Grocery", 858, 340);
  const cowley = newPlace("Cowley & Son", 1010, 340, 19, 16);
  newPlace("Buckeye Street", 1150, 340, 0, 10);
  const white = newPlace("White house", 1300, 340);
  const yard = newPlace("Station yard", 1010, 512, 24, 0);
  const platform = newPlace("Station platform", 1146, 512);
  const school = newPlace("High school", 1302, 478);
  const east = newPlace("Eastbound freight", 1274, 583, 40);
  const west = newPlace("Westbound train", 1017, 583, 40);
  const livery = newPlace("Moyer’s barn", 99, 784);
  newPlace("Vacant lot", 212, 773);
  newPlace("Side street", 328, 769);
  newPlace("Grandstand", 164, 881);
  newPlace("Cornfield", 338, 872);
  newPlace("Waterworks Hill", 478, 837);
  const farm = newPlace("Bentley farm", 653, 804);
  const elm = newPlace("Elm Street", 748, 884);
  newPlace("Field fence", 603, 884);
  const roadTwo = newPlace("Second road", 639, 715, -15);
  const hardy = newPlace("Hardy house", 861, 884);
  newPlace("Sheep pasture", 812, 766);
  const stop = newPlace("Valley road", 937, 750, -21);
  newPlace("Creek bridge", 987, 820);
  newPlace("Wooded bank", 1064, 760, 27, 10);
  newPlace("Prayer in the trees", 1179, 721, 24, 0);
  newPlace("Tree roots", 1290, 796, 15);
  newPlace("Brush clearing", 1163, 822);
  const ford = newPlace("Shallows", 1092, 870, 38);
  newPlace("Creek road", 965, 890);
  Object.assign(places.titles, {
    "Upstairs at the New Willard House": [1135, 47, 0, 20, "warning"],
    "Maumee Street": [950, 377, 0, 15, "plain"],
    "The station": [1140, 432, 0, 19, "warning"],
    "After the fair": [284, 679, 0, 21, "warning"],
    "The climb from the pond": [461, 737, 0, 14, "plain"],
    "The Bentley farms": [816, 679, 0, 21, "warning"],
    "Two appeals in the woods": [1160, 679, 0, 18, "warning"],
    "Wine Creek": [293, 623, 9, 16, "river"],
  });

  // Each route segment either has a bend, or records what is missing
  // between the views. Only the first kind draws a path on the ground.
  const at = name => places.settlements[name].at;
  const paths = [];
  function trace(from, to, bends, kind = "track", width = 4) {
    passages.push(leg(from, to, bends));
    if (kind) {
      const points = [at(from), ...bends, at(to)];
      roads.push({ kind, points });
      paths.push(walk(points, width));
    }
  }
  function gap(from, to, reason) {
    passages.push({ from, to, directed: true, break: reason });
  }
  trace("Elizabeth’s room", "George’s room", [[973, 152], hall, [1136, 152]], null);
  trace("George’s room", "Hall corner", [[1136, 152]], null);
  trace("Hall corner", "Elizabeth’s room", [hall, [973, 152]], null);
  trace("Bentley farm", "Elm Street", [[704, 812], [714, 884]], "road");
  gap("Elm Street", "Field fence", "Godliness II · David wanders for hours. His lost route through the storm has no recoverable turns.");
  trace("Field fence", "Second road", [[580, 829], [581, 720]], null);
  gap("Second road", "Hardy house", "Godliness II · The farmer gets David home. The narrator gives no route back to Elm Street.");
  trace("Bentley farm", "Valley road", [[732, 804], [768, 738], [897, 738]], "road", 6);
  trace("Valley road", "Wooded bank", [[980, 752], [1002, 763]]);
  trace("Wooded bank", "Prayer in the trees", [[1081, 725], [1117, 715]]);
  trace("Prayer in the trees", "Tree roots", [[1244, 713], [1273, 755]], null);
  gap("Tree roots", "Valley road", "Godliness II · David falls in the forest and awakens back in the buggy. Jesse’s way back through the trees goes undescribed.");
  trace("Bentley farm", "Sheep pasture", [[732, 804], [768, 738], [812, 738]], "road");
  trace("Sheep pasture", "Creek bridge", [[812, 738], [897, 738], stop, [969, 785]], "road");
  trace("Creek bridge", "Wooded bank", [[1018, 813], [1025, 766]]);
  trace("Wooded bank", "Brush clearing", [[1094, 780], [1135, 787]], null);
  trace("Brush clearing", "Shallows", [[1118, 839], [1105, 855]], null);
  trace("Shallows", "Creek road", [[1066, 887], [1023, 890]], "road");
  trace("Main Street", "New Willard House", [town.street, town.corner, ...home.slice(3, -1).map(inset)], null);
  const upstairs = "The hotel interior is enlarged above the station. The stairs join two different scales.";
  gap("New Willard House", "Hotel stairs", upstairs);
  trace("Hotel stairs", "Side window", [[1228, 152], [1307, 152]], null);
  trace("Side window", "George’s room", [[1307, 152], elbow, [1136, 152]], null);
  gap("George’s room", "Station yard", "The Thinker · Seth takes the stairs and crosses a dusty street. The front door is on the exterior view.");
  trace("Station yard", "Main Street", [[975, 512], [975, 403], [765, 403], town.corner, town.street], null);
  trace("Main Street", "Buckeye Street", [town.street, town.corner, [765, 403], [975, 403], [1150, 403]], "street", 6);
  trace("Buckeye Street", "White house", [[1150, 306], [1240, 306]], "street");
  trace("Eagle office", "Main Street", [town.street], null);
  trace("Main Street", "Hern’s Grocery", [town.street, town.corner, [765, 402], [802, 340]], "street", 6);
  gap("Hern’s Grocery", "Cowley & Son", "“Queer” · Three hours in unnamed residential streets intervene before Elmer returns to the shop.");
  trace("Cowley & Son", "New Willard House", [[1010, 403], [975, 403], [975, 545], [942, 578], [862, 578]], "street", 5);
  trace("New Willard House", "Station platform", [[862, 578], [942, 578], [975, 545], [975, 512], yard], "lane");
  trace("Station platform", "Eastbound freight", [[1167, 553], [1228, 583]], null);
  trace("Hotel hallway", "George’s room", [[1136, 152]], null);
  gap("George’s room", "Station platform", "Death · From the bedroom the narration cuts to George already outside walking the platform.");
  trace("Station platform", "High school", [[1238, 503], [1251, 478]], "street");
  gap("High school", "Main Street", "Death · The account of Elizabeth’s last days interrupts George’s walk. We next see him coming home at dark.");
  gap("Main Street", "George’s room", "Death · George goes upstairs to brush his clothes before visiting his mother’s room.");
  trace("George’s room", "Elizabeth’s room", [[1136, 152], hall, [973, 152]], null);
  trace("Elizabeth’s room", "Hotel hallway", [[973, 152]], null);
  gap("Hern’s Grocery", "Moyer’s barn", "Sophistication · The grocery opens to a side street. The fair-night inset resumes where George hears the horsemen.");
  trace("Moyer’s barn", "Vacant lot", [[165, 779]], "lane");
  trace("Vacant lot", "Side street", [[249, 755], [307, 772]], null);
  gap("Side street", "Waterworks Pond", "Sophistication · The two walk away together. The path they take up the hill passes the pond in the winter view.");
  gap("Waterworks Pond", "Grandstand", "Sophistication · The path climbs to the stand. The fairground is shown at a larger scale below the creek.");
  trace("Grandstand", "Cornfield", [[258, 873]]);
  trace("Cornfield", "Waterworks Hill", [[408, 863]]);
  gap("George’s room", "New Willard House", upstairs);
  trace("New Willard House", "Main Street", [...home.slice(2, -1).reverse().map(shrink), town.street], null);
  gap("Main Street", "Trunion Pike", "Departure · The text does not name the streets leading out to the pike.");
  trace("Trunion Pike", "Two-mile stream", [[60, 248]], "road");
  gap("Two-mile stream", "Main Street", "Departure · George retraces his walk in silence. No connecting streets are named on his return.");
  trace("Station platform", "Westbound train", [[1110, 560], [1073, 583]], null);

  for (const points of [[[583, 722], roadTwo, [719, 709]], [[711, 884], elm, hardy]]) {
    roads.push({ kind: "road", points });
    paths.push(walk(points, 5));
  }
  const stripe = (x, y, w, h, tint) => shape(box(x, y, w, h), "interior", tint);
  const sillTint = "#b59462", whitewash = "#e3cda9", brick = "#b57254", rail = "#a9b7bb";
  const inn = group(
    stripe(919, 88, 424, 80, sillTint), stripe(922, 91, 418, 74, whitewash),
    stripe(922, 140, 418, 24, "#ae7956"),
    [1023, 1089, 1184, 1263].map(x => stripe(x, 91, 5, 49, iron)),
    [973, 1136, 1307].map(x => group(
      stripe(x - 16, 95, 32, 29, iron), stripe(x - 14, 98, 12, 24, "#efca72"), stripe(x + 2, 98, 12, 24, "#efca72"),
    )),
    stripe(926, 126, 65, 12, "#ebdfc9"), stripe(930, 120, 16, 6, "#fcf7e6"),
    stripe(995, 126, 12, 8, "#4f585b"), stripe(995, 127, 12, 2, "#d4b570"),
    person(1090, 157, { scale: 2.45, pose: "walk", dress: "cloak", hat: "bun", tint: rust }),
    times(8, i => stripe(1148 + 10 * i, 213 - 7 * i, 11, 6, sillTint)),
    shape(ribbon([[1148, 222], [1234, 162]], 4), "roof", iron),
    stripe(912, 236, 442, 1.5, whitewash),
  );
  const building = (at, w, tint, options = {}) => house(...at, { tint, w, floors: 2, pitch: 17, roofTint: iron, ...options });
  const vehicle = (x, closed) => group(
    stripe(x - 69, 583, 138, 6, "#ae794e"),
    [-48, 48].map(d => shape(ring(x + d, 593, 7, 7, 10), "metal", iron)),
    closed && [stripe(x - 66, 552, 132, 31, "#764039"), stripe(x - 69, 548, 138, 6, iron),
      times(7, i => stripe(x - 58 + i * 17, 558, 12, 14, "#f9d58b"))],
    !closed && person(x, 583, { scale: 2, pose: "walk", tint: "#dbb06d" }),
  );
  const station = group(
    building(hern, 58, brick, { roofs: "hip", chimney: false }),
    building(cowley, 51, whitewash, { roofs: "hip", chimney: false }),
    building(white, 62, whitewash, { pitch: 23 }),
    building(school, 57, "#b97d65", { roofs: "hip" }),
    stripe(985, 503, 69, 11, "#8c9c75"),
    times(8, i => stripe(987 + i * 9, 493, 2, 17, rail)), stripe(985, 495, 68, 2, rail),
    building(platform, 100, "#c79a62", { floors: 1, floor: 34, chimney: false, roofs: "hip" }),
    stripe(1071, 509, 151, 9, "#ba855b"), stripe(1074, 479, 143, 5, iron),
    [1080, 1210].map(x => stripe(x, 487, 3, 22, iron)),
    times(33, i => stripe(945 + i * 12, 594, 4, 16, "#937452")),
    [598, 604].map(y => stripe(940, y, 397, 2, rail)), vehicle(west[0], true), vehicle(east[0], false),
  );
  const trunk = (x, y, seed, scale = 1.8) => tree(x, y, { kind: "bare", seed, scale });
  const fair = group(
    shape(smooth([[59, 853], [153, 827], [321, 824], [480, 795], [535, 826], [480, 835],
      [307, 853], [161, 849]], 14, true), "interior", "#667b79"),
    building(livery, 51, brick, { floors: 1, floor: 24, pitch: 26, stuff: "timber" }),
    stripe(200, 759, 19, 14, sillTint), stripe(200, 762, 19, 3, iron), stripe(200, 769, 19, 2, iron),
    trunk(323, 768, 17, 2.2), trunk(490, 837, 31, 2.3),
    person(350, 766, { scale: 1.7, dress: "cloak", pose: "walk", tint: rust }),
    person(370, 766, { scale: 1.9, pose: "walk", flip: true, tint: "#cdab72" }),
    stripe(95, 824, 139, 7, iron), [102, 145, 187, 224].map(x => stripe(x, 831, 4, 47, whitewash)),
    times(4, i => stripe(91 + i * 4, 876 - i * 9, 144 - i * 8, 6, "#c29463")),
    fire(65, 867, { scale: 3 }),
    times(13, i => stripe(290 + 8 * i, 840 + i % 5, 2.8, 24 - i % 5, "#cda654")),
  );
  const woods = group(
    building(farm, 51, "#c09c77"), building(hardy, 53, brick),
    times(6, i => stripe(581 + 9 * i, 864, 4, 20, whitewash)), stripe(578, 867, 56, 3, whitewash),
    [795, 819, 844].map((x, i) => group(shape(ring(x, 752 - 5 * i, 10, 5), "interior", "#f5eede"),
      shape(ring(x + 9, 751 - 5 * i, 3), "interior", iron),
      [-6, 5].map(dx => stripe(x + dx, 757 - 5 * i, 1.6, 5, whitewash)))),
    bridge(987, 835, { w: 66, h: 16, arches: 2, hump: 3, tint: "#b99766" }),
    [[1014, 748], [1049, 735], [1050, 815], [1235, 790], [1275, 781], [1327, 777], [1323, 876], [1246, 883]]
      .map(([x, y], i) => trunk(x, y, i + 51, 1.6 + i % 2 * .5)),
    fire(1160, 817, { scale: 3.5 }),
    person(1190, 817, { scale: 1.9, tint: "#c99c54", flip: true }),
    person(1092, 868, { scale: 1.7, tint: "#bd603f" }),
  );
  const rivers = [
    brook.map(inset),
    smooth([[46, 194], [71, 205], stream, [102, 244], [149, 227]], 10),
    smooth([[1343, 866], [1273, 891], [1185, 881], ford, [1024, 848], [987, 823], [969, 795], [922, 783]], 15),
  ];
  const scene = group(
    stripe(41, 652, 1315, 1.5, whitewash), stripe(552, 669, 1.5, 253, whitewash),
    place(winter, 25, 10, { scale: k }), paths, inn, station, fair, woods,
  );
  roads.push({ kind: "rail", points: [[944, 601], [1146, 601], [1332, 601]] });
  const onMap = ["Hern’s Grocery", "Station platform", "Grandstand"];
  for (const route of routes) if (route.stops.some(p => onMap.includes(p))) route.refs.push(townSources.indexOf(endpaper));
  return {
    sources: townSources, name: "Light on the snow",
    note: "The lit window catches Kate’s eye while Hartman waits in church. Follow other walks through the same streets in different seasons. The hotel rooms are enlarged above the station. Below, a night at the fair faces two drives into the woods.",
    geography: { chart: "land", night: true, survey: true, climate: "none", allEstimated: true, cartouche: [201, 53], compass: [809, 102] },
    anchors: town, routes, scene, passages, places,
    land: {
      roads, rivers,
      lakes: [ring(442, 774, 77, 24, 22).map(inset)],
    },
    limits: "The snow belongs to the two winter stories. The dotted line shows Hartman’s view. Sucker Road leads to the pond, but we lose Kate before she returns to Main Street. Harald Toksvig’s 1919 map places the hotel near the station (6 and 5) and the grocery near the office (2 and 1). It also keys the fairground and pond (7 and 8). Positions, turns and distances here are schematic. Distinct marks in one wood leave open whether the two clearings coincide. The stream beside the pike is unnamed.",
  };
}
generate("-land", storm);
