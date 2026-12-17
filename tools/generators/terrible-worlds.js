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

// Solaris ebook search locators. PT numbers are edition-specific, not print pages.
const passage = edition => (page, word) =>
  "https://books.google.com/books?id=" + edition + "&pg=PT" + page + "&vq=" + encodeURIComponent(word);

function ironclads() {
  const room = "StoryBundle · chapter 1 · London boardroom";
  const page = passage("rGc2DwAAQBAJ");
  // An enlarged view of the civilian shell frames the exchange of orders.
  const flank = (s, list) => list.map(([x, y]) => [232 + s * x, y]);
  return reading("terrible-worlds-ironclads", "", "One Ted outranks the other", [230, 110],
    "Read the red order across the boardroom. A polished shell stands opposite three men at attention. The hollow circle marks a missing man, a distinction that matters again at the castle. Below the floor, follow the search from left to right. The armour, castle and roof are schematic.", mark => [
      heading(635, 67, "England · 9 February"),
      mark(card([442, 79, 386, 75], "The crowd parts", "Near Reading · three Scions"), "reading", "The 203rd near Reading", 1,
        "StoryBundle · chapter 1 · arrival in England", "The 203rd lands in England. Franken squeezes closer to touch a Scion, even as the crowd gives way. Nothing identifies Jerome in that trio."),
      line([[861, 52], [861, 167]], 1),
      mark(dot(936, 110, 32, "red", "ring"), "jerome", "Jerome Speling", 1, room + " · three days missing",
        "Speling dates his cousin’s disappearance from the briefing. The suit stopped giving away Jerome’s position. Speling suspects capture, but he has no demand for ransom."),
      mark(card([981, 63, 355, 94], "Jerome is missing", "His cousin reports three days of silence"), "report", "A report from the front", 1, room,
        "For once, the family’s money and armour cannot tell them where their heir is. Speling wants his men to find Jerome or learn his fate."),
      // Uprights and lintels leave an extra-wide entrance for the armoured visitor.
      mark(cut(box(61, 190, 1278, 5), "blue"), "tower", "The glass and steel tower", 1,
        "StoryBundle · chapter 1 · transfer from Reading", "Ninety minutes after landing, the three get orders to fly to London. A car takes them along the Embankment past flood barriers. The meeting is at the top of a tower."),
      [79, 385, 1015, 1321].map(x => line([[x, 195], [x, 483]], 2, "blue")),
      [98, 1034].map(x => line([[x, 459], [x, 212], [x + 268, 212], [x + 268, 459]], 1.5, "blue")),
      heading(700, 237, "London · the boardroom"),
      mark(cut([[201, 246], [216, 230], [244, 230], [263, 246], [264, 278], [253, 294], [213, 294], [201, 278]], "gold", "paper", 3),
        "mask", "The head on the suit", 1, room + " · Speling enters", "Regan doubts the square jaw in front of him contains Speling’s own head. The expression he sees belongs to the suit. Even the smile can be part of the performance."),
      line([[209, 252], [225, 256], [232, 254], [239, 256], [255, 252]], 3, "gold"),
      line([[232, 255], [228, 267], [235, 268]], 1.5, "gold"),
      line([[221, 276], [231, 281], [244, 276]], 2, "gold"),
      cut([[202, 286], [232, 306], [263, 286], [276, 311], [232, 337], [188, 311]], "gold"),
      [-1, 1].map(s => [
        cut(flank(s, [[65, 347], [91, 341], [109, 363], [120, 414], [114, 447], [94, 450], [74, 414]]), "gold", "gold", 3),
        cut(flank(s, [[36, 292], [76, 292], [101, 312], [105, 343], [75, 352], [58, 345]]), "gold", "paper", 3),
        line(flank(s, [[48, 300], [73, 301], [92, 317], [94, 336]]), 2, "gold"),
        cut(flank(s, [[1, 335], [41, 299], [73, 334], [70, 375], [45, 389], [1, 378]]), "gold", "gold", 3),
        line(flank(s, [[10, 338], [40, 314], [62, 338]]), 2, "gold"),
        cut(flank(s, [[0, 388], [62, 398], [51, 450], [0, 458]]), "gold", "gold", 3),
        [405, 422, 439].map(y => line(flank(s, [[0, y], [46, y + 5]]), 2, "gold")),
        line(flank(s, [[85, 378], [100, 420]]), 2, "gold"),
      ]),
      mark(cut([[294, 312], [311, 312], [321, 332], [309, 341], [297, 332]], "gold", "gold", 2),
        "badge", "The unfamiliar logo", 1, room + " · shoulder insignia",
        "Regan looks where his own stripes would be and finds a company mark he cannot place. He takes the unfamiliarity itself as a sign of wealth. The shield here stands for that mark."),
      // The three figures stand at attention as the Scion enters.
      figures(1089, 474, 10.2, "teal"), figures(1168, 474, 11.1, "teal"), figures(1247, 474, 10.8, "teal"),
      mark(card([1040, 226, 256, 54], "At attention", undefined, 27, { tint: "teal" }), "attention", "Regan, Franken and Sturgeon", 1,
        room + " · rank in the doorway", "Regan calls his men to attention as the Scion enters, but all three are already rising. The soldiers recognise the authority of the suit before they learn the man’s name."),
      mark(cut(arrow([[431, 341], [959, 341]], { tail: 75, neck: 75, head: 158, length: 95 }), "red", "red", 5),
        "order", "A favour becomes an order", 1, room + " · Regan’s account of rank",
        "Any Scion outranks an ordinary soldier. One Ted phrases the search as a favour to his family. The other knows his men will have to go."),
      words(645, 354, "Find my cousin", 47, "red"),
      mark(link([959, 448], [431, 448], "teal", 2, { label: "Why these three?", side: "above", size: 25 }), "why", "Who else could go?", 1, room + " · choice of team",
        "Speling praises the three soldiers’ record and proposes a covert mission. Regan suspects the Scions are afraid the same thing might happen to their own suits."),
      mark(cut(box(61, 480, 1278, 6), "blue"), "floor", "A reinforced floor", 1, room + " · peacetime armour",
        "The boardroom itself bears the cost of the Scions’ protection. Regan describes the extra width of the doors and the strength of the floors needed for men like Speling in armour."),
      mark(card([56, 494, 352, 84], "Ted Speling", "Scion · no handshake", 36), "speling", "Ted Speling", 1, room + " · introductions",
        "Speling points out that they share a name. He offers no hand. Regan has already called his men to attention."),
      mark(card([992, 494, 352, 84], "Ted Regan", "Sergeant · already agreeing", 36), "regan", "Sergeant Ted Regan", 1, room + " · the request",
        "Regan likes the sound of a paying job. He is already saying yes when Sturgeon asks why the shell failed to protect Jerome."),
      mark(card([417, 498, 274, 77], "Speling’s reason", "A proven team", 25, { shape: "page", tint: "gold" }),
        "praise", "Speling’s recommendation", 1, room + " · commendations", "The Scion lists the soldiers’ successes. In Regan’s telling he leaves out the times they got into trouble."),
      mark(card([708, 498, 274, 77], "Regan’s suspicion", "Fear for the other suits", 25, { shape: "page", tint: "teal" }),
        "fear", "Regan’s unasked question", 1, room + " · the imagined answer", "Why send ordinary men when Scions have the best armour? The answer about fear is the one Regan imagines his namesake withholding."),
      line([[62, 600], [1338, 600]], 2),
      mark(card([485, 604, 430, 50], "Sweden · the search", undefined, 24), "sweden", "The Swedish campaign", [2, page(17, "Sweden")],
        "Revolutions · Ironclads synopsis and Solaris · PT17 · the maps", "The author places the disappearance during the US incursion into Sweden. Regan separates the fighting in Sweden from the uncertainty beyond the Finnish border."),
      mark(card([66, 660, 306, 92], "Two hours later", "The three fly out", 29, { shape: "round", tint: "teal" }),
        "departure", "The three leave the 203rd", 1, "StoryBundle · chapter 1 · flight towards the fighting", "Within two hours of the briefing the three are on a plane with new equipment. The company gets its search party."),
      mark(card([66, 779, 306, 92], "Two more join", "Lawes and Cormoran", 27), "recruits", "The team grows", page(18, "Lawes"),
        "Solaris · PT18 · the two arrivals", "The covert team chosen in London acquires two new members. Regan notices the distance Lawes and Cormoran keep from one another."),
      // Broken walls and a window for the drone. The ring repeats the missing-man key.
      mark(cut([[464, 759], [464, 674], [482, 667], [490, 676], [503, 670], [509, 686], [516, 680], [524, 713],
        [569, 704], [579, 691], [597, 701], [609, 678], [626, 672], [643, 681], [643, 759]], "ink", "ink", 2.5),
        "castle", "The ruined castle", [page(69, "castle"), page(70, "castle")], "Solaris · PT69–70 · restaurant and window",
        "A road separates the castle from a bombed restaurant and car park. A drone slips through the gap left by a window and takes one picture. The party can see inside before they go in."),
      [481, 614].map(x => cut([[x, 711], [x + 7, 703], [x + 14, 711], [x + 14, 734], [x, 734]], "ink", "paper")),
      mark(dot(552, 736, 16, "red", "ring"), "shell", "An absent occupant", [page(79, "Jerome"), page(109, "shell")],
        "Solaris · PT79 · a tap on the armour and PT109 · Jerome’s explanation", "A captor taps the chest of Jerome’s abandoned suit. Regan imagines a prison or interrogation room. Later Jerome tells him he left the armour because it could be tracked."),
      mark(card([406, 777, 294, 94], "Lawes waits", "LMK guns cover the party", 27), "ambush", "The castle trap", page(78, "Lawes"),
        "Solaris · PT78 · Lawes on the radio", "Lawes’s voice guides the party in. When they reach him, he is already with the armed LMK soldiers waiting for them."),
      mark(link([378, 712], [448, 712], "teal", 3), "guide", "A new guide", page(67, "Viina"), "Solaris · PT67 · Sturgeon translates Viina",
        "Sturgeon renders Viina’s invitation to search for someone. Even the word he takes to mean Scion is a tentative translation."),
      mark(link([658, 712], [726, 712], "teal", 3), "escape", "The escape from LMK", [page(84, "Sweden"), page(85, "Franken")],
        "Solaris · PT84–85 · the armoured car", "Regan carries Viina. Franken spends his ammunition covering them, Sturgeon takes the wheel and Cormoran is busy with the open case. Saving the searchers now takes the whole group."),
      mark(card([740, 661, 252, 94], "Jerome speaks", "Too easy to track", 26, { shape: "page", tint: "red" }),
        "answer", "A deliberate separation", page(109, "shell"), "Solaris · PT109 · the old shell", "The man reported missing in London can now answer Regan in person. Finding his discarded armour had told the soldiers little about what he wanted."),
      mark(card([723, 777, 286, 94], "The new shell", "It kept a record", 27), "record", "The suit that remembers", page(112, "shell"),
        "Solaris · PT112 · the recording", "Jerome kept his new armour running in reserve. In doing so he also kept a record of his actions. Franken is the first to feel his anger."),
      mark(link([1006, 712], [1079, 712], "red", 3), "clash", "The order changes sides", [page(123, "Jodorowsky"), page(124, "roof")],
        "Solaris · PT123–124 · the gunship and the roof", "Cormoran says she asked the pilot to fire on Jerome. Franken races at the very Scion the team was sent to recover and grapples him on the roof."),
      mark(card([1091, 661, 242, 94], "Two fall", "Franken and Jerome", 28, { shape: "round", tint: "red" }),
        "fall", "The cost of the search", page(126, "fell"), "Solaris · PT126 · Regan awaits repatriation", "Regan thinks about the broken building below the pair. He can speculate about a survivor, but he cannot say what became of the men who fell."),
      mark(card([1072, 777, 271, 94], "Viina’s silence", "Back to Finland", 27), "finland", "The unanswered look", page(127, "Viina"),
        "Solaris · PT127 · final flight", "Regan is airborne again. He cannot ask what Viina’s expression meant. She has taken the answer back to Finland."),
      { mark: "key", at: [244, 891], size: 19, columns: 3, width: 325, items: [
        { text: "Absent Scion", shape: "ring", tint: "red" },
        { text: "Search for Jerome", line: "solid", arrow: true, tint: "teal" },
        { text: "Orders and gunfire", line: "solid", arrow: true, tint: "red" },
      ] },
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
  const page = passage("GFeGDwAAQBAJ");
  const chapter = "Solaris · chapter 1";
  return reading("walking-to-aldebaran", "-crypts", "A border drawn in fire", [700, 113],
    "Read the same torch twice. Gary’s chest and the flame register a change where his eyes find no line. The corridor repeats across a blank seam. Its dimensions and the size of each flame are illustrative. Below the passage, a second act of reading turns on marks on a wrapper.", mark => [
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
      mark(card([66, 568, 229, 103], "Twelve legs", "Food and fuel", 29), "fuel", "The carcass at camp", 1,
        chapter + " · campfire", "Gary scavenges both a meal and material for the torch. The names Clive and Clivus in his notebook are his own inventions."),
      mark(card([1106, 567, 232, 112], "Carbon monoxide", "Danger in richer air", 24, { shape: "box", tint: "red", line: "double", weight: 2 }),
        "danger", "The danger in richer air", 1, chapter + " · beyond the flare", "Even in the richer atmosphere Gary has to reckon with carbon monoxide from the burning torch."),
      heading(700, 781, "The Iron Hunchback", "gold"),
      { mark: "key", at: [120, 766], size: 19, columns: 1, items: [
        { text: "Signs of contact", line: "solid", arrow: true, tint: "gold" },
      ] },
      { mark: "key", at: [1051, 766], size: 19, columns: 1, items: [
        { text: "Threat and injury", line: "solid", arrow: true, tint: "red" },
      ] },
      mark(card([52, 807, 242, 99], "A wrapper", "Danish in biro", 27, { shape: "page", tint: "gold" }), "wrapper", "The writing on the wrapper",
        [page(64, "wrapper"), page(65, "wrapper")], "Solaris · PT64–65 · the food bar",
        "Gary spots an ESA logo and a handwritten addition in Danish among the printed languages. The scrap suggests human contact. The violent scene he imagines is his own invention."),
      mark(link([303, 853], [389, 853], "gold", 3), "recognition", "Back at the entrance", page(115, "Mother"),
        "Solaris · PT115 · the entrance and exit", "Gary recognises the eye of the Frog God, the entrance to the Crypts. For the first time in this sequence his turn round a corner brings him back to the starting point."),
      mark(card([396, 807, 258, 99], "A handover", "A device changes hands", 27), "exchange", "A different reading", page(118, "hunchback"),
        "Solaris · PT118 · the unfinished device", "The Hunchback gives a device to one of Gary’s former companions. Perhaps it has been helping the very people Gary imagined it killing."),
      mark(link([663, 853], [749, 853], "red", 3), "prey", "Which one is dangerous?", page(119, "hunchback"),
        "Solaris · PT119 · an obstacle to Gary", "The Hunchback stands between Gary and the humans. Gary resents the barrier and calls the people on the other side his prey."),
      mark(card([752, 807, 244, 99], "The struggle", "Gary loses an arm", 27), "wound", "The cost of a fight", page(121, "monsters"),
        "Solaris · PT121 · the grip tightens", "The mechanical grip tears an arm away. The narrator who set out to explain how he survives monsters now includes himself among them."),
      mark(link([998, 853], [1081, 853], "red", 3), "breath", "Another failing breath", page(121, "Toto"),
        "Solaris · PT121 · the injured lung", "At the first crossing, the difficulty lay in the air. Now Gary describes a torn lung and a failing body. He still addresses Toto."),
      mark(card([1087, 807, 254, 99], "A last appeal", "Mother, avenge me", 27, { shape: "round", tint: "red" }),
        "mother", "The call to Mother", page(122, "help"), "Solaris · PT122 · the closing appeal",
        "Gary gives up on rescue arriving in time. He calls for Mother to wake and pursue his attackers. The call alone cannot tell us whether she hears him."),
    ], true);
}

function lift() {
  const page = passage("ndrQDwAAQBAJ");
  const chapter = "Solaris · chapter 1";
  const synopsis = "Revolutions · Mao, Lupe and Hotep";
  return reading("firewalkers", "-lift", "Who pays for the lift?", [246, 121],
    "Passengers pay to go up. Mao reads a different direction in what he stands to earn. The large arrows compare prospects, with no common distance scale. Select the pay offer for Mao’s guess. Read the lower strip separately to follow the crew beyond the briefing.", mark => [
      // Opposing costs meet at the foot of the lift. The dashed extension
      // belongs to Mao's deduction and appears with the selection.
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
      { mark: "key", at: [492, 187], columns: 3, size: 17, width: 290, items: [
        { text: "A fare to orbit", tint: "blue", line: "solid", arrow: true },
        { text: "A paid repair", tint: "red", line: "solid", arrow: true },
        { text: "Mao’s deduction", tint: "red", line: "dashed", arrow: true },
      ] },
      line([[476, 220], [1310, 220]], 1),
      mark(card([882, 264, 418, 110], "The pay offer", "Double-triple · why so much?", 38, { shape: "round", tint: "red", weight: 3 }),
        "pay", "The unusually high fee", [1, page(10, "Estate")], chapter + " · the offer and PT10 · the rate", "Attah repeats the rate without bargaining. The size of the payment makes Mao suspect the assignment will take them south to the Estate. He can guess at the destination before he knows it."),
      mark(card([100, 697, 361, 112], "Equatorial lift", "Who gets to leave?", 31, { shape: "box", tint: "ink", weight: 3 }),
        "station", "At the equatorial lift", 3, synopsis, "The lift depends on repairs. The passengers’ escape requires sending someone into the heat they want to leave behind."),
      mark(cut(arrow([[476, 752], [965, 752]], { tail: 66, neck: 66, head: 150, length: 103 }), "red", "red", 4),
        "repairs", "A crew goes into the heat", 3, synopsis, "The author sends the repair workers out into dangerous heat. The job keeps the route to orbit open."),
      words(670, 765, "Repairs", 38, "red"),
      heading(684, 471, "Extreme heat", "red"),
      mark(card([989, 532, 291, 97], "Old solar fields", "Built to serve the Estate", 25), "original", "The old demand for power", page(21, "Estate"),
        "Solaris · PT21 · the original research compound", "The largest share of the fields lies farther inland. They were built for the research compound that developed the technology of the Anchor and the spaceships."),
      line([[1006, 398], [974, 398], [974, 653], [1006, 653]], 2, "orange", "dashed"),
      line([[1262, 398], [1294, 398], [1294, 653], [1262, 653]], 2, "orange", "dashed"),
      rays(684, 622, 72, 72, 19, "orange", 221, 327),
      cut(arc(684, 622, 63, 63, 180, 360, 26), "orange", "gold", 3),
      times(3, i => line(times(43, j => [485 + j * 10, 636 + i * 13 + 3 * Math.cos(j / 2)]), 2, "orange")),
      mark(card([999, 682, 327, 133], "South?", "Mao’s guess", 41, { shape: "box", line: "dashed", tint: "orange", weight: 2 }),
        "south", "A southern job?", 1, chapter + " · the size of the fee", "The briefing leaves open whether Mao’s team will reach the Estate. His clue is the money."),
      mark(link("pay", "original", "red", 3, { line: "dashed", label: "The Estate?", size: 30, onFocus: "pay" }),
        "estate", "The Estate?", 1, chapter + " · the size of the fee", "Mao reads the offer as a warning about a possible destination to the south. His crew has yet to make the trip."),
      // The missing cells in the panels contrast the records with the ground.
      [493, 778].map((x, i) => [
        mark(cut([[x, 519], [x + 119, 519], [x + 96, 604], [x - 23, 604]], "blue", i ? "paper" : "blue"),
          i ? "stripped" : "fields", i ? "Where the panels went" : "Hotep navigates", i ? page(49, "solar") : page(46, "solar"),
          i ? "Solaris · PT49 · the Grand Celeste’s records" : "Solaris · PT46 · solar fields",
          i ? "The Grand Celeste still counts some sites as solar fields. The crew finds whole stretches stripped bare. The gap between the records and the ground is more than a few missing panels."
            : "Hotep navigates in country where even the huge arrays are easy to lose. Power once used to make life in the desert comfortable is supposed to flow to Ankara Achouka."),
        [1, 2, 3].map(j => line([[x + j * 30, 519], [x + j * 30 - 23, 604]], 1.5, "blue", i ? "dashed" : "solid")),
        [1, 2].map(j => line([[x - j * 7.6, 519 + j * 28], [x + 119 - j * 7.6, 519 + j * 28]], 1.5, "blue", i ? "dashed" : "solid")),
        line([[x + 44, 604], [x + 44, 620]], 3, "blue"), line([[x + 20, 620], [x + 68, 620]], 3, "blue"),
      ]),
      words(532, 504, "Solar fields", 21, "blue", "caption"),
      words(837, 504, "Bare sites", 21, "blue", "caption"),
      mark(card([62, 492, 147, 160], "Power", "From the desert", 24, { tint: "blue" }), "power", "A question of power", page(76, "power"),
        "Solaris · PT76 · the argument over the grid", "Restoring air conditioning to the Roach Hotel might satisfy the terms of a paid job. Hotep still wants to understand what is drawing the power."),
      line([[57, 837], [1338, 837]], 1, "teal"),
      mark(card([61, 847, 254, 72], "At the Estate", "A small white dome", 26), "arrival", "What they find", [page(97, "Estate"), page(122, "Estate")],
        "Solaris · PT97 · the dome and PT122 · the outer shell", "The dome looks surprisingly small alongside the protein farms. Much later, at its outer shell, a clinging insect strikes Mao. His suspicion at the hotel has become a place he can touch."),
      mark(link([315, 880], [393, 880], "teal", 3), "swarm", "Through the noise", page(123, "Estate"),
        "Solaris · PT123 · inside the Estate", "Wings fill the Estate with a helicopter sound. A piercing noise cuts through it, so loud that Mao clamps his hands to his ears."),
      mark(card([396, 847, 268, 72], "North again", "Hotep watches her goggles", 26), "north", "The return drive", page(130, "Mao"),
        "Solaris · PT130 · after the drive north", "Hotep has barely spoken on the northward journey. Mao keeps the engine running as Lupé works on the door."),
      mark(link([672, 880], [747, 880], "teal", 3), "crowd", "The field at the hotel", page(137, "hotel"),
        "Solaris · PT137 · Achouka gathers", "Residents assemble in the hotel and outside on the field. Some have firearms. Others have no more than a length of wood."),
      mark(card([752, 847, 242, 72], "A car descends", "The field waits", 25), "descent", "The lift in reverse", page(138, "elevator"),
        "Solaris · PT138 · the descending car", "The elevator takes so long to come down that a festive mood overtakes the waiting crowd. The direction of their hopes has reversed since the motorcade arrived."),
      mark(link([1001, 880], [1070, 880], "teal", 3), "ai", "An abandoned intelligence", [page(139, "Aime-Li"), page(139, "AI")],
        "Solaris · PT139 · Aime-Li and the staterooms", "Aime-Li has been active through generations of neglect. The makers thought they had shut it down or cut it off. Mao cannot forget the carnage the robots left in the staterooms."),
      mark(card([1073, 847, 269, 72], "Lupé’s answer", "Aime-Li was building", 26), "building", "What won Lupé over", [page(140, "Estate"), page(140, "building")],
        "Solaris · PT140 · Mao asks about the Estate", "Mao remembers enormous insects and imitations of people. Lupé sees an attempt to build a society or an ecosystem capable of sustaining itself. The rate of pay cannot explain that allegiance."),

    ]);
}

function meeting() {
  const page = passage("msAKEAAAQBAJ");
  const claims = "Destinations · the veteran’s account of the Causality War";
  return reading("one-day-all-this-will-be-yours", "-meeting", "A crowded witness", [237, 118],
    "The farmer, the man who takes the vow and the veteran who remembers the meeting all speak as one. The repeated outlines suggest an overlap of selves. The text supplies no roll call. The violet links follow his account. The lower row shows other people acting on his future.", mark => [
      mark(card([493, 53, 359, 104], "Who started it?", "He says nobody remembers", 30, { shape: "page", line: "dashed" }),
        "start", "The war’s beginnings", 1, claims, "The veteran says that nobody can remember how the war began. He offers no second witness to that loss."),
      mark(card([941, 53, 373, 104], "Who ended it?", "He takes the credit", 30, { shape: "page", tint: "violet" }),
        "end", "The end of the Causality War", 1, claims, "The man who denies anyone knowledge of the beginning speaks with remarkable confidence about his own part in the end."),
      line([[62, 199], [700, 199], [1338, 199]], 1),
      { mark: "key", at: [617, 241], columns: 1, size: 17, items: [
        { text: "Many selves", tint: "violet", line: "solid" },
        { text: "One account", tint: "red", line: "solid", arrow: true },
      ] },
      heading(344, 266, "In the room · PT93"),
      heading(1083, 266, "In the telling"),
      oval(344, 462, 259, 154, "violet", "paper", 2),
      oval(344, 462, 246, 141, "violet", "violet", 1),
      [222, 283, 344, 405, 466].map((x, i) => figures(x, 547, i === 2 ? 13.5 : 12, i === 2 ? "red" : "violet")),
      line([[192, 552], [496, 552]], 3, "violet"),
      words(344, 652, "Several selves", 31, "violet"),
      times(4, i => line(smooth([[619, 370 + i * 57], [721, 424 + i * 22], [807, 458]]), 2, "violet")),
      mark(link([808, 458], [906, 458], "red", 7), "voice", "A single voice", [1, 4], "Destinations · the war and Google Books · PT93",
        "The veteran can fill a room with versions of himself. Every one of them reaches us in his recollection. The gathering adds no independent voice to his claim."),
      circle(1092, 458, 142, "red", "paper", 6),
      rays(1092, 458, 154, 154, 36, "red"),
      words(1092, 456, "I", 60, "red"),
      words(1092, 518, "One witness", 31, "red"),
      mark(card([971, 677, 352, 89], "PT93 · Staff meeting", "His sense of responsibility grows", 28, { shape: "round", tint: "violet" }),
        "meeting", "The veteran meets himself", 4, "Google Books · PT93 · staff meeting",
        "He remembers versions of himself at the same meeting. The more he sees of himself there, the more responsible he feels. Guilt and sole credit are different claims."),
      mark(card([79, 677, 345, 89], "At the farm", "A tractor from 1962", 28, { shape: "round", tint: "ink" }),
        "tractor", "The tractor trip", [2, page(5, "tractor")], "StoryBundle · opening at the farm and Solaris · PT5 · Soviet barn", "A trip to a Soviet barn in 1962 gives him the tractor he needs. Time travel can stock a farm without settling who ended a war."),
      mark(card([523, 677, 345, 89], "PT72 · The vow", "He will prevent another war", 28, { shape: "round", tint: "violet" }),
        "vow", "The veteran’s vow", 3, "Google Books · PT72 · the vow", "He undertakes to prevent a repetition of the catastrophe. His intention tells us how he sees his duty now."),
      mark(link("tractor", "vow", "violet", 2), "read", "From a machine to a promise", [2, 3], "StoryBundle · opening and Google Books · PT72",
        "The tractor comes first in the telling. The later vow describes what the farmer thinks he can do with his power over time."),
      mark(link("vow", "meeting", "violet", 2), "recall", "An earlier meeting recalled later", [3, 4],
        "Google Books · PT72 and PT93", "Read the vow before the recollection. The memory turns a question about the cause of the war back on the man telling it."),
      heading(700, 809, "A different question · who controls tomorrow?", "teal"),
      line([[64, 803], [397, 803]], 1, "teal"), line([[1003, 803], [1338, 803]], 1, "teal"),
      mark(card([56, 835, 264, 76], "Grandfather?", "Weldon and Smantha", 26), "descendants", "A claim from the future",
        [page(44, "grandfather"), page(51, "grandfather")], "Solaris · PT44 and PT51 · the family claim",
        "The visitors address the veteran as their grandfather. In the future he learns they mean an ancestor many generations back. Their whole society depends on an event he could still prevent."),
      mark(link([321, 873], [392, 873], "teal", 3), "refusal", "The grandfather paradox in reverse", page(53, "grandfather"),
        "Solaris · PT53 · the resolution", "Seeing the future family gives him an idea. He can try to prevent that future simply by refusing to have children."),
      mark(card([397, 835, 250, 76], "Zoe and the farmer", "One last ride", 24), "ride", "Rivals on the Speedster", page(111, "farm"),
        "Solaris · PT111 · the farm circuit", "The man who has been trying to kill Zoe now gives her a ride around the farm. She steadies herself with a hand on his shoulder. Miffly keeps them company."),
      mark(link([654, 873], [731, 873], "teal", 3), "shard", "A narrow opportunity", [page(113, "hear"), page(121, "bomb")],
        "Solaris · PT113 and PT121 · the fifty-eight seconds", "The pair plan to raid a surviving scrap of time. When the visitors confront them, the veteran realises who got to the last Causality Bomb first."),
      mark(card([738, 835, 261, 76], "The visitors act", "A bomb set for Now", 26), "bomb", "The target is a moment",
        [page(122, "Weldon"), page(123, "bomb")], "Solaris · PT122–123 · the bomb’s setting", "Weldon and Smantha say they have planted and set the bomb. Now means the veteran’s chosen stretch of time at the edge of the old devastation."),
      mark(link([1002, 873], [1073, 873], "red", 3), "target", "The end of the refuge?", page(123, "house"),
        "Solaris · PT123 · what the veteran expects to lose", "He sees what the threat means for the house, fields and robots he has collected. His refuge depends on a moment other people know how to reach."),
      mark(card([1077, 835, 264, 76], "They get out", "The bomb goes off", 25, { shape: "page", tint: "red" }),
        "escape", "A change of pronoun", page(125, "tomorrow"), "Solaris · PT125 · last lines",
        "The man who claims sole credit for ending the war reports this escape in the plural. He puts it before the blast. He gives no account of the world that follows."),

    ]);
}

function ogres() {
  const page = passage("QLU8EAAAQBAJ");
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
    "Two speakers assign Torquell a future. Only Sir Peter’s plan requires the sons to repeat their fathers’ bargain. The roofs and key symbolise the village and the landlord. A jagged cut through a plate marks the blow in the kitchen. In the lower row the folding table at a later feast recalls the first kitchen. The servant clearing it has a third future in mind for Torquell.", mark => [
      heading(703, 71, "The narrator’s promise", "teal"),
      mark(card([490, 94, 432, 79], "Torquell will be a hero", "Before the introductions", 32), "hero", "The narrator’s hero", 1, opening + " · opening address",
        "Before we know what Torquell will do, the narrator gives him a hero’s part. The act that makes him a poor candidate for headman might suit that part very well."),
      mark(link("hero", [1312, 176], "teal", 4, { bend: "arc", via: [[1112, 98]], line: "dashed", label: "Still possible", size: 25, side: "above" }),
        "promise", "A future still open", 1, opening + " · the first turning point", "Nothing in the kitchen rules out the narrator’s prediction. The preview ends before we can judge what sort of hero he will make."),
      line([[56, 198], [1344, 198]], 1, "gold"),
      cottage(165, 250, 26), cottage(236, 242, 35), cottage(307, 250, 26),
      line([[112, 274], [360, 274]], 3, "gold"),
      mark(card([113, 278, 245, 48], "The village", undefined, 24, { tint: "gold" }), "camp", "Roben’s hungry band", 1,
        opening + " · the woodland camp", "The outlaws and deer stocked for hunting compete for food. The seven outlaws in camp are a count of one encounter with a changing band. The village feast will feed a different group."),
      cut([[1109, 234], [1264, 234], [1264, 246], [1257, 246], [1257, 270], [1246, 270],
        [1246, 258], [1234, 258], [1234, 270], [1222, 270], [1222, 246], [1109, 246]], "gold"),
      circle(1088, 240, 28, "gold", "gold", 3), circle(1088, 240, 17, "gold", "paper"),
      cut(box(1120, 228, 10, 24), "gold"), cut(box(1201, 228, 10, 24), "gold"),
      mark(card([1040, 278, 245, 48], "The landlord", undefined, 24, { tint: "gold" }), "game", "The motorcade’s cargo", 1,
        opening + " · the returning hunt", "A doe and buck travel back with the motorcade. Meat reserved for the landlord’s party brings the inequality of the forest into the headman’s kitchen."),
      words(700, 257, "Sir Peter’s plan", 37, "gold"),
      { mark: "key", at: [456, 295], size: 20, columns: 2, width: 242, items: [
        { text: "The fathers", line: "solid", tint: "gold" },
        { text: "The sons’ future?", line: "dashed", tint: "gold" },
      ] },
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
      mark(cut([[270, 735], [295, 723], [361, 723], [361, 726], [303, 730], [303, 734],
        [361, 737], [361, 741], [303, 744], [303, 748], [361, 752], [361, 755], [295, 755], [270, 743],
        ...arc(118, 739, 12, 9, 90, 270)], "red"), "first-feast", "A kitchen recalled", [1, page(116, "food")],
        "StoryBundle · the kitchen and Solaris · PT116 · cold boxes", "At the later meeting the servants unpack hampers and cold boxes. The sight takes Torquell straight back to preparing an earlier feast in his village kitchen."),
      cut([[1101, 735], ...arc(1282, 739, 12, 9, -90, 90), [1101, 743]], "red"),
      mark(oval(1075, 739, 43, 24, "red", "red", 2.5), "second-feast", "A feast of two", page(116, "Minith"),
        "Solaris · PT116 · laying the folding table", "Isadora has set a table large enough for two ogres. Minith returns to her mistress. Torquell is about to hear an offer that would change which side of the table he belongs on."),
      line(arc(1075, 739, 33, 16, 170, 310, 12), 1.5, "red"),
      words(700, 754, "Torquell strikes Gerald", 41, "red"),
      words(700, 798, "He runs to find his father.", 26, "red", "caption"),
      mark(card([54, 650, 365, 63], "The first feast", "Game for Sir Peter", 24),
        "kitchen", "The venison in the kitchen", 1, opening + " · Sir Peter’s feast",
        "The hunters bring the prizes home. A feast which should display Sir Peter’s command of the village becomes the occasion for a blow against his heir."),
      mark(card([982, 650, 365, 63], "The last feast", "An offer from Isadora", 24),
        "terms", "A lordship for a rebel", page(124, "revolution"), "Solaris · PT124 · terms of settlement",
        "Isadora suggests he keep his conquests by becoming a squire. The landlord’s son would have had a servant. The masters would now tolerate Torquell becoming a landlord himself."),
      line([[62, 817], [1338, 817]], 1, "teal"),
      mark(card([57, 835, 196, 77], "Flight", "From Sir Peter", 26), "flight", "Flight from the village", [2, page(19, "father")],
        "Revolutions · Torquell’s flight and Solaris · PT19 · his father’s orders", "His father says he must be gone before the landlord comes to complain. Torquell leaves, as the author’s account of the flight anticipates."),
      mark(link([257, 873], [312, 873], "teal", 3), "library", "An education in service", [page(65, "blood"), page(69, "Torquell")],
        "Solaris · PT65 · the library and PT69 · the dead deer", "Torquell works his way through Isadora’s library with help from the staff. A dead deer returns to mind when he hears about genetic changes meant to limit what people consume."),
      mark(card([321, 835, 227, 77], "Revolution", "A general in medals", 26),
        "revolution", "A critic looks back", [4, page(116, "Torquell"), page(124, "I")],
        "Camestros Felapton · Ogres and Solaris · PT116 and PT124 · the general", "The critic links the opening promise to Torquell’s leadership. Isadora greets a general wearing stolen medals. Torquell himself describes leading a revolt against the masters."),
      mark(link([553, 873], [609, 873], "teal", 3), "choice", "Victory or betrayal?", [page(126, "betrayal"), page(126, "say")],
        "Solaris · PT126 · imagining the announcement", "Torquell trusts Isadora. Even as he recognises a betrayal in her terms, he rehearses how he might present them to his lieutenants as a victory."),
      // The folding table links the two meals. Its place settings bracket an empty space.
      mark(cut(box(629, 865, 141, 9), "red", "red", 2), "table", "A death at the feast", page(127, "die"),
        "Solaris · PT127 · the servant speaks", "A servant reports watching Torquell die, then clearing the table with the others. Someone else will now decide what his followers hear about the meeting."),
      line([[643, 874], [742, 907]], 3, "red"), line([[757, 874], [658, 907]], 3, "red"),
      [654, 745].map(x => [
        cut([[x - 12, 833], [x + 12, 833], [x + 9, 846], [x, 851], [x - 9, 846]], "red"),
        line([[x, 851], [x, 862]], 2, "red"), line([[x - 8, 862], [x + 8, 862]], 2, "red"),
      ]),
      mark(link([790, 873], [843, 873], "teal", 3), "books", "Who placed the books?", [page(127, "hate"), page(127, "army")],
        "Solaris · PT127 · the concealed preparations", "The narrator claims to have arranged the books that reached Torquell and prepared Bradwell and the other soldiers for action. The education the hero took for his own had a second author."),
      mark(card([849, 835, 223, 77], "A martyr", "The servant’s story", 26, { shape: "page", tint: "teal" }),
        "martyr", "Who will make a hero?", [page(127, "feast"), page(127, "truth")],
        "Solaris · PT127 · the message to the followers", "The narrator plans to announce a murdered hero and call on his people to rise. The opening promise now reads as a declaration of intent. The man who might agree to a settlement can no longer object."),
      mark(link([1076, 873], [1129, 873], "teal", 3), "organising", "The factory organisers", page(128, "I"),
        "Solaris · PT128 · the shop stewards", "The speaker describes discussing strikes and slowdowns with the factory stewards. Torquell could become a figurehead because others had prepared the ground."),
      mark(card([1134, 835, 213, 77], "An uprising?", "The final vow", 25), "vow", "An ending still to come", page(128, "truth"),
        "Solaris · PT128 · closing promise", "The speaker vows to go on teaching and setting fires until no masters remain. That ambition belongs to the survivors. The closing words cannot show a world in which they have already won."),
    ]);
}

function underhill() {
  const page = passage("9VicEAAAQBAJ");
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
    "Follow the straight family line down four generations. The curved arrow carries stories from mother to daughter. The arrow in the prop chest shows the order the crew chooses. The chest holds four documents. Compare the display set up for Harry with the books he proposes to make after his own adventure.", mark => [
      mark(cut([[894, 190], [858, 74], [933, 126], [1002, 55], [1071, 126], [1146, 74], [1110, 190]], "gold", "gold", 4),
        "crown", "A hope of royal descent", 1, opening, "Surrounded by Underhill memorabilia, Harry expects a royal discovery. The crew can produce a record of a claim to royalty."),
      mark(card([494, 54, 310, 61], "1973 · Animation", "Stills behind Harry", 24, { shape: "page", tint: "violet" }),
        "stills", "A backdrop prepared for Harry", 1, opening + " · first editions and stills",
        "The display includes faded first editions and stills from the 1973 animation. Harry can talk about his grandmother for the cameras against a history of how others have adapted Underhill."),
      mark(card([494, 136, 310, 61], "1987 · Stop-motion", "A puppet from Poland", 24, { shape: "page", tint: "violet" }),
        "puppet", "A souvenir from the Polish film", 1, opening + " · the puppet",
        "The puppet from the Polish stop-motion film has haunted Harry’s dreams. Long before the crew spring their surprise, the familiar props have a private meaning for him."),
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
      mark(card([474, 568, 208, 75], "Underhill", "Stories for Magda", 26, { tint: "violet" }),
        "playmates", "A later account of Devaty’s gift", page(149, "Devaty"), "Solaris · PT149 · the co-creator",
        "Harry calls Devaty a co-creator and says she meant the beings of Underhill to be her daughter’s companions. The woman in the asylum records has become a maker of worlds in his account."),
      // A recording light and a lens at Harry’s level point at the prop chest.
      cut([[611, 750], [660, 726], [660, 817], [611, 793]], "red"),
      cut(box(503, 724, 107, 95), "red", "paper", 3),
      cut(box(517, 699, 42, 25), "red"),
      line([[540, 724], [540, 699]], 1.5, "red"),
      cut(box(488, 741, 15, 31), "red"),
      dot(587, 746, 8, "red"),
      [778, 789, 800].map(y => line([[520, y], [558, y]], 2.5, "red")),
      mark(card([475, 828, 191, 74], "On camera", "Harry’s reaction", 24, { tint: "red" }),
        "reaction", "No chance to rehearse", 1, opening + " · opening the box",
        "Margot Lorne’s crew hand him the box to open for himself. Harry thinks they are laughing at him. His anger is on camera before he can turn the disclosure into a story of his own."),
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
      heading(1002, 369, "The crew’s running order", "red"),
      mark(card([751, 392, 223, 83], "1 · Admission", "8 January 1916", 23, { shape: "page", tint: "ink" }),
        "admission", "The admission notice", 1, opening + " · London County Asylum",
        "The papers first place a pregnant woman named Devaty Svoboda at the asylum. The date records her arrival. Her place of origin remains a question."),
      mark(card([1031, 392, 223, 83], "2 · Treatment", "The reports", 23, { shape: "page", tint: "ink" }),
        "treatment", "The treatment reports", 1, opening + " · the order inside the chest",
        "The treatment reports follow the admission notice. Seeing medical paperwork before hearing about a queen changes the kind of evidence Harry expects to find."),
      mark(link("admission", "treatment", "ink", 2), "reports", "From admission to treatment", 1,
        opening + " · arranged documents", "The presenters have chosen a chronology of care for the beginning of the reveal. The claim to royalty comes later."),
      mark(card([761, 518, 481, 85], "3 · Doctor’s notes", "Devaty claims to be Queen of Fairyland", 31, { shape: "page", tint: "red", weight: 3 }),
        "notes", "The doctor’s notes", 1, opening + " · after the treatment reports",
        "The surprise is who says it. Harry’s great-grandmother makes the royal claim herself. The doctor records what she says."),
      mark(link([1142, 476], [1142, 513], "ink", 2), "doctor", "The doctor’s account follows", 1,
        opening + " · the list of documents", "The crew place the doctor’s account immediately before the certificate. The viewer hears first how the institution understood Devaty’s story."),
      mark(card([761, 651, 481, 84], "4 · Birth certificate", "The crew saves it until last", 31, { shape: "page", tint: "gold", weight: 2 }),
        "certificate", "The birth certificate", 1, opening + " · the last prop", "Only after Harry has read the medical notes does the crew bring out the certificate. Neither the delay nor the doctor’s account proves royal descent."),
      mark(link("notes", "certificate", "red", 3), "sequence", "The order on camera", 1, opening + " · the prop chest",
        "The crew can control the order in which Harry sees the papers. He learns who made the claim before he sees the certificate."),
      { mark: "key", at: [485, 218], size: 17, columns: 2, width: 155, items: [
        { text: "Descent", line: "solid", tint: "teal" },
        { text: "Stories", line: "solid", arrow: true, tint: "violet" },
      ] },
      mark(card([489, 249, 302, 55], "A promised child?", undefined, 23),
        "child", "The promised child", author("destinations"), "Destinations · the Underhill questions",
        "The synopsis leaves the promised visit open. A place in the Bodie family gives no answer to that question."),
      mark(card([700, 813, 275, 86], "Harry’s new pitch", "A new adaptation", 25, { shape: "page", tint: "violet" }),
        "pitch", "Harry asks about the rights", [page(157, "agent"), page(157, "rights")], "Solaris · PT157 · the call to his agent",
        "The family programme began with other people’s adaptations. Now Harry proposes another. He and his agent have to find out who holds the rights."),
      mark(link([982, 856], [1042, 856], "violet", 3), "books", "A possible author", page(157, "book"),
        "Solaris · PT157 · new books", "His agent questions Harry’s ability to write. Harry is willing to find a collaborator. A grandson who began as a presenter wants a hand in making the next stories."),
      mark(card([1048, 812, 294, 88], "Timon on the sofa", "Coffee and a little cake", 25), "guest", "A listener in Harry’s room",
        [page(157, "material"), page(158, "agent")], "Solaris · PT157–158 · the end of the call",
        "Harry doubts that he can credit his sources. As the call draws to a close, he looks across at Timon balancing coffee and cake. The chain of storytelling now reaches Harry’s own sofa."),
    ]);
}

function zone() {
  const session = "Solaris · chapter 1 · Session 1";
  const page = passage("ecf9EAAAQBAJ");
  const leaf = (x, y, w, h) => cut(smooth([[x, y], [x - w, y - h * 0.36], [x - w * 0.74, y - h * 0.81],
    [x, y - h], [x + w * 0.74, y - h * 0.81], [x + w, y - h * 0.36]], 4, true), "green", "green", 2);
  // In each recorder window the traces stand for a speaking voice, not audio measurements.
  const speech = (x, y, tint, heights) => heights.map((h, i) => line([[x + i * 8, y - h], [x + i * 8, y + h]], 3, tint));
  return reading("saturation-point", "-zone", "One walk ruled out", [234, 108],
    "The crossed forest belongs to a memory Marks rejects. The solid flight is her correction. The two dashed arrows keep later possibilities separate. Follow the recording below the book to hear a familiar voice come from an unexpected speaker. The traces stand for speech.", mark => [
      { mark: "key", at: [459, 148], size: 17, columns: 2, width: 218, items: [
        { text: "Rejected image", shape: "cross", tint: "red" },
        { text: "Possibility", line: "dashed", arrow: true, tint: "violet" },
      ] },
      heading(653, 72, "Session 1"),
      words(653, 120, "Jasmine Marks", 34, "teal"),
      mark(card([881, 54, 446, 99], "The airport summons", "A caller invokes Glasshower’s name", 30, { shape: "page" }),
        "call", "A summons twenty years later", 1, session + " · the call", "Someone claiming to speak for Glasshower summons Marks to an airport. The old expedition returns to her thoughts."),
      [-1, 1].map(side => {
        const x = u => 700 + side * u;
        return [
          cut([[x(4), 219], [x(91), 194], [x(639), 194], [x(639), 660], [x(91), 660], [x(4), 685]], "ink", "paper", 2),
          line([[x(21), 230], [x(94), 209], [x(624), 209], [x(624), 645], [x(94), 645], [x(21), 664], [x(21), 230]], 1, "ink"),
        ];
      }),
      heading(376, 255, "At the evacuation"),
      heading(1016, 255, "Twenty years later"),
      [244, 284, 324].map((x, i) => [
        line([[x, 355], [x, 394]], 5, "green"),
        leaf(x, 361, 26, i === 1 ? 82 : 56),
        line([[x - 16, 337], [x, 351], [x + 15, 331]], 2, "green"),
      ]),
      mark(cut(arc(164, 394, 62, 59, 180, 360, 17), "blue", "blue", 2), "tent", "The last bubble tent", 1,
        session + " · the sound of the transport", "Marks can recall the noise of the evacuation aircraft from inside the last tent. The change in protection at its edge makes Fell’s missing suit such a striking detail."),
      line(arc(164, 394, 29, 58, 180, 360, 15), 2, "blue"),
      cut([[155, 394], [155, 361], [173, 361], [173, 394]], "blue", "paper"),
      line([[97, 395], [354, 395]], 3, "green"),
      line([[219, 279], [346, 406]], 6, "red"),
      line([[346, 279], [219, 406]], 6, "red"),
      mark(card([367, 271, 290, 82], "Into the trees?", "Fell without a hazard suit", 32), "walk", "The walk Marks can picture", 1,
        session + " · the bubble tent", "In Marks’s memory Fell simply turns away and walks into the forest. Marks has dreamed the scene repeatedly over the intervening years."),
      mark(card([371, 365, 276, 66], "Marks retracts it", "Dreams can alter a memory", 25, { shape: "round", tint: "red" }),
        "retracted", "The rejected memory", 1, session + " · the correction", "Marks expressly rejects the vivid image. The details that make it seem real do not put Fell in the trees."),
      mark(link([234, 409], [367, 409], "red", 2, { arrow: "none", bend: "elbow", via: [[235, 427], [358, 427]] }), "doubt", "The gap in Marks’s record", 1,
        session + " · after the correction", "Her employment record offers little independent help. A redaction has taken the place of those years of work."),
      line([[109, 453], [642, 453]], 1),
      mark(cut([[118, 531], [125, 488], [145, 488], [166, 515], [258, 515], [212, 469], [247, 469], [327, 515], [364, 515],
        [399, 530], [409, 540], [386, 548], [327, 548], [246, 594], [212, 594], [258, 548], [164, 548], [134, 569], [115, 569], [126, 542]],
        "teal", "teal", 3), "flight", "Fell and Marks leave together", 1, session + " · evacuation",
        "Marks remembers Fell on the very aircraft that took her out. Her own account of the flight rules out the other picture of their parting. The outline here indicates a flight, without identifying a model of VTOL."),
      cut([[349, 521], [363, 521], [384, 532], [349, 532]], "teal", "paper"),
      mark(card([420, 479, 235, 103], "Fell and Marks", "One evacuation flight", 28, { tint: "teal" }), "passengers", "Two people on the same flight", 1,
        session + " · what Marks tells herself", "The question was when Marks last saw her mentor. She can place both of them aboard the transport and still have no idea what Fell did afterwards."),
      words(376, 623, "Marks remembers leaving together.", 25, "teal", "caption"),
      mark(card([797, 276, 444, 78], "Did Fell go back?", "Blake’s suspicion", 31), "blake", "Blake suspects a return", 1,
        session + " · Blake’s suspicion", "Blake suspects that Fell went back later. She could have been on the evacuation flight and still have returned. At this point Marks offers no later sighting."),
      mark(link([803, 378], [1236, 378], "violet", 4, { line: "dashed", label: "Into the Zone?", size: 25 }), "return", "A later trip?", [1, page(17, "recording")],
        session + " · the later possibility and PT17 · the project", "The question concerns the time after the evacuation. If Fell went back, Marks thinks, the work may have outlasted its funding. That would leave the rejected walk just as doubtful."),
      mark(link([1236, 444], [803, 444], "orange", 4, { line: "dashed", label: "Out of the Zone?", size: 25 }), "outward", "A movement out?", 3,
        "Transformations · Saturation Point synopsis", "Tchaikovsky offers the opposite direction as a possibility. Something might have come out of the Zone."),
      mark(card([790, 466, 458, 76], "Did something get out?", "The author’s alternative", 30), "activity", "Another explanation for the activity", 3,
        "Transformations · new activity in the Zone", "Even activity in the forest need not mean someone went in. The author leaves its cause open."),
      mark(card([772, 554, 495, 70], "Marks does go back", "Session 6 · a new flight over the Zone", 26, { tint: "teal", shape: "round" }),
        "second-flight", "The flight Marks can confirm", [page(20, "session"), page(24, "session")], "Solaris · Sessions 6 and 9 · PT20 and PT24",
        "She corrects her own account once more. The crowded aircraft crossing the Zone is a new VTOL. She records its descent three sessions later. This time she can put herself aboard without having to place Fell there."),
      heading(700, 724, "The later recordings", "violet"),
      line([[64, 718], [524, 718]], 1, "violet"), line([[876, 718], [1336, 718]], 1, "violet"),
      // A shut door gives way to an emulator and two different speakers using one name.
      mark(cut(box(177, 749, 73, 82), "violet", "violet", 2.5), "door", "A closed door", page(118, "speaking"),
        "Solaris · PT118 · the voice in the next room", "Marks hears what sounds like Fell both in her ears and through a partition. The apparent nearness of the voice makes it tempting to place the speaker next door."),
      cut(box(185, 757, 57, 74), "violet", "paper", 2),
      line([[227, 797], [240, 797]], 4, "violet"),
      speech(267, 791, "violet", [5, 14, 25, 9, 15, 6]),
      mark(card([61, 837, 356, 74], "Fell next door?", "PT118 · a voice through a wall", 26), "heard", "A voice and a prisoner exchange",
        [page(118, "Fell"), page(121, "now")], "Solaris · PT118 and PT121 · the proposed exchange",
        "The bargain is for the former research student in exchange for a personal assistant. Cheller and Marks pass each other when the prisoners change hands."),
      mark(link([370, 790], [567, 790], "violet", 3, { label: "Door opens", size: 22 }), "room", "Inside the room", page(123, "screen"),
        "Solaris · PT123 · screens and bunk", "There are screens, fans and a bunk. No Fell. Marks sees a green woman holding a reloaded speargun."),
      mark(cut(box(623, 747, 154, 71), "violet", "violet", 3), "emulator", "The emulator", [page(123, "Jasmine"), page(128, "Fell")],
        "Solaris · PT123 · the borrowed voice and PT128 · Vapella’s account", "Fell’s voice continues through an emulator as the woman reports Fell dead for almost fourteen years. Vapella says Fell helped them before she died. Neither statement dates her return."),
      cut(box(632, 755, 136, 55), "violet", "paper"),
      speech(641, 783, "violet", [5, 14, 23, 9, 15, 6, 3, 10, 8, 15, 19, 13, 16, 8, 4]),
      line([[700, 818], [700, 830]], 5, "violet"), line([[663, 830], [737, 830]], 3, "violet"),
      words(700, 870, "A borrowed voice", 28, "violet"),
      words(700, 899, "PT123 · Fell is absent", 20, "ink", "caption"),
      mark(link([833, 790], [1023, 790], "violet", 3, { label: "Whose name?", size: 22 }), "identity", "Blake on the screen", page(129, "Blake"),
        "Solaris · PT129 · the question about Blake", "When Marks asks what became of the real Blake, the speaker claims the identity for herself and credits Fell with creating one for her. The question has shifted from voice to credentials."),
      speech(1089, 782, "teal", [4, 7, 17, 24, 9, 5, 11, 7]),
      speech(1186, 782, "violet", [7, 11, 4, 12, 16, 23, 5, 9]),
      line([[1077, 816], [1256, 816]], 2),
      mark(card([982, 837, 369, 74], "Two Doctor Markses", "PT133 · one private recording", 26), "two-marks", "One name for two voices",
        [page(131, "Jasmine"), page(133, "recording")], "Solaris · PT131 and PT133 · the last exchange",
        "Another speaker plans to return under Jasmine’s name. Marks protests that they look nothing alike. In the private recording both sides of the argument already have the same speaker label."),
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
  const page = passage("Wv9UEQAAQBAJ");
  return reading("the-hungry-gods", "-hunger", "A god at the campfire", [700, 110],
    "Read towards Amri from both sides. The broken arrow carries an imagined prayer. The ring holds open the question posed by Vesten’s offer. Read down to the temples to see who can hear a captive now. Their silhouettes and positions compare forms without mapping the city.", mark => [
      mark(card([50, 67, 395, 93], "The Rabbit need fuel", "At home the well has run dry", 30), "rabbit", "A bad year for the Rabbit", 1,
        opening + " · the hillside fields", "The Rabbit are a community short of food and water. They need the roots of their hedges to hold the hillside soil in place. Amri has to look elsewhere for fuel."),
      mark(card([950, 67, 406, 93], "The loss of home", "New growth engulfs the village", 30), "loss", "The destruction of the village",
        [synopsis, page(21, "sky"), page(47, "Rabbit")], "Solaris · PT21 · the deluge of plants and PT47 · Remus speaks to Beaker",
        "Amri watches the village vanish under a rush of growth. Later Remus tells Beaker that his group is all that remains of the Rabbit. The loss of the settlement leaves people alive to tell of it."),
      { mark: "key", at: [471, 190], size: 17, columns: 2, width: 245, items: [
        { text: "Imagined prayer", line: "dashed", arrow: true, tint: "red" },
        { text: "Prayer overheard", line: "solid", arrow: true, tint: "red" },
      ] },
      heading(254, 224, "At camp · chapter 1", "red"),
      heading(1138, 224, "Later · the offer", "violet"),
      line([[64, 243], [444, 243]], 1, "red"), line([[949, 243], [1329, 243]], 1, "violet"),
      mouse(189, 296), mouse(290, 358), mouse(166, 414),
      mark(card([64, 435, 282, 84], "Three mice", "Amri imagines their pleas", 32), "mice", "The mice at camp", [1, page(10, "mice")],
        opening + " · the three mice", "Amri imagines the mice asking to be spared for the sake of their dependants. She has left home to provide for her own people. She eats them."),
      circle(700, 409, 185, "red", "paper", 5),
      fire(700, 415, 0.54),
      mark(card([562, 432, 276, 90], "Amri", "A hungry god to the mice", 44), "amri", "Amri at the fire", 1,
        opening + " · the meal", "Hunger gives her the part of a god in the scene she imagines. She has the power to grant mercy."),
      mark(link([353, 391], [508, 391], "red", 3, { label: "Mercy?", size: 25, line: "dashed", side: "above" }),
        "mercy", "An imagined plea", 1, opening + " · the meal", "The animals are food to her. Imagining their prayers lets her see herself from the other side of the fire."),
      mark(card([1021, 271, 320, 94], "Guy Vesten", "A fallen god wants followers", 31, { shape: "round", tint: "violet" }),
        "vesten", "Guy Vesten", [synopsis, 3, page(26, "Vesten")], offer + " and Solaris · PT26 · the introduction",
        "Vesten says he came from space. Amri has little more idea what this means than he has of the word Rabbit. The prospect of revenge gives them a reason to work together."),
      mark(link("vesten", [894, 429], "violet", 5, { bend: "arc", via: [[1041, 428]], label: "Revenge", side: "below", size: 26 }),
        "revenge", "Vesten’s promise", synopsis, offer, "This time the god has something to offer Amri. Her loss makes revenge a powerful inducement."),
      mark(dot(1203, 512, 100, "violet", "ring"), "priestess", "A prospective priestess", synopsis, offer,
        "The offer would put Amri in service to a power greater than herself. The synopsis leaves her answer open."),
      words(1203, 522, "Priestess?", 31, "violet"),
      mark(card([72, 540, 392, 90], "City wood", "For boiling water and tending crops", 28, { shape: "page", tint: "gold" }),
        "wood", "Wood from the old city", 1, opening + " · fuel for the fields", "Scavenged wood might let the Rabbit boil water and irrigate crops. The camp scene gives no assurance her cart will make it home."),
      // A cut through the temple puts the supplicant below the priestess.
      line([[61, 665], [420, 665]], 2, "violet"), line([[980, 665], [1338, 665]], 2, "violet"),
      heading(700, 672, "Fifteen years on · the priestess hears a plea", "violet"),
      mark(cut([[104, 791], [135, 757], [160, 747], [179, 708], [195, 695], [207, 708], [223, 747], [244, 761], [268, 791]], "gold", "gold", 3),
        "spire", "The insect god’s spire", [page(135, "fifteen"), page(135, "temple")],
        "Solaris · PT135 · the temple precinct fifteen years later", "A spire survives the insect god. Channels cut into the paving radiate from the building. The god’s messengers still run through them."),
      [104, 137, 170, 203, 236, 269].map(x => line([[187 + (x - 187) / 2, 792], [x, 816]], 2, "gold")),
      mark(card([66, 823, 255, 86], "Insect god", "Channels in the paving", 25),
        "robes", "The priestess’s robe", page(135, "Priestess"), "Solaris · PT135 · after the ceremony",
        "Amri looks regal until she stands up. The costume hangs loose on her small frame. Assistants put it away for her. She has come far from her place at the bottom of the Rabbit."),
      mark(cut(box(364, 726, 113, 81), "blue", "blue", 2), "plastics", "The god of plastics", page(136, "temple"),
        "Solaris · PT136 · the other temples", "A transparent box marks the god of plastics. Beside it in the description are a sealed stone building and a garden. Each form tells a different story about the power it honours."),
      line([[364, 726], [384, 708], [497, 708], [497, 789], [477, 807]], 2, "blue"),
      line([[477, 726], [497, 708]], 2, "blue"),
      line([[384, 708], [384, 789], [497, 789]], 1.5, "blue", "dashed"),
      line([[364, 807], [384, 789]], 1.5, "blue", "dashed"),
      words(430, 861, "Plastics god", 25, "blue"),
      words(430, 892, "Clear walls", 20, "ink", "caption"),
      mark(cut([[565, 804], [585, 793], [658, 800], [702, 787], [753, 807], [724, 814], [590, 814]], "green", "green"),
        "garden", "A garden for the plant god", page(136, "temple"), "Solaris · PT136 · Failboy’s experiments",
        "The plant god’s temple is a garden of young trees, unfamiliar flowers and fungi. What destroyed Amri’s village has become an object of curiosity for Failboy."),
      [[607, 793, 49], [663, 793, 77], [706, 797, 43]].map(([x, y, h]) => [
        line([[x, y + 12], [x, y - h * 0.8]], 3, "green"),
        [-1, 1].map(s => cut(smooth([[x, y - h * 0.3], [x + 21 * s, y - h * 0.6], [x + 26 * s, y - h * 0.87], [x + 6 * s, y - h * 0.67]], 4, true), "green", "green")),
        cut(smooth([[x, y - h * 0.72], [x - 9, y - h], [x, y - h - 16], [x + 9, y - h]], 5, true), "green", "green"),
      ]),
      words(658, 861, "Plant god", 25, "green"),
      words(658, 892, "A garden", 20, "ink", "caption"),
      mark(cut([[799, 784], [799, 726], [896, 695], [993, 726], [993, 784]], "violet", "violet", 3),
        "stone", "The good god’s stone temple", [page(136, "temple"), page(138, "Vesten")],
        "Solaris · PT136 · the mausoleum and PT138 · Guy’s approval", "Vesten liked the imposing front of his windowless monument. He even approved the labyrinth beneath it. The shape here is a cutaway to show what a visitor cannot see."),
      line([[795, 729], [997, 729]], 3, "violet"),
      mark(card([806, 733, 179, 48], "Amri", undefined, 26, { tint: "violet" }), "office", "High priestess",
        [page(133, "Priestess"), page(138, "Priestess")], "Solaris · PT133 · Guy’s plan and PT138 · the delegations",
        "Guy imagines a clergy to screen his calls. When delegations come looking for divine wisdom, Amri goes to listen in the lowest sanctuary. She knows how much of her office is theatre and still believes in it."),
      mark(cut(box(789, 784, 214, 111), "violet", "paper"), "maze", "Beneath the temple",
        [page(138, "maze"), page(138, "suit")], "Solaris · PT138 · the suit and the seizure",
        "Amri recalls separating Guy from his suit. He fought when Beaker and the others seized him. The drawing symbolises his imprisonment. The layout of the passages is unknown."),
      line([[802, 798], [908, 798], [908, 815], [819, 815], [819, 852], [803, 852], [803, 827]], 3, "violet"),
      line([[923, 798], [989, 798], [989, 847], [972, 847], [972, 814], [940, 814]], 3, "violet"),
      line([[805, 871], [836, 871], [836, 833], [954, 833], [954, 865], [989, 865], [989, 880]], 3, "violet"),
      mark(card([844, 837, 103, 49], "Guy", undefined, 24), "captive", "The captive god", page(138, "sanctum"),
        "Solaris · PT138 · the voice from below", "Guy begs and offers Amri anything she wants. In the first scene she supplied the voices of her prey. Now a voice she can actually hear appeals to her in vain."),
      mark(link([1016, 865], [1016, 746], "red", 4), "appeal", "The unanswered prayer", page(138, "caged"),
        "Solaris · PT138 · Amri’s answer", "Amri tells him that his dream made no more room for her people than the designs of his rivals. She knows better than to trust a captive god’s promises."),
      mark(card([1041, 724, 303, 91], "Guy begs Amri", "She hears him from below", 28, { shape: "round", tint: "red" }),
        "echo", "From mice to a god", [page(10, "mice"), page(27, "Vesten"), page(138, "sanctum")], "Solaris · PT10 · the snare, PT27 · the rations and PT138 · the temple",
        "The scale has changed. The scavenger who imagined three tiny voices now decides whether the god who once fed her can have what he asks for."),
      mark(card([1048, 831, 288, 76], "A meal shared", "A sense of family", 26), "meal", "The final meal", page(139, "temple"),
        "Solaris · PT139 · last paragraph", "At the close Amri picks at her food among people who feel like family. Her solitary meal at the campfire had begun with hunger and a choice about mercy."),
    ]);
}

function balcony() {
  const page = passage("pz7YEQAAQBAJ");
  const extract = "Ginger Nuts of Horror · Enderby extract";
  const publisher = "Simon & Schuster · signed hardcover description";
  return reading("preaching-to-the-choir", "-balcony", "Beside Elena", [218, 111],
    "Start with Elena in the dark and follow her gaze down. The woman’s glance stops short of recognition. Only when Elena turns does she discover the observer beside her. The section shows lines of sight. The stair pitch and positions are schematic. Below the hall, the later encounters follow in reading order.", mark => [
      mark(card([491, 67, 334, 89], "A family summons", "The rule excludes partners", 30), "summons", "A summons to Enderby", 1, publisher,
        "The Enderboughs summon Ross to a gathering in a former monastery. Partners are ordinarily excluded."),
      mark(card([875, 67, 438, 89], "Ross invites Elena", "He wants her support", 30), "invitation", "Ross’s invitation", 1, publisher,
        "Ross asks Elena Mendes to come with him. His invitation gives no assurance that the rest of the family want her there."),
      { mark: "key", at: [483, 164], size: 18, columns: 3, width: 295, items: [
        { text: "Elena recognises", line: "solid", arrow: true, tint: "teal" },
        { text: "Jas sees", line: "solid", arrow: true, tint: "red" },
        { text: "Uncertain sight", line: "dashed", arrow: true, tint: "violet" },
      ] },
      cut(box(75, 211, 773, 270), "blue", "blue", 2),
      line([[75, 481], [850, 481]], 6),
      heading(462, 252, "The dark balcony", "blue"),
      figures(165, 477, 10, "violet"), figures(773, 477, 10, "teal", true),
      mark(card([214, 277, 208, 85], "Uncle Jas", "Elena turns", 30), "jas", "Uncle Jas beside Elena", 2,
        extract + " · in the shadows", "Elena turns. Uncle Jas is close enough to have watched her watching the others. He offers to show her back to Henry’s room."),
      mark(card([511, 277, 216, 85], "Elena", "Lost in the house", 33), "elena", "Elena Mendes", 2,
        extract + " · a different staircase", "She has lost her way. The stairs that lead down from the balcony are different from the ones she remembers climbing with Ross."),
      mark(link([219, 397], [712, 397], "red", 8, { label: "He sees her", size: 35 }), "watch", "Jas sees Elena", [2, page(21, "Jas")],
        extract + " · Elena turns, Solaris PT21", "When Elena turns, she finds the man who has seen her standing beside her. The light in the hall has drawn her attention away from her own level."),
      // The diagram compresses the distance between the two floors.
      mark(cut(box(215, 439, 499, 6), "blue"), "balustrade", "A balcony with a rail", [2, page(19, "balcony")], extract + " · the unfamiliar entrance hall, Solaris PT19",
        "From behind the balustrade she sees a larger hall than the one she remembers. The rugs on its stone floor give her something concrete to compare with the earlier room."),
      times(10, i => line([[224 + i * 53, 447], [224 + i * 53, 477]], 3, "blue")),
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
        "woman", "The woman at the doors", [2, page(26, "Jas")], extract + " · the last glance and Solaris · PT26 · meeting her eye",
        "The woman looks back just before the doors close. When their eyes meet again, Elena sees shock on the woman’s face. That later encounter gives Elena no way to measure what the woman could see in the dark."),
      [606, 877].map(x => [circle(x, 789, 21, "ink", "ink", 3), circle(x, 789, 8, "ink", "paper", 2), line([[x, 733], [x, 765]], 4)]),
      line([[575, 733], [913, 733]], 6),
      mark(cut([[580, 729], [610, 708], [655, 704], [687, 682], [716, 702], [749, 697], [783, 676], [805, 703], [859, 710], [899, 729]],
        "gold", "gold", 3), "gurney", "The covered gurney", [2, page(20, "gurney")], extract + " · the angular outline, Solaris PT20",
        "The outline under the cloth suggests a body in a terrible position to the medical student. She cannot see what is under the cover."),
      line([[1110, 810], [1110, 777]], 4), line([[1110, 693], [1110, 646], [1132, 646]], 4),
      line([[1300, 809], [1300, 646], [1278, 646]], 4),
      mark(link([921, 732], [1252, 732], "gold", 3, { label: "Outside", labelAt: 0.29, size: 24 }), "doors", "The gurney goes out", 2, extract + " · Gil opens the doors",
        "Gil opens the double doors. The group gets the gurney outside before the woman looks back."),
      line([[70, 818], [700, 818], [1330, 818]], 5, "gold"),
      heading(975, 783, "Lit hall", "gold"),
      words(794, 629, "Gil and three companions", 24, "gold", "caption"),
      mark(card([52, 837, 265, 76], "A locked pantry", "The oak door holds", 26), "pantry", "The first confinement",
        [page(67, "Elena"), page(72, "pantry")], "Solaris · PT67 · a choir and PT72 · a makeshift cell",
        "On the icy ground Elena hears the high voices multiply. Later she is one of a group locked in the pantry. The oak door, reinforced with metal, resists their efforts to open it."),
      mark(link([321, 874], [381, 874], "violet", 3), "release", "A limited release", page(79, "pantry"),
        "Solaris · PT79 · after the night in the pantry", "The group have been let out into the house. The family can still restrict where they go."),
      mark(card([384, 837, 258, 76], "A pair of cuffs", "Ross sits beside Elena", 26), "cuffs", "Only Elena is chained", page(115, "Elena"),
        "Solaris · PT115 · Ross on the bed", "Ross picks at the chain on Elena’s cuffs. Both notice that nobody has restrained him. His invitation could bring her inside the house without giving her his freedom there."),
      mark(link([643, 874], [703, 874], "violet", 3), "guard", "Jas again", page(118, "Jas"),
        "Solaris · PT118 · Jas stays behind", "While the family meet for dinner, Jas remains with the woman chained to the bed. Elena speculates about why he stayed."),
      mark(card([705, 837, 272, 76], "Neera behind her", "Another observer within reach", 26),
        "neera", "A second surprise at close quarters", page(128, "Neera"), "Solaris · PT128 · Neera’s greeting",
        "Elena considers running or destroying the books. Just as on the balcony with Jas, the person she has missed is already standing within arm’s reach."),
      mark(link([978, 874], [1038, 874], "violet", 3), "question", "The decision", [page(135, "away"), page(137, "Mendes")],
        "Solaris · PT135 · the gurney again and PT137 · before Ross returns", "Neera insists that nobody is strapped to the gurney to receive the gift against their will. A refusal would still leave Elena with knowledge she cannot shed. Elena must decide before Ross returns."),
      mark(card([1041, 837, 302, 76], "Inside the secret", "Elena joins the family", 26, { shape: "round", tint: "violet" }),
        "secret", "A change in Elena’s standing", [page(139, "now"), page(139, "egg")], "Solaris · PT139 · family traditions",
        "By the closing scene Elena has been initiated into the family secret. Even before the egg can be far past hatching, she feels sure the world will make way for her. Ross’s invitation alone gave her no such assurance."),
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
