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
function fitScene(scene, anchors, settlements, passages, k, x, y, roads = [], rise = 1) {
  const move = ([u, v]) => [K.round(x + u * k), K.round(y + v * k * rise)];
  const scaled = place(scene, x, y, { scale: k });
  if (rise !== 1) for (const item of [...scaled.structures, ...scaled.lines])
    item.points = item.points.map(([u, v]) => [u, y + (v - y) * rise]);
  for (const at of Object.values(anchors)) at.splice(0, 2, ...move(at));
  for (const s of Object.values(settlements)) s.offset = s.offset.map((d, axis) => K.round(d * k * (axis ? rise : 1)));
  for (const p of passages) p.via = p.via.map(move);
  const stops = new Set(Object.values(anchors));
  for (const road of roads) road.points = road.points.map(p => stops.has(p) ? p : move(p));
  return scaled;
}

function atlasPanels(anchors, settlements, stop, route, rise = 1) {
  const titles = {}, regions = {}, art = [];
  function episode(x, y, k, id, name, time, tint, note, points, refs, sketch, w = 520, h = 215) {
    regions[name] = panel(x, y, x + w * k, y + h * k * rise);
    const scenes = points.map(([dx, dy, placeName, locator, text, zoom = 2.3, source, number], i) => {
      const key = id + "-" + (number || i + 1);
      anchors[key] = [K.round(x + dx * k), K.round(y + dy * k * rise)];
      const step = stop(key, placeName, [0, zoom === 1 ? Math.round((189 - dy) * k * rise) : i % 2 ? -21 : 22], placeName, locator, source || refs, text);
      Object.assign(settlements[placeName], { major: zoom === 1, minZoom: zoom });
      return step;
    });
    const bends = scenes.slice(1).map((s, i) => {
      const [u, v] = anchors[scenes[i].key], [a, b] = anchors[s.key];
      return [[K.round((u + a) / 2), K.round((v + b) / 2)]];
    });
    const trip = route(id, name, time, tint, note, scenes, bends);
    if (sketch) {
      titles[name] = emphasis(x + k * w / 2, y + 28 * k * rise, k * (rise < 1 ? 20 : 22));
      const view = place(group(frame(0, 0, w, h, 1.2), sketch,
        pointer(points.map(([u, v]) => [u, v]), tint, 0.51)), x, y, { scale: k });
      if (rise !== 1) for (const item of [...view.structures, ...view.lines])
        item.points = item.points.map(([u, v]) => [u, y + (v - y) * rise]);
      art.push(view);
    }
    return trip;
  }
  return { titles, regions, art, episode };
}

const companion = "broken-empire";
const base = { companion, category: "Fantasy", author: "Mark Lawrence", preview: [0, 0, 1400, 960] };
const [P, Kt, E, R, Fools, Key, Wheel] = ["Prince of Thorns", "King of Thorns", "Emperor of Thorns",
  "Road Brothers", "Prince of Fools", "The Liar’s Key", "The Wheel of Osheim"];
// Edition links open authorized samples. These short labels cite the chapter
// text used beyond the samples, independently of the linked front matter.
const empireText = "Emperor of Thorns, HarperVoyager 2013";
const foolsText = "Prince of Fools, Ace 2014";
const osheimText = "The Wheel of Osheim, HarperVoyager 2016";
const witness = "Links open edition samples. Later chapters were checked in unlinked English transcriptions.";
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
  "The opening and A Rescue give different views of the household. Later evidence includes the Haunt and Lawrence’s recap in Emperor of Thorns. Jorg tells us who recognized Gomst. No one takes a poll of the brothers.",
  "The October diary records a plan. In King 23 Katherine points to Hanna’s grave. Jorg recovers pages below Rigden Rock in King 49. Katherine herself reappears in Emperor 48 and 52.",
  "Emperor opens with the escort. Do not assume Kennick’s support from the timber negotiation. The declaration is heard only in chapter 52, where Taproot’s subtotal is disputed.",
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
  const a = { church: [713, 245], road: [891, 245], cages: [1198, 245],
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
    ], [[[802, 245]], [[1045, 245]]]);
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
    shape(box(663, 221, 693, 35), "masonry", "#c1ac8b", "brick"),
    times(13, i => {
      const x = i < 6 ? rng(764, 811) : rng(973, 1024), y = rng(155, 214);
      return [line([[x - 7, y - 15], [x, y], [x, y - 24], [x, y], [x + 6, y - 20]], 1.7),
        line([[x - 13, y], [x + 16, y]], 1.1)];
    }),
    B.church(719, 221, { scale: 0.71, spire: false }),
    F.rider(891, 223, { scale: 3.15, gait: "gallop", tint: red }), gibbet(1198, 221),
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
  const main = fitScene(scene, a, settlements, passages, 0.57, 14, 98, roads, 0.79);
  const { titles, regions, art, episode } = atlasPanels(a, settlements, stop, route, 0.57);
  const rescue = episode(837, 26, 1, "fire", "Makin in the Healing Hall", "A Rescue · after the ambush", red,
    "A week after the attack on the carriage Makin learns the prince is still in the burning hall. The building was once a family church.", [
      [57, 146, "Barracks", "A Rescue · Aubrek", "A new recruit wakes Makin with the news of a fire.", 1],
      [118, 154, "Castle yard", "A Rescue · the glow", "The siege bell has stayed silent. Makin orders buckets from the East Well but runs to the hall himself."],
      [184, 119, "Hall wall", "A Rescue · Friar Glenn", "The heat stops him just short of the wall. He asks the friar whether Jorg is inside."],
      [265, 136, "Rear door", "A Rescue · choir loft", "He runs around the building to the door once used to reach the loft. Smoke nearly drives him back.", 1],
      [333, 152, "Short corridor", "A Rescue · the smoke", "Inside, Makin follows a short passage to the great hall. He can breathe only near the floor."],
      [395, 131, "Pallets", "A Rescue · the search", "Bedding lies overturned among the pallets. A bundle in the smoke proves to be an orderly."],
      [458, 149, "Great hearth", "A Rescue · Cerys", "Makin sees the boy from floor level and drags him towards safety. His next clear memory is back at the barracks.", 1],
    ], [7], [B.house(65, 138, { scale: 1.6 }), B.church(227, 111, { spire: false, scale: 1.15 }), F.fire(208, 87, { scale: 3 }), F.bed(412, 123, { sleeper: true, scale: 3 })]);
  const cells = episode(837, 158, 1, "cells", "The Nuban takes the keys", "Prince · chapters 12–13", green,
    "From a visit to the condemned to an escape with them. Jorg and Lundist hear the screams before seeing the prisoner.", [
      [57, 83, "Iron door", "Prince 12 · the tutor’s doubt", "Lundist hesitates. Jorg brushes past him to demand entry to the dungeons.", 1],
      [133, 126, "Warder", "Prince 12 · the keys", "The door swings inward. Jorg draws his dagger and gets past the man who answered."],
      [211, 151, "Dungeon passage", "Prince 12 · the scream", "The noise recalls his mother’s suffering. Jorg shakes free from Lundist and runs towards it."],
      [267, 139, "Torchlit room", "Prince 12 · the entrance", "He sees cell doors on three sides of a wide chamber.", 1],
      [331, 122, "The Nuban", "Prince 12 · the centre", "Two men are torturing the prisoner. Jorg asks why and studies the marks on his skin."],
      [389, 149, "Left cell", "Prince 13 · Berrec’s keys", "The Nuban takes the keys and moves towards the cell on Jorg’s left. The boy moves with him."],
      [458, 128, "Exit corridor", "Prince 13 · Price goes first", "The Nuban suggests he stay. Jorg steps over Lundist and follows the freed men.", 1],
    ], [6], [K.wall(30, 95, 100, 58), times(4, i => K.window(177 + i * 64, 59, 36, 44, { bars: true })), F.person(455, 125, { scale: 4.6, tint: green })]);
  const castle = episode(837, 290, 1, "return", "The prince comes home", "Prince · chapter 14", red,
    "The royal identification at the gibbet now has practical force. Gomst names the prince to Coddin and the party gains an escort.", [
      [46, 128, "Norwood", "Prince 14 · departure", "The brothers ride out past the silent villagers. Makin is glad to be back on familiar ground.", 1],
      [114, 104, "Crossroads", "Prince 14 · Gerrod", "Jorg and Makin overtake Rike and Burlow at the crossing as the column closes up."],
      [179, 128, "Coddin’s post", "Prince 14 · pikemen", "Gomst identifies Jorg to Coddin. The captain leaves the garrison to his second and brings two dozen riders."],
      [246, 133, "Bains Town", "Prince 14 · Main Street", "Minstrels greet the prince and Nossar invites him to stay. Jorg wants to sleep in the castle.", 1],
      [323, 149, "River trail", "Prince 14 · turning Gerrod", "Jorg turns the horse away from Nossar and leads the riders round by the river."],
      [398, 107, "Cliff path", "Prince 14 · Crath City", "They avoid the sprawl of the city. Jorg can see the lights below."],
      [451, 92, "Tall Castle", "Prince 14 · last portcullis", "The gate captain asks for Jorg, Gomst and Bortha. He offers quarters in the Low City for the men.", 1],
    ], [6], [F.rider(84, 99, { scale: 2.2, tint: red }), B.house(243, 121, { scale: 1.5 }), B.gatehouse(453, 93, { scale: 0.8 })]);
  const gelleth = episode(837, 422, 1, "gelleth", "Under Castle Red", "Prince · chapters 24–35", gold,
    "Coddin is to give the enemy a prince to follow. The real prince goes underground. The last stop is the brothers’ view back at Mount Honas.", [
      [56, 128, "Watch keep", "Prince 24 · a change of command", "Jorg makes Coddin Watch Master. In the keep he tells the captain to let slip that Jorg will accompany his force into Gelleth in disguise.", 1],
      [118, 149, "Ancrath Plains", "Prince 24 · the real destination and 26 · the rains", "Jorg tells Makin they are bound for the Gorge of Leucrota. The rain follows the party from the plains to the mountainous border."],
      [175, 137, "Pillared halls", "Prince 29 · after the thousand steps", "Jorg has been counting steps on the approach to the Great Stair. Once they reach the top of this lesser stair Gorgoth leads them through the halls."],
      [224, 156, "Builder shaft", "Prince 30 · the fallen crossbow", "A necromancer holds the Nuban at the edge of a drop. Jorg picks up the Nuban’s bow and sends the bolt through both of them. Both fall into the shaft."],
      [280, 123, "Great Stair", "Prince 31–32 · the narrow entrance", "A second necromancer bars the way. Jorg kills him and eats part of his heart. The brothers hear the dead behind them as they climb.", 1],
      [340, 95, "Builder vault", "Prince 34 · Makin’s refusal", "Makin argues against releasing the contents of the vault across Gelleth. Jorg orders Rike to take a single sphere higher up the mountain and heat it."],
      [403, 143, "Escape tunnel", "Prince 35 · grey mud", "Jorg and Makin still have the mud of the tunnel on their armour. They are already on their way down when Makin wonders why they have seen no effect."],
      [463, 149, "Honas slope", "Prince 35 · looking back", "The castle is still visible against the mountain. The light comes first. Then the blast catches the men on the slope. A rising cloud marks where Mount Honas stood.", 1],
    ], [6], [B.tower(62, 119, { scale: 0.63 }), times(4, i => K.arch(126 + 32 * i, 66, 30, 57, { tint: "#816553" })),
      stroke([[240, 145], [240, 126], [261, 126], [261, 108], [282, 108], [282, 90], [303, 90]], 6),
      steel(ring(337, 80, 16, 16), "#b29051"), shape([[364, 118], [416, 62], [438, 57], [496, 126]], "foundation", "#827471", "diagonal"),
      B.gatehouse(427, 65, { scale: 0.44 }), F.fire(460, 111, { scale: 3.1 })]);
  const renar = episode(837, 554, 1, "renar", "The tourney at the Haunt", "Prince · chapters 45–49", red,
    "Jorg must draw Renar’s men away from the gate and keep it open long enough for the Watch. He can see both actions at once through Corion’s eyes.", [
      [58, 145, "Tourney field", "Prince 45–46 · orders to the brothers", "Coddin’s men would be recognized. Jorg relies on the brothers to pass as part of the crowd until the time comes to hold the castle gates.", 1],
      [126, 135, "The lists", "Prince 46 · Alain’s horse", "As the fighting spreads beyond the ring, guards leave their posts to help the count. Jorg turns the stolen mount towards the stands."],
      [195, 99, "Royal stand", "Prince 47 · the charge", "The horse carries Jorg up through Renar’s chair. The count gets away. Corion takes hold of Jorg and shows him the battle from the air."],
      [255, 134, "Tinker’s cart", "Prince 47 · the hawk’s view", "In this borrowed view Jorg sees Gorgoth roll out from under a covering of sacks and head for the gates. The brothers are fighting all across the field.", 1],
      [312, 154, "Burlow’s stand", "Prince 47 · after the horse kicks", "The kick drives Jorg into Corion. With the enchanter dead Jorg shows his severed head to the soldiers and crosses the field that Burlow has fought to hold."],
      [373, 124, "Portcullis", "Prince 48 · a false name", "Jorg gives Alain Kennick’s name to get through the spearmen. Gorgoth is still holding up the portcullis. Gog crouches in its timbers."],
      [427, 142, "Great keep", "Prince 48 · a true name", "This time Jorg removes his helm and declares his claim in his own name. He runs at Count Renar in front of his assembled men."],
      [469, 83, "Corion’s room", "Prince 49 · looking down", "Jorg writes as king in the tower, with Gog at the fire and Rike drilling the soldiers below. His uncle is still alive.", 1],
    ], [6], [F.rider(90, 126, { scale: 3.5, gait: "gallop", tint: red }), K.wall(153, 93, 73, 26), F.throne(191, 92, { scale: 1.92 }),
      F.person(268, 126, { scale: 3.2, tint: gold }), B.gatehouse(375, 117, { scale: 0.96 }), B.tower(459, 111, { scale: 0.75 })]);
  const north = episode(837, 686, 1, "north", "Gog and the fire mage", "King · four years earlier, chapters 6–21", green,
    "A prince blocks the mountain road, a child sets fire to his bedding and a mage offers a dangerous remedy. Follow the party north across the Rhyme.", [
      [57, 133, "Renar road", "King 6 · the roadside rock", "Gog rides behind Jorg. Jorg steps up onto a rock to face the Prince of Arrow. The visitor knows exactly who he is and tells him who will inherit Ancrath.", 1],
      [90, 144, "Perechaise", "King · cemetery memory before 11, then 23 and 26 March, Year 99", "In Rennat Forest Jorg and Katherine meet at the graves. She points out where Hanna lies. Her diary describes Gog hiding among the bushes and Gorgoth carving wood nearby."],
      [120, 151, "Kentrow hills", "King 15 · the burning blankets", "Gog’s nightmare drives the party from a dry canyon. Sim rescues the horses. Gorgoth and Jorg wait for the rocks to cool before going back."],
      [181, 115, "Lion’s cage", "King 16 · Taproot’s circus", "Jorg pulls the pin from the cage door and leaves the choice of freedom to the lion. He follows Serra to find out what Gog has burned."],
      [248, 144, "Remagen", "King 17 · the bridge", "The riders lead their horses over holes in the metal decking of the bridge across the Rhyme. They put distance between themselves and the circus along the North Way.", 1],
      [305, 123, "Duke’s hall", "King 20 · the lamp and the trolls", "Gog explains the fire to Duke Alaric. Gorgoth explains why trolls serve Ferrakind. Those that escape him face hunters beyond the Heimrift."],
      [356, 137, "Heimrift", "King 21 · leaving Makin", "Makin wants nothing to do with Ferrakind. Jorg leaves him with the Danes and goes after the mage in the hope that Gog can live with the fire."],
      [413, 106, "Meltwater", "King 21 · the tunnel", "A hole in the crater ice releases the shallow lake on top. The torrent reaches the mouth of the tunnel and washes Ferrakind away."],
      [465, 143, "Halradra", "King 21 · the cathedral cavern", "Jorg dives at Gog as the water strikes. He can smell the trolls as they carry him away from the flood, badly burned and in the dark.", 1],
    ], [2], [F.rider(65, 124, { scale: 2.7, tint: green }), F.fire(118, 124, { scale: 3.6 }), K.window(157, 64, 54, 50, { bars: true }),
      K.arch(219, 117, 60, 41), B.house(316, 114, { scale: 1.35 }),
      shape([[358, 98], [389, 52], [443, 55], [499, 121], [460, 123], [431, 95]], "foundation", "#767b78", "diagonal"),
      steel(ring(415, 54, 27, 7), "#96b6be")]);
  const eyes = episode(837, 818, 1, "kai", "Kai’s sight above the Finger", "Emperor · prologue", green,
    "Kai’s body stays on the promontory. Only his vision follows the water and enters the mist. The descent brings him back to Sula.", [
      [62, 133, "Old-stone", "Prologue · the knuckle", "Kai stands by a single block on the Finger, a promontory above the marsh.", 1],
      [136, 73, "Cloud gap", "Prologue · the first rise", "His viewpoint separates from his flesh until he can see himself beside the stone."],
      [199, 93, "Reed Sea", "Prologue · the sliver", "The whole promontory appears tiny against the spread of reeds below."],
      [256, 127, "River Rill", "Prologue · the ribbon", "From above, the watercourse shows as a narrow silver line.", 1],
      [321, 116, "Lake of Glass", "Prologue · beyond the river", "His view takes in the lake where the river ends. No boat or rider makes this passage."],
      [384, 63, "Mist", "Prologue · the seris", "As Kai rises again a seris takes shape from the mist and delivers a warning."],
      [460, 145, "Fingertip", "Prologue · Sula", "His vision dives back towards Sula. Only once the sight has returned does he walk towards her.", 1],
    ], [4], [steel([[40, 132], [46, 67], [76, 59], [84, 133]], "#87796c"), F.person(451, 132, { scale: 3, dress: "robe", tint: red })]);
  const later = atlasPanels(a, settlements, stop, route, 0.78);
  const south = later.episode(33, 548, 0.73, "south", "South to House Morrow", "King · four years earlier, chapters 28–44", red,
    "After Gog is lost, Gorgoth stays behind in the Heimrift. On the way to Jorg’s mother’s people the survivors of Gelleth encounter their dead.", [
      [54, 134, "Rhyme ferry", "King 28 · Gorgoth stays behind. King 30 · the southward crossing", "On the outward journey Jorg preferred the old bridge at Remagen. This time he trusts the party to one of the river barges he once scorned.", 1],
      [114, 103, "Aups", "King 30 · the foothills", "The companions follow the barren valleys at the edge of Teutonia. They leave the broken rock behind as they cross the heath into the southern forests."],
      [176, 148, "Cantanlona", "King 30 · a broken bridge", "Faced with the marshes, Jorg dismounts and leads Brath by the reins. He and Makin follow a woman into a house in the mist."],
      [226, 122, "Ruth’s house", "King 31 · the false village", "Ruth and her mother start to burn. Jorg and Makin retreat from the house, see the light of the Gelleth explosion again and watch the buildings sink."],
      [267, 154, "Marsh mound", "King 34 · Chella’s circle", "Trapped on a patch of higher ground, Jorg calls up the ghosts of those he killed at Gelleth. When their screams die away Chella and her dead have gone.", 1],
      [328, 123, "Barlona", "King 40 · harbour quays", "Jorg heads past the great vessels to the shabbier merchant ships on the harbour margins. He spots Makin and some of the brothers trailing him."],
      [378, 149, "Sea-goat", "King 40 · Captain Nellis", "Jorg bargains down the fare. The ship sails for the Horse Coast, the peninsula where his mother’s family lives."],
      [422, 120, "Wine cellar", "King 42 · beyond the empty bottles", "At his grandfather’s castle Jorg finds a speaking image of Fexler Brews. The machine preserved only part of the original man."],
      [468, 98, "Morrow", "King 43–44 · the refectory and the ring", "Fexler’s explanation of the Builders’ work precedes a poisoning at Castle Morrow. On a later visit Jorg looks through a ring at a living landscape far away.", 1],
    ], [2], [steel([[31, 102], [92, 102], [80, 119], [40, 119]]), B.house(202, 122, { scale: 1.34 }),
      times(3, i => F.person(245 + 19 * i, 130 - (i % 2) * 20, { scale: 2.5, tint: "#877e70" })),
      steel([[323, 106], [406, 106], [389, 124], [339, 124]]), stroke([[363, 113], [363, 48]], 4),
      shape([[366, 50], [389, 94], [366, 94]], "interior", "#d2b06c"), B.gatehouse(453, 95, { scale: 0.8 })]);
  const siege = later.episode(430, 548, 0.73, "siege", "Arrow besieges the Haunt", "King · wedding day, chapters 11–49", green,
    "The Watch draws men uphill twice. Jorg must get back to his keep while Morrow’s riders are still able to cross the mountains.", [
      [56, 143, "West slope", "King 11 · the first volleys", "Three hundred men charge down the slope west of the Haunt. They stop on the rock field to loose arrows into the massed enemy before the archers on the far side can answer.", 1],
      [103, 104, "Rockfall", "King 22–23 · the goat whistle", "Jorg uses Coddin’s whistle to signal the release of the stones. The Watch has to pick its way over a newly broken landscape to get back down the valley."],
      [145, 130, "Stone shelter", "King 24–25 · Coddin’s wound", "Coddin takes an arrow in the belly. Jorg has him carried uphill and concealed among the fallen rocks while the men of the Watch hold back pursuit."],
      [187, 85, "High caves", "King 35–36 · six pots", "The men of Gutting have lit fires beneath six pots. A bladder bursts in the heat and the snow comes down. Jorg jumps inside. The survivors have to dig for air."],
      [224, 119, "Blue Moon Pass", "King 38 · the march", "Among the walls of ice Makin talks about places they might find sanctuary. The rockfall and the avalanche have killed thousands without lifting the siege."],
      [265, 147, "Keep", "King 45 · the last orders", "Back inside, Jorg makes Kent a knight and sends him with Makin to the gate. He orders the scorpions set up in the courtyard for a single shot.", 1],
      [304, 106, "East tower", "King 45–46 · the broken window", "The opened box brings the nursery back to Jorg. Miana calls him back to the battle as the men of Arrow come through the gate. A siege stone tears into the room."],
      [345, 74, "Tower roof", "King 46–47 · the stone bases", "Miana drops the bases into the fighting below. After the blast Jorg climbs to the roof. He and Makin see Morrow’s cavalry attacking the archers. The pass has been cleared for them."],
      [385, 123, "Strongbox", "King 48 · under the throne", "The challenger and his escort are waiting outside. Jorg kneels at the base of the throne before walking out through the corridors."],
      [425, 146, "Burnt timbers", "King 48 · Gomst and the escort", "There is a path through the dead in the courtyard. Jorg hears music his mother used to play as the party descends the mountainside."],
      [471, 131, "Rigden Rock", "King 48–49 · the burning trebuchet", "The prince who removes his helm is Egan. Jorg shoots him, confronts Sageous and turns fire against the charging army. The survivors ride for Arrow.", 1],
    ], [2], [shape([[24, 126], [81, 58], [130, 111], [186, 53], [225, 109], [206, 132]], "foundation", "#657771", "diagonal"),
      K.arch(174, 77, 32, 43), B.gatehouse(271, 136, { scale: 0.92 }), B.tower(337, 115, { scale: 0.59 }),
      F.person(417, 128, { scale: 3.2, tint: green }), F.fire(462, 116, { scale: 3 })]);
  const march = later.episode(33, 680, 0.73, "camp", "The first halt", "Emperor · chapters 1–2", gold,
    "The outgoing escort halts in the Highlands. Gomst prefers to deliver his news here, before Jorg reaches Hodd Town.", [
      [65, 129, "Haunt gate", "Emperor 1 · the riders", "Harran has brought seven troops of fifty. Jorg sets out on the imperial journey from Renar.", 1, [8, 9]],
      [142, 105, "Highlands", "Emperor 2 · fatherhood", "Makin raises the subject of the approaching birth while the two are riding."],
      [250, 151, "Border farms", "Emperor 2 · level ground", "Land near the Ancrath border will support crops. Jorg chooses to halt instead of riding on to Hodd Town.", 1],
      [361, 136, "Dice game", "Emperor 2 · the pavilions", "The escort puts up tents. Jorg gets down to watch Grumlow win with five sixes."],
      [457, 143, "Bishop’s fire", "Emperor 2 · the approaching mitre", "Gomst arrives at the campfire and speaks of Brettan and the Dead King’s fleet.", 1],
    ], [4], [B.gatehouse(64, 122, { scale: 1 }), B.tent(330, 124, { scale: 2.2, stripe: gold }), F.fire(442, 134, { scale: 4 })]);
  const dream = later.episode(430, 680, 0.73, "dream", "An intruder in a dream", "Emperor · chapter 2", red,
    "Jorg sleeps in camp. The steps into the Haunt belong to the man whose eyes he borrows in the dream.", [
      [59, 94, "Storm slope", "Emperor 2 · dream after chess", "Rain beats on broken stone as the figure climbs. Jorg addresses Katherine.", 1],
      [127, 123, "Cave mouth", "Emperor 2 · through the storm", "The wind falls away. By lantern light he sees from within another man’s body."],
      [201, 153, "Troll passage", "Emperor 2 · cut rock", "The tunnel joins natural caves to the Haunt. The intruder steps past a sleeping troll."],
      [263, 143, "Wine cellars", "Emperor 2 · the picks", "The lock yields and the man emerges from the false front of a barrel.", 1],
      [341, 102, "Cellar stairs", "Emperor 2 · Rodrick", "The man leaves the lantern and heads upstairs. Occasional lamps give light in the halls."],
      [451, 106, "East tower", "Emperor 2 · the runes", "The key on Graeham’s belt opens the oak door. The pain of thorns strikes Jorg as the assassin crosses beneath the arch.", 1],
    ], [4], [F.rock(112, 115, { w: 91, h: 53 }), F.barrel(264, 133, { scale: 4 }), K.arch(404, 46, 61, 115, { tint: "#78696b" })]);
  const hall = empireText + " · 52, ";
  const vote = later.episode(33, 812, 0.73, "vote", "A vote under siege", "Emperor · chapter 52", green,
    "The chamber becomes a battlefield almost as soon as Jorg takes office. The voices below describe a public ballot. Jorg doubts the count that helped make him emperor.", [
      [52, 144, "Congression", hall + "Moljon’s objection", "Jorg invokes the right to call an early, open vote. A losing candidate forfeits future office. Morrow declares first.", 1],
      [130, 132, "Gilden Gate", hall + "the fallen guard", "Conaught and Kennick declare as the guard collapse. The Dead King wears Kai’s body. A barrier stops him at the gate."],
      [196, 146, "Broken frame", hall + "poleaxes", "The gate splinters as Taproot reports thirty-seven votes out of forty needed. Three more holders speak. Jorg doubts the earlier subtotal."],
      [265, 134, "The dais", hall + "the assent", "Jorg asks and the hall assents. The dead sweep around the dais. Jorg recognizes his brother William even as he strikes the Dead King.", 1],
      [339, 154, "Far wall", hall + "Gorgoth’s hand", "Jorg finds Miana behind the wounded Gorgoth and their baby alive against his chest."],
      [401, 143, "Beside Kent", hall + "an order for Makin", "Jorg knocks Makin down. He charges Rike to tell Makin that he must serve as steward."],
      [462, 145, "Rike’s refusal", hall + "the knife", "Rike refuses Jorg’s next order and drops his sword. Chella stabs the emperor so that he can follow William.", 1],
    ], [4], [F.crowd(62, 129, { scale: 2.3, n: 4, w: 32, rows: 2, tint: gold }), B.gatehouse(154, 131, { scale: 1.2 }),
      F.throne(267, 142, { scale: 3.2 }), F.person(272, 130, { scale: 4.2, pose: "sit", tint: red }),
      F.person(338, 151, { scale: 5.6, pose: "carry", hold: "bundle", tint: green }),
      F.person(410, 141, { scale: 3.4, pose: "kneel", tint: gold }), F.person(461, 146, { scale: 4.5, dress: "robe", hold: "dagger" })]);
  const brothers = later.episode(430, 812, 0.73, "brothers", "Two boys named William", "Emperor · chapters 53–54", red,
    "Jorg’s last visions lead to his brother. The next chapter changes the speaker and the child. A scene break separates the imagined hill from the room where Little Will calls for his father.", [
      [52, 136, "Thorns again", empireText + " · 53, lightning", "After a plunge into water Jorg sees the carriage and his brother’s murder once more. The angel offers him a way out.", 1],
      [119, 144, "The cart", "Emperor 53 · the torch", "A second ordeal puts Justice in the fire. This time Jorg jumps in and holds his dog."],
      [192, 139, "Golden gates", "Emperor 53 · the old hound", "His brother William waits outside with Justice. Jorg tells Will that the gates come from expectation."],
      [258, 93, "Hilltop", "Emperor 53 · the last image", "Both brothers put their hands to the wheel to save the living. The narration then withdraws the hill, the gates and the wheel as literal objects.", 1],
      [350, 149, "A doorway", empireText + " · 54, the summons", "The child who runs in and calls for Jorg is the emperor’s son, Little Will. He has reached the age of six."],
      [454, 146, "The model", "Emperor 54 · Fexler’s question", "The answering figure explains that Fexler built a model of Jorg from Tall Castle and ring observations. When Will runs out, the model watches the door.", 1],
    ], [4], [F.cart(86, 134, { scale: 2.3 }), F.fire(86, 118, { scale: 4 }),
      K.arch(151, 46, 62, 98, { tint: "#d29d46" }), F.person(167, 141, { scale: 2.85, tint: green }), F.dog(197, 137, { scale: 1.95 }),
      shape([[202, 154], [245, 99], [272, 96], [311, 154]], "foundation", "#9e9271"),
      steel(box(254, 66, 7, 34)), steel(ring(258, 60, 36, 8)), stroke([[315, 42], [315, 160]], 1.5),
      K.arch(341, 50, 60, 104, { tint: "#98724b" }), F.person(365, 152, { scale: 2.8, pose: "run", tint: red }),
      F.person(449, 146, { scale: 5, pose: "point", flip: true, tint: "#acc9bf" })]);
  art.push(...later.art);
  Object.assign(regions, later.regions);
  Object.assign(titles, later.titles, {
    "Prince · The marsh": caption(557, 63, 17), "Gomst hears his name first": emphasis(567, 104, 19),
    "King · Three valleys": caption(156, 258, 17), "Arrow’s fires at night": caption(160, 364, 15),
    "The closed box": caption(366, 265, 15), "At dawn Makin joins the walk": emphasis(635, 267, 17),
    "Emperor · A birthday at the Haunt": caption(242, 397, 16), "Seven troops of fifty": emphasis(618, 405, 20),
    "350 guards": caption(618, 423, 15), "One troop for Kennick": emphasis(697, 510, 16),
  });
  return { ...trilogy, id: companion, name: "The road and the Haunt", anchors: a,
    note: "At left follow Jorg and Makin at thirteen, eighteen and twenty. The blocks count the escort in fifties. At right follow the escape, the campaigns in Gelleth and Renar, Gog’s journey north and Kai’s vision. Below, follow the southward journey, the siege, the Highland camp, a dream and the ballot at Vyene. A divider in the final scene separates the brothers’ imagined wheel from the visit of the six-year-old emperor. Relief profiles, buildings and spacing are illustrative. " + witness,
    geography: { chart: "land", climate: "none", cartouche: [220, 57], symbolScale: 1.14 },
    scene: group(main, art, [241, 378, 536].map(y => stroke([[37, y], [803, y]], 1.3))), passages,
    land: { coast: [], roads, rivers: [
      [[966, 381], [1051, 374], [1108, 379], [1162, 381], [1218, 377], [1248, 368]],
      [[991, 881], [1032, 892], [1074, 893], [1126, 904], [1166, 900]],
      [[1054, 772], [1067, 783], [1084, 777], [1093, 784], [1115, 777]],
    ], lakes: [[[1155, 897], [1171, 889], [1196, 890], [1209, 899], [1191, 906], [1169, 907]]],
    hills: [
      [[44, 284], [71, 305], [89, 311], [111, 296]],
      [[115, 296], [145, 310], [161, 314], [195, 279]],
      [[201, 278], [232, 298], [250, 301], [285, 283]],
      [[1208, 364], [1237, 354], [1260, 346], [1298, 341]],
      [[860, 898], [889, 892], [917, 899], [947, 907]],
    ] },
    places: { settlements, regions: { "Lich Road": panel(29, 20, 811, 240), "Wedding day": panel(29, 242, 811, 378),
      "The escort": panel(29, 378, 811, 535), ...regions }, titles },
    books: volumes([[prince, rescue, cells, castle, gelleth, renar], [king, north, south, siege], [emperor, eyes, march, dream, vote, brothers]]) };
}
write(haunt());

// A stop can be revisited with a different question and a different citation.
// Keep these visits distinct from the chronology’s own account of the event.
function reading(events, id, name, time, note, source, rows) {
  const visits = rows.map(([target, label, locator, note, refs = [source]]) => {
    const event = events.find(e => e.id === target);
    return { id: id + "/" + target, place: event.name, label, ...ref(locator, refs, note) };
  });
  return { name, time, note, stops: visits.map(v => v.place), visits,
    refs: [...new Set(visits.flatMap(v => v.refs))] };
}

function trilogyReadings(routes, events) {
  const walk = (i, ...args) => routes[i].push(reading(events, ...args));
  walk(0, "name", "When a title has force", "Prince · from the church to the Haunt",
    "Listen to the way the names change. At first the boy can make his men obey without telling them who he is. In Renar he has to claim a title he knows is doubtful.", 6, [
      ["band", "A claim on the future", "Prince 1 · opening boast", "The king in the first lines belongs to the future tense. The boy telling the story already has men following him. Distinguish the power to order an attack from the right to occupy a throne.", [5, 0]],
      ["cart", "A debt collected in kind", "Prince 1 · Bovid Tor and the church", "Jorg presents the dead as the result of a choice the villagers made. Rike sees the result as a failure of leadership because the men expected to be paid. The two accounts disagree over what the raid was for.", [0]],
      ["gemt", "Two answers from the ranks", "Prince 2 · Gerrod and the road", "Gemt can tell him the intended destination. Rike supplies the road. Jorg uses the questions to establish what even a troublesome follower knows before he deals with the challenge to his authority.", [0]],
      ["name", "A word before the salute", "Prince 3 · Gomst and Lycurgus", "Jorg knows the passage and the priest who quotes it. Gomst is slower to place the reader. The title Gomst starts and the name Makin answers to emerge only after Jorg brushes back his hair.", [0]],
      ["heir", "How the brothers answer", "Prince 7–8 · the beer on the stones", "The toast explains what the old military title meant. Some of the drinking men still hail a brother and others hail a prince. Jorg watches Rike assess this new information in practical terms."],
      ["home", "An official introduction", "Prince 14 · Coddin’s challenge", "The priest who faltered on the Lich Road is now the person Jorg chooses to announce him to the garrison. Coddin turns the identification into an escort, leaving command behind with his second."],
      ["renar", "A deliberate overstatement", "Prince 48 · the courtyard", "Before Renar’s men Jorg removes his helmet and claims to be heir. He concedes to the reader that the claim is premature. His offer to the soldiers depends on the outcome of the confrontation still ahead of him."],
    ]);
  walk(0, "tower", "Who moves the prince?", "Prince · the old expedition and the tournament",
    "The men who tell Jorg what to do keep changing. Compare the teacher who explains why the army must stay home with the magus who can stop an attacker in mid-stride.", 6, [
      ["thorn", "Unable to intervene", "Prince 4–5 · the carriage in the storm", "Big Jan’s intervention puts the child out of immediate reach. It also fixes him where he cannot choose whom to help. The storm at the cages gives the older boy a way back into the sight of the carriage.", [1]],
      ["truce", "The edge of a map", "Prince 9 · Lundist’s baton", "Gelleth, Renar and the Ken Marshes surround the territory the army must guard. The danger to Ancrath is military. The proposed settlement looks intolerable from the place of a boy whose family was in the carriage."],
      ["cell", "Two uses for the city", "Prince 13 and 15 · the purse and the fields", "The fugitives can blend into Crath City in small groups. Price takes the purse to fund their day there. The Nuban would be too conspicuous in a tavern and Jorg sets off into the fields with him."],
      ["renton", "A captive’s charge", "Prince 10 · the flag of truce", "The charge is specific. The prince has wounded a son of the count under a truce. Jorg changes the question by asking what the count’s men were doing on land held by Ancrath."],
      ["home", "The king’s favourite", "Prince 17 · the library", "Robart invokes royal favour when the prince demands to know why he must meet Sageous. Exhaustion overtakes Jorg even as he closes his hand on the man’s throat. The servant has never seen anyone do that."],
      ["knife", "A sister remembers", "King · Katherine’s journal, 3 October", "Katherine wishes she had left the wounded man on the throne-room floor. Her regret places her there after the attack. Lawrence supplies the assailant and the age separately in his recap.", [2, 4]],
      ["renar", "An accident on the stand", "Prince 47–48 · the struggling horse", "Corion holds the prince motionless with a knife at his neck. A kick from the injured horse drives the two together. Jorg twists his own dagger, then finds that the absence of the magus does not stop him running for Renar."],
      ["record", "The tower above the yard", "Prince 49 · Jorg’s pages", "From Corion’s old room the writer sees Rike drilling the men. He can account for pressure on his choices and still claim the course he took. The uncertainty he raises now concerns his own power to remember accurately."],
    ]);
  walk(1, "brothers", "Which brother inherits?", "King · the journal and the final encounter",
    "Katherine understands the proposed marriage through the talk at court. The explanation she cannot supply comes from the man Jorg questions after shooting Egan.", 2, [
      ["pages", "A missing day", "King · journal, 3 October", "Katherine has to consult her writing to learn what happened to Hanna. Her encounter with the vase has left more than a wound. What she remembers of the court and what she reads about herself have different authority."],
      ["vigil", "The scale of the threat", "King 1 · the campfires", "In the sleet the lights make the shape of the country visible. Three valleys are needed to hold Arrow’s host. Jorg can measure that danger much more readily than the danger he has shut away in copper."],
      ["stored", "The charge that lands", "King 48 · after the last shot", "Egan’s accusation of fratricide hurts because Jorg now remembers Degran. The confession to the man he has just wounded tells us more about the memory than looking at the closed box ever could."],
      ["wedding", "An inquiry after the battle", "King 49 · the ruined Haunt", "The last chapter still carries the heading of the wedding day. The records the victor has recovered bear Katherine’s hand. Katherine’s own wedding belongs to an earlier entry at Castle Yotrin.", [2, 4]],
      ["shot", "Counting the rounds", "King 48 · under the armour", "Jorg knows what to expect from testing the weapon on a watermelon. After the first shot he has enough rounds left to fire on the five knights charging him. He discards the gun once it is empty."],
      ["arrow", "An adoption under duress", "King 48 · the dying prince", "Jorg demands to be called brother. Under the pressure of his touch Egan complies. The performance matters because the survivor wants to claim the inheritance of the very prince he has just defeated."],
      ["spent", "The convenient rival", "King 48 · Sageous and the fire", "Jorg asks Sageous about setting Egan against Orrin. The answer gives Katherine a part in the motive and Egan the readiness to act. The conversation ends with another kind of brotherhood when Jorg calls on Gog."],
      ["claim", "A palace owed", "King 49 · the ride ahead", "The claimant ends by planning a march against Arrow. Read the six nations in the next book’s recap as an opportunity at that moment. Their transfer is not accomplished simply by the death of the princes.", [2, 4]],
    ]);
  walk(1, "letters", "The choice of a husband", "King · from Ancrath to Arrow",
    "Set a warning delivered on the mountain road against what Katherine writes after she returns to the castle. The reader learns why she married Orrin long after seeing the army of Arrow.", 2, [
      ["heir-news", "The rival’s news", "King 6 · the fifty knights", "Orrin’s question about stewardship turns into a challenge to a particular title. Olidan has made the son of his new marriage heir to Ancrath."],
      ["hanna", "The burial confirmed", "King 23 · the bluebell and journal, 26 March, Year 99", "The October plan to take Hanna to the graveyard is no longer the only evidence. Katherine can point out where the woman lies. The flower Jorg picks for her darkens in his hand."],
      ["cot", "A name for the child", "King 45 · the woolly sheep", "The little toy is in the cot when Jorg puts the infant back under the covers. He addresses the child as brother. The cold comes when the boy rolls limp from his hands."],
      ["tomb", "Two accounts of a death", "King · journal, 28–31 March, Year 99", "Katherine knows about the deaths on the way to the nursery and back. Her account supplies the funeral and the names of the mourners left outside Jorg’s memory."],
      ["bride", "The request", "King · journal, 8 April and 1 June, Year 99", "Orrin comes to see Olidan. Katherine’s answer depends on escaping Tall Castle. The place at the head of her next entry is Castle Yotrin in Arrow."],
      ["wedding", "The other marriage", "King 45 · the conversation at the window", "Miana has met both princes. She considers Orrin the best man she has encountered. When she speaks of Katherine’s beauty she is watching her new husband."],
      ["arrow", "What Sageous claims", "King 48 · beside the trebuchet", "Jorg is hearing a participant’s explanation of Egan’s motives. A letter in the July journal already gave Katherine reason to wish the brothers would stay apart."],
    ]);
  walk(1, "fires", "What fire leaves behind", "King · memory and consequence",
    "Follow the memories the blaze cannot erase, from an early lesson in obedience to the documents and injuries that remain after the fighting.", 4, [
      ["justice", "The lesson refused", "King · before chapter 11. Emperor 53 · Justice", "Olidan kills the dog. Much later Jorg’s return to the flames ends with the choice he could not make as a child. Holding Justice precedes the sight of his brother beyond the reach of the thorns.", [2, 4]],
      ["coast", "A new pair of eyes", "King 44 and Emperor 54 · two uses for the ring", "Fexler’s gift allows Jorg to look elsewhere. The last chapter of the trilogy reveals the return journey of that information. The ring also lets the Builder observe its wearer closely enough to model him.", [2, 4]],
      ["shot", "Two ends of the same weapon", "Emperor · recap 14. King 48 · Egan’s knights", "The recap identifies the weapon at the siege by the death from which Jorg acquired it. Its use on Egan is followed by a rush of armed men, which forces the king to use up his advantage almost at once.", [2, 4]],
      ["spent", "What Makin finds", "King 48–49 · fire and cloak", "Gog’s fire joins the power over death. When Makin covers the survivor with a cloak, the scar on his chest looks different. The wound and the sword preserve physical traces after the powers themselves are spent.", [2]],
      ["rescuers", "The price of survival", "Emperor · recap 9–11 and chapter 1", "The soldiers go back for Coddin. Their success does not put him back in the saddle. Red Kent survives with burns, another injury that will be visible among the travellers when the next escort leaves."],
      ["pages", "A document without its owner", "Emperor · recap 10. King · prologue", "The baggage train does not survive. Pages can be lifted from the wreckage without telling Jorg whether their author escaped. The next dated voice on the page belongs to Katherine before the fire.", [4, 2]],
    ]);
  walk(2, "ballot", "What the votes can buy", "Emperor · the summons and Congression",
    "There are four separate counts. Harran counts bodies, Taproot forecasts allies, Jorg advertises a bloc and Congression answers a question aloud. The figures cannot be added together.", 4, [
      ["summons", "One troop then", "Emperor 1 · the previous call", "Harran led the escort four years earlier. Jorg was already a king but held fewer territories. The guard’s return is a way to measure how the cost of moving this one delegate has changed."],
      ["troops", "A problem in the courtyard", "Emperor 1 · the balcony", "The difficulty of fitting everyone through the gates and into the courtyard is a visible consequence of multiplying a fixed escort by the votes being guarded. Even that arithmetic cannot tell Miana how the votes will be used."],
      ["vote", "A lord’s own business", "Emperor 1 · timber and Osser Gant", "Makin names a man he wants as adviser. The choice makes his political independence tangible. Jorg’s proposed advantage in the negotiations comes from what Kennick needs for building, not from command of a road brother."],
      ["vyene", "What a stranger assumes", "Emperor 48 · Moljon of Honeere", "Jorg has entered without an entourage. The eastern ruler takes him for an insignificant delegate with a single vote. Moljon points at him, giving Jorg a finger he can lever until the other man is on his knees."],
      ["forecast", "The possible twenty-sixth", "Emperor 48 · the charcoal list", "Taproot begins with nine already belonging to Jorg. Jorg’s own addition yields twenty-five. A bargain Makin might be able to strike with Duke Bonne turns that into a conditional twenty-six."],
      ["roman", "Advertising a bloc", "Emperor 50 · the steps of the dais", "Costos Portico hears the largest estimate presented as a certainty. To speak to Jorg he comes to the foot of the dais. For the rest of the Hundred that arrangement already looks like an act of supplication."],
      ["challenge", "The risk of asking early", "Emperor 52 · Moljon’s objection", "The objection is that the private ballot is still two days away. Taproot distinguishes the mandatory final ballot from the public test Jorg can force right now. Losing the early test would disqualify him from future office."],
      ["voices", "The names in the middle", "Emperor 52 · after the guards fall", "Conaught is followed by Kennick. Then the advisers cast the votes entrusted to them, including Arrow and Orlanth. The public sequence answers the earlier question of Kennick’s support without telling us what bargain secured it."],
      ["assent", "The last three voices", "Emperor 52 · the gate breaks", "Attar, Conquence and Scorron follow Taproot’s announcement that Jorg is three short. The spoken assent that follows makes him emperor. His aside to Taproot suggests that the announced subtotal served as an inducement."],
    ]);
  walk(2, "brother", "The child at each gate", "Emperor · from the Tall Castle to the last room",
    "Three children can be confused here. The boy in the thorns grows up to become the father of the younger William. The brother he failed to save remains a child in the last encounter.", 4, [
      ["will", "The first gates", "Emperor 1 · recollection of eight", "The older narrator can pick Harran out of the present escort. What he recalls of the much earlier arrival is the effect of all those white horses on two children looking out together."],
      ["west", "A view from the road", "Emperor 1 · recollection of twelve", "The Guard come for the father of one boy and the uncle who ordered the other boy killed. The survivor sees them pass while travelling with a group whose members all call one another brother."],
      ["birth", "A child felt before he is seen", "Emperor 1 and 37 · balcony and meeting with Chella", "He jokes about the timing on the balcony. When he later tells Chella the child’s name, he is concerned with keeping her where he can watch her. Both the name and the warning reveal what is at stake."],
      ["warning", "News from Hodd Town", "Emperor 2 · the fire at camp", "Gomst’s title has risen since the day at the cages. His warning about the Dead King gives the travellers a threat to think about besides the difficulty of securing the imperial throne."],
      ["intruder", "The limit of borrowed sight", "Emperor 2 · in the wine cellars", "In the corridors of his own stronghold Jorg has to wait for another man to turn his head. The restriction is important in a story where watching a scene and being able to intervene in it seldom coincide."],
      ["host", "A body for the journey", "Emperor 49 · at Chella’s carriage", "The lichkin Thantos takes possession of Kai while Chella watches. The creature that later meets the emperor wears Kai’s body. The momentary resistance of that body helps Jorg recognize a different will behind the attack."],
      ["recognition", "A blade taken from the host", "Emperor 52 · the struggle", "Jorg drives Kai’s knife into the body in his grasp. The identity he recognizes just before the blow changes its meaning. The enemy who spoke of abandonment understands it as an injury done by an older brother."],
      ["knife-end", "The first wound revisited", "Emperor 52 · Rike and Chella", "Rike drops his weapon even under an imperial order. Chella uses the blade taken from the corpse. The wound she makes is close to the one Olidan inflicted six years earlier."],
      ["gate", "Beyond the promised reward", "Emperor 53 · Justice at William’s feet", "The younger brother has been unable to pass the gates. Jorg invites him to look for something more fundamental than the place people have imagined. The boy has seen his nephew and knows who stands to lose."],
      ["wheel", "Two hands are insufficient", "Emperor 53 · the hill", "Fexler gave the idea a shape Jorg could recognize. William sees the wheel and points it out. The two brothers strain together. The narrator then withdraws the literal landscape he has just described."],
      ["model", "The last gate is a doorway", "Emperor 54 · the journal", "A little boy has gone out of the room. The observer can predict who might come in but would rather be surprised. It is certain of one absence. The man whose life it has narrated will not return."],
    ]);
}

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
  // Fractional slots separate scenes within the same age band. Dates are
  // chapter references or journal dates, never fictitious fractions of years.
  const scene = (book, slot, id, name, track, chapter, where, note, kind, role = "main", when) => {
    const title = book === P ? "Prince of Thorns (2011)" : "King of Thorns (Ace, 2012)";
    event(book, id, name, track, slot, title + " · " + chapter + ", " + where, [book === P ? 6 : 2], note, role, kind);
    Object.assign(events.at(-1), { date: when || (book === P ? "Prince " : "King ") + chapter, certainty: "inferred" });
  };
  const prince = (slot, ...args) => scene(P, slot, ...args);
  prince(14.2, "decoy", "New Watch", "guard", "24", "the keep",
    "Jorg installs Coddin in Lord Vincent’s place and gives him a secret to betray. Word that the prince is riding in disguise with the Watch will point away from his expedition to the Gorge of Leucrota.");
  prince(14.2, "bolt", "The Nuban", "arms", "30", "the shaft",
    "The necromancer holds the Nuban above the drop. He meets Jorg’s eyes before Jorg fires the bolt that carries them both over the edge.", "death");
  prince(14.2, "heart", "A heart", "power", "31–32", "the Great Stair",
    "The man at the entrance barely begins his warning before Jorg cuts him down. After the first bite of his heart the prince hears approaching voices. The brothers climb with ghosts behind them.");
  prince(14.2, "sphere", "One sphere", "policy", "34", "Makin in the vault",
    "Makin refuses to help spread poison across Gelleth. Jorg relents far enough to order Rike to remove a single sphere. Only later does he realize what the larger plan might have done.");
  prince(14.2, "honas", "Honas falls", "road", "35", "the descent",
    "The brothers have already come through the tunnel when light breaks through the mountain. The blast catches them on the slope below Castle Red.");
  prince(14.4, "knife", "A knife", "road", "37", "Tall Castle",
    "Jorg returns with Makin and tells the king he has delivered Gelleth. In the throne room Olidan stabs him beneath the heart. On the floor the prince hears Makin roar.");
  prince(14.4, "corion", "Corion falls", "power", "47", "the injured horse",
    "Corion can hold Jorg still and make him watch the fighting from above. He cannot control Alain’s horse. The kick brings Jorg’s dagger within reach of its target.", "death");
  prince(14.4, "lift", "Gorgoth", "guard", "47–48", "the gate",
    "The figure who tumbled out of the covered cart keeps the gate from closing on the attackers. Gog waits overhead. Jorg gets through the line of spears by pretending to be Alain Kennick.");
  prince(14.4, "renar", "The Haunt", "arms", "48", "the courtyard",
    "Once past the portcullis the supposed Alain Kennick announces his real name and claims the inheritance of Renar. He charges the uncle responsible for the attack on the carriage.", "battle");
  prince(14.4, "record", "Tower journal", "policy", "49", "Corion’s room",
    "Rike drills the soldiers below. Jorg examines his own account and wonders what he has distorted. The new king has taken the room of the man he killed at the tournament.", "milestone", "epilogue", "After the battle");
  event(Kt, "pages", "Burnt pages", "witness", 18.9, "King · prologue and chapter 49, below Rigden Rock", [2],
    "The prologue starts after the fighting. Jorg reads what remains of Katherine’s diary. The survival of her pages leaves open whether she too survived.", "prologue", "revelation");
  events.at(-1).date = "After the siege";
  event(Kt, "vigil", "The closed box", "road", 18, "King · chapter 1, wedding day and publisher’s description", [2, 3],
    "At eighteen Jorg has held the Haunt four years. He can touch the copper box but cannot remember taking it. The vigil precedes the reading in the ruins.");
  const before = (slot, id, name, track, chapter, where, note, kind, date) =>
    scene(Kt, slot, id, name, track, chapter, where, note, kind, "flashback", date);
  const battle = (slot, ...args) => scene(Kt, slot, ...args);
  before(14.6, "heir-news", "A new heir", "throne", "6", "Orrin’s challenge",
    "The Prince of Arrow names Degran as Olidan’s chosen successor. Jorg recognizes a new son born to his father and the queen from Scorron. Orrin has seen through the travelling king’s disguise.");
  event(Kt, "justice", "Justice", "witness", 6, "King · the memory before chapter 11, the hammer and the torch. Lawrence · King timeline", [2, 9],
    "Jorg is six. Olidan forces him to hurt the dog by threatening to burn it. When he refuses to strike again his father throws the torch into the cart. Later Jorg finds Justice among the rubbish.", "flashback", "death");
  battle(18, "wedding", "Miana", "family", "11", "the order to attack",
    "The bride’s advice suits a plan Jorg has already made. She urges an attack. The troops of Arrow are forming up when the Highlanders rush down the western slope.", "milestone", "main", "Wedding day");
  battle(18, "volley", "Three hundred", "guard", "11", "the rock field",
    "Jorg halts his little force within two hundred yards of the enemy. His bowmen have time for a second volley before Arrow starts to charge.", "battle");
  before(14.6, "kentrow", "A bad dream", "power", "15", "the dry canyon",
    "What Gog dreams becomes fire outside his head. Sim gets the horses away from the burning blankets. Jorg and Gorgoth wait for the heat to subside before going back for him.");
  before(14.6, "remagen", "Remagen", "road", "17", "the Rhyme crossing after the lion’s cage in chapter 16",
    "Jorg opens the lion’s cage and leaves it free to choose. After Gog’s fire the party leads its horses across the ruined decking of the bridge over the Rhyme and rides into the Danelands.");
  before(14.6, "trolls", "The trolls", "guard", "20", "Alaric’s hall",
    "Gorgoth can speak with the trolls. He explains to the Danes why the creatures cannot simply flee Ferrakind. The old soldiers have reason to fear the men who hunt them outside the Heimrift.");
  before(14.6, "gog", "Meltwater", "arms", "21", "Halradra’s crater",
    "A fire opens the way through the crater ice. The water lying on the surface floods the tunnels. Ferrakind is swept away. Trolls drag the badly burned Jorg out of the torrent.");
  battle(18, "whistle", "A whistle", "arms", "22", "the two slopes",
    "A herder’s whistle is enough to set both sides of the valley moving. Jorg hands it back to Coddin. The survivors will have to cross the debris in order to return to the castle.", "battle");
  before(14.6, "hanna", "Hanna", "policy", "23", "the meeting among the graves and the journal, 26 March, Year 99",
    "Jorg has buried Justice here. Katherine points out Hanna’s grave. In her own journal she dates the encounter with the brothers in Rennat Forest to 26 March, Year 99.", "milestone", "26 March");
  battle(18, "wound", "An arrow", "policy", "24–25", "Coddin’s shelter",
    "Coddin cannot stay with the column. Jorg has a shelter made in the fallen stones. His conversation with his friend nearly costs the Watch its lead over the pursuing army.");
  before(14.8, "south", "Ferry", "road", "30", "the return across the Rhyme",
    "Gog is gone. Gorgoth stays in the Heimrift. Jorg crosses on a barge hauled along a rope. For the first time he is travelling on water. The route leads past the Aups into the forests.");
  before(14.8, "ruth", "Ruth’s house", "family", "30–31", "the marsh village",
    "The house in Cantanlona should be hundreds of miles from Gelleth. Ruth and her mother begin to burn. The mist lifts, and the village sinks from view.");
  before(14.8, "mound", "The ghosts", "power", "34", "Chella’s trap",
    "With the brothers surrounded on a low mound Jorg turns the ghosts of those who died at Gelleth against Chella. Their fire has no heat. When the screams stop, the enemy has disappeared.");
  battle(18.3, "snow", "Avalanche", "arms", "35–36", "the caves",
    "The six pots on the slopes depend on the air inside sheep bladders expanding in the heat. Jorg barely escapes the snow. The men must use the spades in the cave before they run out of air.", "battle");
  battle(18.3, "pass", "Blue Moon", "road", "38", "a choice of refuges",
    "Makin thinks the road through the pass is a way out of the Highlands. He offers two possible refuges. Jorg still has a use for the pass that will only become clear on the roof.");
  before(14.8, "voyage", "Sea-goat", "guard", "40", "Barlona harbour",
    "Makin and the others follow Jorg down to the little merchant ships. The young king bargains with Captain Nellis for passage to the Horse Coast. He intends to make terms with his mother’s family.");
  before(14.8, "promise", "A dowry", "throne", "44", "Morrow throne room",
    "Earl Hansa wants more than an informal alliance. Kalam Dean brings his daughter Miana to meet Jorg. When the marriage bargain is concluded her dowry includes a ruby that has already burned her father.");
  before(14.8, "coast", "The view-ring", "witness", "44", "beneath the wine cellar",
    "Jorg turns the ring until it comes loose. A landscape far away appears in real time. Fexler goes on to explain how the device has already examined the brain of the man looking through it.", "revelation", "About fourteen");
  battle(18.3, "kent", "Sir Kent", "guard", "45", "the scorpions",
    "Jorg sends the new knight and Makin to the gate. The scorpions on the wall are to be brought down into the courtyard. Once the attackers get through, each crew can expect a single shot.");
  battle(18.3, "open", "The lid", "witness", "45", "at the window",
    "Jorg twists off the copper lid so he cannot close it again. The memory begins in Friar Glen’s chamber and ends with the dead child he has been seeing in the shadows.", "revelation");
  before(14.6, "cot", "Degran", "family", "45", "the cot and the sleeping nurse",
    "Jorg means to leave his half-brother alive. Where his fingers touched the baby the skin is white. Sageous claims the necromancy has answered a desire Jorg could not admit.", "death", "Year 99");
  before(14.8, "stored", "Luntar’s box", "policy", "44–45", "the dowry and the memory",
    "At Morrow Jorg learns how to put another memory away in Luntar’s box. What he had already sealed inside becomes clear only when he destroys the lid on his wedding day.", "milestone", "About fourteen");
  before(14.6, "tomb", "The casket", "witness", "journal", "28–31 March, Year 99",
    "Katherine identifies Degran as her sister’s child. Maery Coddin sings at his burial in the family tomb. Sir Reilly must carry the grieving Sareth away.", "milestone", "31 March");
  before(15, "bride", "Katherine", "family", "journal", "8 April and 1 June, Year 99",
    "After the burial Katherine agrees to marry Orrin if he will take her away. At Castle Yotrin she records that they are married. The June date belongs to her diary.", "milestone", "1 June, Y99");
  battle(18.3, "ruby", "The ruby", "family", "45–46", "the stone bases",
    "Miana has warned Jorg what it would mean to break her dowry. Now the gate is down. She hurls her package from the breach even though her own party is still fighting in the courtyard.", "battle");
  battle(18.6, "riders", "Morrow rides", "guard", "47", "the roof",
    "Uncle Robert’s heavy cavalry has crossed the mountains through the cleared Blue Moon Pass. Jorg watches from the battlements. The horsemen attack the ridge while Gorgoth withdraws the trolls.", "battle");
  battle(18.6, "rescuers", "For Coddin", "policy", "48", "the herald’s return",
    "The prince has accepted single combat. Jorg calls for a man skilled in treating arrow wounds and six strong men. If Coddin still lives they must treat him on the mountainside before carrying him down.");
  battle(18.6, "shot", "Fexler’s gun", "arms", "48", "Rigden Rock",
    "The man in the prince’s armour is Egan. Jorg shoots him in the stomach. The weapon jams on the next attempt but works again when the five knights start towards him.", "battle");
  battle(18.6, "arrow", "Arrow breaks", "throne", "48", "Gomst as witness",
    "Jorg forces the wounded Egan to adopt him. Sageous explains the part he played in Egan’s murder of Orrin. With both princes gone Jorg can make his own claim to Arrow.", "revelation");
  battle(18.6, "spent", "Fire burns out", "power", "48–49", "the charge and Makin’s cloak",
    "Gog’s fire consumes the men who come at Jorg. The survivor is found naked, his old wound almost gone. He credits his survival to the struggle for him between Ferrakind and the Dead King.");
  battle(18.9, "claim", "For Arrow", "guard", "49", "the next campaign",
    "In the last chapter Jorg watches his own army on the move through the ring. He is riding for Arrow to assert a claim. The territorial consequences will be visible in the next royal escort.", "milestone", "epilogue", "After the siege");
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
    "The journey to the throne ends in the capital. The Guard travel under a truce for the vote. The journey line in Lawrence’s graphic ends here. Follow the numbered chapters at right for the vote and its aftermath.");
  // After the last dated birthday the columns use reading sequence only.
  function finish(id, name, track, column, chapter, scene, note, role = "main", kind = "milestone") {
    event(E, id, name, track, column, empireText + " · " + chapter + ", " + scene, [4], note, role, kind);
    events.at(-1).date = "Chapter " + chapter;
  }
  finish("forecast", "Taproot counts", "policy", 21, 48, "charcoal and parchment",
    "Kin, conquered territories and uncertain allies appear on the same scrap of paper. Taproot thinks that reaching twenty-six will require Makin’s help.");
  finish("host", "Kai taken", "power", 21, 49, "Chella’s carriage",
    "Chella opens the door for Thantos. The lichkin takes Kai’s body as the column approaches Vyene. Chella asks whether he can still hear her.");
  finish("roman", "Costos", "arms", 21, 50, "Roman room",
    "Jorg goes in alone after counting fifteen men. A steel barrier closes off the room. The rod of office from Orlanth becomes a weapon.");
  finish("challenge", "Open ballot", "road", 21, 52, "early challenge",
    "A candidate can force an open vote in advance of the private one. Failure would mean losing eligibility. Jorg takes the risk as the dead approach.");
  finish("voices", "Kennick", "guard", 22, 52, "the declarations",
    "The guards collapse just inside the gate. Conaught and Kennick declare for Jorg. The allegiance the king assumed at departure can at last be heard.");
  finish("assent", "Emperor", "throne", 22, 52, "assent",
    "Taproot announces thirty-seven of forty. Three declarations follow and the hall assents. Jorg doubts the count and Taproot avoids confirming it. The assent is certain. The arithmetic is not.", "main", "revelation");
  finish("recognition", "William", "family", 22, 52, "Kai’s resistance",
    "The Dead King reproaches Jorg for abandoning him. Jorg recognizes his brother while holding him by the throat. He strikes despite that recognition.", "main", "revelation");
  finish("knife-end", "Chella’s knife", "arms", 22, 52, "the last command",
    "Jorg wants to follow William. Rike refuses to kill his emperor and drops his sword. Chella acts where the road brother cannot.", "main", "death");
  finish("gate", "The two boys", "witness", 23, 53, "the golden gates",
    "Justice rests by William’s feet. Jorg proposes looking beyond the gates. He reminds his brother of the danger facing the younger William.", "vision");
  finish("wheel", "Turning back", "power", 23, 53, "the hilltop",
    "The boys work together to turn the wheel and lock it. The narrator cautions against treating this scene as a description of machinery in a landscape.", "vision");
  finish("model", "The model", "road", 24, 54, "the answer to Little Will",
    "The final voice identifies itself as Fexler’s model of the boy’s father. Observations made in the Tall Castle and through the view-ring supplied the material.", "epilogue", "revelation");
  finish("young", "Little Will", "throne", 24, 54, "the journal in Vyene",
    "Jorg’s son is six and already addressed as emperor. He knows the Tall Castle for himself and would like his father back. The voice can offer only a likeness.", "epilogue");
  const routes = thorns.map((title, i) => {
    const own = events.filter(e => e.books.includes(title));
    return [{ name: ["Road and recollection", "After and before", "Four birthdays"][i], time: title,
      stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))],
      note: ["The storm calls up the ambush. A Rescue supplies the Healing Hall fire. Olidan strikes in the throne room after Gelleth falls.",
        "Jorg reads after the battle before we see his vigil. The earlier journey takes him back four years.",
        "Jorg remembers sixteen, twelve and eight before returning to the sight of the Guard at twenty."][i] }];
  });
  const thread = (i, name, note, ids) => {
    const own = ids.split(" ").map(id => events.find(e => e.id === id));
    routes[i].push({ name, note, time: thorns[i], stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))] });
  };
  thread(0, "The price of a truce", "Return to the child in the briars and trace the political settlement through to its violent breach.", "thorn rescue truce cell renton home knife renar");
  thread(0, "The order to take Gelleth", "Follow the decoy, the assault underground and the answer from the king who ordered it.", "home decoy bolt heart sphere honas knife corion lift renar record");
  thread(1, "North for Gog", "Fire drives the riders across the Rhyme. Only a lake can check it, and Gorgoth stays in the Heimrift after Gog is lost.", "heir-news kentrow remagen trolls gog south ruth mound");
  thread(1, "The marriage treaty", "What the party negotiates at Castle Morrow will decide who fights at the gate and how an army gets across a mountain.", "voyage promise coast wedding pass ruby riders");
  thread(1, "A king after battle", "Read the siege forward to the ruins where the prologue begins.", "vigil wedding volley whistle wound snow pass kent open ruby riders rescuers shot arrow spent pages claim");
  thread(2, "A capital twice", "Separate the earlier journey from the summons at twenty. Follow the two threads to their common destination.", "morrow monastery old-vyene summons troops vote warning intruder vyene");
  trilogyReadings(routes, events);
  const tick = (t, label) => ({ t, label, major: true });
  return { ...trilogy, id: companion + "-timeline", name: "The Guard on four birthdays",
    note: "Jorg counts backwards from his balcony. At sixteen he had an escort, at twelve he saw one pass and at eight he watched with William. The columns at fourteen and eighteen separate episodes within each age. After twenty they follow the last chapters in sequence. The final boy is six. " + witness,
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Jorg’s age", cartouche: [290, 36],
      chronology: {
        basis: "Emperor of Thorns, chapter 1, ties the Guard’s arrivals to Jorg’s birthdays at eight, twelve, sixteen and twenty. Lawrence’s recap dates the ambush and Olidan’s attack. The publisher gives eighteen for the wedding day.",
        uncertainty: "The toast follows the gibbet. Fourteen and eighteen expand into episodes within each age. The earlier King journey and Katherine’s journal are approximate contemporaries. The March and June dates come from her diary.",
        travel: "Lawrence draws two arrivals at Vyene. The earlier arrival is a flashback. The later journey leads to an early open vote and a public assent. The last four columns show chapters, without implying equal intervals.",
        refs: [2, 3, 4, 5, 9],
      },
      scale: { unit: "year", xLeft: 176, xRight: 1348, segments: [
        { id: "age", mode: "linear", t0: 5, t1: 14, weight: 7.8 },
        { id: "expedition", mode: "linear", t0: 14, t1: 15, weight: 5.4 },
        { id: "court", mode: "linear", t0: 15, t1: 18, weight: 2.7 },
        { id: "siege", mode: "linear", t0: 18, t1: 19.2, weight: 4.4 },
        { id: "departure", mode: "linear", t0: 19.2, t1: 25, weight: 6.1 },
      ] },
      axis: { label: "Age / chapter", ticks: [...[6, 8, 9, 11, 12, 13, 14, 15, 16, 18, 20].map(age => tick(age, String(age))), tick(14.2, "Gelleth"), tick(14.4, "Renar"), tick(14.6, "North"), tick(14.8, "South"), tick(18.3, "Pass"), tick(18.6, "Duel"), tick(18.9, "After"), tick(21, "48–52"), tick(22, "52"), tick(23, "53"), tick(24, "54")] },
      eras: [
        { id: "early", label: "With Will", t0: 5, t1: 9, dates: "Tall Castle" },
        { id: "brothers", label: "After William’s death", t0: 9, t1: 14, dates: "The road brothers" },
        { id: "renar", label: "Four years at the Haunt", t0: 14, t1: 18, dates: "Before the siege" },
        { id: "queen", label: "With Miana", t0: 18, t1: 20.5, dates: "Wedding to departure" },
        { id: "vote", label: "The final chapters", t0: 20.5, t1: 25, dates: "In reading order" },
      ],
      tracks: [
        { id: "guard", label: "Armed escorts", sublabel: "Guard and army", kind: "thread", tint: gold },
        { id: "witness", label: "Memory", sublabel: "Sight and words", kind: "thread", tint: green },
        { id: "road", label: "Jorg", sublabel: "Claims and tests", kind: "personal", tint: red },
        { id: "family", label: "Household", sublabel: "Birth and marriage", kind: "personal", tint: "#694083" },
        { id: "policy", label: "Counsel", sublabel: "A king’s choices", kind: "thread", tint: "#354f75" },
        { id: "arms", label: "Violence", sublabel: "Lives at stake", kind: "thread", tint: "#865130" },
        { id: "power", label: "Magic", sublabel: "What it costs", kind: "thread", tint: green },
        { id: "throne", label: "The crown", sublabel: "Seats of power", kind: "realm", tint: red },
      ], events,
      annotations: [
        { at: [181, 483], width: 104, title: "A price for peace",
          text: "Olidan accepts rights on the Cathun, ducats and horses. Jorg goes with the men his father meant to execute." },
        { at: [368, 749], width: 120, title: "Two containers",
          text: "A box keeps Jorg from a memory. Burnt pages give him fragments of Katherine’s." },
        { at: [184, 751], width: 146, title: "A king by fifteen?",
          text: "That is the boy’s deadline. Four years of rule by the wedding put the capture of the Haunt nearer fourteen." },
      ],
      links: [
        { from: "truce", to: "cell", kind: "causal", books: [P], label: "No army",
          ...ref("Prince · chapters 9–13", [6], "Lundist’s account leaves Jorg facing his grief alone. He walks out with the prisoners.") },
        { from: "stored", to: "vigil", kind: "causal", books: [Kt], label: "Four years",
          ...ref("King · chapters 1 and 44–45", [2], "The memory locked inside Luntar’s box is still out of reach on the wedding night.") },
        { from: "morrow", to: "monastery", curve: 14, kind: "retrograde", books: [E], label: "Further back",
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
  person("coast", 114, 57, "Grandfather", "Earl Hansa", "coast", "Prince 9 · Lundist on the truce. King 44 · Morrow throne room", [6, 2],
    "Jorg identifies Earl Hansa as his mother’s father. Lundist once explained why the Horse Coast would withdraw its support from Olidan. The young king now wants his own alliance with the earl.", false,
    { aliases: ["Earl Hansa"] });
  person("grandmother", 590, 57, "Grandmother", "Castle Morrow", "coast", "King 44 · the song and the question", [2],
    "Lord Robert asks Jorg to be gentle with his mother. In the old woman’s chamber Jorg hears her sing the songs his own mother used to play. His grandmother asks him to tell her about William.");
  person("robert", 432, 133, "Lord Robert", "Jorg’s uncle", "coast", "King 44 · the earl’s right hand. King 47–48 · the cavalry and the witnesses", [2],
    "Robert speaks into his father’s ear before Hansa proposes the marriage. Four years later he brings heavy horses through the mountains. Jorg asks him to accompany him to Rigden Rock.");
  person("agath", 1034, 557, "Lady Agath", "Wennith", "wennith", "King 44 · Hansa’s terms", [2],
    "Hansa describes Agath as dear to both his wife and himself. In explaining what bond he wants with Jorg, he identifies the lord of Wennith as her son.");
  person("kalam", 813, 557, "Kalam Dean", "Lord of Wennith", "wennith", "King 44 · the herald and the ruby", [2],
    "The third lord of his name brings Miana to court. His own ruby burns through his robe. The next day he finishes negotiating the marriage and promises the gem as her dowry.");
  person("lolly", 980, 658, "Lolly", "Miana’s sister", "wennith", "King 44 · the doll", [2],
    "Hansa has counted two daughters in the family. Miana says the doll belongs to Lolly. Jorg doubts what she says about its ownership, but this is where he hears her sister’s name.");
  person("count", 126, 250, "Count Renar", "Jorg’s uncle", "haunt", "Prince · chapters 4–5, the crow. Emperor · recap 1, 7", [1, 4, 6],
    "The crow on red identifies the men who assaulted the carriage. The recap identifies the uncle who sent them. Jorg later holds that uncle’s throne in Renar.");
  person("mother", 320, 250, "Jorg’s mother", "Horse Coast alliance", "coast", "Prince · chapters 4–5 and 9, Emperor · recap 1", [1, 4, 6],
    "William dies with his mother. Lundist explains to Jorg that Olidan’s marriage had made an alliance powerful enough to frighten the Count.");
  person("olidan", 538, 250, "Olidan", "King of Ancrath", "family", "Emperor · recap 2–3, chapter 1", [4, 8],
    "Olidan wounded his son at fourteen. Six years later Coddin interprets the Builder’s two Ancraths as father and son and advises them to vote together. Jorg remembers the knife.", true);
  person("sareth", 785, 250, "Sareth", "Olidan’s new queen", "sisters", "King · 3 October, chapter 6 and 28 March, Year 99", [2],
    "Katherine’s first entry records a pregnancy. When the prince of Arrow mentions Degran, Jorg identifies the boy as the son his father had with the woman from Scorron. The March journal identifies him as Katherine’s nephew.");
  person("katherine", 1038, 250, "Katherine", "Jorg’s step-aunt", "sisters", "King · journal of 3 October, then 8 April and 1 June, Year 99", [2],
    "Katherine first hears of the visit of the two princes at Tall Castle. After Degran dies she accepts Orrin’s proposal and asks him to take her away. She records the marriage at Castle Yotrin.", false,
    { aliases: ["Katherine Ap Scorron"] });
  person("degran", 887, 433, "Degran", "Olidan’s heir", "family", "King of Thorns, Ace 2012 · 6, Orrin’s news. Journal, 28–31 March, Year 99. Emperor · recap 4", [2, 4],
    "Orrin reports that the king has named a new heir. Jorg identifies both parents. Katherine calls the child her sister’s boy and describes the burial in Olidan’s family tomb. The sequel recap calls him Jorg’s stepbrother.");
  person("merrith", 1077, 433, "Merrith", "Sareth’s later child", "sisters", "King · journal, 27 August, Year 101, Greenite Palace", [2],
    "Katherine recalls Sareth’s letters as she thinks about having a child herself. Merrith was born after Degran and died soon after falling ill. The entry identifies Sareth as mother and leaves the father unnamed.");
  person("marclos", 126, 433, "Marclos", "The Count’s son", "haunt", "Prince · chapters 8 and 10, the flag of truce and Renton", [6],
    "Renton challenges Jorg for stabbing the Count’s son under a flag of truce. Jorg questions the captured rider about his master’s presence on Ancrath territory.");
  person("will", 310, 433, "William", "Jorg’s brother", "family", "Prince · chapters 4–5 and Emperor · chapter 1", [1, 4],
    "At eight Jorg watches the Gilden Guard with his younger brother. The ambush Jorg survives at nine kills William.");
  person("jorg", 498, 433, "Jorg Ancrath", "Prince and king", "family", "Prince · chapters 3, 7 and Emperor · recap 1–5, 8. Lawrence · anniversary opening", [0, 4, 5, 6],
    "At thirteen Jorg gives Gomst his name before telling the band he is Olidan’s heir. He takes a different throne from his uncle. William is his brother by birth. Makin answers to Brother on the road.", true,
    { aliases: ["Honorous Jorg Ancrath"] });
  person("miana", 697, 433, "Miana", "Queen at the Haunt", "wennith", "King 44–46 · the dowry. Emperor 1 · the balcony", [2, 4, 8],
    "Hansa secures a match with the daughter of the lord of Wennith. At the siege Miana binds her ruby between two stone bases and throws it into the courtyard. By Jorg’s twentieth birthday she is expecting a child.");
  person("child", 598, 559, "Little Will", "The young emperor", "family", empireText + " · 1, 37 and 54", [8, 4],
    "The baby kicks before Jorg leaves home. He later tells Chella he has another William. At six the boy can summon an image of his father by name. The image addresses him as emperor.", false, { aliases: ["Expected child", "William of Ancrath"] });
  person("orrin", 1270, 250, "Orrin", "Prince of Arrow", "arrow", "King · journal, 3 October. Emperor · recap 7 and the camp", [2, 4],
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
  person("gemt", 1045, 774, "Gemt", "The axe", "road", "Prince · chapters 1–2, Mabberton and the quarrel", [0],
    "Jorg identifies the man with the axe as Maical’s brother. He later puts his knife into Gemt after the argument about the company’s direction.");
  person("maical", 1271, 774, "Maical", "The cart", "road", "Prince · chapters 1 and 10, Mabberton and the prisoner", [0, 6],
    "Maical works beside Gemt in the aftermath of the raid. After the encounter with the Count’s men Rike corrects his first report of Maical’s death to a grave wound.");
  parent("sareth", "merrith", "King · journal, 27 August, Year 101 · Katherine identifies the child born to her sister after Degran.");
  parent("count", "marclos", "Prince 10 · Renton identifies his master as Renar’s son.");
  parent("agath", "kalam", "King 44 · Hansa names the ruler of Wennith as Agath’s son.");
  parent("kalam", "miana", "King 44 · The lord of Wennith brings his daughter to Castle Morrow.");
  parent("kalam", "lolly", "King 44 · Hansa counts two daughters. Miana names her sister when Jorg asks about the doll.");
  siblings("sareth", "katherine", "Sisters", "King · journal of 3 October · Katherine writes about her sister.");
  siblings("orrin", "egan", "Brothers", "King · 3 October · The princes call together.");
  siblings("gemt", "maical", "Brothers", "Prince 1 · Both the band and the actual sibling tie apply.");
  parent("arkland", "makin", "A Rescue · Lundist identifies Makin as Arkland’s third son.");
  const unions = [
    { partners: ["mother", "olidan"], children: ["will", "jorg"], note: "Prince 9 · Lundist explains the marriage that united Ancrath with the Horse Coast and the attempt to kill the wife and heirs." },
    { partners: ["olidan", "sareth"], children: ["degran"], note: "King · chapter 6, Orrin’s news and Jorg’s response. The boy Olidan named as his heir is the son of the king and his queen from Scorron." },
    { partners: ["jorg", "miana"], children: ["child"], note: "Emperor · recap 8 and balcony · The wedding has taken place by the close of King. The son still expected at departure is named in chapter 37 and appears as emperor in chapter 54." },
    { partners: ["makin", "nessa"], children: ["cerys"], note: "A Rescue · Lundist identifies a widower. Makin recalls the wife and child whose deaths he wanted avenged." },
    { partners: ["katherine", "orrin"], note: "King · journal, 8 April and 1 June, Year 99 · Katherine accepts Orrin’s proposal and writes from Castle Yotrin that they are married." },
    { partners: ["coast", "grandmother"], children: ["mother", "robert"], note: "King 44 · Robert identifies his mother and whispers to his father. Jorg identifies Hansa as his mother’s father and remembers her music with his grandmother." },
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
    tour("match", "A marriage in Arrow", "King · entry for 3 October and the later siege",
      "A marriage Katherine once suspected the court of arranging becomes the means of escaping the castle where her nephew was killed.", [
        ["sareth", "One sister already married", "King · Fountain Room", "Katherine considers her sister’s marriage to a cold older man and mentions the pregnancy. The passage leaves the child unnamed.", [2]],
        ["olidan", "Whose plan?", "King · the visitors", "Katherine wonders whether Olidan is really behind the match she suspects Sareth has in mind. Neither tells her so here.", [2]],
        ["katherine", "A suspicion in writing", "King · journal, closing paragraphs", "The writer can name the party coming to call. Her judgement about what the visit means is much less settled.", [2]],
        ["egan", "A brother in attendance", "King · the retinue", "Egan arrives in the account as the brother accompanying the Prince of Arrow. His presence supplies a family connection to the visitor.", [2]],
        ["katherine", "A condition for saying yes", "King · journal, 8 April, Year 99", "Orrin comes to see Olidan. Katherine agrees to marry the visitor on condition he take her away. She expects Jorg to stand in the way of Orrin’s ambitions and hopes her husband will make him pay for Degran.", [2], "proposal"],
        ["orrin", "The bridegroom", "King · journal, 1 June and 23 July, Year 99", "The brief entry at Castle Yotrin records the marriage. On the ride to the New Forest Katherine sees the limits of her husband’s willingness to criticize his brother, even when Egan’s pursuit of a stag costs him a horse.", [2], "marriage"],
        ["egan", "A letter in the ballroom", "King · journal, 12 July, Year 102", "Katherine has never seen her brother-in-law’s handwriting. The writer claims that Orrin has sent him to Conaught after the campaign against Orlanth. She wishes the brothers would stay apart.", [2], "letter"],
        ["orrin", "A palace for Katherine", "Emperor · chapter 2, memory of Arrow", "Jorg remembers the white stone of Orrin’s gift and the crowds of servants. A building raised for her cannot settle Katherine’s fate after the siege.", [4]],
        ["jorg", "The victor moves in", "Emperor · recap 7 and Arrow’s surviving lords", "After the death of the princes, Jorg spends several weeks at the palace. He rides out to fight in Normardy rather than stay.", [4]],
      ]),
    tour("wennith", "The price of the cavalry", "King · from Morrow to the Haunt",
      "The marriage negotiated after the poisoning becomes a military alliance. Follow it from the earl’s household to the gates of the besieged king.", [
        ["grandmother", "A remembered song", "King 44 · a visit to the old lady", "Jorg recalls his mother’s playing in pictures. With his grandmother he can hear the songs again. On the way out he has to answer her question about his brother.", [2]],
        ["mother", "The reason to come", "King 44 · the opening of the talks", "Blood brought Jorg across the empire to Morrow. It earns him the audience. His mother’s connection alone will not secure him the troops he wants.", [2]],
        ["coast", "An enemy in common", "King 44 · the request for help", "The earl asks why his grandson has come so far when the king of Ancrath has armies near his door. The answer that Olidan is an enemy pleases Hansa.", [2]],
        ["agath", "The stronger bond", "King 44 · after Robert whispers", "The proposed bride comes from the family of a woman Hansa and his wife hold dear. The earl introduces her through her son and his two young daughters.", [2]],
        ["kalam", "An overheated jewel", "King 44 · before the negotiation", "The ruler of Wennith has made the trip himself. The ruby around his neck leaves a burnt patch on the white cloth of his robe. By the next day it is part of the marriage settlement.", [2]],
        ["lolly", "A doll attributed to a sister", "King 44 · the introduction", "Miana insists that she is too old for dolls and that this one belongs to Lolly. Jorg thinks the claim about the doll is a lie. Hansa has independently confirmed a second daughter.", [2]],
        ["miana", "What she spends", "King 46 · the breach", "The gate has fallen. Miana asks Jorg for the ruby and binds it between stones. When she casts it down she knows the knights of her own party are still fighting below.", [2]],
        ["robert", "Keeping the bargain", "King 47–48 · the charge and the field", "From the battlements the defenders see five hundred of the earl’s riders cutting into the attackers. Robert stays beside his nephew for the encounter with the Prince of Arrow.", [2]],
      ]),
    tour("nursery", "Who inherits Ancrath?", "King · the cot and the chapel",
      "First the news from Arrow. Then a memory of the nursery, followed by a grieving aunt’s account of what happened to the children of the second marriage.", [
        ["orrin", "A warning on the road", "King 6 · fifty knights", "An encounter with the travelling prince interrupts Jorg’s departure from the Haunt. Orrin sees through the disguise and questions the young king’s right to the title.", [2]],
        ["olidan", "A new heir", "King 6 · the title", "Orrin has heard that Olidan settled the succession on Degran. Jorg’s private reaction identifies the child as his father’s son. The speaker has found a point of leverage against a rival.", [2]],
        ["jorg", "More than one way out", "King 45 · the memory behind the copper lid", "At Tall Castle the intruder takes a guard’s key, lets the nurse sleep and marks a second exit. The ease of escape costs him dearly. He has to live with what happens next.", [2]],
        ["degran", "Finger marks", "King 45 · the cot", "Jorg means to spare the baby. The child goes limp as he sets him down. The white marks where he held him reveal the cost of a power that can act against his conscious decision.", [2]],
        ["katherine", "A white casket", "King · journal, 31 March, Year 99", "Katherine hears Maery Coddin sing at the burial. Her entry names the child as her nephew. She blames Jorg and later agrees to leave with Orrin.", [2]],
        ["sareth", "At the tomb", "King · journal, 31 March, Year 99", "The other mourners walk away at the end. Sir Reilly has to carry Sareth from the tomb. Katherine imagines how hard it would be to leave a child one had held.", [2]],
        ["merrith", "A second loss", "King · journal, 27 August, Year 101", "Sareth offers her sister advice by letter. While considering it Katherine counts the children born to Sareth since Degran. There has been only Merrith, who died quickly.", [2]],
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
    tour("heir", "Two boys called William", "Emperor · chapters 37 and 52–54",
      "The brothers and the father and son form different pairs. Follow the two claims on Jorg when the Dead King reaches the throne.", [
        ["olidan", "A grandfather’s uncertain fate", empireText + " · 37, Chella’s question", "There is pride in the announcement that Jorg has a son and a question about whether Olidan lived to become a grandfather. Chella no longer feels deaths at a distance as she used to. Her ignorance cannot answer him.", [4]],
        ["child", "Another William", "Emperor 37 · the promise to Chella", "The name is deliberate. Jorg tells the necromancer that to keep his son safe he wants her under observation. He restates the warning at the door of her room.", [4]],
        ["miana", "Behind Gorgoth", "Emperor 52 · after the fall of the guards", "Jorg calls out for the queen when he sees how few delegates are still alive. She answers from behind Gorgoth, who has kept their bloodied infant against his chest throughout the assault.", [4]],
        ["jorg", "What Olidan could not pass on", "Emperor 52 · the sight of the infant", "The measure of his escape from Olidan is a feeling Jorg had doubted himself capable of. Seeing the baby for whom he has been willing to die, he recognizes how much he loves him.", [4]],
        ["will", "A nephew at risk", "Emperor 53 · at the golden gates", "The older brother asks whether William saw his nephew. The boy acknowledges him. The danger to the baby gives both brothers an immediate reason to leave the gates and look for Fexler’s wheel.", [4]],
        ["katherine", "What survives of the father", "Emperor 54 · the empty doorway", "Katherine dismisses the model as numbers. Miana finds it painful to see. Their differing responses to the image are reported by that image itself. Neither woman walks in to continue the conversation.", [4]],
      ]),
    tour("acclaim", "The marriage votes", "Emperor · 48 and 52",
      "Taproot calculates the contribution of two families. The open ballot lets us hear which voices actually speak and where an estimate stops being reliable.", [
        ["coast", "A grandfather’s undertaking", empireText + " · 48, Taproot’s charcoal", "Two votes are assigned to Jorg’s grandfather. Three further votes are only a prediction about the combined influence of Earl Hansa and the lord of Wennith. The distinction matters when Taproot later counts aloud.", [4]],
        ["miana", "The queen’s father", "Emperor 48 and 52 · the Wennith declaration", "Taproot enters Miana’s father separately from her husband’s grandfather. During the ballot the ruler speaks for Wennith in his daughter’s husband’s favour. The voice belongs to the father, not the queen.", [4]],
        ["makin", "A conditional twenty-six", "Emperor 48 · Duke Bonne", "Securing Bonne is the condition on Taproot’s estimate. Makin is valuable as an intermediary as well as a lord with his own vote. The prospective twenty-six cannot be added to the later public count.", [4]],
        ["jorg", "Kin speak first", "Emperor 52 · the open vote", "Morrow’s vote comes from the grandfather and Alba’s holdings from an uncle beside him. Ibn Fayed intervenes before Wennith. The independent call for Kennick comes later, after Conaught.", [4]],
        ["orrin", "The captured vote", "Emperor 52 · after Kennick", "A prince who once gathered an army against the Haunt has no voice at the meeting. Arrow is among the votes the new ruler’s advisers exercise. Seats can outlive the claimants who assembled them.", [4]],
        ["sareth", "The last territory called", "Emperor 52 · the falling gate", "Scorron, the name attached to Katherine in her journal, supplies the last declaration before the general assent. An elderly man speaks it. Kinship gives no basis for assigning this vote to either royal sister.", [2, 4]],
      ]),
    tour("steward", "A kingdom left in trust", "Emperor · 52–54",
      "Jorg has received an imperial title but means to leave it almost at once. He must still provide for those who cannot accompany him.", [
        ["will", "William in Kai’s body", empireText + " · 52, the knife", "An instant of resistance from Kai gives Jorg his opportunity. Before he drives the knife home he knows that the will he has been fighting is his brother’s. The dead guards collapse when their master falls.", [4]],
        ["jorg", "The promise on paper", "Emperor 52 · the note from Luntar", "The message slips from Jorg’s sleeve just when saving William seems impossible. He interprets it as a reason to follow the brother he has just struck down, even if that means leaving his own son.", [4]],
        ["makin", "An order for an absent man", "Emperor 52 · beside Kent", "Jorg strikes Makin while he is getting up. He tells Rike to pass on his order that Makin serve as steward. The blow keeps the intended steward from stopping his king. Rike himself refuses to kill him.", [4]],
        ["cerys", "The reach of the decision", "Emperor 53 · hands on the wheel", "Makin’s daughter is among the lost children Jorg hopes might benefit from undoing the damage. She appears in his reckoning along with Marten’s son, Gog and Degran. The list is a hope for the dead, not a record of resurrections.", [4]],
        ["child", "A model summoned by name", "Emperor 54 · the boy and the apparition", "Marten has told the child that this is not his father. Rike calls it a ghost. Fexler’s creation explains how it was built from observations at the Tall Castle and through the ring. The six-year-old would prefer his real father.", [4]],
      ]),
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
      marks: [lettering(1154, 851, "Brother or brother?", 25), lettering(1154, 887, "Gemt and Maical are both.", 21, true)] },
    { name: "Katherine’s pages", ...ref("King · opening journal and 1 June, Year 99. Emperor · recap 10 and chapters 47–48", [2, 3, 4],
      "At eighteen Jorg can read the surviving pages. The loss of the baggage train leaves her fate in doubt until her reappearance at the Gilden Gate in Emperor 47–48."),
      marks: [lettering(1239, 614, "A match with Arrow", 23), lettering(1239, 655, "1 June · Castle Yotrin", 19, true)] },
    { name: "The box opens", ...ref("King · chapters 6 and 45. Emperor · recap 4–5", [2, 4],
      "The sequel calls him a stepbrother. Jorg identifies Degran as Olidan’s son by his second wife in the exchange with Orrin. The copper box will reveal how the baby died."),
      marks: [...illustration(copper(718, 731), "card"), lettering(718, 816, "Degran", 31),
        lettering(718, 858, "The recap calls him a stepbrother.", 21, true), lettering(718, 891, "Jorg calls him his father’s son.", 21, true)] },
    { name: "The choice of a pair", ...ref("Emperor · chapter 1, Coddin’s counsel", [4],
      "Coddin interprets the pair as Jorg and Olidan. The prediction gives him a reason to propose an alliance. Jorg still has to accept it."),
      marks: [lettering(1147, 76, "Two Ancraths", 28), lettering(1147, 115, "Coddin names father and son.", 21, true),
        lettering(1147, 150, "Jorg remembers the knife.", 21, true)] },
  ];
  return { ...trilogy, sources: sources.slice(0, 9), id: companion + "-kin", name: "Who counts as a brother?",
    note: "Follow the marriage that brought the Horse Coast into alliance with Ancrath. Jorg names his mother’s father at Morrow, where Hansa proposes a match with a daughter of Wennith. The uncle and nephew hold the same throne in turn. Makin’s road title makes no family tie. The recap calls Degran a stepbrother. His line follows Jorg’s identification of his parents in King 6 and Katherine’s March journal. Only the mother is specified for Merrith. William and Little Will are uncle and nephew. " + witness,
    geography: { chart: "genealogy", cartouche: [836, 61], houses: [
      { id: "family", name: "Ancrath", color: red }, { id: "sisters", name: "The sisters", color: green },
      { id: "haunt", name: "Renar", color: gold }, { id: "coast", name: "Horse Coast", color: "#476e80" },
      { id: "wennith", name: "Wennith", color: "#b78137" }, { id: "arrow", name: "Arrow", color: "#614979" }, { id: "bortha", name: "Bortha", color: "#925433" },
      { id: "road", name: "Road brothers", color: "#55542f" },
    ], nodes, unions, edges, vignettes, bands: [
      { id: "court", kind: "house", label: "Olidan’s marriages", left: 30, right: 1370, top: 175, bottom: 317 },
      { id: "brothers", kind: "generation", label: "Heirs", left: 30, right: 1370, top: 349, bottom: 497 },
      { id: "trent", kind: "house", label: "Bortha of Trent", left: 30, right: 506, top: 558, bottom: 917 },
      { id: "band", kind: "house", label: "At Mabberton", left: 935, right: 1371, top: 708, bottom: 912 },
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
  text(893, 126, "A name the brothers hear, a memory locked away, a vote made public", 24, "caption");
  rule(158);
  text(700, 191, "Prince · Who recognizes whom?", 19, "heading");
  const prince = (id, name, note) => evidence(P, id, name, "Chapter 3 · Plutarch and the salute", [0], note);
  card(prince("accent", "The accent", "Gomst mocks the boy’s stolen book. Jorg tells us the accent gave Gomst away and credits Makin with recognizing him too. He does not say which of them was first."),
    170, 252, 238, "Jorg’s recollection", "gold", "round");
  card(prince("gomst", "Father Gomst", "Jorg speaks the priest’s name. He identifies the passage on Lycurgus. The brothers can hear a name before the priest can see Jorg clearly."),
    477, 252, 260, "Jorg names the captive", "teal", "box", 30);
  card(prince("prince", "Honorous Jorg Ancrath", "Jorg sweeps his hair back. Gomst cannot finish the title. Jorg gives the full name and bows. Rike’s astonishment cannot tell us what he knew beforehand."),
    843, 252, 358, "Gomst falters. Jorg finishes.", "red", "box", 31);
  card(prince("captain", "Captain Bortha", "Gomst asks after the captain. Makin steps forward and salutes. Two forms of address belong to one man."),
    1213, 252, 266, "Makin answers", "teal", "round");
  for (const [a, b, note] of [
    ["accent", "gomst", "Jorg explains his recognition only after he has addressed the priest."],
    ["gomst", "prince", "Recognition runs back the other way when Jorg shows his face."],
    ["prince", "captain", "The question about Bortha comes after the prince’s introduction."],
  ]) link(P, a, b, { accent: "The accent gives him away", gomst: "A familiar face", prince: "The old rank" }[a], "Chapter 3 · at the gibbet", [0], note);
  rule(310);
  text(700, 343, "King · What survives a lapse of memory?", 19, "heading");
  const king = (id, name, locator, note, refs = [1]) => evidence(Kt, id, name, locator, refs, note);
  const journal = "Journal · 3 October, Year 98";
  card(king("old", "Yesterday’s page", journal, "Katherine cannot remember writing about Hanna. She turns back a page to learn that Hanna died."),
    222, 405, 313, "Katherine’s lost recollection", "teal", "page");
  card(king("today", "Katherine reads", journal + ". Chapter 23 and journal, 26 March, Year 99", "The October plan to take Hanna to the forest graveyard cannot confirm the burial by itself. In chapter 23 Katherine points to Hanna’s grave. Her March entry places her in Rennat Forest."),
    698, 405, 343, "3 October · burial still ahead", "teal", "page", 30);
  card(king("scraps", "Jorg reads", "Prologue and Emperor · recap 10", "After the siege Jorg reads burnt remnants. The prologue leaves open whether this particular page survived. Katherine herself appears again in Emperor 48 and 52.", [1, 2]),
    1175, 405, 320, "After the fire · fragments", "teal", "page");
  link(Kt, "old", "today", "Her own account", journal, [1], "The writing survives a failure of memory.");
  link(Kt, "today", "scraps", "Missing pages", "Prologue and journal", [1], "Some writing survives. No list tells us exactly what Jorg has in hand.", true);
  card(king("luntar", "Luntar", "Emperor · recap 4–5", "Luntar stores Jorg’s memory of accidentally killing the infant Degran. Lawrence stresses that the death was culpable.", [2]),
    222, 505, 313, "A memory put away", "gold");
  card(king("box", "The copper box", "Chapter 1 · vigil", "Jorg has kept the thorn-patterned box for four years. He cannot recall acquiring it. There is no lock or latch to guide him."),
    698, 505, 343, "In Jorg’s hands · still closed", "red", "box", 30);
  card(king("memory", "Degran", "King 45 · the nursery and Katherine’s journal, 28 March, Year 99", "When Jorg twists off the lid he remembers the cot, the woolly sheep and the boy lying limp in his hands. Katherine identifies the dead child as her sister’s son."),
    1175, 505, 320, "Chapter 45 · at the cot", "gold");
  link(Kt, "luntar", "box", "A keeper", "Chapter 1 and Emperor · recap 5", [1, 2], "Jorg can keep a memory beside him without having access to it.");
  link(Kt, "box", "memory", "The missing incident", "King 45 · the lid at the window", [1], "A memory that stayed sealed through the vigil breaks into the siege when Jorg opens the box.", true);
  rule(564);
  text(700, 596, "Emperor · Who can promise a vote?", 19, "heading");
  const emperor = (id, name, locator, note) => evidence(E, id, name, "Chapter 1 · " + locator, [2], note);
  card(emperor("troop", "Miana counts", "balcony", "Seven troops of fifty make 350 guards. She points out that one troop has come for Makin as Lord Kennick."),
    222, 660, 313, "One troop for Kennick", "gold", "round");
  card(emperor("seven", "Jorg claims seven", "Coddin’s room", "Jorg asks where to cast his seven votes. His phrasing tells us how he thinks about his power. Coddin advises voting with Olidan."),
    698, 660, 343, "His question to Coddin", "red", "box", 31);
  card(emperor("makin", "Makin chooses Gant", "courtyard", "Makin has his own vote. Osser Gant can assess an offer on Kennick’s behalf. Jorg brings up timber. Makin promises him nothing here."),
    1175, 660, 320, "An adviser for his own vote", "teal", "round", 28);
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
  margin(P, "report", 210, 184, "Makin scouts four cages", "Prince 3 · back from the road", [0],
    "The scout has counted two living prisoners before Jorg comes to the gibbet. That count alone gives the brothers neither name.");
  margin(P, "garrison", 1190, 184, "Gomst speaks for the heir", "Prince 14 · Coddin’s post", [3],
    "When Coddin challenges the band, Jorg asks the priest to tell him who sits before him. This time Gomst gives the prince’s name in full.");
  margin(Kt, "merl", 210, 337, "Sareth confirms Gelleth", "King · 3 October, after the sewing", [1],
    "Katherine knows Merl Gellethar personally. Her sister supplies confirmation that what Jorg said about those killed in Gelleth is true.");
  margin(Kt, "ring", 1190, 337, "Fexler offers another view", "Emperor · recap 19", [2],
    "The ring gives access to distant views. The diary and the box instead preserve something their owners can no longer remember.");
  margin(E, "rule", 210, 590, "A majority at Vyene", "Emperor · recap 18", [2],
    "A truce every four years allows the rulers to vote. The last steward’s death and the last emperor’s reign supply different measures of the vacancy.");
  margin(E, "timber", 1190, 590, "Kennick needs timber", "Emperor · chapter 1, after Gant’s name", [4],
    "Houses in the marsh stand on piles. Jorg reminds Makin who supplies the timber. It is an attempt to influence the vote, and Makin changes the subject.");

  const atVote = empireText + " · 52, ";
  const tally = (x, id, title, description, tint, locator, note) =>
    card(evidence(E, id, title, locator, [2], note), x, 812, 218, description, tint, "box", 23);
  text(700, 741, "Vyene · Does the count hold up?", 19, "heading");
  tally(156, "charcoal", "25 on paper", "Bonne could add 1", "gold", empireText + " · 48, charcoal",
    "Taproot starts with nine votes for Jorg. He adds Alaric and the northern connections, Morrow, Wennith and their likely followers, then five for Ibn Fayed. Jorg counts twenty-five. Taproot would count twenty-six if Makin wins over Duke Bonne.");
  tally(428, "open", "Vote now", "Jorg takes the risk", "red", atVote + "Moljon objects",
    "Czar Moljon says voting is two days away. Taproot distinguishes a final private ballot from the public one any contender can demand early. An unsuccessful candidate in this vote loses the chance of future office.");
  tally(700, "kenn", "Kennick speaks", "After Conaught", "teal", atVote + "the guards fall",
    "Morrow speaks for a grandson, Alba follows and Miana’s father declares for Wennith. As the Gilden Guard fall just inside the gate, Conaught and Kennick speak for Jorg. He records the name of the holding without naming the speaker.");
  tally(972, "subtotal", "37 of 40", "Taproot’s count", "gold", atVote + "the poleaxes",
    "Jorg’s advisers cast their votes. The Red March and the Thurtans declare while the wooden gate is under attack. Other votes go unnamed. When Jorg asks where he stands, Taproot gives a number the reader cannot reconstruct.");
  tally(1244, "assent", "The hall agrees", "Jorg questions 37", "teal", atVote + "the throne",
    "Attar, Conquence and Scorron follow. Jorg asks the whole Congression to affirm its choice. He sits as emperor, then tells Taproot how far off he thought the earlier count was. Taproot offers no breakdown.");
  link(E, "charcoal", "open", "From canvass to challenge", empireText + " · 48, 52", [2],
    "The marks in charcoal estimate who might support a bid. Only once Jorg calls for a vote do the holders have to risk announcing a preference.", true);
  link(E, "open", "kenn", "The terms of the ballot", atVote + "lights up", [2],
    "Jorg orders the vote as soon as Taproot finishes explaining the rule. The lights rise and the declarations begin with the vote of Morrow.");
  link(E, "kenn", "subtotal", "Voices left unnamed", atVote + "from Arrow to Orlanth", [2],
    "The narration moves between individual declarations and a compressed account of many more. The voice for Kennick belongs in the count. How many voices go unrecorded remains open.", true);
  link(E, "subtotal", "assent", "Three more declarations", atVote + "fall of the gate", [2],
    "The three last named votes would be just enough if the subtotal were right. The hall’s assent establishes the result even as Jorg himself calls the arithmetic into question.", true);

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
    spec.push({ mark: "shape", path: pathOf(box(405 + 12 * i + (i === 6 ? 11 : 0), 625, 8, 15)), fill: tint, tint, weight: 1 });
  }
  return { ...trilogy, id: companion + "-voices", name: "Names, pages and votes", sources: [sources[0], sources[2], sources[4], sources[6], sources[8]],
    note: "Listen for the first name spoken aloud. Then compare two things their owners keep close, a page Katherine can consult and a box Jorg cannot open. Weigh Jorg’s words to Coddin against what Makin says in the yard. The final row separates Taproot’s forecast from his disputed subtotal and the vote itself. " + witness,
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
    const major = ["naming", "summon", "split", "skilfar", "fort", "trond"].includes(id);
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
  next("oppen", "Into Ancrath", 32, "north", "Prince 16 · Oppen", "Jalan buys clothes that should mark him as a gentleman on the border. Snorri goes off alone. Privilege is scant comfort to a man who fears the necromancers are still after him.", [2]);
  next("sage", "Sageous", 33, "court", "Prince 17 · Offer", "The page identifies Prince Jorg. A visitor with writing on his skin offers Jalan a chance to escape the bond with Snorri.", [2]);
  next("skilfar", "Skilfar", 34, "sister", "Prince 18 · Twin", "In bed Jalan recalls Sageous naming Skilfar. The dream-witch has a proposal involving her blood. This is a remembered offer, before any meeting with the woman.", [2]);
  next("ice", "The climb", 35, "north", "Prince 26 · Bitter Ice", "Tuttugu labours up the slope beside the prince. Jalan tries to find out how much his companion actually wants to avenge the Undoreth.", [2]);
  next("fort", "Black Fort", 36, "north", "Prince 27 · The walls", "The attackers cross the exposed space, climb the wall and haul their packs after them. Tuttugu is the last man they pull up.", [2, 3]);
  next("sven", "A question", 37, "north", "Prince 27 · The hall", "Jalan faints as Snorri demands news of Freja and his son from Broke-Oar. He comes round in time to see the end of the fight, without hearing the whole answer.", [2]);
  next("bolt", "Bolts", 38, "run", "Prince 28–29 · Keep", "The gatehouse offers no way for the survivors to cover the walls. The retreat ends behind four doors with provisions and no window.", [2]);
  next("son", "His son", 39, "north", "Prince 29–30 · The axe", "Snorri brings down an unborn. The collapse of the body it had made for itself reveals a baby. He tells Jalan about Freja’s pregnancy and identifies the child.", [2, 4]);
  next("bond", "Two hands", 40, "sister", "Prince 30 · Blood", "The men close their hands together when the Unborn Captain attacks. The seer’s spell escapes. Its two cracks pass through the captain before travelling beyond the keep.", [2]);
  next("pinch", "One line", 41, "run", "Prince 30 · The line", "Baraqel’s advice about the prince’s line makes sense at last. Jalan kneels beside the returning crack and takes hold of it with two fingers, claiming kinship with the caster.", [2]);
  next("spirits", "A reversal", 42, "sister", "Prince 31 · Near dusk", "Tuttugu names Baraqel as Snorri’s helper. Jalan realizes that his friend now carries the light. He will have to put up with Aslaug.", [2, 4]);
  next("trond", "Three return", 43, "north", "Prince 31 · Trond", "Winter closes the port. Snorri, Jalan and Tuttugu have survived. The key Snorri carries suggests that the search for the dead is far from over.", [2, 4, 5]);
  const tick = (t, label) => ({ t, label, major: true });
  const steps = [{ id: "step", mode: "linear", t0: 0, t1: 44 }];
  const eras = [["room", "The house", 0, 5.5], ["border", "Scorron", 5.5, 8.5],
    ["climb", "The wall", 8.5, 12.5], ["court", "Red March", 12.5, 17.5], ["order", "Alica’s orders", 17.5, 22.5],
    ["crack", "The opera", 22.5, 27.5], ["river", "The river", 27.5, 31.5], ["court-road", "Ancrath", 31.5, 34.5], ["quest", "The north", 34.5, 43.5]]
    .map(([id, label, t0, t1]) => ({ id, label, t0, t1 }));
  const path = (name, note, ids) => {
    const own = ids ? ids.split(" ").map(id => events.find(e => e.id === id)) : events;
    return { name, time: "Prince of Fools", note, stops: own.map(e => e.name), refs: [...new Set(own.flatMap(e => e.refs))] };
  };
  const routes = [
    path("Jalan’s telling", "The hound sends Jalan into a memory. The audience brings back Jalan’s first sight of the seer. Jalan’s loss of consciousness in the hall postpones the answer to Snorri’s question until the fight in the strongroom."),
    path("The making of a hero", "Follow the reputation Jalan carries to the gate, from the pursuit he remembers to the performance he gives Melchar.", "cry riders boulders hero barrel street gate"),
    path("A child at the throne", "The child’s collapse explains why the adult tries to disappear among the grandchildren.", "naming saturnalia summon rank rebuke prisoner key"),
    path("Alain’s second chance", "The same pursuer sets off two flights through windows. The second takes the prince through a spell.", "blow door bush wall darin alain brush break chase split"),
    path("Snorri’s family", "The prisoner’s story becomes Jalan’s journey. Freedom in the warehouse carries a price on the river.", "prisoner shortcut split pull rescue oar sea fort trond"),
  ];
  function follow(id, name, time, note, source, rows) {
    routes.push(reading(events, id, name, time, note, source, rows));
  }
  follow("alarm", "What makes him run?", "Prince · chapter 1",
    "Reconstruct the two escapes from the sounds in each. A noise can start a recollection, but the absence of noise can be even more dangerous.", 0, [
      ["blow", "The vase", "Prince 1 · Alain in the room", "The pursuit begins in a house whose occupants have good reason to recognize the fugitive. It is Alain’s arrival, rather than the dog later in the garden, that makes a window look like a possible exit."],
      ["door", "What the bolt buys", "Prince 1 · the bedroom door", "The barrier keeps the pursuer on the wrong side of the door for just long enough. The escape depends on going down into the garden, which will leave the fugitive looking for a way back up almost immediately."],
      ["bush", "The cost of the landing", "Prince 1 · beneath the window", "The azalea breaks the fall without cushioning it enough to leave Jalan his breath. Listen to how much time he thinks he can afford to recover while he can still hear the pursuit behind him."],
      ["herbs", "A diagonal route", "Prince 1 · the beds", "He saves ground by running across the plantings. The herb names mark the line he takes through a cultivated space. The wild ground in the next part of the story belongs to a different country and a different year."],
      ["cry", "A sound at the house", "Prince 1 · the first bay", "The distance between the house and the runner still seems useful when the dog gives voice. The story will spend part of that interval at a border fight where the same advantage mattered against mounted men."],
      ["riders", "The men without orders", "Prince 1 · the five horsemen", "There is another group here besides the riders in pursuit. The men under the prince’s command have to do without instructions when their officer takes to his heels."],
      ["boulders", "The useful obstacle", "Prince 1 · the ground underfoot", "Rocks slow the mounted men more than the runner. The very feature that permits him to keep going also makes it possible for him to come into a battle he never intended to join."],
      ["barrel", "The first support", "Prince 1 · the rain barrel", "The change of scale tells us the recollection is over. The fugitive has no need to outrun a horse now. He needs a foothold high enough to reach the gardener’s outbuilding."],
      ["wall", "The silence below", "Prince 1 · the dog at the wall", "Jalan has made the mistake of measuring the danger by the noise. At the wall he discovers how close the animal could come without announcing itself again. The next noise comes when he has escaped its reach."],
    ]);
  follow("orders", "A hero reports for duty", "Prince · chapters 1–4",
    "Compare the men who open a gate for a celebrated fighter with the older woman who can put him to work. At the audience he has a particular reason to keep his head down.", 1, [
      ["hero", "An accidental charge", "Prince 1 · after the horsemen", "The account of bravery and the admission of fear come from the same mouth. The swing of a sword through a crowd can look like an attack to one observer and a desperate effort to get out to the person swinging it."],
      ["street", "The hour of return", "Prince 1 · Kings Way", "The labourers and the rats put Jalan on a street waking for work. He has an excellent reason to reach his own quarters before the palace is fully awake, quite apart from the DeVeers."],
      ["gate", "What Melchar will overlook", "Prince 2 · Surgeons’ Gate", "The hero has a name the men at the entrance know. A small payment also helps to smooth the passage. The advantage will disappear before the guards on the next set of doors."],
      ["summon", "Whose instruction?", "Prince 2 · Bishop James", "Jalan doubts that his father has risen early enough to send for him. James has to admit that the command originated with the queen. The other two brothers have gone on without waiting."],
      ["rank", "An unreliable piece of arithmetic", "Prince 3 · nine other grandchildren", "Jalan can enumerate the older branches and still doubt that the crown will descend in that order. He has a practical use for his brothers’ seniority now. He would like to disappear between them."],
      ["rebuke", "The beard and the interruption", "Prince 3 · Cousin Roland", "Roland looks ready to enjoy the sound of his own contribution. Alica cuts through it. A numerous generation of idle royals looks like a political danger to the woman who has been keeping the throne for decades."],
      ["key", "The cousin with an answer", "Prince 3 · the door into death", "Alica’s claim to know the location of the door shifts the question to the means of entry. Serah sees what is missing. Jalan notices the approval his cousin earns before he knows how important the answer will become."],
      ["shortcut", "Getting there first", "Prince 4 · the prisoners", "A roof again offers an advantage over someone moving at ordinary speed. The difference is that this time Jalan wants to get ahead of a man in chains so that he can arrange where the prisoner goes."],
      ["darin", "A second summons", "Prince 4 · breakfast", "The cardinal does have a demand to make of his son. Darin brings the order to attend the opera. What makes it bearable to Jalan also brings him back within reach of his pursuer from the first chapter."],
    ]);
  follow("spill", "Where the spell goes", "Prince · chapters 3, 5–7 and 29–31",
    "Trace a mark from its maker’s brush through a street, two bodies and a locked room. The first release makes the two men inseparable. The second changes what each man carries.", 0, [
      ["naming", "A figure his brother misses", "Prince 3 · the fifth birthday", "Darin’s question makes the sight beside the throne stranger. A child can hardly decide whether the apparition or his family’s inability to see it is the more frightening discovery.", [1]],
      ["saturnalia", "An interval inside a memory", "Prince 3 · the later sighting", "The recollection does not go straight from five back to the present. The sighting at thirteen gives the seer a history in Jalan’s life well before her brush appears below the opera house.", [1]],
      ["alain", "All he gets is the cape", "Prince 5 · the interval", "Alain manages to seize a garment. The man who was wearing it is free to run. The loss of the cape buys the time to choose another window and puts the prince directly above the seer."],
      ["brush", "An unexpected painter", "Prince 5 · the view straight down", "The height of the window gives Jalan one reason to hesitate. The view of the woman working below supplies a stronger reason to go. His difficulty is no longer simply a question of the drop."],
      ["break", "What slows the fall", "Prince 5 · the tear", "The resistance above the alley matters twice. It checks a fall which might have killed him. Breaking through it also starts something which will follow him well after he is on his feet."],
      ["chase", "A pursuer without legs", "Prince 5 · the street patrol", "A change of direction and even a change from the street to the inside of a building do not work. The moving crack can take the route a man takes through a window. The patrol cannot arrest it."],
      ["split", "The man in the way", "Prince 5 · the collision", "What feels at first like a solid wall has arms. Snorri stops the prince and both are caught. Lawrence later identifies the woman responsible for the spell in his note on the Red Queen’s surviving siblings.", [0, 4]],
      ["pull", "Testing a direction", "Prince 6 · the fork", "The discomfort is evidence. Increasing the distance in one direction makes it worse. The consequence is that even after the two men separate each has an interest in finding the other again."],
      ["bond", "Blood at the point of contact", "Prince 30 · the Unborn Captain", "The cracks that leave the men this time start where their blood mingles. Their immediate enemy lasts an instant. Explosions outside tell Jalan the power has found targets he cannot see from the room.", [2]],
      ["pinch", "A different kind of line", "Prince 30 · Baraqel’s reminder", "At the wall there is no useful direction left to run. Jalan thinks of the Red Queen and his descent from the woman behind the spell. Reaching toward the damage with his hand is a reversal of the flight from the opera.", [2]],
    ]);
  follow("northward", "A journey with two purposes", "Prince · chapters 6–26",
    "The same two men can make the same journey in pursuit of incompatible wishes. Follow the prince’s opportunities to go home as his companion presses north.", 2, [
      ["rescue", "A debt in the warehouse", "Prince 6 · the doors as shields", "Jalan has come within reach of a criminal creditor. Snorri’s intervention creates a new kind of obligation. The man who cuts the ropes also has to help carry the makeshift protection against the crossbows.", [0]],
      ["oar", "A shared perception", "Prince 7 · steering downstream", "Snorri can describe the woman who has frightened Jalan since childhood. The recognition matters as much to the prince as the explanation of what has happened. At court he had no assurance anyone else saw her.", [0]],
      ["sea", "How far in two days?", "Prince 8 · muddy banks", "They sleep back from the bank to avoid the insects. The arrival at the coast marks the end of the river section. The figure of two days cannot be transferred to the later expedition onto the ice.", [0]],
      ["oppen", "Clothes for the road", "Prince 16 · Rhone, Gelleth and the Roma Road", "On the approach to Ancrath Snorri holds them back in the woods. At Oppen the prince wants clothes that will signal rank. After skirting the Matteracks they come out on the very road Jalan wanted to take."],
      ["sage", "The missing prince", "Prince 17 · a page at the castle", "The boy looking after Jalan names Prince Jorg. It strikes the guest that the brothers he met the previous night managed to say nothing about their connection with the returned heir."],
      ["skilfar", "A proposed release", "Prince 18 · the conversation remembered", "Sageous encourages the prince to think of himself as a captive of the Norseman. The same conversation supplies a second name when the first proposed source of blood proves inconvenient. Jalan has heard enough about Skilfar to be alarmed."],
      ["ice", "Honesty on the slope", "Prince 26 · the packs", "What seems at first another complaint about the weight of the provisions becomes a question about courage. Tuttugu is willing to ask which version of the truth about fighting the prince would like to hear."],
    ]);
  follow("strongroom", "Who knew about Freja?", "Prince · chapters 27–31",
    "Notice how the account withholds the fate of the captives. An interruption in the hall and Snorri’s later silence leave Jalan speculating long after his friend has an answer.", 2, [
      ["prisoner", "The original uncertainty", "Prince 3 · the queen questions Snorri", "Poison has left him unable to turn his head. What he can report directly about his wife is different from what he can say about the children moving out of his field of vision.", [0]],
      ["fort", "The last man over", "Prince 27 · wall and rope", "The packs come up before Tuttugu. The exertion of pulling him up warms the other men for the first time in the approach. The group has entered the fort but has no information about where anyone is being held."],
      ["sven", "The question he feared", "Prince 27 and 30 · the missing interval", "The answer Broke-Oar gives while Jalan is insensible has been available much longer. Snorri will explain that he was too frightened to ask his captor when the raiders first took him."],
      ["bolt", "The wrong keys", "Prince 29 · Sven’s keys", "Snorri has taken ordinary keys from Broke-Oar. The men can lock and bar doors behind them. The question of where the captives are has become a question of how the survivors will stay alive until morning."],
      ["son", "A second death", "Prince 30 · the pregnancy", "The horror of recognizing a son in a defeated enemy follows an earlier loss. Freja did not survive the removal of her child. Snorri has been carrying this knowledge without telling Jalan."],
      ["bond", "The first farewell", "Prince 30 · the open hand", "Snorri draws a hand across the blade of his axe before offering it to his companion. What sounds like a farewell creates the contact which alters the outcome of the fight."],
      ["spirits", "Who did the healing?", "Prince 31 · Tuttugu’s explanation", "Jalan wakes without the injuries he expected. Tuttugu’s description of a male valkyrie supplies enough of a clue for Jalan to suggest Baraqel. He immediately asks whether Snorri survived the effort."],
      ["trond", "A winter in the Three Axes", "Prince 31 · the closing change of tense", "Jalan reports a present full of comforts. The winter that protects them also locks them in port. His last observation brings together three things Snorri has acquired or learned about, a key, a dead family and a door."],
    ]);
  follow("after", "The door and its consequences", "Later evidence · The Liar’s Key and The Wheel of Osheim",
    "Return to six moments in the first book after following the key into the mine. Each stop is the earlier scene. The accompanying passage gives the later consequence.", 4, [
      ["key", "A question answered literally", "Key · note 6 and chapter 2, at sea", "The object Serah identified in theory is in Snorri’s possession. His promise at sea goes further than the original plan for a rescue. He means to recover his whole family, including the unborn son."],
      ["fort", "A familiar face in the cave", "Key 7 · the doll", "The door-mage offers the likeness of the daughter. Snorri offers the key without waiting to find out whether the likeness can be trusted. The apparent hostage becomes the attacker and Tuttugu has to intervene."],
      ["sage", "Another dangerous adviser", "Key 9 · Skilfar diagnoses the wound", "The adviser at the Tall Castle had made Skilfar sound like a possible means of escape. In her cave it is Snorri’s wound she reads. The summons in it points toward Kelem in a Florentine salt mine."],
      ["trond", "The company changes", "Wheel · notes 3 and 7–8", "The three survivors of the northern fort began the next journey together. By the time Kelem’s mine is reached, Tuttugu has died in an Umbertide jail. Kara and Hennan are with the surviving pair.", [5]],
      ["bolt", "Who has the key?", "Wheel · note 10 and chapter 3", "In the mine Jalan gives Kara the key and then steals it back when he loses his nerve. The door opens again from inside. Snorri later confirms that he pulled his friend through while holding it open.", [5]],
      ["split", "A touch that brings back Hel", "Wheel 3 · Jahmeen in the desert", "A hand closing on Jalan’s wrist calls up the earlier sensation of Snorri gripping the same wrist beyond the door. The return to the journey through Hel interrupts the desert story after the escape.", [5]],
      ["prisoner", "Karl answers at last", "Wheel 28 · the last embrace", "One child Snorri could not reach in the attack on the Undoreth has become a man in the account he shares with Jalan. Karl can answer his father. Their moment together ends with a decision to part.", [5]],
    ]);
  follow("defence", "The hero comes home", "Later evidence · The Wheel of Osheim, chapters 4–22",
    "Read the opening geography again through the marshal’s return. The prince who used the gates, rooftops and guards to escape now needs them for the defence of his city.", 5, [
      ["oppen", "Another meeting with an Ancrath", osheimText + " · 4, Hamada", "The traveller who once learned Jorg’s name from a page shares a drink with him on the roof. The marks of old wounds on both chests invite a comparison that Loki will disturb at the Wheel."],
      ["sea", "Passage out of the desert", "Wheel 5–6 · Yusuf and the salt merchants", "Omar and Yusuf see Jalan off with a salt caravan. He travels to Al-Aran and takes a cog carrying the salt northward. The decision about his companions has been made with the aid of calculations."],
      ["gate", "A return announced from above", "Wheel 7 · carriage roof", "The call announcing Vermillion comes after a memory of Hel. His return to a city in which he expects to be recognized leaves him exposed to his old creditors as well as the household he wishes to rejoin."],
      ["summon", "Reporting to Alica", "Wheel 8 · the royal audience", "Jalan reports recovering the key and bringing it home. His grandmother’s abrupt movement at the news measures the importance of the object more effectively than the ceremonial formalities he has just observed."],
      ["rebuke", "An officer after all", "Wheel 13–14 · the battlements", "Jalan’s experience of worse horrors now reassures the men. Renprow leads a cheer at an observation the speaker never intended as a stirring address. A reputation for courage is useful again on a wall under attack."],
      ["shortcut", "The roof under siege", "Wheel 17 · the palace wall", "The prince makes for the gatehouse, catches sight of Martus and throws him a weapon against the dead. Another leap takes him onto the roof of the stables. An escape route learned in peacetime serves him in a siege."],
      ["rank", "An uncle on the throne", "Wheel 18 · before Hertet", "The man Jalan once counted ahead of his father will not part with his personal guard. Even the report of Darin’s death fails to secure help. The key on the ruler’s cord tells the prince what has happened to the stewardship."],
      ["darin", "A message no one wants", "Wheel 22 · waiting room remembered", "On the journey out Jalan remembers Micha with Nia in her arms. The polished words he had planned for the news of Darin’s death deserted him. Lisa followed Micha into the room, waiting to hear about Barras."],
    ]);
  follow("sight", "What the seer could not decide", "Later evidence · The Wheel of Osheim, chapters 21–33",
    "At the Wheel Jalan sees why Snorri recognized his child. The question is whether a family history, a prediction or a master of lies can tell Jalan which way to turn the key.", 5, [
      ["naming", "A sight the family lacks", osheimText + " · 21–22, Garyus’s orders", "The route is to follow the army’s path into Slov. As Jalan prepares to leave with Snorri, Garyus’s account of his own sister prompts the younger man to think of the sister he lost before her birth."],
      ["skilfar", "A different path to knowledge", "Wheel 24 · the floor", "Kara tests the floor with a broken tile. Snorri’s impatient response emphasizes how little of the search for the Builders’ knowledge can be done with a weapon. The woman Skilfar sent with the travellers takes the lead."],
      ["pull", "The warning underground", "Wheel 24–25 · Taproot", "At the chamber door Jalan can use the key. Taproot’s advice sends them on toward Osheim. A tremor gives them a reason to leave quickly, whether or not they understand what to do on arrival."],
      ["ice", "An older landscape beneath the road", "Wheel 28–29 · the heath", "Jalan emerges from Snorri’s account of the reunion with Karl when his horse stumbles. He is back among the riders crossing the heath. The shift returns him from a family farewell to a journey still in progress."],
      ["brush", "What the mirror shows", "Wheel 32 · the tower and the valve", "At the Wheel Jalan can watch the queen and her sister confront the Lady Blue elsewhere. Garyus has reached his twin with Renprow’s help. Jalan cannot reach through the glass to join them."],
      ["son", "The moment of recognition", "Wheel 32 · the second unborn", "The prince finally understands how Snorri could recognize his own child inside an attacker. It happens when he recognizes his sister. She resists Edris’s attempt to bind her and makes it possible for her brother to strike."],
      ["pinch", "A hand on the key", "Wheel 32 · the final conversation", "Loki disputes even the origin of the scar on Jalan’s chest. The prince must turn the key before he can settle which account of his past is true. The consequences emerge in his closing account of the rebuilding."],
      ["spirits", "A limit to the victory", "Wheel 33 · the outer city", "The engines have stopped. Jalan makes a careful distinction between that success and the end of all danger. Human activity still turns the Wheel more slowly. The city has time in which to rebuild."],
      ["trond", "A boat for his friend", "Wheel 33 · departure from the Seleen", "Jalan has bought the boat on which Snorri, Kara and Hennan leave. The Seleen carries the three west toward the sea. This time Jalan stays in Vermillion, where his grandmother has decided who will succeed her."],
    ]);
  return { ...gardenBase, id: companion + "-garden-timeline", name: "The chase inside the chase", sources: urls,
    note: "Read from left to right. Two plunges carry Jalan back to the battle and the naming. The chase through the streets binds him to Snorri. The last three routes return to these scenes with evidence from both sequels. " + witness,
    geography: { chart: "timeline", archetype: "warp", calendar: "Prince of Fools", cartouche: [295, 38],
      chronology: {
        basis: "Two interruptions disturb the order of the telling. The hound takes Jalan back two years. Hiding between his brothers takes him back to five and then thirteen.",
        uncertainty: "Vertical steps give sequence without elapsed time. The break in the hall keeps Sven’s answer from Jalan until later. The healing precedes winter in Trond.",
        travel: "The rain barrel and roof belong in Vermillion. The horsemen belong at the border. The Seleen starts the long journey north.", refs: [0, 1, 2, 3, 4, 5],
      },
      warp: { mode: "narrative", readingScale: { unit: "passage", segments: steps, xLeft: 166, xRight: 1362 },
        storyScale: { unit: "sequence", segments: steps, yTop: 118, yBottom: 865 }, storyLabel: "Order of events",
        storyTicks: [tick(1, "At five"), tick(5, "Battle"), tick(9, "Garden"), tick(14, "Kings Way"), tick(19, "Audience"), tick(24, "Opera"), tick(30, "Seleen"), tick(36, "Fort"), tick(43, "Winter")] },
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
        limits: "Prince of Fools, Ace 2014, through chapter 31. The last three routes revisit first-book events through The Liar’s Key and The Wheel of Osheim. They contain spoilers through Wheel 33." }] };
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
  // The inn and the two caves are successive sections along the shore.
  // Place the steps, treads and landing on a common rise in both inn views.
  const coast = atlasPanels(a, settlements, stop, route, 0.65);
  const stairs = times(9, i => {
    const x = 115 + 12 * i, y = 87 + 8 * i;
    return [shape(box(x, y, 15, 9), "roof", "#916442"),
      shape(box(x - 2, y - 2, 17, 3), "roof", "#bd9565"),
      i % 3 === 0 && shape(box(x, y + 9, 4, 68 - 8 * i), "roof", "#845335")];
  });
  const landing = x => group(times(6, i => shape(box(x + i * 15, 85, 15, 9), "roof", i % 2 ? "#aa7851" : "#c29567")),
    shape(box(x, 94, 6, 62), "roof", "#6a4937"), shape(box(x + 77, 94, 7, 62), "roof", "#6a4937"),
    shape(box(x + 6, 94, 71, 5), "roof", "#77513b"), place(group(stairs), x - 23, 0));
  const floorboards = times(12, i => shape(box(18 + 40 * i, 156, 40, 9), "roof", i % 2 ? "#795534" : "#98704b"));
  const sleeping = (x, y, tint) => F.person(x, y, { pose: "lie", scale: 2.8, tint });
  const wake = coast.episode(848, 30, 1, "knock", "The knocking at the Three Axes", "Chapter 1 · Trond", gold,
    "A door in the world of the waking interrupts a triumphal ride in a dream. Jal descends from the bedchamber to let Astrid in.", [
      [58, 81, "Bed furs", "Chapter 1 · the parade dissolves", "Hammering wakes Jalan in a cold room. He was riding to the queen’s palace in Vermillion.", 1],
      [121, 77, "Stairhead", "Chapter 1 · spring", "He struggles into his trousers before hurrying downstairs."],
      [217, 142, "Tavern floor", "Chapter 1 · empty tankards", "In the common room he finds upended tables, benches and sleeping drinkers.", 1],
      [295, 146, "Hearth", "Chapter 1 · Maeres", "The dog noses through bones at the hearth while its owner makes for the door."],
      [378, 130, "Erik’s place", "Chapter 1 · another blow", "Jalan steps over Erik Three-Teeth as the pounding resumes."],
      [459, 135, "Front door", "Chapter 1 · Astrid", "He answers the door and takes a blow. Opening it ends his hopes of a quiet morning.", 1],
    ], [4], [landing(23), F.bed(68, 85, { scale: 2.6, sleeper: true }), floorboards,
      place(F.table(0, 0, { scale: 2.5 }), 89, 131, { turn: -169 }), sleeping(56, 154, "#835c37"),
      F.hearth(289, 155, { scale: 4.2, lit: false }), F.dog(337, 155, { scale: 2.8 }),
      sleeping(382, 154, "#8f6554"), woodDoor(459, 156),
      F.person(423, 154, { scale: 3.7, tint: green, pose: "reach" }),
      F.person(481, 154, { scale: 3.7, tint: red, flip: true, pose: "strike", hat: "long", hair: "#cb912d" })]);
  const flight = coast.episode(848, 182, 1, "warning", "Tuttugu’s warning", "Chapter 1 · a second trip upstairs", red,
    "Tuttugu gets Jal moving again, but the prince has one reason to go back upstairs before seeking Snorri.", [
      [47, 144, "Broken stool", "Chapter 1 · splinters", "Tuttugu picks fragments from Jalan’s cheek and gets him back on his feet.", 1, [4]],
      [109, 122, "Doorway", "Chapter 1 · resisting Tuttugu", "Jal resists being dragged towards daylight until Tuttugu mentions Sorren’s men."],
      [179, 80, "Loose plank", "Chapter 1 · the chamber", "He goes back to stamp on the loose board and recover his valuables.", 1],
      [282, 146, "Foot of stairs", "Chapter 1 · clothes", "He rushes back down with an armful of clothes. His first thought is to flee into the hills."],
      [354, 143, "Bar shelf", "Chapter 1 · Floki", "Tuttugu finds the neglected sword behind the bar. Jalan learns that Snorri is preparing to sail."],
      [464, 144, "Carls Way news", "Chapter 1 · the messenger", "Tuttugu explains how Astrid had warning. Jalan runs out into the mud towards the masts.", 1],
    ], [1], [landing(102), floorboards, F.person(52, 154, { scale: 3.7, tint: red, pose: "kneel" }),
      F.person(78, 154, { scale: 4.1, tint: green, pose: "bow", flip: true }),
      place(shape(box(-11, -2, 22, 4), "roof", "#906448"), 33, 150, { turn: 16 }),
      place(shape(box(-10, -1, 20, 3), "roof", "#a37148"), 21, 146, { turn: -35 }),
      F.person(182, 82, { scale: 3, tint: red, pose: "crouch", flip: true }),
      place(shape(box(-16, -2, 32, 5), "roof", "#a37148"), 151, 78, { turn: -25 }),
      F.person(265, 129, { scale: 3.4, pose: "carry", hold: "bundle", tint: red }),
      F.table(366, 155, { w: 30, scale: 3.1 }), F.barrel(387, 155, { scale: 3 }),
      F.person(344, 155, { scale: 5, tint: green, pose: "hold", hold: "sword" }), sleeping(309, 154, "#8f6554"),
      woodDoor(460, 155), F.person(447, 155, { scale: 4, tint: red, pose: "run" })]);
  const boat = coast.episode(848, 334, 1, "trond", "Over the side at Trond", "Chapter 2 · the quay", green,
    "Jalan, Tuttugu and Snorri escape Sorren’s housecarls in a boat that looks too small for the three of them.", [
      [54, 116, "Dock wall", "Chapter 2 · wrong boots", "Jal reaches the busy waterfront dressed in haste. The armed men follow through the crowd.", 1],
      [151, 112, "The quay", "Chapter 2 · Tuttugu points", "Jal overtakes his companion on the way to the little boat."],
      [226, 111, "Quayside edge", "Chapter 2 · the shove", "Snorri looks up from the provisions. Tuttugu pushes the prince from behind."],
      [304, 160, "Bilge water", "Chapter 2 · landing", "Jal hits Snorri and ends up in the bottom of the boat. Tuttugu climbs down too.", 1],
      [387, 134, "Oars", "Chapter 2 · the Undoreth", "Jal starts fitting oars while his companions settle whether Tuttugu will come along."],
      [471, 119, "Open water", "Chapter 2 · out of port", "Snorri rows. Only when the port is well behind them does Jal succumb to seasickness.", 1],
    ], [1], [B.jetty(132, 120, { w: 211, h: 50 }),
      F.crowd(90, 114, { scale: 2.8, w: 29, n: 5, rows: 2, tint: gold }),
      times(3, i => F.person(35 + i * 25, 119, { scale: 4.1, pose: "run", hat: "helmet", tint: "#616874" })),
      F.person(187, 119, { scale: 4.2, tint: green, pose: "reach" }),
      F.person(219, 118, { scale: 4.2, tint: red, pose: "spread", turn: 21 }),
      times(4, i => shape([[247 + i * 9, 119 + 11 * i], [419 - i * 9, 119 + 11 * i],
        [410 - i * 9, 130 + 11 * i], [256 + i * 9, 130 + 11 * i]], "roof", i % 2 ? "#98613b" : "#af7948")),
      F.sack(288, 118, { scale: 3.2 }), F.sack(306, 119, { scale: 2.5 }), F.barrel(372, 119, { scale: 3 }),
      F.person(336, 120, { scale: 5, tint: green, pose: "bow", flip: true }),
      stroke([[290, 94], [369, 161]], 5), shape([[360, 161], [373, 154], [389, 168], [380, 172]], "roof", "#8f5c32"),
      F.boat(463, 150, { scale: 1.65, crew: 3 }), times(2, i => line([[245, 167 + 5 * i], [498, 167 + 5 * i]], 1.2))]);
  // In the first cave the grade reverses at the mouth. At Beerentoppen
  // it is the width of the passage that protects the two men.
  const rocks = (xs, y, seed, w) => xs.map((x, i) =>
    F.rock(x, y(i), { seed: seed + i, w, h: 16 + (7 * i) % 18 }));
  const ceiling = (heights, seed) => {
    const rim = heights.map((v, i) => [118 + i * 38, v]);
    return shape([[118, 42], [498, 42], ...K.rough(rim.reverse(), { amp: 4, seed, closed: false })], "masonry", "#887f70", "diagonal");
  };
  const echo = coast.episode(848, 486, 1, "echo", "Eridruin’s Cave", "Chapter 7 · the echo", red,
    "The road down into Hel ends in a landslide. Read the right edge as the return to the same daylight, with Snorri last out.", [
      [52, 151, "Fjord slope", "Chapter 7 · the steep climb", "Jalan expects tooth marks on old bones. They find no such warning on their way up.", 1],
      [134, 96, "Lichen fringe", "Chapter 7 · voices at the lip", "A woman speaks to her baby in the voice Jalan hears. Snorri denies hearing anyone."],
      [203, 115, "Slippery descent", "Chapter 7 · falling plates", "Between Snorri and Jalan appears a white-robed man. Stone breaks overhead when the warrior tries to go farther."],
      [280, 129, "The echo", "Chapter 7 · the peg doll", "The dead man offers a girl who looks like Einmyria for the key. Snorri tears it loose. The mage cannot hold it.", 1],
      [355, 151, "The drop", "Chapter 7 · Tuttugu’s axe", "The child attacks Snorri. Tuttugu knocks the demon down the slope. Snorri recovers the key, strikes the echo and starts to climb down."],
      [453, 120, "Back outside", "Chapter 7 · stone dust", "The severed head warns them to run. Tuttugu and Jalan collide outside. Snorri emerges grey with dust.", 1],
    ], [1], [ceiling([75, 58, 54, 66, 63, 51, 76, 62, 57, 60, 68], 3),
      shape([[22, 168], [120, 97], [169, 99], [326, 154], [389, 170], [22, 170]], "masonry", "#ad9274"),
      rocks([45, 73, 99, 126], i => 166 - i * 18, 70, 32),
      F.person(90, 119, { scale: 3.2, pose: "walk", tint: red }), F.person(147, 100, { scale: 2.1, pose: "walk", tint: green }),
      F.person(241, 123, { scale: 3.5, pose: "reach", dress: "robe", tint: "#f6f4ea" }),
      F.person(261, 128, { scale: 2.4, dress: "gown", hat: "long", hair: "#d2ac68", tint: gold }),
      F.person(305, 147, { scale: 4.7, flip: true, pose: "reach", tint: green }),
      shape(ring(280, 115, 4), "metal", "#372b33"), steel(box(279, 115, 3, 13)),
      rocks([342, 361, 388, 409], i => 156 - i * 12, 43, 29),
      [429, 458, 487].map((x, i) => F.person(x, 150 - 7 * i, { scale: 3.3, tint: ["#877769", green, red][i], pose: "run" }))]);
  const witch = coast.episode(848, 638, 1, "bobo", "The hound at Beerentoppen", "Chapter 9 · Snorri’s story", green,
    "Jalan hears this account on the boat. Snorri and Tuttugu left him behind when they climbed to Skilfar’s cave.", [
      [56, 149, "Scree", "Chapter 9 · beyond the tree line", "Tuttugu spots an overhang. The two men have to cross a slope of shifting rock to reach it.", 1],
      [147, 117, "Bobo", "Chapter 9 · the sleeper", "The dog at the entrance looks larger than a horse. Snorri touches his key before he walks past."],
      [229, 121, "Narrow tunnel", "Chapter 9 · twenty paces", "The passage is too small for the beast to follow them. Once inside, Snorri sees a little dog at their heels.", 1],
      [308, 143, "Pool of light", "Chapter 9 · fissures", "Daylight reaches a pool in the next cavern. Beyond are two women seated with a scroll."],
      [404, 143, "Kara’s reading", "Chapter 9 · the keyhole", "Kara reads light and shadow in the warrior. Skilfar prompts her for a location until she accepts that death’s door could be anywhere."],
      [472, 148, "Oak chairs", "Chapter 9 · the wound", "Skilfar recognizes a summons in Snorri’s side and names Kelem in Florence. She sends Kara with the men.", 1],
    ], [1], [ceiling([56, 53, 63, 95, 93, 53, 54, 55, 51, 59, 57], 31),
      rocks([38, 64, 91, 111], i => 169 - 6 * i, 51, 33),
      shape([[13, 171], [110, 128], [265, 128], [306, 154], [496, 154], [496, 171]], "foundation", "#ab977b"),
      F.person(88, 129, { scale: 3.3, pose: "walk", tint: green }), F.dog(159, 128, { scale: 5.3, flip: true }),
      F.person(220, 128, { scale: 2.7, pose: "crouch", tint: green }), F.person(238, 128, { scale: 2.9, pose: "crouch", tint: red }),
      shape([[303, 42], [316, 42], [327, 146], [277, 146]], "glass", "#f7e8aa"),
      shape(ring(302, 146, 29, 7), "interior", "#7db4b9"), F.dog(268, 129, { scale: 1.5 }),
      F.hearth(345, 149, { scale: 3.5 }), F.chest(325, 154, { scale: 2 }), F.sack(367, 154, { scale: 2.4 }),
      F.person(393, 154, { scale: 4.4, pose: "hold", tint: green }),
      [432, 475].map((x, i) => [F.chair(x, 153, { scale: 4.1, flip: !!i }),
        F.person(x, 151, { pose: "sit", scale: 4.4, hat: "long", hold: i ? "book" : undefined,
          dress: "gown", tint: i ? "#5f708c" : gold, flip: !!i })])]);
  // The crystal faces carry fault lines. The orange seam opens only at
  // the pillar Snorri chooses. These are separate from the prologue doors.
  const pillar = (x, y, w, h, open = false) => {
    const left = x - w / 2, right = x + w / 2, top = y - h;
    return group(shape(box(left, top, w, h), "glass", "#749698"),
      shape(box(left + w / 5, top, w * 3 / 5, h), "glass", "#b5d2ce"),
      shape([[left, top], [left + w / 5, top], [left + w / 5, y], [left, y]], "glass", "#e1ebe2"),
      shape([[left, top], [x, top - w / 12], [right, top], [x, top + w / 13]], "glass", "#fcf4d3"),
      shape([[left, y], [x, y + w / 12], [right, y], [x, y - w / 12]], "glass", "#789196"),
      [0.22, 0.68].map((f, i) => shape(K.rough([[left, top + h * f], [x, top + h * (f - 0.09)],
        [right, top + h * (f + 0.18)], [x, top + h * f]], { seed: x + i, amp: 2 }), "glass", "#ecf2df")),
      open && shape(box(x - w * 0.23, top + h * 0.23, w * 0.46, h * 0.77), "interior", "#e68839"));
  };
  // Retain the original six visit anchors after inserting the choice and
  // moving the handover to its position in chapter 36.
  const chapter = "The Liar’s Key, Ace 2015 · ";
  const mine = coast.episode(848, 790, 1, "hel", "The door in the salt mine", "Chapters 35–36 · Florence", red,
    "Snorri chooses the crystal but it is Jalan who turns the key. The promise to follow him lasts only until the door falls shut.", [
      [61, 151, "Mine depths", chapter + "35, beyond the blue pool", "The spider leads them to a hall lined with enormous octagonal salt crystals. Hennan hears the notes. Jalan’s key resonates with the pillar he touches.", 1],
      [147, 132, "Snorri’s choice", chapter + "36, pale faults", "Aslaug has taken Kelem. Kara cannot tell which column to choose. Snorri claims to recognize death’s threshold by feel.", 2.3, [4], 7],
      [219, 154, "Kara’s keeping", chapter + "36, the year lost", "After Snorri embraces Kara and Hennan, Jalan turns the key, feels a year of his life slip away and gives it to Kara to lock up behind them.", 1],
      [281, 144, "Snorri’s crossing", chapter + "36, orange light", "Snorri heaves the door wide. For an instant Jal can see his bones. The door slips from Jalan’s hand and slams behind Snorri.", 2, [4, 3], 2],
      [343, 155, "The theft", chapter + "36, the embrace", "Jalan loses his nerve. When Kara reaches out to comfort him, he takes back the key.", 2.3, [4], 4],
      [411, 136, "Threshold", chapter + "36, the shirt. Wheel · note 10 and chapter 3", "An arm catches Jalan by the shirt as the door swings open. His memory in the next volume identifies the man as Snorri.", 2, [4, 2], 5],
      [472, 149, "Hel", "Wheel · notes 6, 10 and chapter 3", "Snorri hauls Jalan into the deadlands. Hel and Hell in the next volume refer to the same destination.", 1, [2], 6],
    ], [4], [times(8, i => pillar(50 + i * 59, 131, 31, 74)), pillar(51, 157, 45, 107), pillar(141, 157, 56, 109),
      pillar(395, 157, 86, 108, true), pillar(474, 157, 42, 107),
      F.person(110, 154, { scale: 3.7, pose: "reach", tint: green }),
      F.person(195, 155, { scale: 2.5, hat: "hair", hair: "#aa4724", tint: "#9b6238" }),
      F.person(221, 157, { dress: "robe", pose: "reach", scale: 4.3, tint: gold }),
      F.person(252, 156, { scale: 4.2, pose: "reach", flip: true, tint: red }),
      F.person(308, 155, { scale: 5, pose: "walk", tint: green }),
      F.person(368, 153, { scale: 4, pose: "spread", turn: 25, flip: true, tint: red })]);
  Object.assign(titles, coast.titles);
  Object.assign(regions, coast.regions);
  art.push(...coast.art);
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
    note: "Below the soil samples is Kelem’s room before the change. Above them is the same space transformed. The cut unfolds thirteen arches and recalls the wheel Loki leaves alone. The hatch is as thick as a man is tall. The right column follows the two trips downstairs in Trond, two different caves and the salt crystals in Florence. Colours, positions and all other dimensions are illustrative.",
    scene: group(cut, art), passages, places: { settlements, titles, regions: { "The shaft": panel(239, 120, 599, 415), "Vault and floor": panel(24, 271, 809, 665), ...regions } },
    books: [{ title: Key, sources: urls, routes: [fall, door, wake, flight, boat, echo, witch, mine],
      limits: "Prologue, chapters 1–2, 7, 9, 35–36 and The Wheel of Osheim, recap and chapter 3. Resettlement from the east is Loki’s report. Snorri tells the story of the hound after they sail. " + witness }] };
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
  const side = atlasPanels(a, settlements, stop, route, 0.65);
  const scout = side.episode(837, 30, 1, "scout", "Tahnoon rides ahead", "Prologue and chapter 1", gold,
    "The outrider sees something from the crest and loses his mount. His sword and tracks tell Jalan who followed him down.", [
      [48, 143, "Vanguard", "Prologue · watch", "The travellers rely on Tahnoon’s sight. He rides ahead in the heat." , 1],
      [117, 119, "Windward climb", "Prologue · the ascent", "He angles the camel up the long dune as the wind strips sand from the ridge."],
      [227, 77, "Dune crest", "Prologue · the wind shifts", "A howl rocks the rider. A shimmer above the sand gives him a glimpse of another place.", 1],
      [302, 128, "Fall", "Prologue · the shock", "Tahnoon tumbles from his perch and draws his saif. The camel bolts."],
      [365, 89, "Second lookout", "Prologue · the tear", "He scrambles up in time to see a man tumble out of the temple as the opening closes."],
      [450, 160, "Sword point", "Chapter 1 · the challenge", "Jalan turns to see a tribesman and the tracks of his descent. The man orders him back up the dune.", 1],
    ], [2], [dunes(124, 229, 310), mount(96, 117, "#3d3736"), F.person(431, 133, { scale: 3, tint: "#37333a" })]);
  const climb = side.episode(837, 182, 1, "ascent", "Jalan follows the tracks", "Chapter 1 · meeting Malik", red,
    "Jalan and the tribesman reach the column together. Malik provides a mount, giving the traveller a chance to stop the call for camp.", [
      [60, 157, "Hot sand", "Chapter 1 · escaping the temple", "Jal has landed in the Sahar with Loki’s key. Snorri’s rescue mission in Hell and Jal’s desire to escape have diverged.", 1, [1, 3]],
      [126, 113, "Footprints", "Chapter 1 · the saif", "The prince obeys the gesture of the blade, retracing the tracks of his captor on foot."],
      [182, 72, "First sight", "Chapter 1 · the crest", "Only part of a caravan is visible between the dunes from this height."],
      [251, 119, "Lost camel", "Chapter 1 · descent", "More Ha’tari approach before the travellers reach the column. One has recovered a riderless camel.", 1],
      [331, 145, "Bales and jars", "Chapter 1 · the full column", "The ground now allows Jal to see the scale and burden of the train."],
      [406, 152, "Malik’s sons", "Chapter 1 · the greeting", "The sheik names Jahmeen and Mahood. Mahood rides off and brings a camel for the stranger."],
      [468, 120, "Head of the train", "Chapter 1 · a raised arm", "Now mounted, he follows the sheik to the front. Jal speaks before Malik can make his order public.", 1],
    ], [1], [dunes(98, 177, 261), mount(302, 132), mount(439, 114, red)]);
  const tent = side.episode(837, 334, 1, "tent", "After the blast", "Chapter 2 · the ruined camp", green,
    "The blast dislodges tents and scatters the camels. Tarelle’s account changes what her father asks of the stranger.", [
      [56, 138, "Stampede", "Chapter 2 · regaining consciousness", "Camels charge towards Jalan as he comes round. He rolls aside beside one of Malik’s daughters.", 1],
      [135, 112, "The brothers", "Chapter 2 · Jahmeen and Mahood", "The sheik’s sons seize him. The dispersing sand reveals a camp with no standing tent."],
      [211, 144, "Dune foot", "Chapter 2 · Malik returns", "People gather near the dune. Malik comes back from the sands with guards and a few recovered animals.", 1],
      [317, 150, "Tarelle’s account", "Chapter 2 · her appeal", "She tells her father that Jalan saved her from the camels. He admits to us that his own confirming statement is a lie."],
      [425, 151, "Women’s tent", "Chapter 2 · a guard post", "Malik asks him to guard his daughters while he and his sons go after the goods and camels.", 1],
    ], [2], [mount(126, 106), mount(212, 135), B.tent(425, 146, { scale: 3.4, stripe: green })]);
  const bones = side.episode(837, 486, 1, "bones", "A defence between tents", "Chapter 2 · the rising dead", red,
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
  const home = episode(427, 766, 0.746, "salt", "A different caravan", "Chapters 5–9 · the homeward journey", green,
    "Omar and Yusuf’s advice separates the prince from Malik. Follow the salt to the coast and the returning prince into Vermillion.", [
      [61, 147, "Hamada’s edge", "Chapter 5 · farewell", "Omar gives Jal three camels. Yusuf and Omar recommend a salt caravan to the coast and warn him against another trip with Malik.", 1],
      [123, 155, "Salt train", "Chapter 5 · the laden herd", "The extra camels join the herd. It leaves with a dozen salt merchants and the prince."],
      [184, 134, "Al-Aran", "Chapter 6 · Liban coast", "Most of a month later, Jalan boards the Santa Maria. The cog takes his three camels and much of the salt."],
      [249, 138, "Port French", "Chapter 6 · Cag Liar", "The first mate announces a two-day stop at the island port. Jalan descends the gangplank into a crowd.", 1],
      [276, 111, "Thirteen", "Wheel 6 · Lisa and the camels", "Going uphill from Port French, Jalan finds Lisa DeVeer among the captives. It takes two of Omar’s camels to buy her freedom."],
      [315, 137, "Marsail", osheimText + " · 7, Prada Royal", "The pair sail on the afternoon tide. In Marsail they take rooms at an inn and choose the express carriage to spare Lisa another boat trip."],
      [353, 147, "Suburbs", osheimText + " · 7, the carriage", "A knock on the carriage roof announces Vermillion. Lisa is staying at the palace. Jalan still has business in town."],
      [403, 136, "Guild of Trade", "Wheel 7 · the dome", "Jalan borrows against his name and leaves Edris Dean’s sword as security. He climbs to the moneylenders’ gallery."],
      [463, 143, "Errik Gate", "Wheel 8 · the coffer", "Guards stop him three times on his walk. At the gate he finds the palace unchanged, with soldiers on the move around it.", 1],
      [497, 129, "A sealed message", "Wheel 9 · Garyus’s scroll-case", "After the queen marches out, Garyus tells Jalan she made him marshal. The chance to give Martus orders wins him over."],
    ], [1], [mount(65, 137, green), F.ship(195, 132, { scale: 0.9 }),
      F.carriage(306, 137, { horses: 1, scale: 2 }), B.gatehouse(460, 136, { scale: 1.32 })]);
  const siege = side.episode(837, 638, 1, "siege", "From the wall to the throne", "Chapters 13–19 · Vermillion", red,
    "The marshal who needs the palace guard must first get past his pursuers on the roofs. Jalan’s account of the danger has the opposite effect on Hertet.", [
      [57, 89, "Tower watch", osheimText + " · 13–14, Renprow", "The captain calls for the marshal’s orders. A guardsman identifies his home beyond the walls. Darin stays beside Jalan at the tower.", 1],
      [121, 114, "Appan Gate", "Wheel 14 · the timbers", "The dead batter the gate. Jalan will bring news of Darin’s death and the breach to his uncle."],
      [188, 94, "Palace wall", "Wheel 17 · the sword", "Fleeing the attack, Jalan spots Martus below and throws him Edris’s sword to use against the dead."],
      [253, 118, "Smokehouse", "Wheel 17 · the curve", "Jalan jumps onto the roof where the palace stores smoked meats. He hauls himself over the ridge of the next building.", 1],
      [313, 133, "Royal stables", "Wheel 17 · the gap", "The prince jumps for the stables. The giant throws a priest onto the roof in pursuit."],
      [387, 143, "Hertet’s throne", "Wheel 18 · the guard", "Hertet has imprisoned Garyus. Every argument for sending his guard to the Appan Gate persuades him of the danger at home."],
      [471, 149, "Drawing room", "Wheel 19 · furniture", "Hertet sends his nephew to the cells. Jalan finds himself chained to a chair which he can lift to free the chain.", 1],
    ], [1], [B.tower(66, 157, { h: 91, w: 52 }), B.gatehouse(140, 157, { scale: 1.15 }),
      K.wall(172, 97, 47, 60), B.house(248, 155, { scale: 1.45 }), B.house(314, 155, { scale: 1.65 }),
      F.person(220, 97, { scale: 2.9, pose: "run", tint: red }), F.throne(395, 156, { scale: 3.2 }),
      F.person(396, 139, { scale: 3.6, pose: "sit", dress: "robe", tint: gold }),
      F.chair(467, 153, { scale: 3.6 }), F.person(467, 154, { scale: 3.9, pose: "sit", tint: red })]);
  const wheel = side.episode(837, 790, 1, "lock", "North with the key", "Chapters 21–33 · Osheim and home", green,
    "Garyus wants the key out of the city. His plan takes the companions past the queen’s campaign into the country of the Wheel, then home to a changed succession.", [
      [54, 147, "River docks", osheimText + " · 21–22, the mist", "Garyus believes the Dead King locates a stationary key. Snorri points out the riverboat. They are to follow the queen’s line of advance into Slov.", 1],
      [120, 157, "Taproot’s vault", "Wheel 24–25 · the broken tile", "Kara taps the floor until she finds a hollow. Snorri breaks through. Below them waits a doctor trapped in a moment of time."],
      [185, 101, "Heath", "Wheel 28–29 · a ridge", "An interruption pulls Jalan out of the vision of Snorri and Karl. They have passed a low ridge running away in both directions. It marks the Wheel."],
      [241, 141, "Osheim", "Wheel 30 · Professor O’Kee", "O’Kee identifies the key as the means of operating a manual control panel on the central processor. He describes Loki as a projection caught in an old myth.", 1],
      [284, 111, "Mirror facet", "Wheel 32 · the tower", "Jalan watches through a mirror as Garyus touches his sister’s ankle. She rises. Alica’s sword catches the Lady Blue as she turns."],
      [332, 144, "Rear wall", "Wheel 32 · the screens", "His sister strikes Edris down and Jalan kills him. At the key he meets Loki. He looks toward Snorri and turns the key. The final direction is unstated."],
      [389, 126, "Our Lady", "Wheel 33 · the first snow", "Vermillion buries Garyus as a king. The procession leads out of Victory Plaza, along the Corelli Line and down toward the Appan Gate."],
      [459, 151, "The Martus", "Wheel 33 · the boat", "Jalan sees Snorri, Kara and Hennan off on a boat named for his brother. Hertet goes into exile and the queen names Serah her heir.", 1],
    ], [1], [F.boat(61, 142, { crew: 3, scale: 2.2 }), steel(box(102, 143, 44, 17)),
      shape([[129, 153], [173, 94], [216, 131], [228, 153]], "foundation", "#a69b61"),
      F.rider(179, 102, { scale: 2.1, tint: green }), B.tower(246, 154, { h: 100, w: 49 }),
      steel(ring(318, 100, 16)), shape(ring(318, 100, 9), "interior", "#ecd5a8"),
      steel(box(315, 115, 6, 28)), steel(box(320, 128, 8, 9)), B.church(387, 132, { scale: 0.85 }),
      F.boat(467, 145, { crew: 3, scale: 1.5 })]);
  art.push(...side.art);
  Object.assign(regions, side.regions);
  Object.assign(titles, side.titles);
  const transform = ([x, y]) => [K.round(16 + x * 0.566), K.round(42 + y * 0.566)];
  const label = (x, y, size) => caption(...transform([x, y]), size);
  Object.assign(titles, {
    "The Sahar": label(930, 24, 19), "North": label(cx + 87, 263, 14),
    "The abandoned stop": label(212, 337, 15), "Oasis": label(212, 384, 22),
    "Three miles west": label(212, 511, 16), "Hamada": label(cx, 720, 21), "Two days south": label(cx, 859, 16),
    "Malik leads them east": label(945, 317, 20), "Dusk comes early": label(943, 502, 15),
    "Tahnoon’s advice": label(1090, 692, 14), "A river of time": label(1090, 741, 20),
    "Malik hopes to outrun danger.": label(1090, 787, 13), "Jalan cannot tell if they crossed.": label(1090, 822, 13),
  });
  return { ...base, title: Wheel, id: companion + "-caravan", name: "The turn to the east", anchors: a, sources: urls,
    note: "The compass gives Malik’s bearings at the meeting. The oasis is abandoned. The route to Hamada takes several more scenes. Read the first four scenes on the right, then the four beneath the compass. Return to the lower right for the siege and Osheim. Only the compass gives directions. Buildings and intervals are illustrative. The trapdoor is Jalan’s perception. " + witness,
    geography: { chart: "land", cartouche: [193, 64], climate: "none", symbolScale: 1.13, scale: { label: "Bearings only" } },
    scene: group(inset, art), land: { coast: [], roads, hills: hills.map(h => h.map(transform)), deserts: [box(-64, -64, 1528, 1088)] },
    passages, places: { settlements, regions: { "Malik’s bearings": panel(20, 32, 808, 565), ...regions }, titles },
    books: [{ title: Wheel, sources: urls, routes: [turn, scout, climb, tent, bones, march, spirit, city, home, siege, wheel],
      limits: "Prologue and chapters 1–9, 13–19, 21–25, 28–30 and 32–33. Early dusk cannot confirm the crossing Malik hopes for. Hamada is a destination in chapter 1. Jalan enters it in chapter 4 and joins another caravan in chapter 5. The last two scenes select turning points beyond the desert." }] };
}
write(desert());

// An itinerary can compare cousins or follow testimony about a disputed heir.
// Parentage is asserted only by the lines, never by the sequence of the stops.
function familyTour(nodes, id, name, time, note, steps) {
  const visits = steps.map(([key, label, locator, note, refs, visit = key]) => {
    const member = nodes.find(n => n.id === key);
    return { id: id + "/" + visit, place: member.name, label, ...ref(locator, refs || member.refs, note) };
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
  member("snorri", 234, 736, "Snorri", "Of the Undoreth", "north", 1, "Prince · chapter 3, the fourth witness. The Liar’s Key · publisher’s synopsis",
    "The Red Queen’s agent bought Snorri in Kordoba. The prisoner looks at the Silent Sister before describing the division of his family during the raid on the Undoreth. He will need Loki’s key to follow his family into the realm of the dead.", [0, 2], { aliases: ["Snorri ver Snagason"] });
  member("wife", 606, 736, "Freja", "Snorri’s wife", "north", 1, "Prince · chapter 3, the queen’s question. Key · chapters 2 and 9, the promise and the cave",
    "Snorri sees the ghouls surround his wife. At sea he vows to bring her back. When he touches the key at Skilfar’s cave he remembers four names. He sees Freja’s hair again and feels disloyal at his attraction to Kara.", [0, 6]);
  member("emy", 126, 863, "Einmyria", "Emy to her father", "north", 2, "Key · chapter 7, the peg doll. Chapter 9, the key",
    "The door-mage presents a girl with a doll. Snorri thinks he recognizes his daughter Emy and surrenders the key for her. The creature attacks. In chapter 9 he identifies it as a demon in Einmyria’s form.", [6], { aliases: ["Emy"] });
  member("children", 322, 863, "Egil", "The rescue hoped for", "north", 2, foolsText + " · 29–30, hall and storeroom",
    "Jalan hopes Freja and little Egil are somewhere safe. The answer Snorri got from Broke-Oar is worse. The raiders handed Egil and the other children over to the necromancers.", [4], { aliases: ["Other children"] });
  member("karl", 518, 863, "Karl", "A last embrace", "north", 2, osheimText + " · end of 28, before the heath",
    "Karl can finally add what he left unsaid when he warned Snorri about the key. His father wants to bring a boy home. The figure who promises to sit with him one day is a warrior already.", [1]);
  member("son", 714, 863, "Unborn son", "In the strongroom", "north", 2, foolsText + " · 30, Freja’s pregnancy. Wheel 32, recognition",
    "Snorri identifies the creature he has just killed as his own son. Jalan cannot see how he knows. At Osheim, facing another unborn, he finally understands what Snorri saw.", [4, 1]);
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
  const unions = [{ partners: ["snorri", "wife"], children: ["emy", "children", "karl", "son"], kind: "marriage",
    note: "Prince 3 and 30, Key 2, 7 and 9, Wheel 28 · Snorri reports the raid, remembers the children by name and promises to recover them. Positions do not indicate birth order." }];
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
    tour("regency", "The crown in the wrong hands", "The Wheel of Osheim · 8–19",
      "The queen’s absence exposes the weakness in a succession counted by sons. Follow the two young men Hertet confuses, then the steward whose place he takes.", [
        ["uncles", "An angry departure", osheimText + " · 8, portico", "The spelling in this audience is Hertet. Coming out past the guards, the queen’s son cannot decide whether his nephew is Martus or Darin. The man he has knocked aside is Jalan.", [1]],
        ["father", "A title in the way", "Wheel 9 · the cardinal’s chambers", "What the cardinal calls every parishioner is the one form of address Jalan wants as a son. The two finally discuss the years since his mother died and how little time his father made for him.", [1]],
        ["martus", "Reinforcements refused", "Wheel 17 · outside the palace", "Jalan remembers his elder brother’s warning that Hertet will never release the guard. Martus himself appears below the wall as Jalan flees the dead men already inside the palace.", [1]],
        ["darin", "The price at the Appan Gate", "Wheel 18 · news from the wall", "Jalan brings the news of Darin’s death to the self-proclaimed ruler. Hertet is interested in the duty Martus owes him as head of the remaining household. Jalan cannot even confirm that Martus survived.", [1]],
        ["garyus", "The imprisoned steward", "Wheel 18 · the key on the cord", "Hertet shows the key when challenged about the crown. Jalan knows his great-uncle would never have surrendered it willingly. Hertet admits that he has locked Garyus away.", [1]],
        ["jal", "An argument for the gate", "Wheel 18–19 · before the throne and after", "The marshal needs the palace guard to hold the city. When he explains that necromancers have reached the palace, Hertet takes the warning as a reason to keep the guard close. His nephew ends up chained to a chair.", [1]],
      ]),
    tour("succession", "Who will follow Alica?", "The Wheel of Osheim · 18, 32–33",
      "Follow the competing claims from Milano House to the queen’s private audience. The office Jalan actually acquires is the one his father held.", [
        ["roland", "An uncle’s court", osheimText + " · 18, the cloth of gold", "Jalan enters in Roland’s wake. Hertet calls on Roland to share his amusement about Martus fighting a whirlwind. The scene puts the cousin beside power without assigning him a place in the succession.", [1]],
        ["sister", "The refusal", "Wheel 32 · the mirrors", "The seer breaks her silence with a single refusal. The glass shatters. Alica’s challenge to the Lady Blue is still going badly when the final pair of allies arrives.", [1]],
        ["garyus", "A hand at the ankle", "Wheel 32 · the tower, through the mirror", "A soldier has carried Garyus up into the Lady Blue’s tower. The pain of reaching for his twin is visible even through the mirror. Once he makes contact she can move again.", [1]],
        ["queen", "A brother’s burial", "Wheel 33 · Our Lady in Vermillion", "Alica grants Renprow a place among the family carrying the coffin. He credits the man he carried with bearing him in turn. The queen extends that debt to all of them.", [1]],
        ["uncles", "An absence arranged", "Wheel 33 · the household reshuffle", "Hertet survived Milano House. An appointment as permanent ambassador sends him to the eastern czardoms. It removes a challenger while preserving the form of an honour.", [1]],
        ["serah", "The heir declared", "Wheel 33 · the private session", "Jalan backs Alica’s choice of Serah as heir. He credits his cousin’s conduct during the siege. His suspicion that Alica would prefer Serah even to Rotus had anticipated the result.", [1]],
        ["jal", "The other succession", "Wheel 33 · the guest wing", "He has already spoken the words over Garyus in the cathedral. Lisa supplies his new title in the closing exchange. The bishops are still teaching Cardinal Jalan the language of his office.", [1]],
      ]),
    tour("names", "The family beyond the door", "Prince of Fools 27–31, The Liar’s Key 2–9 and The Wheel of Osheim 28–32",
      "The rescue comes too late. Later encounters have to be distinguished from a return to life, especially when someone offers a child in exchange for a key.", [
        ["snorri", "A question at last", foolsText + " · 27–30, Sven’s answer", "Snorri takes Broke-Oar by the neck in the hall. He has been afraid to ask since the day he was captured. The long delay between the question and the disclosure belongs to Jalan’s account.", [4]],
        ["children", "Children as fuel", "Prince 30 · on the sacks", "Only after the fight does Jalan hear where Egil was taken. Snorri explains the use necromancers make of children’s lives. The tenacity of the rescue party tells us nothing about whether rescue was still possible.", [4]],
        ["wife", "What Snorri could not say", "Prince 30 · the confession", "He had told Jalan about Freja but kept her pregnancy to himself. Now he tells him both why the enemy wanted her alive and how she died. Jalan apologizes without asking for proof.", [4]],
        ["son", "A second family in the weapon", "Prince 29–30 · the last swing", "Snorri uses the axe that belonged to his own father. His victory over the creature in the strongroom becomes a second loss when he sees what remains among the bones.", [4]],
        ["emy", "The value of a name", "Key 7 and 9 · Eridruin’s Cave remembered", "When the supposed hostage appears, Snorri calls her first Einmyria and then Emy. He later tells Skilfar that the door-mage, or his shadow, stood between him and Hel. The demon took his daughter’s shape.", [6]],
        ["karl", "Leaving a son behind", osheimText + " · 28, farewell", "In contrast to the hostage scene there is no bargain here. Karl has the chance to thank his father for finding him. Snorri lets go after one more embrace, knowing he could not do so if he waited.", [1]],
        ["unborn", "A brother recognizes his sister", "Wheel 32 · beside the lock", "Snorri’s certainty becomes intelligible to Jalan in the attack at the Wheel. He can see his sister as a grown woman and then as a child. She strikes back when Edris tries to bind her again.", [1]],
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
  const marks = [...illustration(B.gatehouse(908, 855, { scale: 2.1, shut: false }), "card"),
    lettering(1176, 702, "A hero at the gate", 30), lettering(1176, 749, "Melchar opens the gate for Jalan.", 21, true),
    lettering(1176, 789, "The queen’s guards give him a glare.", 21, true),
    lettering(1176, 854, "Rotus ranks third, Jalan tenth.", 21)];
  return { ...gardenBase, id: companion + "-garden-kin", name: "Two third sons",
    sources: urls,
    note: "Jalan counts two older branches before his father’s. Follow the three cousins as a group. Their individual fathers stay open. The initial ranking is Jalan’s. Alica names her heir at the end of The Wheel of Osheim. The gate is imagined. The separate household comes before the queen in Snorri’s testimony. The family tours include spoilers from Lawrence’s sequels. " + witness,
    geography: { chart: "genealogy", cartouche: [700, 53], nodes, edges, unions,
      houses: [{ id: "march", name: "Red March", color: red }, { id: "elders", name: "Cousins", color: gold },
        { id: "twins", name: "Alica’s elders", color: green }, { id: "north", name: "Undoreth", color: "#385477" }],
      bands: [
        { id: "women", kind: "generation", label: "Namesake, sovereign and advisers", left: 27, right: 1373, top: 100, bottom: 255 },
        { id: "brothers", kind: "generation", label: "Cousins", left: 27, right: 1373, top: 453, bottom: 602 },
        { id: "north", kind: "house", label: "Snorri’s testimony", left: 27, right: 815, top: 632, bottom: 927 },
      ],
      vignettes: [{ name: "Two sets of guards", ...ref("Prince · chapters 2–3, Surgeons’ Gate and the doors to the throne room. Key · chapter 1, dream of the palace", [0, 3],
        "Jalan tips the gatekeeper and counts on his reputation. His grandmother’s guards give him a cold reception. Once inside, he can still number his place behind Rotus. In the sequel’s opening dream he approaches the palace in triumph."), marks }] },
    books: [{ ...gardenBook(routes)[0], sources: urls, limits: "The succession is Jalan’s reckoning in Prince of Fools. Snorri’s testimony and the names he recalls in The Liar’s Key describe the northern family. The unborn son remains unnamed. The later appointments and the fate of the twins follow The Wheel of Osheim, chapters 32–33." }] };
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
  words(894, 127, "The first page of Solomon leaves the baby’s paternity open.", 25, "caption");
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
  // Keep Lawrence’s reading of his own opening distinct from Jorg’s.
  // The paragraph numbers point back to the six reflections and the gate.
  const critique = [
    ["both", "1 · A second rule", "1, the opening pair", "Lawrence expects the first two sentences to make the reader anticipate an objection. Just having to imagine an exception to this rule should already raise a question about the person telling the story."],
    ["tone", "1–2 · His tone", "1–2, the question and the comma", "Lawrence wants the ease of Jorg’s address to make his reader uneasy. With the turn from a devil to a whole hell, he is asking whether the prose can hold our attention too."],
    ["ancient", "3 · Superman", "3, the list of heroes", "Lawrence singles out Superman as a clue to when this is happening. A narrator who classifies him with Gilgamesh as ancient literature is looking back from beyond the collapse of our world."],
    ["scale", "4 · A minor king", "4, road brothers and slopes", "Lawrence says he is letting the reader discover how small a king Jorg is through the joke about the land he rules. It is a way of giving us the territory and the king’s dry voice together."],
    ["delay", "5 · A delay", "5, the library", "Lawrence says he would probably have introduced the immediate problem by this point for a different audience. He is counting on the appetite of readers who already know Jorg for a little more of his world."],
    ["lost", "6 · A lost past", "6, the stamp", "Lawrence regards the forgotten object as a more explicit indication of a lost past. Jorg can use a familiar phrase correctly while its most ordinary physical reference has become a mystery."],
    ["speech", "7 · Dialogue", "7, the last line", "Lawrence points back to the title and opening lines when the problem arrives in a second character’s voice. He hopes the delayed dialogue will make the reader want to turn the page."],
  ];
  words(700, 880, "Lawrence on his own first page", 17, "heading", "red");
  critique.forEach(([id, label, paragraph, note], i) => {
    spec.push({ mark: "card", id, name: label, books: [title],
      ...ref("Critiquing my own first pages · Solomon · commentary on paragraph " + paragraph, [0], note),
      box: [48 + i * 187, 891, 179, 40], title: label, shape: "round", size: 18, tint: "gold" });
  });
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
    note: "Read paragraphs one to three on the left and four to six on the right. The arch holds the seventh, when Lord Makin interrupts. Broken outlines mark the words he reports. The gate and peaks are imagined. The page gives no view of a child. The flanking notes locate the story in Lawrence’s lists. The lower row follows his retrospective commentary, with numbers referring to the paragraphs above.",
    geography: { chart: "diagram", archetype: "board", cartouche: [229, 93], spec },
    books: [{ title, sources: urls, routes: [], limits: "Lawrence’s first page, printed above his commentary on 18 October 2022. Makin’s warning leaves the claim and the outcome open." }] };
}
write(solomon());
