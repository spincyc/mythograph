// node tools/generators/terra-ignota.js [path/to/terra-ignota]
// The three companion views are written alongside the four cutaways.
const path = require("node:path");
const fs = require("node:fs");
const K = require("../kit/shapes");
const F = require("../kit/figures");
const { tree } = require("../kit/tree");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const plates = require("../../data/plates/series.json");

const group = "terra-ignota";
const names = ["Too Like the Lightning", "Seven Surrenders", "The Will to Battle", "Perhaps the Stars"];
const ids = ["too-like-the-lightning", "seven-surrenders", "the-will-to-battle", "perhaps-the-stars"];
const volumes = ids.map(id => plates[id]);
const byVolume = volumes.map((p, i) => p.sources.slice(0, [3, 3, 1, 2][i]).map(s => s[1]));
// The service stairs and planted trench also appear in this chapter 2 excerpt.
byVolume[0].push("https://www.worldswithoutend.com/novel.asp?id=18590");
const sources = byVolume.flat();
const titles = i => [names[i]];
const cite = (i, refs, locator, note) => ({
  locator, note, refs: refs.map(n => sources.indexOf(byVolume[i][n])),
});
const reading = (i, ...args) => ({ ...cite(i, ...args), books: titles(i) });
const books = routes => names.map((title, i) => ({
  title, sources: byVolume[i], limits: volumes[i].limit, routes: routes[i] || [],
}));
const common = { title: "Terra Ignota", author: "Ada Palmer", category: "Fantasy", companion: group,
  preview: [0, 0, 1400, 960], sources };
const red = "#ad4435", blue = "#305d79", teal = "#357469", gold = "#d9a44e";
const label = (x, y, size = 20, kind = "chamber") => ({ at: [x, y], kind, size });
const point = (x, y, dy, major = false) => ({ at: [x, y], offset: [0, dy], major });

function rooms() {
  const top = 158, bridge = 332, table = 560, floor = 862;
  const slab = (x, y, w, h, tint, kind = "masonry", hatch) => K.shape(K.box(x, y, w, h), kind, tint, hatch);
  const wall = "#978972", sunlit = "#eadfbe", shade = "#b4c6c5", deep = "#475260";
  const person = (x, y, tint, pose, flip, scale = 6) => F.person(x, y, { tint, pose, flip, scale });
  const arch = (x, y, w, h, tint) => K.shape(K.opening(x, y, w, h, "vault"), "interior", tint);
  const { shape, ring, line, arrow, times, arc } = K;
  const slabLine = (x, y, w) => slab(x, y, w, 13, wall, "foundation", "diagonal");

  // Chile. The cry travels against Canner's journey. Only the two doors and
  // the vertical relation between table and search are fixed by the account.
  const gate = 540, hall = 837, bin = 1102, stair = 1146, end = 1334;
  const house = [
    slab(gate - 10, top - 10, end - gate + 20, table - top + 20, wall),
    slab(gate, top, hall - gate, bridge - top, shade, "cutaway"),
    slab(hall + 8, top, end - hall - 8, bridge - top, sunlit, "cutaway"),
    slab(gate, bridge + 10, end - gate, table - bridge - 10, "#e6cfa6", "cutaway"),
    slab(stair - 26, bridge - 3, end - stair + 26, 18, "#e6cfa6", "interior"),
    arch(gate - 12, bridge - 121, 42, 121, deep),
    arch(hall - 12, bridge - 110, 36, 110, deep),
    arch(gate - 12, table - 138, 52, 138, deep),
    // One globe stands for the guest projection. Its arcs name networks
    // by colour alone. They carry no geographic information.
    shape(ring(703, 268, 53, 53, 36), "glass", "#97c3c6"),
    [gold, blue, red].map((t, i) =>
      K.place(K.stroke(ring(0, 0, 54, 19, 36), "metal", t), 703, 268, { turn: 54 * i - 48 })),
    person(621, bridge, teal, "point"), person(782, bridge, blue, "stand", true),
    slab(bin - 69, bridge - 50, 54, 50, deep, "metal"),
    shape([[1032,262],[1066,267],[1063,298],[1029,294]], "interior", "#fff9d4"),
    line([[1047,266],[1046,294]], 0.8),
    person(996, bridge, blue, "reach"), person(1184, bridge, red, "hold", true),
    // Expose a return flight of stairs beside the upward sound.
    K.stairs(stair, table, end - stair, table - bridge, 19, { tint: "#a9b1ad" }),
    line([[stair,table - 49],[end - 8,bridge - 50]], 2.3, "rail"),
    shape(arrow([[1115,511],[1115,354]], { tail: 7, neck: 11, head: 34, length: 26 }), "metal", red),
    [22, 36, 50].map(r => line(arc(1154, 244, r, r, 110, 200, 14), 2.4, "cable")),
    person(687, table, teal, "stand"), person(784, table, blue, "reach"),
    F.table(888, table, { w: 23, scale: 6, tint: "#92633e" }),
    person(973, table, teal, "reach", true, 4.8),
    shape([[867,504],[867,483],[873,477],[873,468],[882,468],[882,477],[888,483],[888,504]], "glass", "#b5e3da"),
    slab(872,465,11,5,red,"metal"),
    slabLine(48, table, 1296),
  ];
  const trench = [
    K.sun(143, 192, 41), K.cloud(314, 199, 110, 15), K.cloud(390, 151, 54, 8),
    K.ground([[48, bridge],[127,bridge],[307,table]], table + 1, { tint: wall }),
    K.stairs(116, table, 220, table - bridge, 19, { flip: true, tint: "#b1a18c" }),
    slab(48, bridge, gate - 48, 13, deep, "metal"),
    line([[145,bridge],[145,bridge - 38],[523,bridge - 38],[523,bridge]], 1.7, "rail"),
    times(16, i => line([[162 + 23*i,bridge - 38],[162 + 23*i,bridge]], 0.9, "rail")),
    person(383, bridge, blue, "walk"),
    times(26, i => {
      const x = 322 + i * 8, y = table - 12 - (17 * i % 32);
      return [line([[x + 4,table - 8],[x,table],[x - 6,y]], 1),
        shape(ring(x - 6, y, 2.7, 3.7, 6), "metal", [teal,red,gold][i%3])];
    }),
    F.bird(346, 496, { scale: 1.6 }), F.bird(463, 510, { flip: true, scale: 1.3 }),
  ];

  // Three independent rooms. The posters and the screen repeat a body
  // within its own scene. In the last room two people share an outline.
  const alcove = (x, w, tint) => [
    arch(x, 665, w, floor - 665, wall), arch(x + 9, 674, w - 18, floor - 674, tint),
    slabLine(x - 5, floor, w + 10),
  ];
  const box = [
    alcove(49, 391, "#dfcfb5"),
    [blue, red, teal].map((c, i) => [
      slab(146 + i * 61, 691, 54, 71, "#fff0d9", "interior"),
      person(173 + i * 61, 758, c, ["reach","stand","point"][i], false, 3.6),
    ]),
    slab(78, floor - 47, 125, 47, blue, "metal"), slab(81, floor - 53, 119, 8, teal, "metal"),
    slab(264, floor - 9, 145, 9, red, "interior", "cross"),
    shape(ring(341, floor - 21, 46, 13, 18), "interior", gold),
  ];
  const jail = [
    alcove(473, 451, "#c7c7ba"), slab(650, 688, 90, 75, deep, "metal"),
    slab(657, 695, 76, 61, "#a8bdca", "glass"), person(690, 755, red, "hold", false, 3.4),
    [577, 763].map((x, i) => [
      F.chair(x, floor, { scale: 6, flip: !!i }),
      person(x, floor, [blue, red][i], "sit", !!i),
    ]),
    times(5, i => slab(836 + 14 * i, floor - 103, 5, 103, deep, "metal")),
    slab(830, floor - 108, 73, 8, deep, "metal"),
  ];
  const coat = [
    alcove(958, 390, "#adb9c4"),
    K.moon(1083, 727, 18),
    shape(ring(1222, 738, 58, 37, 28), "glass", "#dce8d2"),
    K.sun(1222, 735, 18),
    person(1129, floor, red, "reach"), person(1154, floor, teal, "reach", true),
    shape([[1117,785],[1149,791],[1141,835],[1107,841]], "roof", blue),
    line([[1164,794],[1140,807],[1114,799]], 3.6),
  ];
  const settlements = {
    "Service stairs": point(106, bridge - 7, -31),
    "Flower trench": point(408, table - 69, -28),
    "Thisbe’s door": point(gate + 16, table - 24, -132),
    "Thisbe’s table": point(894, table - 12, -148, true),
    "Front entrance": point(506, bridge - 9, -131),
    "Mukta hall": point(699, bridge - 6, -132),
    "Delivery bin": point(bin - 20, bridge - 13, -124, true),
    "Lifedoll box": point(141, floor - 16, -51, true),
    "Cushion": point(342, floor - 13, -51),
    "Holding jail": point(658, floor - 13, -52, true),
    "Gates": point(865, floor - 12, -123),
    "Romanova": point(1208, floor - 13, -52, true),
  };
  const places = {
    settlements,
    titles: {
      "I · Cielo de Pájaros": label(258, 81, 23, "polity"),
      "Canner hears the call upstairs": label(1119, 80, 22),
      "Martin scans the list": label(968, 232, 17),
      "Mycroft Canner": label(1211, 213, 17),
      "One cry": label(1049, 423, 21),
      "Carlyle sees the drawing change": label(778, 602, 23),
      "II · Sniper": label(244, 648, 21, "polity"),
      "III · Saneer": label(700, 648, 21, "polity"),
      "IV · Ninth Anonymous": label(1154, 648, 21, "polity"),
      "Sniper feels the notch in the box": label(244, 910),
      "Ancelet sits opposite": label(700, 910),
      "Su-Hyeon is close enough to touch": label(1154, 910),
    },
    details: {
      "The Seven-Ten list": { at: [1048,277], minZoom: 2, offset: [0,-23] },
      "Bridger": { at: [973,477], minZoom: 2, offset: [0,-14] },
      "The recorded oath": { at: [690,727], minZoom: 2, offset: [0,-39] },
      "Daylight in Chile": { at: [1222,737], minZoom: 2, offset: [0,-42] },
    },
  };
  const passages = [
    ["Service stairs", "Flower trench", [[131,325],[330,535]]],
    ["Flower trench", "Thisbe’s door", [[479,536]]],
    ["Thisbe’s door", "Thisbe’s table", [[658,548]]],
    ["Front entrance", "Mukta hall", [[586,326]]],
    ["Mukta hall", "Delivery bin", [[842,326]]],
    ["Delivery bin", "Thisbe’s table", [[1300,318],[1130,548]]],
    ["Lifedoll box", "Cushion", [[235,823]]],
    ["Holding jail", "Gates", [[773,843]]],
  ].map(([from,to,via]) => ({ from, to, via, mode: "land", directed: true }));
  const target = (id, label) => [{ label, hash: "#terra-ignota-witnesses?item=" + id }];
  const route = (name, prefix, refs, note, stops) => ({
    name, major: true, refs, note, stops: stops.map(s => s[1]),
    visits: stops.map(([id, place, label, locator, note, links]) =>
      ({ id: prefix + "/" + id, place, label, locator, note, refs, links })),
  });
  return {
    ...common, id: group, name: "Within earshot",
    note: "Above, two approaches to a house on the Chilean coast. Follow the cry up the stairs and Canner down them. The lower scenes belong to three other books. Each stands alone. Dress, room shapes, colours and positions are imagined. The sun and moon in the last arch compare light in the lenses with darkness in Romanova. Only the image crosses that distance.",
    geography: { chart: "elevation", cartouche: [700, 80], horizon: 958, allEstimated: true,
      scale: { label: "Four scenes drawn in section" } },
    scene: K.group(trench, house, box, jail, coat), places, passages,
    books: books([
      [
        route("Carlyle Foster", "carlyle", [0,3], "Chapter 2 · A private approach beneath the front bridge.", [
          ["stairs", "Service stairs", "The private approach", "Chapter 2 · 23 March 2454", "Carlyle Foster lands by the maintenance steps. We have the morning of the visit, but no order for the two arrivals."],
          ["trench", "Flower trench", "Beneath the bridge", "Chapter 2 · descent through the trench", "Birds feed among wildflowers and seed grasses on the way to Thisbe’s door."],
          ["door", "Thisbe’s door", "A confidence", "Chapter 2 · at the lower door", "The lower approach leads Carlyle into the part of the house where Thisbe has raised Bridger in secret."],
          ["vial", "Thisbe’s table", "From paper to glass", "Chapter 2 · the fallen soldier and the drawing", "Canner says Carlyle sees a drawing turn to medicine in a glass vial at Bridger’s touch. Canner himself has yet to come downstairs.", target("vial", "Whose eyes saw the change?")],
        ]),
        route("Martin Guildbreaker", "martin", [1], "Chapter 3 · The investigator called Martin is also named Mycroft.", [
          ["warrant", "Front entrance", "The warrant", "Chapter 3 · intercom", "Guildbreaker invokes Romanova’s authority over the infrastructure of the Humanist home."],
          ["mukta", "Mukta hall", "A projection for guests", "Chapter 3 · Ockham’s demonstration", "Ockham points out three systems of traffic. Gold marks his own, blue the Utopians and red the emergency network."],
          ["scan", "Delivery bin", "Another piece of paper", "Chapter 3 · Seven-Ten list", "Martin scans the list found in the bin and studies its folds. He is still here when Canner calls from over the Pacific."],
        ]),
        route("Mycroft Canner", "canner", [1,0], "Chapters 3 and 2 · The voice telling both stories hears the call from upstairs.", [
          ["cry", "Delivery bin", "One call, two paths", "Chapter 3 · reconstruction of the paper", "While Martin studies the creases, Canner hears a cry through his earpiece and up the stairs. Read alongside chapter 2, the cry puts Canner beside the wrong piece of paper to see the change.", target("cry", "Compare the two Mycrofts")],
          ["late", "Thisbe’s table", "Too late for the change", "Chapter 2 · Canner comes down", "Canner reaches the room after the call for help. Even the people who called cannot give him Carlyle’s exact words."],
        ]),
      ],
      [route("Sniper", "sniper", [0], "Chapter 2 · The captors carry Sniper a short way. The address remains unknown.", [
        ["box", "Lifedoll box", "A test by touch", "Chapter 2 · waking in the box", "Sniper recognizes the packaging, then feels a deliberate notch in an upper left molar. The interruption at six gives no time for waking.", target("tooth", "What does the notch prove?")],
        ["cushion", "Cushion", "Sight returns", "Chapter 2 · the lid opens", "After the short carry to carpet and cushion, Sniper sees posters of Sniper across seven Hives and five sports."],
      ])],
      [route("Vivien Ancelet", "ancelet", [0], "Chapter II · Once the screen goes dark the president can speak to Saneer in person.", [
        ["chair", "Holding jail", "The voice opposite", "Chapter II · turnout at Almoloya de Juáres", "Saneer has just watched a recording delayed by nineteen hours. The president sitting opposite reports that turnout took four hours and seventeen minutes.", target("reply", "Hear the second voice")],
        ["gates", "Gates", "The public way", "Chapter II · after the boots", "Canner and Saneer can hear the crowd. The narrative follows Ancelet through the gates to a car that takes to the air. A rooftop departure remains an alternative."],
      ])],
      [route("Ninth Anonymous", "ninth", [1], "Chapter 2 · Ninth Anonymous stays in Romanova through the view of Chile and both offers of a flat.", [
        ["coat", "Romanova", "A coat and an embrace", "Chapter 2 · 7 September, the jacket", "The lenses show daylight in Chile. Vivien and Bryar offer the same flat from different cities. Su-Hyeon can put a coat around 9A here in the dark.", target("coat", "Who can reach 9A?")],
      ])],
    ]),
  };
}

// Civil date differences only. No clock conversion or time of day is implied.
function calendar() {
  const day = (m, d) => (Date.UTC(2454, m-1, d) - Date.UTC(2454, 0, 1)) / 86400000 + 1;
  const windows = [
    ["spring", "House, box and jail", "March and April", 3,22,4,9, 4.4],
    ["may", "Sniper", "May", 5,22,5,24, 1.6],
    ["july", "Canner", "July", 7,5,7,9, 2.1],
    ["september", "Ninth Anonymous", "September", 9,6,9,23, 4.4],
  ];
  const segments = windows.map(([id,,,a,b,c,d,weight], i) =>
    ({ id, t0: day(a,b), t1: day(c,d), weight, mode: "linear", breakAfter: i < windows.length-1 }));
  const where = t => ({ t, segment: segments.find(s => s.t0 <= t && s.t1 >= t).id });
  const events = [];
  const add = (i, id, name, track, m, d, date, kind, refs, locator, note, more = {}) => events.push({
    id, name, track, ...where(day(m,d)), date, kind, readingOrder: events.length+1,
    readingSegment: names[i], ...reading(i, refs, locator, note), ...more,
  });
  add(0, "vial", "Glass in Carlyle’s sight", "body", 3,23,"23 March · morning", "discovery", [0],
    "Chapter 2 · service stairs and table", "Having entered by the trench, Carlyle sees a drawing become a vial in Canner’s account. The order of the two landings remains open.");
  add(0, "echo", "Canner hears the cry", "voice", 3,23,"23 March · morning", "convergence", [0,1],
    "Chapters 2–3 · table and paper reconstruction", "Aligning the cries in the two chapters puts Canner upstairs during the change. One sound reaches him through two channels.", { major: true, certainty: "inferred" });
  add(1, "six", "After coaching", "body", 3,27,"27 March · 06:00", "milestone", [0],
    "Chapter 2 · Sniper turns to the kidnapping", "Six belongs to Sniper’s own schedule. An unmeasured interval follows. Neither the moment of waking nor the tooth test has a separate clock reading.");
  add(1, "signature", "Sniper signs", "text", 5,23,"23 May 2454", "milestone", [0],
    "Chapter 2 · closing aside and signature", "The signer now endorses Bridger’s power. At the time of the notch test Sniper disclaims that knowledge.", { major: true });
  add(1, "rostra", "The Rostra report", "voice", 3,29,"29 March · secondary", "revelation", [1,2],
    "Plot index · 29 March, Rostra and hospital · Hilliard on testimony", "The hospital scene in the plot summary and Hilliard’s interpretation point to a doll. The date comes from the summary. Neither account supplies a tooth test.", { certainty: "inferred" });
  add(2, "desk", "Alexandria", "text", 7,6,"6 July 2454", "milestone", [0],
    "Chapter I · dateline", "Mycroft Canner dates the opening of the new chronicle in Alexandria. The next heading gives no place for the act of writing.");
  add(2, "compose", "Canner writes", "text", 7,7,"7–8 July 2454", "milestone", [0],
    "Chapter II · double heading", "The writing begins on 7 July. Canner turns back to the April interview. Almoloya de Juáres locates that earlier scene.", { major: true });
  add(2, "screen", "A recorded oath", "voice", 4,8,"8 April · playback", "milestone", [0],
    "Chapter II · the screen", "The oath reaches Ockham Saneer on a delay of nineteen hours. No clock reading permits a calendar date for the ceremony.");
  add(2, "visitor", "A voice opposite", "body", 4,8,"8 April · after playback", "revelation", [0],
    "Chapter II · turnout", "The screen goes dark and Vivien Ancelet speaks from across the room. The four hours and seventeen minutes measure turnout.", { major: true });
  add(3, "first", "9A begins", "text", 9,15,"15 September 2454", "milestone", [0],
    "Chapter 1 · Romanova dateline", "The chapter has a date of composition alone. Six months of respite would be a hope for the future.");
  add(3, "writing", "Day two in writing", "text", 9,15,"15–17 September 2454", "milestone", [1],
    "Chapter 2 · writing line", "The second chapter begins on the same writing date as the first, eight calendar days after the events it recalls.");
  add(3, "chile", "Chile in daylight", "voice", 9,7,"7 September", "discovery", [1],
    "Chapter 2 · waking in darkness", "9A looks through lenses at Cielo de Pájaros in daylight. Neither the local time there nor a transmission delay follows.", { major: true });
  add(3, "jacket", "Su-Hyeon’s coat", "body", 9,7,"7 September · after the messages", "convergence", [1],
    "Chapter 2 · the jacket", "The offers of accommodation reach Romanova from two cities. Su-Hyeon can also offer physical comfort.");
  add(3, "street-text", "Streets on paper", "text", 9,19,"19–22 September 2454", "milestone", [1],
    "Chapter 3 · writing line", "This time the writing dates fall entirely within the dates of the action.");
  add(3, "street", "The same streets", "body", 9,8,"8–22 September", "milestone", [1],
    "Chapter 3 · opening", "Repeated walks through Romanova and a familiar sofa mark the shrinking radius of 9A’s day.");
  const span = (id, end, label, tint) => {
    const e = events.find(e => e.id === id);
    return { id: id + "-days", t0: e.t, t1: end, track: e.track, segment: e.segment, label,
      kind: "era", h: 20, books: e.books, tint, note: e.locator + " · " + e.note };
  };
  const jump = (i, from, to, label, refs, locator, note) =>
    ({ from, to, label, kind: "retrograde", ...reading(i, refs, locator, note) });
  const chronology = {
    basis: "Read from the writing dates back to what each writer remembers. Sniper signs in May, Canner writes the April interview in July and 9A’s September writing finally overlaps the events of chapter 3.",
    uncertainty: "The year 2454 for the March kidnapping and April interview follows the surrounding dates. Only a plot summary dates the hospital account. Sniper’s waking and the original inauguration have no independent dates here.",
    travel: "Canner reports a two-hour flight to Indonesia without a local arrival date. 9A sees Chile from Romanova through lenses.",
    refs: [...cite(0,[2]).refs, ...cite(1,[0,1]).refs, ...cite(2,[0]).refs, ...cite(3,[1]).refs],
  };
  return {
    ...common, id: group + "-timeline", name: "The day they wrote it",
    note: "The arrows look back from later accounts. Bars span the dates printed together in a heading. Each break changes the scale. Marks on the same day give no order within that day.",
    geography: {
      chart: "timeline", archetype: "chronicle", cartouche: [700,37], calendar: "2454 · Events and dates of composition", chronology,
      scale: { unit: "day", xLeft: 163, xRight: 1360, breakGap: 20, segments },
      eras: segments.map(({id,t0,t1}, i) => ({
        id, t0,t1, segment: id, label: windows[i][1], dates: windows[i][2], kind: "era",
      })),
      axis: { y: 133, label: "Local dates", ticks: [[3,23,"23 Mar"],[3,27,"27 Mar"],[3,29,"29 Mar"],[4,8,"8 Apr"],
        [5,23,"23 May"],[7,6,"6 Jul"],[7,7,"7 Jul"],[7,8,"8 Jul"],[9,7,"7 Sep"],[9,15,"15 Sep"],[9,19,"19 Sep"],[9,22,"22 Sep"]]
        .map(([m,d,label]) => ({ ...where(day(m,d)), label, major: true })) },
      tracks: [
        { id: "body", label: "In person", sublabel: "What bodies can do", tint: teal, kind: "personal" },
        { id: "voice", label: "At a distance", sublabel: "Sound, image and report", tint: blue, kind: "thread" },
        { id: "text", label: "In writing", sublabel: "Signature and datelines", tint: red, kind: "thread" },
      ],
      events,
      spans: [
        span("compose",day(7,8),"7–8 July",red),
        span("writing",day(9,17),"15–17 Sept",red),
        span("street",day(9,22),"8–22 Sept · on foot",teal),
        span("street-text",day(9,22),"19–22 Sept",red),
      ],
      links: [
        jump(1,"signature","six","A personal clock",[0],"Chapter 2 · kidnapping and signature", "The signed recollection reaches back to the coach. The missing interval stays open."),
        jump(2,"compose","screen","Back to the jail",[0],"Chapter II · heading and oath", "Writing in July, Canner sets the replay in April. The nineteen hours lie between oath and replay."),
        jump(3,"writing","chile","Eight days earlier",[1],"Chapter 2 · double heading", "Writing starts eight days after the early call."),
        jump(3,"street-text","street","Overlapping dates",[1],"Chapter 3 · double heading", "The two ranges end together on 22 September."),
      ],
    },
    books: books([
      [{name:"One March morning", stops:["Glass in Carlyle’s sight","Canner hears the cry"], refs:[0,1], note:"Chapters 2–3 · The call joins two rooms on 23 March."}],
      [{name:"Sniper’s account", stops:["After coaching","Sniper signs"], refs:[0], note:"Chapter 2 · The remembered interruption and the date on the signed account."}],
      [{name:"Canner’s April", stops:["Alexandria","Canner writes","A recorded oath","A voice opposite"], refs:[0], note:"Chapters I–II · From the July datelines into an April interview."}],
      [{name:"9A’s September", stops:["9A begins","Day two in writing","Chile in daylight","Su-Hyeon’s coat","Streets on paper","The same streets"], refs:[0,1], note:"Chapters 1–3 · Read each writing line before the scene it introduces."}],
    ]),
  };
}

function households() {
  const houses = [
    {id:"saneer", name:"Saneer–Weeksbooth", color:blue},
    {id:"ando", name:"Andō and Danaë", color:teal},
    {id:"mason", name:"Mason", color:red},
  ];
  const chart = tree({ rows: [166, 320, 480], left: 84, right: 1316, gap: 124, couple: 110 });
  // A person can have two forms of address without acquiring a second card.
  const card = (id, row, name, epithet, ref, opts) => chart.person(id, row, name, epithet, {
    w:208, h:63, size:18, ...ref, ...opts,
  });
  const former = cite(2, [0], "Chapter II · Prospero on his mother and the previous generation",
    "Prospero names Osten Saneer as his mother and the eleventh O.S. The narration distinguishes ties of adoption from birth. The line here records the word he uses.");
  const child = cite(0, [0], "Chapter 2 · Thisbe answers Carlyle",
    "Thisbe says she has looked after Bridger since he was small. The work Mycroft Canner does for him appears as cleaning. No birth parents are named here.");
  const spouse = cite(2, [0], "Chapter II · after playback", "Ancelet refers to Lesley as the prisoner’s spouse. Martin had already named the marriage in the household roster in book one.");
  spouse.refs.push(...cite(0,[1]).refs);
  card("osten",0,"Osten Saneer","Eleventh O.S.",former,{house:"saneer"});
  card("lesley",1,"Lesley","Saneer’s spouse",spouse,{house:"saneer"});
  card("prospero",1,"Ockham Saneer","Prospero · former O.S.",
    cite(2,[0],"Chapter II · change of address and succession",
      "The prisoner asks for his middle name, Prospero, now that he has relinquished O.S. The household, the collective and a single holder of office must be distinguished."), {
      major:true, solid:true, house:"saneer", aliases:["Prospero Saneer"],
      forms:[
        {name:"Ockham Saneer",kind:"name",context:"Ancelet at the jail"},
        {name:"Prospero",kind:"name",context:"The middle name Saneer asks to use"},
      ],
    });
  card("thisbe",1,"Thisbe Saneer","Ockham’s sister",
    cite(0,[0],"Chapter 2 · the voice upstairs", "Thisbe answers her brother Ockham. She also explains the private care of Bridger."), {house:"saneer"});
  card("canner",1,"Mycroft Canner","Childcare as cleaning",child);
  const next = cite(1,[0],"Chapter 2 · competition and signature · The Will to Battle, chapter II, the correction",
    "Sniper remembers parental encouragement to compete with Ockham. The signature names Ojiro Cardigan Sniper as Thirteenth O.S. Prospero insists the president use the proper address for the successor.");
  next.refs.push(...cite(2,[0]).refs);
  card("sniper",2,"Ojiro Sniper","Thirteenth O.S.",next,{house:"saneer",solid:true,aliases:["Ojiro Cardigan Sniper"]});
  card("bridger",2,"Bridger","In their care",child);
  chart.marry("lesley","prospero",[],{note:"Too Like the Lightning, chapter 3 · Martin’s roster. The Will to Battle, chapter II · Ancelet’s question."});
  chart.link("osten","prospero","parent",{label:"Mother",pinLabel:true,note:"The Will to Battle, chapter II · Prospero’s account names Osten as his mother."});
  chart.link("prospero","thisbe","kin",{label:"Siblings",pinLabel:true,note:"Too Like the Lightning, chapter 2 · Thisbe answers Ockham."});
  chart.link("prospero","sniper","substitution",{label:"Office passes",pinLabel:true,layer:"structural",note:"The Will to Battle, chapter II · Prospero corrects the president. Seven Surrenders, chapter 2 · Sniper signs as Thirteenth O.S."});
  for(const id of ["thisbe","canner"]) chart.link(id,"bridger","bond",{label:"Care",pinLabel:true,note:"Too Like the Lightning, chapter 2 · Thisbe describes the arrangements for Bridger."});

  const partition = tree({rows:[709,849],left:54,right:684,gap:60,couple:60});
  const apartment = cite(0,[2],"Chapter 4 · the partition opens in Tōgenkyō",
    "Hotaka Andō and Danaë are spouses. Six of their ten adopted children are present. Danaë’s brother Ganymede is the Humanist president.");
  const cabinet = (id,row,name,epithet,house) => partition.person(id,row,name,epithet,{w:166,h:56,size:16,house,...apartment});
  cabinet("ando",0,"Hotaka Andō","Mitsubishi","ando");
  cabinet("danae",0,"Danaë","Andō’s spouse","ando");
  cabinet("ganymede",0,"Ganymede","Humanist president");
  cabinet("children",1,"Ten children","By adoption","ando");
  partition.marry("ando","danae",[],{note:"Chapter 4 · Canner’s aside on partners."});
  partition.link("danae","ganymede","kin",{label:"Siblings",pinLabel:true,note:"Chapter 4 · Danaë’s introduction."});
  for(const id of ["ando","danae"]) partition.link(id,"children","adoptive",{note:"Chapter 4 · Canner counts the children at the partition."});

  const palace = tree({rows:[709,849],left:758,right:1346,gap:118});
  const paris = cite(1,[0],"Chapter 1 · end of the list of names", "Madame D’Arouet raised Mason in a Paris household. A place of upbringing gives no birth parent.");
  const father = cite(3,[1],"Chapter 2 · messages after the recollection of the walls", "9A places MASON in Alexandria and identifies him as the Prince’s father. The passage distinguishes this tie from the alliance with Achilles.");
  palace.person("madame",0,"Madame D’Arouet","Paris household",{w:210,h:56,size:16,...paris});
  palace.person("father",0,"MASON","The named father",{w:210,h:56,size:16,house:"mason",...father});
  palace.person("prince",1,"Prince Jehovah Mason","Raised in Paris",{w:226,h:56,size:16,house:"mason",
    locator:"Seven Surrenders, chapter 1 · Perhaps the Stars, chapter 2",refs:[...paris.refs,...father.refs],
    note:"Madame raises the Prince in Paris. When the world is scattered, 9A names his father and distinguishes him from an ally."});
  palace.link("madame","prince","bond",{label:"Raised in Paris",pinLabel:true,note:"Seven Surrenders, chapter 1 · the Paris household."});
  palace.link("father","prince","parent",{label:"Father",pinLabel:true,note:"Perhaps the Stars, chapter 2 · 9A’s account of distant friends."});

  const parts = [chart,partition,palace].map(t => t.layout());
  for(const p of parts) if(p.crossings.length) throw Error(p.crossings.join("\n"));
  const nodes = parts.flatMap(p => p.nodes);
  const at = id => nodes.find(n => n.id === id).at;
  // Align the office under its holder. Sniper's row expresses succession alone.
  delete nodes.find(n => n.id === "sniper").generation;
  at("sniper")[0] = at("prospero")[0];
  at("bridger")[0] = (at("thisbe")[0] + at("canner")[0])/2;
  const words = (text,x,y,size=19,italic=false) => ({text,at:[x,y],size,italic});
  const oval = (x,y,rx,ry) => "M" + K.ring(x,y,rx,ry,56).map(p => p.map(K.round).join(" ")).join(" L") + " Z";
  const seal = id => [0,6].map(g => ({
    path:oval(...at(id),124 + g,50 + g),stroke:"trim",weight:g?0.8:2,
  }));
  return {
    ...common, id:group+"-kin",name:"Who takes the name?",
    note:"Read down from Osten to Prospero, then to Ojiro. The line changes meaning at the prisoner. He calls Osten his mother, but Sniper succeeds him in office. A separate branch follows Bridger’s care. The lower households distinguish adoption, upbringing and named parenthood.",
    geography:{
      chart:"genealogy",cartouche:[700,45],subtitle:"How the office passes to Sniper",houses,
      bands:[
        {id:"care",kind:"house",label:"The Saneer–Weeksbooth household",left:30,right:1370,top:90,bottom:563,tint:blue},
        {id:"partition",kind:"house",label:"Behind the partition",left:30,right:704,top:588,bottom:908,tint:teal},
        {id:"prince",kind:"house",label:"The Prince’s household",left:724,right:1370,top:588,bottom:908,tint:red},
      ],nodes,unions:parts.flatMap(p => p.unions),edges:parts.flatMap(p => p.edges),keyLabels:{substitution:"succeeds in office"},
      vignettes:[
        {name:"The change of address",...next,marks:[
          ...seal("prospero"), ...seal("sniper"),
          words("O.S.",185,468,35), words("passes to Sniper",185,503,21,true),
        ]},
        {name:"Two people care for Bridger",...child,marks:[
          words("Who cares for Bridger?",1080,168,28),words("Thisbe raises him in secret.",1080,207,21,true),
          words("Canner’s work passes for cleaning.",1080,238,21,true),
        ]},
        {name:"Adoption at Tōgenkyō",...apartment,marks:[
          words("A family across Hives",365,650,22,true),
          words("Six of ten present",526,826,21,true),
          ...K.times(10, j => ({
            path:oval(423+j*23,854,8,8),stroke:"trim",fill:j<6?"trim":"paper",weight:1.5,
          })),
        ]},
        {name:"A distinction in Paris",...paris,marks:[words("Who brought up the Prince?",1047,650,22,true)]},
      ],
    },
    books:books([
      [
        {name:"The lower room",stops:["Thisbe Saneer","Bridger","Mycroft Canner"],refs:[0],note:"Chapter 2 · Thisbe explains two forms of care."},
        {name:"The partition",stops:["Ganymede","Danaë","Hotaka Andō","Ten children"],refs:[2],note:"Chapter 4 · A sibling tie reaches across households. The couple have adopted ten children."},
      ],
      [{name:"The upbringing",stops:["Madame D’Arouet","Prince Jehovah Mason"],refs:[0],note:"Chapter 1 · Paris is where Madame raised Mason."}],
      [{name:"Who follows Ockham?",stops:["Osten Saneer","Ockham Saneer","Ojiro Sniper"],refs:[0],note:"Chapter II · The prisoner identifies his mother and corrects the president about the successor."}],
      [{name:"Father and Prince",stops:["MASON","Prince Jehovah Mason"],refs:[1],note:"Chapter 2 · The messages distinguish a father from an ally."}],
    ]),
  };
}

function witnesses() {
  const spec = [];
  const text = (i,x,y,size,s,tint="ink",style="caption") =>
    spec.push({mark:"text",at:[x,y],size,text:s,tint,style,books:titles(i)});
  const card = (i,id,box,title,text,tint,refs,locator,note,opts) => spec.push({
    mark:"card",id,box,title,text,tint,weight:1.6,size:24,...reading(i,refs,locator,note),...opts,
  });
  const ink = (i,at,path,tint,fill,opts) => spec.push({
    mark:"shape",at,path,tint,fill,weight:2.5,books:titles(i),...opts,
  });
  const link = (i,id,from,to,name,tint,refs,locator,note,opts) => spec.push({
    mark:"link",id,from,to,name,tint,weight:2.8,...reading(i,refs,locator,note),...opts,
  });

  // A bottle and a tooth are the two objects that can be examined up close.
  // The tooth is intentionally unconnected to the later hospital report.
  text(0,258,91,30,"I · The cry downstairs","teal","label");
  card(0,"carlyle",[65,172,259,85],"Carlyle sees it","A drawing changes in Bridger’s hands","teal",[0],
    "Chapter 2 · the drawing", "Canner presents the change from paper to medicine through Carlyle’s eyes. The Major supplies a separate story about Pointer and the cat.");
  const vial = [438,215];
  ink(0,vial,"M-20 -54 H20 V-43 H14 V-25 Q14 -18 36 -8 V43 Q36 55 23 55 H-23 Q-36 55 -36 43 V-8 Q-14 -18 -14 -25 V-43 H-20 Z","teal","paper",
    {id:"vial",name:"The glass vial",...reading(0,[0],"Chapter 2 · Thisbe’s table","At Bridger’s touch, Carlyle sees a glass bottle where a drawing had been. The narrator never sees this change for himself.")});
  ink(0,vial,"M-29 9 Q0 2 29 9 V40 Q29 48 20 48 H-20 Q-29 48 -29 40 Z","teal","teal");
  ink(0,vial,"M-13 -68 H13 V-54 H-13 Z","gold","gold");
  link(0,"view","carlyle","vial","A direct look","teal",[0],"Chapter 2 · the bottle","Carlyle stands at the table when the drawing changes.");
  card(0,"cry",[98,325,308,81],"Canner hears it","One cry by earpiece and stair","teal",[0,1],
    "Chapters 2–3 · the two calls", "If the two passages give the same cry, the narrator reaches the room too late to see the miracle.", {weight:3});
  link(0,"voices","carlyle","cry","The call for help","teal",[0,1],"Chapters 2–3 · the interruption",
    "The call places Carlyle and Canner on different floors. The order of the visitors’ arrivals stays open.", {line:"dashed",arrow:"end"});
  card(0,"martin",[75,465,302,84],"The other Mycroft","Martin studies the folds upstairs","blue",[1],
    "Chapter 3 · introductions and the bin", "Mycroft Guildbreaker uses the name Martin. As Canner hears the cry, Martin is examining the Seven-Ten list.", {shape:"plain"});

  text(1,1140,91,30,"II · A tooth in the dark","red","label");
  card(1,"box",[1080,172,254,85],"Inside the box","Sniper tests an upper left molar","red",[0],
    "Chapter 2 · waking", "The shape of the Lifedoll packaging raises a doubt about being a copy. Sniper checks by touch.");
  const tooth = [963,216];
  ink(1,tooth,"M-44 -23 C-62 -59 -33 -75 -9 -62 Q0 -55 12 -62 Q37 -74 44 -47 L29 -36 L46 -28 C50 -3 35 6 30 39 C25 68 10 65 8 43 Q0 -4 -8 43 C-12 66 -24 68 -30 39 Q-37 0 -44 -23 Z","red","paper",
    {id:"tooth",name:"The deliberate notch",...reading(1,[0],"Chapter 2 · the doll hypothesis","The notch reassures the person awake inside the box. No one reports checking the teeth of the later figure at the Rostra.")});
  ink(1,tooth,"M-28 -42 Q-18 -48 1 -39 L-7 -25 M1 -39 L16 -45","red");
  ink(1,tooth,"M45 -48 L29 -36 L46 -28","red",undefined,{weight:5});
  link(1,"test","tooth","box","A private test","red",[0],"Chapter 2 · Sniper’s test","Sniper takes the secret notch as sufficient proof here.");
  card(1,"assailant",[994,325,308,81],"At the Rostra","No dental check reported","red",[1,2],
    "Plot summary · 29 March, hospital · Hilliard on testimony", "The hospital account in a reader chronology and Matt Hilliard’s criticism point to a doll animated by Bridger. This identification rests on later accounts.",{line:"dashed"});
  card(1,"signed",[1023,465,302,84],"Sniper signs in May","Knowledge acquired since waking","red",[0],
    "Chapter 2 · closing aside and signature", "Writing on 23 May, Sniper backs the account of Bridger’s power. Sniper denies knowing of that power inside the box.",{shape:"plain"});

  // The lens admits the daylight from a distant continent.
  const lens = [700,481];
  ink(3,lens,"M-254 0 Q0 -248 254 0 Q0 248 -254 0 Z","blue","paper",{
    id:"chile",name:"The view through the lenses",weight:5,...reading(3,[1],"Chapter 2 · first feeds",
      "9A wakes in darkness and sees the Chilean house in daylight. An overlay shows a shared allegiance that the crowd’s clothing obscures. No delay can be read from the difference in light.")});
  ink(3,lens,"M-222 0 Q0 -211 222 0 Q0 211 -222 0 Z","blue","blue");
  const ring = r => "M" + K.ring(0,0,r,r,56).map(p => p.map(K.round).join(" ")).join(" L") + " Z";
  ink(3,lens,ring(96),"blue","teal",{weight:5});
  ink(3,lens,ring(79),"teal","paper");
  const rays = K.times(32, j => [Math.cos(j*Math.PI/16),Math.sin(j*Math.PI/16)].map(n => K.round(n*(j%2?45:71))));
  spec.push({mark:"shape",at:lens,points:rays.concat([rays[0]]),tint:"gold",fill:"gold",weight:3,books:titles(3)});
  ink(3,lens,ring(36),"gold","paper",{weight:3});
  text(3,700,259,28,"IV · Through the lenses","blue","label");
  text(3,700,305,22,"Romanova in darkness","blue");
  text(3,700,655,23,"Cielo de Pájaros in daylight","blue");
  card(3,"offer",[981,669,337,83],"Two offers, one flat","Vivien and Bryar send word","blue",[1],
    "Chapter 2 · messages after the lost house", "From Buenos Aires and Delhi, two friends separately make the same flat available to 9A.");
  card(3,"coat",[526,774,348,100],"Su-Hyeon’s embrace","A coat around Ninth Anonymous","teal",[1],
    "Chapter 2 · the jacket", "9A can see Chile and hear from friends elsewhere. Su-Hyeon can supply a coat, assign work and embrace the writer in Romanova.",{weight:3,size:28,shape:"round"});
  card(3,"address",[981,789,337,80],"9A stays in Romanova","The view travels farther than the writer","blue",[1],
    "Chapter 2 · waking through the jacket", "The sight of Cielo de Pájaros, two offers of a flat and local care all reach one writer in Romanova.",{shape:"plain"});
  link(3,"there","offer","address","Two distant friends","blue",[1],"Chapter 2 · offers of a flat",
    "Vivien and Bryar reach 9A by message.",{line:"dashed",arrow:"end"});
  link(3,"here","address","coat","At arm’s length","teal",[1],"Chapter 2 · the jacket",
    "Su-Hyeon is near enough to put a coat around 9A.",{arrow:"end"});

  text(2,247,622,30,"III · The second voice","violet","label");
  card(2,"playback",[83,667,328,81],"The recorded oath","Saneer watches nineteen hours late","violet",[0],
    "Chapter II · playback in the holding jail", "Vivien Ancelet’s oath comes to the seated Saneer as a recording. The scene gives no exact hour or civil date for the original ceremony.",{line:"dashed"});
  card(2,"reply",[83,802,328,81],"Now Saneer can reply","Ancelet sits opposite","violet",[0],
    "Chapter II · turnout", "When the screen goes dark, the same speaker is present in person. Ancelet’s four hours and seventeen minutes refer to turnout.",{weight:3});
  link(2,"switch","playback","reply","The screen goes dark","violet",[0],
    "Chapter II · transition to the live voice", "The passage changes the source of the voice while leaving the listener in his chair.",{arrow:"end"});
  return {
    ...common,id:group+"-witnesses",name:"Within reach",
    note:"Look for the break between Sniper’s tooth and the Rostra. The private test stops at the box. A broken line marks an account heard or received at a distance. The eye holds the Chilean daylight that 9A can see from Romanova. The shapes stand for the objects, with no claim about their design.",
    geography:{chart:"diagram",archetype:"board",cartouche:[700,104],subtitle:"What can they settle firsthand?",spec},
    books:books([]),
  };
}

// Book tours and their visits refer to local source lists. Nodes and marks
// refer to a shared list. Keep only the URLs cited by each view.
function citations(list, items) {
  const cited = items.filter(item => item?.refs);
  if (!cited.length) return list;
  const keys = [...new Set(cited.flatMap(item => item.refs))].sort((a,b) => a-b);
  for (const item of cited) item.refs = item.refs.map(i => keys.indexOf(i));
  return keys.map(i => list[i]);
}

function save(directory, sheet) {
  const g = sheet.geography;
  sheet.sources = citations(sheet.sources, [g.chronology, g.nodes, g.vignettes, g.spec, g.events, g.links].flat());
  for (const b of sheet.books) {
    b.sources = citations(b.sources, b.routes.flatMap(r => [r, ...(r.visits || [])]));
  }
  if (g.chart === "elevation") sheet.sources = sheet.books.flatMap(b => b.sources);
  const result = writeSheet(directory, sheet);
  if (sheet.geography.chart === "elevation") {
    // writeSheet validates coordinates first. Name them now so that each
    // visit and its associated passages share the same movable endpoint.
    const map = JSON.parse(fs.readFileSync(result.spec, "utf8"));
    const places = structuredClone(sheet.places);
    map.anchors = {};
    for (const [name, spot] of Object.entries(places.settlements)) {
      map.anchors[name] = spot.at;
      spot.at = name;
    }
    writeJSON(result.spec, map);
    writeJSON(path.join(directory, "places.json"), places);
    Object.assign(result, weigh(result.spec));
  }
  if (result.bytes > result.limit) throw Error(sheet.id + " exceeds its thumbnail budget");
  console.log(sheet.id, result.bytes, "of", result.limit);
}
if (require.main === module) {
  const output = process.argv[2] || path.resolve(__dirname, "../../data", group);
  save(output, rooms());
  save(output + "-timeline", calendar());
  save(output + "-kin", households());
  save(output + "-witnesses", witnesses());
}
