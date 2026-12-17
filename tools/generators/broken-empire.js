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
const foolsAce = "https://penguinrandomhousehighereducation.com/book/?isbn=9781101630938";
const wheelAce = "https://www.penguinrandomhouseretail.com/book/?isbn=9780425268834";
const wheelText = "https://litres.com/book/mark-lawrence/the-wheel-of-osheim-63005435/read/";
const redBooks = "https://www.penguinrandomhouse.com/series/BPM/the-red-queens-war/";
const keyText = "https://penguinrandomhousehighereducation.com/book/?isbn=9781101630945";

const keyHarper = "https://litres.com/book/mark-lawrence/the-liar-s-key-63005390/read/";
const otherFools = "https://litres.com/book/mark-lawrence/prince-of-fools-42423506/read/";
const otherWheel = "https://litres.com/book/mark-lawrence/the-wheel-of-osheim-42421274/read/";

// Fit the existing scene into a larger collection of episodes. The scene,
// settlements and passage bends must move together. Each inset has its own
// scale and intentionally has no road to another time or point of view.
function fitScene(scene, anchors, settlements, passages, k, x, y, roads = []) {
  const move = ([u, v]) => [K.round(x + u * k), K.round(y + v * k)];
  const scaled = place(scene, x, y, { scale: k });
  for (const at of Object.values(anchors)) at.splice(0, 2, ...move(at));
  for (const s of Object.values(settlements)) s.offset = s.offset.map(d => K.round(d * k));
  for (const p of passages) p.via = p.via.map(move);
  const stops = new Set(Object.values(anchors));
  for (const road of roads) road.points = road.points.map(p => stops.has(p) ? p : move(p));
  return scaled;
}

function atlasPanels(anchors, settlements, stop, route) {
  const titles = {}, regions = {}, art = [];
  function episode(x, y, k, id, name, time, tint, note, points, refs, sketch, w = 520, h = 215) {
    regions[name] = panel(x, y, x + w * k, y + h * k);
    const scenes = points.map(([dx, dy, placeName, locator, text, zoom = 2.3, source], i) => {
      const key = id + "-" + (i + 1);
      anchors[key] = [K.round(x + dx * k), K.round(y + dy * k)];
      const step = stop(key, placeName, [0, zoom === 1 ? Math.round((189 - dy) * k) : i % 2 ? -21 : 22], placeName, locator, source || refs, text);
      Object.assign(settlements[placeName], { major: zoom === 1, minZoom: zoom });
      return step;
    });
    const bends = scenes.slice(1).map((s, i) => {
      const [u, v] = anchors[scenes[i].key], [a, b] = anchors[s.key];
      return [[K.round((u + a) / 2), K.round((v + b) / 2)]];
    });
    const trip = route(id, name, time, tint, note, scenes, bends);
    if (sketch) {
      titles[name] = emphasis(x + k * w / 2, y + 28 * k, k * 22);
      art.push(place(group(frame(0, 0, w, h, 1.2), sketch,
        pointer(points.map(([u, v]) => [u, v]), tint, 0.51)), x, y, { scale: k }));
    }
    return trip;
  }
  return { titles, regions, art, episode };
}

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
  "https://litres.com/book/mark-lawrence/the-complete-broken-empire-trilogy-prince-of-thorns-king-of-39794705/read/",
  "https://litres.com/book/mark-lawrence/road-brothers-39806897/read/",
  "https://penguinrandomhousehighereducation.com/book/?isbn=9781101624937",
  "https://www.marklawrence.buzz/2013/06/the-broken-empire-time-lines.html?m=1",
];
const trilogy = { ...base, title: "The Broken Empire", sources };
const limits = [
  "Opening chapters, A Rescue and Lawrence’s recap in Emperor of Thorns. Jorg tells us who recognized Gomst. No one takes a poll of the brothers.",
  "Prologue, journal and chapter 1, with spoilers from Lawrence’s recap in Emperor of Thorns. The recital of a burial plan stops before the burial. Katherine’s fate remains open.",
  "Opening, camp and recap. Jorg speaks to Coddin as though all seven votes are his. We hear Makin discuss his price, without hearing him pledge his vote.",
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
      stop("church", "Mabberton", [0, 38], "Smoke behind them", "Chapters 1–2 · church and inn. Lawrence · anniversary opening", [0, 5],
        "At thirteen Jorg has given himself until fifteen to be king. The argument begins over payment. Then Gemt worries that the smoke from the burning inn will betray the brothers. Jorg expects it to discourage pursuit."),
      stop("road", "Lich Road", [0, 38], "A straight road", "Chapters 2–3 · Gemt and Rike, then Makin’s report", [0],
        "Gemt names Wennith on the Horse Coast. Rike names the road. The level paving through the marsh confirms Rike’s answer. Makin rides ahead and reports two prisoners alive in four cages."),
      stop("cages", "The gibbet", [0, 38], "Gomst hears his name", "Chapter 3 · Plutarch and the salute", [0],
        "Jorg rides ahead on Gerrod. Later the caged man taunts him over his book. Jorg has already placed Gomst by his accent. He brushes back his hair and Gomst stammers over a title. Jorg supplies his full name. Makin salutes as Captain Bortha.",
        guide("Who speaks first?", "voices", "item=gomst")),
    ], [[[528, 245]], [[768, 245]]]);
  const king = route("dawn", "The walk at dawn", "Chapter 1 · wedding day", green,
    "During the night, Jorg sees three valleys by the light of Arrow’s fires. Follow the short walk that begins at daybreak, when Makin joins him.", [
      stop("chamber", "Chamber door", [0, 39], "Bread at first light", "Chapter 1 · the vigil to the page with bread. Publisher’s summary", [2, 3],
        "At eighteen Jorg spends his wedding vigil with the thorned box. By morning he is dressed and takes hot bread at his door. His page waits there each morning.",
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
    B.church(a.church[0], 221, { scale: 0.79, spire: false }),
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
  const main = fitScene(scene, a, settlements, passages, 0.57, 14, 98, roads);
  const { titles, regions, art, episode } = atlasPanels(a, settlements, stop, route);
  const rescue = episode(837, 28, 1, "fire", "Makin in the Healing Hall", "A Rescue · after the ambush", red,
    "A week after the attack on the carriage Makin learns the prince is still in the burning hall. The building was once a family church.", [
      [57, 146, "Barracks", "A Rescue · Aubrek", "A new recruit wakes Makin with the news of a fire.", 1],
      [118, 154, "Castle yard", "A Rescue · the glow", "The siege bell has stayed silent. Makin orders buckets from the East Well but runs to the hall himself."],
      [184, 119, "Hall wall", "A Rescue · Friar Glenn", "The heat stops him just short of the wall. He asks the friar whether Jorg is inside."],
      [265, 136, "Rear door", "A Rescue · choir loft", "He runs around the building to the door once used to reach the loft. Smoke nearly drives him back.", 1],
      [333, 152, "Short corridor", "A Rescue · the smoke", "Inside, Makin follows a short passage to the great hall. He can breathe only near the floor."],
      [395, 131, "Pallets", "A Rescue · the search", "Bedding lies overturned among the pallets. A bundle in the smoke proves to be an orderly."],
      [458, 149, "Great hearth", "A Rescue · Cerys", "Makin sees the boy from floor level and drags him towards safety. His next clear memory is back at the barracks.", 1],
    ], [7], [B.house(65, 138, { scale: 1.6 }), B.church(227, 111, { spire: false, scale: 1.15 }), F.fire(208, 87, { scale: 3 }), F.bed(412, 123, { sleeper: true, scale: 3 })]);
  const cells = episode(837, 260, 1, "cells", "The Nuban takes the keys", "Prince · chapters 12–13", green,
    "From a visit to the condemned to an escape with them. Jorg and Lundist hear the screams before seeing the prisoner.", [
      [57, 83, "Iron door", "Prince 12 · the tutor’s doubt", "Lundist hesitates. Jorg brushes past him to demand entry to the dungeons.", 1],
      [133, 126, "Warder", "Prince 12 · the keys", "The door swings inward. Jorg draws his dagger and gets past the man who answered."],
      [211, 151, "Dungeon passage", "Prince 12 · the scream", "The noise recalls his mother’s suffering. Jorg shakes free from Lundist and runs towards it."],
      [267, 139, "Torchlit room", "Prince 12 · the entrance", "He sees cell doors on three sides of a wide chamber.", 1],
      [331, 122, "The Nuban", "Prince 12 · the centre", "Two men are torturing the prisoner. Jorg asks why and studies the marks on his skin."],
      [389, 149, "Left cell", "Prince 13 · Berrec’s keys", "The Nuban takes the keys and moves towards the cell on Jorg’s left. The boy moves with him."],
      [458, 128, "Exit corridor", "Prince 13 · Price goes first", "The Nuban suggests he stay. Jorg steps over Lundist and follows the freed men.", 1],
    ], [6], [K.wall(30, 95, 100, 58), times(4, i => K.window(177 + i * 64, 59, 36, 44, { bars: true })), F.person(455, 125, { scale: 4.6, tint: green })]);
  const castle = episode(837, 492, 1, "return", "The prince comes home", "Prince · chapter 14", red,
    "The royal identification at the gibbet now has practical force. Gomst names the prince to Coddin and the party gains an escort.", [
      [46, 128, "Norwood", "Prince 14 · departure", "The brothers ride out past the silent villagers. Makin is glad to be back on familiar ground.", 1],
      [114, 104, "Crossroads", "Prince 14 · Gerrod", "Jorg and Makin overtake Rike and Burlow at the crossing as the column closes up."],
      [179, 128, "Coddin’s post", "Prince 14 · pikemen", "Gomst identifies Jorg to Coddin. The captain leaves the garrison to his second and brings two dozen riders."],
      [246, 133, "Bains Town", "Prince 14 · Main Street", "Minstrels greet the prince and Nossar invites him to stay. Jorg wants to sleep in the castle.", 1],
      [323, 149, "River trail", "Prince 14 · turning Gerrod", "Jorg turns the horse away from Nossar and leads the riders round by the river."],
      [398, 107, "Cliff path", "Prince 14 · Crath City", "They avoid the sprawl of the city. Jorg can see the lights below."],
      [451, 92, "Tall Castle", "Prince 14 · last portcullis", "The gate captain asks for Jorg, Gomst and Bortha. He offers quarters in the Low City for the men.", 1],
    ], [6], [F.rider(84, 99, { scale: 2.2, tint: red }), B.house(243, 121, { scale: 1.5 }), B.gatehouse(453, 93, { scale: 0.8 })]);
  const eyes = episode(837, 724, 1, "kai", "Kai’s sight above the Finger", "Emperor · prologue", green,
    "Kai’s body stays on the promontory. Only his vision follows the water and enters the mist. The descent brings him back to Sula.", [
      [62, 133, "Old-stone", "Prologue · the knuckle", "Kai stands by a single block on the Finger, a promontory above the marsh.", 1],
      [136, 73, "Cloud gap", "Prologue · the first rise", "His viewpoint separates from his flesh until he can see himself beside the stone."],
      [199, 93, "Reed Sea", "Prologue · the sliver", "The whole promontory appears tiny against the spread of reeds below."],
      [256, 127, "River Rill", "Prologue · the ribbon", "From above, the watercourse shows as a narrow silver line.", 1],
      [321, 116, "Lake of Glass", "Prologue · beyond the river", "His view takes in the lake where the river ends. No boat or rider makes this passage."],
      [384, 63, "Mist", "Prologue · the seris", "As Kai rises again a seris takes shape from the mist and delivers a warning."],
      [460, 145, "Fingertip", "Prologue · Sula", "His vision dives back towards Sula. Only once the sight has returned does he walk towards her.", 1],
    ], [4], [steel([[40, 132], [46, 67], [76, 59], [84, 133]], "#87796c"), F.person(451, 132, { scale: 3, dress: "robe", tint: red })]);
  const march = episode(33, 683, 0.73, "camp", "The first halt", "Emperor · chapters 1–2", gold,
    "The outgoing escort halts in the Highlands. Gomst prefers to deliver his news here, before Jorg reaches Hodd Town.", [
      [65, 129, "Haunt gate", "Emperor 1 · the riders", "Harran has brought seven troops of fifty. Jorg sets out on the imperial journey from Renar.", 1, [8, 9]],
      [142, 105, "Highlands", "Emperor 2 · fatherhood", "Makin raises the subject of the approaching birth while the two are riding."],
      [250, 151, "Border farms", "Emperor 2 · level ground", "Land near the Ancrath border will support crops. Jorg chooses to halt instead of riding on to Hodd Town.", 1],
      [361, 136, "Dice game", "Emperor 2 · the pavilions", "The escort puts up tents. Jorg gets down to watch Grumlow win with five sixes."],
      [457, 143, "Bishop’s fire", "Emperor 2 · the approaching mitre", "Gomst arrives at the campfire and speaks of Brettan and the Dead King’s fleet.", 1],
    ], [4], [B.gatehouse(64, 122, { scale: 1 }), B.tent(330, 124, { scale: 2.2, stripe: gold }), F.fire(442, 134, { scale: 4 })]);
  const dream = episode(430, 683, 0.73, "dream", "An intruder in a dream", "Emperor · chapter 2", red,
    "Jorg sleeps in camp. The steps into the Haunt belong to the man whose eyes he borrows in the dream.", [
      [59, 94, "Storm slope", "Emperor 2 · dream after chess", "Rain beats on broken stone as the figure climbs. Jorg addresses Katherine.", 1],
      [127, 123, "Cave mouth", "Emperor 2 · through the storm", "The wind falls away. By lantern light he sees from within another man’s body."],
      [201, 153, "Troll passage", "Emperor 2 · cut rock", "The tunnel joins natural caves to the Haunt. The intruder steps past a sleeping troll."],
      [263, 143, "Wine cellars", "Emperor 2 · the picks", "The lock yields and the man emerges from the false front of a barrel.", 1],
      [341, 102, "Cellar stairs", "Emperor 2 · Rodrick", "The man leaves the lantern and heads upstairs. Occasional lamps give light in the halls."],
      [451, 106, "East tower", "Emperor 2 · the runes", "The key on Graeham’s belt opens the oak door. The pain of thorns strikes Jorg as the assassin crosses beneath the arch.", 1],
    ], [4], [F.rock(112, 115, { w: 91, h: 53 }), F.barrel(264, 133, { scale: 4 }), K.arch(404, 46, 61, 115, { tint: "#78696b" })]);
  Object.assign(titles, {
    "Prince · The marsh": caption(557, 63, 17), "Gomst hears his name first": emphasis(567, 104, 19),
    "King · Three valleys": caption(156, 301, 17), "Arrow’s fires at night": caption(160, 435, 15),
    "The closed box": caption(366, 309, 15), "At dawn Makin joins the walk": emphasis(635, 312, 17),
    "Emperor · A birthday at the Haunt": caption(242, 477, 16), "Seven troops of fifty": emphasis(618, 487, 20),
    "350 guards": caption(618, 510, 15), "One troop for Kennick": emphasis(697, 620, 16),
    "Asleep in camp, back at the Haunt": caption(413, 901, 17),
  });
  return { ...trilogy, id: companion, name: "The road and the Haunt", anchors: a,
    note: "At left follow Jorg and Makin at thirteen, eighteen and twenty. The blocks count the escort in fifties. On the right follow the rescue, the dungeon escape, the ride home and Kai’s vision. Below, the camp divides a journey from a dream. Scales, relief profiles, buildings and spacing are illustrative.",
    geography: { chart: "land", climate: "none", cartouche: [220, 57], symbolScale: 1.14 },
    scene: group(main, art, [279, 452, 653].map(y => stroke([[37, y], [803, y]], 1.3))), passages,
    land: { coast: [], roads, rivers: [
      [[966, 651], [1051, 639], [1108, 649], [1162, 652], [1218, 644], [1248, 629]],
      [[991, 835], [1032, 854], [1074, 856], [1126, 874], [1166, 867]],
    ], lakes: [[[1155, 862], [1171, 848], [1196, 851], [1209, 866], [1191, 878], [1169, 881]]],
    hills: [
      [[44, 333], [71, 360], [89, 367], [111, 348]],
      [[115, 348], [145, 366], [161, 371], [195, 327]],
      [[201, 326], [232, 351], [250, 355], [285, 332]],
      [[1208, 622], [1237, 605], [1260, 591], [1298, 581]],
      [[860, 864], [889, 853], [917, 866], [947, 881]],
    ] },
    places: { settlements, regions: { "Lich Road": panel(29, 20, 811, 278), "Wedding day": panel(29, 280, 811, 452),
      "The escort": panel(29, 452, 811, 649), ...regions }, titles },
    books: volumes([[prince, rescue, cells, castle], [king], [emperor, eyes, march, dream]]) };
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
  event(P, "cart", "Mabberton", "family", 13, "Prince · chapter 1, Gemt and Maical", [0],
    "The two men gathering heads beside the cart are brothers by birth. The rest of Jorg’s band share the title by choice.");
  event(P, "gemt", "Gemt falls", "arms", 13, "Prince · chapter 2, the thirty-eight", [0],
    "Jorg counts thirty-eight brothers before killing Gemt. The tally has already expired by the time he gets to Gomst.", "main", "death");
  event(P, "name", "The royal name", "witness", 13, "Prince · chapter 3, gibbet", [0, 5],
    "Jorg names Father Gomst before the priest can name him. A hint of a title is enough for Jorg to make his introduction to the band.", "main", "revelation");
  event(P, "thorn", "The ambush", "witness", 9, "Prince · chapters 4–5 and Emperor · recap 1", [1, 4],
    "The storm recalls another night. Hidden in the hook-briar, Jorg watched the attack that killed William and their mother. Lawrence’s recap gives nine.", "flashback", "death");
  event(P, "rescue", "The fire", "arms", 9, "A Rescue · the rear door, one week after the ambush", [7],
    "In Road Brothers, Makin crawls into the burning Healing Hall and finds the feverish prince. Olidan later makes him a knight.", "flashback");
  event(P, "heir", "Fourteen", "throne", 14, "Prince · chapter 7, toast", [6],
    "Jorg identifies his father and Makin’s command in the Ancrath guard. He calls for a drink on his fourteenth birthday.");
  event(P, "truce", "The truce", "policy", 9, "Prince · chapter 9, map lesson", [6],
    "Lundist explains why Olidan has accepted trade rights, cash and horses from Renar. The price buys a truce and costs him an alliance.", "flashback");
  event(P, "renton", "A prisoner", "policy", 14, "Prince · chapter 10, Sir Renton", [6],
    "Renar’s captured rider accuses Jorg of stabbing the Count’s son under truce. Jorg admits it. His own account of the ambush follows.");
  event(P, "cell", "Out of the cells", "road", 9, "Prince · chapters 12–13, Lundist and the Nuban", [6],
    "The child watches the outlaws unchain their companions. The Nuban advises him to stay, but Jorg steps past his tutor and follows them.", "flashback");
  event(P, "home", "Bains Town", "family", 14, "Prince · chapter 14, Nossar’s invitation", [6],
    "Lord Nossar hails the returning prince. Jorg rejects a night under his roof and takes the river trail towards the castle.");
  event(P, "knife", "Olidan’s knife", "road", 14, "Emperor · recap 2, then chapter 1, Coddin’s room", [4],
    "Olidan stabs Jorg at fourteen. When Coddin recommends common cause with his father at twenty, Jorg remembers the blood on his hand.", "recap");
  event(P, "renar", "The Haunt", "arms", 14, "King · chapter 1, four years of rule. Lawrence · Prince timeline", [2, 3, 9],
    "At the wedding Jorg counts four years since taking his uncle’s seat. Lawrence’s main thread reaches the Highlands around fourteen.", "recap");
  Object.assign(events.at(-1), { date: "About fourteen", certainty: "inferred" });
  event(Kt, "pages", "Burnt pages", "witness", 18, "King · prologue and publisher’s description, Emperor · recap 8, 10", [2, 3, 4],
    "The prologue starts after the fighting. Jorg reads what remains of Katherine’s diary. The survival of her pages leaves open whether she too survived.", "prologue", "revelation");
  event(Kt, "justice", "Justice", "witness", 6, "Lawrence · King timeline, Justice memory. Emperor · recap 2", [9, 4],
    "The author’s diagram reaches down to six for this childhood memory. The recap identifies Olidan as the killer of Jorg’s dog at that age.", "flashback", "death");
  event(Kt, "vigil", "The closed box", "road", 18, "King · chapter 1, wedding day and publisher’s description", [2, 3],
    "At eighteen Jorg has held the Haunt four years. He can touch the copper box but cannot remember taking it. The vigil precedes the reading in the ruins.");
  event(Kt, "coast", "The view-ring", "witness", 14, "Emperor · recap 19 and King · publisher’s description", [3, 4],
    "Four years before the siege puts the earlier thread at about fourteen. It ends at his grandfather’s castle on the Horse Coast with Fexler’s gift of distant sight.", "flashback");
  Object.assign(events.at(-1), { date: "About fourteen", certainty: "inferred" });
  event(Kt, "stored", "Luntar’s box", "power", 14, "King · chapter 1, four years. Emperor · recap 4–5", [2, 4],
    "Jorg says he has kept the box for four years but cannot recall getting it. The recap identifies the memory Luntar placed inside as Degran’s death at Jorg’s hands.", "flashback");
  Object.assign(events.at(-1), { date: "About fourteen", certainty: "inferred" });
  event(Kt, "wedding", "Miana", "family", 18, "King · chapter 1, dawn. Emperor · recap 8", [2, 4],
    "The groom is still joking about his clothes when Makin joins him. Lawrence places the closing action a day into the marriage.");
  event(Kt, "arrow", "Arrow breaks", "throne", 18, "Emperor · recap 7–8", [4],
    "Orrin and his brother die. The six states of Arrow are exposed, and Jorg remains king in Renar.", "recap", "battle");
  event(Kt, "shot", "Fexler’s gun", "arms", 18, "Emperor · recap 12–15", [4],
    "Jorg brings the siege to an end with a gun that belonged to the Builder whose surviving image had explained the origin of magic.", "recap", "battle");
  event(Kt, "spent", "Fire burns out", "power", 18, "Emperor · recap 15", [4],
    "The powers of fire and necromancy almost destroy Jorg in the battle. He survives without them.", "recap");
  event(Kt, "rescuers", "For Coddin", "policy", 18, "Emperor · recap 9, 11 and chapter 1, choice of advisers", [4],
    "Jorg sends help to the wounded chancellor on the mountain. Being carried down from the heights is the last journey Coddin can make.", "recap");
  event(E, "summons", "One troop for Jorg", "guard", 16, "Emperor · chapter 1, Harran’s earlier visit", [4],
    "Jorg looks back from the balcony to the last time Harran came. The captain was already leading the Guard. A single troop served then.", "flashback");
  event(E, "west", "Great West Road", "guard", 12, "Emperor · chapter 1, second birthday recalled", [4],
    "On the road with the brothers, Jorg saw the Guard heading for Ancrath. He was still watching someone else’s escort.", "flashback");
  event(E, "will", "With William", "guard", 8, "Emperor · chapter 1, gates of the Tall Castle", [4],
    "Will and Jorg saw the white stallions come through the gates. By the next visit William was dead.", "flashback");
  event(E, "troops", "Seven troops", "guard", 20, "Emperor · chapter 1, the Haunt and recap 18", [4],
    "At the next four-year gathering after Jorg’s first summons, Harran brings seven troops of fifty. Miana assigns one to Makin.");
  event(E, "birth", "A kick", "family", 20, "Emperor · chapter 1, balcony", [8],
    "Jorg feels the child move while he jokes with Miana about the timing of the departure. He is leaving before the birth.");
  event(E, "alliance", "Coddin’s pair", "policy", 20, "Emperor · chapter 1, the chancellor’s advice", [8],
    "A prediction about two Ancraths suggests an alliance to Coddin. Jorg thinks his father’s presence will keep the Hundred from backing the son.");
  event(E, "vote", "Makin’s adviser", "road", 20, "Emperor · chapter 1, courtyard", [4],
    "Makin’s choice of Osser Gant shows that Makin has a vote. Neither the count on the balcony nor the discussion of timber commits it to Jorg.", "main", "revelation");
  event(E, "warning", "The bishop", "witness", 20, "Emperor · chapter 2, Gomst at the fire", [4],
    "The priest from the roadside cage arrives at camp as Bishop of Hodd Town. He reports a fleet and a rising of the dead, conceding that the vision belongs to others.");
  event(E, "intruder", "The intruder", "power", 20, "Emperor · chapter 2, after the chessboard", [4],
    "In a dream Jorg shares the sight of a man entering the Haunt through its caves and cellars. Pain at the east tower interrupts his view.", "vision");
  event(E, "morrow", "Castle Morrow", "road", 15, "Lawrence · timeline, start of Five Years Earlier. Emperor · recap 19", [9, 4],
    "The earlier Emperor journey begins at the castle where Lawrence draws the end of the earlier King journey. About five years separate it from Congression.", "flashback");
  Object.assign(events.at(-1), { date: "About fifteen", certainty: "inferred" });
  event(E, "monastery", "Monastery", "witness", 11, "Lawrence · Emperor timeline, lower arrow", [9],
    "A memory within Five Years Earlier reaches even further back. Lawrence places the monastery near eleven on the age scale, before Jorg’s sight of the Guard on the Great West Road.", "flashback");
  Object.assign(events.at(-1), { date: "About eleven", certainty: "inferred" });
  event(E, "old-vyene", "Earlier Vyene", "throne", 15, "Lawrence · Emperor timeline, end of Five Years Earlier", [9],
    "The earlier line reaches Vyene years before the imperial journey. Its end shares a city with the upper line in Lawrence’s graphic.", "flashback");
  Object.assign(events.at(-1), { date: "About fifteen", certainty: "inferred" });
  event(E, "vyene", "Vyene", "throne", 20, "Emperor · recap 18. Lawrence · Emperor timeline, upper line", [4, 9],
    "The journey to the throne ends in the capital. The Guard travel under a truce for the vote. The author’s chart gives the destination without a tally or an exact arrival day.");
  const routes = thorns.map((title, i) => {
    const own = events.filter(e => e.books.includes(title));
    return [{ name: ["Road and recollection", "After and before", "Four birthdays"][i], time: title,
      stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))],
      note: ["The storm calls up the ambush. A Rescue supplies the Healing Hall fire. The sequel recap dates Olidan’s later attack.",
        "Jorg reads after the battle before we see his vigil. The earlier journey takes him back four years.",
        "Jorg remembers sixteen, twelve and eight before returning to the sight of the Guard at twenty."][i] }];
  });
  const thread = (i, name, note, ids) => {
    const own = ids.split(" ").map(id => events.find(e => e.id === id));
    routes[i].push({ name, note, time: thorns[i], stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))] });
  };
  thread(0, "The price of a truce", "Return to the child in the briars and trace the political settlement through to its violent breach.", "thorn rescue truce cell renton home knife renar");
  thread(1, "A king after battle", "Read the siege forward to the ruins where the prologue begins.", "vigil wedding shot spent arrow rescuers pages");
  thread(2, "A capital twice", "Separate the earlier journey from the summons at twenty. Follow the two threads to their common destination.", "morrow monastery old-vyene summons troops vote warning intruder vyene");
  const tick = (t, label) => ({ t, label, major: true });
  return { ...trilogy, id: companion + "-timeline", name: "The Guard on four birthdays",
    note: "Jorg counts backwards from his balcony. At sixteen he had an escort, at twelve he saw one pass and at eight he watched with William. Read forwards along the birthdays and see how little of this sequence belongs to the wedding day in between.",
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Jorg’s age", cartouche: [290, 36],
      chronology: {
        basis: "Emperor of Thorns, chapter 1, ties the Guard’s arrivals to Jorg’s birthdays at eight, twelve, sixteen and twenty. Lawrence’s recap dates the ambush and Olidan’s attack. The publisher gives eighteen for the wedding day.",
        uncertainty: "Lawrence draws the opening near fourteen. The birthday toast follows the gibbet. The earlier King journey falls four years before the siege. Marks at the same age need not share a day. Katherine’s 3 October, Year 98, stays on her calendar.",
        travel: "The Great West Road at twelve and the Gilden Guard’s arrival at the Haunt at twenty are different encounters. Lawrence draws two arrivals at Vyene. The endpoint comes from his chart. The forecast at departure supplies no arrival date or result of the vote.",
        refs: [2, 3, 4, 5, 9],
      },
      scale: { unit: "year", xLeft: 176, xRight: 1348, segments: [{ id: "age", mode: "linear", t0: 5, t1: 21 }] },
      axis: { label: "Age", ticks: [6, 8, 9, 11, 12, 13, 14, 15, 16, 18, 20].map(age => tick(age, String(age))) },
      eras: [
        { id: "early", label: "With Will", t0: 5, t1: 9, dates: "Tall Castle" },
        { id: "brothers", label: "After William’s death", t0: 9, t1: 14, dates: "The road brothers" },
        { id: "renar", label: "Four years at the Haunt", t0: 14, t1: 18, dates: "Before the siege" },
        { id: "queen", label: "With Miana", t0: 18, t1: 21, dates: "Wedding to departure" },
      ],
      tracks: [
        { id: "guard", label: "Gilden Guard", sublabel: "Four years apart", kind: "thread", tint: gold },
        { id: "witness", label: "Memory", sublabel: "Sight and words", kind: "thread", tint: green },
        { id: "road", label: "Jorg", sublabel: "Claims and tests", kind: "personal", tint: red },
        { id: "family", label: "Household", sublabel: "Birth and marriage", kind: "personal", tint: "#694083" },
        { id: "policy", label: "Counsel", sublabel: "A king’s choices", kind: "thread", tint: "#354f75" },
        { id: "arms", label: "Violence", sublabel: "Lives at stake", kind: "thread", tint: "#865130" },
        { id: "power", label: "Magic", sublabel: "What it costs", kind: "thread", tint: green },
        { id: "throne", label: "The crown", sublabel: "Seats of power", kind: "realm", tint: red },
      ], events,
      annotations: [
        { at: [182, 483], width: 241, title: "A price for peace",
          text: "Olidan accepts rights on the Cathun, ducats and horses. Jorg goes with the men his father meant to execute." },
        { at: [588, 749], width: 192, title: "Two containers",
          text: "A box keeps Jorg from a memory. Burnt pages give him fragments of Katherine’s." },
        { at: [219, 751], width: 354, title: "A king by fifteen?",
          text: "That is the boy’s deadline. Four years of rule by the wedding put the capture of the Haunt nearer fourteen." },
      ],
      links: [
        { from: "truce", to: "cell", kind: "causal", books: [P], label: "No army",
          ...ref("Prince · chapters 9–13", [6], "Lundist’s account leaves Jorg facing his grief alone. He walks out with the prisoners.") },
        { from: "stored", to: "vigil", kind: "causal", books: [Kt], label: "Four years",
          ...ref("King · vigil. Emperor · recap 4–5", [2, 4], "The memory Luntar removed is still out of reach on the wedding night.") },
        { from: "morrow", to: "monastery", kind: "retrograde", books: [E], label: "Further back",
          ...ref("Lawrence · Emperor timeline", [9], "The earlier thread contains its own return to childhood.") },
        { from: "rescuers", to: "alliance", kind: "causal", books: [E], label: "At home",
          ...ref("Emperor · recap 9 and chapter 1", [4], "Coddin’s wound keeps him at the Haunt. Jorg hears his advice before leaving.") },
        { from: "name", to: "thorn", kind: "retrograde", books: [P], label: "The storm",
          ...ref("Prince · chapters 3–5", [0, 1], "From the marsh Jorg looks back to the ambush.") },
        { from: "troops", to: "vote", curve: -96, kind: "divergence", books: [E], label: "Kennick",
          ...ref("Emperor · chapter 1, balcony and yard", [4], "Miana’s distinction between the troops matters when Makin discusses his own vote.") },
      ],
    }, books: volumes(routes) };
}
write(ages());

const lettering = (x, y, text, size, italic = false) => ({ at: [x, y], text, size, italic });
const pathOf = points => "M" + points.map(p => p.map(Math.round).join(" ")).join(" L") + " Z";
const illustration = (part, fill) => part.structures.map(s => ({ path: pathOf(s.points), fill, stroke: "pen", weight: 1.4 }));
function kin() {
  const nodes = [], edges = [];
  function person(id, x, y, name, epithet, house, locator, refs, note, major = false, extra = {}) {
    nodes.push({ id, at: [x, y], name, epithet, w: 174, h: 73, size: 17, house, major, solid: major,
      ...ref(locator, refs, note), ...extra });
  }
  const parent = (from, to, note) => edges.push({ from, to, kind: "parent", note });
  const siblings = (from, to, label, note) => edges.push({ from, to, kind: "kin", label, pinLabel: true, note });
  person("coast", 342, 103, "Grandfather", "Horse Coast", "coast", "Prince · chapter 9, Lundist on the truce. Emperor · recap 19", [6, 4],
    "Lundist says the grandfather on the Horse Coast will never accept Olidan’s refusal to punish Renar. Jorg later reaches his grandfather’s castle and receives Fexler’s ring there.");
  person("count", 126, 250, "Count Renar", "Jorg’s uncle", "haunt", "Prince · chapters 4–5, the crow. Emperor · recap 1, 7", [1, 4, 6],
    "The crow on red identifies the men who assaulted the carriage. The recap identifies the uncle who sent them. Jorg later holds that uncle’s throne in Renar.");
  person("mother", 342, 250, "Jorg’s mother", "Horse Coast alliance", "coast", "Prince · chapters 4–5 and 9, Emperor · recap 1", [1, 4, 6],
    "William dies with his mother. Lundist explains to Jorg that Olidan’s marriage had made an alliance powerful enough to frighten the Count.");
  person("olidan", 599, 250, "Olidan", "King of Ancrath", "family", "Emperor · recap 2–3, chapter 1", [4, 8],
    "Olidan wounded his son at fourteen. Six years later Coddin interprets the Builder’s two Ancraths as father and son and advises them to vote together. Jorg remembers the knife.", true);
  person("sareth", 872, 250, "Sareth", "Olidan’s new queen", "sisters", "King · 3 October and Emperor · recap 3", [2, 4],
    "Katherine describes her sister’s pregnancy. The passage gives no name to the child. The same entry makes Sareth the source for news about the destruction of Gelleth.");
  person("katherine", 1150, 250, "Katherine", "Jorg’s step-aunt", "sisters", "King · journal of 3 October and Emperor · recap 3, 10", [2, 4],
    "Katherine hears about Gelleth from Sareth and learns of Hanna’s death from her own earlier writing. She suspects someone at court wants to arrange an Arrow marriage for her.", false,
    { aliases: ["Katherine Ap Scorron"] });
  person("marclos", 126, 433, "Marclos", "The Count’s son", "haunt", "Prince · chapters 8 and 10, the flag of truce and Renton", [6],
    "Renton challenges Jorg for stabbing the Count’s son under a flag of truce. Jorg questions the captured rider about his master’s presence on Ancrath territory.");
  person("will", 342, 433, "William", "Will to Jorg", "family", "Prince · chapters 4–5 and Emperor · chapter 1", [1, 4],
    "At eight Jorg watches the Gilden Guard with his younger brother. The ambush Jorg survives at nine kills William.");
  person("jorg", 599, 433, "Jorg Ancrath", "Prince and king", "family", "Prince · chapters 3, 7 and Emperor · recap 1–5, 8. Lawrence · anniversary opening", [0, 4, 5, 6],
    "At thirteen Jorg gives Gomst his name before telling the band he is Olidan’s heir. He takes a different throne from his uncle. William is his brother by birth. Makin answers to Brother on the road.", true,
    { aliases: ["Honorous Jorg Ancrath"] });
  person("miana", 849, 433, "Miana", "Queen at the Haunt", "haunt", "Emperor · recap 8 and chapter 1, balcony", [4, 8],
    "The recap leaves the pair a day into their marriage. At the next departure Miana is expecting a child. She distinguishes Makin’s troop from the others.");
  person("child", 724, 559, "Expected child", "At the departure", "family", "Emperor · chapter 1, a kick on the balcony", [8],
    "Jorg calls the child a son. He feels a kick, and Miana replies about the escort for Lord Kennick. The conversation takes place before the birth. No name or future title follows from this scene.");
  person("orrin", 1038, 433, "Orrin", "Prince of Arrow", "arrow", "King · journal, 3 October. Emperor · recap 7 and the camp", [2, 4],
    "A visit from the Prince of Arrow prompts Katherine to speculate about a match. Jorg remembers the palace Orrin built for her when he accounts for his own campaigns after the siege.");
  person("egan", 1270, 433, "Egan", "Orrin’s brother", "arrow", "King · Fountain Room, end of the entry. Emperor · recap 7", [2, 4],
    "Prince Egan accompanies his brother and the retinue. The recap records both princes dead and leaves the fate of the six nations Orrin had united open at that point.");
  person("arkland", 149, 642, "Arkland Bortha", "Lord of Trent", "bortha", "Road Brothers · A Rescue, Lundist’s ledger", [7],
    "Arkland’s connection to Ancrath helps his third son obtain guard duty. Lundist stresses how little land the lord has and how completely landless Makin himself remains.");
  person("makin", 149, 761, "Makin", "Lord Kennick", "bortha", "A Rescue · knighthood. Prince · chapter 3. Emperor · chapter 1", [7, 0, 8],
    "Olidan knights the man who dragged his son out of the burning Healing Hall. Long after answering to Captain Bortha on the road, Makin has a lordship and a vote that Jorg cannot simply count as his own.", true,
    { aliases: ["Brother Makin", "Captain Bortha", "Lord Kennick"] });
  person("nessa", 402, 761, "Nessa", "Makin’s wife", "bortha", "A Rescue · Lundist’s interview and the smoke", [7],
    "Makin remembers Nessa’s trust after Lundist asks about revenge for his wife and child. In the fire he senses her presence with Cerys.");
  person("cerys", 276, 871, "Cerys", "Makin’s child", "bortha", "A Rescue · the floor of the Healing Hall", [7],
    "When smoke drives Makin down to the flagstones he remembers Cerys running in a meadow. From floor level he finally sees the child of another house beside the hearth.");
  person("gemt", 1045, 703, "Gemt", "The axe", "road", "Prince · chapters 1–2, Mabberton and the quarrel", [0],
    "Jorg identifies the man with the axe as Maical’s brother. He later puts his knife into Gemt after the argument about the company’s direction.");
  person("maical", 1271, 703, "Maical", "The cart", "road", "Prince · chapters 1 and 10, Mabberton and the prisoner", [0, 6],
    "Maical works beside Gemt in the aftermath of the raid. After the encounter with the Count’s men Rike corrects his first report of Maical’s death to a grave wound.");
  parent("count", "marclos", "Prince 10 · Renton identifies his master as Renar’s son.");
  edges.push({ from: "coast", to: "mother", kind: "parent", certainty: "inferred",
    note: "Prince 9 · Lundist connects the Horse Coast marriage and the grandfather who rejects the truce. The maternal branch is inferred from his explanation." });
  siblings("sareth", "katherine", "Sisters", "King · journal of 3 October · Katherine writes about her sister.");
  siblings("orrin", "egan", "Brothers", "King · 3 October · The princes call together.");
  siblings("gemt", "maical", "Brothers", "Prince 1 · Both the band and the actual sibling tie apply.");
  parent("arkland", "makin", "A Rescue · Lundist identifies Makin as Arkland’s third son.");
  const unions = [
    { partners: ["mother", "olidan"], children: ["will", "jorg"], note: "Prince 9 · Lundist explains the marriage that united Ancrath with the Horse Coast and the attempt to kill the wife and heirs." },
    { partners: ["olidan", "sareth"], note: "Emperor · recap 3 · Lawrence identifies Sareth as Olidan’s wife." },
    { partners: ["jorg", "miana"], children: ["child"], note: "Emperor · recap 8 and balcony · The wedding has taken place by the close of King. The child is still expected at departure." },
    { partners: ["makin", "nessa"], children: ["cerys"], note: "A Rescue · Lundist identifies a widower. Makin recalls the wife and child whose deaths he wanted avenged." },
  ];
  const tour = (...args) => familyTour(nodes, ...args);
  const prince = [
    tour("truce", "The price of the alliance", "Prince · chapters 4–5 and 9",
      "Begin where Lundist begins, with the military value of a marriage. Two generations must reckon with the Count’s attack.", [
        ["olidan", "A marriage of state", "Prince 9 · the map lesson", "The king makes a powerful alliance by marrying into the Horse Coast. Lundist explains the risks to its neighbours.", [6]],
        ["mother", "The link between kingdoms", "Prince 9 · the terms of peace", "The queen and the heirs are the people Renar must remove if the new alliance is to fail. Lundist makes Jorg see them as political targets.", [6]],
        ["count", "Strike before the bond holds", "Prince 4–5 · Reilly’s identification. Prince 9 · Lundist", "The heraldry Jorg remembers in the lightning gives him a name for his enemy. The tutor supplies a motive.", [1, 6]],
        ["will", "A lost heir", "Prince 4 · milestone", "William’s death leaves the hidden boy to watch the destruction of his family. The killers have failed to reach both sons.", [1]],
        ["coast", "The ally withdraws", "Prince 9 · why the army stays put", "Lundist says the grandfather will reject Olidan’s refusal to send his army against Renar. In his account the Count has achieved his aim.", [6]],
        ["jorg", "A private war", "Prince 9 · the price", "Trade rights on the Cathun, three thousand ducats and five stallions are the price of the truce. Jorg takes the map and contemplates going alone.", [6]],
      ]),
    tour("heirs", "The sons meet under truce", "Prince · chapters 7–10",
      "Where the fathers negotiate, the sons draw blood. The encounter also catches a second pair of brothers in its consequences.", [
        ["count", "Ancrath’s protectorates", "Prince 7 · the missing bodies", "Makin identifies the work of Renar’s men. The absence of the villagers leads him to predict where a pyre will be found.", [6]],
        ["olidan", "Who owns the land?", "Prince 7 · Jorg addresses the brothers", "Jorg now spells out his standing as the king’s heir. The ruined protectorate gives the prince a personal stake in the argument.", [6]],
        ["jorg", "An admitted blow", "Prince 10 · reply to Sir Renton", "Challenged over the flag of truce, the prince acknowledges what he did to his uncle’s son without conceding the protection of the flag.", [6]],
        ["marclos", "The prisoner’s master", "Prince 10 · on the burgermeister’s steps", "Jorg wants to know why young Marclos is in the protectorates. Renton is a captive from the escort who might tell him."],
        ["maical", "Rike revises the news", "Prince 10 · interruption", "When Jorg calls for Maical, Rike first reports him dead, then badly wounded by one of Renar’s men.", [6]],
        ["gemt", "The other brother", "Prince 1–2 · axe, cart and knife", "Look back to the pair working together at Mabberton. Jorg killed Maical’s brother himself, before any clash with this troop."],
      ]),
    tour("service", "From Trent into royal service", "A Rescue and Prince · chapter 3",
      "Lundist treats inherited connections as a reason for trusting a guard. Makin remembers a trust that he believes he failed.", [
        ["arkland", "Connections at court", "A Rescue · the ledger", "Arkland’s association with Ancrath got his son onto the walls. Lundist has to decide whether he can also serve within the castle."],
        ["makin", "A landless third son", "A Rescue · interview", "A widower at twenty-one, Makin has sought service after a year of revenge. Lundist accepts his skill despite objections to his temper.", [7]],
        ["nessa", "What trust costs", "A Rescue · leaving the interview", "Being asked to deserve the king’s trust brings back a cornfield and the fate of the wife who trusted Makin."],
        ["cerys", "A glimpse in the fire", "A Rescue · on the flagstones", "The memory of his child comes back just before Makin sees the prince. He senses Nessa and Cerys together as his strength fails."],
        ["jorg", "An heir carried out", "A Rescue · the hearth", "Recovering from the briars, the boy is still in the hall when it catches fire. Neither he nor Makin can tell Olidan how they finally escaped.", [7]],
        ["olidan", "A reward with terms", "A Rescue · the throne room", "The king makes Makin one of his knights but warns against letting Jorg feel indebted. He wants the boy to preserve his hunger for revenge.", [7]],
      ]),
  ];
  const king = [
    tour("match", "A possible match with Arrow", "King · entry for 3 October and the later siege",
      "Katherine speculates about a marriage. The diary, the fate of the princes and a palace built for her offer different kinds of evidence.", [
        ["sareth", "One sister already married", "King · Fountain Room", "Katherine considers her sister’s marriage to a cold older man and mentions the pregnancy. The passage leaves the child unnamed.", [2]],
        ["olidan", "Whose plan?", "King · the visitors", "Katherine wonders whether Olidan is really behind the match she suspects Sareth has in mind. Neither tells her so here.", [2]],
        ["katherine", "A suspicion in writing", "King · journal, closing paragraphs", "The writer can name the party coming to call. Her judgement about what the visit means is much less settled.", [2]],
        ["egan", "A brother in attendance", "King · the retinue", "Egan arrives in the account as the brother accompanying the Prince of Arrow. His presence supplies a family connection to the visitor.", [2]],
        ["orrin", "A palace for Katherine", "Emperor · chapter 2, memory of Arrow", "Jorg remembers the white stone of Orrin’s gift and the crowds of servants. A building raised for her cannot settle Katherine’s fate after the siege.", [4]],
        ["jorg", "The victor moves in", "Emperor · recap 7 and Arrow’s surviving lords", "After the death of the princes, Jorg spends several weeks at the palace. He rides out to fight in Normardy rather than stay.", [4]],
      ]),
    tour("renar", "Holding the uncle’s throne", "King · wedding day through the aftermath",
      "The crown taken in the Highlands is tested by the six nations of Arrow on the day of a marriage.", [
        ["count", "An earlier transfer", "King 1 · four years in Renar", "Jorg measures his rule from the seizure of the Haunt. He is about eighteen by the siege, roughly four years on.", [2, 3]],
        ["orrin", "Fire in the valleys", "King 1 · the watch. Emperor · recap 7", "The army in the passes represents the challenge to Jorg’s possession of Renar. Orrin has brought six nations under his rule.", [2, 4]],
        ["egan", "The other prince", "Emperor · recap 7", "The recap gives an outcome for both brothers. Their deaths leave the conquests of Arrow exposed. It does not award all six nations to Jorg.", [4]],
        ["jorg", "Still king", "Emperor · recap 7–9", "Jorg retains his uncle’s throne but has to send men to recover his badly wounded chancellor from the mountainside.", [4]],
        ["miana", "The wedding stands", "Emperor · recap 8", "The retrospective account fixes the closing position at one day into Miana’s marriage. This is the marriage the novels confirm.", [4]],
      ]),
  ];
  const emperor = [
    tour("electors", "Inheritance and the imperial vote", "Emperor · chapter 1",
      "Jorg is a son, an uncle’s successor and a prospective father. None of those positions settles the vote at Congression.", [
        ["will", "A childhood audience", "Emperor 1 · the birthday at eight", "The brothers watch the white horses pass through the gates of the Tall Castle. Neither boy is the ruler the Guard has come to escort.", [4]],
        ["count", "Two households summoned", "Emperor 1 · the twelfth birthday", "The escort still serves his uncle and father at this point. The twelve-year-old is out on the road with the brothers.", [4]],
        ["child", "Another generation", "Emperor 1 · Miana on the balcony", "Jorg makes light of departing so near the birth. He has felt the child kick, but the campaign for the throne still takes him away."],
        ["miana", "The queen objects", "Emperor 1 · Harran’s numbers", "Miana points out the error in treating the entire escort as her husband’s. One troop is Lord Kennick’s.", [8]],
        ["olidan", "An alliance proposed", "Emperor 1 · Coddin’s room", "Coddin urges the younger king to make peace. He would have the two Ancraths act together against the powers behind the thrones.", [4]],
        ["jorg", "Father before son", "Emperor 1 · the Hundred", "Jorg thinks the rulers will hesitate to follow a son while his father stands in the way. The memory of the knife carries more weight than Coddin’s argument.", [4]],
        ["makin", "A separate interest", "Emperor 1 · Osser Gant", "The landless third son of the Trent interview now has a vote and an adviser. Timber gives Jorg leverage, but the decision remains Makin’s.", [7, 4]],
      ]),
  ];
  const vignettes = [
    { name: "A title on the road", ...ref("Prince · chapter 3, salute", [0],
      "Makin’s old rank explains his salute. Calling him Brother tells us about the company Jorg keeps."),
      marks: [lettering(1154, 818, "Brother or brother?", 28), lettering(1154, 866, "Gemt and Maical are both.", 23, true)] },
    { name: "Katherine’s pages", ...ref("King · opening journal and publisher’s description, Emperor · recap 10", [2, 3, 4],
      "At eighteen Jorg can read the surviving pages. The loss of the baggage train leaves the fate of the writer in doubt."),
      marks: [lettering(1156, 540, "A match with Arrow?", 25), lettering(1156, 579, "Katherine can only guess.", 21, true)] },
    { name: "Degran", ...ref("King · journal, 3 October and Emperor · recap 3–5", [2, 4],
      "Lawrence calls Degran Jorg’s stepbrother. Katherine’s mention of Sareth’s pregnancy cannot identify the baby or establish either parent."),
      marks: [...illustration(copper(718, 731), "card"), lettering(718, 816, "Degran", 31),
        lettering(718, 858, "The recap calls him a stepbrother.", 21, true), lettering(718, 891, "His parents go unnamed.", 21, true)] },
    { name: "The choice of a pair", ...ref("Emperor · chapter 1, Coddin’s counsel", [4],
      "Coddin interprets the pair as Jorg and Olidan. The prediction gives him a reason to propose an alliance. Jorg still has to accept it."),
      marks: [lettering(1147, 76, "Two Ancraths", 28), lettering(1147, 115, "Coddin names father and son.", 21, true),
        lettering(1147, 150, "Jorg remembers the knife.", 21, true)] },
  ];
  return { ...trilogy, sources: sources.slice(0, 9), id: companion + "-kin", name: "Who counts as a brother?",
    note: "Follow the marriage that brought the Horse Coast into alliance with Ancrath. Lundist’s explanation suggests the maternal line. The uncle and nephew hold the same throne in turn. Makin’s road title makes no family tie. The recap calls Degran a stepbrother without naming his parents. Katherine’s report of Sareth’s pregnancy cannot fill the gap.",
    geography: { chart: "genealogy", cartouche: [700, 61], houses: [
      { id: "family", name: "Ancrath", color: red }, { id: "sisters", name: "The sisters", color: green },
      { id: "haunt", name: "Renar", color: gold }, { id: "coast", name: "Horse Coast", color: "#476e80" },
      { id: "arrow", name: "Arrow", color: "#614979" }, { id: "bortha", name: "Bortha", color: "#925433" },
      { id: "road", name: "Road brothers", color: "#55542f" },
    ], nodes, unions, edges, vignettes, bands: [
      { id: "court", kind: "house", label: "Olidan’s marriages", left: 30, right: 1370, top: 175, bottom: 317 },
      { id: "brothers", kind: "generation", label: "Heirs", left: 30, right: 1370, top: 349, bottom: 497 },
      { id: "trent", kind: "house", label: "Bortha of Trent", left: 30, right: 506, top: 558, bottom: 917 },
      { id: "band", kind: "house", label: "At Mabberton", left: 935, right: 1371, top: 625, bottom: 912 },
    ] }, books: volumes([prince, king, emperor]) };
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
  // Side notes show what can be checked outside each exchange. Dividers
  // separate a later consequence from the four chains of testimony.
  function margin(book, id, x, y, title, locator, refs, note) {
    const side = x < 700 ? 1 : -1;
    spec.push({ mark: "card", ...evidence(book, id, title, locator, refs, note), title,
      box: [x - 157, y - 20, 314, 40], shape: "plain", size: 20, tint: "teal" });
    spec.push({ mark: "rule", points: [[x + side * 166, y - 12], [x + side * 166, y + 12]], tint: "teal", weight: 1.5 });
  }
  margin(P, "report", 210, 202, "Makin scouts four cages", "Prince 3 · back from the road", [0],
    "The scout has counted two living prisoners before Jorg comes to the gibbet. That count alone gives the brothers neither name.");
  margin(P, "garrison", 1190, 202, "Gomst speaks for the heir", "Prince 14 · Coddin’s post", [3],
    "When Coddin challenges the band, Jorg asks the priest to tell him who sits before him. This time Gomst gives the prince’s name in full.");
  margin(Kt, "merl", 210, 402, "Sareth confirms Gelleth", "King · 3 October, after the sewing", [1],
    "Katherine knows Merl Gellethar personally. Her sister supplies confirmation that what Jorg said about those killed in Gelleth is true.");
  margin(Kt, "ring", 1190, 402, "Fexler offers another view", "Emperor · recap 19", [2],
    "The ring gives access to distant views. The diary and the box instead preserve something their owners can no longer remember.");
  margin(E, "rule", 210, 723, "A majority at Vyene", "Emperor · recap 18", [2],
    "A truce every four years allows the rulers to vote. The last steward’s death and the last emperor’s reign supply different measures of the vacancy.");
  margin(E, "timber", 1190, 723, "Kennick needs timber", "Emperor · chapter 1, after Gant’s name", [4],
    "Houses in the marsh stand on piles. Jorg reminds Makin who supplies the timber. It is an attempt to influence the vote, and Makin changes the subject.");

  const swatch = (x, tint, title) => {
    spec.push({ mark: "shape", path: pathOf(box(x, 894, 20, 20)), tint, fill: tint, weight: 2 });
    text(x + 109, 910, title, 19, "caption");
  };
  swatch(63, "teal", "Testimony");
  swatch(293, "gold", "A count or clue");
  swatch(526, "red", "Jorg’s part");
  text(1045, 910, "Broken arrows mark gaps in the evidence.", 23, "caption");
  // Seven equal units record Harran’s troop count, with Kennick’s set apart.
  for (let i = 0; i < 7; i++) {
    const tint = i < 6 ? "gold" : "teal";
    spec.push({ mark: "shape", path: pathOf(box(405 + 12 * i + (i === 6 ? 11 : 0), 777, 8, 15)), fill: tint, tint, weight: 1 });
  }
  return { ...trilogy, id: companion + "-voices", name: "Names, pages and votes", sources: [sources[0], sources[2], sources[4], sources[6], sources[8]],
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
  const urls = [gardenUrl, otherFools, foolsAce, redBooks, keyHarper];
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
    plants, F.dog(774, 159, { scale: 5, gait: "gallop" }),
    times(3, i => stroke(arc(853, 122, 21 + i * 15, 29 + i * 11, -58, 56), 2.8)),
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
  const garden = fitScene(scene, a, settlements, passages, 0.58, 2, 103, roads);
  const { titles, regions, art, episode } = atlasPanels(a, settlements, stop, route);
  const border = episode(2, 103, 0.58, "aral", "The Scorron pursuit", "Two years earlier", green,
    "The hound’s cry recalls this flight. The riders lose ground among the rocks and Jal blunders into the fight he was scouting.", [
      [163, 822, "Scouting party", "Chapter 1 · the border patrol", "Jal has men under his command but gives them no orders as he runs."],
      [367, 791, "Five destriers", "Chapter 1 · the patrol gains", "The mounted Scorrons pass the men who stayed behind."],
      [514, 779, "Rough ground", "Chapter 1 · border country", "Jalan credits the terrain for the loss of the horsemen’s advantage."],
      [663, 758, "Boulder field", "Chapter 1 · the gap", "Picking his way at speed, the runner manages to keep a lead on the riders."],
      [934, 809, "Rear of the battle", "Chapter 1 · the irregulars", "Jalan comes up behind the force fighting the skirmishers he was meant to assist."],
      [1087, 760, "Red March line", "Chapters 1–2 · reputation at Aral Pass", "He swings his blade in fear. He later counts on the guards remembering an act of courage."],
    ], [0], null, 1390, 900);
  delete regions[border.name];
  const palace = episode(834, 32, 1, "palace", "The second bell", "Chapters 2–3", red,
    "The guard at the gate knows Jal, the bishop prevents a change of clothes and the throne guards barely admit him.", [
      [63, 153, "Surgeons’ Gate", "Chapter 2 · silver crown", "Melchar takes a tip and lets the prince into Vermillion’s palace.", 1],
      [130, 137, "Roma Hall", "Chapter 2 · the cardinal’s grant", "Jalan crosses the grounds directly to his father’s residence."],
      [180, 137, "Ned’s chair", "Chapter 2 · the sleeping servant", "Ned nearly tips his chair at the greeting. Jalan trusts him to keep quiet."],
      [226, 83, "Upper stair", "Chapter 2 · boots in hand", "Two steps short of the balcony he hears the bishop call him by name."],
      [294, 153, "Bishop James", "Chapter 2 · the order", "Jalan descends. The bishop refuses to give him time to change.", 1],
      [361, 153, "Bronze doors", "Chapter 3 · late arrival", "The echoes of second bell die before he reaches his grandmother’s guards."],
      [414, 136, "Marble hall", "Chapter 3 · entry", "Jal crosses the floor without being announced. Escape routes are scarce."],
      [462, 106, "Front rank", "Chapter 3 · among the princes", "He pushes past Serah and squeezes between Martus and Darin to hide from the Silent Sister.", 1, [0, 2]],
    ], [1], [B.gatehouse(62, 149, { scale: 1.18, shut: false }), B.house(157, 127, { scale: 1.55 }), F.throne(462, 99, { scale: 2.5 })]);
  const north = episode(834, 264, 1, "snorri", "Snorri in chains", "Chapter 3 · Snorri’s testimony", green,
    "Snorri retraces a raid and sale. Follow the ships he describes, then his own enforced passage. The merchant’s intended sale in Afrique never takes place.", [
      [47, 158, "Quiet Sea", "Chapter 3 · raiders", "The islanders have crossed this sea before attacking the Undoreth.", 1],
      [119, 118, "Uulisk", "Chapter 3 · the river by night", "Sven and other Hardassa guide the black-sailed ships up a difficult channel."],
      [178, 153, "Undoreth", "Chapter 3 · the attack", "The watchers face north. Venom leaves Snorri unable to follow his fleeing children."],
      [254, 132, "Hardanger Fjord", "Chapter 3 · Sven’s payment", "Sven sells the twenty warriors he took in chains to a merchant.", 1],
      [332, 106, "Merchant’s ship", "Chapter 3 · cargo", "The merchant means the prisoners to row his goods south."],
      [394, 152, "Port of Albus", "Chapter 3 · Kordoba", "A royal agent buys Snorri before the proposed resale in Afrique.", 1],
      [456, 128, "The queen’s dais", "Chapter 3 · the last prisoner", "In Red March he tells the grandchildren why he was in chains. His account of an army in the ice comes from Sven."],
    ], [1], [B.hut(188, 136, { scale: 1.5 }), B.hull(314, 86, { scale: 0.18 }), F.person(450, 125, { scale: 3, tint: green })]);
  const shortcut = episode(834, 496, 1, "roofs", "Jalan races the prisoners", "Chapter 4 · Battle Gate", red,
    "The prince takes a shortcut off the palace roof. He reaches the guards in time to interfere with the order to free Snorri.", [
      [52, 155, "Grand corridor", "Chapter 4 · left turn", "He turns left on leaving the throne room while his relatives turn right.", 1],
      [104, 133, "Guest range", "Chapter 4 · beyond the maids", "Jalan dodges two maids and sprints down the corridor prepared for noble guests."],
      [134, 94, "Green Room", "Chapter 4 · two doors from the end", "He risks finding the room occupied in exchange for access to its window."],
      [195, 83, "Balustrade", "Chapter 4 · shutters", "He goes through the window and vaults the balcony rail."],
      [238, 112, "Stables roof", "Chapter 4 · the drop", "Jalan lands on the peaked roof above the royal horses.", 1],
      [283, 137, "Stone gutter", "Chapter 4 · the eaves", "He balances his pace against the danger of falling from the roof."],
      [321, 151, "Vines", "Chapter 4 · Corinthian pillars", "He works down among the vines and bruises his heel in the last slide."],
      [377, 167, "Battle Gate", "Chapter 4 · Double", "The guard tells him the prisoners are due to go free.", 1],
      [430, 141, "Sundial", "Chapter 4 · intercepting Contaph", "In the plaza Jalan claims to have lost a written order detaining the Norseman."],
      [478, 151, "View grille", "Chapter 4 · the sub-door", "On approach he finds Double in conversation through the grille. Jal calls out an exception to the release."],
    ], [1], [K.wall(105, 109, 94, 57), K.window(126, 118, 30, 29), B.house(258, 162, { scale: 1.65 }), B.gatehouse(411, 138, { scale: 1.2 })]);
  const opera = episode(834, 728, 1, "opera", "The second window", "Chapter 5 · the opera", gold,
    "Alain catches up with the prince at the performance. The figure Jalan sees in the alley turns an ordinary escape into another pursuit.", [
      [53, 151, "Opera house", "Chapter 5 · eastern quarter", "His father finances the performance. Jalan arrives late and obstructs the view.", 1],
      [100, 163, "Intermission", "Chapter 5 · the masked man", "Looking for friends, he jostles a man in a white enamel mask."],
      [154, 148, "Stairs", "Chapter 5 · Alain", "Jalan leaves his cape in Alain’s grasp and runs for the stairs."],
      [211, 91, "Rear privies", "Chapter 5 · communal seats", "Water flows beneath the seats at the rear of the building."],
      [263, 91, "Bucket room", "Chapter 5 · three boys", "He tries hiding in the utility room. A sneeze gives him away.", 1],
      [324, 117, "High window", "Chapter 5 · the drop", "The window is accessible but two floors up. He sees the Silent Sister with a brush below.", 2, [0, 2]],
      [373, 124, "Spell at the sill", "Chapter 5 · resistance", "Something like wire stretches across his face as he struggles to get through.", 2, [0, 4]],
      [451, 160, "Privy outlet", "Chapter 5 · the fall", "Dung below the outlet breaks his fall onto flagstones.", 1],
    ], [0], [shape([...arc(75, 126, 46, 57, 180, 360, 20), [121, 137], [29, 137]], "roof", "#915f44"),
      K.wall(175, 100, 149, 54), K.window(276, 105, 31, 38), F.person(413, 145, { scale: 3.7, dress: "robe" })]);
  const street = episode(34, 661, 0.728, "crack", "A crack in pursuit", "Chapters 5–6", red,
    "A fissure follows the runner through buildings as well as streets. After he collides with Snorri the two cannot travel far apart.", [
      [52, 149, "Opera alley", "Chapter 5 · behind the hall", "The crack spreads down the building and Jalan warns the boys to jump.", 1],
      [104, 133, "Patrol", "Chapter 5 · two town-laws", "He squeezes between the men just as the fissure veers after him."],
      [149, 150, "Street cart", "Chapter 5 · the explosion", "Jalan jumps over a cart which bursts behind him."],
      [183, 117, "Open window", "Chapter 5 · off the street", "He dives through the open window of a brothel."],
      [252, 107, "Rear shutters", "Chapter 5 · the lamp", "He knocks down the furnishings and smashes through the rear window.", 1],
      [303, 153, "Opposite wall", "Chapter 5 · second alley", "The wall across the alley stops his headlong dash."],
      [365, 133, "Collision", "Chapter 5 · Snorri", "The wall that grabs Jalan is Snorri. He sees the fracture pass through both of them.", 2, [0, 4]],
      [425, 115, "Street fork", "Chapter 6 · after waking", "The two directions have different effects on his symptoms."],
      [465, 163, "Fish market", "Chapter 6 · towards the Seleen", "His involuntary dash carries him across the empty marketplace.", 1],
    ], [0], [B.house(211, 164, { scale: 2.6, floors: 1 }), F.person(371, 128, { scale: 3.5, tint: green })]);
  const river = episode(425, 661, 0.728, "seleen", "Snorri finds a boat", "Chapters 6–8", green,
    "Snorri cuts Jalan free. They reach the water together and begin a journey whose motive changes from flight to rescue.", [
      [63, 152, "Warehouse", "Chapter 6 · a plank door", "A door opens into Jalan’s path. He wakes tied down in the power of Maeres Allus.", 1],
      [114, 136, "Table", "Chapter 6 · cut ropes", "Snorri uses a knife to free him. Jalan goes around the table looking for a weapon."],
      [161, 126, "Crossbow corridor", "Chapter 6 · improvised shields", "They push shields made from doors into the corridor before stepping between them."],
      [204, 145, "Stacked crates", "Chapter 6 · pursuit outside", "They cross a space full of barrels and crates with men approaching behind them."],
      [258, 154, "Hanging nets", "Chapter 6 · river wall", "Sails show above the wall as the pair pass the fishing nets."],
      [318, 150, "Moonlit quay", "Chapter 6 · river steps", "Snorri leads the way across the quay and down stone steps.", 1],
      [381, 168, "Mooring ring", "Chapter 6 · the knife", "Jalan climbs into the rowing boat and saws through the rope."],
      [414, 125, "Willow", "Chapter 7 · wash", "Snorri tips Jalan into the water and steers back into the current by a willow."],
      [455, 96, "Bankside camp", "Chapter 8 · two days", "They sleep back from the river to avoid the worst mosquitoes."],
      [484, 139, "River mouth", "Chapter 8 · the sea. Key · notes 1, 4–5", "The river brings them to the sea. The later recap follows their quest to the Black Fort and names three survivors.", 1, [0, 3, 4]],
    ], [0], [B.house(102, 131, { scale: 2, floors: 1 }), B.jetty(291, 116), shape([[361, 69], [446, 69], [424, 88], [378, 88]], "roof", "#9a613b"), stroke([[369, 51], [415, 98]], 3), stroke([[399, 51], [443, 98]], 3)]);
  Object.assign(titles, {
    "One sound, two escapes": emphasis(590, 68, 28), "The hound bays": caption(591, 160, 17),
    "Sage and thyme": caption(326, 211, 14), "Two years earlier · Scorron": caption(405, 454, 19),
    "Five riders": caption(156, 603, 17), "He runs for his life": emphasis(520, 479, 17),
    "They see a hero": emphasis(688, 603, 17), "The Seleen takes them to sea": emphasis(413, 884, 23),
    "The journey north begins in Vermillion": caption(413, 920, 19),
  });
  return { ...gardenBase, id: companion + "-garden", name: "The hound and the hero", anchors: a, sources: urls,
    note: "The hound calls up a battle two years earlier. Read the four scenes down the right, then the two at lower left. Snorri describes how he reached the audience. The river starts a quest to rescue his family. Each panel has its own scale. The buildings, local bends, colours and spacing are imagined.",
    geography: { chart: "land", climate: "none", survey: true, cartouche: [215, 60], symbolScale: 1.15 },
    scene: group(garden, art), land: { coast: [], roads }, passages,
    places: { settlements, regions: { "DeVeer garden": panel(20, 98, 812, 398), "The border incident": panel(18, 409, 810, 637), ...regions }, titles },
    books: [{ ...gardenBook([escape, border, palace, north, shortcut, opera, street, river])[0], sources: urls,
      limits: "Prince of Fools, chapters 1–8, and Lawrence’s sequel recap. The two escapes involving Alain happen on the same day. Snorri’s report of the voyage comes from his testimony to Alica." }] };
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
  const urls = [gardenUrl, otherFools, foolsAce, redBooks, keyHarper, wheelText];
  for (const event of events) event.t += 2;
  const next = (id, name, t, track, locator, note, refs = [0], role = "main") => {
    const major = ["naming", "summon", "split", "fort", "trond"].includes(id);
    events.push({ id, name, t, track, major, order: events.length + 1, readingOrder: events.length + 1,
      date: locator.split(" · ").at(-1), kind: major ? "revelation" : "milestone",
      narrativeRole: role, books: [Fools], ...ref(locator, refs, note) });
  };
  next("gate", "Melchar", 15, "court", "Chapter 2 · At the gate", "At Surgeons’ Gate Jalan exploits the heroic reputation he says he earned at Aral Pass.", [1]);
  next("summon", "The summons", 16, "court", "Chapter 2 · Roma Hall", "His brothers have already left for the audience. Bishop James sends him on without a change of clothes.", [1]);
  next("rank", "Tenth?", 17, "court", "Chapter 3 · Second bell", "Jalan takes refuge among his brothers and considers the chances of Cousin Serah in a succession he counts differently.", [1]);
  next("naming", "Name day", 1, "sister", "Chapter 3 · At five", "The Silent Sister’s touch interrupts a ceremony. The queen goes ahead and gives Jalan his name as he lies on the floor.", [1, 2], "flashback");
  next("saturnalia", "Saturnalia", 2, "sister", "Chapter 3 · At thirteen", "At his next presentation after eight years away from the throne room, Jalan pretends he cannot see the woman.", [1], "flashback");
  next("rebuke", "Soldiers", 18, "court", "Chapter 3 · The audience", "Alica calls the grandchildren to service. Martus has already lost the prospect of commanding a great cavalry force.", [1]);
  next("prisoner", "Snorri", 19, "north", "Chapter 3 · In chains", "The last prisoner explains the attack on his people and the sale that brought him here. He looks directly at the Silent Sister.", [1]);
  next("key", "Serah’s reply", 20, "court", "Chapter 3 · A key", "Alica says she knows the location of a door into death. Serah names the means of opening it, winning the queen’s approval.", [1]);
  next("shortcut", "The roof", 21, "run", "Chapter 4 · Battle Gate", "Jalan crosses the stables roof to reach the gate ahead of the prisoners. He tries to divert Snorri from the group marked for release.", [1]);
  next("darin", "The invitation", 22, "court", "Chapter 4 · High Hall", "Darin relays his father’s demand that Jal attend the opera. The prospect of seeing the DeVeers helps persuade him.", [1]);
  next("alain", "Alain again", 23, "run", "Chapter 5 · Intermission", "Alain catches only the prince’s cape. Another escape begins, this time inside the opera house.");
  next("brush", "A brush", 24, "sister", "Chapter 5 · In the alley", "At a high window Jal sees the Silent Sister painting below. The prospect of injury in the fall suddenly seems less pressing.");
  next("break", "A tear", 25, "sister", "Chapter 5 · At the sill", "The obstruction finally gives way, slowing the fall. Jalan lands on a heap of dung.");
  next("chase", "The fissure", 26, "run", "Chapter 5 · The streets", "A crack pursues him around corners, through a street patrol and after him through windows.");
  next("split", "Light and dark", 27, "sister", "Chapter 5 · Impact", "The runner collides with Snorri. The fracture runs through both of them. Lawrence’s sequel notes identify the spell as the Silent Sister’s.", [0, 2, 4]);
  next("pull", "The pull", 28, "run", "Chapter 6 · The fork", "After Snorri leaves, one direction at a fork makes the sensation worse. The pull leads Jalan to the warehouse.");
  next("rescue", "Ropes cut", 29, "north", "Chapter 6 · Warehouse", "Snorri finds Jalan bound. He cuts him free and the two make their way between crossbowmen with doors as shields.");
  next("oar", "Together", 30, "north", "Chapter 7 · On the river", "The two compare their perceptions of the seer and the spell. Snorri intends to rescue his family. Jalan commits himself to the journey.");
  next("sea", "Two days", 31, "north", "Chapter 8 · The coast", "Two days on the Seleen bring the pair to sea. This duration applies only to the river journey.");
  next("fort", "The Black Fort", 32, "north", "Key · notes 1, 4 · Bitter Ice", "The northern expedition fails to save Snorri’s wife and surviving child. The quest to recover them will continue beyond death.", [4, 3], "recap");
  next("spirits", "The bonds", 33, "sister", "Key · notes 2–3 · Sunset and sunrise", "Aslaug visits Jalan at sunset and Baraqel comes to Snorri at sunrise. These are their allegiances as the sequel opens.", [4], "recap");
  next("trond", "Three return", 34, "north", "Key · notes 5–6 · Winter at Trond", "Jalan, Snorri and Tuttugu survive and winter at the port. Snorri now has Loki’s key. Wheel’s recap later distinguishes its theft and use at the door.", [4, 5], "recap");
  const tick = (t, label) => ({ t, label, major: true });
  const steps = [{ id: "step", mode: "linear", t0: 0, t1: 35 }];
  const eras = [["room", "The house", 0, 5.5], ["border", "Scorron", 5.5, 8.5],
    ["climb", "The wall", 8.5, 12.5], ["court", "Red March", 12.5, 17.5], ["order", "Alica’s orders", 17.5, 22.5],
    ["crack", "The opera", 22.5, 27.5], ["quest", "The north", 27.5, 35]]
    .map(([id, label, t0, t1]) => ({ id, label, t0, t1 }));
  const path = (name, note, ids) => {
    const own = ids ? ids.split(" ").map(id => events.find(e => e.id === id)) : events;
    return { name, time: "Prince of Fools", note, stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))] };
  };
  const routes = [
    path("Jalan’s telling", "The hound sends Jalan into a memory. The audience brings back Jalan’s first sight of the seer. The last three marks use the sequel’s recap."),
    path("The making of a hero", "Follow the reputation Jalan carries to the gate, from the pursuit he remembers to the performance he gives Melchar.", "cry riders boulders hero barrel street gate"),
    path("A child at the throne", "The child’s collapse explains why the adult tries to disappear among the grandchildren.", "naming saturnalia summon rank rebuke prisoner key"),
    path("Alain’s second chance", "The same pursuer sets off two flights through windows. The second takes the prince through a spell.", "blow door bush wall darin alain brush break chase split"),
    path("Snorri’s family", "The prisoner’s story becomes Jalan’s journey. Freedom in the warehouse carries a price on the river.", "prisoner shortcut split pull rescue oar sea fort trond"),
  ];
  return { ...gardenBase, id: companion + "-garden-timeline", name: "The chase inside the chase", sources: urls,
    note: "Read from left to right. Two plunges carry Jalan back to the battle and the naming. The chase through the streets binds him to Snorri. The last three marks draw on Lawrence’s notes for The Liar’s Key.",
    geography: { chart: "timeline", archetype: "warp", calendar: "Prince of Fools", cartouche: [295, 38],
      chronology: {
        basis: "Two interruptions disturb the order of the telling. The hound takes Jalan back two years. Hiding between his brothers takes him back to five and then thirteen.",
        uncertainty: "Vertical steps give sequence without elapsed time. The seer’s spell and the northern outcome are confirmed in The Liar’s Key. The last two points describe the same period at the end of the quest.",
        travel: "The rain barrel and roof belong in Vermillion. The horsemen belong at the border. The Seleen starts the long journey north.", refs: [0, 1, 2, 3, 4, 5],
      },
      warp: { mode: "narrative", readingScale: { unit: "passage", segments: steps, xLeft: 166, xRight: 1362 },
        storyScale: { unit: "sequence", segments: steps, yTop: 118, yBottom: 865 }, storyLabel: "Order of events",
        storyTicks: [tick(1, "At five"), tick(5, "Battle"), tick(9, "Garden"), tick(14, "Kings Way"), tick(19, "Audience"), tick(24, "Opera"), tick(30, "Seleen"), tick(34, "Winter")] },
      axis: { label: "Reading order", ticks: eras.map(e => tick((e.t0 + e.t1) / 2, e.label)) },
      eras, tracks: [{ id: "fear", label: "Pursuit on horseback", kind: "thread", tint: green },
        { id: "run", label: "Jalan runs", kind: "thread", tint: red },
        { id: "court", label: "Royal summons", kind: "thread", tint: gold },
        { id: "sister", label: "The Silent Sister", kind: "personal", tint: "#614979" },
        { id: "north", label: "Snorri", kind: "personal", tint: "#385477" }], events,
      links: [
        { from: "cry", to: "riders", kind: "retrograde", label: "Two years back", books: [Fools],
          ...ref("Chapter 1 · the hound", [0], "The hound is at the house. The horsemen ride on the border.") },
        { from: "hero", to: "barrel", kind: "time-jump", label: "Back to the wall", books: [Fools],
          ...ref("Chapter 1 · after the battle", [0], "Jalan has finished explaining his reputation. The wall still stands between him and Kings Way.") },
        { from: "rank", to: "naming", kind: "retrograde", books: [Fools], label: "First sight",
          ...ref("Chapter 3 · between his brothers", [1], "Fear of the figure by the throne sends Jalan back to the first time he saw her.") },
        { from: "saturnalia", to: "rebuke", kind: "time-jump", books: [Fools], label: "Back at court",
          ...ref("Chapter 3 · return to the present", [1], "The older Jalan tries to look anywhere but at the woman who terrified him at five.") },
        { from: "break", to: "split", kind: "causal", books: [Fools],
          ...ref("Chapter 5 · the crack. Key · note 8", [0, 4], "The spell Jalan tears through binds him to Snorri when the crack catches them.") },
      ],
      annotations: [
        { at: [238, 221], width: 327, title: "Why run?",
          text: "He credits fear in both pursuits. Only the battle at the border made a hero of him." },
        { at: [983, 548], width: 327, title: "Who sees the seer?",
          text: "The brothers seemed unable to see the Silent Sister. On the river Snorri can describe her as well as Jalan can." },
      ] }, books: [{ ...gardenBook(routes)[0], sources: urls,
        limits: "Opening chapters and author’s catch-up notes in the next two volumes. The last three events describe the close of Prince of Fools retrospectively." }] };
}
write(pursuit());

function vault() {
  const urls = ["https://www.penguinrandomhouseretail.com/book/?isbn=9780425268810", keyHarper, wheelText, redBooks, keyText];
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
  // Before the transformation the doors look like plain wood. Keep the
  // lit panels of the revealed vault and the earlier candle on separate cuts.
  const woodDoor = (x, y) => group(
    shape(box(x - 25, y - 96, 50, 96), "masonry", "#645449"),
    times(5, i => shape(box(x - 22 + i * 9, y - 92, 8, 91), "roof", i % 2 ? "#b78b58" : "#bc996c")),
    [y - 80, y - 16].map(v => [steel(box(x - 23, v, 22, 4)), steel(ring(x - 8, v + 2, 1.7))]),
    steel(ring(x + 14, y - 48, 4), "#ab9147"));
  const lit = times(13, i => {
    const x = i < 6 ? 82 + i * 78 : 846 + (i - 6) * 78;
    return [steel(box(x - 26, 445, 52, 20)), shape(box(x - 22, 449, 44, 12), "interior", "#fff0b6")];
  });
  const cut = fitScene(group(scene, lit), a, settlements, passages, 0.58, 14, 110);
  const { titles, regions, art, episode } = atlasPanels(a, settlements, stop, route);
  const door = episode(34, 681, 1, "loki", "Loki tests Kelem’s prison", "Prologue · the transformation", red,
    "Read the lower view first. The tap beside the black door changes the whole room. The upper cut shows what the candlelight had concealed.", [
      [66, 132, "Candlelight", "Prologue · Kelem’s failures", "Kelem summons Loki and describes his rule. To open any door one must unlock them all.", 1],
      [166, 144, "Silver goblet", "Prologue · the conjuration", "Loki drinks from a goblet. The wine darkens, the silver corrodes and a black glass key appears."],
      [305, 157, "Nearest door", "Prologue · fingers on wood", "Loki walks to the nearest door and touches the wood. A surface of black glass replaces it.", 1],
      [374, 158, "Glass wheel", "Prologue · palm against glass", "The eight spokes appear. Loki never turns the wheel."],
      [465, 142, "Wall beside it", "Prologue · a tap", "He touches the key to the adjacent wall. Light panels, poured stone and a distant corridor replace the bare room.", 1],
      [593, 160, "Other doors", "Prologue · Kelem’s death", "Loki goes from one door to another. He tells Kelem that one conceals his death without identifying which."],
      [729, 128, "Upward glance", "Prologue · silver steel", "Loki looks up at the hidden circle above the doors. Only now does he turn the key towards the ceiling.", 1],
    ], [1], [times(13, i => woodDoor(112 + 51 * i, 145)), shape(box(49, 87, 12, 53), "interior", "#e1d3a4"),
      shape([[55, 83], [46, 74], [55, 50], [63, 72]], "roof", "#c5581e"), steel(box(38, 139, 36, 7))], 780, 224);
  const stairs = times(9, i => shape(box(115 + 12 * i, 87 + 8 * i, 15, 9), "roof", "#916442"));
  const wake = episode(848, 35, 1, "knock", "The knocking at the Three Axes", "Chapter 1 · Trond", gold,
    "A door in the world of the waking interrupts a triumphal ride in a dream. Jal descends from the bedchamber to let Astrid in.", [
      [58, 81, "Bed furs", "Chapter 1 · the parade dissolves", "Hammering wakes Jalan in a cold room. He was riding to the queen’s palace in Vermillion.", 1],
      [121, 77, "Stairhead", "Chapter 1 · spring", "He struggles into his trousers before hurrying downstairs."],
      [217, 142, "Tavern floor", "Chapter 1 · empty tankards", "In the common room he finds upended tables, benches and sleeping drinkers.", 1],
      [295, 146, "Hearth", "Chapter 1 · Maeres", "The dog noses through bones at the hearth while its owner makes for the door."],
      [378, 130, "Erik’s place", "Chapter 1 · another blow", "Jalan steps over Erik Three-Teeth as the pounding resumes."],
      [459, 135, "Front door", "Chapter 1 · Astrid", "He answers the door and takes a blow. Opening it ends his hopes of a quiet morning.", 1],
    ], [4], [F.bed(68, 78, { scale: 2.3, sleeper: true }), stairs, F.fire(289, 141, { scale: 3 }),
      F.dog(339, 143, { scale: 2 }), woodDoor(455, 146), K.wall(20, 156, 480, 9)]);
  const flight = episode(848, 265, 1, "warning", "Tuttugu’s warning", "Chapter 1 · a second trip upstairs", red,
    "Tuttugu gets Jal moving again, but the prince has one reason to go back upstairs before seeking Snorri.", [
      [47, 144, "Broken stool", "Chapter 1 · splinters", "Tuttugu picks fragments from Jalan’s cheek and gets him back on his feet.", 1, [4]],
      [109, 122, "Doorway", "Chapter 1 · resisting Tuttugu", "Jal resists being dragged towards daylight until Tuttugu mentions Sorren’s men."],
      [179, 80, "Loose plank", "Chapter 1 · the chamber", "He goes back to stamp on the loose board and recover his valuables.", 1],
      [282, 146, "Foot of stairs", "Chapter 1 · clothes", "He rushes back down with an armful of clothes. His first thought is to flee into the hills."],
      [354, 143, "Bar shelf", "Chapter 1 · Floki", "Tuttugu finds the neglected sword behind the bar. Jalan learns that Snorri is preparing to sail."],
      [464, 144, "Carls Way news", "Chapter 1 · the messenger", "Tuttugu explains how Astrid had warning. Jalan runs out into the mud towards the masts.", 1],
    ], [1], [F.person(82, 130, { scale: 4, tint: green }), K.wall(119, 89, 77, 8), place(group(stairs), 79, 0), F.barrel(369, 143, { scale: 4 }),
      woodDoor(451, 151), K.wall(18, 157, 483, 8)]);
  const boat = episode(848, 494, 1, "trond", "Over the side at Trond", "Chapter 2 · the quay", green,
    "Jalan, Tuttugu and Snorri escape Sorren’s housecarls in a boat that looks too small for the three of them.", [
      [54, 116, "Dock wall", "Chapter 2 · wrong boots", "Jal reaches the busy waterfront dressed in haste. The armed men follow through the crowd.", 1],
      [151, 112, "The quay", "Chapter 2 · Tuttugu points", "Jal overtakes his companion on the way to the little boat."],
      [226, 111, "Quayside edge", "Chapter 2 · the shove", "Snorri looks up from the provisions. Tuttugu pushes the prince from behind."],
      [304, 160, "Bilge water", "Chapter 2 · landing", "Jal hits Snorri and ends up in the bottom of the boat. Tuttugu climbs down too.", 1],
      [387, 134, "Oars", "Chapter 2 · the Undoreth", "Jal starts fitting oars while his companions settle whether Tuttugu will come along."],
      [471, 119, "Open water", "Chapter 2 · out of port", "Snorri rows. Only when the port is well behind them does Jal succumb to seasickness.", 1],
    ], [1], [B.jetty(132, 120, { w: 211, h: 50 }), F.crowd(89, 114, { scale: 2.7, w: 27, n: 5, rows: 2, tint: gold }),
      shape([[254, 119], [416, 119], [381, 166], [283, 166]], "roof", "#98613b"), stroke([[288, 91], [365, 165]], 6),
      F.person(342, 119, { scale: 4.2, tint: green }), times(3, i => line([[245, 169 + 4 * i], [498, 169 + 4 * i]], 1.2))]);
  const mine = episode(848, 723, 1, "hel", "The door in the salt mine", "Closing scene · sequel recap", red,
    "The key passes from hand to hand below ground. Snorri steps through willingly. Jalan only crosses when Snorri pulls him through.", [
      [53, 144, "Mine depths", "Wheel · notes 8–9", "Jalan, Snorri, Kara and Hennan reach the place where Kelem lived. Aslaug takes the door-mage into the dark-world.", 1],
      [129, 125, "Snorri’s crossing", "Wheel · note 10. Key · publisher synopsis", "Snorri enters Hel to recover his family. This is a different opening from the hatch overhead in the prologue.", 2, [2, 3]],
      [203, 133, "Kara’s keeping", "Wheel · note 10, promise", "Jalan promises to follow and gives Kara the key to keep it safe from the Dead King.", 1],
      [278, 142, "The theft", "Wheel · note 10, hesitation", "Jalan loses his nerve and picks Kara’s pocket, regaining the key."],
      [357, 143, "Threshold", "Wheel · note 10 and chapter 3, the wrist", "The recap describes a push from the other side. When Jalan relives the crossing, Snorri tells him he could barely hold the door open long enough to pull him through."],
      [465, 143, "Hel", "Wheel · notes 6, 10", "Jal is pulled across. The different spellings Hel and Hell in the next volume refer to the same destination.", 1],
    ], [2], [K.arch(325, 43, 95, 124, { tint: "#676575" }), K.arch(337, 55, 70, 112, { tint: "#393347" }),
      F.person(133, 120, { scale: 3.8, tint: green }), F.person(249, 133, { scale: 3.2, tint: red }), F.person(202, 125, { dress: "robe", scale: 3.6, tint: gold }),
      times(5, i => F.rock(34 + i * 36, 163, { seed: 82 + i, w: 33, h: 21 + i }))]);
  Object.assign(titles, {
    "The room changes": emphasis(605, 63, 28), "Loki looks up": caption(653, 100, 18),
    "One wheel stays still": caption(154, 330, 19), "Thirteen arches": caption(665, 327, 20),
    "Twelve shine, one stays black": caption(665, 352, 15), "Loki": caption(308, 431, 16),
    "Kelem": caption(523, 441, 16), "On the floor": emphasis(133, 590, 21),
    "Green shoots": caption(293, 630, 17), "Worms": caption(469, 630, 17), "Bugs": caption(642, 630, 17),
    "Kelem says the world is poisoned": caption(421, 661, 17),
  });
  return { ...base, title: Key, id: companion + "-vault", name: "The door overhead", sources: urls,
    anchors: a, geography: { chart: "elevation", cartouche: [181, 66], horizon: 958, scale: { label: "Doors above and below" } },
    note: "Below the soil samples is Kelem’s room before the change. Above them is the same space transformed. The cut unfolds thirteen arches and recalls the wheel Loki leaves alone. The hatch is as thick as a man is tall. The staircases at right belong in Trond. Only the last scene takes us back underground. Colours, positions and all other dimensions are illustrative.",
    scene: group(cut, art), passages, places: { settlements, titles, regions: { "The shaft": panel(239, 120, 599, 415), "Vault and floor": panel(24, 271, 809, 665), ...regions } },
    books: [{ title: Key, sources: urls, routes: [fall, door, wake, flight, boat, mine],
      limits: "Prologue, chapters 1–2 and the recap and third chapter of The Wheel of Osheim. Resettlement from the east is Loki’s report. The mine follows the later account of the crossing and shows custody of the key, without identifying a particular arch." }] };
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
  const urls = [wheelAce, wheelText, otherWheel, redBooks, keyHarper];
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
    place(camelTrain(), 335, 40, { scale: 0.75 }),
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
  const inset = fitScene(scene, a, settlements, passages, 0.566, 16, 42, roads);
  const { titles, regions, art, episode } = atlasPanels(a, settlements, stop, route);
  const dunes = (left, peak, right) => shape(K.rough([[18, 164], [left, 125], [peak, 77], [right, 119], [495, 164]], { amp: 3, closed: false }), "interior", "#ddb36b");
  const mount = (x, y, robe) => place(camel("#b6753b", gold, -12, robe), x, y, { scale: 0.54 });
  const scout = episode(837, 30, 1, "scout", "Tahnoon rides ahead", "Prologue and chapter 1", gold,
    "The outrider sees something from the crest and loses his mount. His sword and tracks tell Jalan who followed him down.", [
      [48, 143, "Vanguard", "Prologue · watch", "The travellers rely on Tahnoon’s sight. He rides ahead in the heat." , 1],
      [117, 119, "Windward climb", "Prologue · the ascent", "He angles the camel up the long dune as the wind strips sand from the ridge."],
      [227, 77, "Dune crest", "Prologue · the wind shifts", "A howl rocks the rider. A shimmer above the sand gives him a glimpse of another place.", 1],
      [302, 128, "Fall", "Prologue · the shock", "Tahnoon tumbles from his perch and draws his saif. The camel bolts."],
      [365, 89, "Second lookout", "Prologue · the tear", "He scrambles up in time to see a man tumble out of the temple as the opening closes."],
      [450, 160, "Sword point", "Chapter 1 · the challenge", "Jalan turns to see a tribesman and the tracks of his descent. The man orders him back up the dune.", 1],
    ], [2], [dunes(124, 229, 310), mount(96, 117, "#3d3736"), F.person(431, 133, { scale: 3, tint: "#37333a" })]);
  const climb = episode(837, 261, 1, "ascent", "Jalan follows the tracks", "Chapter 1 · meeting Malik", red,
    "Jalan and the tribesman reach the column together. Malik provides a mount, giving the traveller a chance to stop the call for camp.", [
      [60, 157, "Hot sand", "Chapter 1 · escaping the temple", "Jal has landed in the Sahar with Loki’s key. Snorri’s rescue mission in Hell and Jal’s desire to escape have diverged.", 1, [1, 3]],
      [126, 113, "Footprints", "Chapter 1 · the saif", "The prince obeys the gesture of the blade, retracing the tracks of his captor on foot."],
      [182, 72, "First sight", "Chapter 1 · the crest", "Only part of a caravan is visible between the dunes from this height."],
      [251, 119, "Lost camel", "Chapter 1 · descent", "More Ha’tari approach before the travellers reach the column. One has recovered a riderless camel.", 1],
      [331, 145, "Bales and jars", "Chapter 1 · the full column", "The ground now allows Jal to see the scale and burden of the train."],
      [406, 152, "Malik’s sons", "Chapter 1 · the greeting", "The sheik names Jahmeen and Mahood. Mahood rides off and brings a camel for the stranger."],
      [468, 120, "Head of the train", "Chapter 1 · a raised arm", "Now mounted, he follows the sheik to the front. Jal speaks before Malik can make his order public.", 1],
    ], [1], [dunes(98, 177, 261), mount(302, 132), mount(439, 114, red)]);
  const tent = episode(837, 491, 1, "tent", "After the blast", "Chapter 2 · the ruined camp", green,
    "The blast dislodges tents and scatters the camels. Tarelle’s account changes what her father asks of the stranger.", [
      [56, 138, "Stampede", "Chapter 2 · regaining consciousness", "Camels charge towards Jalan as he comes round. He rolls aside beside one of Malik’s daughters.", 1],
      [135, 112, "The brothers", "Chapter 2 · Jahmeen and Mahood", "The sheik’s sons seize him. The dispersing sand reveals a camp with no standing tent."],
      [211, 144, "Dune foot", "Chapter 2 · Malik returns", "People gather near the dune. Malik comes back from the sands with guards and a few recovered animals.", 1],
      [317, 150, "Tarelle’s account", "Chapter 2 · her appeal", "She tells her father that Jalan saved her from the camels. He admits to us that his own confirming statement is a lie."],
      [425, 151, "Women’s tent", "Chapter 2 · a guard post", "Malik asks him to guard his daughters while he and his sons go after the goods and camels.", 1],
    ], [2], [mount(126, 106), mount(212, 135), B.tent(425, 146, { scale: 3.4, stripe: green })]);
  const bones = episode(837, 722, 1, "bones", "A defence between tents", "Chapter 2 · the rising dead", red,
    "The four sisters and a mounted guard help turn Jalan’s flight into a defence when there is no way out.", [
      [52, 149, "Tent flap", "Chapter 2 · after the rain", "Jalan emerges carrying a lamp. He points away to distract the retainers.", 1],
      [132, 129, "Broken sand", "Chapter 2 · first skeleton", "His gesture directs attention to a real danger. A skeleton rises and the onlookers retreat."],
      [221, 142, "The sisters", "Chapter 2 · the encirclement", "He backs towards Malik’s daughters as more bones rise on every side."],
      [295, 143, "Lamp stand", "Chapter 2 · Danelle’s suggestion", "Danelle points out the heavy stand. Its wooden shaft breaks through the first attacker.", 1],
      [390, 139, "Tarelle’s sword", "Chapter 2 · the rescue", "Tarelle cuts down a skeleton and hands Jalan the sword she has recovered."],
      [457, 119, "Relief riders", "Chapter 2 · the Ha’tari", "A rider on camelback crashes through the dead. The sheik and his sons dismount nearby.", 1],
    ], [1], [B.tent(92, 135, { scale: 3, stripe: red }), F.crowd(217, 128, { scale: 2, n: 4, rows: 1, w: 39, tint: green }),
      stroke([[297, 138], [297, 70]], 6), steel(ring(297, 66, 10), gold), mount(443, 111, "#544646")]);
  const march = episode(32, 585, 0.73, "march", "Malik abandons the tents", "Chapters 2–3", green,
    "The walking wounded follow Malik. His armed men protect the flanks while the Ha’tari hold off pursuit.", [
      [65, 149, "Abandoned tents", "Chapter 2 · Malik’s order", "The sheik calls on the survivors to leave the shelters and points out the valley.", 1],
      [165, 116, "Rear guard", "Chapter 2 · forming the column", "Ha’tari fight the dead at the rear as the wounded limp after the mounted leader."],
      [255, 128, "Recovered loads", "Chapter 2 · half a mile", "The column finds the remaining riders guarding the camels they have recovered.", 1],
      [348, 153, "Night march", "Chapter 2 · no stopping", "Malik urges them on through the night. Jahmeen fears the coming of the djinn."],
      [450, 124, "Written dunes", "Chapter 3 · Tarelle", "Tarelle spots writing on the slopes. Mahood will not tell the prince what it says.", 1],
    ], [1], [B.tent(74, 130, { scale: 2.3 }), mount(274, 120), F.crowd(402, 120, { n: 6, rows: 1, w: 53, scale: 2.3, tint: green })]);
  const spirit = episode(427, 585, 0.73, "djinn", "The door in the dune", "Chapter 3 · the djinn", red,
    "The storm encloses a struggle that Jalan himself may have translated into an image. The door vanishes as soon as he locks it.", [
      [59, 128, "Jahmeen’s eyes", "Chapter 3 · speaking to the rider", "Jal sees fire in Jahmeen’s eyes before the attack interrupts the journey.", 1],
      [149, 108, "Sandstorm", "Chapter 3 · back from Hel", "In the storm glowing grains outline the invisible djinn. Jalan senses it between him and his body."],
      [236, 150, "Trapdoor", "Chapter 3 · slipping", "He sees a trapdoor emerge as the sand falls away. He clings to the djinn rather than fall alone.", 1],
      [313, 141, "The lock", "Chapter 3 · key. Key · note 6", "He locks the trapdoor with Loki’s key. The door disappears and he is left with the key in the sand.", 2, [1, 4]],
      [373, 109, "Exposed dune", "Chapter 3 · half an hour", "Outriders find him crouched under a blanket."],
      [470, 148, "Reunion", "Chapter 3 · a tale for Malik", "As the outriders bring Jal back to the train, he claims to have drawn the djinn away on purpose.", 1],
    ], [1], [F.fire(121, 102, { scale: 3 }), steel(box(181, 126, 117, 19)), stroke([[241, 126], [241, 147]], 3), mount(396, 101, green)]);
  const city = episode(32, 766, 0.746, "hamada", "Jalan slips away", "Chapter 4 · Hamada", gold,
    "The earlier bearing has become an arrival. Jal leaves the sheik’s party and makes for the Mathema in search of Qalasadi.", [
      [65, 158, "City crowd", "Chapter 4 · slipping off the camel", "With the crowd’s attention on Malik, Jal dismounts and weaves away unnoticed.", 1],
      [148, 138, "Lake", "Chapter 4 · a sudden dip", "The drop reveals the water. The palace remains on the opposite shore."],
      [227, 128, "Amphitheatre", "Chapter 4 · Roman pillars", "He skirts the lake past the old steps and pillars.", 1],
      [321, 149, "Mathema", "Chapter 4 · the students", "A student rises to meet him. The puzzle door he remembers is gone."],
      [396, 116, "Spiral stair", "Chapter 4 · equations", "The stair winds up inside the tower’s outside wall."],
      [454, 72, "Yusuf", "Chapter 4 · halfway to Omega", "He stops for breath about halfway up and hears his name. Yusuf stands behind him.", 1],
    ], [1], [F.crowd(71, 145, { scale: 2.2, w: 46, n: 5, rows: 2, tint: red }), B.bridge(217, 109, { w: 112, arches: 4, h: 49 }),
      B.tower(416, 159, { h: 114, w: 61 })]);
  const transform = ([x, y]) => [K.round(16 + x * 0.566), K.round(42 + y * 0.566)];
  const label = (x, y, size) => caption(...transform([x, y]), size);
  Object.assign(titles, {
    "The Sahar": label(930, 24, 19), "North": label(cx + 87, 263, 14),
    "The abandoned stop": label(212, 337, 15), "Oasis": label(212, 384, 22),
    "Three miles west": label(212, 511, 16), "Hamada": label(cx, 720, 21), "Two days south": label(cx, 859, 16),
    "Malik leads them east": label(945, 317, 20), "Dusk comes early": label(943, 502, 15),
    "Tahnoon’s advice": label(1090, 692, 14), "A river of time": label(1090, 741, 20),
    "Malik hopes to outrun danger.": label(1090, 787, 13), "Jalan cannot tell if they crossed.": label(1090, 822, 13),
    "Hamada at last": emphasis(622, 808, 26),
    "The bearing is Malik’s.": caption(622, 853, 19), "Across the lake he sees": caption(622, 888, 18),
    "the caliph’s palace.": caption(622, 914, 18),
  });
  return { ...base, title: Wheel, id: companion + "-caravan", name: "The turn to the east", anchors: a, sources: urls,
    note: "The compass gives Malik’s bearings at the meeting. The oasis is abandoned. The route to Hamada takes several more scenes. Read down the right, then across the lower panels. Only the first diagram gives directions. Spacing, buildings and dunes are imagined. The trapdoor is Jalan’s perception.",
    geography: { chart: "land", cartouche: [193, 64], climate: "none", symbolScale: 1.13, scale: { label: "Bearings only" } },
    scene: group(inset, art), land: { coast: [], roads, hills: hills.map(h => h.map(transform)), deserts: [box(-64, -64, 1528, 1088)] },
    passages, places: { settlements, regions: { "Malik’s bearings": panel(20, 32, 808, 565), ...regions }, titles },
    books: [{ title: Wheel, sources: urls, routes: [turn, scout, climb, tent, bones, march, spirit, city],
      limits: "Prologue and chapters 1–4. Malik relays Tahnoon’s advice. Early dusk cannot confirm the crossing. Hamada remains a stated destination in chapter 1. In chapter 4 the prince enters the city." }] };
}
write(desert());

// An itinerary can compare cousins or follow testimony about a disputed heir.
// Parentage is asserted only by the lines, never by the sequence of the stops.
function familyTour(nodes, id, name, time, note, steps) {
  const visits = steps.map(([key, label, locator, note, refs]) => {
    const member = nodes.find(n => n.id === key);
    return { id: id + "/" + key, place: member.name, label, ...ref(locator, refs || member.refs, note) };
  });
  return { name, time, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))] };
}

function redMarch() {
  const urls = [gardenUrl, wheelText, redBooks, keyText, foolsAce, wheelAce, keyHarper];
  const nodes = [], edges = [];
  const member = (id, x, y, name, epithet, house, generation, locator, note, refs = [0], extra = {}) =>
    nodes.push({ id, at: [x, y], name, epithet, house, generation, w: 178, h: 76, size: 17,
      ...ref(locator, refs, note), ...extra });
  const kin = (from, to, kind, note, extra) => edges.push({ from, to, kind, note, ...extra });
  const front = { major: true, solid: true };
  member("fist", 150, 192, "Jalan", "Emperor’s Fist", "march", -4, "Prince · chapter 3, name day",
    "The queen invokes her grandfather’s grandfather when she names Jalan. The younger Jalan stops listening before he hears the charge in full. The long line skips the intervening generations.");
  member("queen", 464, 192, "Red Queen", "Alica Kendeth", "march", 0, "Prince · chapter 3, royal grandchildren. Wheel · notes 11–12",
    "Alica can call all ten grandchildren to the throne room. Jalan considers his father’s place in the family fixed, but he thinks his grandmother might choose her heir by quite another rule.", [0, 1], front);
  member("sister", 835, 192, "Silent Sister", "Sees the future", "twins", 0, "Prince · chapter 3, throne. Wheel · note 12",
    "Jalan knows the rumours about a hidden adviser. At five he pointed to the woman beside the throne, and Darin asked whom he meant. Lawrence later identifies the seer and Garyus as twins.", [0, 1, 4]);
  member("garyus", 1190, 192, "Garyus", "Controls a trade empire", "twins", 0, "Wheel · Author’s Note 12",
    "Alica’s older brother brings a network of commercial interests to the struggle. Both twins aid the younger sibling who actually rules Red March.", [1]);
  member("uncles", 218, 357, "Two uncles", "Hertert and his brother", "elders", 1, "Prince · chapters 3 and 6, the count and the warehouse",
    "Jalan places both uncles and their sons before his father. The warehouse reminds him of Uncle Hertert, whose patrols looked for opium coming upriver. The cardinal’s joke about Hertert’s prospects suggests even seniority guarantees little.", [0], { kind: "lineage" });
  member("father", 724, 357, "The cardinal", "Alica’s third son", "march", 1, "Prince · chapter 2, Roma Hall. Wheel · chapter 1, meeting Malik",
    "Jalan’s father holds the highest church office in Red March. The bishop speaks in his name even when it is the queen who wants her grandchildren brought to her. In the Sahar Jalan almost introduces himself to Malik as a cardinal’s son.", [0, 5]);
  member("mother", 1155, 357, "Jalan’s mother", "At the naming", "march", 1, "Prince · chapter 3, name day. Wheel · note 2",
    "In his earliest memory of the throne room Jalan can still see his mother in pearls beside his father. The later account of Edris Dean’s attack explains why he lost a sister too.", [0, 1]);
  const gen = 537;
  member("roland", 127, gen, "Roland", "Cut short", "elders", 2, "Prince · chapter 3, opening rebuke",
    "Roland starts to speak when Alica mentions a new generation of princes and princesses. She cuts him off. His unfinished announcement supplies no child for this tree.");
  member("rotus", 317, gen, "Rotus", "Third by right", "elders", 2, "Prince · chapter 3, Snorri’s evidence",
    "Jalan gives this unmarried student of history the third place in succession. Alica pauses in front of him when she asks who has sent the enemy to the ice.");
  member("serah", 507, gen, "Serah", "Alica’s favourite", "elders", 2, "Prince · chapter 3, question of the key",
    "Jalan thinks his cousin could outrank even Rotus in the queen’s eyes. Serah has an answer ready when Alica asks what a door needs. She gets a smile, without any declaration of succession.", [0], front);
  member("martus", 697, gen, "Martus", "Heavy horse", "march", 2, "Prince · chapter 3, commission",
    "Martus had a prospect of commanding the elite cavalry before Alica all but abolished it. He responds to the announcement of military service with a quiet snort.");
  member("darin", 887, gen, "Darin", "Nine at the naming", "march", 2, "Prince · chapters 3–4, name day and High Hall",
    "Darin was nine when his little brother pointed at the Silent Sister. Years later he takes the queen’s warning about an unborn in the city more seriously than Jalan does.");
  member("jal", 1077, gen, "Jalan Kendeth", "A third son too", "march", 2, "Prince · chapters 2–3, Surgeons’ Gate to the audience",
    "The guards at the gate remember a hero, according to Jalan. In the throne room he tries to shelter between his taller brothers. They share the colouring that makes him the little one.", [0], { ...front, aliases: ["Jal"] });
  member("unborn", 1267, gen, "Jalan’s sister", "Lost before birth", "march", 2, "Wheel · note 2 and chapter 5, Marco in Hell",
    "Edris’s sword trapped her in Hell. Marco warns Jalan what a brother’s death could make possible. Her potential as a sorceress is the inheritance at stake in the struggle over her soul.", [1]);
  member("snorri", 166, 736, "Snorri", "Of the Undoreth", "north", 1, "Prince · chapter 3, the fourth witness. The Liar’s Key · publisher’s synopsis",
    "The Red Queen’s agent bought Snorri in Kordoba. The prisoner looks at the Silent Sister before describing the division of his family during the raid on the Undoreth. He will need Loki’s key to follow his family into the realm of the dead.", [0, 2], { aliases: ["Snorri ver Snagason"] });
  member("wife", 426, 736, "Freja", "Snorri’s wife", "north", 1, "Prince · chapter 3, the queen’s question. Key · chapters 2 and 9, the promise and the cave",
    "Snorri sees the ghouls surround his wife. At sea he vows to bring her back. When he touches the key at Skilfar’s cave he remembers four names. He sees Freja’s hair again and feels disloyal at his attraction to Kara.", [0, 6]);
  member("emy", 166, 863, "Einmyria", "Emy to her father", "north", 2, "Key · chapter 7, the peg doll. Chapter 9, the key",
    "The door-mage presents a girl with a doll. Snorri thinks he recognizes his daughter Emy and surrenders the key for her. The creature attacks. In chapter 9 he identifies it as a demon in Einmyria’s form.", [6], { aliases: ["Emy"] });
  member("children", 426, 863, "Other children", "A promise at sea", "north", 2, "Prince · chapter 3, the Uulisk. Key · note 4 and chapters 2 and 9",
    "Snorri loses sight of the children. He hopes to rescue one surviving child at the fort. At sea he includes an unborn son in his vow. Egil and Karl occur beside Emy and Freja in his memory at the cave.", [0, 6], { kind: "lineage" });
  kin("fist", "queen", "ancestor", "Prince 3 · Alica names an ancestor four generations back.", { label: "Ancestor", pinLabel: true });
  kin("queen", "sister", "kin", "Prince 3 and Wheel note 12 · Alica’s elder sister.", { label: "Sisters", pinLabel: true });
  kin("sister", "garyus", "kin", "Wheel note 12 · Twin siblings of the queen.", { label: "Twins", pinLabel: true });
  kin("queen", "father", "parent", "Prince 2 · Alica grants her third son Roma Hall.");
  kin("queen", "uncles", "parent", "Prince 2–3 · The two sons ahead of the cardinal in Jal’s reckoning.");
  for (const cousin of ["roland", "rotus", "serah"]) kin("uncles", cousin, "kin",
    "Prince 3 · One of the queen’s other grandchildren. The family branch is grouped because Jalan does not identify the individual father here.");
  for (const child of ["martus", "darin", "jal"]) kin("father", child, "parent",
    "Prince 2–3 · Jalan names his two elder brothers and counts himself as their father’s third son.");
  kin("mother", "jal", "parent", "Prince 3 · Jalan remembers his mother at his naming.");
  kin("mother", "unborn", "parent", "Wheel note 2 · The same attack killed mother and unborn daughter.");
  const unions = [{ partners: ["snorri", "wife"], children: ["emy", "children"], kind: "marriage",
    note: "Prince 3 and Key 2, 7 and 9 · Snorri reports the raid, promises to recover his family and names his daughter. The remaining names stay together because Snorri gives no birth order." }];
  const tour = (...args) => familyTour(nodes, ...args);
  const routes = [
    tour("rank", "The tenth place", "Prince of Fools · chapters 2–3",
      "Trace Jalan’s version of his rights. His grouping by descent gives no warrant for assigning each cousin a number.", [
        ["queen", "A throne still occupied", "Prince 3 · first sight of the grandchildren", "The family has gathered at its ruler’s command. Jalan reckons that Alica has already held the seat forty years.", [0]],
        ["uncles", "The older lines", "Prince 3 · two uncles and their sons", "Jalan counts descendants of the two senior branches before moving on to the cardinal. He never sets out a complete numbered roll."],
        ["father", "Invested with a hall", "Prince 2 · return from Kings Way", "The third son of the sovereign has Roma Hall, built by papal craftsmen. Jalan measures his own portion against that conspicuous gift."],
        ["martus", "An expected command", "Prince 3 · the heavy horse", "Martus had the commission his younger brother envies. His future appeared to lie at the head of the elite force."],
        ["darin", "Another brother ahead", "Prince 2 · James’s summons", "Darin has already left with Martus. Their priority in getting to the audience reminds Jalan how much he resents their priority by birth."],
        ["jal", "A chamber and a commission", "Prince 2–3 · northern posting and the bronze doors", "Jalan gets one room and a post on foot. He calls himself tenth, a calculation that leaves the queen free to favour a cousin."],
      ]),
    tour("choice", "The queen’s other reckoning", "Prince of Fools · chapter 3",
      "Compare who speaks, whom Alica singles out and what the grandchildren take from the audience.", [
        ["roland", "An announcement lost", "Prince 3 · the opening address", "Roland tries to respond to the mention of new princes. Instead of hearing him out Alica accuses the family of fostering sedition."],
        ["martus", "Privilege withdrawn", "Prince 3 · the new army", "The loss of the cavalry cuts across the expectation that rank and horsemanship will place Martus above common soldiers."],
        ["rotus", "The historian", "Prince 3 · question to Snorri", "The queen looks at Rotus while asking Snorri about the enemy’s orders. Later she repeats his question about the location of the door."],
        ["queen", "Change the question", "Prince 3 · after the prisoners leave", "Alica wants her descendants to consider why death should have a door at all. She says belief can give a story force in the world.", [0]],
        ["serah", "The answer she wants", "Prince 3 · the door and key", "Serah offers the key. Her reward is the smile of the woman whom Jalan thinks might prefer her over Rotus."],
        ["jal", "Dismissal", "Prince 3 · leaving the throne room", "Jalan catches up with Serah to ridicule the warning. Her disgust shows how differently these two possible heirs have heard it."],
      ]),
    tour("names", "The name and the charge", "Prince of Fools · chapter 3",
      "A dynastic name reaches a five-year-old through a ceremony whose instructions he scarcely hears.", [
        ["fist", "An imperial namesake", "Prince 3 · fifth birthday", "Jalan remembers the title of the man in the speech even though his attention has already shifted away from the queen."],
        ["queen", "A question unanswered", "Prince 3 · the charge", "Alica asks for acceptance of a duty. The silence draws a second question and then a rebuke from the throne.", [0]],
        ["martus", "A prompt", "Prince 3 · the elbow", "Martus tries to prod the child into a reply. His intervention leaves the boy just as incapable of looking away from the throne."],
        ["sister", "A second face", "Prince 3 · shadow of the chair", "Jalan sees a figure beside the queen turn to look at him. His reaction interrupts the expected exchange of words.", [0, 4]],
        ["darin", "Whom does he mean?", "Prince 3 · the pointing hand", "Darin asks who is there. As an adult Jalan still wonders whether his brothers are genuinely unable to see the woman."],
        ["jal", "Named on the floor", "Prince 3 · collapse and return at thirteen", "The child falls when the woman touches him. Alica gives him his name anyway. Eight years pass before he is presented again."],
      ]),
    tour("legacy", "The cost of a brother", "The Wheel of Osheim · family revelations",
      "Follow the struggle between the sisters’ generation and its enemies down to the life Marco says could open a door.", [
        ["garyus", "A commercial ally", "Wheel · note 12", "Alica’s older brother wields commercial power. Birth order alone would say little about the resources the queen can draw on."],
        ["sister", "Sight", "Wheel · notes 11–12", "The other twin brings the power to anticipate events. Her silence conceals from outsiders the extent of her contribution to the queen’s war.", [1]],
        ["queen", "A rival behind the king", "Wheel · notes 11 and 15", "Alica aims to avert the disaster the Lady Blue seeks to hasten. Edris Dean serves that opponent.", [1]],
        ["mother", "The killer named", "Wheel · note 2", "Jalan seeks revenge on Edris. His memory of the attack binds a family grievance to the larger struggle between the two women.", [1]],
        ["unborn", "A dangerous inheritance", "Wheel · note 2 and chapter 5, the tree", "Power that might have made the child a sorceress makes her valuable to the Dead King. Marco describes a lichkin’s interest in that power."],
        ["jal", "A brother at risk", "Wheel · chapter 5, Marco’s warning", "A brother’s death could allow the return. Jalan asks whether his sister can be saved, a question quite different from his earlier resolve to avenge her.", [1]],
      ]),
    tour("horse", "A prince without a horse", "Prince of Fools · chapters 2–4 and The Liar’s Key · chapter 1",
      "The brothers and cousins hear Alica’s call to arms. Follow the disagreement over what service a prince can expect to inherit.", [
        ["father", "The summons", "Prince 2 · Bishop James", "Jalan questions whether the cardinal could have issued a dawn summons. James concedes the order came from the queen.", [0]],
        ["queen", "A change in tactics", "Prince 2–3 · the northern hills", "Alica sees Scorron’s persistence with cavalry on rough ground as a weakness. Her own grandsons will have to fight on foot.", [0]],
        ["martus", "Five years too late", "Prince 3 · Alica calls for soldiers", "The queen drastically reduced the heavy horse five years before this audience. Jalan reads his brother’s response in light of the command he had stood to gain."],
        ["darin", "A threat within the walls", "Prince 4 · over breakfast", "Darin has heard the warning about an unborn inside Vermillion. Jalan has to ask what the word means."],
        ["jal", "The cavalry restored in sleep", "Key 1 · Street of Victory", "The glorious horse and the place at the head of the column are finally his in a dream. The first sign of waking is the noise that breaks up the parade.", [3]],
      ]),
    tour("oath", "Two families at the audience", "Prince of Fools · testimony and consequences",
      "Follow a prisoner’s account into the royal household. What sounds like a warning to the cousins is a rescue to Snorri.", [
        ["queen", "The fourth prisoner", "Prince 3 · chamberlain’s introduction", "An agent of the queen has purchased the Norseman. She wants his account of the dead to frighten the young royals into action.", [0]],
        ["snorri", "A misdirected watch", "Prince 3 · attack on the Undoreth", "Sentries look north while ships enter the river by night. Snorri identifies a rival, Sven Broke-Oar, as one of the guides."],
        ["wife", "Unable to help", "Prince 3 · the effect of the darts", "Snorri can describe what the ghouls did around his wife precisely because he was immobilized close enough to see."],
        ["children", "Beyond his view", "Prince 3 · the flight. Key · note 4. Wheel · note 10", "The plural here belongs to the raid. The sequel’s recap names only one surviving child as a target of the failed rescue. Snorri will enter the very realm whose door Alica asks the cousins to consider.", [0, 1, 6]],
        ["emy", "A likeness in the doorway", "Key 7 · the hostage", "A threat to the apparent child is enough for Snorri to hand over the key he meant Jalan to keep safe. Tuttugu drives the creature away.", [6]],
        ["jal", "A different wish", "The Liar’s Key · publisher’s synopsis. Wheel · note 10", "Where Snorri wants to bring back his family, Jalan wants the comforts of home. When Snorri enters Hel, Jalan hesitates and tries to keep the key.", [1, 2]],
      ]),
  ];
  const marks = [...illustration(B.gatehouse(713, 855, { scale: 2.6, shut: false }), "card"),
    lettering(1080, 702, "A hero at the gate", 32), lettering(1080, 749, "Melchar opens the gate for Jalan.", 23, true),
    lettering(1080, 789, "The queen’s guards give him a glare.", 23, true),
    lettering(1080, 854, "Rotus ranks third, Jalan tenth.", 24)];
  return { ...gardenBase, id: companion + "-garden-kin", name: "Two third sons",
    sources: urls,
    note: "Jalan counts two older branches before his father’s. Follow the three cousins as a group. Their individual fathers, the order of the elder brothers and the choice of an heir stay open. The gate is imagined. The separate household comes before the queen in Snorri’s testimony. The family tours include spoilers from Lawrence’s sequels.",
    geography: { chart: "genealogy", cartouche: [700, 53], nodes, edges, unions,
      houses: [{ id: "march", name: "Red March", color: red }, { id: "elders", name: "Cousins", color: gold },
        { id: "twins", name: "Alica’s elders", color: green }, { id: "north", name: "Undoreth", color: "#385477" }],
      bands: [
        { id: "women", kind: "generation", label: "Namesake, sovereign and advisers", left: 27, right: 1373, top: 100, bottom: 255 },
        { id: "brothers", kind: "generation", label: "Cousins", left: 27, right: 1373, top: 453, bottom: 602 },
        { id: "north", kind: "house", label: "Snorri’s testimony", left: 27, right: 554, top: 632, bottom: 927 },
      ],
      vignettes: [{ name: "Two sets of guards", ...ref("Prince · chapters 2–3, Surgeons’ Gate and the doors to the throne room. Key · chapter 1, dream of the palace", [0, 3],
        "Jalan tips the gatekeeper and counts on his reputation. His grandmother’s guards give him a cold reception. Once inside, he can still number his place behind Rotus. In the sequel’s opening dream he approaches the palace in triumph."), marks }] },
    books: [{ ...gardenBook(routes)[0], sources: urls, limits: "The succession is Jalan’s reckoning in Prince of Fools. Snorri’s testimony and the names he recalls in The Liar’s Key describe the northern family. The passage leaves the unborn son unnamed. Later revelations about the twins and Jalan’s family come from The Wheel of Osheim." }] };
}
write(redMarch());

// The seven paragraphs are the continuous excerpt above the divider in
// Lawrence’s post. The gate frames the turn from a general rule to “yours”.
function solomon() {
  const title = "Solomon", spec = [];
  const urls = ["https://www.marklawrence.buzz/2022/10/critiquing-my-own-first-pages-solomon.html",
    "https://www.marklawrence.buzz/2022/02/first-lines.html",
    "https://www.marklawrence.buzz/2024/12/sales-of-my-short-stories.html",
    sources[2],
  ];
  const claim = (id, name, paragraph, note) => ({ id, name, books: [title],
    ...ref("Solomon · first page · paragraph " + paragraph, ({ rule: [0, 1], slopes: [0, 3] })[id] || [0], note) });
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
    "Jorg thinks most people would rule out dividing a baby under any circumstances. He rules it out only in the absence of a good reason. Lawrence’s First Lines entry reproduces both formulations and stops at Jorg’s challenge to compare them.");
  passage(2, "comma", "A single comma", "How much can it hide?", "All of hell, Jorg says.",
    "The familiar devil in the details gives way to a whole hell concealed by punctuation. Jorg has just asked us to notice a change of wording.");
  passage(3, "heroes", "What stops a hero?", "A moral dilemma.", "Jorg often misses his.",
    "Gilgamesh and Superman belong to ancient literature for Jorg. He declines to call himself a hero. His usual way past a moral difficulty is to overlook it.");
  passage(4, "slopes", "A steep kingdom", "The road made morals easy.", "Ruling brings rocky slopes.",
    "Jorg contrasts the brothers’ level moral ground with the peaks and gorges of his tiny realm. He was fourteen when he took the throne. On his wedding vigil in King of Thorns, chapter 1, he counts four years of rule.");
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
  for (const [x, id, title, locator, refs, note] of [
    [221, "opening", "First Lines · 2022", "First Lines · Solomon, February 2022", [1],
      "Lawrence lists the first exchange of propositions under Solomon, separately from the fourteen Road Brothers entries. It poses a question before any named speaker brings news."],
    [1179, "outside", "Outside Road Brothers", "Sales of my short stories · December 2024, Broken Empire paragraph", [2],
      "Lawrence tentatively counts Solomon among four exceptions to the collection. The other titles he names are Morality Tale, The Bigger Bastard and Unholy Ghost."],
  ]) {
    spec.push({ mark: "card", id, name: title, books: ["Solomon"], ...ref(locator, refs, note),
      box: [x - 154, 790, 308, 54], title, shape: "page", size: 24, tint: "teal" });
  }
  return { ...base, title, id: companion + "-solomon", name: "A claim at the gates", sources: urls,
    note: "Read paragraphs one to three on the left and four to six on the right. The arch holds the seventh, when Lord Makin interrupts. Broken outlines mark the words he reports. The gate and peaks are imagined. The page gives no view of a child. The flanking notes locate the story in Lawrence’s lists.",
    geography: { chart: "diagram", archetype: "board", cartouche: [229, 93], spec },
    books: [{ title, sources: urls, routes: [], limits: "Lawrence’s first page, printed above his commentary on 18 October 2022. Makin’s warning leaves the claim and the outcome open." }] };
}
write(solomon());
