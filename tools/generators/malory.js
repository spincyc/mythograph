// node tools/generators/malory.js [data/malory[-shores|-timeline|-kin]]
// Count lines from the Gutenberg header in pg1252.txt, as in
// research/expansion-v5/malory.json. Keep the two returns to Camelot distinct.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { tree } = require("../kit/tree");
const { group, shape, ring, box, line, place, smooth, times, moon } = require("../kit/shapes");
const { tower, castle, church, gatehouse } = require("../kit/buildings");
const { boat, rider, grave, shelf, tree: oak } = require("../kit/figures");

const title = "Le Morte d’Arthur", companion = "malory";
const sources = ["https://www.gutenberg.org/cache/epub/1252/pg1252.txt"];
const work = { title, companion, author: "Sir Thomas Malory", category: "Literary & historical",
  sources, preview: [0, 0, 1400, 960] };
const book = (limits, routes = []) => [{ title, sources, limits, routes }];
const cite = (chapter, lines, note) => ({ locator: "Volume II · " + chapter + " · L" + lines, refs: [0], note });

// An open volume with a gathering on either side of the binding.
// The dashed paths stop on the left leaf. Only the two speakers
// in XVII.23 feed the clerks on the right.
function books() {
  const spec = [];
  const add = m => spec.push({ ...m, books: [title] });
  const rule = (points, weight, tint = "gold") => add({ mark: "rule", points, weight, tint });
  const text = (x, y, words, size, style = "caption", tint = "ink") =>
    add({ mark: "text", at: [x, y], text: words, size, style, tint });
  const card = (id, x, y, width, heading, caption, tint, chapter, lines, note, opts = {}) => add({
    mark: "card", id, box: [x - width / 2, y - 43, width, 86], title: heading, text: caption,
    shape: "plain", tint, size: 28, ...cite("XVII." + chapter, lines, note), ...opts,
  });
  const link = (from, to, name, line, tint, chapter, lines, note) => add({
    mark: "link", from, to, name, id: from + "-" + to, arrow: "end", line, tint,
    weight: line === "dotted" ? 3.5 : 2.8, ...cite("XVII." + chapter, lines, note),
  });
  const left = 382, right = 1018, spine = (left + right) / 2;
  for (const dir of [-1, 1]) {
    const x = d => spine + dir * d;
    const leaf = (y, width, offset) => times(41, i => {
      const u = i / 40;
      return [x(offset + u * width), Math.round(y - 32 * Math.sin(Math.PI * u) - 18 * u)];
    });
    // The arcs at the foot of each leaf turn down to the fore edge.
    rule([...leaf(234, 641, 12).reverse(), ...leaf(857, 641, 12)], 6, "red");
    rule([[x(653), 216], [x(653), 839]], 6, "red");
    rule([...leaf(220, 621, 14).reverse(), ...leaf(811, 621, 14)], 2, "ink");
    rule([[x(635), 202], [x(635), 793]], 2, "ink");
    for (const d of [10, 20, 30]) {
      rule([...leaf(811 + d, 621, 14)], 1.6);
      rule([[x(635), 202 + d], [x(642), 206 + d], [x(642), 793 + d], [x(635), 793 + d]], 1.3);
    }
    const initial = x(127);
    rule([...ring(initial, 257, 29, 29, 32), [initial + 29, 257]], 2.2, "red");
    rule([...ring(initial, 257, 34, 34, 32), [initial + 34, 257]], 1);
    text(initial, 268, dir < 0 ? "I" : "II", 31, "label", "red");
    rule([[x(65), 311], [x(570), 311]], 1.6);
    rule([[x(65), 317], [x(570), 317]], 0.9);
    for (const d of [65, 570]) {
      add({ mark: "dot", shape: "diamond", tint: "red", at: [x(d), 314], r: 5 });
    }
  }
  rule([[spine, 235], [spine, 857]], 7, "gold");
  for (const y of [300, 445, 590, 735]) {
    rule([[spine - 13, y - 12], [spine + 13, y + 12]], 3, "red");
    rule([[spine + 13, y - 12], [spine - 13, y + 12]], 3, "red");
  }
  text(left - 34, 250, "Launcelot returns", 33, "title", "red");
  text(right + 34, 250, "Bors returns", 33, "title", "red");
  text(left - 34, 281, "Camelot  ·  XVII.17", 21);
  text(right + 34, 281, "Camelot  ·  XVII.23", 21);
  card("letter", left - 139, 397, 227, "The letter", "Percivale writes", "teal", "11, 13", "11628–11632, 11694–11702",
    "Percivale sets down how his sister helped them. He puts the letter in her right hand. On her drifting ship Launcelot finds the dead woman and reads it.", { shape: "page" });
  card("son", left + 139, 397, 227, "Galahad", "His father listens", "teal", "13", "11709–11731",
    "Father and son tell each other what has befallen them since leaving court. Galahad recognizes Percivale’s sister and shows his father the sword.");
  card("first", left, 562, 295, "Launcelot", "He knows the others’ stories", "teal", "17", "11951–11959",
    "Arthur asks about Galahad. Along with his own adventures Launcelot tells of three absent knights. For these he draws on the letter and his son’s account.", { shape: "round", weight: 2.4, size: 32 });
  card("king", left, 707, 424, "Arthur’s wish", "To have all three knights back", "teal", "17", "11960–11962",
    "The king wants Galahad, Percivale and Bors home again. Launcelot says he will see just one of them.");
  card("seen", right - 139, 397, 227, "Launcelot", "What he saw", "red", "16, 23", "11855–11874, 12309–12313",
    "Launcelot has his own experience at Carbonek. When Arthur calls in the clerks he contributes what he saw of the quest. His testimony never places him in Sarras.", { name: "What Launcelot saw" });
  card("bors", right + 139, 397, 227, "Bors", "Back from Sarras", "red", "23", "12290–12312",
    "After burying his companions Bors comes back by sea and rides to Camelot. His account concerns four knights, including Launcelot.", { shape: "round", weight: 2.4 });
  card("clerks", right, 562, 295, "Arthur’s clerks", "Both accounts go into books", "red", "23", "12307–12313",
    "After the meal Arthur summons clerks. Bors speaks about himself and his companions. Launcelot adds what he saw. The earlier report and this act of writing take place at different returns.", { shape: "page", size: 32, weight: 2.4 });
  card("salisbury", right, 707, 424, "Salisbury", "The books go into cupboards", "red", "23", "12312–12316",
    "The books are kept in almeries at Salisbury. The narrative gives their resting place. It names no knight as their courier.", { size: 36 });
  link("letter", "first", "What Launcelot reads", "dotted", "teal", "13, 17", "11694–11699, 11956–11959",
    "The account in the dead woman’s hand reaches Arthur by way of Launcelot.");
  link("son", "first", "What his son tells", "dotted", "teal", "13, 17", "11716–11725, 11956–11959",
    "Galahad can tell his father about the companions before they reach Sarras.");
  link("first", "king", "News of three knights", "dotted", "teal", "17", "11955–11962",
    "Launcelot answers the king’s question about his son with news of all three companions.");
  link("seen", "clerks", "Launcelot speaks", "solid", "red", "23", "12308–12313",
    "Launcelot adds his own experience after Bors has spoken.");
  link("bors", "clerks", "One survivor speaks", "solid", "red", "23", "12301–12312",
    "It takes Bors’s return for the king to call the clerks together.");
  link("clerks", "salisbury", "The written accounts", "solid", "red", "23", "12311–12313",
    "The two accounts reach Salisbury in writing.");
  text(700, 908, "Only Bors comes back from Sarras.  Two knights speak to the clerks.", 24);
  return {
    ...work, id: companion, name: "The books at Salisbury",
    note: "Read the two leaves in turn. Dots follow news to Arthur when Launcelot returns. Solid lines follow the two accounts written down after Bors arrives. Open Launcelot on each page to compare his sources. The open book imagines a binding for these passages of XVII.11–23.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 99], spec },
    books: book("The two hearings at Camelot in Book XVII. Malory names the books’ destination but gives no route to Salisbury."),
  };
}

// Sessions carry all knights actually present. One ordinal step per
// passage, even when the narrator takes up an earlier strand again.
function timeline() {
  const company = [
    ["gawaine", "Gawaine", "#8e5932", "The vow", "Gawaine meets Ector. His return is already past when Launcelot reaches court."],
    ["launcelot", "Launcelot", "#006468", "The father", "First he reads about the companions. He later speaks of what he saw himself."],
    ["galahad", "Galahad", "#744884", "The son", "He gives his father news aboard ship and entrusts a last greeting to Bors."],
    ["percivale", "Percivale", "#355b9c", "The writer", "His letter travels with his sister. He lives for a year and two months at the hermitage."],
    ["bors", "Bors", "#ac3224", "The survivor", "Of the three who see the city, only Bors brings its news to court."],
  ];
  const all = company.map(([id]) => id);
  const three = ["galahad", "percivale", "bors"];
  const events = [];
  const event = (id, name, track, chapter, lines, note, kind = "milestone", actors = [track]) => {
    const t = events.length + 1;
    events.push({ id, name, track, kind, actors, t, readingOrder: t, date: chapter, books: [title],
      major: kind !== "milestone", ...cite(chapter, lines, note) });
  };
  event("siege", "The perilous seat", "launcelot", "XIII.4", "8302–8311",
    "Galahad sits beside Launcelot. His name has already been written on the seat.", "milestone", ["launcelot", "galahad"]);
  event("vow", "A year and a day", "gawaine", "XIII.7", "8444–8475",
    "Gawaine vows to stay out a year and a day or more if necessary. Most of the company follow him in the vow. Arthur fears for their fellowship.");
  event("vagon", "Vagon", "galahad", "XIII.8", "8541–8566",
    "Arthur counts 150 questers. They leave Camelot together and spend the night at Vagon. In the morning each takes a way of his own.", "divergence", all);
  event("aunt", "At the window", "percivale", "XIV.1", "9271–9280",
    "While Launcelot rides after Galahad, Percivale returns to the recluse. She knows his name because she is his aunt.");
  event("chapel", "The chapel", "launcelot", "XV.1", "9776–9783",
    "After three days with a hermit Launcelot comes to a chapel. A dead man inside wears a fine white shirt.");
  event("ector", "Gawaine meets Ector", "gawaine", "XVI.1", "10095–10106",
    "Gawaine recalls the stretch from Whitsuntide to Michaelmas. None of his adventures has pleased him. He asks Ector for news of Launcelot.");
  event("dawn", "Bors lifts his helm", "bors", "XVI.17", "10943–10966",
    "Darkness and then the helm delay recognition. Once Percivale knows Bors, the two exchange stories and speak of the missing Galahad.", "convergence", ["percivale", "bors"]);
  event("join", "Galahad boards", "percivale", "XVII.2", "11045–11063",
    "Galahad and the damsel find Bors and Percivale aboard ship. They leave their horses ashore.", "convergence", three);
  event("request", "A burial promised", "galahad", "XVII.11", "11605–11627",
    "Percivale’s sister asks him to bury her at Sarras. She says Galahad and her brother will lie there too.", "milestone", three);
  event("letter", "Into her hand", "percivale", "XVII.11", "11628–11632",
    "Percivale writes down his sister’s deeds and puts the letter in her hand. The knights watch the barge until it passes out of sight.");
  event("rescue", "A rider calls", "bors", "XVII.11", "11638–11647",
    "Bors leaves to rescue a wounded knight. Galahad consents to let him go.");
  event("forest", "Parting in the wood", "galahad", "XVII.12", "11668–11671",
    "In a forest Galahad and Percivale remove their helms, kiss and weep at parting.", "divergence", ["percivale", "galahad"]);
  event("read", "Launcelot reads", "launcelot", "XVII.13", "11680–11702",
    "At the water of Mortoise he boards a ship with neither sail nor oar. When he wakes he sees the dead woman and reads the account in her right hand.");
  event("father", "Half a year", "launcelot", "XVII.13", "11709–11738",
    "Father and son exchange news and stay together aboard for half a year. The storyteller passes over their adventures with wild beasts.", "convergence", ["launcelot", "galahad"]);
  event("cross", "A white horse", "galahad", "XVII.14", "11747–11762",
    "On a Monday a knight brings a white horse for Galahad. He leaves his father beside a cross at the forest’s edge.", "divergence", ["launcelot", "galahad"]);
  event("sleep", "Carbonek", "launcelot", "XVII.14–16", "11764–11772, 11796–11804, 11855–11874",
    "After more than a month at sea Launcelot reaches a castle. He sees the chamber open. He lies still for twenty-four days and nights and learns the castle’s name when he wakes on the twenty-fifth day.", "discovery");
  event("home", "The king asks", "launcelot", "XVII.17", "11951–11962",
    "Gawaine is already home. Launcelot comes to Camelot and tells Arthur about Galahad, Percivale and Bors from the letter and from what Galahad told him.", "revelation", ["launcelot"]);
  event("castle", "Carbonek again", "galahad", "XVII.19", "12027–12042",
    "The tale has turned back to Galahad. The three meet again and Pelles receives them at Carbonek. Bors recalls more than a year and a half of rarely sleeping where people live.", "convergence", three);
  event("table", "The silver table", "percivale", "XVII.21", "12174–12182",
    "After three days’ riding the three find the table and the Grail aboard ship. Red samite covers the vessel.", "milestone", three);
  event("sarras", "Sarras", "bors", "XVII.21", "12198–12217",
    "Galahad wakes and sees the city. Approaching land the companions recognize the ship carrying Percivale’s sister. They bury her in the palace.", "discovery", three);
  event("crown", "Galahad is king", "galahad", "XVII.22", "12232–12247",
    "At the year’s end the king dies. A voice tells the city to choose the youngest of the three prisoners. The people make Galahad king.");
  event("salute", "A son’s farewell", "galahad", "XVII.22", "12270–12281",
    "Galahad asks Bors to greet his father. After Galahad dies, the other two see a hand carry the vessel and spear away.", "death", three);
  event("burial", "Another grave", "percivale", "XVII.23", "12290–12299",
    "Percivale lives a year and two months at a hermitage. When he dies Bors has him buried beside his sister and Galahad.", "death", ["bors", "percivale"]);
  event("archive", "Arthur calls clerks", "launcelot", "XVII.23", "12301–12313",
    "Bors sails home and rides to Camelot. He tells of all four knights, Launcelot adds what he saw and the books go to Salisbury.", "convergence", ["bors", "launcelot"]);
  event("greeting", "The greeting", "launcelot", "XVII.23", "12314–12325",
    "Only after the account of the books do we hear Bors convey Galahad’s greeting. Launcelot takes Bors in his arms.", "milestone", ["bors", "launcelot"]);

  const regions = company.map(([id, label, tint, sublabel]) => ({ id, label, tint, sublabel, kind: "personal" }));
  const ribbons = [], routes = [];
  for (const [id, label, color, , note] of company) {
    const scenes = events.filter(e => e.actors.includes(id));
    ribbons.push({ id, label, color, region: id, tStart: scenes[0].t, tEnd: scenes.at(-1).t, note });
    routes.push({ name: label, tint: color, time: scenes[0].date + " – " + scenes.at(-1).date,
      stops: scenes.map(e => e.name), major: true, refs: [0], note });
  }
  const sessions = events.map(({ id, name, t, actors, track }) => ({
    id: "meeting-" + id, name, t0: t - 0.18, t1: t + 0.18, eventId: id, region: track, members: actors, books: [title],
  }));
  const link = (from, to, label, kind, chapter, lines, note) =>
    ({ from, to, label, kind, books: [title], ...cite(chapter, lines, note) });
  const links = [
    link("request", "sarras", "Her promise", "foreshadow", "XVII.11, 21", "11614–11621, 12201–12204",
      "Percivale recalls his sister’s promise when he sees her vessel."),
    link("letter", "read", "The letter", "causal", "XVII.11, 13", "11628–11632, 11695–11699",
      "The letter leaves in the barge and reaches Launcelot aboard it."),
    link("read", "home", "What he read", "causal", "XVII.13, 17", "11695–11699, 11956–11959",
      "Launcelot’s account of the others draws on Percivale’s letter."),
    link("father", "home", "What he heard", "causal", "XVII.13, 17", "11716–11721, 11956–11959",
      "Galahad’s account supplies a second source for Launcelot."),
    link("salute", "greeting", "A last charge", "causal", "XVII.22–23", "12270–12274, 12314–12318",
      "Bors carries the dying son’s greeting to his father."),
  ];
  const tick = (t, label) => ({ t, label, major: true });
  return {
    ...work, id: companion + "-timeline", name: "Five ways from Vagon",
    note: "Follow five of the 150 in XIII.8. A meeting collects their lines. Where lines merely cross, the knights remain apart. The two Carbonek passages fall on either side of Launcelot’s report.",
    geography: {
      chart: "timeline", archetype: "braid", cartouche: [290, 36], calendar: "Reading order in Books XIII–XVII",
      chronology: {
        basis: "Each step is a passage. After Launcelot tells Arthur what he knows in XVII.17 the tale turns back to Galahad. Follow Bors from the second Carbonek visit in XVII.19 to the clerks in XVII.23.",
        uncertainty: "Gawaine’s vow gives no common clock. He is already back when Launcelot returns. Even the half year that father and son spend aboard in XVII.13 becomes more than half a year in Bors’s closing words.",
        travel: "Open the links to find the two sources of Launcelot’s report. The greeting carried by Bors is delivered after the passage about the books.",
        refs: [0],
      },
      scale: { unit: "passage", xLeft: 160, xRight: 1368, segments: [{ id: "quest", t0: 0, t1: events.length + 1, mode: "linear" }] },
      axis: { label: "Book and chapter", ticks: [tick(1, "XIII.4"), tick(4, "XIV.1"), tick(7, "XVI.17"), tick(10, "XVII.11"),
        tick(13, "XVII.13"), tick(16, "XVII.16"), tick(20, "XVII.21"), tick(24, "XVII.23")] },
      regions, events, sessions, ribbons, links,
      dynamic: { actors: ribbons.map(({ id, label, color }) => ({ id, label, color, kind: "character" })) },
    },
    books: book("Stories in the order they are told. Distances along a line count selected passages, even where one account goes back in time.", routes),
  };
}

// The two families flank the messenger. Bors carries a greeting from
// each side. The dotted ties convey messages, never parentage.
function kin() {
  const family = tree({ rows: [202, 424, 686], left: 80, right: 1320, gap: 120 });
  const person = (id, row, name, epithet, house, chapter, lines, note, solid = false) =>
    family.person(id, row, name, epithet, { house, w: 220, h: 80, size: 18, solid, major: solid, ...cite(chapter, lines, note) });
  const tie = (from, to, kind, label, chapter, lines, note, more) => family.link(from, to, kind, {
    label, pinLabel: true, note: cite(chapter, lines).locator + " · " + note, ...more,
  });
  person("pelles", 0, "King Pelles", "At Carbonek", "pelles", "XIII.4, XVII.19", "8302–8311, 12038–12042",
    "On taking his seat beside Launcelot, Galahad sends word to his grandfather. Pelles knows the three when they enter Carbonek.");
  person("pellinore", 0, "King Pellinore", "Named aboard ship", "pellinore", "XVII.2, XIX.11", "11087–11095, 14784–14790",
    "The damsel names her father when she declares herself to Percivale. The later roll of knights includes Percivale among Pellinore’s sons.");
  person("elaine", 1, "Elaine", "At Corbin", "pelles", "XI.3, XII.3", "6750–6755, 7572–7576",
    "She tells Launcelot her father’s name. The account of Launcelot’s wandering later identifies her as Galahad’s mother.");
  person("launcelot", 1, "Launcelot", "The father at court", "pelles", "XVII.13, 23", "11709–11721, 12312–12325",
    "He receives his son’s stories in person on the ship. His last greeting comes through Bors, whom he embraces as his cousin.", true);
  person("percivale", 1, "Percivale", "Writes the letter", "pellinore", "XVII.11, 23", "11614–11632, 12314–12316",
    "He grants his sister’s request and writes of her deeds. Bors brings Launcelot greetings from Percivale as well as from Galahad.", true);
  person("sister", 1, "Percivale’s sister", "Carries the letter", "pellinore", "XVII.2, 11", "11087–11095, 11614–11632",
    "She names her father and her brother. She asks Percivale to commit her body to the sea, and he puts a letter in her right hand.");
  person("galahad", 2, "Galahad", "A dying request", "pelles", "XII.3, XVII.22", "7572–7576, 12270–12277",
    "The son of Elaine and Launcelot asks Bors to greet his father and remind him how unstable the world is.");
  person("bors", 2, "Bors", "Two greetings", "messenger", "XVII.23", "12313–12325",
    "Bors names both men in his greeting to Launcelot. He has buried them in Sarras with his own hands.", true);
  tie("pelles", "elaine", "parent", "Father", "XI.3", "6750–6751", "Elaine names Pelles as her father.");
  tie("elaine", "galahad", "parent", "Mother", "XII.3", "7572–7576", "The narrator identifies Elaine at Corbin.");
  tie("launcelot", "galahad", "parent", "Father", "XII.3, XVII.13", "7572–7576, 11709–11715",
    "Galahad recognizes his father and asks for a blessing.");
  tie("pellinore", "percivale", "parent", "Father", "XIX.11", "14784–14790", "The list includes Percivale.");
  tie("pellinore", "sister", "parent", "Father", "XVII.2", "11087–11095", "The damsel gives her lineage.");
  tie("percivale", "sister", "kin", "Brother", "XVII.11", "11614–11620", "She addresses her brother as she lies dying.");
  tie("launcelot", "bors", "kin", "Cousin", "XVII.23", "12322–12325", "Launcelot greets Bors as cousin.");
  tie("galahad", "bors", "bond", "Sends word", "XVII.22", "12270–12277", "Galahad asks Bors to salute Launcelot.", { dotted: true });
  tie("percivale", "bors", "bond", "Sends word", "XVII.23", "12314–12316",
    "Bors reports Percivale’s greeting. The request itself is never staged here.", { dotted: true });
  const { nodes, edges, unions, crossings } = family.layout();
  if (crossings.length) throw Error(crossings.join("\n"));
  const at = Object.fromEntries(nodes.map(n => [n.id, n.at]));
  const [x, row] = at.bors, y = row + 35, ship = at.sister[0] - 110;
  const text = (x, y, text, size = 22, italic = false) => ({ at: [x, y], text, size, italic });
  const pathOf = (pts, paint = {}) => ({
    path: "M" + pts.map(p => p.map(Math.round).join(" ")).join(" L"), stroke: "trim", weight: 1.8, ...paint,
  });
  const vignette = (name, chapter, lines, note, ...marks) => ({ name, ...cite(chapter, lines, note), marks });
  const hull = boat(ship, y - 16, { crew: 0, scale: 5, w: 49 }).structures[0].points;
  const curl = (side, x, y) => pathOf(smooth([[0, 0], [47, 5], [101, 0], [116, -18], [96, -34],
    [79, -22], [86, -12], [96, -17]], 7).map(([dx, dy]) => [x + side * dx, y + dy]));
  const vignettes = [
    vignette("The absent knights", "XVII.22–23", "12270–12277, 12314–12318",
      "The dying Galahad speaks for himself. Percivale’s greeting reaches us in Bors’s report.",
      text(608, 179, "Two greetings from Sarras", 32),
      text(608, 222, "Galahad speaks. Bors remembers both men.", 21, true),
      curl(-1, 423, 166), curl(1, 793, 166)),
    vignette("The sister’s barge", "XVII.11, 13", "11628–11632, 11688–11699",
      "The letter reaches Launcelot before Bors does. The folded leaf above the barge stands for the writing in her hand.",
      pathOf([...hull, hull[0]], { fill: "pen", stroke: "pen" }),
      pathOf([[ship - 68, y - 38], [ship - 44, y - 74], [ship + 22, y - 82], [ship + 66, y - 38]],
        { fill: "pen", stroke: "pen" }),
      pathOf([[ship - 36, y - 50], [ship - 36, y - 120], [ship + 16, y - 120], [ship + 36, y - 100],
        [ship + 36, y - 50], [ship - 36, y - 50]], { fill: "paper" }),
      pathOf([[ship + 16, y - 120], [ship + 16, y - 100], [ship + 36, y - 100]]),
      ...times(4, i => pathOf([[ship - 24, y - 94 + 9 * i], [ship + 22 - 5 * (i % 2), y - 94 + 9 * i]])),
      ...times(3, i => pathOf(times(75, j => [ship - 148 + 4 * j, y + 10 + i * 10 + 3 * Math.sin(j / 2.4)]))),
      text(ship, y + 66, "The letter goes first.", 25, true)),
    vignette("Bors at Camelot", "XVII.23", "12301–12325",
      "After giving his account for the books, Bors salutes his cousin on behalf of two dead men.",
      text(x, row + 135, "Bors brings both greetings to Launcelot.", 25, true)),
  ];
  return {
    ...work, id: companion + "-kin", name: "A greeting for his father",
    note: "Read down from Pelles to Galahad, then follow the charge to Bors. Across from them, Percivale’s letter travels in his dead sister’s hand. Solid cards mark the two speakers before the clerks and the writer of the letter. Follow each line marked “Sends word” to Bors.",
    geography: {
      chart: "genealogy", cartouche: [700, 52], nodes, edges, unions, vignettes,
      houses: [
        { id: "pelles", name: "Galahad’s family", color: "#106266" },
        { id: "pellinore", name: "Percivale’s family", color: "#494b88" },
        { id: "messenger", name: "The messenger", color: "#99382a" },
      ],
      bands: [{ id: "greetings", label: "The messages", left: 36, right: 1364, top: 582, bottom: 856 }],
    },
    books: book("Kinship around the Grail reports. Bors stands with the messages he carries. His position gives no degree of cousinship. The lines to Galahad name his parents without implying marriage."),
  };
}

// A story coast. The upper road takes Launcelot home. The lower
// crossing belongs to Bors. Neither passes through the book cupboard.
function shores() {
  const anchors = {
    salisbury: [162, 162], camelot: [177, 414], vagon: [464, 188], white: [554, 373],
    shield: [368, 460], water: [309, 628], cross: [750, 570], carbonek: [814, 333],
    strand: [1194, 360], sarras: [1197, 714], logris: [254, 809],
  };
  const { salisbury, camelot, vagon, white, shield, water, cross, carbonek, strand, sarras, logris } = anchors;
  const coast = [
    [[-14, -14], [1414, -14], [1414, 309], [1349, 335], [1292, 306], [1281, 356], strand,
      [1156, 354], [1143, 330], [1067, 346], [1024, 375], [984, 370], [1012, 422], [1023, 469], [1017, 520], [980, 549], [995, 571],
      [894, 568], [852, 588], [807, 566], cross, [761, 518], [829, 489], [909, 493], [929, 426],
      [900, 374], [820, 363], carbonek, [763, 355], [742, 397], [671, 403], [652, 445],
      [571, 473], [507, 454], [489, 491], [427, 526], [434, 560], [350, 586], water,
      [255, 702], [285, 737], logris, [128, 821], [89, 907], [122, 974], [-14, 974]],
    [[1414, 563], [1356, 551], [1313, 594], [1252, 606], [1263, 660], sarras, [1094, 730],
      [1056, 759], [1095, 772], [1024, 795], [983, 908], [929, 974], [1414, 974]],
  ];
  // XIII.2 (8226–8236) puts the floating stone in the river below Camelot.
  // Galahad draws the sword in XIII.5 (8345–8356).
  // XV.6 (10070–10081) leaves Launcelot across an unnamed river by a mountain.
  // XVII.13 (11680–11689) resumes at Mortoise. Joining the scenes is a reading.
  const stone = [62, 448];
  const rivers = [
    [[-14, 208], [43, 252], [36, 274], [71, 316], [42, 354], [48, 391], stone,
      [88, 464], [79, 492], [46, 503], [35, 543], [-14, 561]],
    [[171, 544], [189, 568], [213, 562], [237, 580], [224, 608], [255, 628], [276, 618], water],
  ];
  // Bors describes his nights in the wild on meeting the other two knights
  // (XVII.19, 12027–12039). His route through those mountains is unknown.
  const ridges = [
    [[207, 525], [236, 510], [260, 535], [301, 550]],
    [[953, 127], [999, 90], [1034, 98], [1070, 64], [1109, 73], [1152, 112]],
  ];
  const forests = [
    [[943, 148], [988, 122], [1032, 131], [1088, 102], [1118, 128], [1157, 119],
      [1178, 154], [1143, 169], [1074, 159], [1010, 178], [968, 172]],
  ];
  // The valley beyond the shield abbey (XIII.9, 8601–8607).
  const hills = [
    [[317, 337], [343, 305], [396, 286], [427, 257]],
    [[391, 365], [423, 337], [464, 319], [476, 293]],
  ];
  const leg = (from, to, mode, via) => ({ from, to, mode, via, directed: true });
  const cut = (from, to, reason) => ({ from, to, directed: true, break: reason });
  const passages = [
    leg("Camelot", "Vagon", "land", [[263, 353], [317, 249], [404, 230]]),
    cut("Vagon", "Mortoise", "From XIII.8 to XVII.13 the tale follows several knights. It takes up Launcelot again beside the water."),
    leg("Mortoise", "The forest cross", "sea", [[414, 682], [577, 682], [678, 635]]),
    leg("The forest cross", "Carbonek", "sea", [[693, 523], [705, 453], [763, 409]]),
    leg("Carbonek", "White abbey", "land", [[714, 308], [633, 317]]),
    leg("White abbey", "Abbey of the shield", "land", [[514, 407], [438, 412]]),
    leg("Abbey of the shield", "Camelot", "land", [[297, 440], [257, 406]]),
    cut("Vagon", "Carbonek", "The companions separate in XIII.8. In XVII.19 the tale brings them together again before they reach Carbonek."),
    leg("Carbonek", "The strand", "land", [[936, 311], [1028, 275], [1136, 305]]),
    leg("The strand", "Sarras", "sea", [[1100, 454], [1099, 578], [1143, 653]]),
    leg("Sarras", "Logris", "sea", [[1024, 742], [914, 812], [730, 858], [509, 857], [347, 821]]),
    leg("Logris", "Camelot", "land", [[103, 709], [103, 567]]),
    cut("Camelot", "Salisbury", "XVII.23 gives the books a home at Salisbury without saying how they got there."),
  ];
  const roads = passages.filter(p => p.via).map(p => ({
    points: [anchors[key(p.from)], ...p.via, anchors[key(p.to)]], kind: p.mode === "sea" ? "sealane" : "track",
  }));
  function key(place) {
    return ({ "White abbey": "white", "Abbey of the shield": "shield", "The forest cross": "cross",
      "The strand": "strand", Mortoise: "water" })[place] || place.toLowerCase();
  }
  const label = (at, dy, major = true) => ({ at, kind: "illustrated", offset: [0, dy], major });
  const settlements = {
    Salisbury: label(salisbury, 34), Camelot: label(camelot, 37), Vagon: label(vagon, 37),
    Carbonek: label(carbonek, 37), "White abbey": label(white, 33, false),
    "Abbey of the shield": label(shield, 33, false), Mortoise: label(water, 44, false),
    "The forest cross": label(cross, 45, false), "The strand": label(strand, 40, false),
    Sarras: label(sarras, 40), Logris: label(logris, 39),
  };
  const barge = group(
    boat(0, 0, { crew: 0, oars: false, scale: 5.5, w: 47, tint: "#633e2b" }),
    shape([[-85, -22], [-62, -53], [24, -53], [68, -70], [88, -25]], "roof", "#33303c"),
    shape([[-84, -23], [-38, -44], [78, -25]], "metal", "#514d54"),
    shape(box(-42, -87, 66, 56), "interior", "#fff1ce"),
    times(4, i => line([[-32, -75 + 9 * i], [14 - 4 * (i % 2), -75 + 9 * i]], 1.5)),
    times(3, i => line(times(43, j => [-126 + j * 6, 30 + 8 * i + 3 * Math.sin(j / 2)]), 1.4, "canal")),
  );
  const emblem = group(
    shape([[-17, -43], [17, -43], [17, -18], [11, -7], [0, 0], [-11, -7], [-17, -18]], "interior", "#fff7d8"),
    shape(box(-3, -43, 6, 40), "roof", "#ad3323"), shape(box(-17, -33, 34, 6), "roof", "#ad3323"));
  const sword = group(
    shape([[-27, 4], [-17, -8], [12, -12], [26, -2], [22, 7], [0, 11], [-22, 8]], "masonry", "#af4937"),
    shape([[-27, 4], [-17, -8], [12, -12], [26, -2], [-2, 3]], "masonry", "#d58265"),
    shape(box(-4, -44, 8, 40), "metal", "#c6d5d5"), line([[0, -42], [0, -5]], 1),
    shape(box(-3, -63, 6, 19), "roof", "#7d3625"),
    shape([[-16, -39], [-14, -46], [14, -46], [16, -39], [12, -41], [-12, -41]], "metal", "#d89e39"),
    shape(ring(0, -64, 5), "metal", "#d89e39"),
    times(2, i => line(times(25, j => [-28 + j * 2.5, 10 + i * 5 + 1.8 * Math.sin(j / 2)]), 1.2, "canal")),
  );
  const scene = group(
    shelf(...salisbury, { rows: 2, scale: 5.5, w: 24, h: 17 }),
    castle(...camelot, { scale: 1.14 }),
    place(sword, ...stone),
    gatehouse(...vagon, { scale: 1.62, shut: false }),
    rider(311, 252, { gait: "walk", scale: 1.8, tint: "#8a372a" }),
    church(...white, { tint: "#ffefc4" }), church(...shield, { spire: false, scale: 0.93 }),
    place(emblem, shield[0] + 29, shield[1]), grave(white[0] + 51, white[1], { scale: 2.9 }),
    castle(...carbonek, { scale: 1.23, tint: "#d0b083", flag: false }), moon(946, 238, 29, 0.37),
    boat(...water, { crew: 0, oars: false, scale: 2.3 }),
    place(barge, 535, 585),
    grave(...cross, { kind: "cross", scale: 4.9, tint: "#8c5639" }),
    times(6, i => oak(795 + i * 36, 539 + 8 * (i % 2), { scale: 1.6 + i % 3 * 0.33 })),
    boat(...strand, { crew: 3, oars: false, scale: 2.75 }),
    place(group(tower(90, 0, { top: "dome", w: 46, h: 147 }), tower(40, 0, { top: "dome", h: 110, w: 37 }),
      gatehouse(0, 0, { scale: 1.4, shut: false })), ...sarras),
    times(3, i => grave(1104 + i * 33, 835, { kind: "cross", scale: 2.7 })),
    boat(711, 857, { crew: 1, oars: false, scale: 4.1, flip: true }),
    rider(...logris, { gait: "gallop", scale: 2.6, flip: true, tint: "#922f25" }),
  );
  const viaTime = (label, id) => ({ label, hash: "#malory-timeline?event=" + id });
  const viaBook = (label, id) => ({ label, hash: "#malory?item=" + id });
  const visit = (id, place, label, chapter, lines, note, ...links) => ({
    id, place, label, ...cite(chapter, lines, note), ...(links.length && { links }),
  });
  const route = (name, time, tint, note, ...visits) =>
    ({ name, time, tint, note, major: true, refs: [0], stops: visits.map(v => v.place), visits });
  const routes = [
    route("Launcelot", "XIII.8 – XVII.17", "#006468",
      "From Vagon the tale eventually brings Launcelot to the drifting ship. After his own visit to Carbonek he rides back by two abbeys.",
      visit("father/riding", "Camelot", "A company of 150", "XIII.8", "8541–8560",
        "Arthur has the questers counted. The fellowship waits for Launcelot and all ride through the streets."),
      visit("father/parting", "Vagon", "The roads divide", "XIII.8", "8556–8566",
        "Castle and host both bear the name Vagon. The next morning each knight chooses his own way.", viaTime("Five roads", "vagon")),
      visit("father/writ", "Mortoise", "The written account", "XVII.13", "11680–11702",
        "After a vision by the water of Mortoise, Launcelot boards a ship with neither sail nor oar. He reads the letter in the dead woman’s hand.", viaBook("What Percivale wrote", "letter")),
      visit("father/cross", "The forest cross", "A horse for Galahad", "XVII.13–14", "11709–11738, 11747–11764",
        "For half a year father and son share the ship. By a cross a knight brings a white horse. Galahad rides away into the forest.", viaTime("Their parting", "cross")),
      visit("father/castle", "Carbonek", "The sea gate", "XVII.14–16", "11764–11772, 11796–11804, 11855–11874",
        "At midnight the ship reaches a postern guarded by two lions. On waking on the twenty-fifth day Launcelot asks the castle’s name.", viaTime("Launcelot wakes", "sleep")),
      visit("father/tomb", "White abbey", "Gold letters", "XVII.17", "11933–11946",
        "He rides through many realms. The letters on a new tomb name Gawaine as the man who slew Bagdemagus."),
      visit("father/shield", "Abbey of the shield", "His son’s adventure", "XVII.17", "11946–11949",
        "For the next night he stays at the abbey where Galahad won the white shield with the red cross."),
      visit("father/home", "Camelot", "Arthur asks for news", "XVII.17", "11951–11959",
        "Launcelot tells of his own adventures. The letter and Galahad supply news of the other knights.", viaBook("His two sources", "first"))),
    route("Galahad, Percivale and Bors", "XIII.8 – XVII.21", "#704084",
      "After travelling apart they meet again, ride to Carbonek and put to sea with the silver table.",
      visit("three/vagon", "Vagon", "Before they separate", "XIII.8", "8541–8544, 8556–8566",
        "Vagon receives the questers before they part. The telling spends several books on their separate fortunes.", viaTime("The dispersal", "vagon")),
      visit("three/castle", "Carbonek", "Three at the castle", "XVII.19", "12027–12042",
        "Galahad and Percivale meet Bors riding alone. Reunited, the three ride to the castle. Pelles knows them.", viaTime("A different visit", "castle")),
      visit("three/table", "The strand", "Three days’ ride", "XVII.21", "12174–12182",
        "They come to the shore and board a ship. There they find the table they left with the Maimed King.", viaTime("The silver table", "table")),
      visit("three/city", "Sarras", "A promise kept", "XVII.21", "12198–12217",
        "They recognize the ship bearing Percivale’s sister and bury her in the palace.", viaTime("The landing", "sarras"))),
    route("Bors", "XVII.23", "#a33327", "He leaves two companions buried at Sarras and comes back by ship and on horseback.",
      visit("bors/sarras", "Sarras", "Two companions buried", "XVII.23", "12290–12304",
        "Bors has Percivale buried beside his sister and Galahad before he goes to sea.", viaTime("At the hermitage", "burial")),
      visit("bors/logris", "Logris", "Back in the realm", "XVII.23", "12301–12305",
        "The ship brings him to Logris. No particular port is named. He rides on to Camelot."),
      visit("bors/home", "Camelot", "The clerks arrive", "XVII.23", "12305–12313",
        "The court had thought Bors dead. Arthur calls the clerks after they eat.", viaBook("Both accounts", "clerks"), viaTime("The greeting follows", "greeting"))),
    route("The books", "XVII.23", "#89591f", "The books have a destination. No one is named as their bearer.",
      visit("books/court", "Camelot", "Two voices", "XVII.23", "12304–12313",
        "Bors and Launcelot speak in turn. Their accounts go into great books.", viaBook("At the second return", "clerks")),
      visit("books/almeries", "Salisbury", "The cupboards", "XVII.23", "12312–12313",
        "The books rest in cupboards at Salisbury. The text gives no journey for either knight to this place.", viaBook("Where the books rest", "salisbury"))),
  ];
  return {
    ...work, id: companion + "-shores", name: "The road back to Camelot", anchors,
    note: "Launcelot returns by two abbeys. Only Bors crosses back from Sarras. Compare the two stops at Carbonek and open The books for the last change of place. Shores, paths, compass bearings and architecture are imagined. The large letter on the barge stands for Percivale’s writing in XVII.11–13.",
    geography: { chart: "land", allEstimated: true, climate: "none", cartouche: [750, 58], compass: [1267, 117] },
    land: { coast, rivers, ridges, hills, forests, roads }, scene, passages,
    places: {
      settlements,
      titles: {
        "The books alone": [162, 231, 0, 20, "warning"],
        "Each rides his own way": [477, 62, 0, 19, "plain"],
        "Two visits": [666, 245, 0, 20, "warning"],
        "Three ride to the sea": [1084, 218, -9, 19, "plain"],
        "The sister’s ship": [527, 735, 0, 23, "sea"],
        "Only Bors returns": [718, 916, 0, 27, "warning"],
        "Three graves": [1137, 870, 0, 20, "plain"],
      },
    },
    books: book("Books XIII, XV and XVII. The coast is schematic throughout, including Salisbury. The monuments, scale and bends of the roads and rivers are choices of the illustrator. Each ship shows a moment in the story. Galahad draws the sword from the floating stone below Camelot (XIII.2, 5). The hills suggest the valley beyond the shield abbey (XIII.9). The map joins Launcelot’s mountain river (XV.6) to Mortoise (XVII.13) by inference. The wooded peaks recall Bors’s nights in the wild (XVII.19).", routes),
  };
}

function write(sheet, dir) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const map = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...map, anchors: sheet.anchors });
    const keys = new Map(Object.entries(sheet.anchors).map(([key, at]) => [at, key]));
    for (const key of ["places", "land", "passages"]) {
      const named = JSON.stringify(sheet[key], (_, value) => keys.get(value) || value);
      writeJSON(path.join(dir, map[key]), JSON.parse(named));
    }
  }
  const { bytes, limit } = weigh(spec);
  console.log(sheet.id, bytes, "bytes");
  if (bytes >= (sheet.scene ? 128 * 1024 : limit)) throw Error(sheet.id + " is too large");
}
for (const sheet of [books(), timeline(), kin(), shores()]) {
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id) {
    write(sheet, process.argv[2] || path.join("data", sheet.id));
  }
}
