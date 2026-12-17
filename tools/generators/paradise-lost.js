// node tools/generators/paradise-lost.js [data/paradise-lost-...]
// Verse numbers count nonblank lines within each book of Gutenberg 26.
// The bridge belongs only to the late route. Its two ends recur on the board.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { plateLimit, renderThumbSVG } = require("../build");
const { compile } = require("../data");
const { tree } = require("../kit/tree");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { box, shape, line, ring, arc, times, group, smooth, round } = K;

const id = "paradise-lost", title = "Paradise Lost";
const sources = ["https://www.gutenberg.org/cache/epub/26/pg26.txt"];
const common = { title, author: "John Milton", companion: id, category: "Literary & historical",
  preview: [0, 0, 1400, 960], sources };
const book = (limits, routes = []) => [{ title, limits, sources, routes }];
const cite = (locator, note) => ({ locator, note, refs: [0] });
const forecast = cite("II.1023–1033", "The narrator looks past the Fall. Sin and Death will pave Satan’s track so that spirits can come and go. Satan is still fighting his way across.");
const bridge = cite("X.301–350", "Sin and Death secure the bridge with chains and pins at the very spot where Satan first landed. Coming back, he meets them at the edge of Chaos.");
const back = cite("X.410–420", "Sin and Death head for Earth. Satan goes the other way, down the causeway and through the gates they have left wide open.");
const drop = cite("II.927–942", "The smoke gives way under Satan. His wings beat uselessly until a fiery cloud flings him up again. He has to tread and fly by turns.");
const landing = cite("II.1047–1055 · III.419–431", "What looked as small as a star now seems a continent underfoot. Satan walks on the outer shell that keeps Chaos from the lights within.");
const council = cite("II.426–472", "After the silence Satan reserves the journey for himself. The narrator explains why he rises so fast. A rival could earn credit merely by offering to go.");
const open = cite("II.871–889", "Sin lifts the portcullis and turns the key. She can open the doors but has no power to shut them again.");
const directions = cite("II.959–967, 988–1013", "Night sits beside Chaos. Chaos points Satan toward the world that now hangs over his dominion, hoping for ruin in return.");
const divide = cite("IX.374–388", "Adam has warned Eve. She withdraws her hand from his and goes to work alone. Neither has yet eaten.");
const eat = cite("IX.780–787", "Eve plucks and eats. Earth feels the wound. The serpent slips away before Adam comes.");
const join = cite("IX.996–1004", "Eve gives Adam the fruit. He eats knowing what he does, and Earth groans a second time.");

// A section from the battlements to the lake. Angels see the globe from
// outside before the reader sees any of the stars on its inner face.
function section() {
  const anchors = {
    lake: [164, 847], council: [704, 839], gate: [372, 704],
    void: [407, 560], throne: [544, 407], wall: [848, 311],
    sun: [942, 407], peak: [1089, 413], garden: [1195, 458],
    smoke: [356, 475], rebound: [468, 443], dawn: [700, 269],
  };
  const { council: hall, gate, wall, sun, peak, garden } = anchors;
  const names = { lake: "Burning lake", council: "Pandemonium", gate: "Gates of Hell", void: "The sudden drop",
    throne: "Chaos and Night", wall: "Outer wall", sun: "Sun", peak: "Niphates", garden: "Garden in Eden" };
  const offsets = { lake: [0, 48], council: [0, 53], gate: [0, 44], void: [58, 12],
    throne: [49, 54], wall: [-24, -58], sun: [0, 65], peak: [-14, 65], garden: [0, 33] };
  const settlements = Object.fromEntries(Object.entries(names).map(([key, name]) =>
    [name, { at: anchors[key], offset: offsets[key], kind: "illustrated", major: true }]));
  const leg = (from, to, via, mode = "air") => ({ from: names[from], to: names[to], via, mode });
  const passages = [
    { from: names.lake, to: names.council, directed: true,
      break: "I.283–301, 752–798 · Satan walks to the shore. The poem turns to the host and the building of the hall before the council meets." },
    leg("council", "gate", [[618, 807], [496, 782], [442, 743]]),
    leg("gate", "void", [[349, 640], [326, 574], anchors.smoke, [396, 447]]),
    leg("void", "throne", [anchors.rebound, [485, 476], [526, 470], [511, 435]]),
    leg("throne", "wall", [[588, 368], [607, 303], [660, 324], anchors.dawn, [752, 279]]),
    leg("wall", "sun", [[883, 265], [937, 238], [965, 259], [908, 338]]),
    leg("sun", "peak", [[983, 381], [1033, 410], [1052, 447]]),
    leg("peak", "garden", [[1134, 434], [1164, 412]]),
    // The builders follow the outward track. One reversible land leg
    // lets Satan come back over exactly the bridge they have just laid.
    leg("gate", "wall", [[398, 603], [435, 491], [550, 359], [684, 300], [768, 288]], "land"),
  ];
  const rock = (pts, tint, hatch) => shape(pts, "foundation", tint, hatch);
  const fill = (pts, tint) => shape(pts, "interior", tint);
  const disk = (x, y, r, tint) => fill(ring(x, y, r, r, 60), tint);
  const gold = "#efc364", slate = "#615a68", cream = "#fff2c5";
  const heaven = [
    fill(box(0, 0, 1400, 110), "#f2d9a0"),
    times(12, i => {
      const x = i < 5 ? 14 + i * 80 : 847 + (i - 5) * 85, h = [53, 39, 70, 58][i % 4];
      return [fill(box(x, 105 - h, 26, h), "#b7cbd3"),
        K.battlement(x - 2, 105 - h, 30, { n: 3, h: 6, tint: "#8aabbe" }),
        times(2, j => fill(K.opening(x + 5 + j * 10, 112 - h, 6, 15), "#69849b"))];
    }),
    K.battlement(0, 103, 1400, { n: 62, h: 10, tint: "#91abc0" }),
    fill(box(0, 103, 1400, 16), "#96b5cd"), fill(box(0, 119, 1400, 6), gold),
  ];
  // Curled wakes, fragments and opposed currents give Chaos no horizon.
  function current(x, y, rx, ry, start, turn) {
    return times(5, i => {
      const f = i * 0.07;
      const wind = times(42, j => {
        const a = K.rad(start + turn * j / 41), s = 0.17 + j / 41 - f * j / 41;
        return [x + rx * s * Math.cos(a), y + ry * s * Math.sin(a)];
      });
      return line(wind, i ? 0.7 : 2, "guide", i > 2 ? 1.4 : 1);
    });
  }
  const chaos = [
    fill(box(0, 125, 1400, 835), "#afa8a3"),
    current(475, 248, 216, 102, 120, -374), current(207, 647, 219, 133, 65, 400),
    current(662, 578, 143, 123, 345, 375), current(1343, 583, 131, 172, -100, -330),
    current(1340, 223, 114, 90, 65, 368),
    [[62, 549], [206, 593], [232, 621], [621, 504], [562, 612], [735, 530], [688, 670], [709, 481],
      [279, 589], [275, 540], [409, 206], [545, 252], [628, 192], [735, 237], [1333, 365], [1358, 411],
      [1275, 627], [1212, 686], [886, 660]].map(([x, y], i) =>
      rock(K.rough(ring(x, y, 4 + i % 5 * 2, 4 + i % 4, 5), { amp: 2, seed: i }), i % 2 ? slate : "#dfcaa5")),
    K.cloud(340, 604, 82, 20, "#d4b49e"), K.cloud(387, 568, 89, 17, "#be8165"),
    F.fire(394, 559, { scale: 3.8, logs: false }),
    fill([[469, 364], [544, 328], [619, 364], [585, 372], [502, 372]], slate),
    fill(box(490, 370, 108, 42), "#837787"), F.throne(535, 412, { scale: 1.8 }),
    F.throne(558, 412, { scale: 1.8 }), [-1, 1].map(d => K.column(544 + d * 50, 363, 5, 50)),
  ];
  // Sizes and angles here describe inclusion alone. No orbit is drawn.
  const cx = 1050, cy = 425, radius = Math.round(K.dist(wall, [cx, cy]));
  const world = [
    disk(cx, cy, radius, slate), disk(cx, cy, radius - 8, gold), disk(cx, cy, radius - 13, "#b7cbd4"),
    times(6, i => [shape(ring(cx, 128 + 12 * i, i % 2 ? 4 : 11, 12, 12), "metal", gold),
      i % 2 === 0 && fill(ring(cx, 128 + 12 * i, 6, 7, 10), "#998875")]),
    times(33, i => {
      const a = i * 2.39996, r = 175 + 31 * Math.sin(43 * i);
      const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      return fill(times(8, j => [x + (j % 2 ? 1.8 : 4) * Math.cos(j * Math.PI / 4),
        y + (j % 2 ? 1.8 : 6) * Math.sin(j * Math.PI / 4)]), cream);
    }),
    times(20, i => {
      const a = i * Math.PI / 10;
      const ray = (r, d) => [sun[0] + r * Math.cos(a + d), sun[1] + r * Math.sin(a + d)];
      return fill([ray(25, -0.14), ray(i % 2 ? 44 : 54, 0), ray(25, 0.14)], gold);
    }),
    disk(...sun, 31, gold), disk(...sun, 24, cream),
    disk(1132, 451, 105, "#799c94"), disk(1132, 451, 99, "#c6d2b9"),
    rock([[1036, 469], [1060, 441], peak, [1106, 445], [1136, 460], [1165, 448], garden, [1217, 452], [1211, 466],
      [1160, 477], [1132, 465], [1091, 477]], "#9e916c"),
    F.tree(1189, 456, { scale: 1.25, seed: 7 }), F.tree(1206, 456, { scale: 0.67, seed: 13 }),
    F.tree(1171, 454, { kind: "bush" }),
  ];
  const ground = K.rough([[0, 747], [115, 764], [176, 731], [279, 774], [372, 720], [527, 782],
    [602, 758], [822, 746], [1002, 715], [1155, 752], [1262, 710], [1400, 751]], { amp: 15, closed: false });
  const hell = [
    rock([...ground, [1400, 960], [0, 960]], "#9e7767", "diagonal"),
    [0, 1, 2].map(i => {
      const y = 839 + i * 26;
      return shape([...K.rough([[0, y], [88, y - 21], [152, y], [260, y - 17], [342, y + 11], [470, y + 18]],
        { amp: 12, closed: false, seed: i }), [555, 960], [0, 960]], "water", ["#bd6448", "#d48246", "#e9a051"][i], "wave");
    }),
    times(19, i => F.fire(18 + i * 22, 844 + (i % 4) * 5, { scale: 3 + (i * 7 % 5), logs: false })),
    // Nine leaves in three materials, pulled apart to expose the mouth.
    times(9, i => {
      const w = 188 - i * 15;
      return shape(K.opening(gate[0] - w / 2, gate[1] - 36 - w * 0.35, w, 62 + w * 0.35),
        "metal", ["#d1a759", "#77747d", "#51434a"][Math.floor(i / 3)]);
    }),
    fill(K.opening(gate[0] - 22, gate[1] - 42, 44, 68), "#f6ac56"),
    [-1, 1].map(d => F.fire(gate[0] + d * 73, 715, { scale: 7, logs: false })),
    fill(box(hall[0] - 104, 782, 208, 72), "#56444a"),
    times(9, i => K.column(hall[0] - 96 + i * 24, 782, 12, 75, "#e5bb70")),
    fill([[584, 777], [704, 733], [824, 777]], gold), fill(box(590, 776, 228, 10), "#c59653"),
    times(3, i => fill(box(594 - i * 8, 856 + i * 6, 220 + i * 16, 6), "#d7b16d")),
  ];
  // Keep a faint engraving of the interrupted effort on the static plate,
  // never a solid line that could be mistaken for the later bridge.
  const effort = passages.slice(2, 5).map(p => {
    const path = smooth([settlements[p.from].at, ...p.via, settlements[p.to].at], 12);
    return path.slice(1).map((q, i) => i % 2 === 0 && fill(K.ribbon([path[i], q], 4), "#806237"));
  });
  const key = [disk(148, 317, 18, "#8d4835"), disk(148, 317, 13, "#afa8a3"),
    shape(ring(148, 441, 18, 18, 40), "metal", "#8d4835", "cross"), line([[148, 385], [148, 407]], 1.5)];
  const titles = {
    "Heaven": [828, 171, 0, 27, "region"],
    "Chaos": [154, 213, 0, 43, "polity"], "Two crossings": [154, 260, 0, 21, "tier"],
    "II · The forecast": [148, 365, 0, 22, "chamber"], "X · The bridge": [148, 489, 0, 22, "chamber"],
    "The created world": [1050, 310, 0, 23, "tier"], "Earth": [1132, 526, 0, 19, "chamber"],
    "Hell": [1090, 821, 0, 47, "polity"], "The gate stays open": [1090, 873, 0, 25, "chamber"],
  };
  const visit = (key, route, label, passage, links) => ({
    id: route + "/" + key, place: names[key], label, ...passage, links,
  });
  const event = (label, key) => ({ label, hash: "#" + id + "-timeline?event=" + key });
  const item = (label, key) => ({ label, hash: "#" + id + "-bridge?item=" + key });
  const route = (name, time, note, visits, tint) => ({
    name, time, note, visits, tint, stops: visits.map(v => v.place), refs: [0], major: true,
  });
  const routes = [
    route("Satan alone", "I–IV", "Follow the uneven flight from the open gates. Even after the narrator mentions a road, Satan still needs his wings.", [
      visit("lake", "flight", "After the fall", cite("I.44–58, 280–301", "Satan and his host lie stunned in fire. He uses his spear for support on the way to the shore."), [event("Nine days at rest", "lake")]),
      visit("council", "flight", "A sudden rise", council, [item("Who takes the risk?", "council")]),
      visit("gate", "flight", "Sin turns the key", open),
      visit("void", "flight", "No foothold", drop),
      visit("throne", "flight", "Directions from Chaos", directions, [event("A look ahead", "forecast")]),
      visit("wall", "flight", "The first landing", landing, [item("A traveller on foot", "landing")]),
      visit("sun", "flight", "Uriel points", cite("III.541–575, 637–742", "Once inside, Satan makes for the sun. Disguised as a young angel, he asks Uriel where to find humankind.")),
      visit("peak", "flight", "A mountain landing", cite("III.724–743", "Uriel points out Earth and Paradise. Satan wheels down onto the summit of Niphates.")),
      visit("garden", "flight", "Over the boundary", cite("IV.172–183", "The garden has one gate facing east. Satan leaps the wall instead.")),
    ], "#82471d"),
    route("Sin and Death", "X.282–350", "The builders gather material from the abyss. Their road runs from Hell to the outside of the world, well short of Eden.", [
      visit("gate", "build", "The work begins", cite("X.282–300", "Sin and Death fly apart, drive matter in from both sides and bind it at the mouth of Hell.")),
      visit("wall", "build", "Chains at the landing", bridge, [item("One bridge", "bridge"), event("The forecast fulfilled", "built")]),
    ], "#993a2c"),
    route("Satan’s return", "X.384–420", "Satan sends the builders on to Earth. He takes their new road in the opposite direction.", [
      visit("wall", "return", "Father and children", cite("X.347–353, 384–405", "Satan admires the bridge. He greets Death as both his son and his grandson.")),
      visit("gate", "return", "The empty guard post", back, [event("Down the causeway", "return")]),
    ], "#236467"),
  ];
  return { ...common, id, name: "Across Chaos", anchors,
    note: "Start at the lake and follow Satan to the world on its golden chain. The broken trail records a struggle. Select Sin and Death for the bridge in Book X, then follow Satan back. Height separates realms. The gate, the pavilion and the stars are drawn freely from II.645–649, 959–967 and III.563–573. Milton leaves the shape of Heaven open in II.1048.",
    geography: { chart: "elevation", allEstimated: true, cartouche: [596, 62], horizon: 732,
      scale: { label: "Realms above and below" } },
    scene: group(chaos, heaven, world, hell, effort, key), places: { settlements, titles,
      details: { "The golden chain": { at: [1050, 158], minZoom: 1.6, offset: [23, 3] },
        "The trees of Eden": { at: [1190, 407], minZoom: 2, offset: [0, -20] } } },
    passages, books: book("The first journey ends in Eden. The second reaches only the outer wall. The world and Earth within it are enlarged for clarity. Raphael leaves their motions open in VIII.159–170.", routes) };
}

// The two bridge marks share a height. Michael’s flood lies above the
// departure, even though we read about it while Adam is on the hill.
function chronology() {
  const events = [];
  const scene = (key, t, name, evidence, narrativeRole = "main", major = false) => {
    const order = events.length + 1;
    events.push({ id: key, t, order, readingOrder: order, name, track: "poem", segment: "action",
      orderSegment: "verse", narrativeRole, major, kind: major ? "revelation" : "milestone",
      date: "Book " + evidence.locator.split(".")[0], books: [title], ...evidence });
  };
  scene("lake", 4, "Nine at rest", cite("I.44–58", "The narrator compares the stunned pause on the lake to nine human days and nights. The descent is already over."), "main", true);
  scene("council", 5, "Satan rises", council);
  scene("open", 6, "The key", open);
  scene("directions", 7, "Chaos points", directions);
  scene("forecast", 17, "Bridge foretold", forecast, "vision", true);
  scene("glimpse", 8, "A hanging world", cite("II.1034–1055", "The narrator brings us back to the struggle. In the growing light Satan catches sight of the world."));
  scene("landing", 9, "The outer wall", cite("III.419–431", landing.note));
  scene("garden", 10, "Over the wall", cite("IV.172–183", "Satan leaps into Eden. The gate at the east is still the garden’s only entrance."));
  scene("play", 10, "Lion and kid", cite("IV.340–346", "In Eden a lion holds a young goat in its paw at play. The scene gives us no reason to fear for this particular kid."));
  scene("sleep", 11, "At Eve’s ear", cite("IV.788–820", "Ithuriel and Zephon find Satan crouching like a toad beside Eve in the bower. She sleeps through the discovery."));
  scene("dream", 12, "Eve’s dream", cite("V.26–95", "Awake, Eve tells Adam of a guide, fruit and a flight. She can report her dream. She never saw the searchers."));
  scene("question", 13, "Adam asks", cite("V.550–569", "Adam wants the whole story of the war. Raphael hesitates over how to describe events beyond human sight."));
  scene("refusal", 1, "Abdiel alone", cite("V.896–907", "In Raphael’s account Abdiel leaves the rebels. The guest has taken Adam back to a time before the poem’s opening."), "flashback");
  scene("command", 2, "The Son sent", cite("VI.710–722", "The Father commands the Son to drive the rebels out of Heaven. Raphael tells Adam how the war ended."), "flashback");
  scene("fall", 3, "Nine falling", cite("VI.871–879", "Raphael counts nine days from Heaven to Hell. After the descent comes the pause that opens Book I."), "flashback", true);
  scene("creation", 4, "Seventh evening", cite("VII.581–594", "Raphael pairs evening in Eden with the Son’s return to the throne. The evening belongs to creation, long before the conversation."), "flashback");
  scene("waking", 4, "First light", cite("VIII.250–266", "Adam in turn remembers opening his eyes under the sky. He describes new sensations to an angel who has just described creation."), "flashback");
  scene("parting", 14, "Hands part", divide);
  scene("eat", 15, "Eve eats", eat);
  scene("join", 16, "Adam eats", join);
  scene("built", 17, "Bridge built", bridge, "main", true);
  scene("return", 18, "Satan returns", back);
  scene("war", 19, "Beasts at war", cite("X.709–715", "Beasts turn on beasts, birds on birds and fish on fish. The narrator speaks of whole kinds. The kid of Book IV vanishes from the account."));
  scene("hill", 20, "On the hill", cite("XI.370–380", "Michael and Adam climb to the highest point of Paradise. Here Adam can look over the world."));
  scene("flood", 23, "Flood in vision", cite("XI.842–851", "Adam watches the flood subside. The ark seems to come to rest. His children’s future reaches him before he has left the garden."), "vision", true);
  scene("speech", 21, "Eyes tire", cite("XII.1–12", "The angel can see Adam’s sight failing. He changes from showing to telling. Both are still on the hill."));
  scene("abraham", 24, "Abraham", cite("XII.145–155", "Michael describes the future of Abraham’s family in words. Adam hears this part of the lesson."), "vision");
  scene("exit", 22, "Hand in hand", cite("XII.625–649", "The angel leads the pair out. They look back at the gate and walk together. Their place of rest is still to be chosen."), "main", true);
  const tick = (t, label, segment = "action") => ({ t, label, segment, major: true });
  const ticks = [...new Set(events.map(e => e.date))].map(date => {
    const group = events.filter(e => e.date === date);
    return tick((group[0].order + group.at(-1).order) / 2, date.slice(5), "verse");
  });
  const links = [{ from: "forecast", to: "built", kind: "foreshadow", label: "One bridge", books: [title],
    ...cite("II.1023–1033 · X.301–350", "One crossing has two positions in the poem. The first passage discloses what the builders will do after the Fall.") }];
  return { ...common, id: id + "-timeline", name: "The bridge foretold",
    note: "Read to the right through Milton’s twelve books. Read upward through the events they describe. The first high point gives away the bridge. The poem then returns us to Satan in mid-flight. Follow the second steep turn down to Raphael’s war in Heaven.",
    geography: { chart: "timeline", archetype: "warp", calendar: "Selected scenes in the twelve books", cartouche: [303, 51],
      chronology: {
        basis: "The narrator looks ahead from II.1023–1033 to X.301–350. Raphael looks back at the descent in VI.871–879. Michael shows the flood in XI.842–851 before Adam and Eve leave in XII.625–649.",
        uncertainty: "The steps give order alone. The pause at the lake, creation and Adam’s earliest memory share a broad interval. Their positions leave the relation between human and heavenly days open.",
        travel: "Satan crosses Chaos without a road in Book II and returns by the causeway in X.414–420. Adam stays on the hill while Michael shows him the future.", refs: [0] },
      warp: { mode: "narrative", readingScale: { unit: "passage", segments: [{ id: "verse", t0: 0, t1: events.length + 1 }] },
        storyScale: { unit: "scene", segments: [{ id: "action", t0: 0, t1: 25 }] }, storyLabel: "Order of events",
        storyTicks: [tick(1, "Rebellion"), tick(4, "Before council"), tick(7, "Chaos"), tick(10, "Eden"),
          tick(13, "Raphael"), tick(17, "Causeway"), tick(20, "Michael"), tick(22, "Exile"), tick(24, "Posterity")] },
      axis: { label: "Books in reading order", ticks }, tracks: [{ id: "poem", label: "Milton’s poem", tint: "#934328", kind: "thread" }],
      events, links,
      annotations: [
        { at: [203, 139], width: 343, title: "Two passages, one bridge",
          text: "The narrator borrows a scene from Book X. Even before Satan can see his destination, we know how easily he will get back." },
        { at: [591, 139], width: 325, title: "After the fall",
          text: "The forecast in Book II waits for two choices. Earth responds once when Eve eats and again when Adam does." },
        { at: [987, 629], width: 307, title: "Two nines",
          text: "Raphael counts the time spent falling. In the opening lines the narrator measures the stupor that follows." },
        { at: [987, 760], width: 307, title: "Beyond the gate",
          text: "Adam sees the Flood. He hears about Abraham after his eyes tire. Both lie beyond the last line of his walk with Eve." },
      ] },
    books: book("The curve follows the order of passages in the twelve-book text. Its jumps mark changes of speaker or time. A shared height can also hold events whose precise relation remains open.",
      [{ name: "The telling", major: true, stops: events.map(e => e.name), refs: [0],
        note: "The narrator, Raphael, Adam and Michael carry the poem back and forth across the Fall." }]) };
}

// One gap twice. The two medallions concern the reader’s advance
// knowledge, while the arrows concern the travellers’ actual movements.
function readings() {
  const spec = [];
  const add = mark => spec.push(mark);
  const evidence = (id, name, passage) => ({ id, name, books: [title], ...passage });
  const words = (x, y, text, size, style = "label", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const stroke = (points, weight, tint = "ink", line) => add({ mark: "rule", points, weight, tint, line });
  const badge = (x, y, r, shape, tint, key, name, passage) =>
    add({ mark: "dot", at: [x, y], r, tint, shape, ...evidence(key, name, passage) });
  const card = (x, y, w, title, text, key, passage, tint = "ink") =>
    add({ mark: "card", box: [x - w / 2, y - 38, w, 76], tint, size: 22, title, text, ...evidence(key, title, passage) });
  const flight = (from, to, via, key, name, passage) =>
    add({ mark: "link", from, to, via, tint: "blue", weight: 4, line: "dashed", arrow: "end", ...evidence(key, name, passage) });
  card(212, 95, 313, "The council falls silent", "Who will go?", "council",
    cite("II.410–429", "Every face reflects the same alarm. No one offers to make the crossing."));
  card(1188, 95, 313, "Satan rises", "No time for a rival", "claim", council);
  words(700, 209, "Book II   ·   Satan alone", 20, "heading", "blue");
  words(700, 256, "The traveller still has to struggle", 31);
  for (const y of [345, 700]) {
    const early = y === 345;
    const a = early ? open : cite("X.282–300", "Sin and Death drive matter toward the mouth of Hell. Death strikes it with his mace and makes it solid.");
    badge(148, y, 23, "square", "gold", early ? "gate" : "mole", early ? "Sin opens the gates" : "The builders start", a);
    badge(1252, y, 23, "diamond", "teal", early ? "landing" : "pins", early ? "The first landing" : "Chains at the landing", early ? landing : bridge);
    words(148, y - 52, "Hell", 28);
    words(1252, y - 52, "Outer wall", 28);
    words(148, y + 61, early ? "Sin turns the key" : "Death strikes soil", 20, "caption");
    words(1252, y + 61, early ? "Satan lands" : "The chains hold", 20, "caption");
  }
  badge(430, 393, 10, "circle", "blue", "drop", "The drop", drop);
  badge(780, 343, 10, "circle", "blue", "throne", "The way ahead", directions);
  flight("gate", "drop", [[287, 321], [350, 267], [402, 277]], "launch", "The smoke gives way", drop);
  flight("drop", "throne", [[491, 303], [551, 375], [596, 338], [631, 369]], "struggle", "Feet and wings",
    cite("II.939–962", "Satan cannot keep to a single way of moving. He steers by the noise of the court of Chaos."));
  flight("throne", "landing", [[856, 300], [944, 324], [1006, 284], [1090, 329]], "light", "Back to the light",
    cite("II.1034–1055", "After the glimpse of the future the narrator resumes the journey. The light grows, the turmoil lessens and Satan can see the hanging world."));
  words(426, 433, "A sudden fall", 20, "caption", "blue");
  words(790, 388, "Chaos gives directions", 20, "caption", "blue");
  words(1071, 382, "The first light", 20, "caption", "blue");

  // Between the crossings, isolate the narrator’s jump and the condition
  // that has to be met before its other end can be reached.
  stroke([[49, 469], [1351, 469]], 0.9);
  stroke([[49, 598], [1351, 598]], 0.9);
  badge(105, 531, 27, "ring", "red", "forecast", "The narrator looks ahead", forecast);
  words(295, 518, "II.1023–1033", 21, "heading", "red");
  words(295, 557, "Spirits will pass both ways", 25);
  card(621, 532, 142, "Eve eats", "IX.781", "eat", eat, "green");
  card(789, 532, 146, "Adam eats", "IX.997", "join", join, "green");
  words(1101, 518, "X.301–350", 21, "heading", "red");
  words(1101, 557, "Sin and Death build", 25);
  badge(1295, 531, 27, "circle", "red", "bridge", "The crossing completed", bridge);
  words(700, 651, "Book X   ·   The same track", 20, "heading", "red");
  add({ mark: "link", from: "mole", to: "pins", arrow: "both", tint: "red", weight: 6, line: "double",
    ...evidence("traffic", "A two-way road", cite("II.1029–1033 · X.301–320", "The forecast promises traffic both ways. The completed work follows Satan’s path right up to his old landing place.")) });
  // A single unmeasured span. The arch is a mark for the causeway, not
  // a claim about the number of piers or how the builders engineered it.
  const curve = (rx, ry) => arc(700, 887, rx, ry, 180, 360, 64).map(q => q.map(round));
  add({ mark: "shape", points: [...curve(441, 164), ...curve(408, 137).reverse(), [259, 887]], tint: "red", fill: "red", weight: 2.4 });
  stroke(curve(450, 173), 1.4, "red");
  add({ mark: "link", from: [991, 826], to: [409, 826], arrow: "end", weight: 4, tint: "teal",
    ...evidence("return", "Satan takes the road", back) });
  words(700, 868, "Satan returns to Hell", 29, "label", "teal");
  words(700, 905, "X.410–420", 17, "heading");
  return { ...common, id: id + "-bridge", name: "One road, twice told",
    note: "Read across the broken flight. Between the thrones of Chaos and the first glimmer of light, the narrator jumps forward. The open circle marks that glimpse. The solid one marks the work done in Book X. The last arrow follows Satan back.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 102],
      subtitle: "Who can cross, and when?", spec },
    books: book("The gates and the outer wall stay fixed in both scenes. The arch stands for the whole causeway. It gives no measurement or count of spans. The forecast belongs to the narrator.") };
}

// Sin tells the story at the gate. The two incest marks do different
// work. The first makes Death Satan’s son as well as his grandson.
// The second is explicitly a rape in Sin’s account.
function family() {
  const rows = [186, 372, 578, 796];
  const t = tree({ rows });
  const keeper = "#245e62", rust = "#923426";
  const person = (id, row, name, epithet, passage, house, kind = "person") =>
    t.person(id, row, name, epithet, { kind, house, w: 246, h: 94, size: 18,
      major: true, solid: house === "keepers", ...passage });
  person("satan", 0, "Satan", "Father twice over",
    cite("II.737–746, 815–822 · X.384–390", "At first Satan denies knowing either guard. After Sin speaks, he calls her daughter. On his return he acknowledges both his ties to Death."), "traveller");
  person("sin", 1, "Sin", "Daughter of Satan",
    cite("II.746–779, 871–889", "Sin says she sprang armed from Satan’s head at the rebel assembly. Cast down with the host, she received the key and the charge to keep the gates shut."), "keepers");
  person("death", 2, "Death", "Son and grandson",
    cite("II.778–805 · X.293–300, 384", "Sin says she bore Satan’s child after the fall from Heaven. Her son turns on her. Later the two guards build together, and Death uses his mace to harden the earth they gather."), "keepers");
  person("hounds", 3, "Hell-hounds", "Children of Sin and Death",
    cite("II.650–659, 790–805", "Sin says Death raped her and fathered the hounds. They keep returning to her womb, gnaw at her and break out again. Milton gives no fixed number."), "hounds", "animal");
  t.link("satan", "sin", "parent", { via: [[899, rows[0]]], label: "Daughter",
    note: "II.746–767 · Sin recalls her birth from Satan’s head. She says he saw his own likeness in her." });
  t.marry("satan", "sin", ["death"], { kind: "incest", color: rust, weight: 5, label: "Father and daughter",
    note: "II.763–767, 778–787 · Sin says that she conceived Death by her father in Heaven and bore him in Hell." });
  t.marry("sin", "death", ["hounds"], { kind: "incest", color: rust, weight: 5, label: "Death rapes Sin",
    note: "II.790–805 · Sin names the assault and identifies her own son as the father of the hounds." });
  const { nodes, unions, edges } = t.layout();
  // Offset mother and child in each pair so their second relationship
  // can be followed back across the gap without obscuring a card.
  for (const node of nodes) node.at[0] = node.generation % 2 ? 899 : 501;
  unions[0].at = [501, rows[1]];
  unions[1].at = [899, rows[2]];
  const words = (x, y, text, size = 22, italic = false) => ({ at: [x, y], text, size, italic });
  const ink = (points, fill = "trim") => ({
    path: "M" + points.map(p => p.map(round).join(" ")).join("L") + "Z", stroke: "pen", weight: 1.2, fill,
  });
  const key = [
    ink([[204, 336], [219, 336], [219, 440], [248, 440], [248, 454], [235, 454], [235, 469],
      [248, 469], [248, 488], [219, 488], [219, 500], [204, 500]]),
    ink(ring(211, 316, 45, 45, 32)), ink(ring(211, 316, 29, 29, 32), "paper"),
    ink(box(193, 368, 37, 12)), ink(box(193, 419, 37, 12)),
  ];
  const chain = times(5, i => {
    const w = i % 2 ? 12 : 30, y = 292 + 42 * i;
    return [ink(ring(1193, y, w, 40, 20)), ink(ring(1193, y, w - 8, 29, 20), "paper")];
  }).flat();
  const vignettes = [
    { name: "The key", ...cite("II.746–779, 871–889", "At the gates Sin tells her father of her birth and the charge he wants her to break. " + open.note), marks: [words(187, 144, "At the gate", 35), words(187, 192, "Sin recalls her birth.", 21, true), ...key,
      words(210, 554, "Sin opens the way.", 24), words(210, 588, "Her father goes alone.", 22, true),
      words(210, 629, "II.871–889", 18)] },
    { name: "The chain", ...cite("X.301–350, 384–390", bridge.note + " Satan greets them both as his children."), marks: [words(1211, 144, "At the wall", 35), words(1211, 192, "Satan knows his children.", 21, true), ...chain,
      words(1192, 554, "Both guards build.", 24), words(1192, 588, "Their father returns.", 22, true),
      words(1192, 629, "X.301–350", 18)] },
    { name: "Sin’s account of the births", ...cite("II.763–805", "Sin says she bore Death by Satan and the hounds by Death."),
      marks: [words(645, 344, "Father and daughter", 21, true),
        words(755, 549, "Death rapes Sin", 21, true)] },
    { name: "A double address", ...cite("X.384–390", "Satan’s greeting confirms the double kinship that Sin described at the gate."),
      marks: [words(438, 763, "“Son and Grandchild both”", 34, true),
        words(438, 813, "Satan greets Death at the bridge.", 23), words(438, 853, "X.384", 18)] },
  ];
  return { ...common, id: id + "-kin", name: "Sin’s account at the gate",
    note: "Start with Satan. The line to Sin makes Death his grandson. The first incest mark makes Death his son as well. Sin describes the second union as rape. Sin and Death guard the gates in Book II and build the bridge together in Book X.",
    geography: { chart: "genealogy", cartouche: [700, 58], nodes, unions, edges, vignettes, houses: [
      { id: "traveller", name: "Traveller", color: rust }, { id: "keepers", name: "Gatekeepers", color: keeper },
      { id: "hounds", name: "Hounds", color: "#79552a" }] },
    books: book("The family history belongs to Sin’s speech in II.746–814. The second incest mark records an assault. The hounds form a single group. The key and chain stand for the two ends of the crossing.") };
}

// The kit checks literal points. Keep the names in the final files so that
// routes, labels and the vertices they share continue to move together.
function emit(sheet, dir) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const names = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point.join(), name]));
    const anchor = p => names.get(p.join()) || p;
    const read = file => JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    const places = read("places.json"), geography = read("geography.json"), passages = read("passages.json");
    for (const place of Object.values(places.settlements)) place.at = anchor(place.at);
    for (const part of [...geography.structures, ...geography.lines]) part.points = part.points.map(anchor);
    for (const p of passages) if (p.via) p.via = p.via.map(anchor);
    writeJSON(spec, { ...read("map.json"), anchors: sheet.anchors });
    writeJSON(path.join(dir, "places.json"), places);
    writeJSON(path.join(dir, "geography.json"), geography);
    writeJSON(path.join(dir, "passages.json"), passages);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  if (bytes >= limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, bytes, "/", limit);
}
const build = { [id]: section, [id + "-timeline"]: chronology, [id + "-bridge"]: readings, [id + "-kin"]: family };
if (process.argv[2]) emit(build[path.basename(process.argv[2])](), process.argv[2]);
else for (const [key, make] of Object.entries(build)) emit(make(), path.join(__dirname, "../../data", key));
