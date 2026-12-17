// node tools/generators/malory.js [data/malory[-shores|-timeline|-kin]]
// Count lines from the Gutenberg headers in pg1251.txt and pg1252.txt, as in
// research/expansion-v5/malory.json. Keep the two returns to Camelot distinct.
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { group, shape, ring, box, line, place, smooth, times, moon } = require("../kit/shapes");
const { tower, castle, church, gatehouse, hut } = require("../kit/buildings");
const { boat, rider, grave, shelf, coffin, rock, tree: oak } = require("../kit/figures");

const title = "Le Morte d’Arthur", companion = "malory";
const work = { title, companion, author: "Sir Thomas Malory", category: "Literary & historical",
  preview: [0, 0, 1400, 960] };
const distinct = values => [...new Set(values)];
const refsOf = items => distinct(items.flatMap(item => item.refs));

// Keep the original text reference for the line numbers. The HTML links open
// the corresponding book, or a particular chapter on the two-leaf diagram.
function edition(leaves = false) {
  const numerals = "I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI".split(" ");
  const sources = ["https://www.gutenberg.org/cache/epub/1252/pg1252.txt"];
  const index = url => sources.includes(url) ? sources.indexOf(url) : sources.push(url) - 1;
  const cite = (chapter, lines, note) => {
    const parts = [...chapter.matchAll(/([IVX]+)\./g)].map(m => numerals.indexOf(m[1]) + 1);
    const first = parts[0] < 10;
    const pg = first ? 1251 : 1252;
    const refs = [index(`https://www.gutenberg.org/cache/epub/${pg}/pg${pg}.txt`)];
    const anchors = leaves ? chapter.match(/\d+/g).map(n => "chap" + (169 + Number(n))) :
      parts.map(n => "part" + String(n).padStart(2, "0"));
    for (const anchor of anchors) refs.push(index(`https://www.gutenberg.org/cache/epub/${pg}/pg${pg}-images.html#${anchor}`));
    return { locator: (first ? "Volume I" : "Volume II") + " · " + chapter + " · L" + lines, refs: distinct(refs), note };
  };
  return { sources, cite, book: (limits, routes = []) => [{ title, sources, limits, routes }] };
}

// An open volume with a gathering on either side of the binding.
// The dashed paths stop on the left leaf. Only the two speakers
// in XVII.23 feed the clerks on the right.
function books() {
  const { sources, cite, book } = edition(true);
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
  // The key sits inside each leaf so its explanation stays with its links.
  for (const [x, tint, label] of [[left, "teal", "News told to Arthur"], [right, "red", "Accounts set down"]]) {
    const start = x - 134;
    add({ mark: "rule", points: [[start, 758], [start + 56, 758]], line: x === left ? "dotted" : "solid", tint, weight: 3 });
    text(x + 35, 765, label, 20, "caption", tint);
  }
  text(700, 908, "Only Bors comes back from Sarras.  Two knights speak to the clerks.", 24);
  return {
    ...work, sources, id: companion, name: "The books at Salisbury",
    note: "Read the two leaves in turn. Dots follow news to Arthur when Launcelot returns. Solid lines follow the two accounts written down after Bors arrives. Open Launcelot on each page to compare his sources. The open book imagines a binding for these passages of XVII.11–23.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700, 99], spec },
    books: book("The two hearings at Camelot in Book XVII. Malory names the books’ destination but gives no route to Salisbury."),
  };
}

// Sessions follow the named participants in each passage. One ordinal step per
// passage, even when the narrator takes up an earlier strand again.
function timeline() {
  const { sources, cite, book } = edition();
  const company = [
    ["tristram", "Tristram", "#516738", "The shield", "His encounter with Arthur continues across the break between volumes. He inherits the seat of Marhaus."],
    ["arthur", "Arthur", "#60407b", "The king", "He inherits a crown, gathers a fellowship and entrusts rule to the son who takes his place."],
    ["gawaine", "Gawaine", "#8e5932", "The vow", "He vows to seek the Grail, then to seek revenge. His last letter asks Launcelot for help."],
    ["launcelot", "Launcelot", "#006468", "The father", "First he reads about the companions. He later speaks of what he saw himself."],
    ["galahad", "Galahad", "#744884", "The son", "He gives his father news aboard ship and entrusts a last greeting to Bors."],
    ["percivale", "Percivale", "#355b9c", "The writer", "His letter travels with his sister. He lives for a year and two months at the hermitage."],
    ["bors", "Bors", "#ac3224", "The survivor", "Of the three who see the city, only Bors brings its news to court."],
  ];
  const five = ["gawaine", "launcelot", "galahad", "percivale", "bors"];
  const three = ["galahad", "percivale", "bors"];
  const events = [];
  const event = (id, name, track, chapter, lines, note, kind = "milestone", actors = [track]) => {
    const t = events.length + 1;
    events.push({ id, name, track, kind, actors, t, readingOrder: t, date: chapter, books: [title],
      major: kind !== "milestone", ...cite(chapter, lines, note) });
  };
  event("foster", "Merlin’s charge", "arthur", "I.3", "1210–1228",
    "Uther orders his attendants to hand the child to a poor man at the postern. Merlin names him Arthur, a holy man christens him and Ector’s wife nurses him.", "birth");
  event("sword", "Kay’s sword", "arthur", "I.5–7", "1315–1336, 1397–1408",
    "Arthur pulls the sword out for Kay. Ector makes Kay tell how he got it. The commons finally insist on Arthur’s coronation at Pentecost.");
  event("carlion", "Carlion", "arthur", "I.19", "2163–2174",
    "The queen of Orkney comes to Carlion with four sons. Arthur fathers Mordred before he knows that the queen is his own maternal sister.");
  event("tomb", "Lot’s tomb", "arthur", "II.11", "3061–3069, 3091–3094",
    "At Lot’s funeral Arthur honours the dead king with a tomb beside his own. Merlin already knows where Arthur and his son will fight.", "milestone", ["arthur", "gawaine"]);
  event("wedding", "Two seats empty", "gawaine", "III.2, 4", "3550–3562, 3631–3652",
    "After the seats are blessed, Gawaine asks his uncle for knighthood on the wedding day. He resents the place awarded to Pellinore, who killed his father.", "milestone", ["arthur", "gawaine"]);
  event("exile", "Two leave court", "gawaine", "IV.16", "4959–4973",
    "Arthur banishes Uwaine on suspicion of collusion with Morgan. Gawaine chooses exile with his cousin.");
  event("rome", "A second crown", "arthur", "V.1, 12", "5668–5679, 6429–6441",
    "The Romans demand tribute. By the end of the campaign the pope crowns Arthur emperor at Rome.");
  event("favour", "The queen’s favour", "launcelot", "VI.1", "6476–6490",
    "After the Roman campaign Launcelot rises in esteem. The narrator looks ahead to the times he will rescue Guenever.");
  event("gareth", "A secret name", "launcelot", "VII.5", "7747–7757",
    "Launcelot promises discretion. Beaumains names himself as Gareth, Gawaine’s brother, and receives knighthood at Launcelot’s hands.");
  event("name", "A sad name", "tristram", "VIII.1", "9770–9784",
    "Before dying in the forest, the queen asks that her child be named Tristram in memory of the sorrow of his birth.", "birth");
  event("marhaus", "Tramtrist", "tristram", "VIII.8", "10123–10129, 10162–10173",
    "Marhaus dies in Ireland with a piece of Tristram’s sword in his head. Tristram himself reaches Ireland under the name Tramtrist.");
  event("shield", "The shield", "arthur", "IX.43", "14572–14586, 14600–14605",
    "Seeing the shield in the tournament, Arthur asks about its origin. Tristram identifies Morgan as the giver.", "milestone", ["tristram", "arthur"]);
  event("challenge", "The joust", "arthur", "X.1", "882–902",
    "The next volume resumes the same conversation. Tristram declines to give his name and unhorses Arthur.", "battle", ["tristram", "arthur"]);
  event("marhaus-seat", "Marhaus’s seat", "tristram", "X.6", "1207–1219, 1240–1261",
    "Launcelot brings Tristram to court. Arthur finds his name on the seat once occupied by the man he killed, Marhaus.", "convergence", ["tristram", "arthur"]);
  event("unborn", "The hermit’s news", "arthur", "XI.1", "6606–6619",
    "The tale leaves Tristram. At Whitsunday a hermit predicts that the knight who will sit in the Siege Perilous and win the Grail has yet to be conceived.");
  event("corbin", "Corbin", "launcelot", "XII.3", "7564–7577",
    "A hermit can treat the wound left by a boar but cannot restore Launcelot’s mind. Launcelot runs to Corbin, where the tale identifies Elaine as the mother of his son Galahad.");
  event("siege", "The perilous seat", "launcelot", "XIII.4", "8302–8311",
    "Galahad sits beside Launcelot. His name has already been written on the seat.", "milestone", ["launcelot", "galahad"]);
  event("vow", "A year and a day", "gawaine", "XIII.7", "8444–8475",
    "Gawaine vows to stay out a year and a day or more if necessary. Most of the company follow him in the vow. Arthur fears for their fellowship.");
  event("vagon", "Vagon", "galahad", "XIII.8", "8541–8566",
    "Arthur counts 150 questers. They leave Camelot together and spend the night at Vagon. In the morning each takes a way of his own.", "divergence", five);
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
  event("wish", "Only one", "arthur", "XVII.17", "11960–11962",
    "Arthur longs to see the three companions together again. Launcelot tells him he will see only one of them."),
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

  event("relapse", "An old love", "launcelot", "XVIII.1", "12348–12363",
    "The court rejoices at the return of the survivors. Launcelot renews his visits to Guenever and forgets his promise on the quest.");
  event("champion", "Bors stands ready", "bors", "XVIII.5–6", "12596–12621, 12702–12715",
    "Bors agrees to defend Guenever unless a better knight comes. He secretly alerts Launcelot and yields his place when a challenger arrives."),
  event("urre", "Seven wounds", "launcelot", "XIX.12", "14881–14900",
    "At Arthur’s command Launcelot handles Urre’s wounds. All seven heal as he prays. While the others give thanks Launcelot weeps.", "milestone", ["launcelot", "arthur"]);
  event("refusal", "Three walk out", "gawaine", "XX.1", "14974–14991, 15004–15013",
    "Agravaine and Mordred will tell Arthur of Launcelot’s visits. Gawaine leaves with Gareth and Gaheris. Gareth remembers who made him a knight.");
  event("fire", "At the fire", "launcelot", "XX.8", "15439–15453, 15470–15484",
    "Gareth and Gaheris attend unarmed at Arthur’s command. Rescuing the queen outside Carlisle, Launcelot kills both brothers without seeing them.");
  event("vengeance", "A second vow", "gawaine", "XX.10", "15573–15589",
    "Arthur repeats the report of the deaths. Gawaine vows to pursue Launcelot until one of them kills the other.", "milestone", ["gawaine", "arthur"]);
  event("regent", "Mordred rules", "arthur", "XX.19", "16187–16196",
    "Before sailing from Cardiff to pursue Launcelot, Arthur puts his son Mordred in charge of the realm and Guenever.", "milestone", ["arthur", "gawaine"]);
  event("walls", "At Benwick", "gawaine", "XX.21–22", "16386–16398, 16468–16480",
    "Launcelot refuses to kill Gawaine when he falls. In a second combat he strikes Gawaine on the old wound.", "battle", ["gawaine", "launcelot"]);
  event("recall", "News from home", "arthur", "XX.22, XXI.1", "16482–16485, 16501–16517",
    "News from England breaks off the siege. The tale then explains what happened at home. Mordred had letters made announcing Arthur’s death, took the crown and tried to marry Guenever.");
  event("dover", "The last letter", "gawaine", "XXI.2", "16595–16613, 16625–16656",
    "Arthur takes Gawaine in his arms. Fighting at Dover has reopened the old wound. Gawaine writes asking Launcelot to rescue Arthur.", "death", ["arthur", "gawaine"]);
  event("adder", "A drawn sword", "arthur", "XXI.4", "16734–16753, 16788–16801",
    "A man draws against an adder during negotiations. Each army takes the sword for a signal. Arthur kills Mordred, who strikes his father in the head.", "battle");
  event("barge", "Out of sight", "arthur", "XXI.5–7", "16877–16895, 16904–16920, 16949–16954",
    "Arthur says he will seek healing at Avilion. Bedivere later identifies a grave as Arthur’s, though the hermit cannot confirm it. The narrator also records a hope of return.", "divergence");
  event("habit", "The habit", "launcelot", "XXI.10", "17113–17126, 17129–17140",
    "Launcelot takes the habit at the hermitage. Bors finds the same chapel by its bell and asks to dress as his cousin does.", "convergence", ["bors", "launcelot"]);
  event("bier", "Half an hour late", "launcelot", "XXI.11", "17166–17176, 17185–17191",
    "The heading counts seven companions and the narrative eight. They reach Almesbury half an hour after Guenever dies and walk back to Glastonbury with her body.");
  event("bed", "At the bed", "bors", "XXI.12", "17248–17270",
    "The bishop dreams of angels. Bors and the others find Launcelot dead. His body travels to Joyous Gard on the same bier as Guenever’s.", "death", ["bors", "launcelot"]);
  event("last", "Two endings", "bors", "XXI.13", "17311–17330",
    "After Constantine’s election Bors declines to stay. Some English accounts keep the knights in England. The narrator prefers a French account in which four travel to the Holy Land.");

  const regions = company.map(([id, label, tint, sublabel]) => ({ id, label, tint, sublabel, kind: "personal" }));
  const ribbons = [], routes = [];
  for (const [id, label, color, , note] of company) {
    const scenes = events.filter(e => e.actors.includes(id));
    ribbons.push({ id, label, color, region: id, tStart: scenes[0].t, tEnd: scenes.at(-1).t, note });
    routes.push({ name: label, tint: color, time: scenes[0].date + " – " + scenes.at(-1).date,
      stops: scenes.map(e => e.name), major: true, refs: refsOf(scenes), note });
  }
  // Retain the original five route positions even though the new bands are
  // drawn above them. Addresses for the knights still pick the same journeys.
  routes.push(...routes.splice(0, company.length - five.length));
  const sessions = events.map(({ id, name, t, actors, track }) => ({
    id: "meeting-" + id, name, t0: t - 0.18, t1: t + 0.18, eventId: id, region: track, members: actors, books: [title],
  }));
  const link = (from, to, label, kind, chapter, lines, note) =>
    ({ from, to, label, kind, books: [title], ...cite(chapter, lines, note) });
  const links = [
    link("marhaus", "marhaus-seat", "An empty place", "causal", "X.6", "1254–1261",
      "The narrator recalls who killed the knight whose name Tristram replaces."),
    link("unborn", "siege", "The promised knight", "foreshadow", "XI.1, XIII.4", "6610–6619, 8302–8311",
      "Galahad occupies the very place the hermit singled out before his conception."),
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
    link("fire", "vengeance", "The brothers’ deaths", "causal", "XX.8, 10", "15470–15476, 15573–15589",
      "The deaths at the fire lead Gawaine to demand war."),
    link("walls", "dover", "The wound", "causal", "XX.22, XXI.2", "16468–16480, 16619–16629",
      "Gawaine’s letter traces his mortal injury at Dover back to Launcelot’s stroke at Benwick."),
  ];
  const tick = id => {
    const { t, date } = events.find(e => e.id === id);
    return { t, label: date, major: true };
  };
  return {
    ...work, sources, id: companion + "-timeline", name: "Before and after Vagon",
    note: "The lines trace selected appearances in the telling. Five of these knights leave Vagon on the quest in XIII.8. A meeting collects their lines. Where lines merely cross, the knights remain apart. The two Carbonek passages fall on either side of Launcelot’s report.",
    geography: {
      chart: "timeline", archetype: "braid", cartouche: [290, 36], calendar: "Reading order in Books I–XXI",
      chronology: {
        basis: "Book X resumes Tristram’s challenge across the volume break. After Launcelot tells Arthur what he knows in XVII.17 the tale turns back to Galahad. Follow Bors from the second Carbonek visit in XVII.19 to the clerks in XVII.23.",
        uncertainty: "Gawaine’s vow gives no common clock. He is already back when Launcelot returns. Even the half year that father and son spend aboard in XVII.13 becomes more than half a year in Bors’s closing words.",
        travel: "At Vagon follow the five questers. At Camelot the books come before the greeting. After the quest Gawaine’s second vow brings war.",
        refs: refsOf(events),
      },
      scale: { unit: "passage", xLeft: 160, xRight: 1368, segments: [{ id: "quest", t0: 0, t1: events.length + 1, mode: "linear" }] },
      axis: { label: "Book and chapter", ticks: ["foster", "wedding", "gareth", "challenge", "siege", "aunt", "join",
        "forest", "home", "sarras", "archive", "fire", "dover", "last"].map(tick) },
      regions, events, sessions, ribbons, links,
      dynamic: { actors: ribbons.map(({ id, label, color }) => ({ id, label, color, kind: "character" })) },
    },
    books: book("Stories in the order they are told. Distances along a line count selected passages, even where one account goes back in time.", routes),
  };
}

// Two separate pedigrees. The positions leave a gap for the two lines from
// Arthur’s foster household and a channel between cousin and brother below.
function kin() {
  const { sources, cite } = edition();
  const nodes = [], edges = [], unions = [];
  const rows = [137, 260, 380, 554, 682, 818];
  const positions = {
    leodegrance: 111, kay: 270, ector: 422, uther: 585, igraine: 763, cador: 1030, constantine: 1260,
    guenever: 111, arthur: 276, margawse: 442, lot: 607, garlot: 772, nentres: 937, morgan: 1102, uriens: 1267,
    mordred: 300, gawaine: 490, agravaine: 655, gaheris: 820, gareth: 985, uwaine: 1185,
    pelles: 112, ban: 275, elder: 455, pellinore: 964,
    elaine: 112, launcelot: 275, lionel: 463, percivale: 600, sister: 769,
    lamorak: 921, tor: 1038, aglovale: 1157, durnore: 1283,
    galahad: 186, bors: 395,
  };
  const widths = { sister: 150, lamorak: 115, tor: 100, aglovale: 115, durnore: 115,
    lionel: 118, percivale: 127, galahad: 155, bors: 143 };
  const person = (id, row, name, epithet, house, chapter, lines, note, solid = false) =>
    nodes.push({ id, name, epithet, house, w: widths[id] || 137, h: 60, size: 17, solid, major: solid,
      ...cite(chapter, lines, note), at: [positions[id], rows[row]], generation: row % 3 });
  const tie = (from, to, kind, label, chapter, lines, note, more) => edges.push({
    from, to, kind, ...(label && { label, pinLabel: true }), note: cite(chapter, lines).locator + " · " + note, ...more,
  });
  const pair = (a, b, children, chapter, lines, note, kind = "marriage") => unions.push({
    partners: [a, b], kind, ...(a === "uther" && { busY: 194 }), ...(children.length && { children }), note: cite(chapter, lines).locator + " · " + note,
  });

  person("leodegrance", 0, "Leodegrance", "Cameliard", "court", "III.1", "3520–3533",
    "Guenever’s father sends the Round Table, a gift from Uther, with his daughter and a hundred knights.");
  person("kay", 0, "Kay", "Seneschal", "foster", "I.5–6", "1321–1329, 1364–1368",
    "He claims kingship when Arthur hands him the sword. He admits its origin under oath, and Ector later asks Arthur for a different office for his son.");
  person("ector", 0, "Sir Ector", "Foster father", "foster", "I.3, 6", "1210–1228, 1352–1368",
    "Merlin brings the newborn Arthur to Ector. Ector’s wife nurses the boy while their own son Kay is sent to another woman. The later knight Ector de Maris is a different man.");
  person("uther", 0, "Uther", "Pendragon", "court", "I.3–4", "1193–1208, 1251–1258",
    "Uther tells Igraine that he came to her at Tintagil disguised as her husband. Before dying he bids Arthur claim the crown.");
  person("igraine", 0, "Igraine", "At Tintagil", "court", "I.21", "2283–2298",
    "She tells the court she never learned her child’s name. Merlin brings Arthur to her and Ector confirms how he raised the boy.");
  person("cador", 0, "Cador", "Cornwall", "cornwall", "XXI.13", "17308–17315",
    "The account of the election names Cador as the new king’s father. The earlier roll gives both Cador and Carados (XIX.11).");
  person("constantine", 0, "Constantine", "Chosen king", "cornwall", "XIX.11, XXI.13", "14747–14749, 14791–14793, 17311–17321",
    "After Launcelot’s burial Constantine is chosen king. He restores the bishop to Canterbury but cannot persuade Bors and the other knights to remain.");
  person("guenever", 1, "Guenever", "The Table comes", "court", "III.1–2", "3504–3516, 3520–3533, 3540–3547",
    "Arthur chooses Leodegrance’s daughter despite Merlin’s warning about Launcelot. The Table she brings is one of her bridegroom’s greatest pleasures.");
  person("arthur", 1, "Arthur", "Igraine’s son", "court", "I.7, 19", "1397–1408, 2163–2174",
    "The commons acclaim him at Pentecost. Even as king he has yet to learn that the queen visiting him at Carlion is his maternal sister.");
  person("margawse", 1, "Margawse", "Orkney", "orkney", "I.19, II.11", "2163–2174, 3061–3064",
    "The queen comes to Arthur with four sons. She bears him another, Mordred. At Lot’s burial the narrator names her with the same four boys.");
  person("lot", 1, "Lot", "Orkney", "orkney", "II.10", "3037–3052",
    "Pellinore fells his horse and strikes him through the helm. The narrator looks ahead to Gawaine’s revenge. Lamorak later gives a different account.");
  person("garlot", 1, "Elaine of Garlot", "Nentres’s wife", "court", "I.2", "1181–1187",
    "Her wedding follows Margawse’s in the list of sisters. The Elaine who later names King Pelles as her father belongs to another family.");
  person("nentres", 1, "Nentres", "Garlot", "court", "I.2", "1181–1184",
    "Uther requests both marriages, that of Lot and Margawse and that of this king and Elaine.");
  person("morgan", 1, "Morgan le Fay", "Gore", "gore", "I.2, 20", "1183–1187, 2255–2259",
    "The third sister learns necromancy at a nunnery before marrying Uriens. Igraine later brings her daughter Morgan to Arthur’s court.");
  person("uriens", 1, "Uriens", "Gore", "gore", "IV.13, 16", "4806–4832, 4959–4967",
    "His son saves him from Morgan’s sword. When Arthur suspects the household of conspiracy, he clears Uriens but banishes Uwaine.");
  person("mordred", 2, "Mordred", "Son and nephew", "orkney", "XX.19, XXI.1", "16187–16196, 16501–16517",
    "Arthur leaves him in charge because he is his son. Mordred’s proposal to Guenever makes both relationships explicit. She is his uncle’s wife and his father’s.");
  person("gawaine", 2, "Gawaine", "Lot’s son", "orkney", "XXI.2", "16614–16639",
    "In his final letter he names Lot as father, Arthur as uncle and Mordred as half-brother. He asks Launcelot to rescue Arthur.");
  person("agravaine", 2, "Agravaine", "The accusation", "orkney", "XX.1", "14974–14992",
    "He names Launcelot and the queen in public. Only Mordred joins him when the brothers decide whether to report them to the king.");
  person("gaheris", 2, "Gaheris", "His mother’s death", "orkney", "X.24", "2302–2316, 2324–2344",
    "Gaheris kills his mother and spares the unarmed Lamorak. Arthur expels him from court. Gawaine is angry that his brother let Lamorak go.");
  person("gareth", 2, "Gareth", "Beaumains", "orkney", "VII.13", "8260–8264, 8275–8284",
    "He credits Launcelot with his knighting and discloses his own name in confidence. The youngest of Lot’s four sons says Arthur and Gawaine still do not know who he is.");
  person("uwaine", 2, "Uwaine", "Gawaine’s cousin", "gore", "IV.13, 16", "4820–4832, 4960–4973",
    "He catches his mother’s hand as she prepares to strike his father. When Arthur sends him away, Gawaine chooses to ride with his cousin.");
  pair("uther", "igraine", ["arthur"], "I.2–3", "1173–1179, 1193–1208", "Uther reveals his disguise after the wedding. Arthur was conceived earlier.");
  pair("guenever", "arthur", [], "III.1, 5", "3490–3492, 3656–3664", "Guenever and Arthur’s wedding feast opens the adventure of the white hart.");
  pair("arthur", "margawse", ["mordred"], "I.19", "2163–2174", "They share a mother. Arthur does not know that when he fathers Mordred.", "incest");
  pair("margawse", "lot", ["gawaine", "agravaine", "gaheris", "gareth"], "I.2, II.11, VII.13", "1181–1182, 3061–3064, 8279–8284",
    "The four sons come to Lot’s burial with their mother. Gareth names his father and all three brothers.");
  pair("garlot", "nentres", [], "I.2", "1181–1184", "Nentres marries Elaine at Uther’s request.");
  pair("morgan", "uriens", ["uwaine"], "I.2, IV.13", "1183–1187, 4806–4832", "Morgan marries the king of Gore. Their son intervenes when she tries to kill him.");
  tie("leodegrance", "guenever", "parent", "Father", "III.1", "3520–3533", "The wedding gift comes from her father.");
  tie("ector", "kay", "parent", "", "I.5", "1305–1309", "Kay is Ector’s son.");
  tie("ector", "arthur", "foster", "Fosters", "I.6", "1352–1368", "Ector tells Arthur who brought him into his household.", { pinLabel: false, via: [[365, 179], [244, 179]] });
  tie("igraine", "margawse", "parent", "", "I.19", "2169–2174", "The narrator names their shared mother.", { via: [[742, 206], [474, 206]] });
  tie("igraine", "garlot", "parent", "", "I.2", "1181–1187", "Elaine’s place here follows the sequence of the three sisters. Her mother is not named in the wedding list.", { certainty: "inferred" });
  tie("igraine", "morgan", "parent", "", "I.20", "2255–2259", "The text calls Morgan her daughter.");
  tie("cador", "constantine", "parent", "Father", "XXI.13", "17311–17313", "This is the parentage given at the election.");

  person("ban", 3, "King Ban", "Launcelot’s father", "ganis", "XX.19", "16224–16231",
    "When asked to ride out against Arthur, Launcelot remembers the wars that King Claudas made on his father Ban and his uncle Bors.");
  person("elder", 3, "King Bors", "Of Ganis", "ganis", "XVI.14", "10810–10817",
    "Lionel invokes the honour of their father’s house when challenging the younger Bors, his brother.");
  person("lionel", 4, "Lionel", "Bors’s brother", "ganis", "XVI.14", "10792–10820",
    "He reproaches Bors for abandoning him. Bors faces the prospect of killing his own brother or dying at his hands.");
  person("lamorak", 4, "Lamorak", "Loves Margawse", "pellinore", "X.24", "2302–2316, 2323–2334",
    "Lamorak disputes Gaheris’s account of the feud. He says Balin killed Lot, contradicting the account in II.10.");
  person("tor", 4, "Tor", "First knighted", "pellinore", "III.4", "3628–3636",
    "Arthur tells Pellinore that he has knighted his son at the request of a cowherd. Tor precedes even Gawaine at the feast.");
  person("aglovale", 4, "Aglovale", "At Carlisle", "pellinore", "XIX.11, XX.8", "14784–14790, 15462–15469",
    "Named among Pellinore’s sons at Urre’s healing, he and Tor appear together again on the list of those killed during Guenever’s rescue.");
  person("durnore", 4, "Durnore", "At Urre’s side", "pellinore", "XIX.11", "14784–14790",
    "He approaches the wounded Urre with Aglovale and Tor. The roll pauses here to name all five sons, including the absent Lamorak and Percivale.");
  person("pelles", 3, "King Pelles", "At Carbonek", "pelles", "XIII.4, XVII.19", "8302–8311, 12038–12043",
    "On taking his seat beside Launcelot, Galahad sends word to his grandfather. Pelles knows the three when they enter Carbonek. His son Eliazar brings the broken sword.");
  person("pellinore", 3, "King Pellinore", "Named aboard ship", "pellinore", "XVII.2, XIX.11", "11087–11095, 14784–14790",
    "The damsel names her father when she declares herself to Percivale. The later roll of knights includes Percivale among Pellinore’s sons.");
  person("elaine", 4, "Elaine", "At Corbin", "pelles", "XI.3, XII.3", "6750–6755, 7572–7576",
    "She tells Launcelot her father’s name. The account of Launcelot’s wandering later identifies her as Galahad’s mother.");
  person("launcelot", 4, "Launcelot", "The father at court", "ganis", "XVII.13, 23", "11709–11721, 12312–12325",
    "He receives his son’s stories in person on the ship. His last greeting comes through Bors, whom he embraces as his cousin.", true);
  person("percivale", 4, "Percivale", "Writes the letter", "pellinore", "XVII.11, 23", "11614–11632, 12314–12316",
    "He grants his sister’s request and writes of her deeds. Bors brings Launcelot greetings from Percivale as well as from Galahad.", true);
  person("sister", 4, "Percivale’s sister", "Carries the letter", "pellinore", "XVII.2, 11", "11087–11095, 11614–11632",
    "She names her father and her brother. She asks Percivale to commit her body to the sea, and he puts a letter in her right hand.");
  person("galahad", 5, "Galahad", "A dying request", "pelles", "XII.3, XVII.22", "7572–7576, 12270–12277",
    "The son of Elaine and Launcelot asks Bors to greet his father and remind him how unstable the world is.");
  person("bors", 5, "Bors", "Two greetings", "messenger", "XVII.23", "12313–12325",
    "Bors names both men in his greeting to Launcelot. He has buried them in Sarras with his own hands.", true);
  tie("ban", "elder", "kin", "Brothers", "I.16", "1917–1922", "Lot recognizes the brothers in battle.", { pinLabel: false });
  tie("ban", "launcelot", "parent", "Father", "XII.8", "7799–7807", "Launcelot tells Percivale his father’s name.");
  tie("elder", "lionel", "parent", "", "XVI.14", "10810–10817", "Lionel invokes their shared father.");
  tie("elder", "bors", "parent", "", "XVI.14", "10810–10817", "The sons are quarrelling when their father is named.", { via: [[374, 622], [374, 736]] });
  for (const son of ["tor", "aglovale", "durnore", "lamorak"]) {
    tie("pellinore", son, "parent", "", "XIX.11", "14784–14790", "The account of Urre’s healing lists all five sons of Pellinore.");
  }
  tie("pelles", "elaine", "parent", "Father", "XI.3", "6750–6751", "Elaine names Pelles as her father.");
  tie("elaine", "galahad", "parent", "Mother", "XII.3", "7572–7576", "The narrator identifies Elaine at Corbin.");
  tie("launcelot", "galahad", "parent", "Father", "XII.3, XVII.13", "7572–7576, 11709–11715",
    "Galahad recognizes his father and asks for a blessing.");
  tie("pellinore", "percivale", "parent", "Father", "XIX.11", "14784–14790", "The list includes Percivale.", { via: [[795, 581], [600, 612]] });
  tie("pellinore", "sister", "parent", "Father", "XVII.2", "11087–11095", "The damsel gives her lineage.");
  tie("percivale", "sister", "kin", "Brother", "XVII.11", "11614–11620", "She addresses her brother as she lies dying.", { pinLabel: false });
  tie("launcelot", "bors", "kin", "Cousin", "XVII.23", "12322–12325", "Launcelot greets Bors as cousin.");
  tie("galahad", "bors", "bond", "Sends word", "XVII.22", "12270–12277", "Galahad asks Bors to salute Launcelot.", { dotted: true });
  tie("percivale", "bors", "bond", "Sends word", "XVII.23", "12314–12316",
    "Bors reports Percivale’s greeting. The request itself is never staged here.", { dotted: true });
  // Several collateral branches appear only in the pedigree. Keep the
  // itinerary bibliography local to its own episodes.
  const { cite: atVisit, book } = edition();
  const address = Object.fromEntries(nodes.map(n => [n.id, n.name]));
  const visit = (id, who, label, chapter, lines, note) => ({ id, place: address[who], label, ...atVisit(chapter, lines, note) });
  function thread(name, tint, note, ...visits) {
    return { name, tint, note, major: true, refs: refsOf(visits), visits, stops: visits.map(v => v.place) };
  }
  const routes = [
    thread("Who may claim the crown?", "#754889",
      "Uther leaves a son with a claim. A sword reaches the wrong hands first, and an oath in the foster household settles whose feat it was.",
      visit("sword/blessing", "uther", "The dying king", "I.4", "1251–1258", "Merlin asks the king to speak before the barons. Uther bids his son claim the crown."),
      visit("sword/errand", "arthur", "A sword for Kay", "I.5", "1315–1322", "Arthur pulls the sword out of the stone to equip his foster brother for the jousts."),
      visit("sword/claim", "kay", "A rival claim", "I.5", "1322–1328", "Kay shows his father the sword and claims to be king until Ector makes him swear how he got it."),
      visit("sword/oath", "ector", "A foster father’s price", "I.6", "1352–1368", "Ector explains Merlin’s charge and asks Arthur to make Kay seneschal."),
      visit("sword/crown", "arthur", "Pentecost", "I.7", "1397–1409", "The commons demand an end to delays. Arthur offers up the sword and takes the coronation oath."),
      visit("sword/witness", "igraine", "A name at last", "I.21", "2283–2298", "Only after the coronation does Igraine learn the name of the child she surrendered.")),
    thread("The feud over Lot", "#9e3823",
      "The narrator, Gaheris and Lamorak disagree about the slayings. Gareth will have no part in his brothers’ revenge.",
      visit("feud/lot", "lot", "A king falls", "II.10", "3041–3051", "The narrator describes Pellinore striking Lot’s head, then looks ahead to Gawaine’s revenge."),
      visit("feud/seat", "pellinore", "Honoured at the Table", "III.4", "3635–3646", "Merlin seats Pellinore beside the vacancies in full view of Lot’s son."),
      visit("feud/delay", "gawaine", "Revenge postponed", "III.4", "3644–3652", "Gawaine wants to kill him. His brother Gaheris asks him to wait until they are away from court."),
      visit("feud/mother", "margawse", "An ambush", "X.24", "2302–2316", "The brothers summon their mother to lure Lamorak to her. Gaheris kills her."),
      visit("feud/confession", "gaheris", "Who killed Pellinore?", "X.24", "2324–2329", "Gaheris claims that both he and Gawaine killed the king. The earlier narrative assigned the blow to Gawaine."),
      visit("feud/denial", "lamorak", "Another killer named", "X.24", "2329–2334", "Lamorak says Balin killed Lot. His father’s death remains unavenged."),
      visit("feud/refusal", "gareth", "A brother stands apart", "X.58", "4471–4482", "Gareth tells Tristram he left his brothers’ company and wishes he had been there when Lamorak was slain.")),
    thread("The empty seat", "#106266",
      "The Table passes through two generations. A father can give his son knighthood, but only the name on the seat can admit him.",
      visit("seat/gift", "uther", "An earlier gift", "III.1", "3520–3529", "Leodegrance remembers receiving the Round Table from Arthur’s father."),
      visit("seat/return", "leodegrance", "A hundred knights", "III.1", "3526–3533", "The king sends the Table to Arthur in place of land."),
      visit("seat/bride", "guenever", "The wedding company", "III.2", "3540–3558", "When Guenever arrives, Arthur asks for fifty more knights. Merlin finds twenty-eight. The passage then singles out two vacant seats."),
      visit("seat/prophecy", "arthur", "A knight still unborn", "XI.1", "6606–6619", "An unnamed hermit tells Arthur that the knight destined for the Siege Perilous has yet to be conceived."),
      visit("seat/child", "elaine", "A mother’s prediction", "XI.3", "6739–6756", "As Launcelot discovers the enchantment, Elaine tells him that she carries his child."),
      visit("seat/order", "launcelot", "An abbey at prime", "XIII.1", "8174–8188", "Twelve nuns ask Launcelot to knight the boy they raised. He first asks Galahad if that is what he wants."),
      visit("seat/name", "galahad", "Beside his father", "XIII.4", "8302–8311", "Galahad occupies the seat bearing his name and sends a message to his grandfather Pelles.")),
    thread("The brothers divide", "#8c4a2a",
      "Three brothers oppose the accusation. When two die in the rescue, the third changes sides.",
      visit("rescue/accuser", "agravaine", "An open charge", "XX.1", "14974–14986", "Agravaine insists that silence about the queen and Launcelot shames them all."),
      visit("rescue/ally", "mordred", "One ally", "XX.1", "14982–14992", "Mordred alone offers to join Agravaine."),
      visit("rescue/loyalty", "gareth", "An old obligation", "XX.1", "15004–15013", "Gareth refuses to speak against the man who knighted him. He leaves with Gaheris and Gawaine."),
      visit("rescue/unarmed", "gaheris", "The command", "XX.8", "15439–15448", "He and Gareth reluctantly agree to attend Guenever’s punishment without armour."),
      visit("rescue/press", "launcelot", "In the crowd", "XX.8", "15470–15484", "Launcelot kills Gaheris and Gareth without seeing them, then takes Guenever away."),
      visit("rescue/oath", "gawaine", "A vow of war", "XX.10", "15573–15589", "The king repeats what he heard. Gawaine demands war even after hearing that Launcelot failed to recognize his brothers.")),
    thread("The ruler left behind", "#605087",
      "The king delegates rule to his son. Mordred engineers his own election, and the closing choice of Constantine comes much later.",
      visit("rule/departure", "arthur", "At Cardiff", "XX.19", "16187–16196", "Arthur entrusts both England and Guenever to Mordred while he pursues Launcelot overseas."),
      visit("rule/letters", "mordred", "Reports of a death", "XXI.1", "16501–16509", "Mordred has letters made announcing Arthur’s death. Parliament chooses him and he is crowned at Canterbury."),
      visit("rule/tower", "guenever", "An apparent assent", "XXI.1", "16507–16517", "She obtains leave to buy wedding goods. In London she fortifies the Tower against Mordred."),
      visit("rule/appeal", "gawaine", "A half-brother’s letter", "XXI.2", "16625–16639", "Gawaine asks Launcelot to come back to save Arthur from Mordred."),
      visit("rule/father", "arthur", "The spear and sword", "XXI.4", "16788–16801", "Arthur kills his son and falls unconscious from Mordred’s sword stroke."),
      visit("rule/election", "constantine", "A later choice", "XXI.13", "17308–17321", "The election follows Launcelot’s burial. Bors and his fellow knights decline the new king’s invitation to stay.")),
    thread("What the cousins carry", "#355b9c",
      "One generation leaves its account in the hands of another. Follow the letter and the last greetings to Launcelot.",
      visit("word/sister", "sister", "A burial requested", "XVII.11", "11614–11621", "The dying woman asks her brother to lay her body at Sarras."),
      visit("word/letter", "percivale", "Her deeds in writing", "XVII.11", "11628–11632", "He puts his account in his sister’s right hand."),
      visit("word/reader", "launcelot", "The first report", "XVII.17", "11951–11959", "The letter and his son’s account let him answer Arthur’s questions before the companions return."),
      visit("word/farewell", "galahad", "A promise recalled", "XVII.22", "12270–12277", "At Sarras Galahad entrusts Bors with a last message for his father."),
      visit("word/cousin", "bors", "Two greetings", "XVII.23", "12314–12318", "Bors speaks also for Percivale. He reminds Launcelot of his promise to Galahad."),
      visit("word/reply", "launcelot", "An embrace", "XVII.23", "12319–12325", "Launcelot acknowledges the promise, embraces his cousin and offers his help.")),
  ];
  const at = Object.fromEntries(nodes.map(n => [n.id, n.at]));
  const [x, row] = at.bors, y = row + 22, ship = 1094;
  const text = (x, y, text, size = 22, italic = false) => ({ at: [x, y], text, size, italic });
  const pathOf = (pts, paint = {}) => ({
    path: "M" + pts.map(p => p.map(Math.round).join(" ")).join(" L"), stroke: "trim", weight: 1.8, ...paint,
  });
  const vignette = (name, chapter, lines, note, ...marks) => ({ name, ...cite(chapter, lines, note), marks });
  const hull = boat(ship, y - 16, { crew: 0, scale: 5, w: 49 }).structures[0].points;
  const curl = (side, x, y) => pathOf(smooth([[0, 0], [47, 5], [101, 0], [116, -18], [96, -34],
    [79, -22], [86, -12], [96, -17]], 7).map(([dx, dy]) => [x + side * dx, y + dy]));
  const vignettes = [
    vignette("The succession", "XXI.13", "17311–17321",
      "The closing election comes after Launcelot’s death. Cador’s son Constantine rules England.",
      text(1147, 87, "After Arthur", 21, true)),
    vignette("The absent knights", "XVII.22–23", "12270–12277, 12314–12318",
      "The dying Galahad speaks for himself. Percivale’s greeting reaches us in Bors’s report.",
      text(661, 460, "Two greetings from Sarras", 32),
      text(661, 493, "Galahad speaks. Bors remembers both men.", 21, true),
      curl(-1, 462, 452), curl(1, 860, 452)),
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
      text(x + 68, row + 87, "Bors brings both greetings to Launcelot.", 25, true)),
  ];
  return {
    ...work, sources, id: companion + "-kin", name: "A greeting for his father",
    note: "Above, distinguish Arthur’s foster family from his blood relations and follow Margawse’s sons by two fathers. Below, read down from Pelles to Galahad. Percivale’s letter travels in his dead sister’s hand. Solid cards mark the two speakers before the clerks and the writer of the letter. Follow each line marked “Sends word” to Bors.",
    geography: {
      chart: "genealogy", cartouche: [700, 52], nodes, edges, unions, vignettes,
      houses: [
        { id: "court", name: "Arthur’s court", color: "#724082" },
        { id: "foster", name: "Ector’s household", color: "#216b66" },
        { id: "orkney", name: "Orkney", color: "#933421" },
        { id: "gore", name: "Gore", color: "#63521b" },
        { id: "cornwall", name: "Cornwall", color: "#385880" },
        { id: "ganis", name: "Ban and Bors", color: "#864426" },
        { id: "pelles", name: "Pelles and Galahad", color: "#106266" },
        { id: "pellinore", name: "Pellinore’s children", color: "#494b88" },
        { id: "messenger", name: "The messenger", color: "#99382a" },
      ],
      bands: [{ id: "greetings", label: "The messages", left: 36, right: 1364, top: 767, bottom: 919 }],
    },
    books: book("The cards follow two family groups. Their heights allow room for the messages and do not date births. Elaine of Garlot’s descent from Igraine is inferred from the sisters in I.2. The lines to Galahad name his parents without implying marriage. The threads follow claims, feuds and testimony in narrative order.", routes),
  };
}

// A story coast. The upper road takes Launcelot home. The lower
// crossing belongs to Bors. Neither passes through the book cupboard.
function shores() {
  const { sources, cite, book } = edition();
  const anchors = {
    salisbury: [115, 131], camelot: [177, 414], vagon: [464, 188], white: [554, 373],
    shield: [368, 460], water: [309, 628], cross: [750, 570], carbonek: [814, 333],
    strand: [1194, 360], sarras: [1197, 714], logris: [213, 824],
    nuns: [273, 144], stone: [62, 448], meadow: [170, 490], valley: [384, 321],
    fork: [462, 270], melias: [549, 199], chapel: [984, 96], maidens: [1118, 153],
    penance: [1318, 194], recluse: [1263, 275], monastery: [1096, 245],
    bier: [975, 310], crag: [995, 500], samite: [873, 712],
    valleycastle: [112, 550], lionel: [78, 647], seaabbey: [193, 688], west: [285, 737],
  };
  const { salisbury, camelot, vagon, white, shield, water, cross, carbonek, strand, sarras, logris } = anchors;
  const coast = [
    [[-14, -14], [1414, -14], [1414, 309], [1349, 335], [1292, 306], [1281, 356], strand,
      [1156, 354], [1143, 330], [1067, 346], [1024, 375], [984, 370], [1012, 422], [1023, 469], anchors.crag, [980, 549], [995, 571],
      [894, 568], [852, 588], [807, 566], cross, [761, 518], [829, 489], [909, 493], [929, 426],
      [900, 374], [820, 363], carbonek, [763, 355], [742, 397], [671, 403], [652, 445],
      [571, 473], [507, 454], [489, 491], [427, 526], [434, 560], [350, 586], water,
      [255, 702], anchors.west, logris, [128, 821], [89, 907], [122, 974], [-14, 974]],
    [[1414, 563], [1356, 551], [1313, 594], [1252, 606], [1263, 660], sarras, [1094, 730],
      [1056, 759], [1095, 772], [1024, 795], [983, 908], [929, 974], [1414, 974]],
  ];
  // XIII.2 (8226–8236) puts the floating stone in the river below Camelot.
  // Galahad draws the sword in XIII.5 (8345–8356).
  // XV.6 (10070–10081) leaves Launcelot across an unnamed river by a mountain.
  // XVII.13 (11680–11689) resumes at Mortoise. Joining the scenes is a reading.
  const { stone } = anchors;
  const rivers = [
    // The Severn runs past the castle in the valley (XIII.15, 8894–8899).
    [[1078, -14], [1061, 38], [1078, 83], [1062, 137], [1091, 175], [1153, 195], [1176, 243], [1139, 285], [1143, 330]],
    [[-14, 208], [43, 252], [36, 274], [71, 316], [42, 354], [48, 391], stone,
      [88, 464], [79, 492], [46, 503], [35, 543], [-14, 561]],
    [[171, 544], [189, 568], [213, 562], [237, 580], [224, 608], [255, 628], [276, 618], water],
  ];
  // Mountain chapel (XIII.14) and the wild mountain by the sea (XIV.6).
  const ridges = [
    [[207, 525], [236, 510], [260, 535], [301, 550]],
    [[928, 82], [946, 58], [983, 53], [1018, 93]],
    [[956, 441], [966, 469], [992, 477]],
  ];
  const forests = [
    [[204, 143], [226, 75], [278, 61], [314, 83], [371, 146], [342, 189], [206, 172]],
    [[1176, 250], [1227, 229], [1272, 244], [1324, 226], [1383, 260], [1347, 299], [1297, 279], [1210, 294]],
    [[40, 619], [65, 574], [103, 584], [130, 621], [111, 653], [52, 639]],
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
    leg("Camelot", "The nunnery", "land", [[227, 278], [226, 213], [263, 174]]),
    leg("The nunnery", "Camelot", "land", [[263, 174], [226, 213], [227, 278]]),
    leg("Camelot", "The floating stone", "land", [[133, 417], [86, 423]]),
    leg("The floating stone", "Camelot", "land", [[86, 423], [133, 417]]),
    leg("The floating stone", "The meadow", "land", [[97, 471], [131, 476]]),
    leg("The meadow", "Camelot", "land", [[209, 457], [201, 422]]),
    leg("Vagon", "Abbey of the shield", "land", [[382, 221], [316, 278], [286, 358], [316, 426]]),
    leg("Abbey of the shield", "The White Knight", "land", [[345, 397], [362, 358]]),
    leg("The White Knight", "Abbey of the shield", "land", [[362, 358], [345, 397]]),
    leg("Abbey of the shield", "The two ways", "land", [[407, 403], [466, 366]]),
    leg("The two ways", "Melias’s abbey", "land", [[475, 238], [505, 209]]),
    leg("Melias’s abbey", "Mountain chapel", "land", [[633, 224], [716, 199], [856, 196], [920, 151]]),
    leg("Mountain chapel", "Castle of Maidens", "land", [[1010, 138], [1064, 146]]),
    leg("Castle of Maidens", "The recluse", "land", [[1161, 198], [1222, 223]]),
    leg("Abbey of the shield", "Melias’s abbey", "land", [[468, 424], [593, 392], [623, 298]]),
    leg("Melias’s abbey", "Castle of Maidens", "land", [[633, 224], [716, 199], [856, 196], [1000, 176]]),
    leg("Castle of Maidens", "Gawaine’s hermit", "land", [[1194, 165], [1241, 184]]),
    leg("The recluse", "Evelake’s monastery", "land", [[1188, 254], [1144, 266]]),
    leg("Evelake’s monastery", "The bier", "land", [[1052, 269], [1002, 267]]),
    leg("The bier", "Percivale’s rock", "land", [[975, 384], [989, 434]]),
    leg("Percivale’s rock", "The white ship", "sea", [[1016, 518], [1022, 587], [979, 652]]),
    leg("Valley castle", "Lionel’s chapel", "land", [[109, 603], [75, 621]]),
    leg("Lionel’s chapel", "Sea abbey", "land", [[128, 648], [166, 665]]),
    leg("Sea abbey", "Bors’s strand", "land", [[215, 698], [240, 718]]),
    leg("Bors’s strand", "The white ship", "sea", [[396, 791], [587, 796], [786, 733]]),
  ];
  const label = (at, dy, major = true, dx = 0) => ({ at, kind: "illustrated", offset: [dx, dy], major });
  const settlements = {
    Salisbury: label(salisbury, 34), Camelot: label(camelot, 37), Vagon: label(vagon, 37),
    Carbonek: label(carbonek, 37), "White abbey": label(white, 33, false),
    "Abbey of the shield": label(shield, 33, false), Mortoise: label(water, 44, false),
    "The forest cross": label(cross, 45, false), "The strand": label(strand, 40, false),
    Sarras: label(sarras, 40), Logris: label(logris, 39),
  };
  const details = [
    ["The nunnery", "nuns"], ["The floating stone", "stone", 40], ["The meadow", "meadow", 20],
    ["The White Knight", "valley"], ["The two ways", "fork"], ["Melias’s abbey", "melias"],
    ["Mountain chapel", "chapel"], ["Castle of Maidens", "maidens"], ["Gawaine’s hermit", "penance", 26],
    ["The recluse", "recluse"], ["Evelake’s monastery", "monastery"], ["The bier", "bier"],
    ["Percivale’s rock", "crag", 42], ["The white ship", "samite", 37], ["Valley castle", "valleycastle", 4, 23],
    ["Lionel’s chapel", "lionel"], ["Sea abbey", "seaabbey"], ["Bors’s strand", "west", 29],
  ];
  for (const [name, key, dy = 23, dx = 0] of details) settlements[name] = label(anchors[key], dy, false, dx);
  // A journey out and back uses the same road in both directions.
  const roads = passages.filter((p, i) => p.via && !passages.slice(0, i).some(q => q.from === p.to && q.to === p.from)).map(p => ({
    points: [settlements[p.from].at, ...p.via, settlements[p.to].at], kind: p.mode === "sea" ? "sealane" : "track", minZoom: 1,
  }));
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
    shelf(...salisbury, { rows: 2, scale: 4.4, w: 24, h: 17 }),
    church(...anchors.nuns, { scale: 0.72, roofTint: "#743631" }),
    rider(...anchors.meadow, { scale: 1.35, gait: "gallop", tint: "#a53523" }),
    rider(...anchors.valley, { scale: 1.7, horseTint: "#efe7d5", tint: "#fdf7e6" }),
    grave(...anchors.fork, { kind: "cross", scale: 3.1, tint: "#8c5639" }),
    church(...anchors.melias, { scale: 0.64, spire: false }),
    church(...anchors.chapel, { scale: 0.55, spire: false, tint: "#d5c7b7" }),
    castle(...anchors.maidens, { scale: 0.63, flag: "#385881" }),
    hut(...anchors.penance, { scale: 1.27 }),
    hut(...anchors.recluse, { scale: 1.56, thatch: "#967348" }),
    church(...anchors.monastery, { scale: 0.57, spire: false, roofTint: "#683923" }),
    coffin(...anchors.bier, { w: 27, scale: 1.45 }),
    rock(...anchors.crag, { w: 67, h: 59, tint: "#94846c" }),
    boat(...anchors.samite, { crew: 2, oars: false, scale: 2.8, tint: "#ffefcf" }),
    gatehouse(...anchors.valleycastle, { scale: 0.61 }),
    church(...anchors.lionel, { scale: 0.5, spire: false }),
    church(...anchors.seaabbey, { scale: 0.58 }),
    boat(...anchors.west, { crew: 0, oars: false, scale: 1.65, tint: "#fff0d2" }),
    castle(...camelot, { scale: 1.14 }),
    place(sword, ...stone),
    gatehouse(...vagon, { scale: 1.62, shut: false }),
    rider(311, 252, { gait: "walk", scale: 1.8, tint: "#8a372a" }),
    church(...white, { tint: "#ffefc4" }), church(...shield, { spire: false, scale: 0.93 }),
    place(emblem, shield[0] + 29, shield[1]), grave(white[0] + 51, white[1], { scale: 2.9 }),
    castle(...carbonek, { scale: 1.23, tint: "#d0b083", flag: false }), moon(948, 239, 22, 0.37),
    boat(...water, { crew: 0, oars: false, scale: 2.3 }),
    place(barge, 535, 585),
    grave(...cross, { kind: "cross", scale: 4.9, tint: "#8c5639" }),
    times(4, i => oak(795 + i * 36, 539 + 8 * (i % 2), { scale: 1.6 + i % 3 * 0.33 })),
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
    ({ name, time, tint, note, major: true, refs: refsOf(visits), stops: visits.map(v => v.place), visits });
  const routes = [
    route("Launcelot", "XIII.8 – XVII.17", "#006468",
      "From Vagon the tale eventually brings Launcelot to the drifting ship. After his own visit to Carbonek he rides back by two abbeys.",
      visit("father/riding", "Camelot", "A company of 150", "XIII.8", "8541–8560",
        "Arthur has the questers counted. The fellowship waits for Launcelot and all ride through the streets."),
      visit("father/parting", "Vagon", "The roads divide", "XIII.8", "8556–8566",
        "Castle and host both bear the name Vagon. The next morning each knight chooses his own way.", viaTime("Five roads", "vagon")),
      visit("father/writ", "Mortoise", "The written account", "XV.6, XVII.13", "10070–10081, 11680–11702",
        "The river by the mountain goes unnamed. When the tale resumes at Mortoise, Launcelot boards a ship with neither sail nor oar and reads the letter in the dead woman’s hand.", viaBook("What Percivale wrote", "letter")),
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
    route("Launcelot on the vigil", "XIII.1–3", "#884c23",
      "Pelles sends for Launcelot. At one abbey the knight equips a young man for the fellowship. By the river he refuses a sword himself.",
      visit("vigil/messenger", "Camelot", "Before the meal", "XIII.1", "8141–8155",
        "Before the meal a woman on a sweating horse asks for Launcelot on behalf of King Pelles."),
      visit("vigil/prime", "The nunnery", "A new knight", "XIII.1", "8161–8169, 8174–8188",
        "In a wooded valley Launcelot finds his cousins Bors and Lionel asleep. At prime he knights Galahad at the request of the boy and twelve nuns."),
      visit("vigil/return", "Camelot", "Before dinner", "XIII.2", "8197–8205",
        "Galahad declines to accompany Launcelot back. Bors and Lionel ride with him to Camelot on Whitsunday."),
      visit("vigil/sword", "The floating stone", "A sword refused", "XIII.2", "8226–8246",
        "Beneath Camelot a stone floats in the river with a sword in it. Launcelot warns of the cost of trying and failing to draw it."),
      visit("vigil/dinner", "Camelot", "Back to the Table", "XIII.3", "8255–8272",
        "Gawaine and Percivale each try and fail. Kay says the king has seen his marvel and can dine at last.")),
    route("Galahad and the white shield", "XIII.4–17", "#4b692f",
      "A sword comes easily to Galahad. A shield comes by way of another knight’s defeat. He wears both against seven brothers by the Severn.",
      visit("shield/seat", "Camelot", "A place beside Launcelot", "XIII.4", "8302–8311",
        "Galahad sits down in the Siege Perilous and sends greetings to Pelles.", viaTime("The name on the seat", "siege")),
      visit("shield/sword", "The floating stone", "Balin’s sword", "XIII.5", "8345–8362",
        "Galahad has brought a scabbard and no sword. He draws the blade and recalls the death of Balin and his brother."),
      visit("shield/joust", "The meadow", "The last full company", "XIII.6", "8392–8411",
        "Arthur wants one last tournament with the whole fellowship. Galahad breaks spears in the meadow but refuses a shield."),
      visit("shield/vow", "Camelot", "A vow at the feast", "XIII.7–8", "8444–8475, 8541–8560",
        "After the Grail disappears Gawaine vows to seek it. Most of the knights follow his example.", viaTime("Gawaine’s first vow", "vow")),
      visit("shield/vagon", "Vagon", "A last night together", "XIII.8–9", "8556–8566, 8575–8578",
        "After leaving the other questers Galahad rides four days without a shield."),
      visit("shield/altar", "Abbey of the shield", "Behind the altar", "XIII.9", "8575–8595",
        "Bagdemagus has the first attempt at wearing the white shield with the red cross. Galahad agrees to try if he fails."),
      visit("shield/valley", "The White Knight", "The shield’s history", "XIII.9–10", "8605–8617, 8637–8653",
        "Bagdemagus is wounded in the valley. His squire takes the shield back to Galahad, who rides out to meet the White Knight by the hermitage."),
      visit("shield/return", "Abbey of the shield", "The squire’s request", "XIII.11–12", "8714–8727, 8760–8769",
        "Back at the abbey Galahad follows a monk to a noisy tomb. Next morning he knights the squire, Melias, who asks to ride with him."),
      visit("shield/fork", "The two ways", "A warning on the cross", "XIII.12", "8771–8785",
        "After a week of riding, the knights find writing at a fork in the road. Melias insists on testing himself on the left."),
      visit("shield/abbey", "Melias’s abbey", "A wounded companion", "XIII.13", "8794–8815, 8829–8842",
        "Melias takes a crown and is struck down. Galahad carries him to a nearby abbey where a former knight promises to heal him."),
      visit("shield/voice", "Mountain chapel", "A voice at the altar", "XIII.14", "8873–8885",
        "After many wanderings Galahad leaves Abblasoure without hearing mass. In a deserted chapel a voice tells him to end a castle’s custom."),
      visit("shield/keys", "Castle of Maidens", "Seven driven out", "XIII.15", "8894–8906, 8914–8937",
        "Beside the Severn Galahad drives seven brothers through the castle and out the other gate. He receives the keys and opens the gates."),
      visit("shield/recluse", "The recluse", "Two knights unhorsed", "XIII.17", "9052–9069",
        "In the waste forest Galahad unhorses his father and Percivale. They discover his identity when they hear a recluse praise him.")),
    route("Gawaine in pursuit", "XIII.8, 16", "#a2382e",
      "The pursuit retraces two abbeys and the Castle of Maidens. Gawaine learns why killing the seven brothers brings him no closer to Galahad.",
      visit("pursuit/vagon", "Vagon", "Each chooses a road", "XIII.8, 16", "8556–8566, 8980–8982",
        "After the departure from Vagon the narrator follows Galahad. Gawaine’s account resumes only after many journeys."),
      visit("pursuit/shield", "Abbey of the shield", "News of the road", "XIII.16", "8980–8984",
        "At the abbey where Galahad received his shield Gawaine learns which way he went."),
      visit("pursuit/melias", "Melias’s abbey", "Gareth arrives", "XIII.16", "8983–8996",
        "Melias tells of Galahad’s adventures. A monk doubts Galahad would accept Gawaine as a companion. Gareth joins him instead."),
      visit("pursuit/castle", "Castle of Maidens", "Seven killed", "XIII.16", "8992–9006",
        "The brothers Galahad expelled attack Gawaine, Gareth and Uwaine les Avoutres. The three kill them all, then lose the trail."),
      visit("pursuit/penance", "Gawaine’s hermit", "Penance refused", "XIII.16", "9005–9025, 9030–9039",
        "The hermit contrasts Gawaine’s conduct with Galahad’s. Gawaine protests that wandering knights already suffer enough.")),
    route("Percivale loses the trail", "XIV.1 – XVI.17", "#344d8f",
      "His aunt offers a way to find Galahad. The loss of his horse leaves him vulnerable to the offer of a ride that takes him almost out of the world.",
      visit("rock/aunt", "The recluse", "Aunt and nephew", "XIV.1–2", "9271–9280, 9340–9347",
        "She suggests Goothe and Carbonek. The text next shows him entering a walled monastery without giving it either name.", viaTime("At the window", "aunt")),
      visit("rock/king", "Evelake’s monastery", "A king behind iron", "XIV.3", "9356–9376, 9384–9392",
        "A clock draws Percivale to the enclosed house. At mass he sees a wounded old man wearing a crown behind the altar."),
      visit("rock/bier", "The bier", "A rescuer rides on", "XIV.4", "9413–9438",
        "Men carrying a dead knight kill Percivale’s horse in a valley. Galahad saves him, then rides after the attackers into a thick forest."),
      visit("rock/lion", "Percivale’s rock", "The black horse", "XIV.5–6", "9481–9496, 9505–9532",
        "A black horse covers four days’ travel in less than an hour. At the water Percivale crosses himself and the horse throws him. Daylight reveals a mountain almost surrounded by sea."),
      visit("rock/ship", "The white ship", "Two aboard", "XIV.10, XVI.17", "9742–9759, 10949–10961",
        "Percivale boards the returning ship. He next appears with Bors at sea. Their position and the use of a single vessel throughout are inferred.", viaTime("The helm comes off", "dawn"))),
    route("Bors and his brother", "XVI.14–17", "#894055",
      "Bors searches for Lionel and finds him ready to fight. A voice sends him away from Lionel to a companion who fails to recognize him.",
      visit("brother/castle", "Valley castle", "A tournament announced", "XVI.14", "10780–10790",
        "A yeoman tells Bors of a forthcoming tournament. He hopes to find Lionel among the knights."),
      visit("brother/chapel", "Lionel’s chapel", "A quarrel interrupted", "XVI.14, 17", "10790–10808, 10930–10941",
        "Lionel is at the forest hermitage. He accuses Bors of abandoning him. A fiery cloud divides the brothers and they part reconciled."),
      visit("brother/abbey", "Sea abbey", "The broken wall", "XVI.17", "10943–10949",
        "Sleeping near the sea, Bors hears a voice ordering him to leave. He rides out through a breach in the wall."),
      visit("brother/shore", "Bors’s strand", "White samite", "XVI.17", "10948–10954",
        "Bors leaves his horse and boards a ship covered in white silk. Darkness falls before he can see who else is there."),
      visit("brother/dawn", "The white ship", "The helm", "XVI.17", "10953–10966",
        "When Bors removes his helm Percivale recognizes him. The two compare stories and miss Galahad.", viaTime("The two meet", "dawn"))),
  ];
  return {
    ...work, sources, id: companion + "-shores", name: "The road back to Camelot", anchors,
    note: "Launcelot returns by two abbeys. Only Bors crosses back from Sarras. Compare the two stops at Carbonek and open The books for the last change of place. Shores, paths, compass bearings and architecture are imagined. The letter on the barge stands for Percivale’s writing in XVII.11–13.",
    geography: { chart: "land", allEstimated: true, climate: "none", cartouche: [750, 58], compass: [1250, 93] },
    land: { coast, rivers, ridges, hills, forests, roads }, scene, passages,
    places: {
      settlements,
      regions: {
        "The Pentecost gathering": [23, 36, 523, 500],
        "The pursuit of Galahad": [265, 25, 1110, 488],
        "The brothers’ quarrel": [25, 495, 350, 314],
        "The two voyages": [245, 199, 1122, 712],
      },
      titles: {
        "The books alone": [115, 193, 0, 20, "warning"],
        "Each rides his own way": [477, 62, 0, 19, "plain"],
        "Two visits": [666, 245, 0, 20, "warning"],
        "Three ride to the sea": [1257, 471, 0, 19, "sea"],
        "Severn": [1141, 199, 18, 17, "sea"],
        "The sister’s ship": [527, 735, 0, 23, "sea"],
        "Only Bors returns": [718, 916, 0, 27, "warning"],
        "Three graves": [1137, 870, 0, 20, "plain"],
      },
    },
    books: book("Books XIII–XVII. The coast is schematic throughout, including Salisbury. The monuments, scale and bends of the roads and rivers are choices of the illustrator. Each ship shows a moment in the story. Galahad draws the sword from the floating stone below Camelot (XIII.2, 5). The hills suggest the valley beyond the shield abbey (XIII.9). The map joins Launcelot’s mountain river (XV.6) to Mortoise (XVII.13) by inference. The Severn flows beside the Castle of Maidens (XIII.15). The woods enclose the nunnery, the recluse and Lionel’s chapel (XIII.1, 17 and XVI.14). The white ship joins two accounts of boarding by inference (XIV.10 and XVI.17).", routes),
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
