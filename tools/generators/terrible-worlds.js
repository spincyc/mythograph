// node tools/generators/terrible-worlds.js [data] [sheet-id ...]
// These are nine independent novellas. Keep each set of sources local to its story.
const path = require("node:path");
const { writeSheet } = require("../kit/write");
const { arc, arrow, box, ring, round, smooth, times } = require("../kit/shapes");
const { tree } = require("../kit/tree");
const { person } = require("../kit/figures");
const works = require("../../data/works/worldbooks.json");
const plates = require("../../data/plates/worldbooks.json");
const group = "terrible-worlds";

const card = (box, title, text, size = 30, extra = {}) =>
  ({ mark: "card", box, title, text, size, shape: "plain", ...extra });
const words = (x, y, text, size = 24, tint = "ink", style = "label") =>
  ({ mark: "text", at: [x, y], text, size, style, tint });
const heading = (x, y, text, tint) => words(x, y, text, 18, tint, "heading");
const points = list => list.map(([x, y]) => [round(x), round(y)]);
const line = (list, weight = 2, tint = "ink", style = "solid") =>
  ({ mark: "rule", points: points(list), tint, weight, line: style });
const cut = (list, tint, fill = tint, weight = 2) =>
  ({ mark: "shape", points: points([...list, list[0]]), fill, tint, weight });
const oval = (x, y, rx, ry, tint, fill, weight) => cut(ring(x, y, rx, ry, 42), tint, fill, weight);
const circle = (x, y, r, tint, fill, weight) => oval(x, y, r, r, tint, fill, weight);
const dot = (x, y, r, tint, shape = "circle") => ({ mark: "dot", at: [x, y], r, tint, shape });
const link = (from, to, tint, weight, extra = {}) => ({ mark: "link", from, to, tint, weight, arrow: "end", ...extra });
const figures = (x, y, size, tint, flip = false) => {
  // Keep only the contours of the kit figure for these silhouettes.
  const figure = person(0, 0, { flip, scale: 2 });
  return figure.structures.map(s => cut(s.points.map(([a, b]) => [x + a * size / 2, y + b * size / 2]), tint, tint, 2.5));
};
const rays = (x, y, rx, ry, n, tint, start = 0, stop = 360) => times(n, i => {
  const a = Math.PI / 180 * (start + (stop - start) * i / n);
  const at = d => [x + (rx + d) * Math.cos(a), y + (ry + d) * Math.sin(a)];
  return line([at(0), at(i % 2 ? 11 : 23)], i % 2 ? 1 : 2, tint);
});

// The author’s descriptions supply premises beyond some of the opening extracts.
const author = cycle => "https://adriantchaikovsky.com/terrible-worlds-" + cycle + ".html";
function reading(id, suffix, name, cartouche, note, compose, preferDark) {
  const work = works.find(w => w.id === id && w.group === group);
  const { title, author, question, limit } = work;
  const sources = [];
  // Numeric citations refer to the one-based rows in the volume plate. Compact
  // them in order of use, including only the texts actually used on this board.
  const ref = key => {
    const url = typeof key === "number" ? plates[id].sources[key - 1][1] : key;
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  };
  const mark = (item, id, name, source, locator, note) => ({
    ...item, id, name, locator, refs: [source].flat().map(ref), note, books: [title],
  });
  const spec = compose(mark).flat(Infinity);
  return {
    id: group + suffix, companion: group, name, title, author, category: "Science fiction",
    preview: [0, 0, 1400, 960], note: question + " " + note, sources,
    geography: { chart: "diagram", archetype: "board", cartouche, preferDark, spec },
    books: [{ title, routes: [], sources, limits: limit }],
  };
}

function ironclads() {
  const room = "StoryBundle · London boardroom";
  return reading("terrible-worlds-ironclads", "", "One Ted outranks the other", [238, 114],
    "Look across the boardroom table. Speling can ask as a cousin because he outranks the men who have to answer. The arrow shows who can give an order. The hollow circle marks a disappearance reported in London.", mark => [
      heading(633, 75, "England · 9 February"),
      mark(card([440, 86, 386, 76], "The crowd parts", "Near Reading · three Scions"), "reading", "The 203rd near Reading", 1,
        "StoryBundle · arrival in England", "The 203rd lands in England. Franken squeezes closer to touch a Scion, even as the crowd gives way. Nothing identifies Jerome in that trio."),
      line([[874, 51], [874, 176]], 1),
      mark(dot(957, 113, 33, "red", "ring"), "jerome", "Jerome Speling", 1, room + " · three days missing",
        "Speling dates his cousin’s disappearance from the briefing. The suit stopped giving away Jerome’s position. Speling suspects capture, but he has no demand for ransom."),
      mark(card([1003, 65, 331, 95], "Jerome is missing", "His cousin reports three days of silence"), "report", "A report from the front", 1, room,
        "For once, the family’s money and armour cannot tell them where their heir is. Speling wants his men to find Jerome or learn his fate."),
      line([[55, 210], [1345, 210]], 1),
      heading(700, 262, "London · the boardroom"),
      // A corporate shield and a sergeant’s chevrons stand either side of the table.
      cut([[171, 295], [339, 295], [331, 381], [306, 423], [255, 454], [204, 423], [179, 381]], "gold", "gold", 4),
      line([[189, 312], [321, 312], [315, 376], [294, 411], [255, 435], [216, 411], [195, 376], [189, 312]], 1.5, "gold"),
      line([[211, 336], [299, 336]], 8, "gold"), line([[255, 336], [255, 404]], 8, "gold"),
      times(3, i => cut([[1059, 349], [1145, 302], [1231, 349], [1231, 375], [1145, 328], [1059, 375]].map(([x, y]) => [x, y + i * 39]), "teal", "teal", 3)),
      mark(card([90, 478, 330, 94], "Ted Speling", "Scion · no handshake", 44), "speling", "Ted Speling", 1, room + " · introductions",
        "Speling points out that they share a name. He offers no hand. Regan has already called his men to attention."),
      mark(card([980, 478, 330, 94], "Ted Regan", "Sergeant · already agreeing", 44), "regan", "Sergeant Ted Regan", 1, room + " · the request",
        "Regan likes the sound of a paying job. He is already saying yes when Sturgeon asks why the shell failed to protect Jerome."),
      mark(cut(arrow([[441, 435], [955, 435]], { tail: 80, neck: 80, head: 202, length: 111 }), "red", "red", 5),
        "order", "A favour becomes an order", 1, room + " · Regan’s account of rank",
        "Any Scion outranks an ordinary soldier. One Ted phrases the search as a favour to his family. The other knows his men will have to go."),
      words(639, 447, "Find my cousin", 49, "red"),
      mark(link("regan", "speling", "gold", 2, { bend: "elbow", via: [[704, 560]], label: "Why these three?", size: 26 }), "why", "Who else could go?", 1, room + " · choice of team",
        "Speling praises the three soldiers’ record and proposes a covert mission. Regan suspects the Scions are afraid the same thing might happen to their own suits."),
      line([[95, 603], [1305, 603]], 1),
      mark(card([71, 636, 396, 83], "Speling’s reason", "The team comes highly recommended", 30, { shape: "page", tint: "gold" }),
        "praise", "Speling’s recommendation", 1, room + " · commendations", "The Scion lists the soldiers’ successes. In Regan’s telling he leaves out the times they got into trouble."),
      mark(card([932, 636, 396, 83], "Regan’s suspicion", "Scions fear losing another suit", 30, { shape: "page", tint: "teal" }),
        "fear", "Regan’s unasked question", 1, room + " · the imagined answer", "Why send ordinary men when Scions have the best armour? The answer about fear is the one Regan imagines his namesake withholding."),
      mark(card([483, 746, 434, 106], "Two hours later", "Regan, Franken and Sturgeon are airborne", 38, { shape: "round", tint: "red", weight: 3 }),
        "departure", "The three leave the 203rd", 1, "StoryBundle · flight towards the fighting", "Within two hours of the briefing the three are on a plane with new equipment. The company gets its search party."),
      mark(card([927, 801, 402, 82], "Sweden", "The author places the search", 30), "sweden", "The Swedish campaign", 2,
        "Revolutions · Ironclads synopsis", "The author places the disappearance during the US incursion into Sweden. The search is still open."),
      words(247, 823, "A family asks.", 29, "gold", "caption"),
      words(247, 864, "The army supplies the men.", 29, "teal", "caption"),
    ]);
}

// Both the dim ember and the flare rise from one outline. Nothing in the
// proportions of the flames measures a concentration or a rate of burning.
function fire(x, y, k, mark) {
  const at = ([a, b]) => [x + a * k, y + b * k];
  const flame = [[0, 0], [-52, -13], [-84, -68], [-62, -166], [-44, -133], [-44, -206],
    [1, -287], [0, -214], [46, -140], [72, -177], [68, -115], [89, -70], [65, -18]];
  const inside = [[0, -8], [-38, -25], [-53, -65], [-24, -125], [-22, -78], [12, -176], [17, -114], [49, -70], [40, -31]];
  const outside = cut(smooth(flame.map(at), 16, true), "red", "orange", 4);
  return [mark ? mark(outside) : outside, cut(smooth(inside.map(at), 15, true), "orange", "gold", 2.5)];
}

function aldebaran() {
  const chapter = "Solaris · chapter 1";
  return reading("walking-to-aldebaran", "-crypts", "A border drawn in fire", [700, 113],
    "Read the same torch twice. Gary’s chest and the flame register a change where his eyes find no line. The corridor repeats across a blank seam. Its dimensions and the size of each flame are illustrative.", mark => [
      mark(card([67, 67, 405, 89], "Oort Cloud", "A probe finds the object", 29), "probe", "The expedition", 2,
        "Destinations · Gary Rendell’s introduction", "The probe’s discovery draws an expedition. Once separated from the others, Gary can give a better account of his next breath than of his position among the stars."),
      mark(card([929, 67, 405, 89], "Gary Rendell", "Alone in the Crypts", 29), "toto", "An astronaut talks to Toto", 1,
        chapter + " · the opening address", "Gary talks to Toto for the sound of his own voice. A listener in the tunnels would be another matter."),
      [355, 1045].map(x => [
        [1, -1].map(side => {
          const y = side === 1 ? 214 : 742;
          return [
            cut([[x - 308, y], [x + 308, y], [x + 251, y + side * 43], [x - 251, y + side * 43]], "blue", "blue"),
            times(20, i => line([[x - 291 + i * 30, y], [x - 232 + i * 24, y + 43 * side]], 1, "blue")),
          ];
        }),
        line([[x - 308, 214], [x - 308, 486]], 1.5, "blue"), line([[x - 308, 562], [x - 308, 742]], 1.5, "blue"),
        line([[x + 308, 214], [x + 308, 486]], 1.5, "blue"), line([[x + 308, 562], [x + 308, 742]], 1.5, "blue"),
        cut([[x - 13, 584], [x - 29, 555], [x + 21, 555], [x + 30, 580], [x + 11, 660], [x - 6, 667]], "ink", "ink", 3),
        times(4, i => line([[x - 17 + i, 575 + i * 8], [x + 27 - i, 580 + i * 8]], 1.6)),
      ]),
      words(355, 325, "Thin air", 43, "blue"),
      words(355, 375, "Each breath takes more work", 28, "blue", "caption"),
      fire(355, 557, 0.22, outer => mark(outer, "ember", "A dwindling flame", 1,
        chapter + " · the passage", "The last light is going out. Gary’s difficulty breathing gives the dimming flame a second meaning.")),
      fire(1045, 557, 0.96, outer => mark(outer, "flare", "The same torch flares", 1,
        chapter + " · crossing into another aerome", "The torch burns up as Gary feels the richer air. Nothing he can see in the corridor divides the two atmospheres.")),
      rays(1045, 463, 114, 120, 15, "orange", -40, 41),
      rays(1045, 463, 114, 120, 15, "orange", 140, 221),
      words(1226, 328, "Richer air", 34, "red"),
      mark(link([457, 524], [905, 524], "red", 4, { label: "The same torch", size: 30 }),
        "torch", "One torch, two atmospheres", 1, chapter + " · campfire and crossing",
        "The carcass gives Gary something to eat and limbs to burn. The change in his light comes while he carries this scavenged fuel across an invisible boundary."),
      mark(card([82, 783, 431, 89], "Twelve legs", "Flesh for food, limbs for fuel"), "fuel", "The carcass at camp", 1,
        chapter + " · campfire", "Gary scavenges both a meal and material for the torch. The names Clive and Clivus in his notebook are his own inventions."),
      mark(card([866, 775, 472, 102], "Carbon monoxide", "The brighter flame still brings danger", 33, { shape: "round", tint: "red", line: "double", weight: 2 }),
        "danger", "The danger in richer air", 1, chapter + " · beyond the flare", "Even in the richer atmosphere Gary has to reckon with carbon monoxide from the burning torch."),
      words(700, 910, "The walls give nothing away.", 27, "blue", "caption"),
    ], true);
}

function lift() {
  const chapter = "Solaris · chapter 1";
  const synopsis = "Revolutions · Mao, Lupe and Hotep";
  return reading("firewalkers", "-lift", "Who pays for the lift?", [246, 121],
    "Passengers pay to go up. Mao reads a different direction in what he stands to earn. The two arrows compare prospects, with no common distance scale. Select the pay offer for Mao’s guess about the job.", mark => [
      // Opposing costs meet at the foot of the lift. The dashed extension
      // belongs to Mao's deduction and disappears with the selection.
      [235, 425].map(x => [
        line([[x, 254], [x, 697]], 4, "blue"),
        times(16, i => line([[x - 7, 267 + i * 26], [x + 7, 267 + i * 26]], 1.5, "blue")),
      ]),
      mark(cut(arrow([[330, 677], [330, 245]], { tail: 63, neck: 63, head: 143, length: 93 }), "blue", "blue", 4),
        "orbit", "The passengers’ fare", 3, synopsis, "The wealthy can pay for a ride into orbit. The lift is their way out of the conditions the repair crews must go into."),
      heading(134, 392, "Up"),
      words(134, 439, "Orbit", 39, "blue"),
      mark(card([451, 301, 307, 103], "Passengers", "Money buys a way out", 33),
        "travellers", "Wealthy travellers", 3, synopsis, "Those who can afford to leave converge on the equatorial lifts. The synopsis gives the destination, without following an individual passenger."),
      mark(card([476, 66, 346, 108], "Roach Hotel", "The river has become a road", 30, { shape: "page", tint: "ink" }), "hotel", "Attah’s office photograph", 1,
        chapter + " · the motorcade and the photograph", "The motorcade takes the road where the Ogooué once ran. An old photograph shows tall grass and grazers resembling cattle in an earlier view of the hotel."),
      mark(card([883, 65, 422, 110], "Mao and Lupé", "Attah confirms Hotep will join them", 33), "crew", "Mao, Lupé (Lupe) and Hotep", [1, 3],
        chapter + " · Attah’s briefing and the author’s synopsis", "Attah names a third member of the team. The briefing calls Mao’s colleague Lupé. The synopsis prints Lupe."),
      line([[476, 214], [1310, 214]], 1),
      mark(card([882, 264, 418, 110], "The pay offer", "Why so much for this job?", 38, { shape: "round", tint: "red", weight: 3 }),
        "pay", "The unusually high fee", 1, chapter + " · the offer", "The size of the payment makes Mao suspect the assignment will take them south to the Estate. He can guess at the destination before he knows it."),
      mark(card([100, 697, 361, 112], "Equatorial lift", "Who gets to leave?", 31, { shape: "box", tint: "ink", weight: 3 }),
        "station", "At the equatorial lift", 3, synopsis, "The lift depends on repairs. The passengers’ escape requires sending someone into the heat they want to leave behind."),
      mark(cut(arrow([[476, 752], [965, 752]], { tail: 66, neck: 66, head: 150, length: 103 }), "red", "red", 4),
        "repairs", "A crew goes into the heat", 3, synopsis, "The author sends the repair workers out into dangerous heat. The job keeps the route to orbit open."),
      words(670, 765, "Repairs", 38, "red"),
      heading(684, 471, "Extreme heat", "red"),
      line([[1006, 398], [974, 398], [974, 653], [1006, 653]], 2, "orange", "dashed"),
      line([[1262, 398], [1294, 398], [1294, 653], [1262, 653]], 2, "orange", "dashed"),
      rays(684, 622, 75, 75, 27, "orange", 180, 360),
      cut(arc(684, 622, 63, 63, 180, 360, 26), "orange", "gold", 3),
      times(3, i => line(times(43, j => [485 + j * 10, 636 + i * 13 + 3 * Math.cos(j / 2)]), 2, "orange")),
      mark(card([999, 682, 327, 133], "South?", "Mao’s guess", 41, { shape: "box", line: "dashed", tint: "orange", weight: 2 }),
        "south", "A southern job?", 1, chapter + " · the size of the fee", "The briefing leaves open whether Mao’s team will reach the Estate. His clue is the money."),
      mark(link("pay", "south", "red", 3, { line: "dashed", label: "The Estate?", size: 30, onFocus: "pay" }),
        "estate", "The Estate?", 1, chapter + " · the size of the fee", "Mao reads the offer as a warning about a possible destination to the south. His crew has yet to make the trip."),
      words(707, 896, "Passengers buy escape. Repairs pay wages.", 30, "ink", "caption"),
    ]);
}

function meeting() {
  const claims = "Destinations · the veteran’s account of the Causality War";
  return reading("one-day-all-this-will-be-yours", "-meeting", "A crowded witness", [237, 118],
    "The farmer, the man who takes the vow and the veteran who remembers the meeting all speak as one. The repeated outlines suggest an overlap of selves. The text supplies no roll call. Follow the passages in reading order.", mark => [
      mark(card([493, 53, 359, 104], "Who started it?", "He says nobody remembers", 30, { shape: "page", line: "dashed" }),
        "start", "The war’s beginnings", 1, claims, "The veteran says that nobody can remember how the war began. He offers no second witness to that loss."),
      mark(card([941, 53, 373, 104], "Who ended it?", "He takes the credit", 30, { shape: "page", tint: "violet" }),
        "end", "The end of the Causality War", 1, claims, "The man who denies anyone knowledge of the beginning speaks with remarkable confidence about his own part in the end."),
      line([[62, 213], [700, 213], [1338, 213]], 1),
      heading(344, 278, "In the room · PT93"),
      heading(1083, 278, "In the telling"),
      oval(344, 542, 259, 170, "violet", "paper", 2),
      oval(344, 542, 246, 157, "violet", "violet", 1),
      [222, 283, 344, 405, 466].map((x, i) => figures(x, 638, i === 2 ? 15 : 13, i === 2 ? "red" : "violet")),
      line([[192, 643], [496, 643]], 3, "violet"),
      words(344, 753, "Several selves", 36, "violet"),
      times(4, i => line(smooth([[619, 429 + i * 57], [721, 482 + i * 22], [807, 516]]), 2, "violet")),
      mark(link([808, 516], [904, 516], "red", 7), "voice", "A single voice", [1, 4], "Destinations · the war and Google Books · PT93",
        "The veteran can fill a room with versions of himself. Every one of them reaches us in his recollection. The gathering adds no independent voice to his claim."),
      circle(1092, 516, 166, "red", "paper", 6),
      rays(1092, 516, 182, 182, 58, "red"),
      words(1092, 521, "I", 60, "red"),
      words(1092, 585, "One witness", 35, "red"),
      mark(card([851, 725, 483, 78], "The staff meeting", "His sense of responsibility grows", 31),
        "meeting", "The veteran meets himself", 4, "Google Books · PT93 · staff meeting",
        "He remembers versions of himself at the same meeting. The more he sees of himself there, the more responsible he feels. Guilt and sole credit are different claims."),
      mark(card([79, 805, 345, 93], "At the farm", "A tractor from the past", 28, { shape: "round", tint: "ink" }),
        "tractor", "The tractor trip", 2, "StoryBundle · opening at the farm", "A trip into the past gives him the tractor he needs. Time travel can stock a farm without settling who ended a war."),
      mark(card([523, 805, 345, 93], "PT72 · The vow", "He will prevent another war", 28, { shape: "round", tint: "violet" }),
        "vow", "The veteran’s vow", 3, "Google Books · PT72 · the vow", "He undertakes to prevent a repetition of the catastrophe. His intention tells us how he sees his duty now."),
      mark(link("tractor", "vow", "violet", 2), "read", "From a machine to a promise", [2, 3], "StoryBundle · opening and Google Books · PT72",
        "The tractor comes first in the telling. The later vow describes what the farmer thinks he can do with his power over time."),
      mark(link("vow", "meeting", "violet", 2, { bend: "elbow", via: [[1076, 850]] }), "recall", "An earlier meeting recalled later", [3, 4],
        "Google Books · PT72 and PT93", "Read the vow before the recollection. The memory turns a question about the cause of the war back on the man telling it."),
    ]);
}

function ogres() {
  const opening = "StoryBundle · Ogres";
  // Roofs and a key distinguish the two offices. The broken dish and
  // utensils locate the blow in the kitchen without diagramming a fight.
  const cottage = (x, y, w) => [
    cut(box(x - w, y, w * 2, 273 - y), "gold", "paper"),
    cut([[x - w - 6, y], [x, y - w * 0.75], [x + w + 6, y]], "gold"),
    cut(box(x - 5, 257, 10, 16), "gold"),
    [-1, 1].map(s => line([[x + s * (w - 8), y + 6], [x + s * (w - 8), y + 14]], 4, "gold")),
  ];
  return reading("ogres", "-ogres", "A broken succession", [223, 111],
    "Two speakers assign Torquell a future. Only Sir Peter’s plan requires the sons to repeat their fathers’ bargain. The roofs and key symbolise the village and the landlord. A jagged cut through a plate marks the blow in the kitchen. The two accounts below it look beyond the preview.", mark => [
      heading(703, 71, "The narrator’s promise", "teal"),
      mark(card([490, 94, 432, 79], "Torquell will be a hero", "Before the introductions", 32), "hero", "The narrator’s hero", 1, opening + " · opening address",
        "Before we know what Torquell will do, the narrator gives him a hero’s part. The act that makes him a poor candidate for headman might suit that part very well."),
      mark(link("hero", [1312, 176], "teal", 4, { bend: "arc", via: [[1112, 98]], line: "dashed", label: "Still possible", size: 25, side: "above" }),
        "promise", "A future still open", 1, opening + " · the first turning point", "Nothing in the kitchen rules out the narrator’s prediction. The preview ends before we can judge what sort of hero he will make."),
      line([[56, 198], [1344, 198]], 1, "gold"),
      cottage(165, 250, 26), cottage(236, 242, 35), cottage(307, 250, 26),
      line([[112, 274], [360, 274]], 3, "gold"),
      heading(236, 313, "The village", "gold"),
      cut([[1109, 234], [1264, 234], [1264, 246], [1257, 246], [1257, 270], [1246, 270],
        [1246, 258], [1234, 258], [1234, 270], [1222, 270], [1222, 246], [1109, 246]], "gold"),
      circle(1088, 240, 28, "gold", "gold", 3), circle(1088, 240, 17, "gold", "paper"),
      cut(box(1120, 228, 10, 24), "gold"), cut(box(1201, 228, 10, 24), "gold"),
      heading(1164, 313, "The landlord", "gold"),
      words(700, 257, "Sir Peter’s plan", 37, "gold"),
      line([[442, 304], [513, 304]], 3, "gold"),
      words(599, 311, "The fathers", 23, "gold", "caption"),
      line([[723, 304], [794, 304]], 3, "gold", "dashed"),
      words(898, 311, "The sons’ future?", 23, "gold", "caption"),
      mark(card([78, 337, 316, 80], "The headman", "Torquell’s father", 33, { shape: "box", tint: "gold" }),
        "headman", "The village headman", 1, opening + " · introductions", "Sir Peter expects the headman’s son to take his father’s place in the village."),
      mark(card([1006, 337, 316, 80], "Sir Peter", "Gerald’s father", 33, { shape: "box", tint: "gold" }),
        "peter", "Sir Peter", 1, opening + " · introductions", "The landlord imagines the two sons continuing the arrangement that serves him now."),
      mark(link("headman", "peter", "gold", 3, { label: "serves", size: 29, side: "above" }), "service", "The fathers’ arrangement", 1,
        opening + " · introductions", "For Sir Peter, service to the landlord belongs to the office he expects Torquell to inherit."),
      mark(card([78, 545, 316, 92], "Torquell", "The next headman?", 40, { shape: "box", tint: "gold", line: "dashed" }),
        "torquell", "Torquell", 1, opening + " · the sons", "The landlord can assign a future to Torquell before asking him to do anything."),
      mark(card([1006, 545, 316, 92], "Gerald", "The next master?", 40, { shape: "box", tint: "gold", line: "dashed" }),
        "gerald", "Gerald", 1, opening + " · the sons", "Gerald is Sir Peter’s son. The person Torquell is supposed to serve will receive the blow."),
      [["headman", "torquell", "Torquell"], ["peter", "gerald", "Gerald"]].map(([father, son, name]) =>
        mark(link(father, son, "gold", 2, { label: "son", size: 23, arrow: "none" }), "son-" + son, name + " and his father", 1, opening + " · introductions",
          name + " is the son in this pair. Succeeding his father is the landlord’s expectation.")),
      mark(link("torquell", [530, 591], "gold", 3, { line: "dashed" }), "claim", "A post for Torquell", 1, opening + " · Sir Peter’s prediction",
        "Sir Peter looks at the sons and sees his own arrangement continuing into another generation."),
      mark(link([870, 591], "gerald", "gold", 3, { line: "dashed" }), "future", "Service to Gerald?", 1, opening + " · Sir Peter’s prediction",
        "In the landlord’s future Torquell will serve Gerald. The sons do not reach that future in the preview."),
      heading(700, 433, "In the kitchen", "red"),
      [[131, 258], [-44, 80]].map(([start, end]) => [
        line(arc(700, 573, 149, 120, start, end, 22), 4, "red"),
        line(arc(700, 573, 140, 112, start, end, 22), 1.5, "red"),
        line(arc(700, 573, 111, 87, start + 8, end - 9, 18), 2, "red"),
      ]),
      cut([[602, 451], [628, 440], [624, 454]], "red"),
      cut([[799, 688], [820, 671], [828, 694]], "red"),
      mark(cut([[692, 455], [810, 455], [701, 555], [785, 539], [592, 710], [662, 591], [608, 605]], "red", "red", 5),
        "strike", "Torquell strikes Gerald", 1, opening + " · the kitchen", "Torquell strikes the man he is supposed to serve. His next act is to run in search of his father."),
      cut([[270, 735], [295, 723], [361, 723], [361, 726], [303, 730], [303, 734],
        [361, 737], [361, 741], [303, 744], [303, 748], [361, 752], [361, 755], [295, 755], [270, 743],
        ...arc(118, 739, 12, 9, 90, 270)], "red"),
      cut([[1101, 735], ...arc(1282, 739, 12, 9, -90, 90), [1101, 743]], "red"),
      oval(1075, 739, 43, 24, "red", "red", 2.5),
      line(arc(1075, 739, 33, 16, 170, 310, 12), 1.5, "red"),
      words(700, 754, "Torquell strikes Gerald", 41, "red"),
      words(700, 798, "He runs to find his father.", 26, "red", "caption"),
      line([[70, 829], [550, 829]], 1), line([[850, 829], [1330, 829]], 1),
      heading(700, 835, "Beyond the preview", "ink"),
      mark(card([60, 844, 565, 67], "Flight from Sir Peter", "The author’s synopsis", 27), "flight", "Flight from the village", 2,
        "Revolutions · Torquell’s flight", "The author takes Torquell beyond the kitchen to his flight from an angry landlord."),
      mark(card([780, 844, 559, 67], "A revolutionary leader", "The reviewer looks back", 27), "revolution", "A critic looks back", 4,
        "Camestros Felapton · Hugo 23 Novellas · Ogres", "The reviewer reads the opening announcement in the light of Torquell’s later leadership of a revolution."),
    ]);
}

function underhill() {
  const opening = "BingeBooks · chapter 1 · the family history programme";
  const family = tree({ rows: [283, 455, 627, 799], left: 235, right: 500 });
  const lineages = [
    ["devaty", "Devaty Svoboda", "Great-grandmother", "Magda’s mother supplies both a treasury of stories and a claim to royalty. Harry is her great-grandson."],
    ["magda", "Magda", "Grandmother · writes as Mary", "Harry remembers Magda. Mary is the name she used for the Underhill books."],
    ["mother", "Harry’s mother", "Magda’s daughter", "The crew pursues the history of Harry’s maternal family. His mother stands between the author and her grandson."],
    ["harry", "Felix “Harry” Bodie", "Presenter · grandson", "He hopes to find a royal ancestor on his mother’s side. The television crew knows which document he will read first."],
  ];
  lineages.forEach(([id, name, role], i) => {
    family.person(id, i, name, role);
    if (i) family.link(lineages[i - 1][0], id, "parent");
  });
  const { nodes, edges } = family.layout();
  // The two leaves share a spine beside the author’s name.
  const book = [-1, 1].map(side => {
    const leaf = list => list.map(([x, y]) => [568 + side * x, y]);
    return [
      cut(leaf([[0, 501], [36, 485], [77, 481], [77, 555], [30, 557], [0, 566]]), "violet"),
      cut(leaf([[0, 493], [20, 481], [39, 476], [68, 474], [68, 544], [35, 547], [17, 551], [0, 559]]), "violet", "paper"),
      [502, 516, 530].map(y => line(leaf([[10, y], [29, y - 7], [56, y - 10]]), 1.6, "violet")),
    ];
  });
  return reading("and-put-away-childish-things", "-underhill", "Royal blood on camera", [290, 114],
    "Follow the straight family line down four generations. The curved arrow carries stories from mother to daughter. The arrow in the prop chest shows the order the crew chooses. Harry reads Devaty’s claim in the doctor’s notes before he sees the certificate.", mark => [
      mark(cut([[894, 190], [858, 74], [933, 126], [1002, 55], [1071, 126], [1146, 74], [1110, 190]], "gold", "gold", 4),
        "crown", "A hope of royal descent", 1, opening, "Surrounded by Underhill memorabilia, Harry expects a royal discovery. The crew can produce a record of a claim to royalty."),
      line([[891, 170], [1113, 170]], 3, "gold"),
      [-1, 1].map(s => [
        line([[1002 + s * 64, 130], [1002 + s * 104, 157], [1002 + s * 131, 99]], 2, "gold"),
        dot(1002 + s * 49, 148, 6, "gold"),
      ]),
      cut([[1002, 93], [1028, 129], [1002, 158], [976, 129]], "gold", "paper", 3),
      dot(1002, 128, 12, "gold", "diamond"),
      [858, 1002, 1146].map((x, i) => dot(x, i === 1 ? 55 : 74, 10, "gold", "diamond")),
      words(1002, 245, "Whose claim to a crown?", 34, "gold"),
      heading(291, 217, "Four generations", "teal"),
      line([[57, 211], [166, 211]], 1, "teal"), line([[416, 211], [525, 211]], 1, "teal"),
      nodes.map(({ at: [, y], generation }) => [
        circle(73, y, 23, "teal", "paper", 2),
        words(73, y + 7, ["I", "II", "III", "IV"][generation], 21, "teal"),
      ]),
      nodes.map(({ id, name, epithet, at: [x, y], generation }) =>
        mark(card([round(x - 171), y - 42, 342, 84], name, epithet, 30, { shape: "round", tint: "teal" }), id,
          id === "magda" ? "Magda · Mary" : name, 1, opening, lineages[generation][3])),
      edges.map(({ from, to }, i) => mark(link(from, to, "teal", 3, { arrow: "none" }), "line-" + to,
        "Mother of " + lineages[i + 1][1], 1, opening, lineages[i][1] + " is the mother of " + lineages[i + 1][1] + ".")),
      mark(link("devaty", "magda", "violet", 3, { bend: "arc", via: [[571, 369]], label: "Stories", size: 23, side: "right" }),
        "stories", "How the stories travel", 1, opening, "Devaty tells her daughter the stories that Magda will publish as Mary. Transmission and descent run between the same two people."),
      book,
      words(568, 601, "Underhill books", 23, "violet", "caption"),
      // A recording light and a lens at Harry’s level point at the prop chest.
      cut([[611, 750], [660, 726], [660, 817], [611, 793]], "red"),
      cut(box(503, 724, 107, 95), "red", "paper", 3),
      cut(box(517, 699, 42, 25), "red"),
      line([[540, 724], [540, 699]], 1.5, "red"),
      cut(box(488, 741, 15, 31), "red"),
      dot(587, 746, 8, "red"),
      [778, 789, 800].map(y => line([[520, y], [558, y]], 2.5, "red")),
      words(572, 858, "On camera", 23, "red", "caption"),
      // Reinforced corners and a clasp frame the two papers, with room for
      // the arrow showing which comes out first.
      cut(box(707, 309, 591, 475), "ink", "ink", 3),
      cut(box(719, 321, 567, 451), "gold", "paper", 2),
      [[707, 309, 1, 1], [1298, 309, -1, 1], [707, 784, 1, -1], [1298, 784, -1, -1]].map(([x, y, dx, dy]) => [
        cut([[0, 0], [72, 0], [61, 16], [34, 16], [16, 34], [16, 61], [0, 72]]
          .map(([a, b]) => [x + a * dx, y + b * dy]), "gold", "gold", 2.5),
        dot(x + 13 * dx, y + 13 * dy, 4, "gold"),
      ]),
      cut([[965, 289], [1040, 289], [1040, 322], [1028, 338], [977, 338], [965, 322]], "gold"),
      dot(1002, 309, 8, "gold"),
      line([[1002, 314], [1002, 327]], 6, "gold"),
      heading(1002, 372, "The crew’s running order", "red"),
      mark(card([761, 412, 481, 120], "1 · Doctor’s notes", "The doctor records Devaty’s words", 39, { shape: "page", tint: "red", weight: 3 }),
        "notes", "The doctor’s notes", 1, opening + " · the first papers", "The surprise is who says it. Harry’s great-grandmother makes the royal claim herself. The doctor records what she says."),
      mark(card([761, 608, 481, 120], "2 · Birth certificate", "The crew saves it until last", 35, { shape: "page", tint: "gold", weight: 2 }),
        "certificate", "The birth certificate", 1, opening + " · the last prop", "Only after Harry has read the medical notes does the crew bring out the certificate. Neither the delay nor the doctor’s account proves royal descent."),
      mark(link("notes", "certificate", "red", 3), "sequence", "The order on camera", 1, opening + " · the prop chest",
        "The crew can control the order in which Harry sees the papers. He learns who made the claim before he sees the certificate."),
      mark(card([661, 824, 678, 82], "Who visits Underhill?", "The promised child remains a question", 29),
        "child", "The promised child", author("destinations"), "Destinations · the Underhill questions",
        "The synopsis leaves the promised visit open. A place in the Bodie family gives no answer to that question."),
    ]);
}

function zone() {
  const session = "Solaris · chapter 1 · Session 1";
  return reading("saturation-point", "-zone", "One walk ruled out", [234, 108],
    "Marks withdraws one memory of the evacuation. That correction leaves Blake free to suspect a later return. Read the facing pages as two different questions about the Zone. The arrows on the right show possibilities.", mark => [
      heading(660, 81, "Session 1"),
      words(660, 133, "Jasmine Marks", 34, "teal"),
      mark(card([880, 59, 440, 110], "The airport summons", "A caller invokes Glasshower’s name", 30, { shape: "page" }),
        "call", "A summons twenty years later", 1, session + " · the call", "Someone claiming to speak for Glasshower summons Marks to an airport. The old expedition returns to her thoughts."),
      // Two leaves turn on the same spine. The evacuating aircraft is solid.
      [-1, 1].map(side => {
        const x = u => 700 + side * u;
        return [
          cut([[x(4), 243], [x(91), 220], [x(639), 220], [x(639), 876], [x(91), 876], [x(4), 902]], "ink", "paper", 2),
          line([[x(21), 254], [x(94), 235], [x(624), 235], [x(624), 861], [x(94), 861], [x(21), 880], [x(21), 254]], 1, "ink"),
        ];
      }),
      heading(376, 298, "At the evacuation"),
      heading(1016, 298, "Twenty years later"),
      [167, 222, 277].map((x, i) => [
        line([[x, 435], [x, 478]], 5, "green"),
        oval(x, i === 1 ? 386 : 411, 33, i === 1 ? 44 : 30, "green", "green", 2),
      ]),
      line([[130, 332], [314, 494]], 8, "red"),
      line([[314, 332], [130, 494]], 8, "red"),
      mark(card([350, 346, 303, 135], "Into the trees?", "Fell without a hazard suit", 33), "walk", "The walk Marks can picture", 1,
        session + " · the bubble tent", "Marks can picture Fell going out into the humid forest. In the image Fell wears no hazard suit, an odd omission outside the shelter of the tent."),
      mark(card([329, 480, 336, 70], "Marks retracts it", "A memory she refuses to trust", 26, { shape: "round", tint: "red" }),
        "retracted", "The rejected memory", 1, session + " · the correction", "Marks expressly rejects the vivid image. The details that make it seem real do not put Fell in the trees."),
      line([[109, 586], [642, 586]], 1),
      mark(cut([[119, 697], [127, 650], [146, 650], [170, 681], [270, 681], [205, 612], [245, 612], [345, 681], [408, 681],
        [443, 693], [459, 707], [432, 715], [352, 715], [243, 776], [209, 776], [273, 715], [165, 715], [131, 738], [116, 738], [126, 708]],
        "teal", "teal", 4), "flight", "Fell and Marks leave together", 1, session + " · evacuation",
        "Marks remembers Fell on the very aircraft that took her out. Her own account of the flight rules out the other picture of their parting."),
      words(528, 660, "Fell", 32, "teal"), words(528, 704, "and", 24, "teal", "caption"), words(528, 748, "Marks", 32, "teal"),
      words(375, 828, "They left on the same flight.", 31, "teal", "caption"),
      mark(card([779, 336, 437, 87], "Did Fell go back?", "Blake’s suspicion", 36), "blake", "Blake suspects a return", 1,
        session + " · Blake’s suspicion", "Blake suspects that Fell went back later. She could have been on the evacuation flight and still have returned. Marks offers no later sighting."),
      mark(link([803, 471], [1236, 471], "violet", 4, { line: "dashed", label: "Into the Zone?", size: 26 }), "return", "A later trip?", 1,
        session + " · the later possibility", "The question concerns the time after the evacuation. It does not restore the image Marks has just rejected."),
      line([[810, 585], [1231, 585]], 1),
      mark(link([1236, 679], [803, 679], "orange", 4, { line: "dashed", label: "Out of the Zone?", size: 26 }), "outward", "A movement out?", 3,
        "Transformations · Saturation Point synopsis", "Tchaikovsky offers the opposite direction as a possibility. Something might have come out of the Zone."),
      mark(card([766, 734, 500, 91], "Did something get out?", "The author’s alternative", 35), "activity", "Another explanation for the activity", 3,
        "Transformations · new activity in the Zone", "Even activity in the forest need not mean someone went in. The author leaves its cause open."),
    ]);
}

function mouse(x, y) {
  const offset = list => list.map(([a, b]) => [x + a, y + b]);
  return [
    line(smooth(offset([[-34, 8], [-61, -1], [-82, -23], [-109, -19]])), 2, "ink"),
    cut(smooth(offset([[-36, 8], [-29, -14], [-10, -24], [19, -17], [48, 3], [15, 13], [-25, 12]]), 7, true), "ink", "ink"),
    circle(x + 12, y - 19, 11, "ink", "paper", 2), dot(x + 30, y - 2, 3, "ink"),
  ];
}

function hungry() {
  const opening = "Solaris · chapter 1 · Rabbit Scrounging";
  const synopsis = author("innovations");
  const offer = "Innovations · Amri and Guy Vesten";
  return reading("the-hungry-gods", "-hunger", "A god at the campfire", [700, 116],
    "Read towards Amri from both sides. At the fire she can spare a life or take it. After her loss a greater power can offer her what she wants. The open circle leaves her reply where the offer leaves it.", mark => [
      mark(card([50, 67, 395, 93], "The Rabbit need fuel", "At home the well has run dry", 30), "rabbit", "A bad year for the Rabbit", 1,
        opening + " · the hillside fields", "The Rabbit are a community short of food and water. They need the roots of their hedges to hold the hillside soil in place. Amri has to look elsewhere for fuel."),
      mark(card([950, 67, 406, 93], "The loss of home", "The author looks beyond the camp", 30), "loss", "After the loss of the Rabbit", synopsis,
        offer, "Her home still needs supplies during the scavenging trip. The author’s account takes her beyond its destruction to an offer of revenge."),
      heading(280, 264, "At camp · chapter 1", "red"),
      heading(1120, 264, "Later · the synopsis", "violet"),
      line([[75, 290], [485, 290]], 1, "red"),
      line([[915, 290], [1325, 290]], 1, "violet"),
      mouse(180, 389), mouse(307, 444), mouse(173, 505),
      mark(card([61, 541, 283, 88], "Three mice", "Amri imagines their pleas", 32), "mice", "The mice at camp", 1,
        opening + " · the three mice", "Amri imagines the mice asking to be spared. Their plea comes from her imagination. She eats them."),
      circle(700, 501, 197, "red", "paper", 5),
      fire(700, 502, 0.55),
      mark(card([563, 525, 274, 92], "Amri", "A hungry god to the mice", 46), "amri", "Amri at the fire", 1,
        opening + " · the meal", "Hunger gives her the part of a god in the scene she imagines. She has the power to grant mercy."),
      mark(link([348, 471], [495, 471], "red", 3, { label: "Mercy?", size: 25, line: "dashed", side: "above" }),
        "mercy", "An imagined plea", 1, opening + " · the meal", "The animals are food to her. Imagining their prayers lets her see herself from the other side of the fire."),
      mark(card([1034, 337, 320, 112], "Guy Vesten", "A fallen god wants followers", 31, { shape: "round", tint: "violet" }),
        "vesten", "Guy Vesten", [synopsis, 3], offer + " and Solaris description", "Vesten offers revenge. He needs someone who can serve him, and he holds out a place for Amri as a priestess."),
      mark(link("vesten", [904, 517], "violet", 6, { bend: "arc", via: [[1081, 507]], label: "Revenge", side: "below", size: 27 }),
        "revenge", "Vesten’s promise", synopsis, offer, "This time the god has something to offer Amri. Her loss makes revenge a powerful inducement."),
      mark(dot(1129, 732, 112, "violet", "ring"), "priestess", "A prospective priestess", synopsis, offer,
        "The offer would put Amri in service to a power greater than herself. The synopsis leaves her answer open."),
      words(1129, 744, "Priestess?", 34, "violet"),
      mark(card([66, 696, 409, 119], "City wood", "For boiling water and tending crops", 30, { shape: "page", tint: "gold" }),
        "wood", "Wood from the old city", 1, opening + " · fuel for the fields", "Scavenged wood might let the Rabbit boil water and irrigate crops. The camp scene gives no assurance her cart will make it home."),
      words(700, 884, "Who can answer a prayer?", 37, "red", "caption"),
    ]);
}

function balcony() {
  const extract = "Ginger Nuts of Horror · Enderby extract";
  const publisher = "Simon & Schuster · signed hardcover description";
  return reading("preaching-to-the-choir", "-balcony", "Beside Elena", [218, 111],
    "Start with Elena in the dark and follow her gaze down. The woman’s glance stops short of recognition. Only when Elena turns does she discover the observer beside her. The section shows lines of sight. The stair pitch and positions are schematic.", mark => [
      mark(card([491, 67, 334, 89], "A family summons", "The rule excludes partners", 30), "summons", "A summons to Enderby", 1, publisher,
        "The Enderboughs summon Ross to a gathering in a former monastery. Partners are ordinarily excluded."),
      mark(card([875, 67, 438, 89], "Ross invites Elena", "He wants her support", 30), "invitation", "Ross’s invitation", 1, publisher,
        "Ross asks Elena Mendes to come with him. His invitation gives no assurance that the rest of the family want her there."),
      cut(box(75, 211, 773, 270), "blue", "blue", 2),
      line([[75, 481], [850, 481]], 6),
      heading(462, 252, "The dark balcony", "blue"),
      figures(165, 477, 10, "violet"), figures(773, 477, 10, "teal", true),
      mark(card([214, 277, 208, 85], "Uncle Jas", "Elena turns", 30), "jas", "Uncle Jas beside Elena", 2,
        extract + " · in the shadows", "Elena turns. Uncle Jas is close enough to have watched her watching the others. He offers to show her back to Henry’s room."),
      mark(card([511, 277, 216, 85], "Elena", "Lost in the house", 33), "elena", "Elena Mendes", 2,
        extract + " · a different staircase", "She has lost her way. The stairs that lead down from the balcony are different from the ones she remembers climbing with Ross."),
      mark(link([219, 397], [712, 397], "red", 8, { label: "He sees her", size: 35 }), "watch", "Jas sees Elena", 2,
        extract + " · Elena turns", "When Elena turns, she finds the man who has seen her standing beside her. The light in the hall has drawn her attention away from her own level."),
      // The diagram compresses the distance between the two floors.
      line([[93, 499], [799, 499]], 2),
      line([[125, 503], ...times(11, i => [[125 + (i + 1) * 31, 503 + i * 28], [125 + (i + 1) * 31, 503 + (i + 1) * 28]]).flat()], 3),
      mark(card([72, 653, 183, 107], "A second flight", "Different from the stairs she remembers", 25), "stairs", "The earlier staircase", 2,
        extract + " · arrival remembered", "The landing makes her realise that the flight she climbed with Ross belongs to a different hall. The extract leaves the route between them obscure."),
      figures(523, 810, 9.5, "teal"),
      mark(link([769, 505], [523, 645], "teal", 4, { label: "She sees Gil", side: "left", size: 26 }),
        "gil", "Elena recognises Gil", 2, extract + " · movement below", "She thinks the four figures might be staff until she recognises Gil Enderbough among them. She can see him more clearly than she can identify the covered shape."),
      mark(link([1176, 622], [869, 435], "violet", 3, { line: "dashed", label: "Can she see Elena?", size: 24, side: "above" }),
        "glance", "The woman looks back", 2, extract + " · double doors", "Elena recognises the woman. The woman looks towards the balcony, but the darkness may conceal Elena from her."),
      mark(card([943, 254, 358, 105], "The woman looks up", "Recognition is uncertain", 30, { shape: "round", line: "dashed", tint: "violet" }),
        "woman", "The woman at the doors", 2, extract + " · the last glance", "The woman looks back just before the doors close. Elena cannot count on the shadows to hide her from everyone."),
      [606, 877].map(x => [circle(x, 789, 21, "ink", "ink", 3), circle(x, 789, 8, "ink", "paper", 2), line([[x, 733], [x, 765]], 4)]),
      line([[575, 733], [913, 733]], 6),
      mark(cut([[580, 729], [610, 708], [655, 704], [687, 682], [716, 702], [749, 697], [783, 676], [805, 703], [859, 710], [899, 729]],
        "gold", "gold", 3), "gurney", "The covered gurney", 2, extract + " · the angular outline",
        "The outline under the cloth suggests a body in a terrible position to the medical student. She cannot see what is under the cover."),
      line([[1110, 810], [1110, 777]], 4), line([[1110, 693], [1110, 646], [1132, 646]], 4),
      line([[1300, 809], [1300, 646], [1278, 646]], 4),
      mark(link([921, 732], [1252, 732], "gold", 3, { label: "Outside", labelAt: 0.29, size: 24 }), "doors", "The gurney goes out", 2, extract + " · Gil opens the doors",
        "Gil opens the double doors. The group gets the gurney outside before the woman looks back."),
      line([[70, 818], [700, 818], [1330, 818]], 5, "gold"),
      heading(738, 865, "The lit hall", "gold"),
      words(738, 908, "Four people wheel a covered gurney outside.", 25, "ink", "caption"),
    ], true);
}

const readings = [ironclads, aldebaran, lift, meeting, ogres, underhill, zone, hungry, balcony];

const [directory = "data", ...only] = process.argv.slice(2);
for (const make of readings) {
  const story = make();
  if (only.length && !only.includes(story.id)) continue;
  const { bytes, limit } = writeSheet(path.join(directory, story.id), story);
  if (bytes >= limit) throw Error(story.id + " exceeds its thumbnail budget");
  console.log(story.id, bytes);
}
