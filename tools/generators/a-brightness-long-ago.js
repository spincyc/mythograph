// node tools/generators/a-brightness-long-ago.js [data/a-brightness-long-ago[-timeline|-kin|-stairs]]
// Unit numbers count the heading and dividers in the publisher’s Chapter I
// excerpt, following research/kay/a-brightness-long-ago.json.
const fs = require("node:fs");
const path = require("node:path");
const { arc, arch, arcade, box, column, door, group, line, place, ring, shape, skyline,
  stairs, times, water } = require("../kit/shapes");
const { panel } = require("../kit/map");
const { bird, horse, person } = require("../kit/figures");
const { house, gatehouse, tower } = require("../kit/buildings");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const companion = "a-brightness-long-ago", title = "A Brightness Long Ago";
const sources = ["https://www.penguinrandomhouseretail.com/book/?isbn=9780451472991"];
const work = { companion, title, author: "Guy Gavriel Kay", category: "Fantasy", sources, preview: [0, 0, 1400, 960] };
const book = (routes = []) => [{
  title, sources, routes,
  limits: "The publisher’s Chapter I sample ends with Adria facing the steward. Its heading and dividers count in the 52 units. The publisher’s synopsis supplies the names Danio Cerra and Adria Ripoli.",
}];
const cite = (units, note) => ({
  locator: "Chapter I · " + (units === "49" || units === "8" ? "unit " : "units ") + units,
  refs: [0], note,
});

// The two flights share a landing only in this stage picture. A shadow
// on the back stair and torchlight on the other distinguish the accounts.
function landing(x, y) {
  const scale = 10, shadow = "#373742", limestone = "#e2c795";
  const alcove = (cx, tint) => group(
    arch(cx - 189, -272, 378, 272, { tint: limestone }),
    arch(cx - 175, -258, 350, 258, { tint }),
    line(arc(cx, -83, 183, 182, 180, 360, 36), 1.1),
    times(13, i => {
      const p = r => [cx - r * Math.cos(i * Math.PI / 12), -83 - r * Math.sin(i * Math.PI / 12)];
      return line([p(175), p(189)], 1.2, "wall", 1.5);
    }),
    [-1, 1].map(side => column(cx + side * 183, -83, 15, 83)),
  );
  const torch = cx => place(group(
    shape([[-5, 0], [-10, -77], [10, -77], [5, 0]], "roof", "#664029"),
    shape([[-13, -76], [-22, -104], [22, -104], [13, -76]], "metal", "#a67935"),
    shape([[-16, -105], [-19, -119], [-4, -153], [0, -138], [11, -163], [20, -123], [13, -105]], "glass", "#e07926"),
    shape([[-6, -105], [-9, -116], [6, -136], [11, -115], [7, -105]], "glass", "#ffe999"),
    times(9, i => {
      const radial = r => [r * Math.cos(i * Math.PI / 8), -119 - r * Math.sin(i * Math.PI / 8)];
      return line([radial(48), radial(59 + i % 2 * 8)], 1.1, "wall", 1.5);
    }),
  ), cx, -31);
  const danio = -363, adria = 363;
  const silhouette = person(danio, 0, { scale, pose: "carry", skin: shadow, hair: shadow, hose: shadow, tint: shadow });
  for (const part of silhouette.structures) part.kind = "metal";
  const flask = group(
    shape(ring(danio + 36, -73, 15, 17, 14), "roof", "#5c3945"),
    shape(box(danio + 31, -100, 10, 16), "roof", "#68404d"),
    shape(box(danio + 29, -101, 14, 4), "metal", "#d3ac6b"),
  );
  return place(group(
    alcove(danio, "#999b9d"), alcove(adria, "#f5dda4"),
    arch(-164, -213, 328, 213, { tint: "#b88860" }),
    arch(-150, -199, 300, 199, { tint: limestone }),
    door(-134, -183, 268, 183, { tint: "#7f4935" }),
    [-1, 1].map(side => group(
      line([[side * 4, -3], [side * 4, -180]], 2),
      [51, 109].map(d => shape(box(side < 0 ? -134 : 59, -d, 75, 9), "metal", shadow)),
      shape(ring(side * 24, -84, 10, 12, 12), "metal", "#dcab58"),
      shape(ring(side * 24, -84, 6, 8, 12), "roof", "#855037"),
    )),
    torch(219), torch(452),
    silhouette,
    flask,
    person(adria, 0, { scale, flip: true, pose: "stand", dress: "gown", tint: "#ad482d" }),
    person(265, 0, { scale, pose: "stand", dress: "robe", tint: "#315f66", hat: "cap" }),
    shape(box(-423, 0, 846, 22), "masonry", limestone, "diagonal"),
    [-1, 1].map(side => group(
      stairs(side < 0 ? -634 : 423, 142, 211, 142, 8, { flip: side > 0, solid: false, tint: limestone }),
      line([[side * 431, 24], [side * 618, 149]], 2.5),
    )),
  ), x, y);
}

// Sealed letters between the cities are emblems of patronage. Neither
// the drawing nor the itinerary supplies a road or a compass bearing.
function letter(x, y) {
  return place(group(
    shape(box(-51, -31, 102, 62), "interior", "#f7e6b9"),
    line([[-51, 31], [0, -6], [51, 31]], 1.4),
    shape([[-51, -31], [51, -31], [0, 7]], "interior", "#fff1c9"),
    shape(ring(0, 5, 12, 12, 14), "roof", "#a53930"),
    line(ring(0, 5, 8, 8, 14), 1.3, "wall", 1.5),
  ), x, y, { turn: -9 });
}

function land() {
  const anchors = { seressa: [192, 809], avegna: [684, 809], mylasia: [1176, 809], stairs: [700, 426] };
  const { seressa, avegna, mylasia, stairs: stair } = anchors;
  const city = (seed, span) => skyline(-span, -20, span * 2, {
    seed, tint: "#bdac89", low: 12, high: 62, step: [17, 38],
  });
  const canal = group(city(13, 135), house(-76, -13, { scale: 1.65, floors: 2 }),
    house(-13, -13, { scale: 1.8 }), house(57, -13, {scale: 1.7, floors: 2}),
    water(-135, -14, 270, 34), bird(0, -115, { scale: 4.6, tint: "#eebc38" }));
  const school = group(arcade(-121, -132, 242, 132, 3, { open: "#f8ebcf" }),
    shape(box(-126, -138, 252, 9), "masonry", "#b2986a"), line([[-142, 0], [142, 0]], 2.5),
    horse(-14, 0, { scale: 4.65, gait: "stand", tint: "#814f35" }));
  const court = group(city(19, 136), [-1, 1].map((s, i) => tower(s * 83, 0,
    { w: 48, h: 119 + 30 * i, top: "flat", gate: false })),
    gatehouse(0, 0, { scale: 2.1, w: 60, h: 44 }), line([[-145, 1], [145, 1]], 2.5));
  const timeline = (label, event) => ({ label, hash: "#" + companion + "-timeline?event=" + event });
  const visits = [
    ["home", "Seressa", "The first letter", "9–12",
      "A cleric by the great canal spots a quick pupil. Danio’s father approaches a patron on the council and the cleric writes to him. At the farewell Danio’s mother saves a yellow bird from a cat.",
      timeline("The cleric writes", "cleric")],
    ["school", "Avegna", "The second letter", "13–20",
      "Danio learns to ride the palace horses. After seven years with Guarino he could go home and bind books. His teacher writes to the steward of Mylasia instead.",
      timeline("Guarino writes", "guarino")],
    ["court", "Mylasia", "The count’s palace", "21–27, 30–33",
      "His cousin Alviso has a shop by a smaller canal back home. Danio imagines working there even as he tells us he went to serve Uberto, whose cruelty was already a story at school.",
      timeline("The choice of service", "service")],
    ["wine", "Palace stairs", "The fourth errand", "34–43, 49",
      "Back with the flask, Danio watches from the servants’ stair. The guards miss him. Adria catches his outline and takes him for a servant. Only Danio knows whom he sees.",
      { label: "What Adria saw", hash: "#" + companion + "-stairs?item=servant" },
      timeline("One arrival, two views", "outline")],
  ].map(([id, place, label, units, note, ...links]) => ({
    id: "danio/" + id, place, label, links, ...cite(units, note),
  }));
  const stop = (at, dy) => ({ at, offset: [0, dy], major: true, kind: "illustrated" });
  const cuts = [
    "Chapter I, units 12–13, moves from the farewell to seven years at school.",
    "Chapter I, units 20–23, gives Danio’s choice and leaves the road to court undescribed.",
    "Chapter I, units 23–34, turns from the city’s bargain with its ruler to a night inside the palace.",
  ];
  return {
    ...work, id: companion, name: "The fourth errand", anchors,
    note: "Start below with two letters and three cities. Above, Danio in shadow has already returned with the wine. Adria in torchlight is trying to look nervous for Morani. She sees a servant. He recognizes her. Chapter I, units 9–27 and 34–49, gives the sequence, the two stairs and the difference in light. The cities are emblems in story order. The architecture, staging, colours and seals are imagined. Each scene has its own scale and no compass bearing.",
    geography: { chart: "land", survey: true, climate: "none", cartouche: [700, 66], compass: [1301, 111], panels: { y: [606] } },
    scene: group(landing(...stair), place(canal, ...seressa), place(school, ...avegna), place(court, ...mylasia),
      letter(438, 745), letter(930, 745)),
    land: { coast: [] },
    places: {
      settlements: { Seressa: stop(seressa, 58), Avegna: stop(avegna, 58), Mylasia: stop(mylasia, 58),
        "Palace stairs": stop(stair, 75) },
      titles: {
        "Danio in shadow": [337, 95, 0, 23, "plain"], "Adria in torchlight": [1063, 95, 0, 23, "plain"],
        "He knows her": [355, 551, 0, 26, "warning"], "She sees a servant": [1045, 551, 0, 26, "warning"],
        "The tailor’s son": [192, 909, 0, 19, "plain"], "Seven years at school": [684, 909, 0, 19, "plain"],
        "The steward’s offer": [1176, 909, 0, 19, "plain"], "The cleric writes": [438, 815, 0, 17, "plain"],
        "Guarino writes": [930, 815, 0, 17, "plain"],
      },
      regions: { "The arrival": panel(0, 0, 1400, 606), "Two letters": panel(0, 606, 1400, 960) },
    },
    books: book([{
      name: "Danio Cerra", time: "Chapter I", major: true, refs: [0], stops: visits.map(v => v.place), visits,
      note: "The tailor’s son follows a cleric’s letter to school and his teacher’s recommendation to court. On a fourth errand he sees a woman he knows approaching the count’s door.",
    }]),
    passages: cuts.map((text, i) => ({ from: visits[i].place, to: visits[i + 1].place, directed: true, break: text })),
  };
}

// Vertical positions are ranks. In particular the last point returns to
// the rank of the recognition, across Danio’s account of an execution.
function timeline() {
  const events = [];
  const event = (id, name, t, units, note, narrativeRole = "main", major = false) => {
    const order = events.length + 1;
    events.push({
      id, name, order, readingOrder: order, t, narrativeRole,
      date: "Chapter I · " + units, track: id === "outline" ? "adria" : "danio",
      kind: major ? "revelation" : "milestone", major, books: [title], ...cite(units, note),
    });
  };
  event("pause", "A pause at night", 11, "2–4",
    "An unnamed man has a moment to think back. The chapter gives neither the city of this room nor a year.", "prologue");
  event("death", "Uberto dies", 9, "8",
    "Almost at once we know the count dies that autumn night. Before describing the arrival, Danio credits Morani with saving his life.");
  event("cleric", "The cleric writes", 1, "9–12",
    "In Seressa a cleric sees promise in the tailor’s son and writes to a man on the Council of Twelve.", "flashback");
  event("farewell", "A yellow bird", 2, "11–12",
    "The morning he leaves, Danio’s mother chases away a cat to save a bird. He can remember the embrace. Whether she cried after he left is beyond his sight.");
  event("school", "Seven years", 3, "13–17",
    "In Avegna the pupil becomes a helper. Stories from Sarantium reach the school. Danio learns both the uses of eloquence and the subjects his teachers avoid.");
  event("guarino", "Guarino writes", 4, "18–20",
    "His teacher writes to Morani, and the steward offers Danio a post. Guarino says there will be time to sell books later.");
  event("service", "Court service", 5, "21–27",
    "Danio goes to Mylasia. Only in imagination does he turn back toward a bookseller’s life in Seressa.");
  event("stories", "Tales at school", 3, "30–33",
    "The account of the court takes him back to Avegna. Even then the pupils had heard of Uberto’s cruelty. The date within those seven years stays open.", "flashback");
  event("wine", "Sent for wine", 6, "34–38",
    "On three earlier occasions Morani sent Danio away during an arrival. Danio offers several possible reasons for the practice. The fourth errand takes him to the servants’ stair.");
  event("recognition", "He knows her", 7, "39–43",
    "Danio believes Adria missed him as the guards did. Yet he knows her at once and senses danger.", "main", true);
  event("silence", "No warning", 8, "44–47",
    "Danio says nothing. His later self treats that silence as a moral choice.");
  event("execution", "Morani dies", 10, "44–47",
    "The account jumps ahead to the steward’s execution. Danio accepts blame. What a warning might have changed remains open.");
  event("outline", "She sees a servant", 7, "49",
    "After the break we are back at the arrival. Adria sees someone on the other stair. She gives him a role and moves on to the impression she must make on Morani.", "recap", true);

  const tick = (t, label) => ({ t, label, major: true });
  const segment = (id, n) => [{ id, t0: 0, t1: n + 1, mode: "linear" }];
  const eras = [
    ["frame", "At night", "2–8", 0, 2.5], ["school", "Two letters", "9–20", 2.5, 6.5],
    ["choice", "The court", "21–33", 6.5, 8.5], ["arrival", "The fourth errand", "34–47", 8.5, 12.5],
    ["shift", "Adria", "49", 12.5, 14],
  ].map(([id, label, dates, t0, t1]) => ({ id, label, dates, t0, t1 }));
  return {
    ...work, id: companion + "-timeline", name: "Back to the stairs",
    note: "Follow the telling to the right. The descent from Morani’s death brings us back to the very moment Danio believed himself unseen. The two views of the stairs share a height. The two marks at school cover the same seven years, with no finer date for the rumours.",
    books: book([{
      name: "Danio and Adria", stops: events.map(e => e.name), refs: [0], time: "Chapter I",
      note: "Follow the opening disclosures, the two letters and the fourth errand through the turn to Adria’s point of view.",
    }]),
    geography: {
      chart: "timeline", archetype: "warp", calendar: "Sequence in Chapter I", cartouche: [287, 36],
      chronology: {
        basis: "Chapter I tells us about Uberto’s death in unit 8. Follow the letters to the wine errand. Danio’s recognition in units 39–43 and the servant Adria sees in unit 49 belong to one arrival.",
        uncertainty: "The steps mark order only. The stories of Uberto reached Danio sometime in his seven years at school. The chapter leaves the night of recollection undated.",
        travel: "From Morani’s execution in units 44–47, follow the drop back to the arrival. Adria has seen the man who thinks he escaped her notice.",
        refs: [0],
      },
      warp: {
        mode: "narrative",
        readingScale: { unit: "passage", segments: segment("telling", events.length), xLeft: 160, xRight: 1368 },
        storyScale: { unit: "sequence", segments: segment("action", 11), yTop: 118, yBottom: 862 },
        storyLabel: "Order of events",
        storyTicks: [tick(1, "Seressa"), tick(3, "School"), tick(5, "Mylasia"), tick(7, "The stairs"),
          tick(9, "Uberto’s death"), tick(11, "Years later")],
      },
      axis: { label: "Chapter I in reading order", ticks: eras.map(e => tick((e.t0 + e.t1) / 2, "I · " + e.dates)) },
      eras, events,
      tracks: [
        { id: "danio", label: "Danio", kind: "personal", tint: "#215d72" },
        { id: "adria", label: "Adria", kind: "personal", tint: "#a33f2a" },
      ],
      links: [{
        from: "recognition", to: "outline", kind: "convergence", label: "One arrival", books: [title],
        ...cite("39–43, 49", "The opposite stairs give both a view. Only Danio recognizes the person across from him."),
      }],
      annotations: [
        { at: [485, 174], width: 320, title: "The ending comes first",
          text: "We know the count dies before we know how a tailor’s son comes to be outside his door." },
        { at: [1020, 681], width: 305, title: "A glance in return",
          text: "The telling moves past the arrival to Morani’s death. After the break Adria looks across the stairs and sees a servant." },
      ],
    },
  };
}

// Danio’s two parents and Adria’s uncle come from above. The obligations
// Danio takes on through education and service come up from below.
function kin() {
  const houses = [
    { id: "home", name: "Danio’s family", color: "#285966" },
    { id: "plan", name: "Adria’s family", color: "#873c2d" },
  ];
  const family = tree({ rows: [218, 458, 701], left: 70, right: 1330, gap: 201 });
  const card = (id, row, name, epithet, house, units, note, focus = false) => family.person(id, row, name, epithet, {
    ...cite(units, note), w: 224, h: 74, size: 18, ...(house && { house }), ...(focus && { major: true, solid: true }),
  });
  card("tailor", 0, "The tailor", "Seressa", "home", "9–12",
    "A fitting puts the tailor in the company of men of rank. One such customer hears about his son before the cleric’s letter arrives.");
  card("mother", 0, "Danio’s mother", "A farewell", "home", "11–12",
    "She chases a cat away from a yellow bird before hugging Danio goodbye. He tells us what she did and stops short of claiming to know whether she cried.");
  card("folco", 0, "Folco", "A proposal", "plan", "50–52",
    "Folco offers Adria a dangerous task. She sees two reasons to trust him with her life. She is his niece and she is of use to him.");
  card("alviso", 1, "Alviso", "Bookseller", "home", "21–22",
    "Alviso opens a shop beside a canal. Only in imagination does Danio go home to sell books.");
  card("danio", 1, "Danio Cerra", "On the back stair", "home", "39–47",
    "The tailor’s son knows the woman on sight. His later self still asks what he owes the steward for staying silent.", true);
  card("adria", 1, "Adria Ripoli", "Coming up by torchlight", "plan", "49–52",
    "Folco’s niece sees a servant and gives him little thought. She needs to persuade Morani that her unease has an innocent cause.", true);
  card("guarino", 2, "Guarino", "Teacher in Avegna", null, "13–20",
    "Guarino wants his pupils to put their learning to use. A letter to an old friend opens the court to Danio.");
  card("morani", 2, "Morani di Rosso", "Chief steward", null, "18–20, 34–38",
    "Morani takes the post outside the count’s door himself. He makes sure the young man in his charge will be away when a guest arrives.");
  card("children", 2, "Morani’s children", "Still young", null, "44–47",
    "Danio thinks of the children as he recalls the execution. Their names and number remain open.");
  // In the genealogy grammar an edge has a note but no separate locator
  // field. Each end has its own locator and reference to the same excerpt.
  const tie = (from, to, kind, label, units, why) => {
    const { locator } = cite(units);
    family.link(from, to, kind, { label, pinLabel: true, note: locator + " · " + why });
  };
  tie("tailor", "danio", "parent", "Father", "9–12", "His father speaks to a patron about Danio.");
  tie("mother", "danio", "parent", "Mother", "11–12", "His mother embraces him before he leaves.");
  tie("alviso", "danio", "kin", "Cousin", "21–22", "His cousin’s shop suggests another career.");
  tie("folco", "adria", "kin", "Uncle", "50–52", "His niece accepts the proposal of her own accord.");
  tie("danio", "adria", "bond", "Recognizes her", "39–43, 49", "Adria gives the man across from her no name.");
  tie("guarino", "danio", "bond", "Teaches him", "13–17", "Seven years with Guarino end with Danio helping younger pupils.");
  tie("guarino", "morani", "bond", "Old friends", "18–20", "Guarino writes to Morani on Danio’s behalf.");
  tie("morani", "danio", "bond", "Offers a post", "18–20", "The steward answers Guarino’s letter with a place at court.");
  tie("morani", "children", "parent", "Father", "44–47", "Danio remembers the children when he weighs his silence.");
  const { nodes, edges, unions, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const at = Object.fromEntries(nodes.map(n => [n.id, n.at]));
  const text = (x, y, words, size = 21, italic = false) => ({ text: words, at: [x, y], size, italic });
  const vignette = (name, units, note, ...marks) => ({ name, ...cite(units, note), marks });
  const linework = (pts, paint = {}) => ({
    path: "M" + pts.map(p => p.map(Math.round).join(" ")).join(" L"), stroke: "trim", weight: 2, ...paint,
  });
  const [dx, dy] = at.danio, [ax] = at.adria;
  const outline = bird(145, 292, { scale: 6, tint: "#e0b636" }).structures[0].points;
  const steps = (x, sign) => linework(times(5, i => [[x + sign * 14 * i, 0], [x + sign * 14 * i, 11]])
    .flat().map(([px, oy], i) => [px, dy + 56 + 11 * Math.floor(i / 2) + oy]));
  const vignettes = [
    vignette("A bird before goodbye", "11–12", "The bird his mother saves is yellow. Danio gives no species.",
      linework([...outline, outline[0]], { fill: "#d2a737", stroke: "pen", weight: 1.2 }),
      text(180, 361, "His mother saves a bird.", 20, true)),
    vignette("Across the landing", "39–43, 49", "The stair shapes stand for the two accounts of the same arrival.",
      text(dx + 112, dy - 63, "He knows her.", 23, true), text(ax - 82, dy - 63, "She sees a servant.", 23, true),
      steps(dx + 143, 1), steps(ax - 143, -1)),
    vignette("Her own reasons", "50–52", "Adria accepts freely. The count’s cruelty matters to her.",
      text(1190, 550, "Folco can ask.", 22),
      text(1190, 581, "Adria chooses.", 22, true)),
    vignette("What the steward leaves", "13–20, 34–47", "The duty to use his education takes Danio to a post where he will say nothing.",
      text(at.guarino[0], 792, "A pupil learns to speak.", 21, true),
      text(at.morani[0], 792, "The steward hears no warning.", 21, true),
      text(at.children[0], 792, "The children lose a father.", 21, true)),
  ];
  return {
    ...work, id: companion + "-kin", name: "What each owes",
    note: "Read down from the parents and uncle, then up from the teacher and steward. Adria chooses to act on her uncle’s proposal. Danio says nothing and later remembers the children who lost their father. Only Danio recognizes the person across the landing. The line between the two marks that single glance.",
    geography: {
      chart: "genealogy", cartouche: [700, 51], houses, nodes, edges, unions, vignettes,
      bands: [
        { id: "family", label: "Parents and uncle", left: 36, right: 1364, top: 107, bottom: 295 },
        { id: "service", label: "School and service", left: 36, right: 1364, top: 620, bottom: 858 },
      ],
    },
    books: book(),
  };
}

// Read across each gaze. The hinge is the vertical arrow from what Danio
// assumes about Adria to what her account reports across the scene break.
function stairsBoard() {
  const spec = [];
  const add = m => spec.push({ ...m, books: [title] });
  const text = (x, y, words, size, style = "caption", tint = "ink") =>
    add({ mark: "text", text: words, at: [x, y], style, size, tint });
  const rule = (points, weight, tint = "gold") => add({ mark: "rule", points, weight, tint });
  const card = (id, x, y, w, heading, text, units, note, options = {}) => add({
    mark: "card", id, box: [x - w / 2, y - 43, w, 86], title: heading, text, shape: "plain", size: 29,
    ...cite(units, note), ...options,
  });
  const link = (from, to, name, tint, units, note, options = {}) => add({
    mark: "link", from, to, id: from + "-" + to, name, tint, arrow: "end", weight: 3,
    ...cite(units, note), ...options,
  });
  const blue = "teal", red = "red";
  const gaze = (id, name, y, tint, units, note) => {
    const x = 154;
    add({
      mark: "shape", path: "M-99 0 Q0 -84 99 0 Q0 84 -99 0 Z", at: [x, y],
      tint, weight: 3.5, fill: "paper", id, name, ...cite(units, note),
    });
    const iris = x + (id === "danio" ? 13 : -13);
    for (const [r, fill] of [[35, "paper"], [20, tint], [10, "ink"]]) {
      const points = ring(iris, y, r, r, 32);
      add({ mark: "shape", points: points.concat([points[0]]), tint, fill, weight: 2 });
    }
    add({ mark: "dot", at: [iris + 7, y - 8], r: 4, tint });
    text(x, y + 92, name, 36, "title", tint);
    text(x, y + 125, "I · " + units, 19);
  };
  text(870, 85, "Did she miss him too?", 48, "title");
  text(870, 132, "The guards never saw Danio.", 24);
  rule([[50, 177], [1350, 177]], 1.6);
  for (const [x, heading] of [[440, "Seen"], [803, "Recognized"], [1180, "Mattered"]]) {
    text(x, 225, heading, 20, "heading");
  }

  gaze("danio", "Danio", 314, blue, "39–43",
    "The shadows on the servants’ stair hide Danio from the guards. He extends their failure to see him to the woman they bring up.");
  card("woman", 440, 314, 260, "The new arrival", "On the torchlit stair", "37–43",
    "Danio is already back with his flask. He has a clear view of the woman as she comes up between the torches.");
  card("adria-name", 803, 314, 288, "Adria Ripoli", "He knows her on sight.", "39–43",
    "Danio can identify the woman. The publisher’s synopsis gives us her name. Whether she could remember him is a separate question.",
    { shape: "round", tint: blue, size: 35, weight: 2 });
  card("danger", 1180, 314, 272, "Danger", "Something is wrong.", "39–43",
    "Recognition tells Danio something is amiss before the woman reaches the count. He gives no warning.");
  link("danio", "woman", "In his sight", blue, "39–43", "The back stair gives Danio a view of the arrival.");
  link("woman", "adria-name", "A familiar face", blue, "39–43", "Danio recognizes her immediately.");
  link("adria-name", "danger", "A reason for alarm", blue, "39–43", "It is knowing who she is that troubles him.");
  card("missed", 440, 452, 272, "She missed him", "Danio’s belief", "39–43",
    "Danio believes he remained invisible to her. His further doubt that she would remember him does nothing to establish whether she saw him.",
    { shape: "box", tint: blue, line: "dashed", weight: 2 });
  card("silence", 1180, 452, 285, "He says nothing", "Later he blames himself.", "44–47",
    "In remembering the steward’s execution, Danio takes responsibility for his silence. Whether a warning would have saved Morani remains open.",
    { size: 24 });
  link("woman", "missed", "A guess about her", blue, "39–43", "He supposes her view was worse than his.", { line: "dashed" });
  link("danger", "silence", "An unspoken warning", blue, "39–47", "He sees danger and lets the moment pass.");

  const divider = side => {
    const x = side < 0 ? 608 : 998;
    const pts = [[x, 560]];
    for (let i = 1; i <= 5; i++) {
      const [a, b] = pts.at(-1);
      pts.push([a, b - 10], [a + side * 16, b - 10]);
    }
    return pts;
  };
  rule([[55, 510], [335, 510]], 1.5);
  rule(divider(-1), 2); rule([...divider(1), [1345, 510]], 2);
  text(803, 482, "After the break", 18, "heading");
  text(803, 540, "The same arrival", 31, "title");

  gaze("adria", "Adria", 661, red, "49",
    "Adria has more pressing concerns than the man she glimpses in shadow. She must show Morani just enough unease.");
  card("outline", 440, 661, 258, "An outline", "Someone holding something", "49",
    "A figure on the other stair is visible to her. The object he carries is harder to make out.");
  card("servant", 803, 661, 306, "A servant", "She gives him no name.", "49",
    "Adria can place him by his work. She gives no sign of knowing that this servant has seen her before.",
    { shape: "round", tint: red, size: 42, weight: 4 });
  card("dismissed", 1180, 661, 270, "No importance", "Her attention moves on.", "49",
    "The servant seems of no consequence to Adria. She is intent on the impression she will make on the steward.");
  link("adria", "outline", "In her sight", red, "49", "She sees a figure on the other stair.");
  link("outline", "servant", "A role", red, "49", "She takes him for a servant.", { weight: 4 });
  link("servant", "dismissed", "Little consequence", red, "49", "Seeing him does nothing to change her plan.");
  link("missed", "outline", "She did see him", red, "39–43, 49",
    "Danio mistakes being disregarded for being invisible. Adria’s account corrects him.", { weight: 5 });
  card("wine", 440, 807, 272, "Wine?", "Adria’s guess", "49",
    "Adria can guess what he is carrying. The assurance that it is a flask of wine belongs to Danio’s account in units 39–43.",
    { shape: "box", tint: red, line: "dashed", weight: 2 });
  card("smile", 1180, 807, 290, "A nervous smile", "For the steward", "49–52",
    "Adria needs to appear ill at ease in the clothes the palace sent her. Anxiety comes easily enough.",
    { size: 24 });
  link("outline", "wine", "What he holds", red, "49", "Wine is her guess about the object.", { line: "dashed" });
  link("dismissed", "smile", "The important gaze", red, "49–52", "The gaze she must manage is Morani’s.");
  rule([[55, 873], [1345, 873]], 1.3);
  spec.push({ mark: "key", at: [411, 903], columns: 2, width: 312, size: 18, items: [
    { text: "What each reports", line: "solid", arrow: true }, { text: "What each guesses", line: "dashed", arrow: true },
  ] });
  return {
    ...work, id: companion + "-stairs", name: "A servant in shadow",
    note: "Read across each glance, then follow the heavy arrow down from Danio’s guess. Adria sees an outline. She thinks of a servant who has no bearing on her plans. The drink is a guess. Only Danio identifies the other person. The publisher’s synopsis supplies the names.",
    geography: { chart: "diagram", archetype: "board", cartouche: [221, 95], subtitle: "Chapter I · The fourth errand", spec },
    books: book(),
  };
}

function write(dir, { anchors, ...sheet }) {
  const { spec } = writeSheet(dir, sheet);
  if (anchors) {
    // The kit checks numeric positions. Write shared names once it has
    // measured them, retaining the link between place and illustration.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors });
    const names = new Map(Object.entries(anchors).map(([key, point]) => [point, key]));
    for (const stop of Object.values(sheet.places.settlements)) stop.at = names.get(stop.at);
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}
for (const produce of [land, timeline, kin, stairsBoard]) {
  const sheet = produce();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id) {
    write(process.argv[2] || path.join("data", sheet.id), sheet);
  }
}
