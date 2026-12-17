// node tools/generators/broken-empire.js [data/broken-empire-...]
// The four trilogy views share Jorg’s books. Each companion opening has its own scale.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const K = require("../kit/shapes");
const { group, shape, times, box, ring, arc, arrow, line, smooth, place, dice, ribbon } = K;
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { panel } = require("../kit/map");
const { tree } = require("../kit/tree");
const companion = "broken-empire";
const base = { companion, category: "Fantasy", author: "Mark Lawrence", preview: [0, 0, 1400, 960] };
const [P, Kt, E, R, Fools, Key, Wheel] = ["Prince of Thorns", "King of Thorns", "Emperor of Thorns",
  "Road Brothers", "Prince of Fools", "The Liar’s Key", "The Wheel of Osheim"];
const thorns = [P, Kt, E];
const sources = [
  "https://litres.com/book/mark-lawrence/prince-of-thorns-42423722/read/",
  "https://www.blackgate.com/2011/10/22/an-excerpt-from-prince-of-thorns/",
  "https://penguinrandomhousehighereducation.com/book/?isbn=9781101581261",
  "https://www.penguinrandomhouse.com/series/ANV/the-broken-empire/",
  "https://litres.com/book/mark-lawrence/emperor-of-thorns-42423882/read/",
  "https://www.marklawrence.buzz/2024/08/prince-of-thorns-becomes-teenager-today.html",
];
const trilogy = { ...base, title: "The Broken Empire", sources };
const limits = [
  "Chapters 1–5 and Lawrence’s recap in Emperor of Thorns. Jorg tells us who recognized Gomst. No one takes a poll of the brothers.",
  "Prologue, journal and chapter 1, with spoilers from Lawrence’s recap in Emperor of Thorns. The recital of a burial plan stops before the burial. Katherine’s fate remains open.",
  "Chapter 1 and the opening recap. Jorg speaks to Coddin as though all seven votes are his. We hear Makin discuss his price, without hearing him pledge his vote.",
];
const volumes = (groups = []) => thorns.map((title, i) => {
  const routes = groups[i] || [];
  const indices = routes.length ? [...new Set(routes.flatMap(r => r.refs))] : [[0, 1, 4], [2, 4], [4]][i];
  for (const route of routes) for (const item of [route, ...(route.visits || [])])
    item.refs = item.refs.map(index => indices.indexOf(index));
  return { title, sources: indices.map(index => sources[index]), limits: limits[i], routes };
});
const ref = (locator, refs, note) => ({ locator, refs, note });
const red = "#a13526", green = "#176458", gold = "#b5772c";
const guide = (label, suffix, target) => ({ label, hash: "#" + companion + "-" + suffix + "?" + target });
const caption = (x, y, size = 22, kind = "plain") => [x, y, 0, size, kind];
const emphasis = (x, y, size = 30) => caption(x, y, size, "warning");
const steel = (pts, tint = "#68534a") => shape(pts, "metal", tint);
const stroke = (pts, w = 2) => line(pts, w, "wall");
const frame = (x, y, w, h, weight) => stroke([...box(x, y, w, h), [x, y]], weight);
const pointer = (pts, tint = red, size = 1) => shape(arrow(pts, {
  tail: 8 * size, neck: 11 * size, head: 38 * size, length: 35 * size,
}), "roof", tint);

function write({ anchors, ...sheet }) {
  const target = process.argv[2];
  if (target && path.basename(target) !== sheet.id) return;
  const dir = target || path.join("data", sheet.id);
  const { spec } = writeSheet(dir, sheet);
  // Let the kit measure the scene first. In the finished map, stops and road
  // vertices share one named point and passage bends keep their own positions.
  if (anchors) {
    const keys = new Map(Object.entries(anchors).map(([id, point]) => [point, id]));
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const pos of Object.values(sheet.places.settlements)) pos.at = keys.get(pos.at);
    writeJSON(path.join(dir, "places.json"), sheet.places);
    if (sheet.land) {
      for (const road of sheet.land.roads) road.points = road.points.map(p => keys.get(p) || p);
      writeJSON(path.join(dir, "land.json"), sheet.land);
    }
  }
  const { bytes } = weigh(spec);
  if (bytes >= plateLimit({ geography: { ...sheet.geography, ...sheet.scene } })) throw Error(sheet.id + " over budget");
  console.log(sheet.id, bytes);
}

function paths(anchors) {
  const settlements = {}, passages = [], roads = [];
  const stop = (key, name, offset, label, locator, refs, note, ...links) => {
    settlements[name] = { at: anchors[key], offset, kind: "illustrated", major: true };
    return { key, place: name, label, ...ref(locator, refs, note), ...(links.length && { links }) };
  };
  function route(id, name, time, tint, note, scenes, bends) {
    const points = [anchors[scenes[0].key]];
    const visits = scenes.map(({ key, ...data }, i) => {
      if (i) {
        const via = bends[i - 1];
        passages.push({ from: scenes[i - 1].place, to: data.place, via, directed: true });
        points.push(...via, anchors[key]);
      }
      return { id: id + "/" + key, ...data };
    });
    roads.push({ name, kind: "track", points });
    return { name, time, tint, major: true, note, visits, stops: visits.map(v => v.place),
      refs: [...new Set(visits.flatMap(v => v.refs))] };
  }
  return { settlements, passages, roads, stop, route };
}

// Prince 3. The straight paving and the four suspended cages distinguish this
// stretch of road. The two men alive at the scout’s count face the approaching rider.
function gibbet(x, y) {
  const timber = (a, b, w, h) => shape(box(a, b, w, h), "roof", "#9b6237");
  return place(group(timber(-153, -164, 12, 164), timber(141, -164, 12, 164),
    timber(-168, -167, 336, 14), [-1, 1].map(s =>
      steel(ribbon([[139 * s, -115], [102 * s, -153]], 9), "#9b6237")),
    times(4, i => {
      const a = (i - 1.5) * 66, b = -124 + (i % 2) * 11;
      return [stroke([[a, -153], [a, b]], 4), shape(K.opening(a - 26, b, 52, 83), "interior", "#cbbe9e"),
        i < 2 && F.person(a, b + 80, { scale: 4, pose: "crouch", flip: true, tint: i ? green : red }),
        stroke(K.comb([a - 25, b + 20], [a + 25, b + 20], 6, [0, 61]), 2.3),
        steel(box(a - 28, b + 80, 56, 6)), steel(box(a - 28, b + 17, 56, 5))];
    })), x, y);
}

function copper(x, y) {
  const front = box(-69, -32, 138, 64);
  return place(group(shape(front, "metal", "#cd7e48"), shape([front[1], [93, -49], [93, 16], front[2]], "roof", "#9f5031"),
    shape([front[0], [-45, -49], [93, -49], front[1]], "metal", "#f8bc72"),
    times(2, k => {
      const f = n => (k ? -1 : 1) * (14 + 6 * Math.sin(n * 1.2));
      return [stroke(times(12, i => [i * 11 - 61, f(i)]), 2.5),
        times(5, i => steel([[i * 22 - 52, f(i * 2 + 1)], [i * 22 - 42, f(i * 2 + 1)], [i * 22 - 33, k ? -2 : 2]]))];
    })), x, y);
}

function haunt() {
  const a = { church: [464, 245], road: [606, 245], cages: [983, 245],
    chamber: [619, 547], shadow: [871, 547], throne: [1210, 547],
    balcony: [156, 786], advice: [405, 835], yard: [678, 835] };
  const { stop, route, settlements, passages, roads } = paths(a);
  const prince = route("road", "Jorg on Gerrod", "Chapters 1–3", red,
    "The brothers leave Mabberton. They take the road Rike names and stop at the cages. Wennith remains a destination in conversation.", [
      stop("church", "Mabberton", [0, 38], "Smoke behind them", "Chapters 1–2 · church and inn", [0],
        "The argument begins over payment. Then Gemt worries that the smoke from the burning inn will betray the brothers. Jorg expects it to discourage pursuit."),
      stop("road", "Lich Road", [0, 38], "A straight road", "Chapters 2–3 · Gemt and Rike, then Makin’s report", [0],
        "Gemt names Wennith on the Horse Coast. Rike names the road. The level paving through the marsh confirms Rike’s answer. Makin rides ahead and reports two prisoners alive in four cages."),
      stop("cages", "The gibbet", [0, 38], "Gomst hears his name", "Chapter 3 · Plutarch and the salute", [0],
        "Jorg rides ahead on Gerrod. Later the caged man taunts him over his book. Jorg has already placed Gomst by his accent. He brushes back his hair and Gomst stammers over a title. Jorg supplies his full name. Makin salutes as Captain Bortha.",
        guide("Who speaks first?", "voices", "item=gomst")),
    ], [[[528, 245]], [[768, 245]]]);
  const king = route("dawn", "The walk at dawn", "Chapter 1 · wedding day", green,
    "During the night, Jorg sees three valleys by the light of Arrow’s fires. Follow the short walk that begins at daybreak, when Makin joins him.", [
      stop("chamber", "Chamber door", [0, 39], "Bread at first light", "Chapter 1 · from the vigil to the page with bread", [2],
        "The thorned box has occupied Jorg through the night. By morning he is dressed and takes hot bread at his door. His page waits there each morning.",
        guide("What the box keeps", "voices", "item=box")),
      stop("shadow", "A doorway", [0, 39], "The child again", "Chapter 1 · Makin falls in behind", [2],
        "The child who stood beside Jorg in the night appears again as they pass a doorway. The resemblance around the eyes leaves the child’s name open."),
      stop("throne", "Throne room", [0, 39], "Two kinds of trouble", "Chapter 1 · last exchange and chapter 2 · the throne", [2, 4],
        "Makin puts the threat outside at twenty thousand. Jorg’s answer concerns what he will wear to his wedding. Lawrence’s recap, point 8, confirms the marriage to Miana.",
        guide("The wedding vigil", "timeline", "event=vigil")),
    ], [[[753, 547]], [[1035, 547]]]);
  const emperor = route("guard", "Jorg comes down", "Chapter 1 · birthday", gold,
    "One of the seven troops has come for Lord Kennick. On the way down Jorg still speaks of seven votes as his. Makin has a voice of his own.", [
      stop("balcony", "Balcony", [0, 42], "Miana counts again", "Chapter 1 · Harran at the gates", [4],
        "The Haunt can scarcely hold seven troops of fifty. Miana reminds Jorg that one belongs to Lord Kennick. That is Makin, who escorted them through the Highlands and keeps his best furniture here.",
        guide("Harran four years ago", "timeline", "event=summons")),
      stop("advice", "Coddin’s room", [0, 43], "Jorg counts seven", "Chapter 1 · the chancellor’s advice", [4],
        "In asking where to cast his seven votes Jorg treats them as his own. Coddin wants him to vote with his father. Jorg remembers his father’s knife.",
        guide("Jorg’s seven", "voices", "item=seven")),
      stop("yard", "Courtyard", [0, 43], "Makin has a vote", "Chapter 1 · Makin points out Osser Gant", [4],
        "Makin rides up and names Osser Gant as the adviser his vote entitles him to bring. Gant knows what Kennick needs. Jorg reminds Makin where Kennick gets its timber. The bargain is still open.",
        guide("Whose vote?", "voices", "item=makin")),
    ], [[[278, 786], [339, 835]], [[543, 835]]]);
  const rng = dice(86);
  const mountains = K.rough([[42, 398], [124, 498], [194, 429], [260, 503], [340, 388], [423, 477], [498, 402]], { amp: 12, levels: 3, closed: false });
  const scene = group(
    // The paving stays level through the marsh in chapter 3.
    shape(box(375, 221, 916, 35), "masonry", "#c1ac8b", "brick"),
    times(13, i => {
      const x = i < 6 ? rng(537, 650) : rng(792, 877), y = rng(155, 214);
      return [line([[x - 7, y - 15], [x, y], [x, y - 24], [x, y], [x + 6, y - 20]], 1.7),
        line([[x - 13, y], [x + 16, y]], 1.1)];
    }),
    B.church(a.church[0], 221, { scale: 1.33, spire: false }),
    F.rider(723, 223, { scale: 3.2, gait: "gallop", tint: red }), gibbet(1080, 221),
    pointer(roads[0].points),
    // A view through sleet beside the short, separate morning walk.
    shape([...mountains, [498, 539], [42, 539]], "foundation", "#6b807d", "diagonal"),
    times(31, () => {
      const x = rng(58, 482);
      return shape(ring(x, K.heightAt(mountains, x) + rng(4, 28), 3.6, 4.6, 6), "interior", "#f7bd57");
    }),
    copper(608, 464), K.arch(821, 377, 100, 155, { tint: "#615659" }),
    F.person(872, 532, { scale: 2.6, tint: "#efe0c0" }),
    F.person(994, 534, { scale: 5.1, pose: "walk", tint: green }),
    F.person(1073, 534, { scale: 5.1, pose: "walk", tint: red }),
    F.throne(1210, 532, { scale: 4.1 }), pointer(roads[1].points, green),
    // Balcony to yard, beside a tally of the escort. No assignment by rank.
    K.wall(66, 789, 205, 21), F.throne(109, 774, { scale: 3.6 }), F.throne(199, 774, { scale: 3.6 }),
    K.window(374, 687, 62, 102, { bars: true }), F.bed(405, 822, { scale: 3.4, sleeper: true }), F.rider(674, 820, { scale: 4.6, flip: true, tint: green }),
    pointer(roads[2].points, gold),
    times(7, i => {
      const x = 796 + i * 74 + (i === 6 ? 27 : 0);
      return [shape(box(x, 755, 63, 106), "interior", i === 6 ? "#66a998" : "#e9c26b"),
        times(10, row => line(K.comb([x + 10, 762 + row * 10], [x + 53, 762 + row * 10], 5, [0, 5]), 2.2))];
    }),
    stroke([[1262, 869], [1262, 879], [1338, 879], [1338, 869]], 3.5),
  );
  return { ...trilogy, id: companion, name: "The road and the Haunt", anchors: a,
    note: "Follow Jorg with Makin at thirteen, eighteen and twenty. The first panel follows the Lich Road to the gibbet. The next two show separate walks inside the Haunt. The fires are the view from the window the night before the walk. The seven blocks count the escort in fifties. The last stands apart because Miana assigns one troop to Makin. All three sketches use their own scale. Spacing, costumes, buildings and the arrangement of the cages and ranks are imagined.",
    geography: { chart: "land", climate: "none", panels: { y: [313, 623] }, cartouche: [232, 74],
      symbolScale: 1.55 },
    scene, passages, land: { coast: [], roads },
    places: { settlements, regions: { "Lich Road": panel(30, 23, 1370, 313), "Wedding day": panel(30, 313, 1370, 623),
      "The escort": panel(30, 623, 1370, 930) },
    titles: {
      "Prince · The marsh": caption(654, 68, 21), "Gomst hears his name first": emphasis(654, 116),
      "King · Three valleys": caption(260, 366, 24), "Arrow’s fires at night": caption(264, 585),
      "The closed box": caption(615, 370), "At dawn Makin joins the walk": emphasis(1097, 378),
      "Emperor · A birthday at the Haunt": caption(433, 668, 22),
      "Seven troops of fifty": emphasis(1060, 692, 33), "350 guards": caption(1060, 732, 23),
      "One troop for Kennick": emphasis(1194, 914, 24),
    } }, books: volumes([[prince], [king], [emperor]]) };
}
write(haunt());

function ages() {
  const events = [];
  function event(book, id, name, track, t, locator, refs, note, narrativeRole = "main", kind = "milestone") {
    const major = ["thorn", "name", "summons", "vigil", "troops", "vote"].includes(id);
    events.push({ id, name, t, date: "Age " + t, track, kind, major, books: [book], readingOrder: events.length + 1,
      narrativeRole, ...ref(locator, refs, note) });
  }
  event(P, "band", "A deadline", "road", 13, "Prince · opening", [5],
    "Jorg is thirteen. Fifteen is the age by which he intends to be king. The boast supplies no date for a coronation.");
  event(P, "name", "The royal name", "witness", 13, "Prince · chapter 3, gibbet", [0, 5],
    "Jorg names Father Gomst before the priest can name him. A hint of a title is enough for Jorg to make his introduction to the band.", "main", "revelation");
  event(P, "thorn", "The ambush", "witness", 9, "Prince · chapters 4–5 and Emperor · recap 1", [1, 4],
    "The storm recalls another night. Hidden in the hook-briar, Jorg watched the attack that killed William and their mother. Lawrence’s recap gives nine.", "flashback", "death");
  event(P, "knife", "Olidan’s knife", "road", 14, "Emperor · recap 2, then chapter 1, Coddin’s room", [4],
    "Olidan stabs Jorg at fourteen. When Coddin recommends common cause with his father at twenty, Jorg remembers the blood on his hand.", "recap");
  event(Kt, "pages", "Burnt pages", "witness", 18, "King · prologue and publisher’s description, Emperor · recap 8, 10", [2, 3, 4],
    "The prologue starts after the fighting. Jorg reads what remains of Katherine’s diary. The survival of her pages leaves open whether she too survived.", "prologue", "revelation");
  event(Kt, "vigil", "The closed box", "road", 18, "King · chapter 1, wedding day and publisher’s description", [2, 3],
    "At eighteen Jorg has held the Haunt four years. He can touch the copper box but cannot remember taking it. The vigil precedes the reading in the ruins.");
  event(Kt, "coast", "The view-ring", "witness", 14, "Emperor · recap 19 and King · publisher’s description", [3, 4],
    "Four years before the siege puts the earlier thread at about fourteen. It ends at his grandfather’s castle on the Horse Coast with Fexler’s gift of distant sight.", "flashback");
  Object.assign(events.at(-1), { date: "About fourteen", certainty: "inferred" });
  event(E, "summons", "One troop for Jorg", "guard", 16, "Emperor · chapter 1, Harran’s earlier visit", [4],
    "Jorg looks back from the balcony to the last time Harran came. The captain was already leading the Guard. A single troop served then.", "flashback");
  event(E, "west", "Great West Road", "guard", 12, "Emperor · chapter 1, second birthday recalled", [4],
    "On the road with the brothers, Jorg saw the Guard heading for Ancrath. He was still watching someone else’s escort.", "flashback");
  event(E, "will", "With William", "guard", 8, "Emperor · chapter 1, gates of the Tall Castle", [4],
    "Will and Jorg saw the white stallions come through the gates. By the next visit William was dead.", "flashback");
  event(E, "troops", "Seven troops", "guard", 20, "Emperor · chapter 1, the Haunt and recap 18", [4],
    "At the next four-year gathering after Jorg’s first summons, Harran brings seven troops of fifty. Miana assigns one to Makin.");
  event(E, "vote", "Makin’s adviser", "road", 20, "Emperor · chapter 1, courtyard", [4],
    "Makin’s choice of Osser Gant shows that Makin has a vote. Neither the count on the balcony nor the discussion of timber commits it to Jorg.", "main", "revelation");
  const routes = thorns.map((title, i) => {
    const own = events.filter(e => e.books.includes(title));
    return [{ name: ["Road and recollection", "After and before", "Four birthdays"][i], time: title,
      stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))],
      note: ["The storm on the road calls up the ambush. The sequel recap dates Olidan’s later attack.",
        "Jorg reads after the battle before we see his vigil. The earlier journey takes him back four years.",
        "Jorg remembers sixteen, twelve and eight before returning to the sight of the Guard at twenty."][i] }];
  });
  const tick = (t, label) => ({ t, label, major: true });
  return { ...trilogy, id: companion + "-timeline", name: "The Guard on four birthdays",
    note: "Jorg counts backwards from his balcony. At sixteen he had an escort, at twelve he saw one pass and at eight he watched with William. Read forwards along the birthdays and see how little of this sequence belongs to the wedding day in between.",
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Jorg’s age", cartouche: [290, 36],
      chronology: {
        basis: "Emperor of Thorns, chapter 1, ties the Guard’s arrivals to Jorg’s birthdays at eight, twelve, sixteen and twenty. Lawrence’s recap dates the ambush and Olidan’s attack. The publisher gives eighteen for the wedding day.",
        uncertainty: "The earlier journey in King falls about four years before the siege. Marks at the same age need not share a day. Katherine’s 3 October, Year 98, stays on her calendar.",
        travel: "The Great West Road at twelve and the Gilden Guard’s arrival at the Haunt at twenty are different encounters. Harran wants to ride before noon. The forecast for Vyene supplies no arrival date.",
        refs: [2, 3, 4, 5],
      },
      scale: { unit: "year", xLeft: 176, xRight: 1348, segments: [{ id: "age", mode: "linear", t0: 7, t1: 21 }] },
      axis: { label: "Age", ticks: [8, 9, 12, 13, 14, 16, 18, 20].map(age => tick(age, String(age))) },
      eras: [
        { id: "early", label: "With Will", t0: 7, t1: 9, dates: "Tall Castle" },
        { id: "brothers", label: "After William’s death", t0: 9, t1: 14, dates: "The road brothers" },
        { id: "renar", label: "Four years at the Haunt", t0: 14, t1: 18, dates: "Before the siege" },
        { id: "queen", label: "With Miana", t0: 18, t1: 21, dates: "Wedding to departure" },
      ],
      tracks: [
        { id: "guard", label: "Gilden Guard", sublabel: "Four years apart", kind: "thread", tint: gold },
        { id: "witness", label: "Memory", sublabel: "Sight and words", kind: "thread", tint: green },
        { id: "road", label: "Jorg", sublabel: "Claims and tests", kind: "personal", tint: red },
      ], events,
      annotations: [
        { at: [390, 357], width: 370, title: "The gates of the Tall Castle",
          text: "Eight is the only birthday on this line that William lives to see. At twelve Jorg watches with the road brothers." },
        { at: [869, 194], width: 413, title: "One troop grows to seven",
          text: "Harran has led both escorts. Miana points out what has changed below the balcony. One troop has come for Makin." },
        { at: [767, 607], width: 406, title: "The siege divides two readings",
          text: "At the vigil Jorg has the copper box and no way into the memory. After the battle he has pages that can still tell him part of Katherine’s story." },
        { at: [240, 756], width: 344, title: "Fifteen is a deadline",
          text: "The thirteen-year-old means to be a king by fifteen. Four years of rule by the wedding put the capture of the Haunt nearer fourteen." },
      ],
      links: [
        { from: "name", to: "thorn", kind: "retrograde", books: [P], label: "The storm",
          ...ref("Prince · chapters 3–5", [0, 1], "From the marsh Jorg looks back to the ambush.") },
        { from: "troops", to: "vote", kind: "divergence", books: [E], label: "Kennick",
          ...ref("Emperor · chapter 1, balcony and yard", [4], "Miana’s distinction between the troops matters when Makin discusses his own vote.") },
      ],
    }, books: volumes(routes) };
}
write(ages());

const lettering = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
const pathOf = points => "M" + points.map(p => p.map(Math.round).join(" ")).join(" L") + " Z";
const illustration = (part, fill) => part.structures.map(s => ({ path: pathOf(s.points), fill, stroke: "pen", weight: 1.4 }));
function kin() {
  const family = tree({ rows: [211, 533], left: 49, right: 1351, gap: 137, couple: 137 });
  function person(id, row, name, epithet, house, locator, refs, note, major = false) {
    family.person(id, row, name, epithet, {
      w: 218, h: 90, size: 18, house, major, solid: major, ...ref(locator, refs, note),
    });
  }
  person("mother", 0, "Jorg’s mother", "In the carriage", "family", "Prince · chapters 4–5, Emperor · recap 1", [1, 4],
    "William dies with his mother. The thorns conceal Jorg and leave him unable to move.");
  person("olidan", 0, "Olidan", "King of Ancrath", "family", "Emperor · recap 2–3, chapter 1", [4],
    "Olidan wounded his son at fourteen. Six years later Coddin interprets the Builder’s two Ancraths as father and son and advises them to vote together. Jorg remembers the knife.", true);
  person("sareth", 0, "Sareth", "Olidan’s new queen", "sisters", "King · 3 October and Emperor · recap 3", [2, 4],
    "Katherine describes her sister’s pregnancy. The passage gives no name to the child.");
  person("katherine", 0, "Katherine", "Jorg’s step-aunt", "sisters", "King · journal of 3 October and Emperor · recap 3, 10", [2, 4],
    "Katherine hears from Sareth that Gelleth has fallen. Her evidence for Hanna’s death comes from her own earlier writing.");
  person("will", 1, "William", "Will to Jorg", "family", "Prince · chapters 4–5 and Emperor · chapter 1", [1, 4],
    "At eight Jorg watches the Gilden Guard with his younger brother. The ambush that Jorg survives at nine kills William.");
  person("jorg", 1, "Jorg Ancrath", "Prince and king", "family", "Prince · chapter 3 and Emperor · recap 1–5, 8", [0, 4],
    "Jorg gives Gomst his full name. William is his brother by birth. Makin answers to Brother on the road and Captain Bortha at the gibbet.", true);
  person("miana", 1, "Miana", "Queen at the Haunt", "haunt", "Emperor · recap 8 and chapter 1, balcony", [4],
    "The recap leaves the pair a day into their marriage. At the next departure Miana is expecting a child. She distinguishes Makin’s troop from the others.");
  family.marry("olidan", "sareth", [], { note: "Emperor · recap 3 · Lawrence identifies Sareth as Olidan’s wife." });
  family.marry("jorg", "miana", [], { note: "Emperor · recap 8 · The wedding has taken place by the close of King." });
  family.link("mother", "will", "parent", { note: "Prince · chapters 4–5 · The brothers’ mother dies with William." });
  family.link("mother", "jorg", "parent", { note: "Emperor · recap 1 · Jorg sees his mother die." });
  family.link("olidan", "jorg", "parent", { label: "Father and son", pinLabel: true,
    note: "Emperor · chapter 1 · Coddin wants the two to vote together." });
  family.link("sareth", "katherine", "kin", { label: "Sisters", pinLabel: true,
    note: "King · journal of 3 October · Katherine writes about her sister." });
  const { nodes, unions, edges, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const vignettes = [
    { name: "A title on the road", ...ref("Prince · chapter 3, salute", [0],
      "Makin’s old rank explains his salute. Calling him Brother tells us about the company Jorg keeps."),
      marks: [lettering(256, 718, "Brother Makin", 33), lettering(256, 772, "The road gives him a title.", 23, true),
        lettering(256, 812, "He salutes as Captain Bortha.", 23, true)] },
    { name: "Katherine’s pages", ...ref("King · opening journal and publisher’s description, Emperor · recap 10", [2, 3, 4],
      "At eighteen Jorg can read the surviving pages. The loss of the baggage train leaves the fate of the writer in doubt."),
      marks: [lettering(1174, 516, "Jorg reads her pages.", 22, true), lettering(1174, 551, "Her fate is open.", 22, true)] },
    { name: "Degran", ...ref("King · journal, 3 October and Emperor · recap 3–5", [2, 4],
      "Lawrence calls Degran Jorg’s stepbrother. Katherine’s mention of Sareth’s pregnancy cannot identify the baby or establish either parent."),
      marks: [...illustration(copper(700, 734), "card"), lettering(700, 826, "Degran", 31), lettering(700, 866, "The recap calls him a stepbrother.", 21, true)] },
    { name: "The choice of a pair", ...ref("Emperor · chapter 1, Coddin’s counsel", [4],
      "Coddin interprets the pair as Jorg and Olidan. The prediction gives him a reason to propose an alliance. Jorg still has to accept it."),
      marks: [lettering(1124, 718, "Two Ancraths", 33), lettering(1124, 772, "Coddin names father and son.", 23, true),
        lettering(1124, 812, "Jorg remembers his father’s knife.", 23, true)] },
  ];
  return { ...trilogy, sources: sources.slice(0, 5), id: companion + "-kin", name: "Who counts as a brother?",
    note: "Follow the lines to Jorg and William. Makin’s road title makes no family tie. The recap calls the infant Degran a stepbrother without naming his parents. Katherine’s account of Sareth’s pregnancy cannot fill the gap.",
    geography: { chart: "genealogy", cartouche: [700, 54], houses: [
      { id: "family", name: "Ancrath", color: red }, { id: "sisters", name: "The sisters", color: green },
      { id: "haunt", name: "The Haunt", color: gold },
    ], nodes, unions, edges, vignettes, bands: [
      { id: "court", kind: "house", label: "Olidan’s household and Sareth’s sister", left: 35, right: 1365, top: 104, bottom: 282 },
      { id: "brothers", kind: "generation", label: "The brothers", left: 35, right: 1365, top: 421, bottom: 621 },
    ] }, books: volumes() };
}
write(kin());

// One trail of spoken names, two kinds of memory and a tally that changes
// meaning as Jorg comes down from the balcony.
function voices() {
  const spec = [];
  const text = (x, y, words, size = 23, style = "label") =>
    spec.push({ mark: "text", at: [x, y], text: words, style, size });
  const rule = y => spec.push({ mark: "rule", points: [[46, y], [1354, y]], weight: 1.35 });
  const evidence = (book, id, name, locator, refs, note) => ({ id, name, books: [book], ...ref(locator, refs, note) });
  const card = (claim, x, y, w, text, tint, shape = "box", size = 25) => spec.push({ mark: "card", ...claim,
    box: [x - w / 2, y - 43, w, 86], title: claim.name, text, size, shape, tint, weight: size > 28 ? 3.5 : 1.4 });
  const link = (book, from, to, name, locator, refs, note, dashed = false) => spec.push({
    mark: "link", from, to, arrow: "end", tint: dashed ? "red" : "teal", line: dashed ? "dashed" : "solid",
    weight: 2.8, ...evidence(book, from + "-" + to, name, locator, refs, note),
  });
  text(893, 82, "Whose word do we have?", 46, "title");
  text(893, 126, "A name the brothers hear, a memory locked away, a vote still free", 24, "caption");
  rule(168);
  text(700, 208, "Prince · Who recognizes whom?", 19, "heading");
  const prince = (id, name, note) => evidence(P, id, name, "Chapter 3 · Plutarch and the salute", [0], note);
  card(prince("accent", "The accent", "Gomst mocks the boy’s stolen book. Jorg tells us the accent gave Gomst away and credits Makin with recognizing him too. He does not say which of them was first."),
    170, 292, 238, "Jorg’s recollection", "gold", "round");
  card(prince("gomst", "Father Gomst", "Jorg speaks the priest’s name. He identifies the passage on Lycurgus. The brothers can hear a name before the priest can see Jorg clearly."),
    477, 292, 260, "Jorg names the captive", "teal", "box", 30);
  card(prince("prince", "Honorous Jorg Ancrath", "Jorg sweeps his hair back. Gomst cannot finish the title. Jorg gives the full name and bows. Rike’s astonishment cannot tell us what he knew beforehand."),
    843, 292, 358, "Gomst falters. Jorg finishes.", "red", "box", 31);
  card(prince("captain", "Captain Bortha", "Gomst asks after the captain. Makin steps forward and salutes. Two forms of address belong to one man."),
    1213, 292, 266, "Makin answers", "teal", "round");
  for (const [a, b, note] of [
    ["accent", "gomst", "Jorg explains his recognition only after he has addressed the priest."],
    ["gomst", "prince", "Recognition runs back the other way when Jorg shows his face."],
    ["prince", "captain", "The question about Bortha comes after the prince’s introduction."],
  ]) link(P, a, b, { accent: "The accent gives him away", gomst: "A familiar face", prince: "The old rank" }[a], "Chapter 3 · at the gibbet", [0], note);
  rule(366);
  text(700, 408, "King · What survives a lapse of memory?", 19, "heading");
  const king = (id, name, locator, note, refs = [1]) => evidence(Kt, id, name, locator, refs, note);
  const journal = "Journal · 3 October, Year 98";
  card(king("old", "Yesterday’s page", journal, "Katherine cannot remember writing about Hanna. She turns back a page to learn that Hanna died."),
    222, 490, 313, "Katherine’s lost recollection", "teal", "page");
  card(king("today", "Katherine reads", journal, "She records a plan to take Hanna by cart to the forest graveyard tomorrow. The writing cannot confirm the burial."),
    698, 490, 343, "3 October · burial still ahead", "teal", "page", 30);
  card(king("scraps", "Jorg reads", "Prologue and Emperor · recap 10", "After the siege Jorg reads burnt remnants. We cannot tell whether this exact page was among them or whether Katherine survived.", [1, 2]),
    1175, 490, 320, "After the fire · fragments", "teal", "page");
  link(Kt, "old", "today", "Her own account", journal, [1], "The writing survives a failure of memory.");
  link(Kt, "today", "scraps", "Missing pages", "Prologue and journal", [1], "Some writing survives. No list tells us exactly what Jorg has in hand.", true);
  card(king("luntar", "Luntar", "Emperor · recap 4–5", "Luntar stores Jorg’s memory of accidentally killing the infant Degran. Lawrence stresses that the death was culpable.", [2]),
    222, 609, 313, "A memory put away", "gold");
  card(king("box", "The copper box", "Chapter 1 · vigil", "Jorg has kept the thorn-patterned box for four years. He cannot recall acquiring it. There is no lock or latch to guide him."),
    698, 609, 343, "In Jorg’s hands · still closed", "red", "box", 30);
  card(king("memory", "Degran", "Emperor · recap 4–5", "Lawrence’s account confirms Jorg recovered the memory. The vigil alone cannot tell us what the box contains.", [2]),
    1175, 609, 320, "The sequel names the child", "gold");
  link(Kt, "luntar", "box", "A keeper", "Chapter 1 and Emperor · recap 5", [1, 2], "Jorg can keep a memory beside him without having access to it.");
  link(Kt, "box", "memory", "The missing incident", "Emperor · recap 4–5", [2], "The box withholds the very event that the recap spells out.", true);
  rule(689);
  text(700, 728, "Emperor · Who can promise a vote?", 19, "heading");
  const emperor = (id, name, locator, note) => evidence(E, id, name, "Chapter 1 · " + locator, [2], note);
  card(emperor("troop", "Miana counts", "balcony", "Seven troops of fifty make 350 guards. She points out that one troop has come for Makin as Lord Kennick."),
    222, 812, 313, "One troop for Kennick", "gold", "round");
  card(emperor("seven", "Jorg claims seven", "Coddin’s room", "Jorg asks where to cast his seven votes. His phrasing tells us how he thinks about his power. Coddin advises voting with Olidan."),
    698, 812, 343, "His question to Coddin", "red", "box", 31);
  card(emperor("makin", "Makin chooses Gant", "courtyard", "Makin has his own vote. Osser Gant can assess an offer on Kennick’s behalf. Jorg brings up timber. Makin promises him nothing here."),
    1175, 812, 320, "An adviser for his own vote", "teal", "round", 28);
  link(E, "troop", "seven", "Counting differently", "Chapter 1 · balcony to Coddin’s room", [2], "Miana separates one troop. Jorg still counts all seven votes as his.");
  link(E, "seven", "makin", "An open bargain", "Chapter 1 · Coddin’s room to yard", [2], "A royal claim leaves room for Makin to bargain.", true);
  text(700, 907, "The broken lines mark what one account alone cannot prove.", 22, "caption");
  return { ...trilogy, id: companion + "-voices", name: "Names, pages and votes", sources: [sources[0], sources[2], sources[4]],
    note: "Listen for the first name spoken aloud. Then compare two things their owners keep close, a page Katherine can consult and a box Jorg cannot open. Last, weigh Jorg’s words to Coddin against what Makin says in the yard.",
    geography: { chart: "diagram", archetype: "board", cartouche: [230, 91], spec }, books: volumes() };
}
write(voices());

function contents() {
  const urls = [
    "https://www.marklawrence.buzz/2015/12/broken-empire-short-story-anthology.html",
    "https://litres.com/book/mark-lawrence/road-brothers-39806897/read/",
    "https://www.marklawrence.buzz/2022/02/first-lines.html",
    "https://thatthornguy.com/short-stories-2/",
    "https://app.thestorygraph.com/reviews/9108d586-a270-4c97-87eb-2c8f4b704513",
    "https://www.marklawrence.buzz/2013/12/select-mode-short-story-set-in-broken.html",
    "https://thatthornguy.com/2017/06/30/cover-for-the-print-edition-of-road-brothers-revealed/",
  ];
  const rows = [
    ["rescue", "A Rescue", "Makin", "The opening speaker has spent a year pursuing the men who burned his home. A reader connects this loss to Mercy."],
    ["sleeping", "Sleeping Beauty", "Jorg", "A kiss interrupts a feverish dream. The index places the story with Jorg."],
    ["seed", "Bad Seed", "Red Kent", "The first attack on Darin Reed reaches back to Alann Oak’s childhood. The index files the story under Red Kent."],
    ["beast", "The Nature of the Beast", "Rike", "Lawrence begins with burning thatch and cries in the night. A reader identifies a village witch as the one who watches Rike’s raid."],
    ["command", "The Weight of Command", "Burlow and Sim", "The new fifth story opens on silence. Light through the barn walls picks out a summer morning. A reader puts Burlow and Sim in Jorg’s company."],
    ["select", "Select Mode", "Jorg and the Nuban", "Lawrence names the two companions in his note on Unfettered. The self-accusation in his first line now follows the quiet barn."],
    ["mercy", "Mercy", "Makin", "The opening warns against the appetite for revenge. A reader links Makin’s loss to A Rescue."],
    ["name", "A Good Name", "The Nuban", "The opening describes the painful marks of a name. In the expanded book the Nuban returns in Escape."],
    ["choices", "Choices", "Gorgoth", "The speaker claims to know everything and to be able to do nothing. Gorgoth is the subject in the index."],
    ["troy", "No Other Troy", "Jorg", "Lawrence’s opening has Makin following the speaker uphill. A reader describes a siege. No Second Troy is the unofficial index title. The wording in the earlier omnibus remains unchecked."],
    ["secret", "The Secret", "Sim", "The moon comes out over Sim alone. A reader has already placed him with Burlow and Jorg in the new fifth story."],
    ["escape", "Escape", "The Nuban", "A dangerous song brings Orlanth into the first line. A reader identifies this as another story of the Nuban."],
    ["know", "Know Thyself", "Gomst", "A command to honour a father sounds from the throne as Gomst hurries forward. This was the last story in 2015."],
    ["charm", "Three is the Charm", "Jalan", "The speaker wakes half out of bed. The announcement identifies Jalan, prince of the companion trilogy, as the subject of this new ending."],
  ];
  const spec = [];
  const text = (x, y, value, size, style = "label", anchor = "middle", tint = "ink") =>
    spec.push({ mark: "text", text: value, at: [x, y], size, style, anchor, tint, books: [R] });
  const rule = (points, tint = "ink", weight = 1.5) => spec.push({ mark: "rule", points, tint, weight });
  text(892, 75, "Ten stories become fourteen", 43, "title");
  text(892, 123, "Three interruptions and a new ending", 26, "caption");
  rule([[54, 163], [1346, 163]]);
  for (const [x, label] of [[101, "2015"], [233, "2017"], [462, "Story"], [751, "Subject"], [1122, "Whose account?"]])
    text(x, 201, label, 19, "heading");
  let old = 0;
  const y = n => 240 + (n - 1) * 50;
  const additions = [5, 10, 12, 14];
  rows.forEach(([id, title, focus, note], i) => {
    const n = i + 1, at = y(n), fresh = additions.includes(n), tint = fresh ? "red" : "ink";
    if (!fresh) {
      text(101, at + 7, String(++old), 23);
      rule([[131, at], [202, at]], "ink", 0.9);
    } else {
      rule([[182, at - 14], [168, at], [182, at + 14]], "red", 4);
    }
    text(233, at + 7, String(n), fresh ? 29 : 23, "label", "middle", tint);
    const refs = [0, 1, 2, 3];
    if ([1, 4, 5, 7, 8, 10, 11, 12].includes(n)) refs.push(4);
    if (n === 6) refs.push(5);
    if ([10, 14].includes(n)) refs.push(6);
    spec.push({ mark: "card", id, name: n === 10 ? "No Other Troy · No Second Troy" : title, title,
      books: [R], shape: fresh ? "page" : "plain", box: [282, at - 21, 362, 42], tint, size: fresh ? 26 : 22,
      weight: fresh ? 2.8 : 1, ...ref("2017 · " + n + (fresh ? " · addition" : " · 2015 position " + old) + " · First Lines!", refs, note) });
    text(751, at + 6, focus, 19, "caption");
  });
  rule([[881, 219], [881, 920]], "ink");
  const margin = [
    [1, "A Rescue and Mercy", "Makin’s loss returns.", "A reader links the two stories."],
    [4, "Who watches Rike?", "A village witch, a reader says.", "Lawrence gives us fire and cries."],
    [6, "The new fifth story", "After night comes a silent barn", "in the light of a summer morning."],
    [9, "No Other Troy", "Makin climbs. A reader adds a siege.", "The index says No Second Troy."],
    [11, "Sim and the Nuban", "Sim now appears before The Secret.", "The Nuban returns in Escape."],
    [13, "A different prince", "Jalan’s story closes the 2017 book.", "Gomst closed the first collection."],
  ];
  for (const [n, heading, first, last] of margin) {
    text(1122, y(n) + 4, heading, 26, "title", "middle", n === 4 || n === 9 ? "red" : "teal");
    text(1122, y(n) + 33, first, 20, "caption");
    text(1122, y(n) + 57, last, 20, "caption");
  }
  return { ...base, id: companion + "-stories", name: "Four openings in the order", title: R, sources: urls,
    note: "Read down the two columns of numbers. Four spaces mark stories absent in 2015. Open any title for its first scene. The subject column follows the character index and author notes. The numbered order gives each story one place even when the index uses another name.",
    geography: { chart: "diagram", archetype: "board", cartouche: [232, 90], spec },
    books: [{ title: R, sources: urls, routes: [], limits: "The numbers describe the two collections. Lawrence supplies the openings. A reader supplies the village witch and siege. No Second Troy is an index spelling. The original omnibus wording remains open." }] };
}
write(contents());

const gardenUrl = "https://litres.com/book/mark-lawrence/prince-of-fools-63005360/read/";
const gardenBase = { ...base, title: Fools, sources: [gardenUrl] };
const gardenBook = routes => [{ title: Fools, sources: [gardenUrl], routes,
  limits: "HarperVoyager sample, opening chapters. Jal is Jalan Kendeth. The five riders belong to a memory. Jalan supplies both his motive and the praise he says he earned." }];

function garden() {
  const a = { bush: [191, 388], herbs: [485, 332], cry: [729, 285], barrel: [891, 254],
    roof: [1021, 202], wall: [1143, 144], street: [1290, 405] };
  const { stop, route, settlements, passages, roads } = paths(a);
  const step = (id, name, offset, label, where, note) => stop(id, name, offset, label, "Chapter 1 · " + where, [0], note,
    guide("The two pursuits", "garden-timeline", "event=" + id));
  const escape = route("jal", "Jalan’s escape", "Chapter 1 · before dawn", red,
    "The hound’s cry takes Jalan back two years. Keep following the garden path across the herbs to find the barrel he uses to get over the wall.", [
      step("bush", "Azalea", [0, 87], "A fall from the window", "Lisa’s room", "Jalan bolts the door against Alain DeVeer and jumps from Lisa’s window. He lands in a bush that smells sweeter than thorns."),
      step("herbs", "Herb garden", [0, 133], "A straight shortcut", "formal lawns", "Jalan cuts through the geometric beds. He still smells of the garden when he lands on the street."),
      step("cry", "The hound’s cry", [0, 181], "Five mounted pursuers", "memory of Scorron", "The sound brings back another run two years before. Five mounted men came after him then. He credits fear for the charge others took for courage."),
      step("barrel", "Rain barrel", [0, 124], "Back to the wall", "return from the memory", "The garden wall comes back into focus. Jalan vaults the barrel on his way up."),
      step("roof", "Shed roof", [0, 177], "A foothold", "gardener’s outbuilding", "The roof gives him the height he needs to jump for the top of the wall."),
      step("wall", "Garden wall", [0, -51], "Teeth at his heels", "the jump", "The hound has run in silence. Jalan barely clears it, hangs by his fingers and drops."),
      step("street", "Kings Way", [0, 61], "Rats scatter", "last lines", "Jal hears voices calling for the dog. He runs towards the palace of Vermillion, scattering rats and dungmen. In chapter 2 he says the guards still think of him as a hero."),
    ], [[[338, 360]], [[607, 309]], [[804, 270]], [[938, 208]], [[1080, 154]], [[1208, 205], [1238, 354]]]);
  escape.aliases = ["Jal", "Jalan Kendeth"];
  const plants = times(3, j => times(4, i => {
    const x = 359 + i * 124, y = 235 + 75 * j;
    return [shape([[x, y - 31], [x + 54, y], [x, y + 31], [x - 54, y]], "interior", "#609067", "diagonal"),
      shape([[x + 9, y - 33], [x + 61, y - 4], [x + 113, y - 33]], "interior", "#a7b55a", "cross")];
  }));
  const run = (x, y) => F.person(x, y, { scale: 5, pose: "run", tint: red });
  const scene = group(
    K.wall(51, 245, 91, 154), K.window(69, 259, 54, 76, { style: "flat", bars: false }),
    F.tree(193, 427, { kind: "bush", scale: 5 }), times(9, i => shape(ring(148 + i * 11, 397 - (i % 4) * 6, 4.8), "interior", "#c44a57")),
    plants, F.dog(579, 161, { scale: 5, gait: "gallop" }),
    times(3, i => stroke(arc(649, 125, 21 + i * 15, 29 + i * 11, -58, 56), 2.8)),
    F.barrel(890, 322, { scale: 6.5 }), K.wall(964, 223, 111, 101, { stuff: "timber" }),
    shape([[938, 218], [972, 201], [1069, 201], [1093, 218]], "roof", "#986041"),
    K.wall(1125, 155, 35, 270), shape(box(1116, 152, 53, 13), "masonry", "#bcaa8b"),
    pointer(roads[0].points), run(1002, 197),
    times(3, i => {
      const x = 1217 + i * 42, y = 424 + i % 2 * 8;
      return [line([[x - 34, y - 3], [x - 24, y - 1], [x - 17, y - 7], [x, y]], 1.5),
        steel([...arc(x, y, 12, 7, 180, 330, 8), [x + 17, y]]), steel(ring(x + 6, y - 7, 3))];
    }),
    // The inset is a recollection. No passage leaves the garden for it.
    shape(box(39, 555, 1322, 348), "interior", "#dbcea9"), frame(44, 560, 1312, 338, 1.1),
    times(5, i => F.rider(123 + i * 87, 759 + i % 2 * 54, { gait: "gallop", scale: 3.8, hat: "helmet",
      horseTint: i % 2 ? "#906944" : "#644c3c", tint: green })),
    times(10, i => F.rock(554 + 42 * i, 721 + (i % 3) * 42, { seed: 77 + i, w: 35 + i % 4 * 12, h: 30 + i * 3 })),
    run(827, 798), F.crowd(1199, 810, { scale: 4, w: 59, n: 7, rows: 2, pikes: true, tint: green }),
    pointer([[514, 779], [663, 758], [744, 798], [934, 809], [1087, 760]], green),
  );
  return { ...gardenBase, id: companion + "-garden", name: "The hound and the hero", anchors: a,
    note: "The upper line follows Jalan through the DeVeers’ garden. Below, the sound brings back a dash through a boulder field. The five riders belong to that earlier pursuit. The two sketches share a runner and no ground. Colours, bed arrangement, buildings, numbers in the battle and all distances are illustrative.",
    geography: { chart: "land", climate: "none", survey: true, cartouche: [230, 64], symbolScale: 1.6, panels: { y: [512] } },
    scene, land: { coast: [], roads }, passages,
    places: { settlements, regions: { "DeVeer garden": panel(30, 20, 1370, 512), "The border incident": panel(30, 512, 1370, 930) },
      titles: {
        "One sound, two escapes": emphasis(791, 59, 36), "The hound bays": caption(860, 128, 25),
        "Sage and thyme": caption(537, 187, 19), "Two years earlier · The border with Scorron": caption(700, 609, 28),
        "Five horsemen": caption(290, 862, 24), "Boulder field": caption(712, 862, 24),
        "He runs for his life": emphasis(899, 653, 26), "They see a hero": emphasis(1177, 862, 29),
      } }, books: gardenBook([escape]) };
}
write(garden());

function pursuit() {
  const events = [];
  function add(id, name, t, date, note, recalled = false) {
    const major = ["bush", "cry", "hero", "wall", "street"].includes(id);
    events.push({ id, name, t, order: events.length + 1, readingOrder: events.length + 1, date, major,
      track: recalled ? "fear" : "run", kind: major ? "revelation" : "milestone", books: [Fools],
      narrativeRole: recalled ? "flashback" : "main", ...ref("Chapter 1 · " + date, [0], note) });
  }
  add("blow", "The vase", 4, "Alain turns", "Jalan hits Alain from behind and runs when the blow fails to knock him out.");
  add("door", "Lisa’s door", 5, "The bolt", "Jalan slams the bolt home. The door shudders and he opts for the window.");
  add("bush", "Azalea", 6, "The landing", "The jump leaves him winded in a bush under Lisa’s window.");
  add("herbs", "Sage and thyme", 7, "The shortcut", "He runs straight through the herb beds.");
  add("cry", "A hound bays", 8, "Back at the house", "A sound behind the runner sets off the memory. Jalan makes a distinction between running well and running scared.");
  add("riders", "Five riders", 1, "Two years earlier", "Jalan leaves his men without orders and flees from a mounted patrol.", true);
  add("boulders", "Boulders", 2, "The border incident", "The ground helps a man on foot keep ahead of the horses. Jalan runs into the rear of a battle.", true);
  add("hero", "An accidental hero", 3, "The battle", "Jalan says terror made him swing his sword as he tried to escape. He claims others saw a brave attack.", true);
  add("barrel", "The barrel", 9, "Back in the garden", "The high wall tells us which pursuit we are in again. A rain barrel is the first step up.");
  add("roof", "The shed", 10, "The gardener’s roof", "From the outbuilding Jalan jumps for the top of the wall.");
  add("wall", "Teeth at his heels", 11, "The high wall", "The hound has nearly reached him in silence. It makes itself heard again once he is out of reach.");
  add("street", "Kings Way", 12, "Rats and dungmen", "The voices calling the dog in the garden send Jalan running again. The last pursuit in the chapter is the dawn at his back.");
  const tick = (t, label) => ({ t, label, major: true });
  const steps = [{ id: "step", mode: "linear", t0: 0, t1: 13 }];
  const eras = [["room", "The house", 0, 2.5], ["herbs", "Herb garden", 2.5, 5.5],
    ["border", "Two years earlier", 5.5, 8.5], ["climb", "The climb", 8.5, 11.5], ["street", "Street", 11.5, 13]]
    .map(([id, label, t0, t1]) => ({ id, label, t0, t1 }));
  return { ...gardenBase, id: companion + "-garden-timeline", name: "The chase inside the chase",
    note: "Read from left to right. The plunge at the sound of the hound takes us two years back. The climb out of the garden resumes the present run. Only the border incident earns Jalan a hero’s reputation.",
    geography: { chart: "timeline", archetype: "warp", calendar: "Prince of Fools · chapter 1", cartouche: [295, 38],
      chronology: {
        basis: "The hound’s cry in chapter 1 carries Jalan back two years to a flight through a boulder field. The DeVeers’ wall brings him back to the garden.",
        uncertainty: "Steps give the order of the telling across the page and the order of events up it. The gap of two years takes a single step. The account of his courage comes from Jalan.",
        travel: "The mounted pursuit ends in battle. The rain barrel, roof and wall belong to a different escape.", refs: [0],
      },
      warp: { mode: "narrative", readingScale: { unit: "passage", segments: steps, xLeft: 166, xRight: 1362 },
        storyScale: { unit: "sequence", segments: steps, yTop: 118, yBottom: 865 }, storyLabel: "Order of events",
        storyTicks: [tick(1, "Scorron"), tick(3, "Battle"), tick(5, "The house"), tick(8, "Hound"), tick(11, "The wall")] },
      axis: { label: "Order in chapter 1", ticks: eras.map(e => tick((e.t0 + e.t1) / 2, e.label)) },
      eras, tracks: [{ id: "fear", label: "Pursuit on horseback", kind: "thread", tint: green },
        { id: "run", label: "The hound", kind: "thread", tint: red }], events,
      links: [
        { from: "cry", to: "riders", kind: "retrograde", label: "Two years back", books: [Fools],
          ...ref("Chapter 1 · the hound", [0], "The hound is at the house. The horsemen ride on the border.") },
        { from: "hero", to: "barrel", kind: "time-jump", label: "Back to the wall", books: [Fools],
          ...ref("Chapter 1 · after the battle", [0], "Jalan has finished explaining his reputation. The wall still stands between him and Kings Way.") },
      ],
      annotations: [
        { at: [244, 228], width: 332, title: "What runs with him?",
          text: "Both times Jalan says he ran for his life. Only the earlier run put him in the middle of a battle." },
        { at: [992, 612], width: 326, title: "The hound falls silent",
          text: "On the other side of the wall he hears it again. This time there are voices calling it to the gate." },
      ] }, books: gardenBook([{ name: "Jalan’s telling", time: "Chapter 1", refs: [0], stops: events.map(e => e.name),
        note: "The hound sends Jalan into a memory. When we come back to the garden the dog has closed the gap." }]) };
}
write(pursuit());

function vault() {
  const urls = ["https://www.penguinrandomhouseretail.com/book/?isbn=9780425268810"];
  const top = 288, floor = 677, mid = 700, width = 230, left = mid - width / 2, right = mid + width / 2;
  const scale = 5, thickness = 16 * scale;
  const a = { shaft: [mid, 138], hatch: [mid, top], earth: [mid, floor - 30] };
  const { settlements, stop, route, passages } = paths(a);
  const fall = route("earth", "The fall of earth", "Prologue · the vault", green,
    "Follow the soil from the shaft to the floor. The black glass door has an eight-spoked wheel that Loki leaves alone. The door he opens is above their heads.", [
      stop("shaft", "Shaft", [38, 44], "A circle of sky", "Prologue · after the key turns upward", [0],
        "A long vertical opening reveals blue sky. We see it from below. Loki’s account of people arriving from the east remains a claim."),
      stop("hatch", "Ceiling hatch", [151, 55], "The hidden door", "Prologue · Kelem’s answer and Loki’s gesture", [0],
        "Loki finds the black door first and leaves its wheel untouched. In the revealed vault he looks up. Kelem claims the world is poisoned. Loki raises the key and the great steel hatch swings inward."),
      stop("earth", "Living soil", [0, 68], "Something grows", "Prologue · Kelem on his knees", [0],
        "Green shoots, worms and bugs arrive with the dirt. A small patch supports life. The rest of the surface and the destination of Snorri’s search remain outside this view."),
    ], [[[mid, 220]], [[mid, 468]]]);
  // Unroll the perimeter, leaving a gap for the vertical cut. The wheel
  // belongs to the black door in its first appearance, before the room changes.
  const gates = times(13, i => {
    const x = i < 6 ? 82 + i * 78 : 846 + (i - 6) * 78;
    const dark = i === 4;
    return [K.arch(x - 34, floor - 198, 68, 198, { tint: "#c2c8bd", kind: "metal" }),
      K.arch(x - 27, floor - 191, 54, 191, { tint: dark ? "#22252b" : "#addad7", kind: dark ? "metal" : "interior" }),
      dark ? [
        shape(ring(x, floor - 103, 24), "metal", "#9f956a"),
        times(8, k => {
          const angle = k * Math.PI / 4;
          return stroke([[x, floor - 103], [x + 24 * Math.cos(angle), floor - 103 + 24 * Math.sin(angle)]], 3);
        }),
      ] : times(4, j => line([[x - 18 + j * 8, floor - 48], [x - 7 + j * 8, floor - 152]], 1, "shaft", 1.6))];
  });
  const sprout = (x, y, size) => place(group(
    stroke([[0, 0], [0, -30]], 3),
    [-1, 1].map(s => shape([[0, -9], [s * 19, -12], [s * 30, -32], [s * 12, -28]], "interior", green)),
    shape([[0, -21], [-6, -36], [2, -51], [7, -36]], "interior", "#70a141"),
  ), x, y, { scale: size });
  const worm = (x, y, scale) => place(shape(ribbon(smooth([[-54, 5], [-20, -21], [20, 7], [53, -11]]), 13, 9), "roof", "#bc7265"), x, y, { scale });
  const bug = (x, y, scale) => place(group(
    times(3, i => stroke([[-29 + 19 * i, -21], [-12 + 12 * i, 0], [-29 + 19 * i, 21]], 3)),
    steel(ring(-8, 0, 17, 12)), steel(ring(13, 0, 7)),
    stroke([[26, -14], [16, 0], [26, 14]], 2)), x, y, { scale });
  const rnd = dice(43);
  const scene = group(
    // The two faces of the shaft bound a blue opening, viewed from below.
    shape(box(31, top, 1338, floor - top), "cutaway", "#cad5cc"),
    shape(box(31, 223, left - 31, top - 223), "masonry", "#8c887e", "diagonal"),
    shape(box(right, 223, 1369 - right, top - 223), "masonry", "#8c887e", "diagonal"),
    shape(box(left, 88, width, top - 88), "interior", "#b1d7d8"),
    [left, right].map(x => shape(box(x - 12, 88, 24, top - 88), "metal", "#999686")),
    shape(ring(mid, 88, width / 2 + 11, 48, 40), "metal", "#949b90"),
    shape(ring(mid, 88, width / 2 - 4, 39, 40), "interior", "#53a9c3"),
    times(3, i => line(arc(mid, top, width / 2, 21 + i * 6, 180, 360, 16), 1.9)),
    place(group(steel(box(-thickness, 0, thickness, width), "#889a9e"),
      steel(box(-15, 0, 15, width), "#c0ced0"), steel(ring(-8, 4, 15), "#5b5248")),
    left, top, { turn: 10 }),
    gates, F.person(521, floor, { scale, pose: "point", tint: red }),
    F.person(842, floor, { scale, pose: "kneel", dress: "robe", flip: true, tint: "#9a5f3b" }),
    shape(box(31, floor, 1338, 57), "foundation", "#a3a18b", "diagonal"),
    times(65, i => {
      const y = rnd(top + 10, floor - 53), x = mid + (i % 2 ? 1 : -1) * rnd(22, 75);
      return steel(ring(x, y, rnd(1.6, 6), rnd(2, 11), 5), "#815d3c");
    }),
    pointer([a.shaft, a.hatch, a.earth], green, 0.86),
    shape(K.rough([[549, floor], [663, floor - 42], [768, floor - 35], [819, floor]], { amp: 6 }), "foundation", "#87603d"),
    sprout(646, floor - 33, 0.65), sprout(755, floor - 34, 0.55), worm(736, floor - 19, 0.28), bug(780, floor - 12, 0.34),
    // Enlarged sample, separated from the floor.
    sprout(484, 846, 1.63), worm(783, 819, 1.3), bug(1083, 819, 1.43),
  );
  return { ...base, title: Key, id: companion + "-vault", name: "The door overhead", sources: urls,
    anchors: a, geography: { chart: "elevation", cartouche: [252, 75], horizon: 958, scale: { label: "A cut through the vault" } },
    note: "Loki leaves the black wheel untouched. He opens the door overhead. The cut unfolds the thirteen arches into a row around the falling soil. One dark arch carries the wheel from the earlier glimpse of the black door. The hatch is as thick as a man is tall. Its hinge side, the rest of the proportions, the colours and the arrangement of figures are imagined. Below the floor three details are enlarged.",
    scene, passages, places: { settlements, titles: {
      "Kelem says the world is poisoned": emphasis(1103, 106, 28), "Loki looks up": caption(1103, 160, 26),
      "One wheel stays still": caption(239, 378, 29), "Thirteen arches": caption(1101, 377, 28),
      "Twelve shine, one stays black": caption(1101, 421, 20), "Loki": caption(514, 553, 20),
      "Kelem": caption(861, 569, 20), "On the floor": emphasis(210, 828, 31),
      "Green shoots": caption(484, 892, 26), "Worms": caption(783, 892, 26), "Bugs": caption(1083, 892, 26),
    }, regions: { "The shaft": panel(430, 24, 955, 524), "Vault and floor": panel(25, 252, 1375, 927) } },
    books: [{ title: Key, sources: urls, routes: [fall],
      limits: "The Ace prologue and synopsis. Loki’s warning about the black door and his report of resettlement remain his claims. Snorri seeks a door to Death in the synopsis. The prologue gives him no route through this vault." }] };
}
write(vault());

// A bearing, a distance and a duration cannot be plotted on one ruler.
// Wheel 1. From the crest Jalan sees part of the caravan first. On the
// descent he can make out the cloth bales, the pairs of jars and the riders.
function camel(tint, cloth, stride, rider) {
  const leg = (x, far) => {
    const foot = x + (far ? -stride : stride), knee = x + (x < 0 ? -7 : 3) + (foot - x) / 3;
    return group(steel(ribbon([[x, -53], [knee, -29], [foot, -3]], 9, 2.5), far ? K.shade(tint, 0.58) : tint),
      steel([[foot - 2, -5], [foot + 3, -5], [foot + 7, 0], [foot - 2, 0]], "#493423"));
  };
  const jar = x => group(
    steel(smooth([[x - 3, -57], [x - 7, -50], [x, -16], [x + 7, -50], [x + 3, -57]], 6), "#c16f39"),
    shape(box(x - 4, -60, 8, 4), "interior", "#f4d18c"), stroke([[x - 6, -44], [x + 6, -44]], 1.5));
  const load = group(
    shape(box(-21, -98, 42, 16), "interior", cloth), shape(box(-25, -84, 50, 17), "interior", "#e9bb6b"),
    [-13, 13].map(x => stroke([[x, -98], [x - 1, -84], [x, -60]], 2)), jar(-8), jar(8));
  return group(leg(-22, true), leg(23, true),
    steel(ribbon(smooth([[-31, -63], [-41, -52], [-39, -41], [-43, -30]], 6), 3, 1), "#5c3923"),
    steel(smooth([[-32, -46], [-32, -63], [-17, -73], [-2, -88], [12, -82], [26, -66], [38, -64],
      [48, -76], [49, -99], [57, -108], [70, -105], [80, -97], [75, -92], [61, -95], [61, -75],
      [55, -56], [41, -46], [25, -45], [0, -39]], 5, true), tint),
    steel([[53, -101], [48, -112], [59, -106]], tint), steel(ring(63, -103, 1.6, 1.6, 6), "#372719"),
    stroke([[73, -103], [69, -94], [58, -96]], 1.4),
    leg(-24, false), leg(24, false),
    shape([[-21, -73], [19, -76], [20, -41], [-19, -38]], "roof", cloth),
    stroke([[-18, -43], [18, -46]], 1.7),
    rider ? group(F.person(1, -83, { pose: "ride", scale: 5.3, tint: rider, hat: "turban", hatTint: rider }),
      stroke(smooth([[19, -97], [41, -86], [70, -94]]), 1.2)) : load);
}

// The caravan vignette shares a ground line with the camels' feet. The
// compass below it is centred where the caravan finds Jalan.
function camelTrain() {
  const sand = smooth([[441, 195], [568, 177], [743, 201], [909, 211], [1115, 177], [1337, 218]], 16);
  const beast = (x, scale, ...args) => {
    const y = at => K.heightAt(sand, at);
    const turn = Math.atan((y(x + 27) - y(x - 27)) / 54) * 180 / Math.PI;
    return place(camel(...args), x, y(x), { scale, turn });
  };
  return group(K.sun(1262, 97, 33, "#e69342"),
    shape([...sand, ...smooth([[1219, 211], [1114, 203], [891, 241], [703, 211], [546, 190]], 16)],
      "interior", "#db9b56"),
    stroke(sand, 1.8),
    beast(505, 0.72, "#a55b31", green, 10), beast(634, 0.84, "#d8944c", red, -14),
    beast(788, 0.94, "#b26a3b", gold, 11, "#a9cece"), beast(958, 1, "#d69950", green, -15),
    beast(1120, 0.93, "#a35e33", red, 14, "#fff1d1"));
}

function desert() {
  const urls = ["https://www.penguinrandomhouseretail.com/book/?isbn=9780425268834"];
  const a = { meeting: [640, 438], east: [936, 438], camp: [1216, 438] };
  const { stop, route, settlements, passages, roads } = paths(a);
  const turn = route("malik", "Malik’s caravan", "Chapter 1 · the Sahar", red,
    "Jalan warns the sheik. Malik keeps the caravan moving, away from the oasis and east towards a place where Tahnoon says time runs differently.", [
      stop("meeting", "Meeting point", [0, 191], "The plan changes", "Chapter 1 · Sheik Malik raises his arm", [0],
        "In the valley Jalan sees at least a hundred camels. He interrupts the order to make camp. Malik later puts their intended oasis three miles west of the meeting point and Hamada two days south."),
      stop("east", "Eastward", [0, -56], "An unexpected bearing", "Chapter 1 · a mile after Malik gives the bearings", [0],
        "Jalan notices that the caravan is heading east. Malik credits Tahnoon with the idea. A place where time runs differently might let them put more ground between themselves and danger."),
      stop("camp", "Night camp", [0, 65], "The night comes early", "Chapter 1 · the halt and the sheep", [0],
        "Evening comes sooner than Jalan expects. They ride far into the night before pitching tents. The fires use stored camel dung. The early dark gives no measure of time gained."),
    ], [[[792, 438]], [[1080, 438]]]);
  const [cx, cy] = a.meeting;
  const hollow = (x, y) => group(shape(ring(x, y, 28, 28, 36), "interior", "#eed8ae"),
    stroke(arc(x, y, 28, 28, 0, 360, 36), 4), stroke(arc(x, y, 20, 20, 0, 360, 36), 1.75));
  // Prologue and chapter 1. A valley between curved sand crests, with
  // neither an alpine spine nor a watercourse for Tahnoon's "river".
  const hills = [
    [[74, 296], [153, 270], [217, 268], [277, 289]],
    [[370, 345], [408, 276], [465, 250], [528, 262]],
    [[397, 566], [454, 526], [467, 474]],
    [[63, 660], [154, 591], [222, 578], [294, 603], [332, 645]],
    [[80, 745], [187, 702], [278, 705], [386, 743], [433, 790]],
    [[191, 852], [312, 830], [404, 852], [483, 891]],
    [[733, 675], [779, 606], [831, 580], [907, 572], [1009, 598]],
    [[1089, 580], [1161, 567], [1261, 581], [1324, 620]],
  ];
  const scene = group(
    camelTrain(),
    // Four cardinal marks at the centre, one dark arrow and two open points.
    times(24, i => place(stroke([[0, -148], [0, i % 3 ? -137 : -127]], i % 3 ? 1.3 : 3.8), cx, cy, { turn: 15 * i })),
    [114, 120].map(radius => stroke(arc(cx, cy, radius, radius, 0, 360, 55))),
    times(8, i => place(group(
      shape([[0, -87], [0, 0], [-15, -15]], "metal", i % 2 ? "#b58340" : green),
      shape([[0, -87], [0, 0], [15, -15]], "interior", "#efe0ae"),
    ), cx, cy, { turn: 45 * i, scale: i % 2 ? 0.65 : 1 })),
    hollow(212, cy), hollow(cx, 777),
    pointer(roads[0].points, red, 1.9), steel(ring(cx, cy, 14), red),
    B.tent(1285, 375, { scale: 3.3, tint: "#eed094", stripe: green }),
    B.tent(1216, 398, { scale: 4, tint: "#daab62", stripe: red }), F.fire(1121, 393, { scale: 4.5 }),
    // The recessed caption is second-hand counsel. No stream is drawn.
    frame(855, 639, 471, 213, 1.8), frame(861, 645, 459, 201, 0.7),
  );
  return { ...base, title: Wheel, id: companion + "-caravan", name: "The turn to the east", anchors: a, sources: urls,
    note: "The open circles mark two places Malik mentions. The arrow alone shows the journey. Use the compass for direction only. Three miles west and two days south give different kinds of distance. Jalan first sees the caravan between two dunes. The sketch shows a few camels and imagines the dunes’ shapes, spacing and colours. The night camp fixes the order of events, with no measured position.",
    geography: { chart: "land", cartouche: [232, 85], climate: "none", symbolScale: 1.7, scale: { label: "Bearings only" } },
    // Carry the desert beyond the page so the relief's feathered edge stays outside the frame.
    scene, land: { coast: [], roads, hills, deserts: [box(-64, -64, 1528, 1088)] }, passages, places: { settlements,
      titles: {
        "The Sahar": caption(888, 58, 30), "North": caption(cx, 267, 21),
        "The abandoned stop": caption(212, 337, 23), "Oasis": emphasis(212, 384, 36),
        "Three miles west": caption(212, 511, 27), "Hamada": emphasis(cx, 720, 35), "Two days south": caption(cx, 859, 28),
        "Malik leads them east": emphasis(945, 317, 32), "Dusk comes early": caption(943, 502, 25),
        "Tahnoon’s advice": caption(1090, 692, 21), "A river of time": emphasis(1090, 741, 33),
        "Malik hopes to outrun danger.": caption(1090, 787, 22), "Jalan cannot tell if they crossed.": caption(1090, 822, 21),
      } },
    books: [{ title: Wheel, sources: urls, routes: [turn],
      limits: "The Ace excerpt, prologue and chapter 1. The intended stops stay outside the route. Malik relays Tahnoon’s advice. Early dusk neither confirms a crossing nor tells us how long they rode." }] };
}
write(desert());

// Chapters 2–3 contrast a reputation that helps Jal at the palace gate
// with a family rank that wins him no special treatment at the throne room.
function redMarch() {
  const family = tree({ rows: [203, 441, 714], left: 312, right: 1269, gap: 126 });
  function member(id, generation, name, epithet, locator, note, major = false) {
    family.person(id, generation, name, epithet, { house: "march", size: 18, w: 218, h: 80, solid: major, major,
      ...ref(locator, [0], note) });
  }
  member("queen", 0, "Red Queen", "Jalan’s grandmother", "Chapter 2 · the Roma Hall and chapter 3 · audience",
    "The queen’s third son is Jalan’s father. The order in which she might choose a successor is her own affair, by Jalan’s account.", true);
  member("sister", 0, "Silent Sister", "Beside the throne", "Chapter 3 · the memory of naming day",
    "Jalan remembers seeing the old woman beside his grandmother on his fifth birthday. He doubts his brothers can see her. He calls her his grandmother’s silent sister.");
  member("father", 1, "The cardinal", "Third son of the queen", "Chapter 2 · the Roma Hall and Bishop James",
    "His position brings the cardinal the Roma Hall. His own third son complains of how little comes his way.");
  member("martus", 2, "Martus", "Elder brother", "Chapters 2–3 · summons and audience",
    "Martus and Darin have already left for the throne room by the time Jalan returns from the DeVeers’ garden.");
  member("darin", 2, "Darin", "Elder brother", "Chapter 3 · Jalan’s name day",
    "Darin was nine at Jalan’s naming. Jalan recalls his brother asking who it was that he could see beside the queen.");
  member("jal", 2, "Jalan Kendeth", "Third son in his turn", "Chapter 2 · Surgeons’ Gate and chapter 3 · the doors",
    "The prince believes the gatekeepers remember him as a hero. He has had less luck with the queen’s own guards. At the audience he tries to disappear between his brothers.", true);
  family.link("queen", "sister", "kin", { label: "Sisters", pinLabel: true, note: "Chapter 3 · Jalan identifies his grandmother’s companion." });
  family.link("queen", "father", "parent", { note: "Chapter 2 · Jalan describes the grant of the Roma Hall to his father." });
  for (const child of ["martus", "darin", "jal"]) family.link("father", child, "parent",
    { note: "Chapters 2–3 · Jalan names his two elder brothers and counts himself as their father’s third son." });
  const { nodes, edges, unions, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  // Centre each parent over the three sons while keeping the two sisters adjacent.
  const position = Object.fromEntries(nodes.map(n => [n.id, n.at]));
  const middle = position.darin[0];
  position.queen[0] = position.father[0] = middle;
  position.sister[0] = middle + 344;
  const marks = [
    lettering(289, 136, "Surgeons’ Gate", 38), lettering(289, 198, "Jal knows the guards by name.", 27, true),
    lettering(289, 242, "They know a hero.", 26, true),
    ...illustration(B.gatehouse(289, 593, { scale: 4.8, shut: false }), "card"),
    lettering(1136, 419, "The throne room", 28), lettering(1136, 463, "The queen’s guards", 22, true),
    lettering(1136, 498, "are harder to impress.", 22, true),
    lettering(702, 863, "A hero at the gate, the little brother at court", 40),
  ];
  return { ...gardenBase, id: companion + "-garden-kin", name: "Two third sons", note: "Jalan’s story about the battle has a use when he gets home. The guards at the palace gate know his reputation. With his grandmother’s guards and among her grandchildren he finds his title less help. Only this branch of the family appears here. The side-by-side brothers are grouped by generation, without assigning precedence between Martus and Darin. The gate is imagined.",
    geography: { chart: "genealogy", cartouche: [700, 53], nodes, edges, unions,
      houses: [{ id: "march", name: "Red March", color: red }], bands: [
        { id: "women", kind: "generation", label: "At the throne", left: 526, right: 1339, top: 107, bottom: 292 },
        { id: "brothers", kind: "generation", label: "The cardinal’s sons", left: 269, right: 1344, top: 618, bottom: 794 },
      ],
      vignettes: [{ name: "Two sets of guards", ...ref("Chapters 2–3 · Surgeons’ Gate and the doors to the throne room", [0],
        "Jalan tips the gatekeeper and counts on his reputation. At the doors of the throne room his grandmother’s guards give him a cold reception."), marks }] },
    books: gardenBook([]) };
}
write(redMarch());

// The seven paragraphs are the continuous excerpt above the divider in
// Lawrence’s post. The gate frames the turn from a general rule to “yours”.
function solomon() {
  const title = "Solomon", spec = [];
  const urls = ["https://www.marklawrence.buzz/2022/10/critiquing-my-own-first-pages-solomon.html"];
  const claim = (id, name, paragraph, note) => ({ id, name, books: [title],
    ...ref("Solomon · first page · paragraph " + paragraph, [0], note) });
  const words = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (points, tint = "ink", weight = 1.6) => spec.push({ mark: "rule", points, tint, weight });
  const face = (points, fill, tint = "ink", weight = 2) =>
    spec.push({ mark: "shape", path: pathOf(points), fill, tint, weight });

  words(894, 81, "What makes the dilemma Jorg’s?", 52, "title");
  words(894, 127, "The first page of Solomon", 27, "caption");
  rule([[53, 169], [1347, 169]]);
  // A mountain behind the gate recalls the terrain of paragraphs 4–5.
  // These silhouettes illustrate comparisons, without locating the speakers.
  face(ring(700, 345, 126, 126, 64), "gold", "gold");
  for (const [ridge, tint] of [
    [[[453, 435], [545, 299], [582, 333], [680, 239], [759, 343], [825, 276], [947, 435]], "ink"],
    [[[453, 435], [564, 347], [623, 370], [712, 309], [770, 364], [860, 338], [947, 435]], "teal"],
  ]) face(K.rough(ridge, { seed: 41, closed: false, amp: 8 }), tint, tint);
  face([[620, 311], [680, 239], [728, 308], [692, 288], [681, 301], [663, 282]], "paper");
  const merlons = (x, y, width, n) => face(K.battlement(x, y, width, { h: 19, n }).structures[0].points, "ink");
  face(box(510, 406, 380, 315), "ink");
  merlons(510, 406, 380, 10);
  face(box(510, 414, 380, 12), "gold");
  const arch = r => [[700 - r, 721], ...arc(700, 613, r, r, 180, 360, 45), [700 + r, 721]];
  face(arch(162), "teal");
  face(arch(137), "paper", "ink", 3);
  for (let i = 1; i < 15; i++) {
    const a = Math.PI * i / 15;
    rule([137, 162].map(r => [700 + Math.round(r * Math.cos(a)), 613 - Math.round(r * Math.sin(a))]));
  }
  for (const x of [484, 916]) {
    face(box(x - 47, 350, 94, 371), "paper");
    face(box(x + 22, 350, 25, 371), "ink");
    merlons(x - 55, 342, 110, 4);
    face(box(x - 55, 346, 110, 17), "gold");
    for (const y of [383, 527]) {
      face(K.opening(x - 27, y, 33, 86, "pointed"), "teal", "teal");
      face(K.opening(x - 19, y + 16, 17, 60, "pointed"), "ink");
      face(box(x - 36, y + 86, 51, 7), "gold");
    }
    for (const y of [492, 655]) face(box(x - 50, y, 100, 11), "ink");
    face(box(x - 57, 697, 114, 25), "teal");
    rule([[x, 341], [x, 217]], "ink", 3);
    face([[x, 224], [x + 77, 242], [x + 40, 252], [x + 62, 276], [x, 261]], "red", "red");
  }

  const passage = (n, id, name, a, b, note) => {
    const x = n < 4 ? 230 : 1170, y = 264 + (n - 1) % 3 * 176;
    const tint = n < 4 ? "red" : "teal";
    words(x, y - 37, String(n), 23, "heading", tint);
    for (const sign of [-1, 1]) rule([[x + sign * 105, y - 44], [x + sign * 26, y - 44]], tint);
    spec.push({ mark: "card", ...claim(id, name, n, note), title: name, box: [x - 174, y - 25, 348, 53],
      size: 34, shape: "plain" });
    words(x, y + 61, a, 25, "caption");
    words(x, y + 93, b, 25, "caption");
  };
  passage(1, "rule", "Dividing a baby", "Most see no good reason.", "Jorg leaves room for one.",
    "Jorg thinks most people would rule out dividing a baby under any circumstances. He rules it out only in the absence of a good reason.");
  passage(2, "comma", "A single comma", "How much can it hide?", "All of hell, Jorg says.",
    "The familiar devil in the details gives way to a whole hell concealed by punctuation. Jorg has just asked us to notice a change of wording.");
  passage(3, "heroes", "What stops a hero?", "A moral dilemma.", "Jorg often misses his.",
    "Gilgamesh and Superman belong to ancient literature for Jorg. He declines to call himself a hero. His usual way past a moral difficulty is to overlook it.");
  passage(4, "slopes", "A steep kingdom", "The road made morals easy.", "Ruling brings rocky slopes.",
    "Jorg contrasts the level moral ground of life with the brothers and the peaks and gorges of his tiny realm. He places his accession in his fourteenth year.");
  passage(5, "books", "His uncle’s books", "The mountains look still.", "The books tell of a struggle.",
    "Jorg attributes the story of fire demons at work underground to books in the castle library. Human lives are too short to register the upheaval, he says.");
  passage(6, "stamp", "A postage stamp", "The phrase survives.", "The object puzzles him.",
    "Jorg can guess the size of a stamp because he knows what the phrase means. A closer look at the books will have to wait.");

  words(700, 559, "7", 23, "heading", "red");
  words(700, 601, "Makin reports", 27, "caption");
  spec.push({ mark: "card", ...claim("yours", "The word “yours”", 7,
    "Makin reports a claim that the baby is Jorg’s. His word “yours” makes the dilemma personal, but gives us no proof of parentage."),
    box: [591, 618, 218, 82], title: "“yours”", shape: "box", line: "dashed", weight: 3.5, tint: "red", size: 60 });
  spec.push({ mark: "card", ...claim("threat", "The threat at the gates", 7,
    "Makin reports what the speakers intend to do before the gates. The excerpt ends here. We have yet to hear Jorg’s answer or see anyone carry out the threat."),
    box: [414, 778, 572, 78], title: "A threat before the gates", shape: "box", line: "dashed", weight: 2.4, tint: "red", size: 38 });
  spec.push({ mark: "link", ...claim("warning", "Two parts of one report", 7,
    "In a single sentence Makin passes on a claim and warns of a threat. The gates belong to the threat. The page gives no position for the speakers."),
    from: "yours", to: "threat", weight: 3, tint: "red", line: "dashed" });
  words(700, 911, "Makin’s words leave the baby’s paternity open.", 30, "caption");
  for (const x of [71, 1032]) {
    rule([[x, 817], [x + 297, 817]], "red");
    face(ring(x + 148, 817, 12, 12, 4), "gold", "red");
  }
  return { ...base, title, id: companion + "-solomon", name: "A claim at the gates", sources: urls,
    note: "Read paragraphs one to three on the left and four to six on the right. The arch holds the seventh, when Lord Makin interrupts. Broken outlines mark the words he reports. The gate and peaks are imagined. The page gives no view of a child.",
    geography: { chart: "diagram", archetype: "board", cartouche: [229, 93], spec },
    books: [{ title, sources: urls, routes: [], limits: "Lawrence’s first page, printed above his commentary on 18 October 2022. Makin’s warning leaves the claim and the outcome open." }] };
}
write(solomon());
