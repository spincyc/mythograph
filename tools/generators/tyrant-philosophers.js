// node tools/generators/tyrant-philosophers.js [data/<sheet-id>]
// The settings have different witnesses and no shared route or clock.
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { writeJSON, writeSheet, weigh } = require("../kit/write");
const plates = require("../../data/plates/tchaikovsky.json");
const companion = "tyrant-philosophers";
const work = (id, title, suffix, refs) => ({
  title, id: companion + suffix, sources: refs.map(n => plates[id].sources[n - 1][1]),
});
const city = work("city-of-last-chances", "City of Last Chances", "", [1]);
const house = work("house-of-open-wounds", "House of Open Wounds", "-tent", [1]);
const siege = work("pretenders-to-the-throne-of-god", "Pretenders to the Throne of God", "-siege", [1, 2, 3, 6]);

function sheet({ title, sources, id }, suffix, name, note, limits, geography, routes = [], extra = {}) {
  return { id: id + suffix, title, name, author: "Adrian Tchaikovsky", category: "Science fiction", companion,
    preview: [0, 0, 1400, 960], sources, note, geography, books: [{ title, sources, limits, routes }], ...extra };
}
const proof = (locator, note, refs = [0]) => ({ locator, note, refs });
const ch = (pages, note) => proof("Chapter 1 · " + pages, note);
const label = (x, y, size = 19, kind = "chamber") => ({ at: [x, y], size, kind });
const spot = (at, dy, major = false) => ({ at, offset: [0, dy], major, kind: "illustrated" });
const leg = (from, to, via) => ({ from, to, via, mode: "land", directed: true });
function visitor(book) {
  return (id, place, label, page, note, event, item) => ({
    id, place, label, ...ch(page, note),
    links: [
      { label: "Read the sequence", hash: "#" + book.id + "-timeline?event=" + event },
      ...(item ? [{ label: book === city ? "Follow the cloth" : "Compare the silences",
        hash: "#" + book.id + (book === city ? "-gift" : "-voices") + "?item=" + item }] : []),
    ],
  });
}
const route = (name, note, visits, tint) => ({ name, note, refs: [0], tint, major: true,
  stops: visits.map(v => v.place), visits });
const wood = "#775744", gold = "#e7b957", cloth = "#ae4336", ash = "#50484d";
const fill = (x, y, w, h, tint, kind = "interior") => K.shape(K.box(x, y, w, h), kind, tint);
const diamond = (x, y, r) => [[x - r, y], [x, y - r], [x + r, y], [x, y + r]];

// The stitched edge is a tracking device. The room above keeps its plain blanket.
function lodging() {
  const floor = 770, upper = 465, top = 220, left = 160, partition = 500, back = 1020;
  const scale = 10.6, visit = visitor(city), day = "Yasnic’s room", tea = "Common room";
  const study = "Student’s room", yard = "Back yard";
  const anchors = { bed: [326, upper - 20], table: [735, floor - 14], gift: [363, floor - 14],
    fire: [1240, floor - 14], landing: [partition, upper - 20], foot: [685, floor - 14] };
  const yasnic = { scale, tint: "#335263", dress: "robe", hair: "#a9a6a3", flip: true };
  const mantle = (x, y, turn = 0) => K.place(K.group(
    K.shape([[0, 0], [36, -6], [49, 18], [46, 86], [33, 102], [12, 100], [-4, 92], [-7, 54]], "interior", cloth),
    K.times(5, i => K.shape(diamond(12 + i * 0.6, 12 + 16 * i, 6), "metal", gold)),
    K.line([[24, 4], [27, 82], [22, 97]], 1.1),
    K.times(5, i => K.line([[5 + 7 * i, 97], [3 + 7 * i, 108]], 1.35)),
  ), x, y, { turn });
  const scene = K.group(
    fill(0, 0, 1400, floor, "#d3d7d4"), K.skyline(0, 586, 1400,
      { low: 70, high: 188, step: [25, 71], tint: "#9299a3", depth: floor - 586 }),
    K.skyline(0, 677, 1400, { low: 45, high: 112, tint: "#726b69", depth: floor - 677 }),
    K.ground([[0, floor], [1400, floor]], 960, { tint: "#cab7a0" }),
    // One cut through the shelf, the stairs and the shared table.
    K.wall(left - 18, top - 10, partition - left + 36, upper - top + 32),
    K.roof(left - 22, top - 10, partition - left + 44, 137, { tint: "#5d5250", over: 18 }),
    fill(left, top, partition - left, upper - top, "#b6bfbd", "cutaway"),
    K.window(left + 19, top + 28, 90, 84, { style: "flat", tint: "#f1f1e9" }),
    K.times(7, i => K.line([[185 + i * 12, 320], [197 + i * 12, 296]], 1, "guide", 1.65)),
    F.bed(326, upper, { w: 24, scale, sleeper: true, blanket: "#7e877e" }),
    fill(406, top + 68, partition - 406, 10, wood, "roof"),
    F.person(457, top + 68, { scale: 4.4, pose: "crouch", flip: true, tint: "#79756f", hair: "#bdb6b1" }),
    K.wall(left - 18, upper, back - left + 36, floor - upper),
    fill(left, upper + 19, partition - left, floor - upper - 19, "#e4d4b6", "cutaway"),
    fill(partition + 18, upper + 19, back - partition - 18, floor - upper - 19, "#f5dbac", "cutaway"),
    // Door heads only. Leave openings below for the two routes.
    fill(partition, floor - 212, 18, 212, "#f3d1a5"),
    fill(back, floor - 212, 18, 212, "#c1b39b"),
    K.stairs(partition, floor, 194, floor - upper, 14, { tint: wood, flip: true, solid: false }),
    F.hearth(256, floor, { scale, w: 14, lit: false }), F.hearth(922, floor, { scale, w: 14 }),
    F.table(895, floor, { scale, w: 14 }),
    // Samovar by the common fire.
    K.shape([[853, 669], [864, 656], [847, 626], [842, 603], [901, 603], [895, 627], [879, 656], [890, 669]], "metal", gold),
    fill(856, 594, 31, 9, wood), K.line([[847, 630], [826, 630], [826, 638]], 3),
    F.person(629, floor, { scale, pose: "reach", dress: "gown", tint: "#658269" }),
    F.person(760, floor, { ...yasnic, pose: "reach" }), mantle(676, floor - 115),
    // The yard repeats the priest and the same edge of embroidery at the later moment.
    K.times(15, i => fill(1042 + 20 * i, floor - 125 + (i % 3) * 4, 18, 125, "#a58d70", "roof")),
    fill(1040, floor - 80, 302, 14, wood, "roof"),
    F.person(1110, floor, { ...yasnic, flip: false, pose: "kneel" }), mantle(1146, floor - 82, -39),
    F.fire(1248, floor, { scale: 8.5, logs: false }),
    K.times(17, i => K.shape(diamond(1240 + Math.sin(i * 4) * (9 + i), floor - 57 - 9 * i, 2 + i % 3), "interior", i % 3 ? ash : cloth)),
    // An enlargement of the two edges under the rooms, at the same horizontal scale.
    fill(139, 856, 336, 36, "#7e877e"),
    K.times(8, i => K.line([[146 + i * 40, 863], [169 + i * 40, 863]], 1)),
    fill(527, 856, 673, 36, cloth),
    K.times(21, i => K.shape(diamond(541 + 32 * i, 874, 11), "metal", gold)),
    K.times(14, i => K.shape(diamond(1210 + i * 9, 875 + Math.sin(i * 5) * 13, 7 - 0.35 * i), "interior", ash)),
  );
  const levels = { label: "Mother Ellaime’s house", description: "Only the rooms in Yasnic’s account appear.",
    levels: [
      { level: 1, code: "I", name: "Above the stairs", canonical: true, xLeft: left, xRight: partition, yTop: top, yBottom: upper },
      { level: 0, code: "G", name: "Ground floor", canonical: true, xLeft: left, xRight: back, yTop: upper, yBottom: floor },
    ] };
  const places = { settlements: {
    [day]: spot(anchors.bed, 33, true), [study]: spot(anchors.gift, 40), [tea]: spot(anchors.table, 40, true), [yard]: spot(anchors.fire, 40, true),
  }, titles: {
    "Morning · God wants a blanket": label(327, 49, 21),
    "Evening · Yasnic blesses the student": label(970, 258, 28),
    "God has refused her": label(970, 303, 23, "warning"),
    "His blanket stays": label(308, 929),
    "Her embroidered blanket burns": label(883, 929, 24, "warning"),
  }, details: {
    "God on the shelf": { at: [430, 275], offset: [-8, -10], minZoom: 1.7 },
    "Samovar": { at: [865, 604], offset: [-8, -29], minZoom: 1.9 },
  } };
  const routes = [
    route("The embroidered blanket", "Chapter 1 · pp. 8–10. The student brings her blanket to Yasnic. He takes it into the yard.", [
      visit("cloth/room", study, "By her own fireplace", "p. 9", "The student fetches the better of the two blankets.", "fetch", "student"),
      visit("cloth/gift", tea, "Into his hands", "p. 9", "She accepts the priest’s blessing and insists he keep the gift.", "gift", "blessing"),
      visit("cloth/fire", yard, "A corner catches", "pp. 9–10", "Yasnic burns the student’s embroidery. The thought of swapping the two blankets stays a thought.", "ash", "ash"),
    ], cloth),
    route("Yasnic", "Chapter 1 · pp. 1–5. The morning request ends at the common table. The day’s search for work takes place elsewhere.", [
      visit("priest/bed", day, "A cold morning", "pp. 1–2", "The god on the shelf has shrunk again. Yasnic has a single blanket to offer.", "cold", "own"),
      visit("priest/tea", tea, "An extra blanket?", "pp. 3–5", "Ellaime shakes her head. Yasnic imagines a poorer lodger losing a blanket to him.", "refusal", "lodger"),
    ], "#335263"),
  ];
  const passages = [leg(study, tea, [[partition + 9, floor - 14]]), leg(tea, yard, [[back + 9, floor - 14]]),
    leg(day, tea, [anchors.landing, anchors.foot])];
  return sheet(city, "", "Two blankets", "Read down from morning to evening. Upstairs the priest keeps his only blanket. Below, follow the stitching from the student’s hands to the small fire. The priest appears again in the yard.",
    "Chapter 1, printed pp. 1–10. The stairs, ground-floor room, samovar and back yard come from the chapter. Room sizes, paths, costume and the diamond pattern are illustrative. The two strips below compare the cloth.",
    { chart: "elevation", horizon: floor, cartouche: [1020, 97], levels, allEstimated: true, scale: { label: "Ilmar · room and yard" } },
    routes, { scene, places, passages, anchors });
}

// The tent opens from left to right. Only the outward edge, the deeper
// station and the pipe corner have a relative position in the chapter.
function tent() {
  const floor = 735, eave = 378, peak = 99, pole = 708, left = 124, right = 1278;
  const scale = 9, visit = visitor(house);
  const anchors = { tent: [192, floor - 24], row: [425, floor - 24], ear: [451, floor - 126],
    inner: [956, floor - 24], corner: [1174, floor - 24] };
  const load = (x, y, tint) => [
    F.person(x, y, { scale, pose: "lie", tint, flip: true }),
    fill(x - 110, y, 220, 10, tint, "roof"),
    K.shape([[x - 86, y + 10], [x - 61, y + 19], [x + 75, y + 16], [x + 88, y + 10]], "interior", tint),
  ];
  // A cutaway at the moment of the hand signal. The tent skin hangs between the poles.
  const roof = K.smooth([[left, eave], [298, 335], [502, 253], [pole, peak], [930, 251], [1102, 332], [right, eave]], 20);
  const sound = (x, y, sign) => [13, 24, 35].map(r =>
    K.line(K.arc(x, y, r, r * 1.3, sign * 180 - 34, sign * 180 + 34, 12), 2.3));
  const scene = K.group(
    K.ground([[0, floor], [1400, floor]], 960, { tint: "#b2a58e" }),
    K.shape([[left, floor], ...roof, [right, floor]], "cutaway", "#e7d9be"),
    K.shape([...roof, ...K.offset(roof, 42).reverse()], "roof", "#77523b", "diagonal"),
    K.times(7, i => {
      const h = i / 7;
      return K.shape(K.smooth([[left + (right - left) * h, eave + 26], [left + (right - left) * (h + 0.07), eave + 46],
        [left + (right - left) * (h + 1 / 7), eave + 26]], 15), "interior", "#8e6d52");
    }),
    fill(left, eave + 4, right - left, 24, "#8a694b", "roof"),
    [left, right].map((x, i) => [
      fill(x - 7, eave - 9, 14, floor - eave + 9, wood, "roof"),
      K.line([[x, eave], [x + (i ? 97 : -97), floor]], 2, "cable"),
    ]),
    fill(pole - 7, peak - 29, 14, eave - peak + 33, wood, "roof"),
    K.times(3, i => K.line([[pole - 8, peak - 10 + 3 * i], [pole + 8, peak - 10 + 3 * i]], 1)),
    K.times(3, i => K.line([[left + 170 + i * 52, eave + 3], [pole - 7, peak + 101 + 28 * i]], 1, "cable")),
    K.times(3, i => K.line([[right - 170 - i * 52, eave + 3], [pole + 7, peak + 101 + 28 * i]], 1, "cable")),
    load(244, floor - 19, "#94745b"), sound(330, floor - 38, 0),
    F.person(391, floor, { scale, tint: "#827869", pose: "bow" }),
    F.person(472, floor, { scale, tint: "#874434", pose: "point" }),
    // The signal and carried patient are aligned with the inner station.
    [585, 860].map(x => F.person(x, floor, { scale, tint: "#677984", pose: "carry", flip: x > 720 })),
    load(723, floor - 83, cloth),
    K.shape(K.arrow([[588, 527], [735, 515], [887, 527]], { tail: 10, neck: 12, head: 32, length: 38 }), "roof", cloth),
    F.table(987, floor, { w: 19, scale }),
    // Saw and tongs stand for the work named on p. 3.
    K.shape([[929, 594], [1018, 627], ...K.times(15, i => [1013 - i * 6, 648 - i * 2 - (i % 2) * 5])], "metal", "#c3c6c3"),
    K.shape([[900, 582], [938, 596], [926, 625], [889, 611]], "roof", wood),
    K.line([[1037, 646], [1057, 633], [1027, 560]], 4), K.line([[1066, 646], [1047, 633], [1072, 560]], 4),
    F.person(1184, floor, { scale, flip: true, pose: "hold", tint: "#665043", hair: "#ddd5c0" }),
    K.shape(K.ribbon([[1175, 607], [1121, 651]], 5, 11), "roof", "#95623d"), sound(1111, 651, 1),
    K.line([[168, 820], [1232, 820]], 1),
    // A rest within the perpetual cries. No height or length encodes a measurement.
    [223, 315, 407, 993, 1085, 1177].map(x => K.times(4, i =>
      K.line(K.arc(x, 876, 10 + i * 9, 28 + i * 6, -47, 47, 16), 2))),
  );
  const front = "Tent entrance", fallen = "The wounded", inward = "Saw and tongs", far = "Pipe corner", ear = "The Butcher’s ear";
  const places = { settlements: {
    [front]: spot(anchors.tent, 62), [fallen]: spot(anchors.row, 62, true), [ear]: spot(anchors.ear, -53),
    [inward]: spot(anchors.inner, 62, true), [far]: spot(anchors.corner, 62),
  }, titles: {
    "The silent man goes deeper in": label(735, 485, 27, "warning"),
    "A hand signal": label(495, 536), "The pipe": label(1188, 533),
    "Shattered ribs": label(730, 871, 25),
    "One of the first for care": label(730, 908, 20, "warning"),
  }, details: {
    "The orderly": { at: [396, 632], offset: [-25, -22], minZoom: 2.1 },
    "A different man goes here": { at: [1192, 710], offset: [0, -16], minZoom: 2.4 },
  } };
  const first = route("The silent man", "Chapter 1 · pp. 2–3. The Butcher signals. The stretcher with the man whose ribs have shattered goes deeper inside.", [
    visit("ribs/line", fallen, "Among the cries", "pp. 2–3", "The Butcher looks along the line. Among several quiet casualties he picks out a man with broken ribs.", "ribs", "ribs"),
    visit("ribs/inside", inward, "Deeper into the tent", "p. 3", "The assistants take over. The passage names their tools and leaves the outcome open.", "inward", "inward"),
  ], cloth);
  const routes = [first,
    route("The orderly", "Chapter 1 · p. 2. The bearers withdraw. She stays to report.", [
      visit("orderly/bearers", front, "Outside with the bearers", "p. 2", "She has gathered news of the fighting outside.", "bearers"),
      visit("orderly/brief", ear, "A short briefing", "p. 2", "She leans towards the Butcher and tells him how the soldiers came by their wounds.", "brief", "brief"),
    ], "#6b4d8f"),
    route("The gutshot man", "Chapter 1 · p. 3. The far corner belongs to a different casualty.", [
      visit("gut/line", fallen, "A second destination", "p. 3", "The Butcher also sees a chance to save a man with an abdominal wound.", "gut"),
      visit("gut/pipe", far, "Beside the musician", "p. 3", "The old man is already playing in the far corner when this patient goes there.", "pipe", "pipe"),
    ], "#275c6b"),
  ];
  return sheet(house, "", "The Butcher’s tent",
    "Follow the stretcher under the arrow. The Butcher sends the man with broken ribs farther in. The corner where the pipe plays is for another man. The curves stand for sound.",
    "Hell – The Butcher, pp. 1–3. The entrance, inner station and far corner give a relative order only. Canvas, clothing, tools and the paths across the floor are illustrative. The chapter gives no sound levels or waiting times.",
    { chart: "elevation", horizon: floor, cartouche: [277, 115], allEstimated: true, scale: { label: "From the entrance inwards" } },
    routes, { scene, places, anchors, passages: [
      leg(fallen, inward, [[720, floor - 33]]), leg(front, ear, [[334, floor - 114]]), leg(fallen, far, [[761, floor - 9]]),
    ] });
}

function board(book, suffix, name, note, limits, cartouche, subtitle, spec) {
  return sheet(book, suffix, name, note, limits, {
    chart: "diagram", archetype: "board", cartouche, subtitle, spec: spec.flat(Infinity),
  });
}
function card(id, x, y, w, title, text, evidence, size = 28, style = {}) {
  return { mark: "card", shape: "plain", id, box: [x - w / 2, y - 43, w, 86], title, text, size, ...evidence, ...style };
}
const link = (from, to, name, evidence, opts = {}) => ({
  mark: "link", id: from + "-" + to, from, to, name, arrow: "end", weight: 2, ...evidence, ...opts,
});
const word = (x, y, text, size = 19, style = "heading", tint = "ink") => ({ mark: "text", at: [x, y], text, style, size, tint });
const line = (points, weight = 1, tint = "ink", style = "solid") => ({ mark: "rule", points, weight, tint, line: style });
const patch = (points, tint, opts = {}) => ({ mark: "shape", points: [...points, points[0]], fill: tint, tint, weight: 1.5, ...opts });
const ring = (x, y, r) => K.ring(x, y, r, r, 40).map(p => p.map(K.round));

function gift() {
  // Draw the embroidery once as a single long border. The stitches turn
  // into ash at the right, under the only actual sacrifice.
  const edge = K.smooth([[85, 693], [290, 741], [560, 704], [810, 743], [1009, 713], [1124, 705]], 20);
  const points = pts => pts.map(p => p.map(K.round));
  const stitches = [...edge.keys()].filter(i => !(i % 2) && i > 0 && i + 1 < edge.length);
  const swatch = K.rough([[75, 824], [223, 809], [392, 843], [639, 822], [845, 837],
    [1032, 803], [1155, 784], [1144, 709], ...edge.slice().reverse()], { seed: 4, amp: 5 });
  const flames = K.place(K.group(F.fire(0, 0, { logs: false })), 1145, 776, { scale: 20 });
  const ash = K.times(21, i => patch(diamond(1182 + i * 7, 701 + Math.sin(i * 2.7) * 32 - 4.6 * i, 6 - i / 5), "ink"));
  return board(city, "-gift", "A priest’s blessing",
    "Read the blessing down to the student. Follow her gift across to the yard. Select Yasnic’s blanket to see the exchange he considers. The dotted line stops at the thought.",
    "Chapter 1, pp. 1–10. Ellaime refuses an extra blanket. Another lodger’s loss and the swap remain possibilities. Only the student’s gift burns. The pattern is illustrative.",
    [240, 116], "Mother Ellaime’s boarding house · Chapter 1", [
      word(694, 51, "His blanket", 17), word(1118, 51, "An extra blanket?", 17),
      card("own", 694, 131, 294, "Yasnic keeps his", "Threadbare · pp. 1–2, 10",
        ch("pp. 1–2, 10", "Yasnic has only one. He thinks of burning it in place of the student’s better blanket."), 32, { shape: "round", tint: "teal" }),
      card("lodger", 1118, 131, 309, "Another lodger", "Who would go cold? · p. 4",
        ch("pp. 4–5", "Ellaime will supply no extra blanket without money. Yasnic fears even a paying lodger would take warmth from someone poorer."), 29, { line: "dashed", shape: "box" }),
      line([[64, 225], [1336, 225]], 1.2, "gold"),
      word(245, 278, "By the samovar · p. 8", 16), word(694, 278, "His own words · p. 9", 16),
      card("god", 245, 357, 270, "God refuses", "The student has no faith in him",
        ch("p. 8", "God insists on faith or conversion. A request from his only priest cannot change his answer.")),
      card("blessing", 694, 357, 362, "Yasnic blesses her", "He speaks for himself",
        ch("pp. 8–9", "The student trusts Yasnic. He tells her exactly how little authority his blessing carries."), 42, { shape: "round", tint: "teal" }),
      link("god", "blessing", "Two answers", ch("pp. 8–9", "Yasnic could pass off his blessing as God’s. Instead he tells her the difference."), { arrow: "none", line: "dashed" }),
      card("swap", 1118, 357, 309, "A swap?", "He resists the temptation · p. 10",
        ch("p. 10", "Keeping the better blanket would put Yasnic first. He leaves his own out of the fire."), 29, { shape: "box", line: "dotted" }),
      link("own", "swap", "A thought only", ch("p. 10", "The idea of a substitution never becomes an exchange."), {
        line: "dotted", onFocus: "own", via: [[917, 131], [917, 357]], weight: 3, arrow: "none" }),
      card("student", 245, 566, 301, "The student", "She accepts his blessing · p. 9",
        ch("p. 9", "She goes to her own room and comes back with a blanket. Her important undertaking is an art exhibition."), 32),
      link("blessing", "student", "The personal blessing", ch("p. 9", "He offers his own blessing. She accepts it."), { tint: "teal", weight: 4 }),
      card("priest", 694, 566, 276, "Into his hands", "The student insists · p. 9",
        ch("p. 9", "The priest doubts he has earned the student’s gift. She puts it into his hands anyway."), 31),
      card("ash", 1118, 566, 327, "Her blanket burns", "The back yard · p. 10",
        ch("pp. 9–10", "A corner of the embroidery catches. Yasnic thinks of the work that went into it as he turns the gift to ash."), 36, { shape: "box", tint: "red", weight: 3 }),
      link("student", "priest", "Her blanket", ch("p. 9", "The student hands her embroidered blanket to Yasnic."), { weight: 6, tint: "red" }),
      link("priest", "ash", "His offering", ch("pp. 9–10", "He offers the student’s blanket to God."), { weight: 6, tint: "red" }),
      patch(points(swatch), "red", { id: "embroidery", name: "The embroidered edge",
        ...ch("pp. 9–10", "Even after moths have eaten the cloth, traces of embroidery remain. The diamonds stand for the work Yasnic admires.") }),
      line(points(K.offset(edge, 14)), 1.4, "red", "dashed"),
      line(points(K.offset(edge, 60)), 1.4, "red", "dashed"),
      stitches.map(i => patch(points(diamond(edge[i][0], edge[i][1] + 37, 14)), "gold", { weight: 2.1 })),
      flames.structures.map((s, i) => patch(points(s.points), i ? "gold" : "orange", { weight: 3 })), ash,
      word(700, 904, "The student’s embroidery goes up in smoke", 28, "caption", "red"),
    ]);
}

function voices() {
  // A rest is an explicit description of one patient. Empty spaces carry no value.
  const left = 247, middle = 706, right = 1156;
  const rest = (x, y, detail) => [patch(ring(x, y, 43), "teal", { fill: "paper", weight: 2.7, ...detail }),
    patch([[x - 6, y - 29], [x + 11, y - 9], [x + 1, y], [x + 13, y + 11], [x, y + 10],
      [x - 6, y + 14], [x + 1, y + 27], [x - 13, y + 17], [x - 12, y + 7], [x - 2, y + 5],
      [x + 4, y + 7], [x - 10, y - 5], [x, y - 15]], "teal", { weight: 3 })];
  const cry = (x, y) => [-1, 1].flatMap(dir => K.times(5, k => {
    const angle = dir < 0 ? 180 : 0;
    return line(K.arc(x, y, 22 + 14 * k, 30 + 9 * k, angle - 36, angle + 36, 14)
      .map(p => p.map(K.round)), 3, "red");
  }));
  return board(house, "-voices", "Three silences",
    "Read each case down. The man with shattered ribs, the woman who loses a hand and the man with a shattered pelvis all fall quiet or arrive quiet. Only the first of these three goes directly to the assistants.",
    "Chapter 1, printed pp. 1–4 and 7–8. A rest marks explicit silence. Curves mark cries. The marks measure neither volume nor time. A blank says nothing about a patient’s condition.",
    [244, 119], "Hell – The Butcher · Chapter 1", [
      card("brief", middle, 95, 334, "The orderly", "She briefs the Butcher · p. 2",
        ch("p. 2", "The woman stays to pass on news gathered outside with the bearers."), 34),
      card("butcher", right, 95, 342, "The Butcher", "He looks along the line · p. 2",
        ch("p. 2", "The briefing gives him context. His eye and his hands must do the sorting."), 34),
      link("brief", "butcher", "At his ear", ch("p. 2", "She relays the circumstances of the casualties."), { line: "dotted", weight: 3 }),
      word(917, 178, "Cries fill the tent", 22, "caption", "red"),
      line([[60, 219], [1340, 219]], 1.2, "gold"),
      [476, 932].map(x => line([[x, 248], [x, 805]], 1.3, "gold")),
      word(left, 272, "Silent at the outset", 18), word(middle, 272, "From cries to silence", 18), word(right, 272, "Quiet before the dose", 18),
      rest(left, 352, { id: "quiet", name: "A rest amid the cries",
        ...ch("pp. 2–3", "The silence of this man stands out in a tent full of cries.") }),
      cry(middle, 352), rest(right, 352),
      card("ribs", left, 468, 325, "Shattered ribs", "Silent · p. 3",
        ch("p. 3", "This quiet man can still be saved. The Butcher signals with his hands."), 39, { tint: "teal", shape: "round" }),
      card("hand", middle, 468, 322, "Missing hand", "Screaming · p. 2",
        ch("pp. 2–3", "The woman cries out over her lost hand. The Butcher judges she can wait."), 31),
      card("pelvis", right, 468, 308, "Shattered pelvis", "Awake and silent · p. 4",
        ch("p. 4", "The man with the pelvic and spinal injury has fallen quiet despite the pain."), 31),
      card("inward", left, 675, 325, "Deeper inside", "Saw and tongs · p. 3",
        ch("p. 3", "His stretcher goes to the assistants deeper in the tent. The chapter leaves his recovery open."), 39, { tint: "teal", shape: "round" }),
      card("phial", middle, 675, 338, "A glass phial", "She falls quiet · p. 3",
        ch("p. 3", "The woman swallows what he gives her. Her silence follows the dose."), 31),
      card("flask", right, 675, 338, "The black flask", "A triple dose · p. 4",
        ch("p. 4", "His screaming has already stopped when the Butcher administers the triple dose."), 31),
      link("quiet", "ribs", "Silent on arrival", ch("p. 3", "The man chosen for treatment is silent."), {
        onFocus: "ribs", tint: "teal", arrow: "none", weight: 3,
      }),
      link("ribs", "inward", "The hand signal", ch("p. 3", "A gesture sends the stretcher on."), { tint: "teal", weight: 7 }),
      link("hand", "phial", "A different silence", ch("pp. 2–3", "Her screams give way to silence after the phial.")),
      link("pelvis", "flask", "Quiet already", ch("p. 4", "The Butcher has another purpose for the black flask.")),
      rest(middle, 775),
      word(left, 789, "The assistants take over", 25, "caption", "teal"),
      word(right, 789, "Still in pain", 25, "caption", "red"),
      line([[56, 842], [1344, 842]], 1.2, "gold"),
      card("pipe", 346, 886, 470, "The pipe in the corner", "Already playing · p. 3",
        ch("pp. 3, 7–8", "The old man plays near another patient, the gutshot man. The Butcher allows the music because it works."), 26),
      word(966, 897, "The rest marks one patient’s silence", 25, "caption", "teal"),
    ]);
}

function factions() {
  const winter = (note) => proof("Bloomsbury · synopsis and winter catalogue, PDF p. 33", note, [0, 3]);
  const camp = proof("Google Books · PT31", "Kiffel ea Leachan crosses a Pal camp over the ruined streets. Her position here tells us where she walks.", [1]);
  const recognition = proof("Google Books · PT41", "Niev recognises Kiffel as the champion of Eres Ffenegh.", [2]);
  const champion = proof("Google Books · PT31, PT41", "The two passages show Kiffel crossing the camp and Niev recognising her as city champion. They give no change of allegiance.", [1, 2]);
  // A single origin branches into two opposing standards. Keep the walk
  // below the siege line so neither camp acquires a recruit by implication.
  const standard = (x, sign, tint) => {
    const pts = coords => coords.map(([a, b]) => [x + sign * a, b]);
    return [line(pts([[0, 92], [0, 361]]), 5, tint),
      patch(pts([[0, 116], [102, 145], [165, 130], [209, 158], [168, 189], [193, 227], [90, 216], [0, 197]]), tint),
      patch(pts([[0, 70], [10, 88], [0, 98], [-10, 88]]), "gold"),
      patch(pts([[49, 150], [74, 181], [49, 203], [24, 173]]), "gold", { fill: "paper" })];
  };
  const tents = [215, 401, 571, 843, 1017, 1185].map((x, i) => {
    const t = B.tent(x, 823, { w: 30, h: 18 + 2 * (i % 2), scale: 4.6 });
    return [t.structures.map((s, j) => patch(s.points.map(p => p.map(K.round)), j ? "ink" : "gold")),
      t.lines.map(l => line(l.points.map(p => p.map(K.round)), 1.8))];
  });
  return board(siege, "", "Pals on both sides",
    "Choose Pal to see both forces. Local defenders fight alongside Pal renegades. A Pal army besieges them. Select Kiffel to compare a place in the first passage with an office in the second.",
    "The winter catalogue and book page differ over how well the allies get along. PT31 and PT41 give a crossing and a recognition. The tents, broken paving and matching emblems are symbols. Their number and position say nothing about the armies’ size or deployment.",
    [700, 113], "Winter at Eres Ffenegh", [
      standard(84, 1, "teal"), standard(1316, -1, "red"),
      word(398, 171, "Defenders", 20, "heading", "teal"), word(1002, 171, "Besiegers", 20, "heading", "red"),
      card("pal", 700, 287, 159, "Pal", "One origin", winter("The same name occurs on either side of the siege."), 51, { shape: "round", tint: "gold" }),
      card("renegades", 352, 287, 355, "Pal renegades", "With the local defenders", winter("The renegades defend Eres Ffenegh alongside local forces."), 41, { shape: "box", tint: "teal" }),
      card("army", 1048, 287, 355, "Pal army", "Outside the city", winter("The besieging army also comes from the Pals."), 41, { shape: "box", tint: "red" }),
      // A fine rule shows the common origin. Selecting it traces each side in its own colour.
      line([[530, 287], [620, 287]], 2, "teal"), line([[780, 287], [870, 287]], 2, "red"),
      link("pal", "renegades", "Defenders", winter("The renegades share their origin with the besiegers."), { weight: 5, tint: "teal", arrow: "none", onFocus: "pal" }),
      link("pal", "army", "Besiegers", winter("The army outside Eres Ffenegh is Pal."), { weight: 5, tint: "red", arrow: "none", onFocus: "pal" }),
      card("locals", 352, 423, 324, "Local forces", "Allies of the renegades", winter("Both publisher accounts place the locals and renegades together."), 28),
      link("locals", "renegades", "The alliance", winter("The two groups defend the city together."), { arrow: "none", line: "double", tint: "teal" }),
      card("easy", 712, 423, 259, "“Easy” alliance", "Winter catalogue · p. 33", proof("Winter catalogue · PDF p. 33", "The catalogue calls the alliance easy.", [3]), 28, { shape: "page" }),
      card("uneasy", 1075, 423, 259, "“Uneasy” alliance", "Bloomsbury · book page", proof("Bloomsbury · description", "The book page calls the alliance uneasy."), 28, { shape: "page" }),
      link("easy", "uneasy", "A disputed word", winter("Neither description can settle how the defenders work together."), { arrow: "none", line: "dashed" }),
      line([[65, 499], [1335, 499]], 1.25, "gold"),
      word(265, 551, "Place · PT31", 17), word(700, 551, "The same woman", 17), word(1135, 551, "Office · PT41", 17),
      card("camp", 265, 630, 325, "In a Pal camp", "She walks over ruined streets", camp, 30),
      card("kiffel", 700, 630, 346, "Kiffel ea Leachan", "Champion of Eres Ffenegh", champion, 39, { tint: "teal", shape: "round" }),
      card("niev", 1135, 630, 324, "Niev recognises her", "The city’s champion", recognition, 30),
      link("camp", "kiffel", "Where she walks", camp, { arrow: "none", line: "dotted", weight: 3, onFocus: "kiffel" }),
      link("niev", "kiffel", "Recognition", recognition, { tint: "teal", weight: 4 }),
      tents,
      F.person(709, 822, { pose: "walk", dress: "cloak", scale: 4.6 }).structures.map(s =>
        patch(s.points.map(p => p.map(K.round)), "teal")),
      K.times(16, i => {
        const x = 127 + 72 * i;
        return patch(K.rough(K.box(x, 823 + (i % 3) * 4, 66, 17), { seed: i + 7, amp: 3 }).map(p => p.map(K.round)), "ink");
      }),
      card("jack", 700, 888, 844, "Devil Jack serves the Widow", "A different office · Bloomsbury",
        winter("Both descriptions name Devil Jack as the Widow’s apprentice. Kiffel holds the city’s championship."), 23),
    ]);
}

// Passage ranks, including the page 5 cut in City, have no clock value.
function chronicle(book, name, chronology, lanes, chapters, jumps, annotations, source = ch, calendar = "Chapter 1 · Passage order") {
  const books = [book.title], tracks = lanes.map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint }));
  const events = [], eras = [], segments = [], ticks = [], passages = [];
  let split = false;
  for (const [segment, label, dates, rows, cut] of chapters) {
    const t0 = events.length, t1 = t0 + rows.length;
    eras.push({ id: segment, segment, label, t0, t1 });
    segments.push({ id: segment, mode: "linear", t0, t1, weight: rows.length, breakAfter: !!cut });
    ticks.push({ segment, t: (t0 + t1) / 2, label: dates, major: true });
    if (split) passages.push({ from: events.at(-1).name, to: rows[0][1], directed: true, break: split });
    for (const [id, name, track, date, note, kind = "milestone"] of rows) {
      const readingOrder = events.length + 1;
      events.push({ id, name, track, kind, era: segment, segment, readingOrder, t: readingOrder - 0.5,
        major: true, narrativeRole: "main", books, date, ...source(date, note, segment) });
    }
    split = cut;
  }
  const links = jumps.map(([from, to, label, pages, note]) => ({ from, to, kind: "causal", certainty: "canonical",
    label, shortLabel: label, books, ...source(pages, note) }));
  const note = chronology.basis + " " + chronology.uncertainty;
  return sheet(book, "-timeline", name, note, chronology.uncertainty, {
    chart: "timeline", archetype: "chronicle", calendar, cartouche: [296, 38],
    chronology: { ...chronology, refs: [0] }, tracks, eras, events, links, axis: { ticks },
    scale: { unit: "passage", xLeft: 165, xRight: 1360, segments, breakGap: 28 }, annotations,
  }, [{ name, note: chronology.travel, refs: [0], stops: events.map(e => e.name) }], { passages });
}

function nightfall() {
  return chronicle(city, "A request overheard", {
    basis: "The student hears Yasnic in the morning. Only that evening does he learn she was listening. Follow the day across the break on printed page 5.",
    uncertainty: "Equal steps follow the order of telling. No one loses a blanket to Ellaime on the page. A whistle interrupts the exchange before news of the killing reaches the street.",
    travel: "Chapter 1, pp. 1–10. Follow the request from the small room to the common table. Return at night and follow the student’s gift to the back yard.",
  }, [
    ["god", "God", "What he asks", "#795323"], ["priest", "Yasnic", "What he can give", "#1c575f"],
    ["student", "The student", "What she offers", cloth], ["street", "Ilmar", "Other voices", "#554678"],
  ], [
    ["morning", "Morning at the table", "pp. 1–5", [
      ["cold", "A smaller god", "god", "pp. 1–2", "The bedroom keeps in a little heat. The god on the shelf wants a blanket."],
      ["poor", "One blanket", "priest", "p. 2", "Yasnic raises his threadbare blanket and lets in the cold."],
      ["order", "Ask Ellaime", "god", "p. 3", "God wants the landlady to supply a second blanket."],
      ["tea", "Down for tea", "priest", "p. 3", "God was absent on the stairs. Yasnic finds him beside the samovar."],
      ["heard", "Listening", "student", "p. 4", "The student looks at him as he asks for another blanket."],
      ["refusal", "Ellaime refuses", "street", "pp. 4–5", "Yasnic imagines a poorer neighbour doing without. He has no money for an extra blanket."],
    ], "Chapter 1, p. 5 cuts from morning to the priest’s return at night."],
    ["evening", "What a blessing can buy", "pp. 5–9", [
      ["return", "No earnings", "priest", "p. 5", "Yasnic returns without the price of a blanket."],
      ["soldiers", "At the table", "street", "pp. 6–7", "The soldiers have taken the seats. Ellaime speaks of trouble at the Anchorwood."],
      ["endeavour", "An offer", "student", "p. 8", "She wants a blessing and offers her blanket. Now he knows she was listening.", "revelation"],
      ["refuse", "No blessing", "god", "p. 8", "God refuses to bless someone outside the faith."],
      ["bless", "His own blessing", "priest", "p. 9", "Yasnic speaks for himself alone."],
      ["fetch", "To her room", "student", "p. 9", "She goes for the blanket with the embroidery."],
      ["gift", "Into his hands", "priest", "p. 9", "Yasnic protests. She gives it to him anyway."],
    ]],
    ["yard", "A whistle and a fire", "pp. 9–10", [
      ["show", "An exhibition", "student", "p. 9", "She tells Yasnic what the blessing was for.", "revelation"],
      ["alarm", "Patrol whistle", "street", "p. 9", "A signal calls the soldiers out of the boarding house."],
      ["cup", "A falling cup", "student", "p. 9", "The soldiers hurry out. The student saves one cup while another breaks."],
      ["door", "The door barred", "street", "p. 9", "After they leave, the household hears shouting outside."],
      ["ash", "Her gift burns", "priest", "p. 10", "He could have substituted his own. He burns the embroidered blanket for God."],
      ["news", "News arrives", "street", "p. 10", "Word reaches the street of the Sage-Archivist’s death two streets away.", "revelation"],
    ]],
  ], [
    ["order", "refusal", "A public request", "pp. 3–5", "God presses the priest to ask. The landlady turns him down."],
    ["endeavour", "refuse", "A condition", "p. 8", "The student’s request brings up the condition of faith."],
    ["bless", "fetch", "Enough for her", "p. 9", "She goes to her room for the blanket after the personal blessing."],
    ["gift", "ash", "Her embroidery", "pp. 9–10", "Yasnic’s gift to God is the blanket he received from the student."],
  ], [
    { at: [1025, 188], width: 294, title: "How the gift reaches God", text: "God asks for warmth. He refuses the student’s request. Her gift still reaches him through the fire." },
    { at: [218, 757], width: 255, title: "Who hears?", text: "The whole table can hear Yasnic’s plea. He only learns later what the student made of it." },
  ]);
}

function triage() {
  return chronicle(house, "What the Butcher hears", {
    basis: "Read across the printed pages of Hell – The Butcher. A gesture sends the silent man on before the Butcher starts dispensing doses. The pipe sounds long before we hear why he permits it.",
    uncertainty: "Spacing follows the order of the passages. No duration or loudness is given. The final stretchers are still on the way.",
    travel: "Chapter 1, pp. 1–10. Follow the first arrivals into the tent and the grey woman out. The last sound comes from the fighting.",
  }, [
    ["sound", "Sound", "Cries and quiet", "#72558a"], ["butcher", "The Butcher", "What he decides", "#205963"],
    ["lift", "Stretchers", "Where they go", cloth],
  ], [
    ["intake", "Intake", "pp. 1–3", [
      ["cries", "Cries of pain", "sound", "p. 1", "The tent rings with voices even between the loudest screams."],
      ["bearers", "Set down", "lift", "p. 2", "Bearers put down their stretchers and withdraw."],
      ["brief", "At his ear", "butcher", "p. 2", "The orderly gives the Butcher a brief account of the fighting."],
      ["quiet", "Three silent", "sound", "p. 2", "Silence marks several people in the row."],
      ["ribs", "A hand signal", "butcher", "p. 3", "The man with shattered ribs makes no sound. The Butcher thinks he can be saved."],
      ["inward", "Deeper inside", "lift", "p. 3", "His stretcher goes to assistants with saw and tongs."],
      ["arm", "The injured arm", "butcher", "p. 3", "He sends a woman with a shattered arm to the foreigner."],
      ["gut", "Far corner", "lift", "p. 3", "The gutshot man goes to the corner."],
      ["pipe", "Pipe music", "sound", "p. 3", "The old man plays in that corner."],
    ]],
    ["doses", "The work on the line", "pp. 3–8", [
      ["glass", "The phial", "butcher", "p. 3", "He gives a dose to the woman who has lost a hand."],
      ["hush", "She falls quiet", "sound", "p. 3", "The woman stops screaming after swallowing the dose."],
      ["black", "Three doses", "butcher", "p. 4", "The man with the shattered pelvis is already silent when he gets the black flask."],
      ["splint", "Last in line", "butcher", "pp. 4–5", "He investigates a splint and finds bleeding he had missed.", "discovery"],
      ["leg", "On the table", "lift", "p. 7", "The orderly who brought the news now helps lift the woman with the injured leg."],
      ["allowed", "Why the pipe?", "sound", "pp. 7–8", "He tolerates the music because it works.", "revelation"],
    ]],
    ["end", "The grey woman", "pp. 8–10", [
      ["point", "A gesture", "butcher", "pp. 8–9", "The Butcher indicates the patients he has marked for the grey woman."],
      ["words", "Her command", "sound", "p. 9", "The marked bodies rise at the Fellow-Inquirer’s words."],
      ["rumble", "A last rumble", "sound", "p. 10", "She leaves with her recruits as the last sounds of fighting carry to the tent."],
      ["incoming", "On the way", "lift", "p. 10", "A line of stretchers is heading back from the front. The work will continue into the night."],
    ]],
  ], [
    ["ribs", "inward", "Move him", "p. 3", "The Butcher signals and the stretcher moves inward."],
    ["glass", "hush", "She swallows", "p. 3", "The screaming stops after the dose."],
  ], [
    { at: [190, 702], width: 241, title: "Three urgent cases", text: "The silent man leads the list. A woman with an injured arm and a gutshot man also need immediate help." },
    { at: [1012, 462], width: 297, title: "Who gets up?", text: "Those marked with a cross rise and leave with the grey woman. More stretchers are still coming." },
    { at: [1059, 709], width: 287, title: "The same orderly", text: "She first carries news to the Butcher. Later she helps lift the woman he treats himself." },
  ]);
}

// Both public samples are reflowable. Name the chapter and exchange in
// Days. In Rain count prose paragraphs from the opening bell, excluding the title.
const days = { id: companion + "-gate", title: "Days of Shattered Faith",
  sources: ["https://samples.overdrive.com/?crid=a38fdeca-2674-47b8-8f02-ecbd88c56c89&.epub-sample.overdrive.com"] };
const rain = { id: companion + "-window", title: "Lives of Bitter Rain",
  sources: ["https://samples.overdrive.com/?crid=c8bb0b0f-ccb7-4799-8910-65d50281a7fc&.epub-sample.overdrive.com"] };
const bars = (where, note) => proof("Gil Behind Bars · " + where, note);
const fire = (where, note) => proof("A Fire out of Season · " + where, note);
function sceneVisit(book, id, place, label, evidence, event, item) {
  const links = [{ label: "Read the sequence", hash: "#" + book.id + "-timeline?event=" + event }];
  if (item) links.push({ label: "Follow the payments", hash: "#" + book.id + "-pay?item=" + item });
  return { id, place, label, ...evidence, links };
}

function gate() {
  const floor = 782, upper = 525, scale = 8.5;
  const cel = "Coregan’s cellar", lane = "Sand Lanes", gate = "Prison threshold";
  const anchors = { lock: [188, upper - 16], street: [565, floor - 15], door: [1048, floor - 15] };
  const gil = { scale, tint: cloth, hat: "bun", hair: "#453129" };
  // The cellar is shown in section, then the transfer in the street.
  // The right-hand opening is the terminus, with no route into the prison.
  const doorLeaf = (x, flip) => K.place(K.group(
    K.shape([[0, 0], [0, -446], [119, -377], [119, -19]], "masonry", "#aaaa8e"),
    K.shape([[13, -20], [13, -415], [105, -363], [105, -34]], "metal", "#806a49"),
    K.times(5, i => {
      const y = -66 - 67 * i;
      return [
        K.shape(diamond(58, y, 27), "glass", gold),
        K.shape(diamond(58, y, 16), "interior", "#8d5441"),
        K.shape(K.box(55, y - 11, 6, 22), "metal", "#ffe39c"),
        K.line([[49, y + 3], [61, y - 6], [68, y]], 1.6, "wall", 1.5),
      ];
    }),
  ), x, floor, { flip });
  const slab = (x, w, h, tint) => [
    K.wall(x, floor - h, w, h, { tint, stuff: "plain" }),
    K.roof(x, floor - h, w, 33, { tint: "#554850", courses: false }),
    K.times(3, i => K.window(x + i * (w - 25) / 3 + 10, floor - h + 20, 15, 33,
      { style: "flat", tint: i === 1 ? "#f4d38b" : "#5b5b6a", bars: false })),
  ];
  const scene = K.group(
    fill(0, 0, 1400, floor, "#9093a2"),
    K.skyline(0, 381, 835, { low: 50, high: 134, depth: 390, tint: "#747484", step: [14, 54] }),
    K.skyline(0, 493, 835, { low: 33, high: 127, depth: 282, tint: "#63616f", step: [25, 60] }),
    slab(342, 118, 328, "#a08674"), slab(462, 103, 278, "#ad9986"), slab(568, 140, 327, "#807977"),
    slab(704, 111, 274, "#968e89"), slab(649, 137, 189, "#baa485"),
    K.ground([[0, upper], [356, upper], [511, floor], [1400, floor]], 960, { tint: "#b49b80" }),
    K.wall(0, 236, 340, upper - 236, { tint: "#aba397" }),
    fill(39, 271, 260, upper - 271, "#615660", "cutaway"),
    K.stairs(44, upper, 114, 111, 8, { flip: true }),
    F.person(231, upper, { ...gil, pose: "hold", hold: "candle", flip: true }),
    K.times(6, i => fill(51 + 47 * i, 271, 6, upper - 271, "#4b4142", "metal")),
    fill(39, 314, 261, 6, "#4b4142", "metal"),
    K.shape(K.ribbon([[336, upper + 3], [487, floor], [745, floor]], 10), "masonry", "#ead4af"),
    // Light comes from the doors themselves. The night is moonless.
    K.wall(775, 212, 625, floor - 212, { tint: "#858086" }),
    K.shape([[758, 229], [1072, 84], [1386, 229]], "roof", "#665a59", "diagonal"),
    fill(758, 225, 628, 28, "#b2a082", "masonry"),
    K.times(15, i => K.shape(diamond(792 + i * 40, 239, 9), "metal", gold)),
    K.shape([[809, floor], [809, 309], [1072, 265], [1335, 309], [1335, floor]], "cutaway", "#383542"),
    K.shape([[820, floor], [820, 327], [1072, 282], [1324, 327], [1324, floor]], "interior", "#f8d878"),
    fill(843, 338, 458, floor - 338, "#3d3948", "cutaway"),
    doorLeaf(836, false), doorLeaf(1308, true),
    // Moths gather in the light above the opening.
    [[1003, 472], [1136, 455], [1034, 516], [1107, 479], [1036, 453]].map(([x, y], i) =>
      K.place(K.group(K.shape([[0, 0], [-10, -7], [-15, -4], [-11, 4], [-5, 6], [0, 2],
        [7, 8], [13, 6], [15, -5], [10, -8]], "interior", "#c7b597"),
      K.line([[-4, -9], [0, 0], [4, -9], [0, 0], [0, 8]], 1.4)), x, y, { turn: i * 53, scale: 0.5 + i * 0.1 })),
    K.times(6, i => K.shape(diamond(980 + 37 * i, 322, 9), "metal", "#806142")),
    // Gil appears a second time, her wrist cords broken. The gesture of
    // returning her to Loret is Loret’s interpretation of Coregan’s lunge.
    F.person(547, floor, { scale, pose: "walk", tint: "#766151" }),
    F.person(641, floor, { scale, pose: "walk", tint: "#515965" }),
    F.person(838, floor, { ...gil, pose: "spread" }),
    K.line(K.smooth([[790, 678], [773, 690], [790, 710], [780, 740]], 8), 2),
    K.line(K.smooth([[886, 678], [891, 694], [872, 713], [883, 739]], 8), 2),
    F.person(1120, floor, { scale, pose: "stand", tint: "#657b79" }),
    F.person(1180, floor, { scale, pose: "stand", hair: ash, tint: "#875d4e", flip: true }),
    F.person(966, floor, { scale, pose: "reach", tint: "#635475", dress: "robe" }),
    F.person(1048, floor, { scale, pose: "reach", tint: "#26767a", flip: true }),
    fill(0, 837, 1400, 123, "#d9cbb5"),
    K.line([[60, 853], [1340, 853]], 1.8),
  );
  const places = { settlements: {
    [cel]: spot(anchors.lock, 59), [lane]: spot(anchors.street, 56), [gate]: spot(anchors.door, 56, true),
  }, titles: {
    "He gives her light": label(175, 658, 23),
    "She gets no pen or paper": label(175, 702, 22, "warning"),
    "Gil goes free at the door": label(1070, 55, 30, "warning"),
    "House of Hard Angles": label(1071, 407, 21),
    "Gil": label(834, 604, 23), "Loret": label(1048, 604, 23),
    "Two Cotto": label(1157, 547, 20),
    "Gil sees Loret coming out": label(350, 905, 24),
    "Only later does she learn why": label(1038, 905, 24, "warning"),
  }, details: {
    "The candle stub": { at: [202, 405], offset: [-3, -40], minZoom: 1.9 },
    "Coregan": { at: [968, 659], offset: [0, -28], minZoom: 1.7 },
  } };
  const visits = [
    sceneVisit(days, "gil/cell", cel, "Behind bars", bars("cellar steps", "Coregan refuses writing materials. Gil has only the stub of a candle."), "cellar"),
    sceneVisit(days, "gil/lanes", lane, "Under guard", bars("the descent", "The escort takes Gil down through the Sand Lanes. While the guards look outwards, she works at her bonds."), "escort"),
    sceneVisit(days, "gil/free", gate, "A hand outstretched", bars("inscribed doors", "Gil cuts herself loose. Loret takes Coregan’s hand and thanks him for bringing Gil back. He steps away, leaving Gil free at the threshold."), "free", "doors"),
  ];
  return sheet(days, "", "At the prison doors",
    "In the sample chapter Gil Behind Bars, Gil starts in Coregan’s cellar. Follow the escort down to the two stone doors. Gil is in red in both scenes. Loret meets her as the doors open.",
    "The descent and encounter are in the text. The buildings, costume, pattern on the doors and spacing are illustrative. Loret explains herself later at Slate House. The opening excerpt leaves her original intentions unclear.",
    { chart: "elevation", horizon: floor, cartouche: [301, 111], allEstimated: true, scale: { label: "Alkhalend · under guard" } },
    [route("Gil under guard", "Gil Behind Bars · From the cellar to the threshold of the House of Hard Angles.", visits, cloth)],
    { scene, places, anchors, passages: [leg(cel, lane, [[341, upper - 16], [492, floor - 15]]), leg(lane, gate, [[831, floor - 15]])] });
}

function refectory() {
  const floor = 742, wall = 963, sill = 486, scale = 13.5;
  const meal = "Class table", step = "Table by the wall", gap = "High window", mud = "Outside in the mud", door = "Only door", first = "Nearest table";
  const anchors = { class: [523, floor - 15], lift: [842, floor - 15], window: [992, 451],
    rain: [1234, floor - 15], door: [132, floor - 15], first: [310, floor - 15] };
  // The outline follows the child’s single route out. The only other
  // direction of movement drawn is the fire coming in through the door.
  const rnd = K.dice(86);
  const coil = K.smooth([[116, 584], [166, 481], [281, 508], [293, 597], [366, 621], [491, 487],
    [543, 447], [632, 446], [695, 505]], 12);
  const blaze = "#cf4a26", pale = "#ffe39c";
  const scene = K.group(
    fill(0, 0, 1400, floor, "#b1c9ca"),
    K.times(92, i => {
      const x = rnd(1050, 1399), y = rnd(0, floor - 77);
      return K.line([[x, y], [x - 12, y + 64]], i % 3 ? 0.65 : 1.3, "guide", i % 4 ? undefined : 1.5);
    }),
    K.ground([[0, floor], [1054, floor], [1195, floor + 5], [1400, floor - 8]], 960, { tint: "#988375" }),
    K.times(13, i => K.shape(K.ring(1060 + 24 * i, floor + (i % 3) * 9, 13 + i % 4, 3, 9), "water", "#9caaaa")),
    fill(65, 205, 919, floor - 205, "#d1baa5", "cutaway"),
    K.wall(7, 204, 69, floor - 204),
    K.wall(wall, 210, 65, 202), K.wall(wall, sill, 65, floor - sill),
    fill(10, 194, 1025, 42, wood, "roof"),
    K.times(8, i => fill(72 + 115 * i, 236, 17, 31, wood, "roof")),
    [285, 479, 679].map(x => [
      fill(x, 355, 52, 105, "#52494b", "masonry"),
      K.window(x + 9, 364, 34, 85, { style: "flat", tint: "#aac9c5", bars: false }),
    ]),
    K.door(77, 444, 116, 298, { style: "flat", open: true }),
    K.times(5, i => F.fire(87 + i * 23, floor, { scale: 18 + 4 * (i % 3), logs: false })),
    // Smoke gathers and curls beneath the dripping ceiling.
    [[112, 379, 147], [240, 420, 106], [343, 371, 181], [561, 368, 88], [658, 382, 142]].map(([x, y, w], i) => {
      const plume = K.smooth([[x, y], [x + 26, y - 30], [x + 18, 339], [x + 44, 300],
        [x + w, 277], [x + w - 8, 308], [x + w * 0.6, 309], [x + w * 0.6 + 18, 292]], 10);
      return [K.shape(K.ribbon(plume, 6, 22), "interior", i % 2 ? "#766b6a" : "#837574"),
        K.shape(K.ribbon(K.offset(plume, 19), 4, 8), "interior", "#ab9b8e")];
    }),
    K.times(12, i => {
      const x = rnd(100, 800), y = rnd(270, 342);
      return K.shape([[x, y - 13], [x - 3, y], [x, y + 3], [x + 3, y]], "water", "#88a4a5");
    }),
    K.times(24, i => {
      const [x, y] = coil[2 + i * 3];
      const tongue = K.smooth([[x, y], [x - 18, y - 41], [x - 16, y - 61], [x - 32, y - rnd(69, 111)]], 10);
      return K.shape(K.ribbon(tongue, 48, 1), "interior", i % 3 === 0 ? blaze : "#eb8729");
    }),
    K.shape(K.ribbon(coil, 114, 49), "roof", blaze),
    K.shape(K.ribbon(coil, 58, 17), "interior", gold),
    K.shape([[544, 437], [558, 461], [535, 494], [566, 524], [559, 513], [580, 516],
      [567, 503], [584, 507], [559, 487], [586, 455]], "roof", blaze),
    K.shape([[659, 451], [702, 462], [760, 484], [714, 503], [693, 503], [733, 536],
      [685, 531], [646, 492]], "roof", blaze),
    K.shape(K.ring(694, 481, 8, 6, 11), "glass", pale),
    K.line([[712, 508], [760, 530], [778, 521], [760, 530], [767, 544]], 2.3),
    F.table(307, floor, { w: 8, scale }), F.fire(307, 618, { scale: 10, logs: false }),
    F.table(503, floor, { w: 18, scale }),
    K.times(4, i => [
      K.shape(K.ring(425 + i * 53, 603, 23, 12, 11), "interior", "#6a5745"),
      K.shape(K.ring(426 + i * 53, 599, 17, 9, 11), "interior", "#a7ab68"),
    ]),

    F.table(833, floor, { w: 16, scale }),
    F.fire(772, 618, { scale: 8.1, logs: false }),
    F.person(861, 618, { scale, pose: "reach", tint: "#2d6062", hair: "#5a493c" }),
    fill(950, sill, 89, 11, "#75665c", "masonry"),
    K.shape([[1028, 412], [1071, 356], [1081, 360], [1037, 420]], "roof", wood),
    F.person(913, 470, { scale: 10.8, pose: "reach", turn: 91, tint: cloth, hat: "bun" }),
    K.times(6, i => K.shape(diamond(1049 + 10 * i, 413 + Math.cos(i * 2) * 16, 3), "interior", "#955739")),
    K.line([[60, 835], [1340, 835]], 1.6),
    // Two different crossings, door and window. The second child’s
    // passage is only known later and has no separate route here.
    K.times(2, i => K.shape(K.arrow([[117 + i * 682, 892], [224 + i * 682, 892]],
      { tail: 7, neck: 9, head: 29, length: 38 }), "roof", i ? "#265e66" : blaze)),
  );
  const places = { settlements: {
    [meal]: spot(anchors.class, 64), [step]: spot(anchors.lift, 64), [gap]: spot(anchors.window, -124, true),
    [mud]: spot(anchors.rain, 64, true), [door]: spot(anchors.door, 64), [first]: spot(anchors.first, 64),
  }, titles: {
    "Her father lifts her through": label(921, 104, 31, "warning"),
    "The shutter breaks open": label(1175, 276, 20),
    "Fire enters the refectory": label(448, 900, 25),
    "Angilly escapes into the rain": label(1151, 900, 25),
  }, details: {
    "The spoiled bread": { at: [538, 600], offset: [0, -32], minZoom: 1.7 },
    "Her father": { at: [861, 411], offset: [-18, -25], minZoom: 1.8 },
  } };
  const exits = [
    sceneVisit(rain, "angilly/lunch", meal, "Spoiled lunch", fire("¶¶ 7–13", "At lunch with her class, Angilly sees movement in the food that has just turned foul."), "bread"),
    sceneVisit(rain, "angilly/lift", step, "A lift above the floor", fire("¶ 21", "Her father grabs her, carries her to the wall and climbs onto a smouldering table."), "lift"),
    sceneVisit(rain, "angilly/gap", gap, "Shoulders wedged", fire("¶¶ 22–25", "She turns her shoulders diagonally. Her father pushes until the latch gives way. She gets through with a dislocated shoulder and a broken forearm."), "latch"),
    sceneVisit(rain, "angilly/mud", mud, "Outside the wall", fire("¶ 27", "Angilly sees people running with torches and knives. Her knowledge of the next child comes later in the infirmary."), "mud"),
  ];
  const flames = [
    sceneVisit(rain, "fire/door", door, "A hot handle", fire("¶ 16", "When the teacher opens the door the fire catches his shirt."), "handle"),
    sceneVisit(rain, "fire/table", first, "Burning wet wood", fire("¶ 18", "Fire like a serpent bites the nearest table. The wood is soaked and still burns."), "flames"),
  ];
  return sheet(rain, "", "The high window",
    "Jarokir in the opening sample of A Fire out of Season. The refectory has one door. As the fire enters, Angilly’s father takes her to a high window. Follow her through the opening and out into the rain.",
    "Paragraphs 7–27 count from the first toll of the bell. This cutaway illustrates the escape. Room size, window count, the look of the fire and the tables’ relative positions are conjectural. The next rescue is known only in retrospect.",
    { chart: "elevation", horizon: floor, cartouche: [275, 102], allEstimated: true, scale: { label: "Jarokir · garrison refectory" } },
    [route("Angilly", "A Fire out of Season · ¶¶ 7–27. Her father lifts her to the opening. Gravity carries her outside.", exits, "#285c62"),
      route("The fire", "A Fire out of Season · ¶¶ 16–18. The fire comes in through the only door.", flames, cloth)],
    { scene, places, anchors, passages: [
      leg(meal, step, [[714, floor - 15]]), leg(step, gap, [[929, 634], [930, 498]]),
      leg(gap, mud, [[1136, 443], [1206, 539]]), leg(door, first, [[205, 685]]),
    ] });
}

// A pair of scales would suggest an exchange rate. Count the two payments
// directly, one circle per shilling and a visible separation between sums.
function fees() {
  const row = (y, tint) => K.times(10, i => {
    const x = 570 + 50 * i;
    return [patch(ring(x, y, 19), tint, { weight: 2 }),
      patch(diamond(x, y, 10), tint, { fill: "paper" })];
  });
  return board(days, "-pay", "The cost of help",
    "Gil Behind Bars · opening sample. At the prison doors, Loret has two Cotto at her shoulders. Only later, at Slate House, do we hear what she promised. Each circle below counts one shilling.",
    "Loret says the Cotto found her after Gil’s arrest. Her first promise comes to light after the rescue. Gil adds a separate fee for a watch until dawn. We see the money counted out. We leave the watch at its beginning.",
    [256, 112], "Gil Behind Bars · Slate House", [
      card("doors", 696, 97, 372, "At the prison doors", "Loret appears with two Cotto",
        bars("the doors open", "Gil sees her aide with the pirates and frees her own wrists. Coregan withdraws before Gil can be taken inside."), 34,
        { shape: "round", tint: "teal" }),
      card("account", 1123, 97, 358, "The wrong prisoner", "Loret explains afterwards",
        bars("last exchange", "The Cotto told her a Pal was inside. Loret thought it must be Gil. They met on her way out."), 30, { shape: "page", line: "dashed" }),
      link("doors", "account", "Her later account", bars("last exchange", "Loret explains her presence but cannot tell Gil just what she meant to do."), { line: "dashed" }),
      line([[65, 199], [1335, 199]], 1.5, "gold"),
      word(274, 266, "At Slate House", 20),
      card("promise", 274, 363, 358, "Loret’s promise", "Fifty for the two pirates",
        bars("where the pirates came from", "Loret has made the promise without knowing whether the Residence has the money."), 34, { shape: "round", line: "dotted" }),
      card("key", 274, 586, 358, "Gil throws the key", "The emergency fund",
        bars("the cabinet", "Gil directs Loret to the cabinet. She watches her aide open the bag."), 32, { shape: "box", tint: "teal" }),
      link("promise", "key", "How to pay", bars("the cabinet", "Gil gives Loret access to the Residence’s money."), { weight: 3 }),
      card("stay", 274, 802, 358, "Gil adds a watch", "Stay until dawn",
        bars("servants’ quarters", "Gil asks for another payment to keep the pirates on hand in case of trouble."), 32),
      link("key", "stay", "A second expense", bars("servants’ quarters", "Gil has Loret count out an additional fee.")),
      word(794, 266, "One circle per shilling", 19, "heading", "gold"),
      K.times(5, i => row(338 + 60 * i, "gold")),
      card("fifty", 1192, 458, 269, "50 shillings", "The promise kept",
        bars("first count", "Loret counts out the promised fifty shillings for the two Cotto together."), 45, { tint: "gold" }),
      line([[529, 662], [1329, 662]], 1.7, "gold", "double"),
      row(804, "teal"),
      card("ten", 1192, 802, 269, "10 shillings", "The extra watch",
        bars("second count", "The additional ten are for the servants’ quarters until dawn."), 43, { tint: "teal" }),
      link("fifty", "ten", "Paid separately", bars("the two counts", "A separate instruction from Gil adds ten to the fifty already counted out."), { tint: "teal", weight: 3 }),
      word(815, 908, "The Cotto go downstairs", 24, "caption", "teal"),
    ]);
}

function orders() {
  const chapters = { aide: "Fresh Off the Boat", fight: "Gil’s Best Diplomacy", prison: "Gil Behind Bars" };
  const locator = (scene, note, section) => proof((section ? chapters[section] + " · " : "") + scene, note);
  return chronicle(days, "A first duty", {
    basis: "In three chapters from the opening sample the Resident first has to order Loret to help. At the prison she finds her aide already there. Select the last mark to see what Gil learns only at home.",
    uncertainty: "Follow the passages in order. The break skips The Shadow of the Throne. The distances between marks say nothing about the hours of the night.",
    travel: "Fresh Off the Boat, Gil’s Best Diplomacy and Gil Behind Bars. The arrest and the cellar lie on either side of the break. The return to Slate House happens between scenes.",
  }, [
    ["loret", "Loret", "The new aide", "#205963"], ["gil", "Gil", "The Resident", cloth], ["others", "Others", "Help and custody", "#765281"],
  ], [
    ["aide", "Fresh Off the Boat", "Slate House", [
      ["guide", "A guide", "others", "the cups", "A pirate offers to show Loret the way to the Residence."],
      ["papers", "The papers", "loret", "the doorstep", "Loret presents her papers to a woman she takes for a local."],
      ["refuse", "She objects", "loret", "the lit room", "Asked to stand second in a duel, Loret insists she wants to see the Resident."],
      ["duty", "First duty", "gil", "last exchange", "The woman identifies herself as Angilly and gives Loret her first assignment.", "revelation"],
    ]],
    ["fight", "Gil’s Best Diplomacy", "Palace gardens", [
      ["climb", "Uphill", "loret", "cliff path", "Loret struggles to keep pace. Gil considers sending her home."],
      ["pair", "Two seconds", "others", "the sand", "Tarcomir brings two members of his staff. Gil has only Loret."],
      ["strike", "From the ground", "gil", "the fall", "Gil runs Tarcomir through while lying on her back."],
      ["recover", "The rapier", "others", "the body", "Tarcomir’s seconds remove the body and leave Gil’s sword on the sand."],
      ["arrest", "Arrest", "gil", "last exchange", "Gil returns to the circle for her rapier. The guards take her."],
    ], "The Shadow of the Throne intervenes between the arrest and Gil Behind Bars."],
    ["prison", "Gil Behind Bars", "From cellar to door", [
      ["cellar", "A candle", "gil", "the cellar", "Coregan leaves Gil in his cellar with a little light."],
      ["escort", "Under guard", "others", "Sand Lanes", "Coregan’s people march her down to the House of Hard Angles."],
      ["meet", "At the doors", "loret", "inscribed doors", "Loret is there with two Cotto when the doors open."],
      ["hand", "A clasp", "loret", "the razor", "Gil cuts her bonds. Loret takes Coregan’s hand and thanks him."],
      ["free", "Free outside", "gil", "the threshold", "Coregan stands aside and Gil goes free before entering the prison."],
      ["fees", "Two payments", "loret", "the cabinet", "Back at Slate House, Loret counts out fifty shillings and then ten more."],
      ["account", "Her account", "loret", "last exchange", "She had expected to find Gil inside. Instead, Loret herself was coming out when they met.", "revelation"],
    ]],
  ], [
    ["refuse", "duty", "An order", "Fresh Off the Boat · last exchange", "Gil turns a refusal into an assignment."],
    ["hand", "free", "A release", "Gil Behind Bars · threshold", "Coregan steps away after the greeting and a movement in the dark behind the pirates."],
  ], [
    { at: [180, 699], width: 283, title: "Gil is Angilly", text: "The official Loret keeps asking for has her papers in her hand." },
    { at: [527, 195], width: 265, title: "Into the circle", text: "Gil enters the circle to fight. Going back for her sword exposes her to arrest." },
    { at: [1040, 801], width: 269, title: "Whose plan?", text: "Loret can explain why she went there. She is less clear about what she meant to do." },
  ], locator, "Opening sample · Passage order");
}

function bell() {
  return chronicle(rain, "When Angilly hears the bell", {
    basis: "A Fire out of Season · opening sample. Start with the unreliable bell. The first warning anyone acts on is an officer’s cry. Angilly can hear the bell again once the only door is lost.",
    uncertainty: "Count paragraphs from the opening toll. The spacing follows the telling. In paragraph 26 we look ahead to the infirmary, then return to the mud outside the wall. The unreliable clock cannot time the escape.",
    travel: "The door admits the fire. Angilly’s father takes her to a high window. Paragraph 26 gives her later knowledge of his next act.",
  }, [
    ["warnings", "Warnings", "Sound and smell", "#6b5180"], ["angilly", "Angilly", "Her senses", "#1e6363"],
    ["adults", "Adults", "Their actions", cloth],
  ], [
    ["meal", "Lunch in the garrison", "Paragraphs 1–13", [
      ["clock", "Water clock", "warnings", "¶ 1", "Rain gets into the mechanism. The bell made from a temple construct strikes at odd times."],
      ["age", "Twelve", "angilly", "¶ 2", "Angilly is a child of soldiers in Jarokir."],
      ["lost", "Unheeded", "warnings", "¶ 7", "The bell tolls again as the class eats in the refectory. Nobody pays attention."],
      ["boy", "A question", "warnings", "¶ 9", "A boy asks whether anyone else smells smoke."],
      ["smoke", "Smoke above", "angilly", "¶¶ 11–12", "Angilly looks up. Smoke curls under the dripping ceiling."],
      ["bread", "Spoiled bread", "angilly", "¶ 13", "She sees things crawling in her lunch."],
    ]],
    ["door", "The only door", "Paragraphs 14–20", [
      ["cry", "An order", "adults", "¶¶ 14–15", "An officer calls it a curse attack and orders everyone out."],
      ["handle", "The hot handle", "adults", "¶ 16", "The teacher opens the door and his shirt catches fire."],
      ["flames", "Wet wood burns", "warnings", "¶ 18", "Fire in the shape of a serpent seizes the nearest table."],
      ["toll", "Faintly audible", "angilly", "¶ 19", "Angilly now hears the bell through the high windows."],
      ["think", "What to do?", "angilly", "¶ 20", "She stands trying to think of a way out."],
    ]],
    ["window", "Through the shutters", "Paragraphs 21–27", [
      ["lift", "The lift", "adults", "¶ 21", "Her father climbs onto a table with her."],
      ["turn", "A twist", "angilly", "¶ 24", "Her head goes through but her shoulders catch. She turns them diagonally."],
      ["latch", "The latch snaps", "adults", "¶ 25", "Her father pushes. Her head breaks the latch and he forces her through."],
      ["next", "Another child", "adults", "¶ 26", "He turns to another child. Angilly learns this later in the infirmary.", "revelation"],
      ["mud", "In the mud", "angilly", "¶ 27", "Back outside the garrison, Angilly sees people with torches running through the compound."],
    ]],
  ], [
    ["clock", "lost", "Ignored", "¶¶ 1, 7", "The troops have learned to disregard the bell during the rains."],
    ["handle", "flames", "Fire enters", "¶¶ 16–18", "Opening the door lets in the blaze."],
  ], [
    { at: [227, 803], width: 311, title: "A bell out of time", text: "Rain gets into the clock. Its strike tells the garrison very little." },
    { at: [1041, 226], width: 278, title: "Too high and too narrow", text: "The same windows that let in the sound of the bell seem to offer no escape." },
    { at: [994, 707], width: 309, title: "A look ahead", text: "In the infirmary she learns what her father did next. Then we see her outside in the rain." },
  ], fire, "Opening sample · Passage order");
}

function write(dir, view) {
  const { spec } = writeSheet(dir, view);
  if (view.anchors) {
    // Resolve the kit’s numerical places to shared anchors, and expose the floor list to the reader.
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    const names = new Map(Object.entries(view.anchors).map(([name, pos]) => [pos, name]));
    const levels = view.geography.levels;
    if (levels) {
      const geo = JSON.parse(fs.readFileSync(path.join(dir, map.geography), "utf8"));
      delete geo.levels;
      writeJSON(path.join(dir, map.geography), geo);
      writeJSON(path.join(dir, "levels.json"), levels);
      map.levels = "levels.json";
    }
    writeJSON(spec, { ...map, anchors: view.anchors });
    for (const part of ["places", "passages"]) {
      const authored = JSON.stringify(view[part], (_, v) => names.get(v) ?? v);
      writeJSON(path.join(dir, map[part]), JSON.parse(authored));
    }
  }
  const { bytes, limit } = weigh(spec);
  if (bytes >= limit) throw Error(view.id + " over budget");
  console.log(view.id, bytes, "bytes");
}
if (require.main === module) {
  for (const view of [lodging(), tent(), gift(), voices(), factions(), nightfall(), triage(),
    gate(), fees(), orders(), refectory(), bell()]) {
    if (!process.argv[2] || path.basename(process.argv[2]) === view.id)
      write(process.argv[2] || path.resolve(__dirname, "../../data", view.id), view);
  }
}
