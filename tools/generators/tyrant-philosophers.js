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
  const samples = [city.sources[0], excerpts.city,
    "https://gizmodo.com/adrian-tchaikovsky-city-of-last-chances-fantasy-excerpt-1850319832",
    "https://www.everand.com/book/612224511/City-of-Last-Chances-Shortlisted-for-the-Hugo-Award-for-Best-Series-2025"];
  return board({ ...city, sources: samples }, "-gift", "A priest’s blessing",
    "Read the blessing down to the student. Follow her gift across to the yard. Select Yasnic’s blanket to see the exchange he considers. The dotted line stops at the thought.",
    "Chapter 1, pp. 1–10. Ellaime refuses an extra blanket. Another lodger’s loss and the swap remain possibilities. Only the student’s gift burns. The pattern is illustrative.",
    [240, 116], "Mother Ellaime’s boarding house · Chapter 1", [
      card("shirt", 203, 461, 242, "An earlier shirt", "A season ago · p. 1",
        proof("Chapter 1 · the sacrifice recalled at the bedside", "Yasnic remembers giving God a good shirt only a season earlier. Even that has done little to keep him warm. The request for a blanket belongs to a succession of offerings.", [0, 2]), 23, { shape: "page" }),
      link("shirt", "god", "A previous offering", proof("Chapter 1 · opening request", "The shirt is an earlier sacrifice to the same god. It never belongs to the student.", [0, 2]), { arrow: "none", line: "dotted", onFocus: "shirt" }),
      word(694, 51, "His blanket", 17), word(1118, 51, "An extra blanket?", 17),
      card("own", 694, 131, 294, "Yasnic keeps his", "Threadbare · pp. 1–2, 10",
        proof("Chapter 1 · pp. 1–2, 10 · the bed and the yard", "Yasnic has only one. He thinks of burning it in place of the student’s better blanket. Lifting its edge that morning had already cost him the heat in the bed.", [0, 2]), 32, { shape: "round", tint: "teal" }),
      card("lodger", 1118, 131, 309, "Another lodger", "Who would go cold? · p. 4",
        proof("Chapter 1 · pp. 4–5 · asking Ellaime", "Ellaime will supply no extra blanket without money. Yasnic fears even a paying lodger would take warmth from someone poorer. He abandons the request before that fear can be tested.", [0, 3]), 29, { line: "dashed", shape: "box" }),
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
        proof("Chapter 1 · p. 9 · her own fireplace and the exhibition", "She goes to her own room and comes back with a blanket. She has a fire of her own to keep her warm. Only after parting with the cloth does she name the art exhibition she wants blessed.", [0, 1]), 32),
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
  const sources = [house.sources[0], excerpts.house, quoted("Ollery"), quoted("Prassel")];
  // The leather pockets are counted in the text. The grease is the only
  // contents assigned an exact position. Use the wearer's right.
  const apron = [
    patch([[429, 48], [452, 48], [455, 29], [493, 29], [497, 48], [519, 48],
      [535, 183], [420, 183]], "gold", { id: "apron", name: "Twenty pockets",
      ...proof("Hell – The Butcher · p. 3 · the leather apron", "Ollery can work the length of the line by touch. The twenty flaps protect the contents of his apron. The four columns here are illustrative.", [0, 1]) }),
    K.times(20, i => {
      const x = 436 + i % 4 * 21, y = 58 + Math.floor(i / 4) * 23;
      return [patch([[x, y], [x + 17, y], [x + 17, y + 15], [x + 9, y + 19], [x, y + 15]], "ink",
        { fill: "paper", weight: 1 }),
        line([[x, y + 2], [x + 9, y + 7], [x + 17, y + 2]], 1.4)];
    }),
    patch([[436, 150], [453, 150], [453, 165], [445, 169], [436, 165]], "ink", {
      id: "grease", name: "Black grease", ...proof("Hell – The Butcher · p. 9 · his bottom right pocket",
        "He reaches into the lowest pocket on his own right for the grease that marks each forehead. The apron faces the reader, putting that pocket on our left.", [0, 1]) }),
  ];
  const vessel = (x, broad, id, name, evidence) => {
    const w = broad ? 28 : 14;
    return [patch([[x - 8, 539], [x + 8, 539], [x + 8, 555], [x + w, 564], [x + w, 600],
      [x + w - 4, 610], [x - w + 4, 610], [x - w, 600], [x - w, 564], [x - 8, 555]], broad ? "ink" : "teal",
      { id, name, weight: 2.5, ...evidence }),
      patch([[x - 10, 539], [x - 12, 525], [x - 4, 525], [x, 531], [x + 4, 525], [x + 12, 525], [x + 10, 539]], "gold"),
      line([[x - w + 6, 569], [x - w + 6, 599]], 2.5, broad ? "ink" : "teal")];
  };
  return board({ ...house, sources }, "-voices", "Three silences",
    "Read each case down. The man with shattered ribs, the woman who loses a hand and the man with a shattered pelvis all fall quiet or arrive quiet. Only the first of these three goes directly to the assistants.",
    "Chapter 1, printed pp. 1–4 and 7–9. Count the twenty apron pockets from the front. The vessels and cork cuts illustrate two different treatments. A rest marks explicit silence. Curves mark cries. The marks measure neither volume nor time. A blank says nothing about a patient’s condition.",
    [244, 119], "Hell – The Butcher · Chapter 1", [
      card("brief", middle, 95, 334, "The orderly", "She briefs the Butcher · p. 2",
        ch("p. 2", "The woman stays to pass on news gathered outside with the bearers."), 34),
      card("butcher", right, 95, 342, "The Butcher", "He looks along the line · p. 2",
        ch("p. 2", "The briefing gives him context. His eye and his hands must do the sorting."), 34),
      link("brief", "butcher", "At his ear", ch("p. 2", "She relays the circumstances of the casualties."), { line: "dotted", weight: 3 }),
      apron,
      line([[444, 153], [444, 165]], 2.5), line([[439, 158], [450, 158]], 2.5),
      vessel(614, false, "glass", "The cut cork", proof("Hell – The Butcher · p. 3 · sorting the bottles",
        "The nicks on the corks let the Butcher distinguish ingredients and strength with his fingers. The illustration supplies no code for reading a particular cut.", [0, 1])),
      vessel(1058, true, "double", "A double dose", proof("Hell – The Butcher · p. 4 · the two earlier cases",
        "Before the triple dose, two other casualties each receive a double dose from the black flask. One has lost part of his skull, the other her innards. The vessel identifies a group without making their doses equal.", [0, 1])),
      card("cross", right, 783, 336, "A cross in grease", "The Forlorn Hope · pp. 8–9",
        proof("Hell – The Butcher · pp. 8–9 · foreheads", "The Butcher has marked the people who received the black flask. The cross identifies them for the grey woman. The instrument of selection here is a visible sign.", [0, 2]), 24),
      link("flask", "cross", "Marked for collection", proof("Hell – The Butcher · pp. 8–9 · the black flask group",
        "The Butcher indicates those who received two or three doses. All carry a black cross when the Fellow-Inquirer arrives.", [0, 2]), { line: "dotted" }),
      card("command", right, 889, 356, "The grey woman speaks", "The marked bodies rise · p. 9",
        proof("Hell – The Butcher · p. 9 · the order to rise", "The Fellow-Inquirer removes her gloves. Her words make the marked bodies get up. Only now does the reader see the purpose of the black grease.", [0, 3]), 22),
      link("cross", "command", "A spoken command", proof("Hell – The Butcher · p. 9 · gestures and words",
        "The signs on the foreheads pick out the people subject to the necromancer’s command. Her hands reinforce what her voice accomplishes.", [0, 3]), { weight: 2 }),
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
      word(1285, 580, "Still in pain", 17, "caption", "red"),
      line([[56, 842], [916, 842]], 1.2, "gold"),
      card("pipe", 346, 886, 470, "The pipe in the corner", "Already playing · p. 3",
        ch("pp. 3, 7–8", "The old man plays near another patient, the gutshot man. The Butcher allows the music because it works."), 26),
      word(735, 897, "Rest = silence", 22, "caption", "teal"),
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
    const pts = coords => coords.map(([a, b]) => [x + sign * a, K.round(b * 0.83)]);
    return [line(pts([[0, 92], [0, 361]]), 5, tint),
      patch(pts([[0, 116], [102, 145], [165, 130], [209, 158], [168, 189], [193, 227], [90, 216], [0, 197]]), tint),
      patch(pts([[0, 70], [10, 88], [0, 98], [-10, 88]]), "gold"),
      patch(pts([[49, 150], [74, 181], [49, 203], [24, 173]]), "gold", { fill: "paper" })];
  };
  const tents = [215, 401, 571, 843, 1017, 1185].map((x, i) => {
    const t = B.tent(x, 628, { w: 30, h: 18 + 2 * (i % 2), scale: 3.0 });
    return [t.structures.map((s, j) => patch(s.points.map(p => p.map(K.round)), j ? "ink" : "gold")),
      t.lines.map(l => line(l.points.map(p => p.map(K.round)), 1.8))];
  });
  const sources = [...siege.sources, excerpts.siege];
  function passage(where, note, ...pages) {
    const refs = pages.map(([number, term]) => {
      const url = pageURL("siege", number, term);
      if (!sources.includes(url)) sources.push(url);
      return sources.indexOf(url);
    });
    return proof(where + " · Google Books " + pageNumbers(pages), note, refs);
  }
  const sword = passage("Spirit of Conn Leachan · the fight",
    "Both Kiff and the demon know the part a hero would play before a fight. Once the bloodlust takes her under, Kiff has to watch what happens to her body and the blade.",
    [339, "Conn"], [340, "Tide"]);
  const protest = passage("Mosaic: Lower Powers · the answer to the Widow",
    "Niev finds Kiff sitting alone, out of armour. Before the Widow, Kiff describes the pleasure of killing with horror. She wanted to feel like the hero Conn Leachan. The Widow offers to keep the sword and defends its honesty.",
    [416, "Niev"], [418, "Conn"], [418, "butcher"], [419, "leave"]);
  const audience = passage("The Good and Faithful Servant · the unwanted news",
    "Kiff says she will speak to the dead and the Lich Queen. The Queen hears her out. The particulars are new even if the Queen already has cause to suspect what her superiors think of her.",
    [456, "leave"], [471, "Kiffel"], [471, "Lich Queen"]);
  const protestArmy = passage("The Lich Queen before Higher Orders",
    "The Lich Queen challenges the plans for her soldiers. She reminds Higher Orders who summoned the Dead Company to the Archipelago and accuses her superiors of exiling those who obeyed them.",
    [482, "Lich Queen"], [484, "Lich Queen"], [486, "Lich Queen"]);
  const wall = passage("Mosaic: At the Gates · behind the militia",
    "Niev stands with other members of the Osseach at the wall. Behind the first rank of militia the Helaseach have drawn circles, each one still lacking a final sigil.",
    [496, "militia"], [496, "conjurers"]);
  const rising = passage("Mosaic: At the Gates · the other side of the wall",
    "Militia, apprentices and boat crews from the Left-city press against the Pal line under fire. Later a legion from Hell comes through the gate to face the Palleseen army.",
    [521, "militia"], [530, "company of"]);
  const reunion = passage("At the Gates and Loose and Broken Threads · whose name is read",
    "Niev tears up at the thought of Kiffel. Later Kiff realises from the Lich Queen’s question that the undead have decided to spare her. At the acclamations she speaks at Niev’s shoulder. Niev answers about Aunt Kaet. Neither woman is on the roll of heroes.",
    [496, "Kiffel"], [533, "Lich Queen"], [534, "Kiff a"], [540, "Niev"], [540, "Kiffel"], [540, "Kaet"]);
  return board({ ...siege, sources }, "", "Pals on both sides",
    "Choose Pal to see both forces. Local defenders fight alongside Pal renegades. A Pal army besieges them. Select Kiffel to compare her location with her office. Read the three rows below the tents from left to right, from the return of the sword to the public list of heroes.",
    "The winter catalogue and book page differ over how well the allies get along. PT31 and PT41 give a crossing and a recognition. The OverDrive sample follows Kiffel as far as the barricade and into the Taela. The ebook passages follow the sword, the challenge to Higher Orders, the defence and the public acclamations. They leave the exact order in which the dead depart unclear. The tents, broken paving and matching emblems are symbols. Their number and position say nothing about the armies’ size or deployment.",
    [700, 113], "Winter at Eres Ffenegh", [
      standard(84, 1, "teal"), standard(1316, -1, "red"),
      word(398, 171, "Defenders", 20, "heading", "teal"), word(1002, 171, "Besiegers", 20, "heading", "red"),
      card("pal", 700, 249, 159, "Pal", "One origin", winter("The same name occurs on either side of the siege."), 51, { shape: "round", tint: "gold" }),
      card("renegades", 352, 249, 355, "Pal renegades", "With the local defenders", winter("The renegades defend Eres Ffenegh alongside local forces."), 41, { shape: "box", tint: "teal" }),
      card("army", 1048, 249, 355, "Pal army", "Outside the city", winter("The besieging army also comes from the Pals."), 41, { shape: "box", tint: "red" }),
      // A fine rule shows the common origin. Selecting it traces each side in its own colour.
      line([[530, 249], [620, 249]], 2, "teal"), line([[780, 249], [870, 249]], 2, "red"),
      link("pal", "renegades", "Defenders", winter("The renegades share their origin with the besiegers."), { weight: 5, tint: "teal", arrow: "none", onFocus: "pal" }),
      link("pal", "army", "Besiegers", winter("The army outside Eres Ffenegh is Pal."), { weight: 5, tint: "red", arrow: "none", onFocus: "pal" }),
      card("locals", 352, 359, 324, "Local forces", "Allies of the renegades", winter("Both publisher accounts place the locals and renegades together."), 28),
      link("locals", "renegades", "The alliance", winter("The two groups defend the city together."), { arrow: "none", line: "double", tint: "teal" }),
      card("easy", 712, 359, 259, "“Easy” alliance", "Winter catalogue · p. 33", proof("Winter catalogue · PDF p. 33", "The catalogue calls the alliance easy.", [3]), 28, { shape: "page" }),
      card("uneasy", 1075, 359, 259, "“Uneasy” alliance", "Bloomsbury · book page", proof("Bloomsbury · description", "The book page calls the alliance uneasy."), 28, { shape: "page" }),
      link("easy", "uneasy", "A disputed word", winter("Neither description can settle how the defenders work together."), { arrow: "none", line: "dashed" }),
      line([[65, 413], [1335, 413]], 1.25, "gold"),
      word(265, 443, "Place · PT31", 17), word(700, 443, "The same woman", 17), word(1135, 443, "Office · PT41", 17),
      card("camp", 265, 504, 325, "In a Pal camp", "She walks over ruined streets", camp, 30),
      card("kiffel", 700, 504, 346, "Kiffel ea Leachan", "Champion of Eres Ffenegh", champion, 39, { tint: "teal", shape: "round" }),
      card("niev", 1135, 504, 324, "Niev recognises her", "The city’s champion", recognition, 30),
      link("camp", "kiffel", "Where she walks", camp, { arrow: "none", line: "dotted", weight: 3, onFocus: "kiffel" }),
      link("niev", "kiffel", "Recognition", recognition, { tint: "teal", weight: 4 }),
      tents,
      F.person(709, 627, { pose: "walk", dress: "cloak", scale: 3.6 }).structures.map(s =>
        patch(s.points.map(p => p.map(K.round)), "teal")),
      K.times(16, i => {
        const x = 127 + 72 * i;
        return patch(K.rough(K.box(x, 628 + (i % 3) * 4, 66, 9), { seed: i + 7, amp: 3 }).map(p => p.map(K.round)), "ink");
      }),
      card("sack", 268, 684, 380, "Back through the barricade", "Kiffel carries her armour and sword",
        proof("The Great Warrior · ruined Customs House to the furniture barricade", "Kiffel expects the Pal escort to take her to an execution. She reaches the point where a barricade now splits a street crossing, receives her things and walks back into the free city.", [4]), 24),
      card("jack", 701, 684, 414, "Devil Jack serves the Widow", "The Taela · a private collection",
        proof("Debts · after Arduin draws his knife", "Both publisher descriptions name Devil Jack as the Widow’s apprentice. At the Taela Niev identifies him after he distinguishes her uncle’s own debt from the Widow’s contribution to the defence.", [4, 0, 3]), 24),
      card("sword", 1130, 684, 374, "A borrowed hand", "Kiff watches the blade · PT340", sword, 24),
      card("protest", 268, 786, 362, "The Widow’s answer", "Who made the hero? · PT418–419", protest, 25, { shape: "page" }),
      card("audience", 701, 786, 348, "Kiff goes to the dead", "The Lich Queen listens · PT471", audience, 25, { tint: "teal", shape: "box" }),
      card("demand", 1130, 786, 355, "A commander objects", "Higher Orders · PT482–486", protestArmy, 25, { tint: "red", shape: "box" }),
      link("audience", "demand", "Plans for the dead", protestArmy, { tint: "red", weight: 3 }),
      card("wall", 268, 891, 374, "Behind the militia", "The conjurers’ circles · PT496", wall, 24),
      card("rising", 701, 891, 356, "Across the wall", "Left-city joins the fight · PT521", rising, 24),
      link("wall", "rising", "Two sides of the wall", rising, { line: "double", arrow: "none", tint: "teal" }),
      card("last", 1130, 891, 374, "A voice at Niev’s shoulder", "Two names missing · PT540", reunion, 23),
      link("camp", "sack", "Out of the camp", proof("The Great Warrior · the crossing", "The stretch through the Pal camp belongs to a walk ending at the line between occupied streets and defenders.", [4]), { onFocus: "sack", via: [[79, 504], [79, 684]], tint: "teal" }),
      link("niev", "last", "Two views of Kiffel", proof("Debts and Loose and Broken Threads · Niev’s two meetings", "At first Niev sees the champion return among exchanged prisoners. During the acclamations she turns at a voice and finds Kiff beside her.", [2, ...reunion.refs]), { onFocus: "last", line: "dashed", arrow: "none", via: [[1340, 504], [1340, 891]] }),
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
    ["student", "Students", "Gifts and demands", cloth], ["street", "Ilmar", "Street and Wood", "#554678"],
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
    ["sound", "Sound", "Cries and quiet", "#72558a"], ["butcher", "Treatment", "Who decides", "#205963"],
    ["lift", "Movement", "Patients and staff", cloth],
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
  const sources = [...days.sources, quoted("Orhuhst"), quoted("Loret"), quoted("Angilly")];
  return board({ ...days, sources }, "-pay", "The cost of help",
    "Fresh Off the Boat and Gil Behind Bars. At the prison doors, Loret has two Cotto at her shoulders. Only later, at Slate House, do we hear what she promised. Each circle below counts one shilling.",
    "Loret says the Cotto found her after Gil’s arrest. Her first promise comes to light after the rescue. Gil adds a separate fee for a watch until dawn. We see the money counted out. We leave the watch at its beginning. The OverDrive excerpt gives both counts. The linked reader entries also quote the guide and the exchange around Gil’s release.",
    [256, 112], "Gil Behind Bars · Slate House", [
      card("doors", 696, 97, 372, "At the prison doors", "Loret appears with two Cotto",
        proof("Gil Behind Bars · the doors open", "Gil sees her aide with the pirates and frees her own wrists. Loret announces the Resident’s return, turning an armed confrontation into a formal greeting. Coregan withdraws before Gil can be taken inside.", [0, 2]), 34,
        { shape: "round", tint: "teal" }),
      card("account", 1123, 97, 358, "The wrong prisoner", "Loret explains afterwards",
        proof("Gil Behind Bars · last exchange", "The Cotto told her a Pal was inside. Loret thought it must be Gil. They met on her way out. Even after the pirates have been paid, Gil has to ask who the woman still imprisoned can be.", [0, 3]), 30, { shape: "page", line: "dashed" }),
      link("doors", "account", "Her later account", bars("last exchange", "Loret explains her presence but cannot tell Gil just what she meant to do."), { line: "dashed" }),
      line([[65, 199], [1335, 199]], 1.5, "gold"),
      card("guide", 1131, 250, 376, "The first walk uphill", "Another favour · no price given",
        proof("Fresh Off the Boat · offer to guide Loret", "On her first night Orhuhst offers to take Loret up to Slate House. His remark about being her uncle frames the gesture as kinship. The two sums below belong to the later encounter with the pirates.", [0, 1]), 23),
      word(274, 266, "At Slate House", 20),
      card("promise", 274, 363, 358, "Loret’s promise", "Fifty for the two pirates",
        bars("where the pirates came from", "Loret has made the promise without knowing whether the Residence has the money."), 34, { shape: "round", line: "dotted" }),
      card("key", 274, 586, 358, "Gil throws the key", "The emergency fund",
        bars("the cabinet", "Gil directs Loret to the cabinet. She watches her aide open the bag."), 32, { shape: "box", tint: "teal" }),
      link("promise", "key", "How to pay", bars("the cabinet", "Gil gives Loret access to the Residence’s money."), { weight: 3 }),
      card("stay", 274, 802, 358, "Gil adds a watch", "Stay until dawn",
        bars("servants’ quarters", "Gil asks for another payment to keep the pirates on hand in case of trouble."), 32),
      link("key", "stay", "A second expense", bars("servants’ quarters", "Gil has Loret count out an additional fee.")),
      word(712, 266, "One circle per shilling", 18, "heading", "gold"),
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
    ["warnings", "Warnings", "Senses and signs", "#6b5180"], ["angilly", "Angilly", "From child to envoy", "#1e6363"],
    ["adults", "Others", "Their actions", cloth],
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

// Read the large cutaway first, then the pairs of smaller stages. A scene
// change is a cut in the book. The tiers are consecutive views of a story,
// never a claim that a palace actually sits on a ship or a hospital.
const hues = ["#865037", "#21605b", "#565073", "#8b402f", "#375b74"];
const overdrive = code => "https://samples.overdrive.com/?crid=" + code + "&.epub-sample.overdrive.com";
const excerpts = {
  city: overdrive("87023f3b-8012-4636-9cdc-8521d175a016"),
  house: overdrive("2a375214-087f-4e1d-8f79-538671b4355c"),
  siege: overdrive("0b70e7b8-247f-425a-800e-517a4fd45055"),
  gate: days.sources[0], window: rain.sources[0],
};
const quoted = key => "https://spoilermode.com/The_Tyrant_Philosophers/" + key;
// The PT numbers identify ebook pages in these specific editions. A page
// can supply an action without identifying the chapter containing it.
const editions = {
  city: "JwGfEAAAQBAJ", house: "26bVEAAAQBAJ", gate: "czr_EAAAQBAJ",
  window: "dGJaEQAAQBAJ", siege: "nt1lEQAAQBAJ",
};
const pageURL = (edition, number, term) => "https://books.google.com/books?"
  + new URLSearchParams({ id: editions[edition], pg: "PT" + number, vq: term });
const pageNumbers = pages => [...new Set(pages.map(([n]) => "PT" + n))].join(", ");
function station(setting, actor, partner, tint, seed) {
  const cast = (role, x, flip) => {
    if (role === "none") return [];
    const [pose, hold] = role.split(":");
    const scale = pose === "strike" ? 2.83 : hold === "sword" ? 3.16 : flip ? 3.45 : 3.7;
    const outfit = { scale, pose, hold, flip, tint: flip ? "#89765b" : tint,
      dress: pose === "stand" && !flip ? "cloak" : "coat" };
    if (pose === "lie") {
      // In the street patients lie on the ground. In the Sand Lanes
      // descent Gil’s arm must remain underneath Loret.
      const carried = actor === "carry";
      return F.person(carried ? 0 : 22, carried ? -30 : -2, { ...outfit, flip: !carried });
    }
    return [pose === "sit" && F.chair(x, 0, { scale: 3.1, flip }), F.person(x, 0, outfit)];
  };
  const sky = "#d5ded7", room = "#ead5b4";
  const sets = {
    bars: () => [fill(-11, -69, 22, 69, "#51473f"), K.times(4, i => fill(-10 + 6 * i, -69, 2, 69, "#afae99", "metal")),
      fill(-14, -54, 28, 4, wood), fill(-14, -20, 28, 3, wood)],
    street: () => [B.house(-26, 0, { w: 33, floors: 2, scale: 1.02, tilt: -2 }), B.house(27, 0, { scale: 1.18, lit: false })],
    gate: () => B.gatehouse(0, 0, { w: 72, h: 64, shut: false }),
    tent: () => B.tent(0, 0, { scale: 2.25, w: 48, h: 25, stripe: "#a88066" }),
    camp: () => [-33, 0, 33].map((x, i) => B.tent(x, 0, { scale: i === 1 ? 1.7 : 1.35, flag: tint })),
    wood: () => [-43, 45].map((x, i) => F.tree(x, 0, { kind: i ? "poplar" : "bare", scale: 1.12, seed: seed + i })),
    rail: () => [K.times(5, i => fill(-57 + i * 28, -32, 4, 32, wood)), fill(-59, -33, 118, 5, wood), fill(-59, -13, 118, 4, wood)],
    desk: () => [K.window(-20, -72, 40, 36, { style: "flat", tint: sky }), F.table(0, 0, { scale: 2.7, w: 23, laid: "papers" })],
    cups: () => [K.window(-12, -68, 24, 27, { tint: "#9eaca9" }), F.table(0, 0, { scale: 2.4, w: 24, laid: "meal" })],
    altar: () => [F.altar(0, 0, { scale: 2 }), F.candle(1, -22, { scale: 3 })],
    throne: () => F.throne(0, 0, { scale: 2.38 }),
    bed: () => F.bed(15, 0, { scale: 2.95, sleeper: true, blanket: "#ac745f" }),
    pool: () => [K.shape(K.ring(0, -9, 63, 9, 26), "interior", "#65999a"),
      K.times(3, k => K.line(K.arc(0, -9, 11 + 14 * k, 2 + k, 15, 155, 11), 0.7))],
    roof: () => [K.skyline(-65, -13, 130, { low: 17, high: 49, step: [15, 28], depth: 13, tint: "#96887a" }),
      fill(-63, -11, 126, 11, wood)],
    ship: () => [B.jetty(0, -18, { h: 18, w: 112 }), fill(44, -75, 5, 75, wood),
      K.line([[18, -26], [46, -73], [58, -12]], 1.2), F.barrel(0, 0, { scale: 2.5 })],
    window: () => K.window(-25, -73, 50, 54, { tint: sky }),
    doll: () => [sets.wood(), K.shape(K.ring(0, -52, 5, 6), "interior", gold), fill(-3, -46, 6, 17, "#b8874c"),
      K.line([[-12, -39], [0, -44], [13, -39]], 3), K.line([[-6, -24], [0, -35], [6, -24]], 3)],
    ward: () => [F.table(0, 0, { scale: 3, w: 25 }), K.times(3, i => fill(-14, -38 + 3 * i, 29, 3, ash)),
      [-9, 6].map(x => fill(x, -40, 4, 14, cloth)), [-28, 21].map(x => fill(x, -31, 8, 3, gold))],
    trade: () => [F.crate(-13, 0, { scale: 3 }), F.crate(13, 0, { scale: 3 }), F.chest(-9, -24, { scale: 1.4, open: true })],
    canvas: () => [fill(-23, -63, 46, 42, wood), fill(-20, -60, 40, 36, "#d7b880"),
      K.shape([[-20, -33], [-9, -47], [0, -42], [8, -53], [20, -40], [20, -24], [-20, -24]], "interior", "#536f72"),
      K.line([[-18, -63], [0, -76], [18, -63]], 1)],
    ruin: () => [K.times(3, i => [fill(-57 + i * 43, -[57, 34, 66][i], 15, [57, 34, 66][i], "#90837c"),
      fill(-60 + i * 43, -[61, 38, 70][i], 21, 4, "#af9f8f")]), F.rock(0, 0, { scale: 1.3 })],
    gallows: () => [fill(-12, -75, 7, 75, wood), fill(-15, -76, 65, 7, wood), K.line([[9, -70], [9, -52]], 2),
      K.line(K.ring(9, -43, 6, 10, 18), 1.5)],
    cellar: () => [K.stairs(-10, 0, 74, 73, 8, { solid: false }), F.barrel(-39, 0, { scale: 2.4 })],
    barricade: () => [F.crate(-42, 0, { scale: 3 }), F.crate(-16, 0, { scale: 2.6 }), F.barrel(8, 0, { scale: 2.7 }),
      K.line([[-54, -31], [24, -18]], 4)],
    chest: () => [F.chest(3, 0, { scale: 2.75, open: true, gold: false }), F.candle(9, -20, { scale: 2 })],
    box: () => [F.table(0, 0, { w: 24, scale: 3.2 }), F.chest(0, 0, { scale: 2.1 })],
    surgery: () => [F.table(0, 0, { w: 25, scale: 3.2 }), F.person(0, -30, { scale: 3.1, pose: "lie", tint: "#8c4634" })],
    bell: () => [K.shape([[-21, -17], [-15, -49], [0, -58], [15, -49], [21, -17]], "metal", "#9b753a"),
      fill(-20, -21, 40, 5, gold), fill(-9, -47, 18, 20, ash), fill(-7, -45, 14, 16, "#ddc28a"),
      K.line([[-10, -16], [-10, -5], [-22, -5]], 4), K.line([[10, -16], [10, -5], [22, -5]], 4)],
    tower: () => [K.line([[-16, 0], [-10, -51], [10, -51], [16, 0]], 3),
      K.line([[-14, -4], [10, -48], [-10, -48], [14, -4]], 2), fill(-18, -52, 36, 5, wood),
      F.person(0, -52, { pose: "point", scale: 1.44 })],
    frog: () => [sets.pool(), K.shape(K.ring(1, -28, 30, 24, 20), "interior", "#637446"),
      [-16, 16].map(x => [K.shape(K.ring(x, -49, 10, 10, 14), "interior", "#788857"),
        K.shape(K.ring(x, -50, 6, 6, 12), "interior", gold), fill(x - 5, -51, 10, 3, ash)]),
      K.line([[-21, -34], [0, -30], [21, -34]], 2.5), K.line([[-19, -29], [-13, -19], [-10, -24], [-8, -15]], 2)],
    jars: () => [F.table(0, 0, { scale: 2.5, w: 29 }), [-20, 0, 20].map(x => [
      K.shape([[x - 6, -25], [x - 10, -45], [x - 5, -51], [x + 5, -51], [x + 10, -45], [x + 6, -25]], "interior", "#88705b"),
      fill(x - 7, -54, 14, 5, wood), K.line([[x, -44], [x - 5, -39], [x, -34], [x + 5, -39], [x, -44]], 1.5)])],
    masks: () => [sets.wood(), [-11, 10].map(x => [F.person(x, 0, { scale: 2.15, dress: "cloak", tint: "#554874" }),
      K.shape([[x - 6, -36], [x + 6, -36], [x + 4, -24], [x, -21], [x - 4, -24]], "interior", "#e7ce9e"),
      K.line([[x - 4, -34], [x, -28], [x + 4, -34]], 1.6)])],
    rank: () => K.times(3, i => F.person(-14 + i * 15, -3, { scale: 2.35, pose: "walk", mask: true, tint: "#b78b3d" })),
    piste: () => [K.shape([[-61, -9], [-13, -11], [0, -19], [14, -11], [60, -9], [16, -6], [0, -2], [-15, -6]], "interior", "#cfaa66")],
    taper: () => [F.table(0, 0, { scale: 2.8, w: 25 }), F.candle(4, -26, { scale: 4.4 })],
    burn: () => [F.crate(0, 0, { scale: 2.6 }), F.fire(0, -21, { scale: 4.8, logs: false })],
    tree: () => [F.tree(0, 0, { kind: "bare", scale: 1.55, tint: "#b58d48" })],
    tiles: () => [F.table(0, 0, { scale: 3, w: 25 }), K.times(5, i =>
      K.place(fill(-4, -3, 8, 6, i % 2 ? gold : "#f9efd6"), -18 + 10 * i, i < 3 ? -33 : -6, { turn: i * 11 }))],
  };
  const outside = ["street", "gate", "tent", "camp", "wood", "roof", "rail", "ship", "tree", "gallows", "fire"].includes(setting);
  return K.group(fill(-70, -79, 140, 79, outside ? sky : room, "cutaway"),
    sets[setting](), cast(actor, partner === "none" ? -18 : actor === "carry" && partner === "lie" ? -18 : -35, false), cast(partner, 36, true),
    fill(-70, 0, 140, 5, "#7f684d", "roof"));
}

function staged(view, edition) {
  const { geography: g, places, books: [book] } = view;
  const large = 0.64, move = ([x, y]) => [K.round(large * x + 12), K.round(large * y + 10)];
  view.scene = K.place(view.scene, 12, 10, { scale: large });
  const moved = new Map(Object.values(view.anchors).map(at => [at, move(at)]));
  for (const k of Object.keys(view.anchors)) view.anchors[k] = moved.get(view.anchors[k]);
  for (const p of view.passages) p.via = p.via.map(pt => moved.get(pt) || move(pt));
  for (const data of Object.values(places)) for (const value of Object.values(data)) {
    value.at = moved.get(value.at) || move(value.at);
    if (value.offset) value.offset = value.offset.map(d => K.round(d * large));
    if (value.size) value.size = Math.max(13, Math.round(value.size * large));
  }
  g.horizon = move([0, g.horizon])[1];
  g.cartouche = move(g.cartouche);
  if (edition.sample === "city") g.cartouche[1] = 60;
  if (edition.sample === "house") places.settlements["The Butcher’s ear"].offset[1] = -83;
  if (g.levels) for (const level of g.levels.levels) {
    [level.xLeft, level.yTop] = move([level.xLeft, level.yTop]);
    [level.xRight, level.yBottom] = move([level.xRight, level.yBottom]);
  }
  view.note += " Continue at upper right, then read the three lower panels from left to right. In each panel read across, one row at a time. Select the matching route for the passage at each stop.";
  book.limits += " " + edition.limit + " The small stages show successive episodes. Their connecting lines follow the reading order. Repeated figures, settings and props illustrate roles and actions. They give no measurements or census.";
  const stages = [[922, 4], [922, 320], [4, 636], [463, 636], [922, 636]];
  edition.panels.forEach(({ id, label: title, name, note, rows }, p) => {
    const [x, y] = stages[p], tint = hues[p];
    const visits = [];
    places.titles[title] = label(x + 229, y + 33, 21, "warning");
    const pieces = [fill(x + 5, y + 5, 448, 302, "#efe6cd"), fill(x + 5, y + 5, 448, 5, tint, "roof")];
    for (const [j, row] of rows.entries()) {
      const { id: key, place, name: caption, locator, note: action, refs, art } = row;
      const compact = rows.length > 6;
      const cx = x + 83 + 146 * (j % 3);
      const cy = y + (compact ? 103 : 129) + (compact ? 88 : 129) * Math.floor(j / 3);
      pieces.push(K.place(station(...art, tint, p * 10 + j), cx, cy, { scale: compact ? 0.78 : 1 }));
      const at = view.anchors[key] = [cx, cy + 3];
      places.settlements[place] = spot(at, compact ? 17 : 23);
      if (j) {
        const prior = visits[j - 1].place;
        if (j % 3 === 0) view.passages.push({ from: prior, to: place, directed: true, break: note });
        else view.passages.push(leg(prior, place, [[cx - 73, cy + 6]]));
      }
      visits.push({ id: id + "/" + key, place, label: caption, locator, note: action, refs,
        links: [{ label: "Read the sequence", hash: "#" + view.id + "-timeline?event=" + key }] });
    }
    view.scene = K.group(view.scene, pieces);
    book.routes.push({ ...route(name, note, visits, tint), refs: used(rows) });
  });
}

const used = rows => [...new Set(rows.flatMap(r => r.refs))];
function continued(view, edition) {
  const { geography: g, books: [book] } = view;
  const books = [book.title], all = book.routes[0];
  g.calendar = "Selected passages · reading order";
  g.chronology.basis = edition.basis;
  book.limits += " " + edition.limit;
  g.chronology.uncertainty = edition.limit;

  view.note = g.chronology.basis + " " + g.chronology.uncertainty;
  all.note = edition.basis;
  if (edition.tracks) g.tracks.push(...edition.tracks);
  // Keep the opening notes with the passages they gloss as the axis expands.
  const readerNotes = {
    city: [
      [[607, 309], "A choice of faith", "The student accepts a blessing from a man. Ruslav needs a cure only God can give."],
      [[811, 680], "Interrupted exchanges", "A stake disappears from a table. Much later the same innkeeper can open a route for everyone in the room."],
    ],
    house: [
      [[1021, 188], "Who can speak for God?", "The voice under the table has a different audience when Lidlet announces the terms of the cure."],
      [[186, 847], "Before Lidlet", "Keep the silent patients on the opening line separate from the soldiers who later agree to accept a cure."],
    ],
    gate: [
      [[934, 188], "Chapter 30 · a second reading", "The confession changes what the papers on Gil’s desk can prove about the woman who delivered them."],
      [[815, 646], "Two arrests", "Coregan withdrew. Berkely’s order takes Gil through the doors that once opened to let Loret out."],
    ],
    window: [
      [[687, 317], "A tune for the dead", "A song by the pools brings back Benallers. The king’s cry will recall a much earlier loss in the same breath."],
    ],
  };
  for (const [i, a] of g.annotations.entries()) {
    a.at = edition.annotations[i];
  }
  for (const [at, title, text] of readerNotes[edition.sample]) {
    g.annotations.push({ at, title, text, width: 285 });
  }
  for (const [i, panel] of edition.panels.entries()) {
    const { id, name, label, note, rows } = panel;
    const t0 = g.events.length, t1 = t0 + rows.length;
    g.eras.push({ id, segment: id, label, t0, t1 });
    g.scale.segments.push({ id, mode: "linear", t0, t1, weight: rows.length, breakAfter: false });
    const first = rows[0], last = rows.at(-1);
    const span = first.ch && last.ch
      ? "Ch. " + first.ch + (first.ch === last.ch ? "" : "–" + last.ch)
      : first.date.replace("Chapter ", "Ch. ") + "–" + last.date.replace("Chapter ", "Ch. ");
    g.axis.ticks.push({ segment: id, t: (t0 + t1) / 2, label: span, major: true });
    for (const [j, row] of rows.entries()) {
      const { id: key, name, track, note, locator, refs, date } = row;
      const readingOrder = g.events.length + 1;
      g.events.push({ id: key, name, track, kind: "milestone", era: id, segment: id, readingOrder,
        t: readingOrder - 0.5, major: j === 0 || j === rows.length - 1, narrativeRole: "main", books, date,
        locator, note, refs });
      all.stops.push(name);
    }
    const visits = rows.map(r => ({ id: id + "/" + r.id, place: r.name, label: r.place,
      locator: r.locator, refs: r.refs, note: r.comment,
      links: [{ label: "Find this passage", hash: "#" + view.id + "?event=" + r.id }] }));
    book.routes.push({ ...route(name, note, visits, hues[i]), refs: used(rows) });
  }
  all.refs = used(g.events);
  for (const [from, to, label, note] of edition.links) {
    const pair = [from, to].map(key => g.events.find(e => e.id === key));
    g.links.push({ from, to, kind: "causal", certainty: "inferred", books, label, shortLabel: label, note,
      locator: pair.map(e => e.locator).join(" → "), refs: used(pair) });
  }
}

function expand(view) {
  const key = view.id.replace(/-timeline$/, "");
  const data = stories[key];
  if (!data) return view;
  const sources = [...view.sources];
  function index(url) {
    if (!sources.includes(url)) sources.push(url);
    return sources.indexOf(url);
  }
  const contents = index(excerpts[data.sample]);
  const panels = data.panels.map(([id, label, name, note, rows]) => ({ id, label, name, note,
    rows: rows.map(([key, ch, scene, src, track, title, place, backdrop, actor, partner, action, comment, pages = []]) => {
      const refs = pages.map(([number, term]) => index(pageURL(data.sample, number, term)));
      const parts = ch ? ["Ch. " + ch, data.contents[ch]] : [];
      if (pages.length) parts.push("Google Books " + pageNumbers(pages));
      parts.push(scene);
      if (src) {
        parts.push("reader’s account · " + src.replaceAll("_", " "));
        refs.push(index(quoted(src)));
      }
      if (ch) refs.push(contents);
      const date = ch ? "Chapter " + ch : "PT" + pages[0][0];
      return { id: key, ch, date, track, name: title, place, art: [backdrop, actor, partner], note: action, comment,
        locator: parts.join(" · "), refs };
    }),
  }));
  view.sources = view.books[0].sources = sources;
  const edition = { ...data, panels };
  if (view.geography.chart === "timeline") continued(view, edition);
  else staged(view, edition);
  return view;
}

// The drawing kit checks the live links at sheet level. The reader also
// displays a numbered bibliography for precise passages without stable URLs.
// These locators follow the public samples, including their printed page
// numbers where available. The last element selects the events and their matching visits.
const passagesByWork = {
  "tyrant-philosophers": [2022, [
    ["Ch. 1, Yasnic’s Relationship with God, pp. 1–5, shelf and request to Ellaime", "cold poor order tea heard refusal"],
    ["Ch. 1, pp. 8–10, the student’s offer at the samovar and the sacrifice in the yard", "endeavour refuse bless fetch gift ash"],
    ["Ch. 2, The Final Moments of Sage-Archivist Ochelby, the escort and the contents of the satchel", "staff party threshold emerald doll volley"],
    ["Ch. 3, A Game of Chaq, the raised stakes and the search under the table", "hidden stake shudder missing"],
    ["Ch. 4, Ruslav in Love Again, the cash box and the misunderstanding over the pictures", "casket pictures"],
  ]],
  "tyrant-philosophers-tent": [2023, [
    ["Ch. 1, Hell – The Butcher, p. 2, the bearer’s report at Ollery’s ear", "bearers brief"],
    ["Ch. 1, p. 3, the man with shattered ribs and the signal to the assistants", "ribs inward"],
    ["Ch. 1, p. 3, the man with a gut wound and the piper in the corner", "gut pipe"],
    ["Ch. 2, The Price of Tea, Prassel’s cup and the list of offences", "short blend packet debt"],
    ["Ch. 3, Fresh Meat, the quartermaster’s card and the uniform", "card buttons"],
    ["Ch. 4, Hell – Like a Hole in the Head, the spy’s table and the box beneath it", "box stitch voice agreement"],
  ]],
  "tyrant-philosophers-gate": [2024, [
    ["Ch. 1, Fresh Off the Boat, Orhuhst’s offer to take Loret to Slate House", "guide"],
    ["Ch. 1, the papers on the desk and Angilly’s first assignment for Loret", "papers refuse duty"],
    ["Ch. 2, Gil’s Best Diplomacy, the seconds in the garden and the recovery of the rapier", "pair recover arrest"],
    ["Ch. 4, Gil Behind Bars, Coregan’s cellar and the request for a light", "cellar"],
    ["Ch. 4, the armed escort down through the Sand Lanes and the hidden razor", "escort"],
    ["Ch. 4, the inscribed doors and the clasp of Coregan’s hand", "meet hand free"],
    ["Ch. 4, Gil’s guard stance and Coregan’s withdrawal from the threshold", "free"],
    ["Ch. 4, Loret’s account of the prisoner and her request to keep the posting", "account"],
  ]],
  "tyrant-philosophers-window": [2025, [
    ["Ch. 1, A Fire out of Season, ¶¶ 1–7, the water clock and the bell in the rain", "clock age lost"],
    ["Ch. 1, ¶¶ 7–13, the boy’s question about smoke and Angilly’s spoiled meal", "boy smoke bread"],
    ["Ch. 1, ¶¶ 14–16, the officer’s order and the hot door handle", "cry handle"],
    ["Ch. 1, ¶¶ 17–19, the serpent’s jaws on wet wood and the sound through the windows", "flames toll"],
    ["Ch. 1, ¶¶ 21–25, the table against the wall and the broken latch", "lift turn latch"],
    ["Ch. 1, ¶¶ 26–27, news in the infirmary and return to the garrison wall", "next mud"],
  ]],
};
const boardReadings = {
  "tyrant-philosophers-gate-pay": [2024, "the three encounters with the Cotto", [
    ["Ch. 1, Fresh Off the Boat, the offer to guide Loret uphill after drinks", "guide"],
    ["Ch. 4, Gil Behind Bars, two Cotto at Loret’s shoulders when the prison doors open", "doors"],
    ["Ch. 4, Gil Behind Bars, the two counts from the emergency fund and the watch until dawn", "promise key stay ten fifty-ten"],
  ]],
  "tyrant-philosophers-tent-voices": [2023, "the order of the doses and the sign in grease", [
    ["Ch. 1, Hell – The Butcher, pp. 3–4, the small glass phial and the double and triple doses from the black flask", "glass phial double flask"],
    ["Ch. 1, Hell – The Butcher, pp. 8–9, the Forlorn Hope mark and the grey woman’s command", "cross command cross-command"],
  ]],
  "tyrant-philosophers-siege": [2026, "the two duties in Godsgift Square", [
    ["Ch. 3, Debts, Niev on duty at the prisoner exchange and Devil Jack seeking a private settlement at the Taela", "jack"],
  ]],
};
function bibliography(view) {
  const book = view.books[0], g = view.geography;
  const sources = view.sources.slice();
  const timeline = g.chart === "timeline";
  const material = boardReadings[view.id] || passagesByWork[view.id.replace(/-timeline$/, "")];
  if (!material) return;
  const [year, topic, cards] = material;
  const first = sources.length + 1;
  const claims = cards ? g.spec : g.events || [];
  for (const [text, keys] of cards || topic) {
    const targets = new Set(keys.split(" "));
    const ref = sources.length;
    const marks = claims.filter(m => targets.has(m.id));
    for (const m of marks) m.refs = [...m.refs, ref];
    let cited = marks.length > 0;
    for (const route of book.routes) {
      const visits = (route.visits || []).filter(v => targets.has(v.links[0].hash.split("=")[1]));
      if (!visits.length && !(timeline && route === book.routes[0] && marks.length)) continue;
      for (const v of visits) v.refs = [...v.refs, ref];
      route.refs = [...route.refs, ref];
      cited = true;
    }
    if (cited) sources.push("Adrian Tchaikovsky, " + book.title + " (Head of Zeus, "
      + year + "), " + text + ".");
  }
  if (cards) {
    const range = cards.length === 1 ? "passage " + first : "passages " + first + "–" + sources.length;
    view.note += " For " + topic + ", see " + range + " in the source list.";
  }
  book.sources = view.geography.sources = sources;
}

const stories = {
  "tyrant-philosophers-gate": {
    sample: "gate",
    basis: "Gil later enters the House as a visitor, a negotiator and finally a prisoner. Follow who can open it and who can command an army outside its doors.",
    limit: "OverDrive gives the first four chapters. The PT numbers locate later ebook passages, including the prison, the assault and the jars. Where a reader’s account is named, it supplies part or all of the scene. Chapters include mosaics.",
    annotations: [[180, 698], [295, 185], [635, 331]],
    links: [
      ["attack", "carry", "Injury", "The attack reverses the pair’s roles. Gil has to get her wounded aide to help."],
      ["consent", "choose", "Released", "The bargain frees the prince to decide whether to return with an army."],
      ["recall", "identity", "Disclosure", "Faced with recall, the aide tells Gil what happened to the original holder of the name."],
      ["order", "release", "Custody", "Berkely’s order puts Gil on the inside of the bars Loret reaches."],
      ["duel", "word", "The challenge", "The terms of Dekamran’s duel require the combatants to speak to fire."],
    ],
    contents: {
      6: "Drathel Behind Bars",
      7: "Old Friends",
      9: "The Day of Milk and Flowers",
      12: "Monstrous Regiment",
      15: "The Warrior",
      20: "The Warden Behind Bars",
      21: "Stone Tools",
      22: "Mosaic: The Back of the Monster",
      23: "Before the Walls",
      26: "Mosaic: The Moral Victory",
      28: "Gil in Mourning",
      30: "Gil in her Cups",
      32: "One More Seat at the Table",
      35: "Mosaic: The Tide",
      36: "Foundlings",
      39: "Gil at the Edge",
      40: "Blood in the Water",
      41: "Gil at the Point",
      43: "Master of All He Surveys",
      45: "Mosaic: Housebreaking",
      47: "Personal Accounting",
      48: "Mosaic: God’s Flesh, Hell’s Blood",
      49: "The Road to Everywhere",
      50: "Render Unto the Sea",
    },
    panels: [
      ["hands", "In other hands", "The resident and the prisoner",
        "Gil comes back to the prison on someone else’s behalf. Follow the change from questioning a prisoner to carrying her own aide and then watching that aide read the faces of soldiers.", [
          ["question", 6, "the Decanter’s explanation", "Angilly", "gil", "Which offence?", "Drathel’s cell", "bars", "reach", "stand",
            "As Drathel gets clear of the bars, Angilly asks about possessions. Drathel doubts she will get them back. Gil infers decanting. The account of the interview gives necromancy as the other possibility.",
            "Loret’s mistake at the doors left another Pal unaccounted for. This time Gil herself can question the woman inside.",
            [[85, "Drathel"]]],
          ["attack", 6, "the struggle by the cell", "Loret", "loret", "The knife", "Cell passage", "bars", "strike:dagger", "crouch",
            "Men with knives press Angilly back into the cell. One grips her collar. In the account of the struggle Loret responds with repeated thrusts of her own knife.",
            "Watch the difference between the second Gil almost sent home and the woman who reacts when attackers close on them.",
            [[88, "Warden"]]],
          ["carry", 7, "the rejected destination", "Angilly", "gil", "Too far", "Sand Lanes descent", "street", "carry", "lie",
            "Gil bites down on a shawl so she can tie a knot. When Drathel lets go of Loret, Gil and an escort have to take the weight. Gil rules out the longer journey to the palace surgeons.",
            "The rescue changes hands even on the way down. Look for the instant when the released prisoner stops helping to carry the aide.",
            [[91, "Warden"], [93, "Gil"]]],
          ["reckon", 7, "thanks withheld", "Angilly", "gil", "No thanks", "Fever Lodge", "bed", "bow", "hold",
            "Gil gives a reassuring nod across the room. The Reckoner asks to be shown the problem. The account of the treatment distinguishes what Gil can pay for from the thanks she must withhold.",
            "Follow the change of obligation from money out of the Residence purse to the words she refuses to say.",
            [[103, "Gil"]]],
          ["pools", 9, "explaining the rite", "", "others", "Milk and flowers", "Palace pools", "pool", "point", "stand",
            "Gil identifies Kakrops as the patron deity of Usmai. The account she gives of the city begins with the cave. She can dismiss the existence of gods as objectionable while explaining the sleeping habits of this one.",
            "Her aide needs a local explanation to go with the correct Pal judgement. The two women are attending the very ceremony they discuss.",
            [[128, "Kakrops"]]],
          ["demons", 12, "the uniforms at Postry’s camp", "Loret", "loret", "A familiar plea", "Peor camp", "tent", "stand", "hold",
            "At the Palleseen camp in Peor Drathel identifies her commanding officer as Postry. He supplies the name Flint. The account of Loret seeing the demons in uniform records a fear of being sent back that she recognises.",
            "This is Loret’s reading of their faces. Compare the account she eventually gives of what a recall would mean for her.",
            [[157, "Gil"], [158, "Postry"]]],
        ]],
      ["brothers", "The two brothers", "From cell to war council",
        "Dekamran can claim a title from behind bars. Follow the exchanges that give him a way out and the means to act on that title.", [
          ["seize", 15, "Oparan disappears", "Dekamran", "others", "A lost father", "Waygrove", "wood", "spread", "reach",
            "In the confusion in the Waygrove, the account of Dekamran’s seizure puts him in his brother’s hands. A report reaching Alkhalend has both Oparan and his named heir missing. Gorbudan arrives at the gates and claims the throne.",
            "Follow the prince past the point at which he can still look for his father. The same hands that seem to support him can restrain him.",
            [[211, "Waygrove"]]],
          ["kama", 20, "the brothers’ conversation", "Dekamran", "others", "Brother to brother", "Deep cell", "bars", "reach", "stand",
            "The House descends through damp levels lit from within. Dekamran sees how his survival threatens Gorbudan’s reign. When the brothers speak he offers to go away, even into a monastery.",
            "Remember that shortened name. When Gil uses it later, the sound brings back the man who held him here.",
            [[238, "prison"], [240, "prison"], [245, "Dekamran"]]],
          ["consent", 20, "an answer for Jack", "The_Warden_of_the_House_of_Hard_Angles", "gil", "A bargain", "Warden’s bars", "bars", "reach", "bow",
            "The Under-warden calls the place a prison for ghosts. The segmented Warden emerges from the floor and climbs into the ceiling. It is the assistant who reports the answer to the proposed bargain for Dekamran.",
            "The person speaking for the Warden matters here. An intermediary carries the agreement out of the cell.",
            [[242, "prison"], [243, "Warden"]]],
          ["choose", 21, "the choice put to the prince", "Angilly", "gil", "His decision", "Flint’s camp", "tent", "spread", "stand",
            "Dekamran notices who is carrying batons. Gil wants him to understand what forces he would be sending across the border. His account of the expedition also considers what Palinet stands to gain by having Flint in Usmai.",
            "The decision is put to a prince who needs troops. Flint has artillery and armed rank and file. Palinet, next door, may be relieved to have this commander out of her way.",
            [[256, "batons"], [257, "sharks"], [265, "Flint"]]],
          ["howdah", 22, "Gil calls for a blade", "Angilly", "gil", "Use the knife", "Howdah rail", "rail", "strike:sword", "crouch",
            "Gil presses the assassin with her rapier and calls for a knife. The monk parries her. An Ibaleth seizes the goad and strikes the monk across the face, saving Dekamran.",
            "Distinguish who calls for help from who supplies it. The attack brings Gil’s sword and the goad into play on the same narrow platform.",
            [[281, "monks"], [282, "monks"]]],
          ["council", 23, "what victory must spare", "", "others", "Spare the city", "Hill council", "camp", "point", "sit",
            "Dekamran needs the city and the Mirror Throne. He warns Flint that burning Alkhalend would forfeit its people. He also names the interest the Pals have in a friendly ruler.",
            "Compare the argument for securing the palace with the one for sparing the rest of the city. The prince has to win two kinds of recognition.",
            [[287, "Alkhalend"], [288, "Alkhalend"], [288, "Dekamran"]]],
        ]],
      ["reports", "Private accounts", "What a victory costs",
        "Follow Dekamran’s claim from the street into court and compare the Resident’s public language with what she and Loret can say behind a closed door.", [
          ["column", null, "the climb from the Gate", "", "gil", "Forward only", "Road from Emor", "gate", "walk:dagger", "hold:sword",
            "Flint pushes on from the Gate with Angilly beside him, sword drawn. The road leads uphill towards the cliffs and palace. A straight march risks missing what matters along the way.",
            "Emor is the western gate near the workshops and warehouses. The advance begins in a working district and aims for the seat of government above it.",
            [[286, "gate"], [309, "gate"], [310, "gate"]]],
          ["parley", 26, "the Tesemer line", "Dekamran", "others", "Who commands?", "Sand Lanes line", "street", "point", "hold:sword",
            "At the line of long swords Flint orders the Hands forward and warns about the flanks. Dekamran asks to speak to the Tesemer. His claim to command rests on his title as Alkhand.",
            "The title Flint used in his camp has to work on other listeners here. They stand between the claimant and the palace.",
            [[311, "Tesemer"]]],
          ["waking", null, "the blood on the god’s sides", "", "gil", "Kakrops wakes", "Inscribed arch", "frog", "crouch", "stand",
            "Kakrops comes out beneath the inscribed arch with a thunderous cry. Gil can scarcely recognise the sleepy creature she knows. The red on the god’s flanks is blood. Someone has cut and goaded him awake.",
            "The guide at the festival described a god who spends most of his time asleep. Read the blood as evidence of the way this particular intervention was secured.",
            [[323, "Kakrops"], [324, "Kakrops"]]],
          ["victory", 28, "writing to the Archipelago", "Angilly", "gil", "An official win", "Resident’s desk", "desk", "sit:book", "none",
            "The language expected of Gil’s dispatch turns the outcome into a triumph for Perfection. She knows how little the report says about her feelings.",
            "Track the direction of the message. A reader back home can see a victory that the writer in Alkhalend cannot feel."],
          ["petition", 28, "the Artist’s petition", "Dekamran", "others", "The workshop", "Mirror Throne", "throne", "reach", "stand",
            "A petitioner accuses Pal troops of taking more from his workshop than their authority allowed. The new ruler offers to look into it.",
            "This is testimony at court. The promise of an inquiry leaves both the inventory and any restitution open."],
          ["friend", 28, "Kama and the argument at the shrine", "Angilly", "gil", "For a friend", "Private shrine", "altar", "point", "stand",
            "Water runs along grooves cut into the shrine floor. Black and gold hangings conceal the friezes. Here Gil hears little friendship in the Alkhand’s voice. The account of their dispute turns on her use of the name Kama.",
            "The account given in private changes the motive for the bargain with the Warden. Compare what the dispatch can say about it.",
            [[345, "shrine"], [348, "monks"]]],
          ["cache", null, "Drathel appraises the jars", "", "others", "A treasury", "Monks’ jars", "jars", "stand", "point",
            "The contents of the jars light up the room. Even the protective markings on the vessels have value. Drathel sees enough concentrated magic for another campaign and promises the head monk she will be back.",
            "The monk has guarded sacred remains. The visitor can price both the contents and the protection around them. Keep those two claims in view through the transfer to the harbour.",
            [[354, "jars"], [354, "Drathel"]]],
          ["recall", 30, "the letter home", "Loret", "loret", "Send me back?", "Office letter", "desk", "hold:book", "stand",
            "Loret sits on the near side of Gil’s desk. Empty vessels point to a raid on the Residence’s drink. The account of their argument turns on a letter asking for a replacement.",
            "At Slate House a document once secured her admission. A second one threatens to take that place away.",
            [[372, "Loret"]]],
          ["identity", 30, "the admission over hus", "Angilly", "loret", "Someone else’s name", "Hus table", "cups", "hold:cup", "sit",
            "Loret trembles with a shawl in one hand and a knife in the other. She struggles to tell Gil what happened when she was found out. The reader’s account identifies the name she uses as a dead woman’s.",
            "Keep calling her Loret to follow the account. Her admission leaves a difference between the name she uses and the person it once identified.",
            [[376, "Loret"], [377, "Loret"]]],
        ]],
      ["takeover", "Who holds office?", "Two changes of allegiance",
        "Read across two transfers of power. The Pal officers find themselves answering to Valuations while the aide who fled Slate House acquires ties among the Cotto.", [
          ["kin", null, "Dekamran takes stock of his family", "", "others", "A missing sister", "Palace mausoleum", "ruin", "stand", "none",
            "Dekamran believes himself the last of his immediate family. Gorbudan died in battle. As for Enshili, nobody seems able to say whether she fled or was killed.",
            "The uncertainty belongs to the prince. The later scene on the roof gives a different answer to a reader following Loret’s movements.",
            [[382, "Dekamran"], [382, "palace"]]],
          ["refuge", 32, "a name at the table", "Loret", "loret", "Still Loret", "Lodge table", "cups", "sit", "stand",
            "At the Fever Lodge, pressed for a name she can use, the former aide settles again on Loret. She wants to be free of the rest of her old life.",
            "The same name can survive a confession. Watch for it again at sea when she answers to it far from any Pal office."],
          ["garrison", 35, "soup and reassignment", "Berkely", "others", "Here to stay", "Salient wardroom", "cups", "point", "sit",
            "The Salient rounds the fortifications. The account of Berkely’s meeting with Postry identifies the new force as a permanent garrison. Later the officer who calls himself Flint waits to be received by Berkely.",
            "A meal once welcomed a prince to Flint’s camp. This meal lets a new arrival tell the officers how little room they have left to act.",
            [[412, "sea"], [444, "Postry"]]],
          ["deck", 36, "account of the pool", "Loret", "loret", "On the roof", "Lodge roof", "roof", "sit", "sit",
            "On the roof with Enshili, Loret goes back to her army days and the pool she joined. An old obligation surfaces in her account of healing.",
            "A later memory returns to the night above the Sand Lanes and the young woman who heard Loret out without laughing. The pool belongs to the story told on the roof.",
            [[468, "sea"]]],
          ["estimate", null, "the estimate Drathel gives Berkely", "", "others", "A hundred jars", "Valuation", "jars", "point", "stand",
            "Drathel describes roughly a hundred stone containers of godflesh. She claims they could recharge every tableth on the Successor Coast. When Berkely questions her estimate she explains that she is giving him a minimum.",
            "A whole god has become a collection of things that can be counted and transported. Drathel’s estimate has a direction. She expects the actual return to be at least as great.",
            [[440, "jars"], [440, "sigil"], [441, "Drathel"]]],
          ["body", 39, "the demand for the jars", "Berkely", "others", "Refusal at court", "Palace audience", "throne", "point", "stand",
            "Berkely wants the jars moved into Pal keeping. Dekamran answers as custodian of the body of a god and refuses the demand.",
            "Listen for the different claims on the contents. Berkely invokes security where the Alkhand invokes the dead god."],
          ["shark", 40, "Orhuhst’s declaration", "Loret", "loret", "A wedding", "Flooded hold", "pool", "kneel", "hold:dagger",
            "Loret sees a shark longer than she is tall circling against the lamps underwater. The account of the Cotto wedding gives her a new blade. Orhuhst calls on Tally, the surgeon from the Fever Lodge, to stitch the wound.",
            "Her new obligations reach beyond the Residence. The blade from this encounter will matter when she next finds Gil behind bars.",
            [[469, "sharks"], [473, "Tally"]]],
          ["danger", null, "a warning about the Kakrops Jars", "", "gil", "Risk of revolt", "Gil’s warning", "desk", "spread", "stand",
            "Gil warns that interference with the jars could set the country alight. The Pals have killed the god and she has barely held back an insurgency.",
            "Where Drathel sees the means of financing a campaign, Gil sees the prospect of having to fight one in the very country the Pals have just secured.",
            [[482, "Kakrops"]]],
          ["order", 41, "the order to Postry", "Berkely", "gil", "Take her away", "Palace office", "desk", "point", "stand",
            "Postry and his troopers come in to find Gil armed and the table shattered. Ordered to confine her, Flint faces her drawn sword. She assesses the disadvantage of their long batons at close quarters.",
            "Compare the arrest after the duel. The person with power to send the Resident down into the Sand Lanes has changed.",
            [[486, "Postry"], [488, "Postry"], [488, "batons"]]],
        ]],
      ["reckoning", "A personal account", "Back to the duel ground",
        "Follow the two escapes and the return to the place where Gil fought Tarcomir. The final transfer of the jars belongs to Loret’s story at sea.", [
          ["name", 43, "Follo addresses the gathering", "Dekamran", "others", "An eroded name", "Dockside meeting", "cups", "spread", "stand",
            "Enshili gets hold of Dekamran and the Viper and her apprentice deal with a patrol on the way down from the gardens. Follo is among those gathered below. In the account of the meeting he challenges the prince’s right to lead.",
            "An inherited title persuaded Flint to receive him. Here an old acquaintance is willing to challenge his right to lead.",
            [[500, "Enshili"], [502, "gardens"], [502, "Follo"]]],
          ["release", 45, "the woman with the knife", "Loret", "loret", "Behind the bars", "Gil’s cell", "bars", "strike:dagger", "reach",
            "Drathel sees that the scheme of sigils extends through the whole prison. The Under-warden pleads for a release and the last wires are joined. In the account of Gil’s separate rescue Loret reaches the bars with a knife.",
            "There are two claims to freedom inside the House. The Under-warden’s appeal and the return of Gil’s former aide belong to separate encounters.",
            [[507, "sigil"], [522, "Warden"], [523, "sigil"]]],
          ["lead", null, "the argument on the way uphill", "", "gil", "More than a palace", "Prison exit", "gate", "reach", "point",
            "Gil thinks they are rescuing Dekamran from Berkely. Loret points out that the palace is only one possible destination up there and keeps walking. The two reach the Constellar Gardens before the troops move out.",
            "The first guide led Loret up to Slate House. Now she leads the Resident into hiding in the gardens without accepting Gil’s account of their errand.",
            [[538, "Loret"], [538, "palace"]]],
          ["duel", 47, "the challenge in the gardens", "Dekamran", "others", "Prove it", "Constellar Gardens", "wood", "point", "hold",
            "Gil and Loret hide in the gardens while the troops move into the city. Dawn has barely begun to show. The account of the encounter with Dekamran places Follo in charge of the challenge.",
            "The palace grounds have many secluded spots. This one is unusually far from both Usmiat and Palleseen eyes. Gil’s first duel also needed a place out of public view.",
            [[538, "gardens"], [539, "gardens"]]],
          ["word", 47, "the unsaid word", "Angilly", "gil", "One voice", "Five paces", "wood", "stand", "point",
            "Gil looks at Dekamran across the gap and suppresses the word that would fire her weapon. He speaks his own and his shot strikes her.",
            "Each has the opportunity to speak. The interval belongs to the formal encounter and gives no measure of how long Gil hesitates."],
          ["escortjars", 48, "the assignment at the foot of the falls", "", "others", "The planned handover", "Usrani stores", "jars", "stand", "point",
            "The jars are to go from the Usrani site at the foot of the falls to the Mordant out in the harbour. The stated reason for moving the sacred remains is to keep them safe.",
            "Loret had said this was the day they would come for the jars. The assignment specifies both ends of the transfer. Neither endpoint guarantees safe custody.",
            [[538, "jars"], [546, "Kakrops"]]],
          ["boarding", 48, "the Cotto advance on land and water", "", "others", "Fighting on deck", "Mordant at anchor", "ship", "strike:dagger", "crouch",
            "Flint thinks the Cotto will stop his wagons but the ogrodon carrying a share of the jars can get through. Fighting has reached the deck of the Mordant. Croskin lets the disarmed Flint go. He runs two streets before stopping.",
            "The passage gives two views of the assault. A transport for the jars and a ship to put them on have both been provided by the Pals.",
            [[553, "Cotto"], [556, "Mordant"], [559, "Croskin"], [560, "Flint"]]],
          ["wagon", 49, "Tally watches the masked figures", "", "others", "The wagon stops", "Grove by moonlight", "masks", "stand", "sit",
            "The wagon comes to a stop. In the moonlight Tally watches figures at work in the Waygrove. They wear plain robes and painted masks without eyes.",
            "This is a different journey from the conveyance of the jars. Tally later reminds Oathan of his decision to stop using his surgical skill to mend battle wounds.",
            [[570, "Waygrove"], [572, "Tally"]]],
          ["sea", 50, "the first jar at twilight", "", "loret", "To the sea", "Cotto deck", "ship", "bow", "reach",
            "At twilight the crew bring jars out of the hold. Sacred signs mark the deck and rails. Orhuhst calls this respect. Loret tips the first pieces of godflesh over the rail into water churning with sharks.",
            "The signs on the deck have replaced the protective signs on a roomful of jars. Where Drathel saw stored power, Orhuhst sees a sacrament in which the sharks participate.",
            [[575, "jars"], [576, "sea"], [576, "sharks"]]],
        ]],
    ],
  },
  "tyrant-philosophers": {
    sample: "city",
    basis: "A student’s embroidered gift burns. A stolen ward, a conditional cure and a portable shrine bring the same question back to occupied Ilmar. Who decides what a gift buys?",
    limit: "The opening samples reach the exhibition. PT numbers locate ebook passages, including the searches for the ward and the fighting around the Gownhall. A named reader’s account supplies context or the whole scene where no PT number appears. Chapters include mosaics.",
    annotations: [[498, 178], [392, 694]],
    links: [
      ["doll", "volley", "No ward", "Ochelby’s failed protection leaves him dependent on the weapons of his escort."],
      ["shudder", "missing", "A distraction", "The stampede takes eyes off the gaming table. It leaves the moment of the ward’s disappearance uncertain."],
      ["convert", "recoil", "A condition", "God accepts Ruslav’s undertaking. Raising a hand against another brings back what the cure took away."],
      ["mercy", "shrine", "A compromise", "As Ruslav presses the case for Shantrov, Yasnic offers a different way to provide for God."],
    ],
    contents: {
      2: "The Final Moments of Sage-Archivist Ochelby",
      3: "A Game of Chaq",
      4: "Ruslav in Love Again",
      12: "The Pawnbroker",
      17: "Mosaic: The Hospitality of the Varatsins",
      18: "Ruslav in the Teeth",
      19: "Nihilostes Loses a Convert",
      21: "Chains",
      23: "Conversations About God",
      26: "Dancing on Air",
      29: "The Price of Rope",
      31: "The Day Gets Only Worse",
      32: "Mosaic: Wings",
      35: "Past the Threshold",
      39: "Mosaic: The Dousing",
      47: "Mosaic: Resurrections",
      49: "Another Round",
    },
    panels: [
      ["wood", "Under the trees", "Ochelby’s expedition",
        "Return to the death reported at the end of the priest’s day. Ochelby has an impressive title and a guard. Follow the separate protection he thinks he carries in his satchel.", [
          ["staff", 2, "the knock on the boards", "", "street", "A staff", "Anchorage taproom", "cups", "hold:staff", "sit",
            "The arrival of the masked Indwellers silences the taproom. Their leader strikes the floor with a staff and receives cider at Langrice’s signal.",
            "A patrol whistle emptied the boarding house of soldiers. Here the innkeeper recognises another kind of authority by its sound."],
          ["party", 2, "who may travel", "", "street", "No others", "Inn doorway", "gate", "point", "spread",
            "Ochelby names himself and his retinue as the only people who will accompany the Indwellers. They leave the Anchorage together.",
            "He can decide who joins the expedition before they leave. Watch how quickly the right to give orders disappears once they enter the trees."],
          ["threshold", 2, "Nasely’s answer", "", "street", "Deep dark", "Wood edge", "wood", "stand", "point",
            "The Sage-Archivist checks with Nasely whether she can see through the trees. The dark gives neither of them a view to the other side.",
            "Keep the far destination off the itinerary. Even from the threshold Nasely cannot identify where the path comes out."],
          ["emerald", 2, "the question about Scrymisa", "", "street", "Whose city?", "Forest path", "wood", "point", "hold:staff",
            "Ochelby asks about Scrymisa. His guide recognises the Emerald Shore City but rejects his assumption that the Indwellers live there.",
            "A recognised name and a claim of residence are different things. Ochelby has to revise what he thinks he knows about the people guiding him."],
          ["doll", 2, "the satchel opened", "", "street", "A straw doll", "Beasts’ approach", "doll", "hold", "crouch",
            "As the beasts approach, Ochelby reaches past his papers for the ward. His hand comes out holding a straw doll. He remembers leaving the bag unattended.",
            "He recognises an opportunity for substitution. The doll in his hand cannot tell him who actually exchanged the objects."],
          ["volley", 2, "the marks on the hides", "", "street", "Charred hides", "Wood interior", "wood", "point", "run",
            "The guards fire. Their bolts mark the beasts without stopping them. The creatures leave the Indwellers alone even as Ochelby demands help.",
            "The difference between travelling with the guides and sharing their immunity finally becomes visible. Compare the bundle in the next chapter."],
        ]],
      ["stakes", "At the tables", "A stake and a sale",
        "A concealed gaming room and an exhibition under the eaves both turn on who can offer something of value. Follow what passes between hands and what gets mistaken for property.", [
          ["hidden", 3, "the concealed door", "", "street", "Lamps out", "Chaq room", "desk", "reach", "sit",
            "Langrice opens a door disguised in the wall. The players have put out their lights in the windowless room to avoid giving themselves away.",
            "Start with the measures that keep the game hidden. Later the same players spill out into a much more visible room."],
          ["stake", 3, "Fleance reaches into his coat", "", "street", "Lacquered sticks", "Gaming table", "ward", "hold:bundle", "sit",
            "Pressed for a stake he can put on the table, Fleance produces a small bundle bound with writing in Pel. Langrice makes the connection to Ochelby.",
            "The players know what the object can buy. A stake can change hands in a game, but the round about to start will have no agreed winner."],
          ["shudder", 3, "the Anchorage shakes", "", "street", "An interruption", "Window on the Wood", "window", "run", "point",
            "A shock drives the players into the taproom. Langrice reaches the window in time to see a woman from the expedition and a creature outside.",
            "Her place at the window gives her a view of the street at the cost of a view of the table. That change of sightline matters to the missing ward."],
          ["missing", 3, "the scattered tiles", "", "street", "Where is it?", "Chaq floor", "tiles", "kneel", "run",
            "Blackmane breaks up the game. Fleance scatters tiles and coin in a frantic search. Langrice pictures how many hands could have reached the ward.",
            "The chapter allows several possible takers. Hold the question open until Langrice announces who can actually use the bundle."],
          ["casket", 4, "the desk made of crates", "", "student", "Taking money", "Exhibition attic", "trade", "sit", "stand",
            "Ruslav arrives at the exhibition. Lemya sits beneath the sloping roof with a cash box, coins and writing materials on a desk improvised from crates.",
            "The high room is another place where objects are valued in money. Lemya’s position behind the desk invites an assumption Ruslav will have to drop."],
          ["pictures", 4, "Ruslav lifts the light", "", "student", "The pictures", "Hanging boards", "canvas", "hold:lantern", "stand",
            "A lantern brings the small landscapes close. Ruslav loves pictures of a kind he usually despises and turns back to Lemya thinking she made them.",
            "The arrangement of the room tells him who is selling the work. It does little to establish who painted it."],
        ]],
      ["vow", "Who can get out?", "Papers, promises and a cure",
        "A Donjon visit might be arranged with papers. Access to the Wood depends on a missing ward. Follow the people who try to get a prisoner, a traveller and a wounded man to safety.", [
          ["permit", null, "the suggestion to bring papers", "", "student", "A legal visit", "Donjon proposal", "desk", "hold:book", "point",
            "A woman offers to arrange a visit to Ivarn in the Donjon. She has people who can provide the papers. Once inside, the visitor could ask Ivarn what he needs.",
            "The proposal distinguishes an appointment from a forcible entry. It does nothing in itself to release the prisoner.",
            [[105, "donjon"]]],
          ["compartments", null, "the robes and the lacquered desk", "", "street", "Three hiding places", "Ivarn’s desk", "desk", "strike", "stand",
            "The searcher cuts the seams of Ivarn’s spare robes and takes an axe to his desk. Three secret compartments come to light. None holds the ward made for Ochelby’s passage through the Wood.",
            "The gaming table left too many possible suspects. The ruined desk gives a narrower answer. The searcher has eliminated three hiding places, all in one piece of furniture.",
            [[125, "ward"], [126, "ward"]]],
          ["message", 12, "the girl names her principal", "", "student", "The maestro’s name", "Blackmane’s shop", "trade", "stand", "hold",
            "A girl says she has come from Maestro Ostravar. Mother Guame watches Blackmane go still while his face remains polite. She recognises the danger in that stillness.",
            "An absent prisoner has found a way to speak at the pawnbroker’s. Watch for the change in Blackmane’s manner when he can confront Ivarn himself.",
            [[141, "Blackmane"]]],
          ["music", 17, "Lemya’s warning about belonging", "Lemya", "student", "An invitation", "Reproach", "ruin", "reach", "dance",
            "Figures from the Varatsin court appear in multiples. The dancers come forward to meet the newcomers. Lemya’s warning in the reader’s account concerns the danger of feeling that one belongs among them.",
            "The danger is partly a change in what a visitor wants. Keep listening for the music after Lemya has left the district.",
            [[202, "dance"], [203, "dance"]]],
          ["dance", 18, "the thought of dancing", "", "street", "A last dance?", "Ruined court", "ruin", "dance", "twirl",
            "Ruslav aims at the shadow as the Duke of the Varatsins takes human shape. Soon the same hand reaches out as if to dance. Ruslav can imagine no better end to his life.",
            "Watch how quickly the same visitor can look like a participant or a threat. A weapon already points at the heart of the shadow.",
            [[206, "Ruslav"], [206, "dance"]]],
          ["faith", 19, "the condition for healing", "Yasnic", "priest", "Only the faithful", "Gutter street", "street", "kneel", "lie",
            "Ruslav is conscious, his hair and beard soaked in blood. The priest says God will give no blessing to men of violence. He asks what good it would do to mend one wound so that its bearer could inflict another.",
            "The student could accept a personal blessing. At a dying man’s side Yasnic has to explain what only his god can supply.",
            [[222, "Ruslav"], [224, "wounds"]]],
          ["convert", 19, "the convert tries to claim victory", "Ruslav", "god", "A convert", "Street crowd", "street", "spread", "stand",
            "Ruslav thinks he has tricked priest and god into healing him. God takes the undertaking seriously and claims him as a follower.",
            "The apparent success of the trick depends on separating what was said when he was dying from what he can do once he stands up."],
          ["recoil", 19, "a hand raised against a soldier", "Ruslav", "god", "The wounds return", "Soldiers’ path", "gate", "reach", "stand",
            "Ruslav tries to push a soldier. His wounds open again. Yasnic explains how a violent act can undo the gift that just saved him.",
            "The gesture is small beside the earlier violence in the Reproach. The rule still applies when he means to draw attention away from the priest."],
          ["bound", 21, "the dispute underground", "", "priest", "One rule", "Donjon cell", "bars", "spread", "sit",
            "Yasnic supplies the name Clarethism. He tells Ruslav that the blessing and the prohibition are inseparable. Ruslav tenses as if to shake the bars.",
            "The cell holds a man trained to fight and a priest unable to release him from a religious undertaking. Their argument outlasts the imprisonment.",
            [[240, "healer"], [240, "blessing"]]],
        ]],
      ["rope", "The price of rope", "From custody to an uprising",
        "Track what the authorities think they can dispose of. A god can become ammunition, a group of prisoners can become bodies, and a hanged teacher can become a rallying cry.", [
          ["terms", null, "Culvern’s offer to the healer", "", "priest", "A legend for sale", "Culvern’s chair", "desk", "spread", "sit",
            "In the Donjon Culvern imagines a healer whom the Occupation could not keep prisoner. Such a reputation would draw worshippers. He offers to release the priest’s friend, perhaps all of them.",
            "Culvern can promise more than an open door. A story about the manner of the escape might bring back the congregation Yasnic lacks.",
            [[262, "donjon"], [265, "healer"]]],
          ["decant", 23, "the threat of ammunition", "Yasnic", "priest", "A plea", "Interrogation", "desk", "kneel", "point",
            "Yasnic sits facing a bench of unfamiliar instruments. Later he refuses Culvern’s demand before the threat to decant God. The account of his plea turns on the need the priest and the deity have for one another.",
            "Compare this plea with the earlier argument about Ruslav. The existence of a second believer gives the endangered god somewhere else to turn.",
            [[251, "Yasnic"], [269, "noose"]]],
          ["silk", 26, "Hoyst adjusts the rope", "Hoyst", "street", "A careful fitting", "Scaffold", "gallows", "reach", "stand",
            "Hoyst asks after the prisoner’s comfort and calls attention to the silk. The executioner sounds like a tradesman proud of his service.",
            "The care with which a rope is fitted becomes more important once the reader sees who is alive below the inn."],
          ["wake", 29, "Blackmane names the executioner", "Hoyst", "street", "A friend of Hoyst", "Anchorage cellar", "cellar", "sit", "stand",
            "People who remember hanging wake among bodies. Blackmane’s explanation brings Hoyst back into the story as an old acquaintance.",
            "The cellar supplies a new vantage on the scaffold. The apparent finality of the execution depended on what was visible from the crowd."],
          ["throat", 29, "Blackmane challenges Ivarn", "", "street", "A disputed debt", "Cellar quarrel", "cellar", "reach", "crouch",
            "Blackmane says he has spent a treasure to save the maestro. He demands the thing Ivarn took and promised him. With Blackmane’s hands at his throat, Ivarn protests that the Pal woman died.",
            "The two men disagree over performance of a bargain. The demand does not by itself identify what was taken or prove that the missing ward has changed hands.",
            [[316, "Blackmane"], [317, "Blackmane"]]],
          ["refusalbelow", 29, "the appeal to Ostravar", "Lemya", "student", "No leader", "Cellar debate", "cellar", "point", "spread",
            "Lemya wants Ostravar to lead the students back at the Gownhall. His answer denies that she ever understood what he wanted.",
            "A living maestro can answer back. The student now has to persuade the man as well as the people who already believe in his cause."],
          ["alive", 31, "Shantrov recognises the maestro", "", "student", "He lives", "Gownhall gates", "gate", "cheer", "stand",
            "Ostravar hears his own name and a cry that he is alive. He recognises Shantrov among the students. Soon they expect him to address them on Ilmar’s former glory.",
            "Listen to the change of register. A man who resisted Lemya’s argument can still become a public sign of hope when someone recognises him.",
            [[342, "Ostravar"], [349, "Ostravar"]]],
          ["blade", 32, "the confession in the studio", "Shantrov_Sirovar", "student", "After the blow", "Painting studio", "canvas", "hold:sword", "sit",
            "Shantrov admits killing a man. The image of a blade losing its shine cuts across the exhilaration of finding Ostravar alive.",
            "Compare the picture that dazzled Ruslav with the experience the painter now struggles to describe. A bright surface is suddenly suspect."],
          ["coach", 32, "the promise of cavalry", "", "student", "The promised return", "Coach beyond the line", "street", "point", "stand",
            "Vidsya Sirovar wants Shantrov to come back through the gates with the cavalry behind him. Ruslav sees the young man straighten. A carriage waits beyond the barricades.",
            "Listen for two audiences. The students can hear a promise of help. The proposed rescuer also has a reason to leave the barricade.",
            [[362, "wounds"], [363, "Shantrov"]]],
        ]],
      ["inn", "At the boundary", "The dead and the living",
        "Follow two kinds of protection through the Rising. Ruslav tries to save people without striking anyone. At the Anchorage Langrice and Yasnic decide who can find shelter.", [
          ["promise", null, "what the promise was for", "", "student", "No relief coming", "Carriage", "window", "sit", "point",
            "Away from the students, Shantrov is told that nobody is coming. The promise was meant to persuade them to let him leave. His cousin wants him safe until she can make him a hero.",
            "Shantrov smiles as if waiting for a joke to land. The reply takes back the very reason he had for leaving the line.",
            [[388, "Shantrov"], [392, "Shantrov"]]],
          ["offer", 35, "the voice among the dancers", "Shantrov_Sirovar", "student", "One task", "Ducal ruins", "ruin", "stand", "dance",
            "A voice addresses Shantrov as Lord Sirovar and asks him to defer joining the dead until he has performed a task. He asks what it is.",
            "Lemya once warned about the desire to belong. The offer now plays directly on the young man’s inherited place in the city."],
          ["pavise", null, "the moving barricade and the Hand", "", "student", "A moving shield", "Broken screen", "barricade", "reach", "run",
            "The defenders push a barricade ahead of them as cover. The Hand tears into it. Lemya tries to turn back for someone and the other students pull her away.",
            "The screen is moving towards the Pals. The next glimpse of the Gownhall shows people moving in the opposite direction, back through its gates and windows.",
            [[427, "barricade"], [428, "barricade"]]],
          ["march", null, "the Siblingries approach the Pal line", "", "street", "The line opens", "Workers’ march", "rank", "walk", "walk",
            "The Siblingries march down the street. The Pals spread out on both sides. The account pauses to distinguish the march from looting and rioting.",
            "Look at what it means to open a line here. Splitting to let the marchers advance could also put soldiers on both flanks.",
            [[432, "Siblingries"]]],
          ["shield", 39, "the retreat to the Gownhall and the rescue", "Ruslav", "god", "A living shield", "Barricade", "barricade", "spread", "kneel",
            "Students retreat through the gates and windows of the Gownhall. A bolt strikes Hervenya in the side and thigh. Lemya nearly leaves her behind but turns back under fire. The reader’s account credits Ruslav with shielding the pair.",
            "The moving barricade offered cover as long as the timber held. The second defence depends on what happens when a man under a vow of peace puts himself in the line of fire.",
            [[440, "barricade"], [440, "Hervenya"], [440, "Lemya"]]],
          ["mercy", 47, "Ruslav answers God", "Ruslav", "god", "Let him live", "Taproom floor", "bed", "kneel", "stand",
            "Three or more bolts have struck Shantrov. The account of Ruslav’s plea to save him follows the question of how much of Shantrov could be left once the music released him.",
            "A soldier who once tried to evade the condition of his own healing now pleads on another man’s behalf. The extent of any recovery remains uncertain.",
            [[508, "healing"]]],
          ["shrine", 47, "Yasnic proposes a house", "Yasnic", "priest", "An offer to God", "Shrine promised", "altar", "reach", "sit",
            "Yasnic offers to carry a shrine on his back to protect it from desecration. In return he asks that both patients be healed as far as possible. He wants a home for God that could outlast its bearer.",
            "The blanket in the yard was consumed in a single offering. This promise would keep the priest responsible for a roof long after the crisis.",
            [[510, "shrine"]]],
          ["passage", 47, "the announcement at the bar", "Langrice", "street", "The Wood opens", "Anchorage bar", "ward", "point", "reach",
            "Langrice knows the search at Blackmane’s shop has turned up no ward. Later she announces that the Wood is open. Allorwen and people from the Gownhall who arrived with Lemya and Ruslav are among those present.",
            "An unsuccessful search adds to suspicion because Blackmane is famous for hiding places. It leaves the ward’s route from the gaming table to the bar unresolved.",
            [[485, "ward"], [517, "Wood’s open"], [520, "Wood’s open"]]],
          ["landlord", 49, "the comparison at the inn", "Yasnic", "priest", "A landlord", "Anchorage return", "chest", "carry:bundle", "stand",
            "Langrice hears that the Siblingries can now bargain hard with Armigers and Pals alike. In the account of the inn scene Yasnic likens his shelter for forgotten gods to a boarding house.",
            "Compare two changes of fortune at the close of the Rising. The workers have new leverage over their customers. A lodger once refused a spare blanket can imagine becoming a landlord.",
            [[532, "Langrice"]]],
        ]],
    ],
  },
  "tyrant-philosophers-tent": {
    sample: "house",
    basis: "Read the triage line first. Follow a recruit and a survivor through the army’s attempts to separate care for its wounded from the power to harm an enemy.",
    limit: "The samples cover the arrivals and the spy. PT numbers locate later ebook passages on treatment, the retreat and Caeleen’s contract. A named reader’s account supplies context or the whole scene where no PT number appears. Chapters include mosaics.",
    annotations: [[180, 696], [500, 847], [500, 692]],
    tracks: [
      { id: "jack", label: "Maric Jack", sublabel: "Yasnic and God", tint: "#8b4a28" },
      { id: "lidlet", label: "Lidlet", sublabel: "Terms of care", tint: "#374879" },
    ],
    links: [
      ["blend", "debt", "Favour", "Prassel’s taste for Ollery’s tea weighs in the decision to send him the prisoner."],
      ["transfer", "flap", "The cost", "Alv’s patient has shed the burn. The healer now needs a hand with the salve."],
      ["brawl", "judge", "A hearing", "The reversal of the cure raises a question about whether Jack can be held responsible for Klimmel’s death."],
      ["plea", "defy", "Another voice", "When Lidlet’s appeal fails to move the orderly, God claims the right to act anyway."],
    ],
    contents: {
      2: "The Price of Tea",
      3: "Fresh Meat",
      4: "Hell – Like a Hole in the Head",
      15: "Contact with the Enemy",
      18: "Barracks Law",
      22: "In the Vice",
      28: "City of Forbidden Desires",
      29: "The New Class",
      33: "Hell: Fire",
      36: "Better Live on your Knees",
      40: "Chains and Freedoms",
      42: "Snuffing the Candles",
      43: "Uncle",
      46: "Hell – Crossing the River",
      50: "Mosaic: The Feast",
      51: "Those Who Live, And Are Free",
    },
    panels: [
      ["ration", "A costly cup", "From one department to another",
        "A shortage of bodies brings Prassel to the Butcher. Follow what he offers her with his tea, then the extraordinary recruit who goes the other way.", [
          ["short", 2, "a morning request", "", "butcher", "Too few dead", "Ollery’s tea", "cups", "sit:cup", "stand",
            "Prassel needs bodies to clear fields. The Butcher thinks highly of the work his staff did in the battle. Too many casualties have survived to meet her need.",
            "Look back to the grey woman leaving with her recruits. What counted as a success inside the tent has left another department short of workers."],
          ["blend", 2, "the tin cup", "", "butcher", "The blend", "Tea service", "cups", "hold:cup", "sit",
            "The boy brings a cup. Prassel recognises the Oloumanni-Alta tea that Banders found. Ollery can spare a packet from his supply.",
            "The Butcher offers something he has in abundance by his own reckoning. A single taste makes Prassel pause despite the urgency of her orders."],
          ["packet", 2, "the escort’s paperwork", "", "lift", "A prisoner", "Prassel’s tent", "tent", "hold:book", "stand",
            "Back at her tent she finds an escort with a prisoner. On his list of offences she encounters a charge of smuggling gods and has to ask what it means.",
            "The escort has delivered a living man to a woman looking for corpses. What department can use him is now for her to decide."],
          ["debt", 2, "the remembered favour", "", "butcher", "A debt of tea", "Prisoner handover", "camp", "point", "walk",
            "The memory of the excellent tea weighs on Prassel as she decides what to do with her prisoner. The narrator looks ahead to how expensive the cup will prove.",
            "The return on Ollery’s offer comes in the form of labour. What the new orderly can do will matter well beyond the two people who shared the tea."],
          ["card", 3, "the quartermaster’s card", "", "lift", "A new status", "Fosby’s shack", "desk", "reach:book", "hold",
            "Banders misses the Maric’s name. At the quartermaster’s she gives him a card he cannot understand that is supposed to establish his identity and right to be there.",
            "The cast list calls him Maric Jack. The card already does enough to get him into uniform even though Banders missed his answer."],
          ["buttons", 3, "the cuffs and collar", "", "lift", "Buttoned up", "Uniform stock", "trade", "point", "stand",
            "Behind the shack Banders demonstrates how to fasten the uniform. He points out that she wears her own cuffs loose.",
            "His first lesson in military rules comes with an exception standing right beside him. Compare his later difficulty making exceptions to God’s rule."],
        ]],
      ["tables", "Four tables", "In and out of Hell",
        "The new orderly crosses the tent as its walls come down. Follow the box he sets aside, the injuries Alv takes upon herself and the patient he finds when he comes back.", [
          ["box", 4, "the jostled burden", "", "lift", "Under the table", "First table", "box", "kneel", "stand",
            "As casualties pour in, an elbow catches the Maric’s box and spins him round. He puts it under the table that will hold the spy.",
            "A burden has become an obstruction. Remember the point where he leaves it because a voice will continue to reach him from there."],
          ["stitch", 4, "the surgeon’s question", "", "butcher", "Can you stitch?", "Surgeon’s table", "surgery", "bow", "stand",
            "The surgeon asks the newcomer whether he can stitch. He has had plenty of practice in Ilmar. Four tables now stand where the tent began with one.",
            "The first question about the recruit concerned his priesthood. The surgeon can use something much more familiar in his hands."],
          ["voice", 4, "the demand from below", "", "sound", "From the box", "Spy’s table", "box", "stand", "kneel",
            "A demand to know what is happening comes from the box beneath the spy. Above it the gloved woman insists she cannot hold on to his ghost.",
            "One voice asks to be brought up to date while the officers above struggle to preserve another person’s knowledge. They occupy the same small space."],
          ["transfer", 4, "the burned woman", "", "butcher", "A burn moves", "Alv’s table", "surgery", "spread", "stand",
            "Alv takes terrible damage to her own face in front of the Maric. The burned woman on the slab is left with scarcely a trace of the injury.",
            "Keep both bodies in view. The patient’s skin is almost smooth again by the time Alv has to support herself against the table."],
          ["flap", 4, "through the right flap", "", "lift", "The ointment", "Tent pole", "tent", "kneel", "sit",
            "Through the flap Alv joins other scorched people. She sits against a pole and asks for salve. The Maric applies it while the screaming continues next door.",
            "The healer has become someone the orderly can treat. A small task on this side of the canvas follows an extraordinary intervention on the other."],
          ["agreement", 4, "God’s answer to Yasnic", "", "sound", "He agreed?", "Spy’s bedside", "bed", "spread", "sit",
            "Back inside the Maric sees God beside the spy. The dreadful noise stops. God calls the priest Yasnic and insists he has the dying man’s agreement.",
            "The narrator gives God the claim of consent. There is no corresponding explanation from the patient of how he understood the terms."],
        ]],
      ["terms", "The cost of a cure", "Repair, recovery and the rule of peace",
        "Trace a single prohibition from the retreat through a military hearing to Lidlet’s experiments with its limits. She and Klimmel have taken the same chance on survival.", [
          ["control", null, "Ollery’s instruction about the spy", "", "jack", "Learn control", "Ollery’s order", "tent", "point", "stand",
            "Jack tells Ollery that he cannot control what happened to the spy. Ollery tells him to learn how. The orderly’s explanation starts with the temperament of a healing god.",
            "The spy’s agreement was already open to question. Now the surgeon wants to know whether the intervention could be repeated on command.",
            [[79, "healing"]]],
          ["repair", null, "the roadside repair during the retreat", "", "lift", "A broken leg", "Roadside repair", "bell", "kneel", "stand",
            "During the retreat Cosserby opens up a Sonori with a faulty leg. The other three stand about while he works. The vehicles are full of men and stores, with no space to carry a broken construct.",
            "One repair has stopped four machines on the road. Compare the bearers’ task in the receiving tent. A casualty that cannot be carried must be treated in place or left behind.",
            [[182, "Sonori"], [183, "Sonori"], [184, "Cosserby"]]],
          ["pledge", 15, "an alternative object of worship", "Yasnic", "jack", "Two promises", "Battlefield hollow", "ruin", "kneel", "lie",
            "Yasnic threatens to turn to another god unless God helps Klimmel and Lidlet. The wounded soldiers have to undertake to harm nobody.",
            "A promise that might seem cheap on the verge of death puts two soldiers at odds with the very task for which they enlisted."],
          ["silence", 15, "Lidlet warns the others", "Lidlet", "lidlet", "Keep quiet", "Retreat route", "wood", "point", "crouch",
            "Klimmel gets a jab in the ribs as the retreat is discussed. Jack still wants to know what happened. In the account of Lidlet’s warning she asks the others to conceal the divine intervention from Decanters.",
            "Surviving creates a second danger. Anyone who can explain the recovery may also be able to expose the survivors to their own authorities.",
            [[197, "retreat"]]],
          ["brawl", 18, "the charge concerning Klimmel", "Yasnic", "jack", "A wound returns", "Gallete camp", "camp", "reach", "lie",
            "Sherm checks his notes about a healing that can be lost through harm. Jack denies controlling the reversal. The reader’s account identifies the case as Klimmel’s fatal brawl. Jack confirms the death to God afterwards.",
            "Follow the explanation back to the hollow. Someone who accepted treatment on the battlefield could lose it in a fight within his own camp.",
            [[249, "healing"], [260, "God"]]],
          ["judge", 18, "Prassel’s argument", "Yasnic", "butcher", "Who killed him?", "Tribunal", "desk", "point", "sit",
            "Prassel argues that Klimmel united the roles of accused, judge and executioner. It is hard to make a murder charge against the absent healer on that account.",
            "The argument answers a question about responsibility. The army still has to deal with a cure that makes its own soldiers afraid to fight."],
          ["bearer", null, "a different service for Lidlet", "", "lidlet", "A place to serve", "Bearer detail", "tent", "walk", "stand",
            "Jack reports that Lidlet has talked her way into becoming a stretcher bearer. That way she need not fight. God chuckles and insists on going to see her.",
            "The prohibition has changed the distribution of labour. The opening scene showed bearers leaving the tent. This recruit has a very particular reason to join them.",
            [[260, "God"], [260, "Lidlet"]]],
          ["loophole", 22, "the determination to find a way out", "Lidlet", "lidlet", "A way around", "Camp leave", "cups", "hold:cup", "stand",
            "Near Magnelei Lidlet tells Jack she means to find a way around the restriction. Even an impulse to shove someone has warned her what it can cost.",
            "An earlier description compares Lidlet’s reasoning to a tool for prising things apart. The new bearer is learning to apply that skill to divine rules.",
            [[261, "Lidlet"]]],
          ["drown", 28, "the drowning example", "Lidlet", "lidlet", "An omission", "Stadium", "ruin", "spread", "stand",
            "Lidlet tests the rule against the case of somebody drowning. God distinguishes allowing a death from causing it. The example concerns the terms of the blessing.",
            "Keep the drowning in the conversation. It tests how far a duty to prevent harm might reach, without establishing a death at the stadium."],
        ]],
      ["limits", "Teaching the rule", "What can be passed on?",
        "Alv teaches the limits of an exchange of injuries. Lidlet has to argue over a cure when the priest is absent. Follow the attempt to make the rules usable by ordinary soldiers.", [
          ["class", 29, "a question of willingness", "Callow", "butcher", "The unwilling", "Alv’s classroom", "desk", "point", "sit:book",
            "Alv tells the class that trying to cure an injury in place could release a dozen fresh harms in the patient. In the account of Callow’s question, willingness and training constrain the choice of a recipient.",
            "Read the lesson beside Alv’s burned face. A method demonstrated at personal cost now has to survive transmission to other hands.",
            [[367, "healing"], [367, "Callow"]]],
          ["choice", 29, "the pupil’s objection", "Callow", "butcher", "Who must pay?", "Demonstration", "trade", "spread", "stand",
            "Callow raises the case of a healer who does not want to die. Alv insists that the choice itself comes at a cost and preserves the balance.",
            "The pupil can imagine a different recipient for the injury. The question exposes why Alv considers the choice of recipient part of the technique."],
          ["plea", 33, "the request for Foley", "Lidlet", "jack", "An army order", "Fireberg ward", "surgery", "kneel", "reach",
            "Lidlet takes Jack to a dying young man he cannot identify. Prassel waits with a copper. The account of his hesitation connects the request to treat Foley with the army’s ban on divine healing.",
            "Jack has already explained to God that the army will no longer let him use his one useful skill. The god’s angry answer at the time anticipates the next refusal.",
            [[417, "Foley"], [258, "healing"], [259, "healing"]]],
          ["defy", 33, "God’s answer to the prohibition", "", "jack", "A refusal refused", "Foley’s side", "bed", "spread", "kneel",
            "God tells Jack that Lidlet is praying to him. Jack forbids it. Soon Foley is sitting up, whole beneath the remains of his cut uniform, on the point of volunteering without knowing the rules.",
            "The initiative has moved from the priest to the god. Compare the earlier dispute over who had the right to accept the spy’s agreement.",
            [[419, "Foley"], [420, "Foley"]]],
          ["night", null, "the armies stop in darkness", "", "lift", "One night’s rest", "Packed camp", "camp", "sit", "lie",
            "The Loruthi need sleep too. A night action risks tactical disaster, so the Pals have a pause. The next day the camp packs up and the retreat resumes.",
            "Read the pause from the point of view of the hospital. The injured have to travel at the pace the army can sustain, and the army’s pace depends on the pursuers.",
            [[434, "retreat"], [439, "retreat"]]],
          ["bargain", 36, "negotiating without Jack", "Lidlet", "lidlet", "Rules for God", "Cosserby’s side", "surgery", "reach", "stand",
            "A shot tears open Cosserby’s shoulder. Later Lidlet urges the other bearer to help bring him back. She can pray under a loophole and still call herself an atheist the next day. The reader’s account describes her appeal to God.",
            "The intervening voice belongs to someone who once lay in the same danger. She need not become a priest to argue over the terms.",
            [[427, "shoulder"], [441, "Cosserby"], [443, "Loopholes"]]],
          ["game", null, "Callow explains his exercise", "", "butcher", "A dangerous game", "Pupils at work", "rank", "spread", "point",
            "Callow describes an exercise as keeping a ball in the air. Alv thinks of the student his circle habitually picks on and of his examples of what could happen to someone too slow.",
            "The example tells Alv to look at the weakest link in a game of passing things on. It also puts a face to the question of who must carry an injury.",
            [[462, "Callow"], [463, "Callow"]]],
          ["print", 40, "the Ninety-Seven Loopholes", "", "lidlet", "Put it in writing", "Printed terms", "desk", "hold:book", "sit",
            "Lidlet tells Jack that she has simply recorded what he told her. Foley and the others have to know the rules to stay alive. Jack turns to God for a reaction.",
            "Later a man checks his calculations against a copy of The Ninety-Seven Loopholes of God. Her written account has become a reference work for someone else’s trade.",
            [[484, "Loopholes"], [484, "Foley"], [549, "Loopholes"]]],
          ["letter", null, "Caeleen distinguishes the letter from the spirit", "", "jack", "Room to disobey", "Contract terms", "desk", "stand", "sit",
            "Caeleen locates her freedom in finding ways to satisfy a contract while defeating its purpose. The conversation turns from transferring the contract to the possibility of freeing her from both men.",
            "Lidlet has been testing the edges of a divine prohibition. Caeleen has to find the edge of a contract just to make a choice of her own. An offer of release is still only an offer.",
            [[488, "contract"], [490, "contract"]]],
        ]],
      ["feast", "A public promise", "From a box to a banquet",
        "A claim about the destruction of the gods gives way to a discovery in custody. Follow the escape from camp and the final change of hands at the palace.", [
          ["chain", null, "Callow at the observation tower", "", "butcher", "A chain of injuries", "Observation post", "tower", "stand", "lie",
            "Callow watches through a glass from a tower. His students have formed a chain. Below, bound conscripts of the Accessories are stabbed with precision. The wounds disappear even as the soldiers writhe.",
            "The rules taught to healers can also put a weapon in someone’s hands. Here the people providing the injuries are tied up. The passage does not trace each wound to its destination.",
            [[504, "Callow"], [504, "Accessories"]]],
          ["seized", null, "from the hospital tent to Thurrel", "", "jack", "The gods taken", "Jack’s box", "box", "reach", "stand",
            "Caeleen can see what a human cannot. She moves through the hospital tent gathering up the gods. When she comes in with Jack’s box, Thurrel lowers his goggles for another look.",
            "The box that once fitted beneath the spy’s table is now in someone else’s hands. What Caeleen brings to Thurrel can be distinguished from what Maserley later claims was done with it.",
            [[498, "Caeleen"], [507, "Caeleen"]]],
          ["fuel", 42, "the message in the guard tent", "", "jack", "Dead gods?", "Guard tent", "tent", "sit", "point",
            "Maserley suggests Jack wants to own a contract with the demon’s secret name on it. As chains rattle, he tells Jack that the gods have been turned into weapons to fire at the enemy.",
            "Maserley gives Jack two accounts of possession. His account of what Jack wants sits uneasily beside the earlier proposal to free Caeleen. His report about the gods also awaits a test.",
            [[512, "Jack"], [513, "chains"]]],
          ["proof", 43, "an unexpected recovery", "Yasnic", "jack", "The visitor", "Prison shed", "bars", "kneel", "stand",
            "Yasnic notices his own injuries have healed. In the prisoners’ shed God makes himself known and objects to having had to mend another patient.",
            "The state of the prisoner’s body contradicts the confident account from the guard tent. The complaint finally identifies who has been at work."],
          ["proxy", null, "Skilby and the danger of a substitute", "", "butcher", "An open wound", "Skilby’s report", "camp", "spread", "crouch",
            "Callow returns from Higher Orders with precise instructions. When he demands a report from Skilby, a baton wound opens in the man’s head. The danger in striking Callow in return is that he could find another proxy.",
            "The classroom exercise imagined a player who could not keep up. Now an injury appears in front of the man who explained the game. The passage leaves the preceding chain of transfers untraced.",
            [[552, "Callow"], [553, "Callow"], [556, "Callow"]]],
          ["flight", 46, "the Sonori march", "Cosserby", "lift", "The rear guard", "Camp road", "rank", "walk", "kneel",
            "The Loruthi dig in within sight of Magnelei. Cosserby marks sigils on metal and feels the strain of the divine condition. The account of the Sonori rearguard connects his returning injury with orders given to his creations.",
            "Revisit the argument over the drowning man. A command carried out at a distance raises a different question from standing by and doing nothing.",
            [[542, "river"], [558, "chains"]]],
          ["toast", 50, "Lidlet addresses the guests", "", "lidlet", "After the toast", "Wolf Palace", "cups", "hold:cup", "sit",
            "Guests hear that the Butcher poisoned them and that they have been saved. Lidlet warns that even an order or gesture leading to harm will withdraw the blessing and restore the poison.",
            "The coronation separates the Pal and Loruthi commands with a group of Bracites. Lidlet addresses guests who can cause harm without wielding a weapon. She opens her arms and offers a target.",
            [[581, "coronation"], [592, "poison"], [593, "Loopholes"], [593, "poison"]]],
          ["farewell", 51, "the view from above", "Yasnic", "lidlet", "On a shoulder", "High casement", "window", "stand", "walk",
            "After discussing plans for the survivors who took God’s bargain, Lidlet strides away in a Bracite robe over Pal uniform. From a palace window Yasnic sees God look back from her shoulder without waving.",
            "The burden at the first table was a box on a newcomer’s back. The person who wrote down the conditions now carries the speaker of the rule.",
            [[598, "Foley"], [606, "window"]]],
          ["free", 51, "Caeleen’s admission", "Yasnic", "jack", "No chains", "Window room", "window", "reach", "stand",
            "Yasnic turns from the window to Caeleen. She says that the whole world lies open to her and admits she has no idea what to do with her freedom.",
            "An earlier appeal asks for Caeleen to be free to stay where she wishes. It is one thing to want her released and quite another to decide what she should do afterwards.",
            [[579, "free"]]],
        ]],
    ],
  },
  "tyrant-philosophers-window": {
    sample: "window",
    basis: "The bell sounds before Angilly knows to listen. A taper, a reversed inscription and music beside the pools bring the fire and its losses back to her during a career in Outreach.",
    limit: "Count paragraphs from the bell. PT numbers locate ebook passages on the raid, postings and succession. A named reader’s account supplies context or the entire scene if no page appears. The ending looks ahead to Gil’s duel.",
    annotations: [[681, 688], [419, 176], [686, 588]],
    links: [
      ["grade", "flame", "A test", "Dissatisfied with Angilly’s marks, her aunt tests what happens when she faces fire."],
      ["petition", "file", "Reported", "The accusation against Lasaret brings the paperwork to the attention of its subject."],
      ["huntstory", "sage", "A vacancy", "The death of the previous Resident leaves a posting for Flockersly to fill."],
      ["banish", "future", "Succession", "The banishment removes the favoured son from the succession. Oparan calls for his other son."],
    ],
    contents: {
      2: "Merely Adequate",
      3: "The Stick",
      4: "Ashes and Sparks",
      5: "Foxes",
      6: "The Usmai Situation",
      7: "The Cleansing",
      8: "The Ways of the Duel",
      9: "The Broken Mirror",
      10: "Behind the Mask",
    },
    panels: [
      ["training", "Orphan to officer", "What Angilly learns to show",
        "The survivor in the infirmary becomes a pupil on the Archipelago. Follow her from an examination by a relative to an inquiry she initiates herself.", [
          ["school", null, "from the woman in the rain to the orphanage", "", "angilly", "A place at school", "Thorntree House", "street", "walk", "stand",
            "In the mud Angilly sees a woman wearing flame like robes. The woman gestures and the rain turns to sparks. After the infirmary comes a ship. Aunt Ostrephy helps secure a place at the exclusive Thorntree House.",
            "Follow what Angilly can see from the ground. The woman steps through the mud leaving blackened prints. The next chapter skips from the infirmary to the children and wounded going aboard.",
            [[16, "fire"], [16, "Jarokir"], [17, "Jarokir"], [19, "Angilly"]]],
          ["fence", 2, "the assessment at fifteen", "Angilly", "angilly", "One distinction", "Star piste", "piste", "hold:sword", "stand:sword",
            "At fifteen Angilly excels on the fencing piste. Skill with a blade carries little weight in deciding which officers will rise. She has yet to decide whether she wants to rise at all.",
            "Hold on to the mismatch between the marks on paper and the ability to handle a blade. Her future employers will take an interest in both.",
            [[18, "Angilly"]]],
          ["grade", 2, "reading the report to her aunt", "", "adults", "Adequate", "Common-room table", "desk", "hold:book", "sit",
            "Ostrephy takes the short end of the long study table. Angilly has to sit where she looks subordinate or too far away to hear. Her aunt refuses to let the family name be associated with mere adequacy.",
            "The child who struggled to find room for her elbows in the refectory now faces one adult across a table long enough to keep them apart.",
            [[20, "Angilly"], [22, "Angilly"]]],
          ["flame", 2, "the taper held close", "", "warnings", "A small flame", "Light at the table", "taper", "hold:candle", "stand",
            "Ostrephy raises a black taper in front of her niece. At a word the tableth in its base glitters and the wick ignites. Angilly feels a scream that never escapes her chest.",
            "The woman in the rain could set stone cracking with a gesture. Here the device in the base of a candle puts a similar terror within reach of a relative.",
            [[25, "Angilly"], [25, "Taper"]]],
          ["offer", 2, "the promise of papers", "", "adults", "A family offer", "Outreach papers", "desk", "point", "stand",
            "Her aunt has offered to influence the choice of posting. Now Ostrephy announces two sets of papers. She will decide which to send to Assignments with her recommendation.",
            "The narrator recognises nepotism in this offer. Angilly must satisfy her aunt before the office that assigns posts will even see the preferred application.",
            [[22, "papers"], [26, "papers"]]],
          ["petition", 3, "the accusation before Meller", "", "angilly", "A charge", "Farasland inquiry", "desk", "hold:book", "sit",
            "Before Meller, Angilly accuses her senior officer Lasaret. She describes following him to the Temple. Meller asks him to stay inside the compound while the matter is pending.",
            "Angilly has investigated her superior. The immediate effect is to limit his movements. Watch what happens to her authority once the two of them leave Meller.",
            [[28, "Lasaret"], [31, "Lasaret"], [33, "Lasaret"]]],
        ]],
      ["partners", "Back to Jarokir", "Learning the exceptions",
        "Lasaret has a use for people a new officer would report. Back in Jarokir, Angilly discovers the uses a resourceful officer can make of a contract.", [
          ["file", 3, "the report in Lasaret’s office", "", "adults", "A file burns", "Lasaret’s office", "burn", "reach", "stand",
            "Meller leaves Angilly under the authority of the man she accused. In his office Lasaret asks her to identify her eighty-page report. He feeds pages into the fire and challenges her on what the Faraslendi Seat offers in return for Pal promises.",
            "The destruction of her case leaves her facing the man she accused. The problem is now what he wants to do with the investigator.",
            [[34, "Lasaret"], [36, "papers"], [37, "papers"]]],
          ["transfer", 3, "the toast and the knife", "Lasaret", "angilly", "A sideways move", "Office toast", "cups", "hold:cup", "stand",
            "Lasaret takes her into his own team, toasts her career and asks her to move her hand away from her knife. The transfer brings no rise in rank.",
            "The accusation produced a new role under the officer it targeted. Keep the sideways move separate from the promotions still to come."],
          ["port", 4, "her return to the garrison territory", "", "angilly", "Personal business", "Jarokir again", "ship", "walk", "none",
            "Angilly has no wish to return to Jarokir. As a Companion-Invigilator she goes where she is ordered. She works with Lasaret and the new recruit Tomelly, whom Lasaret quizzes about the brief on the ship.",
            "Read the apparent calm beside the test with the taper. She has learned the language for keeping a reaction out of an official account.",
            [[41, "Jarokir"], [42, "Lasaret"], [44, "Lasaret"]]],
          ["contract", 4, "Benallers explains his work", "Benallers", "adults", "Eleven pages", "Officers’ mess", "cups", "hold:book", "sit",
            "Benallers offers Angilly a folded, tape-bound document. She sees him fill in names and details on a standard contract and seal it with a demon. The reader’s account puts the small print at eleven pages.",
            "The officer has a different way of putting an official document to work. The length of the contract gives Angilly something reassuringly familiar.",
            [[48, "Jarokir"], [55, "Benallers"]]],
          ["relics", 4, "Woret’s account of the trade", "Angilly", "warnings", "A hidden trade", "Garrison stores", "trade", "point", "stand",
            "Jarokir had a thousand temples before the conquest. Angilly passes on Woret’s list. In the account of the stores he describes the struggle over sacred objects removed from those temples.",
            "Recall the hollow torso turned into a bell. Reuse of sacred property can be harder to recognise when it takes place behind the doors of a storeroom.",
            [[44, "Jarokir"], [52, "Benallers"]]],
          ["signs", 4, "the reversed signs", "Angilly", "angilly", "Backwards", "Subcellars", "burn", "kneel", "stand",
            "The sigils in the air are the right way round. Angilly has seen them in reverse on the ground. When the flames reach her face she freezes in mid-stroke, suddenly twelve again.",
            "The test at the school may have satisfied Ostrephy. It cannot predict how Angilly will respond in the middle of a struggle with Woret.",
            [[58, "fire"], [59, "Benallers"]]],
        ]],
      ["fox", "The fox hunt", "A man seen and a man missing",
        "In Bracinta the office hunts for a general. Watch how quickly the person Angilly cannot find changes from a quarry to a colleague.", [
          ["advice", 5, "the price of promotion", "", "adults", "A new rank", "Magnelei office", "desk", "hold:book", "stand",
            "The joke about the trouble a promotion brings makes the others snicker. Ben catches Angilly’s eye and she feels responsible. Later she hears how much she has accomplished to reach the rank of Fellow by twenty-nine.",
            "The novice from Farasland is now accountable for decisions involving other people. The joke comes from a colleague she already knows well.",
            [[63, "promotion"], [71, "promotion"]]],
          ["searchers", 5, "the prepared papers for a search", "", "adults", "A search crew", "Papers for demons", "desk", "hold:book", "stand",
            "There are papers ready for a whole search party. On the previous assignment the team released a group of lesser demons across a wide area. The speaker doubts those papers will be useful now.",
            "The forms recall Benallers filling in a contract in Jarokir. They show the method is available, even though an officer may have to do the searching in person.",
            [[65, "papers"]]],
          ["weather", 5, "the vizier’s intervention", "Angilly", "warnings", "A forecast", "Wolf Palace", "throne", "bow", "stand",
            "The Pal advisers meet Vesalreder in a cushioned antechamber of the Wolf Palace. He raises the spectre of a general who might be dead. The reader’s account also records a warning disguised as a weather forecast.",
            "The storm her aunt once used to describe the approach of the army now has a local counterpart. Here a forecast can carry a political threat.",
            [[67, "vizier"], [68, "Halseder"]]],
          ["hunt", 5, "the doubtful existence of the fox", "", "angilly", "The fox’s tail", "Search in town", "street", "point", "walk",
            "Vesalreder doubts Halseder is anywhere near the trouble. His colours can rally dissenters in his absence. Even the local image of a tail without a fox draws objections from Benallers.",
            "Treat the hunt as the name for a search. The sight of the tail might mean someone wants the searchers to look in precisely the wrong direction.",
            [[68, "Halseder"], [69, "Halseder"], [69, "fox"]]],
          ["general", 5, "the evening before the hunt", "", "angilly", "An early meeting", "Halseder found", "gate", "bow", "stand",
            "Angilly greets the old man as General Halseder. His scowl confirms her identification. The public hunt for him starts late the following morning.",
            "The public search can still be described as an attempt to draw the general out. Angilly already knows the answer to the question about the missing fox.",
            [[71, "Halseder"], [72, "Halseder"]]],
          ["vizier", 5, "the cost of peace", "", "adults", "One fewer vizier", "The vizier taken", "gate", "stand", "run",
            "Halseder keeps to his part of a deal. His men bundle Vesalreder into a sack. The trouble subsides at the cost of one vizier, despite the Pals’ earlier dealings with his faction.",
            "The account confirms an agreement but leaves the conversation that set its terms out of view. The next disappearance is much harder for Angilly to explain.",
            [[73, "Halseder"], [74, "fox"]]],
          ["absent", 5, "the missing-person report", "", "angilly", "Blank looks", "Bracinta Residency", "desk", "spread", "sit",
            "Angilly thinks of betrayal and then of a local enemy of demonists. She runs to the Residency to ask for search parties. The staff seem unwilling even to acknowledge the half-Allor demonist on her team.",
            "The officer in charge must now demonstrate that a member of her team existed. The report leaves his fate unresolved.",
            [[74, "Halseder"], [75, "fox"]]],
          ["allor", 5, "what interrupts the search", "", "warnings", "War elsewhere", "News from Allor", "desk", "hold:book", "point",
            "Angilly considers making common cause with Halseder. Within an hour she receives news from across the sea. The Palleseen army has marched into Allor.",
            "Read the timing against the reluctance to acknowledge a half-Allor member of staff. The juxtaposition invites suspicion while leaving Benallers’ fate open.",
            [[75, "Halseder"], [75, "fox"]]],
          ["memory", 6, "the absence that endures", "Angilly", "angilly", "Three years on", "Archipelago return", "window", "stand", "none",
            "When the account returns to Angilly three years later she still feels the loss Benallers left behind. Her childhood certainty about what should come first has faded.",
            "The interval between chapters leaves the inquiries without a solution. Her continued sense of loss is firmer evidence than any theory about his fate."],
        ]],
      ["posting", "A new posting", "The person before the title",
        "Flockersly examines a record of overseas service. The destination he chooses for Angilly brings her to another public ceremony with an intimately familiar sound.", [
          ["record", 6, "Flockersly’s list", "", "adults", "Choices abroad", "Outreach office", "desk", "hold:book", "stand",
            "Flockersly recites Bracinta, Cazarkand, Lemas and the Holy Regalate of Stouk. He saves Jarokir for last. Listening to his emphasis, Angilly thinks her return to the scene of the fire was a test.",
            "This is the order of a review of her decisions. She was in Jarokir before Bracinta. The list cannot be read straight through as a sailing itinerary.",
            [[81, "Cazarkand"], [81, "Stouk"], [81, "Flockersly"]]],
          ["huntstory", 6, "the missing Resident", "Flockersly", "warnings", "An accident?", "Vacancy in Usmai", "window", "point", "stand",
            "Angilly asks how literally she should take a report that the Resident in Usmai died in a hunting accident. Flockersly thinks the simple explanation more likely.",
            "The fox hunt in Bracinta gave her reason to ask what a hunt means. Even her superior’s answer about this death leaves room for doubt."],
          ["sage", 6, "a question at the door", "Flockersly", "angilly", "Sage at last", "Office doorway", "gate", "walk", "point",
            "Flockersly sends her by way of Peor. She is to leave tomorrow and find her brief in her temporary quarters. His question at the door concerns her ability to fight.",
            "The skill the orphanage recognised so readily has become a diplomatic qualification. The question and the promotion arrive in the same breath.",
            [[81, "Peor"]]],
          ["badge", 6, "an appointment sinks in", "", "angilly", "In her hands", "Temporary quarters", "desk", "sit:book", "none",
            "Back in her temporary quarters, Angilly has the papers for her promotion and the Sage’s badge in her hands. Only now does the rest of what she has heard register.",
            "As a child Angilly waited to learn which set of papers her aunt would send away. Here she holds the evidence of the decision herself.",
            [[82, "papers"]]],
          ["brass", 7, "the mechanical hand around the cup", "", "adults", "A local precaution", "Palinet’s tea", "cups", "hold:cup", "sit",
            "At the Residence in Peor, a jointed hand of brass and wood clicks around a teacup. The tea has a bitter addition that Palinet recommends against swamp fevers.",
            "Palinet offers the newcomer local advice even as the taste of the tea invites a comparison with Flockersly’s. Angilly has reached the next Resident on her route.",
            [[83, "Peor"], [83, "Flockersly"]]],
          ["briefing", 7, "Palinet compares the neighbours", "", "adults", "The better prize", "Peor Residence", "street", "stand", "point",
            "One Resident looks the other over. Palinet has been setting out what she can do in Peor, but she tells her young colleague that the prize posting is Usmai.",
            "Peor serves both as a staging point for the newcomer and as the post of a fellow Resident. The route will carry news back from here.",
            [[84, "Angilly"]]],
          ["cave", 7, "trying to identify the god", "", "warnings", "A frog, perhaps", "Carved cave mouth", "ruin", "point", "stand",
            "Asked about Usmai, the observer ventures a guess about a frog. Fine carving at the mouth of a cave is hard to make out from where she stands.",
            "At first even the identity of the god is uncertain. When Loret arrives in Days of Shattered Faith, Gil will be the one explaining the rite to a newcomer.",
            [[86, "Peor"]]],
          ["song", 7, "the sound at the pools", "Angilly", "warnings", "A funeral song", "Alkhalend pools", "pool", "kneel", "stand",
            "At the ceremony in Alkhalend Angilly hears music she recognises as a funeral song. For the first time she understands she has given up hope of finding Benallers alive.",
            "The song tells us what she can hope for. It settles nothing about what actually happened to the missing officer in Bracinta."],
          ["rival", 7, "the Loruthi introduces himself", "Angilly", "adults", "Her counterpart", "Pool steps", "pool", "bow", "stand",
            "Tarcomir explains that Kaleithi is leaving Oparan for the Alborandi. He introduces himself as the Loruthi counterpart of the new Resident and jokes about offering his services.",
            "She has to learn what the rite means from a man who represents a competing power. Their later meetings give the joke a painful edge."],
        ]],
      ["heir", "Who will inherit?", "The second son and the rival",
        "Angilly’s fencing gives her access to the younger prince. Follow an unexpected friendship through a war, a change of succession and a duel seen again in the next book.", [
          ["custom", 8, "the two kinds of duel", "Angilly", "angilly", "Separate blades", "Duelling hall", "piste", "hold:sword", "stand:sword",
            "Excluded from duelling with the men, Angilly considers what she would have to tell Flockersly about the qualifications her replacement should possess. A fast sword alone will not do.",
            "The skill that helped earn her posting has a local limit. A different prince will prove more willing to cross it.",
            [[93, "Flockersly"]]],
          ["headstart", 8, "the prince and the Loruthi delegate", "", "angilly", "Six years ahead", "Gorbudan’s bout", "piste", "hold:sword", "stand:sword",
            "Gorbudan is already engaged in clavamachy with Tarcomir. The Loruthi delegate has had six years in his post. Angilly has had barely a month.",
            "As the heir leaves laughing with Tarcomir, Angilly considers taking up hunting and games of strategy. Either might get her past the barrier she has encountered on the piste.",
            [[93, "Gorbudan"], [94, "hunting"]]],
          ["candour", 8, "a question about the ceremony", "Dekamran", "adults", "Plain speaking", "Constellar Gardens", "wood", "reach", "stand",
            "In the gardens her new acquaintance wants someone blunt enough to tell him what really happened during the rite he missed. He is Dekamran, Oparan’s second son.",
            "The newcomer at the pools can speak freely because court manners have so little hold over her."],
          ["grief", 9, "Oparan’s cry", "Angilly", "warnings", "The king’s grief", "Pool of masks", "pool", "kneel", "bow",
            "Dekamran once wept in private with Angilly over his missing mother. Now Oparan raises his face to the sky and cries out. The sound recalls Angilly’s grief for her parents and for Benallers.",
            "A sound joins a foreign ruler to the child in the refectory. Read it alongside the earlier music that changed how Angilly thought about her missing colleague.",
            [[104, "Dekamran"], [105, "Oparan"]]],
          ["war", 9, "the courier from Peor", "Angilly", "warnings", "War declared", "Courier landing", "ship", "hold:book", "reach",
            "Angilly and Tarcomir have shared a drink overlooking the falls. Four days later the news from Peor makes their nations enemies at war.",
            "Storry’s illness threatens to leave the Resident without support. The border raiders have so far evaded pursuit, but their identity is hardly a secret.",
            [[110, "war"], [111, "war"]]],
          ["raiders", null, "the open secret on the Peost border", "", "warnings", "An open secret", "Mantekor raids", "gate", "walk", "hold:sword",
            "When Gorbudan is away from court he rides out from Mantekor and takes raiders across the Peost border. Angilly reads a report on the difficulty of catching them. Their leader’s identity is an open secret.",
            "The report concerns a force that can vanish over a border. The king’s later accusation will bring the leadership of that force into open court.",
            [[111, "Gorbudan"], [111, "Peor"]]],
          ["ambassador", null, "a proposed posting for the second son", "", "angilly", "A voice for Usmai", "Proposal in Pel", "desk", "hold:book", "stand",
            "Dekamran reads the paper in Pel. If he were to become Usmiat ambassador to the Archipelago, he asks, would his father have a say in it?",
            "Angilly crossed the sea on orders. The prince can ask whose consent is required before he would travel in the other direction.",
            [[112, "Dekamran"], [113, "Dekamran"]]],
          ["banish", 10, "the Alkhand’s public charge", "Angilly", "adults", "A son banished", "Alkhand’s court", "throne", "point", "walk",
            "Fetched before his father, Gorbudan hears the charge that he went into Peor and attacked the Pals at their enemy’s bidding. The account of his banishment follows the accusation.",
            "Compare the report Angilly read in private with the charge spoken in a silent court. The contested border has come between a king and his heir.",
            [[124, "Gorbudan"], [124, "Peor"]]],
          ["future", 10, "the new heir and the year ahead", "Dekamran", "angilly", "No triumph", "Mirror succession", "throne", "reach", "kneel",
            "The account of the succession names Dekamran heir. Angilly can now write a more hopeful report than she has for years. Her overtures to Tarcomir, though, meet none of their old warmth.",
            "The next report home and the one Tarcomir must write will be very different. The change is personal as well. The two foreign representatives have lost the ease they used to find together.",
            [[127, "Kaleithi"], [127, "Tarcomir"]]],
        ]],
    ],
  },
};

function write(dir, view) {
  expand(view);
  bibliography(view);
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
