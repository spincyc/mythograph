// node tools/generators/sundiata.js [data/sundiata[-VIEW]]
// Sisòkò’s performance, the Berkeley outline and Niane’s Exile each keep
// their own names, order of events and citations.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON } = require("../kit/write");
const { group, place, shape, line, box, ring, arc, smooth, arrow, ribbon, times } = require("../kit/shapes");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");

const companion = "sundiata", title = "The Epic of Sundiata";
const shared = { companion, title, author: "Fa-Digi Sisòkò, performer", category: "Classical & mythic", preview: [0,0,1400,960] };
const [berkeley, niane, guide, johnson] = require("../../data/plates/sacred.json").sundiata.sources.map(s => s[1]);

function write(suffix, make) {
  const id = companion + suffix;
  if (process.argv[2] && path.basename(process.argv[2]) !== id) return;
  const dir = process.argv[2] || path.resolve(__dirname, "../../data", id);
  const { anchors, limits, routes = [], ...sheet } = make();
  const books = [{ title, limits, sources: sheet.sources, routes }];
  const { spec } = writeSheet(dir, { id, ...shared, ...sheet, books });
  if (anchors) {
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec)), anchors });
    for (const [name, pin] of Object.entries(sheet.places.settlements)) pin.at = name;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const [world] = compile({ spec }).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world));
  assert(bytes < plateLimit(world), id);
  console.log(id, bytes, "bytes");
}

// Keep the two ranks fixed. The two long links, rather than separate
// unconnected strokes, let a reader follow either son through the crossing.
function announcements() {
  const sources = [johnson, guide], spec = [];
  const add = mark => spec.push(mark);
  const verse = "Sisòkò · Son-Jara, trans. Johnson, p. 155 · ";
  const bridge = "Johnson · Son-Jara, p. 155 · editorial bridge after line 1070";
  const source = (id, name, locator, note, refs = [0]) => ({ id, name, locator, refs, note, books: [title] });
  function words(x, y, text, size, style = "label", tint) {
    add({ mark: "text", at: [x,y], text, size, style, tint });
  }
  function rule(x, y, x2, tint = "gold") {
    add({ mark: "rule", points: [[x,y],[x2,y]], weight: 1.4, tint });
  }
  const older = "teal", younger = "red";
  for (const [x, heading, sub] of [[242, "Order of birth", "Two sons on the same day"],
    [1158, "Order of news", "What Fata Magan hears"]]) {
    words(x, 102, heading, 36, "title");
    words(x, 141, sub, 23, "caption");
    rule(x-167, 171, x+167);
  }
  function rank(id, x, y, rank, name, text, tint, ...evidence) {
    const dx = x < 700 ? -184 : 184;
    words(x+dx, y+17, rank, 58, "title", tint);
    add({ mark: "card", shape: "round", box: [x-144,y-47,288,94], title: name, text, tint, size: 29,
      weight: tint === younger ? 3.4 : 2, ...source(id, x < 700 ? name : "News of " + name, ...evidence) });
  }
  rank("berete", 264, 302, "1", "Dankaran Tuman", "Saman Berete’s son", older,
    verse + "1048–1055 · Johnson’s guide, 262–288",
    "At dawn the Berete wife gives birth. She sends the old women with the news. Johnson’s guide names this son Dankaran Tuman.", [0,1]);
  rank("son-jara", 264, 626, "2", "Son-Jara", "Sugulun’s son", younger,
    "Johnson, p. 155 · 1062–1069 and editorial bridge",
    "Born second, Son-Jara is announced first. Johnson’s prose says Tumu Maniya waits to eat and the king names the boy firstborn.");
  rank("first-news", 1136, 302, "1", "Son-Jara", "The Kondé child", younger, bridge,
    "Johnson says Tumu Maniya delivers her news before she eats. Fata Magan hears that his Kondé wife has borne a son.");
  rank("late-news", 1136, 626, "2", "Dankaran Tuman", "The Berete child", older, bridge,
    "The old women rush to tell the king about the Berete child. By then he has already given the younger boy precedence.");
  add({ mark: "link", from: "berete", to: "late-news", via: [[465,302],[580,363],[820,565],[935,626]],
    bend: "arc", weight: 4.2, arrow: "end", tint: older, line: "dashed",
    ...source("old-women", "The old women eat", verse + "1055–1061 and the editorial bridge",
      "Saman Berete’s messengers run to bring the news. They accept the invitation to eat. The next birth comes while their message is still undelivered.") });
  add({ mark: "link", from: "son-jara", to: "first-news", via: [[465,626],[580,565],[820,363],[935,302]],
    bend: "arc", weight: 8, arrow: "end", tint: younger,
    ...source("tumu-maniya", "Tumu Maniya waits to eat", verse + "1063–1070, invitation and editorial bridge",
      "The verse sends Tumu Maniya with news of the second birth. She too receives an invitation to eat. Johnson’s bracketed prose supplies her answer. She will eat once the king has heard her message.") });
  words(246, 460, "The old women sit down", 22, "caption", older);
  words(246, 491, "before the second birth.", 22, "caption", older);
  words(1154, 460, "The king decides", 22, "caption", younger);
  words(1154, 491, "before the second report.", 22, "caption", younger);
  words(700, 240, "The invitation", 25, "title", older);
  words(700, 270, "comes twice", 22, "caption");
  // The common invitation. The vessel is an emblem, with no claim
  // about the meal itself or the material of the bowl.
  add({ mark: "shape", path: "M 633 306 Q 700 277 767 306 Q 758 357 700 357 Q 642 357 633 306 Z",
    fill: "gold", tint: "gold", weight: 2.7, ...source("invitation", "An invitation to eat", verse + "1056–1061 and following 1070",
      "Both messages encounter the same offer of food. The bowl stands for that invitation. Sisòkò tells us how the first messengers respond before announcing the second birth.") });
  for (const [y, depth] of [[306,25],[318,28],[326,26]]) {
    add({ mark: "shape", path: `M ${633+(y-306)*0.34} ${y} Q 700 ${y+depth} ${767-(y-306)*0.34} ${y}`, tint: "gold", weight: 1.6 });
  }
  words(700, 608, "Tumu Maniya", 33, "title", younger);
  words(700, 645, "gives the news before eating", 24, "caption", younger);
  rule(71, 730, 1329);
  words(290, 791, "Where the verse stops", 25, "title");
  words(290, 834, "Tumu Maniya receives the invitation.", 21, "caption");
  words(290, 876, "Sisòkò · p. 155", 17, "heading");
  add({ mark: "card", box: [550,764,360,133], shape: "page", title: "He names Son-Jara\nfirstborn",
    text: "Fata Magan’s decision", tint: younger, weight: 2.4, size: 30, ...source("recognition", "Fata Magan’s decision", bridge,
      "Johnson’s editorial bridge gives the younger boy the rank of firstborn in his father’s eyes. The old women speak up only after that decision. The printed verse resumes with the aftermath.") });
  words(1130, 791, "What the editor adds", 25, "title");
  words(1130, 834, "Her choice, both reports and the ruling.", 21, "caption");
  words(1130, 876, "Johnson · p. 155", 17, "heading");
  return { name: "Who speaks first?", sources,
    note: "Why does news of the younger son reach the king first? The old women stop to eat. Tumu Maniya waits. Follow the solid line from the second birth to the first announcement. Both reports reach us through Johnson’s editorial bridge.",
    limits: "Fa-Digi Sisòkò, Son-Jara, translated by John William Johnson, third edition, p. 155. The verse gives the births and the invitations. Bracketed prose gives Tumu Maniya’s response, the reports and Fata Magan’s decision. The bowl represents the offer of food.",
    geography: { chart: "diagram", archetype: "board", cartouche: [700,107], spec } };
}
write("", announcements);

// A shared column compares the two defeats. No link crosses accounts.
// The letter to the performer belongs in the margin, outside both sequences.
function bard() {
  const sources = [berkeley, johnson];
  const tracks = [
    ["orias", "Berkeley", "ORIAS summary", "#155962"],
    ["king", "Son-Jara", "Sisòkò", "#9b3121"],
    ["bard", "Doka", "Sisòkò", "#815427"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const events = [];
  function add(track, t, id, name, date, where, note, kind = "milestone") {
    const orias = track === "orias";
    const locator = (orias ? "Berkeley ORIAS · " : "Sisòkò · Son-Jara, trans. Johnson · ") + where;
    events.push({ id, t, track, name, segment: "story", kind, date, major: true,
      readingOrder: events.length+1, locator, refs: [orias ? 0 : 1], note, books: [title] });
  }
  add("orias", 1, "market", "Baobab leaves", "Mema", "More Tests ¶1",
    "Kolonkan spots merchants with baobab leaves. Sogolon recognizes court officials from Niani. They ask Sunjata to come home.", "discovery");
  add("orias", 2, "burial", "Sogolon’s burial", "Mema", "More Tests ¶2",
    "After a dispute with Tounkara, Sunjata can bury his mother in Mema.");
  add("orias", 3, "tabon", "A promise to Fran", "Tabon", "Tests ¶2 and More Tests ¶3",
    "Sunjata goes first to Tabon because he promised Fran Kamara that they would go home together. Sosso Balla tries to stop him.");
  add("orias", 4, "boure", "An arrow caught", "Boure", "More Tests ¶4",
    "Sumanguru catches Sunjata’s arrow. How can Sunjata defeat an enemy with such powers?");
  add("orias", 5, "camp", "The bard arrives", "Sibi", "Helpers",
    "Balla Fasseke and Nana Triban escape from Sosso and join Sunjata at Sibi. His sister has learned the secret of Sumanguru’s power.", "revelation");
  add("orias", 6, "song", "A song of Mali", "Battle eve", "Climax/Final Battle",
    "The bard sings at the feast before the battle. Sunjata can hear his own history before he defeats his rival.");
  add("orias", 7, "krina", "The spur strikes", "Krina", "Climax/Final Battle",
    "An arrow tipped with a cock’s spur grazes Sumanguru. His powers fail and he flees.", "battle");
  add("orias", 8, "cavern", "Into a cavern", "Koulikoro", "Climax/Final Battle",
    "The pursuit ends on Mount Koulikoro, where Sumanguru disappears into a cavern.");
  add("orias", 9, "kaba", "Kingdoms restored", "Ka-ba", "Flight and Return",
    "After the fall of Sosso, Sunjata restores the kingdoms at Ka-ba. The crossing back to Niani follows.");
  add("king", 1, "refuge", "Seeking refuge", "Exile", "1768–1777",
    "Son-Jara seeks refuge with the nine queens. The telling turns next to an errand for Dankaran Tuman.");
  add("bard", 1.5, "envoy", "Doka sent", "The embassy", "1778–1785",
    "Dankaran Tuman gives Doka his eldest daughter to take to Sumamuru.");
  add("bard", 2.5, "absent", "An absent king", "Dark Forest", "1795–1804",
    "Doka arrives while Sumamuru is away. He asks where he can find the king.");
  add("bard", 3.5, "refusal", "A bard refuses", "Susu", "1860–1868",
    "Doka declares his loyalty to Son-Jara. Sumamuru cuts his tendons, forcing him to stay by the balaphone.");
  add("bard", 4.5, "renamed", "Bala Faseke", "New name", "1869–1875",
    "The captive answers to Doka. Sumamuru shaves his head and gives him the name Bala Faseke Kuyaté.");
  add("king", 5, "cross", "The boatman", "The river", "2607–2631",
    "Son-Jara tells of the bracelet his mother gave away on the road to Mèma. The boatman recognizes Son-Jara and takes him across at daybreak.");
  add("king", 6, "secret", "His sister returns", "Before victory", "2668–2745",
    "Sugulun Kulunkan returns with the secrets that let her brother learn the necessary sacrifices. His bard still awaits rescue.", "revelation");
  add("king", 7, "change", "Sumamuru changes", "Kulu-Kòrò", "2869–2887",
    "Son-Jara and his allies hold Sumamuru at bladepoint. Their rival becomes a sacred object at Kulu-Kòrò.", "battle");
  add("king", 8, "summons", "A call to rise", "After victory", "2905–2911",
    "Son-Jara claims the Manden. He finds the injured bard and addresses him by the name Bala Faseke Kuyaté.");
  add("bard", 8.5, "fall", "He falls back", "After victory", "2912–2922",
    "The singer tries twice to get up. Both times he falls back. The injury inflicted in captivity still prevents him from walking.");
  add("bard", 9, "carried", "Doka carried", "After victory", "2923–2930",
    "Mansa Saman, Sumamuru’s firstborn, carries the bard on his shoulders. Here the verse calls the rescued man Doka again.");
  const links = [
    ["camp","song","Before battle","The escaped bard can sing at the feast before the armies meet."],
    ["renamed","summons","The same name","Son-Jara calls the captive by the name that Sumamuru gave him."],
    ["summons","carried","After victory","Faseke hears the call. The man whom Mansa Saman carries is named Doka."],
  ].map(([from,to,label,note]) => {
    const ends = [from,to].map(id => events.find(e => e.id === id));
    return { from, to, kind: "convergence", label, note, locator: ends.map(e => e.locator).join(" · "),
      refs: ends[0].refs, books: [title] };
  });
  const ticks = [[1,"Exile"],[5,"Return"],[7,"Victory"],[9,"Afterward"]]
    .map(([t,label]) => ({ segment: "story", t, label, major: true }));
  const chronology = {
    basis: "Compare Berkeley’s Helpers and Climax with lines 2668–2930 of Sisòkò’s Son-Jara in Johnson’s translation. In one account the bard arrives before the battle. In the other, Son-Jara finds him after victory.",
    uncertainty: "Victory aligns the two tellings for comparison. The spaces order episodes within each telling. They imply no common dates or elapsed time. The Radio Mali letter concerns the singer.",
    travel: "Follow the name Bala Faseke from captivity to the call to rise. The verse switches back to Doka when Mansa Saman takes him on his shoulders.",
    refs: [0,1],
  };
  return {
    name: "When does the bard return?", sources,
    note: "In Berkeley’s summary Balla Fasseke reaches camp in time to sing before the battle. In Sisòkò’s telling victory comes first. Even then the injured bard needs someone to carry him.",
    limits: "The upper line follows Berkeley’s teaching summary. The lower two follow Fa-Digi Sisòkò in John William Johnson’s translation, third edition. Vertical alignment at victory compares episodes in independent accounts.",
    geography: { chart: "timeline", archetype: "chronicle", calendar: "Two tellings · scenes around the victory",
      cartouche: [700,42], tracks, events, links, chronology, axis: { ticks },
      scale: { unit: "scene", xLeft: 160, xRight: 1350, segments: [{ id: "story", mode: "linear", t0: 0.5, t1: 9.5 }] },
      annotations: [
        { at: [230,202], width: 293, title: "Berkeley · Helpers", text: "Nana Triban brings the secret. Balla Fasseke arrives with her. He can sing on the eve of battle." },
        { at: [840,201], width: 309, title: "Two endings for a rival", text: "In Berkeley’s Climax a cavern hides Sumanguru. In lines 2883–2887 Sumamuru becomes a sacred object." },
        { at: [383,525], width: 292, title: "The singer pauses", text: "Lines 2395–2405 · A letter asks Fa-Digi to praise Fa-Koli on Radio Mali. He resumes his address to Garan." },
        { at: [787,835], width: 329, title: "Doka or Faseke?", text: "Lines 2910–2930 · The bard answers to both names. He cannot stand. His captor’s son must carry him away." },
      ],
      dynamic: { defaultProjection: "story", projections: ["story"], bookOrder: [title], timeUnit: "Scene",
        presets: [
          { id: "both", label: "Both accounts", projection: "story" },
          { id: "summary", label: "Berkeley", projection: "story", trackIds: ["orias"] },
          { id: "singer", label: "Sisòkò", projection: "story", trackIds: ["king","bard"] },
        ] },
    },
    routes: [["The Berkeley summary",0,"Helpers to Climax · Sunjata recovers his bard before defeating Sumanguru."],
      ["Sisòkò’s performance",1,"Lines 1768–2930 · Doka goes to Sumamuru, receives a new name and returns only after Son-Jara’s victory."]]
      .map(([name,ref,note]) => ({ name, note, refs: [ref], stops: events.filter(e => e.refs[0] === ref).map(e => e.name) })),
  };
}
write("-timeline", bard);

// In Niane’s Exile the son remembers both months and moons at Djedeba.
// Give the narrated two months a bar, but leave the quoted moons and the
// extra days at Tabon unconverted. Wagadou’s year ends with an illness.
function hospitality() {
  const sources = [niane], name = "Who offers shelter?";
  const panels = [
    ["road", "Leaving", "step"],
    ["play", "Play", "month"],
    ["refuge", "New hosts", "step"],
    ["asylum", "Asylum", "year"],
    ["escort", "To Mema", "step"],
  ].map(([id,label,unit]) => ({ id, label, unit }));
  const stations = [
    ["Niani", "The family leaves"],
    ["Djedeba", "Mansa Konkon"],
    ["Tabon", "Fran Kamara"],
    ["Wagadou", "The court of Ghana"],
    ["Mema", "Massiran and Tounkara"],
  ].map(([name, sublabel], i) => ({ id: "court-" + (i+1), name, sublabel, row: i+1 }));
  const travelers = [{ id: "exiles", name: "Sogolon’s family", color: "#913526",
    note: "D. T. Niane · Exile, pp. 28–37. Sogolon seeks shelter for her children. At the last court her son rules in the king’s absence." }];
  const samples = [], legs = [];
  function sample(panel, row, id, label, kind, page, note, end) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const station = stations[row-1], prev = samples.at(-1);
    const locator = "Niane · Exile, trans. Pickett, " + page;
    const position = end ? 0 : prev?.panelId === panelId ? prev.position+1 : 1;
    const citation = { locator, note, refs: [0], books: [title] };
    if (!station.note) station.note = locator + " · " + note;
    samples.push({ id, place: station.name, label, kind, row, stationId: station.id, panelId, clock, unit,
      travelerId: "exiles", order: samples.length+1, position, end, evidence: "primary", ...citation });
    if (prev) legs.push({ from: prev.id, to: id, ...citation });
  }
  sample(0, 1, "leave", "Exile", "departure", "p. 28",
    "Sogolon leaves Niani with her children. The narrator looks ahead over seven years of exile before recounting where the family stayed.");
  sample(0, 2, "host", "A wary host", "arrival", "pp. 28–29",
    "Mansa Konkon lodges the strangers within his own enclosure. Niane places Djedeba on the Niger.");
  sample(1, 2, "games", "Children’s games", "dwell", "pp. 29–31",
    "The boys play with the king’s children for two months. Sundiata thanks the king for two months of hospitality, though he also speaks of nearly three moons. The bar follows the narrator’s months.", 2);
  sample(2, 2, "wori", "Wori", "departure", "pp. 30–31",
    "Mansa Konkon concedes the game of wori, withholds the promised sword and expels his guest. Sundiata says he will return to the king.");
  sample(2, 3, "tabon", "A few days", "stop", "p. 31",
    "The king of Tabon delays a caravan so Sogolon can rest for a few days. He recommends a more distant court.");
  sample(2, 3, "fran", "A second promise", "departure", "pp. 31–32",
    "This promise is to Fran Kamara. Sundiata will come through Tabon for his friend on his way home. The promise at Djedeba had a different listener.");
  sample(2, 4, "palace", "A shared tongue", "arrival", "pp. 32–34",
    "The merchants bring the family to Wagadou. The king of Ghana replies to Sogolon in her own language and welcomes the family.");
  sample(3, 4, "illness", "Until illness", "dwell", "p. 34",
    "A year passes before Sogolon falls ill. The bar ends there. Arrangements to send her to Mema follow.", 1);
  sample(4, 4, "caravan", "By camel", "departure", "p. 35",
    "The king entrusts Sogolon and her children to merchants bound for Mema. A courier travels ahead.");
  sample(4, 5, "massiran", "A sister’s welcome", "arrival", "pp. 35–36",
    "Massiran receives the family while her brother is campaigning. Tounkara confirms the welcome when he returns.");
  sample(4, 5, "viceroy", "Viceroy", "stop", "pp. 36–37",
    "Sundiata first goes on campaign at fifteen. Three years later he becomes viceroy. Those three years measure his progress at court, only part of his time in Mema.");
  return { name, sources,
    note: "In D. T. Niane’s Exile, a king who loses a game drives his guest away. At the last court Sundiata himself governs while the king is absent. Follow the promise at Tabon back to its listener.",
    limits: "G. D. Pickett’s translation of Niane, Exile, pp. 28–37. The bars count two months of games at Djedeba and a year before illness at Wagadou. Every other column orders scenes. The full stays at Tabon and Mema remain open.",
    geography: { chart: "diagram", archetype: "itinerary", kicker: "Sundiata · Exile",
      subtitle: "From guest to viceroy", edition: "D. T. Niane · trans. G. D. Pickett",
      spec: { title: name, work: title, ordinate: "stop-sequence", panels, travelers, stations, samples, legs,
        notes: ["At Djedeba he promises to return.", "At Tabon he promises to take Fran home."],
        colophon: "Only the games at Djedeba and the year before illness at Wagadou have bars." } } };
}
write("-itinerary", hospitality);

// Only the inset is projected. No named court, crossing or route from the
// outline is assigned a modern position. The inset sits above the schematic
// terrain so the Niger’s two courses cannot be mistaken for branches.
function nigerInset(paper, water) {
  const { flat, shores, streams } = require("../kit/map");
  const { fitProjection } = require("../fit-projection");
  const bounds = [-20,2,11,21];
  const p = flat([31,735,204,128], bounds);
  // Natural Earth v5.1.2, 1:50m. trace(ne_50m_land, bounds, {reach:0.31,
  // islands:0.5}) and ne_50m_rivers_lake_centerlines with names:["Niger"],
  // reach:0.18. Join the main stem through the inner delta to one outlet.
  const coast = [
    [11,21],[11,2],[9.79,2],[9.69,4.06],[9,4.09],[8.89,4.57],[8.25,4.92],[8.29,4.56],
    [6.92,4.39],[6.77,4.72],[6.86,4.37],[6.08,4.29],[5.46,5.61],[3.72,6.6],[-2,4.76],
    [-3.15,5.35],[-4.36,5.3],[-7.54,4.35],[-10.85,6.47],[-12.88,7.86],[-13.69,9.93],
    [-15.39,11.22],[-15.07,11.6],[-15.5,11.78],[-15.08,11.97],[-15.94,11.79],
    [-16.78,12.47],[-16.44,12.61],[-16.75,13.43],[-15.43,13.47],[-16.44,13.35],
    [-17.54,14.76],[-16.57,15.73],[-16.03,17.89],[-16.51,19.36],[-16.21,20.23],[-17.07,21],
  ];
  const niger = [
    [-10.73,9.09],[-10.8,10.29],[-9.66,10.68],[-7.96,12.63],[-6.95,13.32],[-4.41,14.31],
    [-3.5,16.05],[-3.47,16.16],[-3.22,16.41],[-1.45,17.04],[-0.46,16.96],[0.74,15.41],
    [0.68,14.99],[2.31,13.3],[2.52,12.55],[4.62,11.04],[4.66,10.61],[4.63,9.86],
    [4.76,9.18],[6.29,8.71],[6.72,8.14],[6.74,6.2],[6.45,5.36],[6.27,4.99],[6.08,4.29],
  ];
  const [mainland] = shores(p,[coast]), [course] = streams(p,[niger]);
  const controls = [
    ["upper",niger[0],course[0]], ["bend",niger[9],course[9]],
    ["mouth",niger.at(-1),course.at(-1)], ["cape",coast[31],mainland[31]],
  ].map(([id,[lon,lat],at]) => ({ id,lon,lat,at }));
  const fit = fitProjection({ kind:"equirectangular", controls, tolerance:0.1 });
  assert.ok(fit.maxResidual < 0.1 && !fit.inversions.length);
  return group(
    shape(box(26,701,214,167),"masonry",paper),
    shape(box(...p.box),"water",water,"wave"),
    shape(mainland,"masonry",paper),
    line(course,2.6,"canal"),
  );
}

// Berkeley’s two visits to Tabon form the hinge of this schematic.
function roads() {
  const { cave, rider } = require("../kit/figures");
  const { tent } = require("../kit/buildings");
  const sources = [berkeley];
  const mapSources = [...sources,
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
    "https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/",
  ];
  const exile = "#245c66", home = "#9b3121", flight = "#77522c";
  const clay = "#c58d52", bank = "#86acaa", paper = "#f5dfaf", black = "#433126";
  const locations = [
    ["Niani", 1220,700, 0,40],
    ["Outward crossing", 1045,525, 39,-11],
    ["Djedeba", 854,416, -7,40],
    ["Tabon", 548,415, 0,-57],
    ["Ghana", 166,309, 0,39],
    ["Mema", 814,125, -48,-27],
    ["Boure", 176,649, -4,40],
    ["Sibi", 381,799, -2,40],
    ["Krina", 1212,370, -3,38],
    ["Mount Koulikoro", 1212,155, 0,-104],
    ["Sosso", 681,797, 0,41],
    ["Ka-ba", 897,748, -10,-37],
    ["Home crossing", 1017,722, 24,49],
  ];
  const anchors = Object.fromEntries(locations.map(([name,x,y]) => [name,[x,y]]));
  const settlements = Object.fromEntries(locations.map(([name,,,dx,dy]) => [name, {
    at: anchors[name], offset: [dx,dy], kind: "illustrated", major: true,
  }]));
  const passages = [], trails = [];
  function connect(from, to, tint, via) {
    const points = smooth([anchors[from], ...via, anchors[to]], 20);
    const width = tint === home ? 11 : tint === exile ? 6 : 4;
    const half = Math.floor(points.length/2);
    // One extra chevron identifies the homeward trail even in Ink.
    const tip = i => shape(arrow([points[i-1],points[i]], { tail: width, neck: width, head: width+16, length: 10 }), "roof", tint);
    trails.push(shape(ribbon(points,width), "roof", tint), tip(half), tint === home && tip(half+1));
    passages.push({ from, to, directed: true, via: points.slice(1,-1).map(p => p.map(Math.round)) });
  }
  function cut(from, to, reason) {
    passages.push({ from, to, directed: true, break: reason });
  }
  connect("Niani", "Outward crossing", exile, [[1164,609],[1109,578]]);
  connect("Outward crossing", "Djedeba", exile, [[967,462]]);
  connect("Djedeba", "Tabon", exile, [[791,401],[675,416]]);
  connect("Tabon", "Ghana", exile, [[443,341],[322,326]]);
  connect("Ghana", "Mema", exile, [[294,241],[431,218],[584,139],[690,117]]);
  connect("Mema", "Tabon", home, [[721,207],[637,267],[598,349]]);
  connect("Tabon", "Boure", home, [[416,528],[284,572]]);
  cut("Boure", "Sibi", "Helpers opens with a gathering of allies. The outline gives no road from Boure to the plain of Sibi.");
  cut("Sibi", "Krina", "Climax/Final Battle moves to Krina with Sumanguru’s advance. Sunjata’s march from camp goes untold.");
  connect("Krina", "Mount Koulikoro", flight, [[1156,281],[1165,211]]);
  cut("Mount Koulikoro", "Sosso", "Flight shifts to the retreat of the army. Sunjata next marches on Sosso from an unstated point.");
  connect("Sosso", "Ka-ba", home, [[769,786]]);
  connect("Ka-ba", "Home crossing", home, [[960,728]]);
  connect("Home crossing", "Niani", home, [[1082,679],[1154,667]]);
  connect("Sosso", "Sibi", flight, [[544,756],[463,751]]);

  function route(key, name, note, tint, rows) {
    const visits = rows.map(([id, place, label, section, note, target]) => ({
      id: key+"/"+id, place, label, note, locator: "Berkeley ORIAS · " + section, refs: [0],
      ...(target && { links: [{ label: "Compare the tellings", hash: "#sundiata-timeline?event=" + target }] }),
    }));
    return { name, note, refs: [0], tint, major: true, stops: visits.map(v => v.place), visits };
  }
  const tests = "More Tests", battle = "Climax/Final Battle";
  const routes = [
    route("exile","Sogolon and her children","Crossing and Tests · Two promises punctuate the search for shelter. One is to a hostile king, the other to a friend.",exile,[
      ["departure","Niani","Sogolon’s advice","Call to Adventure and Helpers/Amulet","Sassouma fears people may prefer Sunjata to her own son. Sogolon urges the family to leave."],
      ["niger","Outward crossing","Across the Niger","Crossing the Threshold","Sunjata and his half-brother Manding-Bory cross the Niger with Sogolon."],
      ["game","Djedeba","A king loses","Tests ¶1","Mansa Konkon loses at wori and still drives Sunjata out. The young guest promises the king he will return."],
      ["fran","Tabon","A friend’s promise","Tests ¶2","The exiles head west. The king allows a few days of rest. Sunjata promises to return for his friend Fran Kamara."],
      ["asylum","Ghana","Shelter at court","Tests ¶3","A merchant caravan takes the family to the king of Ghana. He grants asylum. The name here belongs to a court in the story."],
      ["market","Mema","The leaves for sale","Tests ¶¶3–4 and More Tests ¶1","Sogolon’s illness brings the family to Tounkara’s court. At the market Kolonkan sees merchants selling baobab leaves. They have news from home.","market"],
    ]),
    route("return","Sunjata and his army","More Tests to Return · Fran Kamara explains the return to Tabon. Gaps separate the campaign scenes where the narrative changes place.",home,[
      ["army","Mema","An army sets out",tests+" ¶¶2–3","Sunjata buries Sogolon in Mema and takes half the army with him.","burial"],
      ["tabon","Tabon","He keeps his word",tests+" ¶3","Sunjata aims first for Tabon because he promised to come back for Fran Kamara. Sosso Balla waits at the entrance to the pass.","tabon"],
      ["boure","Boure","An arrow caught",tests+" ¶4","In the valley Sunjata’s arrow fails. Sumanguru catches it in flight.","boure"],
      ["camp","Sibi","News at camp","Helpers","Nana Triban and Balla Fasseke reach the allies on the plain of Sibi. His sister can tell Sunjata how to overcome Sumanguru.","camp"],
      ["spur","Krina","An arrow strikes",battle,"The spur on the arrow grazes Sumanguru. He loses his powers and flees.","krina"],
      ["chase","Mount Koulikoro","End of the pursuit",battle,"Sunjata pursues his rival north. Sumanguru disappears into a cavern.","cavern"],
      ["sosso","Sosso","The siege","Flight","Sunjata marches on Sosso. His troops breach the walls and he orders the city destroyed."],
      ["allies","Ka-ba","Kingdoms returned","Return","Here beside the Niger Sunjata restores the kingdoms to their rulers. The later assembly takes place in Niani.","kaba"],
      ["niger","Home crossing","The army crosses","Return","The whole army crosses the Niger. Sunjata gives thanks for a safe crossing."],
      ["home","Niani","Rebuilding","Return and Elixir","Sunjata starts rebuilding the capital. A year later he gathers kings and princes here."],
    ]),
    route("escape","Nana Triban and Balla Fasseke","Helpers · The two arrive together before the final battle.",flight,[
      ["leave","Sosso","Escape","Helpers","Balla Fasseke helps Nana Triban escape after she learns Sumanguru’s secret."],
      ["arrive","Sibi","At the camp","Helpers","Sunjata rejoices that the bard who can preserve his deeds has returned.","camp"],
    ]),
    route("flight","Sumanguru","Climax/Final Battle · The pursuit and flight use the same stretch of road.",flight,[
      ["flee","Krina","Flight",battle,"Seeing a bird that foretells misfortune, Sumanguru flees the battle."],
      ["cave","Mount Koulikoro","The cavern",battle,"The pursuit ends at a cavern. Berkeley’s summary leaves Sumanguru hidden there.","cavern"],
    ]),
  ];
  // The two banks frame the illustrated crossings. Keep Mema beside the
  // river (Tests ¶3) and leave the plain around Sibi open (Helpers).
  const river = smooth([[760,-45],[786,36],[850,125],[942,233],[974,367],
    anchors["Outward crossing"],[1024,627],anchors["Home crossing"],[980,804],[956,915],[910,1005]],24)
    .map(point => point.map(Math.round));
  const banks = ribbon(river,48,38).map(point => point.map(Math.round));
  const coast = [
    [[-60,-45],[-60,1005],...banks.slice(river.length)],
    [[1460,-45],...banks.slice(0,river.length),[1460,1005]],
  ];
  // More Tests ¶¶3–4. Two shoulders flank the pass, then low ground
  // opens between the hills at Boure. The pursuit ends at the cavern.
  const ridges = [
    [[278,464],[335,452],[384,467],[439,453],[478,435]],
    [[568,485],[614,496],[688,485],[749,511]],
    [[1065,100],[1129,128],[1207,110],[1289,133],[1342,100]],
  ];
  const hills = [
    [[53,647],[90,623],[137,620],[209,566],[262,517]],
    [[236,655],[275,633],[314,620],[362,602],[403,564]],
  ];
  const pin = (x,y,r) => group(shape(ring(x,y,r,r,24),"roof",black),shape(ring(x,y,r-5,r-5,24),"interior",paper));
  const at = (name, part) => place(part, ...anchors[name]);
  function crag(x,y,s) {
    return place(group(
      shape([[-77,0],[-60,-12],[-33,-49],[-21,-40],[4,-78],[30,-35],[42,-44],[58,-23],[76,0]],"masonry","#d3ac72","diagonal"),
      shape([[4,-78],[7,-33],[-12,-12],[1,0],[48,0],[19,-48]],"foundation","#997149"),
      line([[-49,-4],[-33,-38],[-30,-25],[-24,-30],[-8,-10]],1)
    ),x,y,{scale:s});
  }
  const board = group(shape(box(-61,-108,122,57),"masonry",clay,"diagonal"),
    [-92,-67].map(y => times(5,i => shape(ring(-46+i*23,y,8,7),"interior",black))),
    [-92,-67].map(y => [0,2,4].map(i => shape(ring(-46+i*23,y,3,3),"interior",paper))));
  const leaf = group(
    line([[0,0],[0,-33]],2),
    [-72,-36,0,36,72].map(turn => place(group(
      shape([[0,0],[-9,-14],[-7,-32],[0,-42],[7,-32],[9,-14]],"roof","#598258"),
      line([[0,-1],[0,-36]],0.9,"wall",1.3)
    ),0,-33,{turn})));
  const wall = group(shape(box(-78,-77,156,48),"masonry",clay,"brick"),
    [-73,-31,31,73].map(x=>shape(box(x-10,-89,20,61),"masonry","#c38444")),
    shape([...arc(0,-54,14,15,180,360),[14,-29],[-14,-29]],"roof",black));
  const scene = group(
    nigerInset(paper,bank),
    // An open gate for asylum, unfinished walls at the return.
    at("Ghana",group(
      shape(box(-78,-56,105,30),"masonry",clay,"brick"),
      [-75,-19,21].map(x => shape([[x-10,-26],[x-6,-69],[x+6,-69],[x+10,-26]],"masonry","#b47940")),
      shape(box(-11,-53,24,27),"roof",black),
      shape(box(-15,-59,32,6),"masonry",paper)
    )),
    at("Niani",group(
      shape([[-16,-34],[-16,-57],[22,-57],[22,-72],[58,-72],[58,-49],[88,-49],[88,-34]],"masonry",clay,"brick"),
      shape(box(28,-56,15,22),"roof",black),
      times(3,i=>shape(box(59+i*10,-56,9,7),"masonry",clay))
    )),
    at("Tabon",group(crag(-135,45,.69),crag(89,86,.76))),
    at("Mount Koulikoro",group(crag(0,-10,1.03),cave(0,-14,{w:78,h:31,rim:clay,tint:black}))),
    at("Djedeba",board),
    at("Mema",place(leaf,129,-13)),
    at("Sosso",wall),
    at("Sibi",group(tent(-52,-18,{scale:2.1,stripe:clay}),tent(-108,-18,{scale:1.6,stripe:home}))),
    at("Boure",rider(-43,-29,{plain:true,scale:2.7,gait:"gallop"})),
    at("Krina",group(
      shape(arrow([[-10,-54],[84,-121]],{tail:4,neck:5,head:17,length:19}),"roof",black),
      shape([[-11,-52],[-16,-67],[4,-81],[9,-67],[21,-61],[3,-48]],"masonry",clay,"diagonal")
    )),
    trails,
    at("Tabon",group(shape(ring(0,0,37,37,40),"roof",home),
      shape(ring(0,0,29,29,40),"interior",paper))),
    locations.map(([name,x,y])=>pin(x,y,name==="Tabon"?18:11)),
    // A narrow trail leads away from home, a broader one returns.
    shape(box(26,877,879,49),"masonry",paper),
    shape(box(1012,877,345,49),"masonry",paper),
    shape(arrow([[63,901],[150,901]],{tail:6,neck:6,head:22,length:14}),"roof",exile),
    [447,465].map(x=>shape(arrow([[355,901],[x,901]],{tail:11,neck:11,head:27,length:14}),"roof",home)),
    shape(arrow([[673,901],[759,901]],{tail:4,neck:4,head:20,length:14}),"roof",flight),
  );
  const label = (x,y,size=20,kind="plain",angle=0) => [x,y,angle,size,kind];
  const titles = {
    "Berkeley · ORIAS":label(590,71,23,"plain"),
    "The Niger in West Africa":label(133,724,16),
    "Atlantic":label(70,851,16,"sea"),
    "Baobab leaves":label(1001,146,17),
    "A caravan":label(334,294,19,"plain",5),
    "The king offers asylum":label(167,390,17),
    "Wori":label(853,278,18),
    "The pass":label(655,543,18,"range"),
    "A promise to Fran Kamara":label(635,599,27,"warning"),
    "He comes back for his friend":label(635,638,19),
    "An arrow caught":label(139,493,18),
    "in the valley":label(139,517,17),
    "Niger":label(1028,312,23,"river",67),
    "The spur strikes":label(1221,449,17),
    "The chase":label(1082,246,17,"plain",-43),
    "The bard escapes":label(481,712,18),
    "The allies meet":label(347,692,17),
    "Kingdoms returned":label(874,667,17),
    "Rebuilding":label(1221,790,19),
    "Into exile":label(239,909,18),
    "Homeward":label(564,909,18),
    "Flight":label(830,909,18),
    "Gaps mark changes of scene":label(1174,908,18),
  };
  return {
    name:"Back to Tabon", sources, routes, anchors, passages, scene,
    note:"Which promise brings Sunjata back to Tabon? Follow the broad arrows from Mema. His first objective is the pass where he can rejoin Fran Kamara. Narrow arrows follow the family out of Niani. Nana Triban and Balla Fasseke escape from Sosso. The chase from Krina ends at the cavern.",
    limits:"Berkeley ORIAS, Sundiata Plot Summary. Only this summary supplies these journeys. Tabon lies west of Djedeba and the pursuit leads north. The main picture shows schematic positions, paths, buildings, objects and bends of the Niger. The pass at Tabon, the valley at Boure and Mount Koulikoro follow the story. Only the inset uses Natural Earth’s modern coast and river course. The two crossing marks distinguish occasions. The wori emblem gives no count of pits or stones. Ghana denotes the host court in the story.",
    geography:{chart:"land",sources:mapSources,climate:"none",allEstimated:true,cartouche:[242,69]},
    land:{coast,rivers:[river],ridges,hills},places:{settlements,titles},
  };
}
write("-land", roads);
