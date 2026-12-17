// Run from the repository root with node tools/generators/rizal.js [data/rizal].
// The three views share the order of Derbyshire’s two volumes.
const { join } = require("node:path");
const { readFileSync } = require("node:fs");
const { writeJSON, writeSheet } = require("../kit/write");
const { wood } = require("../kit/map");
const { tree } = require("../kit/tree");
const S = require("../kit/shapes");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { times, box, ring, smooth, rough, turned, round } = S;

const titles = ["Noli Me Tángere", "El Filibusterismo"];
const sources = [6737, 10676].map(n => `https://www.gutenberg.org/cache/epub/${n}/pg${n}.txt`);
// Spanish chapter anchors in the Sempau edition (1902) and the Gent edition (1891).
const spanish = (book, chapter) => {
  const n = book === 0 ? 47584 : 30903;
  return `https://www.gutenberg.org/cache/epub/${n}/pg${n}-images.html#ch${chapter}`;
};
// A visit identifies a scene even on the family tree, where the stop is a person.
function reading(id, name, note, scenes) {
  const visits = scenes.map(([slug, place, label, locator, detail, refs]) => ({
    id: id + "/" + slug, place, label, locator, note: detail, refs,
  }));
  return { name, note, refs: [...new Set(visits.flatMap(v => v.refs))], stops: visits.map(v => v.place), visits };
}
const common = {
  title: titles.join(" and "), author: "José Rizal", companion: "rizal",
  category: "Classical & mythic", preview: [0, 0, 1400, 960], sources,
};
// Route and visit references index the volume’s own bibliography.
function volume(index, limits, bibliography, routes) {
  const used = [...new Set(routes.flatMap(r => r.refs))].sort((a, b) => a - b);
  const local = entry => ({ ...entry, refs: entry.refs.map(i => used.indexOf(i)) });
  return {
    title: titles[index], limits, sources: used.map(i => bibliography[i]),
    routes: routes.map(r => ({ ...local(r), visits: r.visits.map(local) })),
  };
}
const books = (limits, routes, bibliography = sources) => titles.map((title, i) =>
  routes ? volume(i, limits[i], bibliography, routes[i]) : { title, limits: limits[i], sources, routes: [] });
const cite = (refs, locator, note) => ({ refs, locator, note });
const mark = (id, name, refs, locator, note) => ({
  id, name, books: refs.filter(i => i < titles.length).map(i => titles[i]), ...cite(refs, locator, note),
});

function waterline() {
  const bibliography = [...sources, spanish(0, 23), spanish(0, 61), spanish(1, 35), spanish(1, 39)];
  const spec = [];
  const put = m => spec.push(m);
  const text = (x, y, text, size, style = "label", tint) => put({ mark: "text", at: [x, y], text, size, style, tint });
  const draw = (points, tint = "ink", weight = 1, fill, extra) =>
    put({ mark: "shape", points: points.map(p => p.map(round)), tint, weight, fill, ...extra });
  const panel = (x, width, y, label, bottom) => {
    text(x + width / 2, y - 155, label, 15, "heading");
    // Break the water into separate pools. The paired depths are comparisons, never distances.
    const edge = times(69, i => [x + i * width / 68, y + 2.8 * Math.sin(i * 0.9)]);
    draw([...edge, [x + width, bottom], [x, bottom]], "blue", 1, "blue", { line: "none" });
    draw(edge, "teal", 3);
    for (const h of [8, 17]) draw(edge.map(([a, b]) => [a, b + h]), "teal", h === 8 ? 1.6 : 0.8);
    draw([[x, bottom], [x + width, bottom]], "teal", 1.2);
  };
  const card = (box, title, size, evidence, opts) =>
    put({ mark: "card", box, title, size, shape: "plain", ...evidence, ...opts });
  const arc = (from, via, to, tint, evidence) =>
    put({ mark: "link", bend: "arc", from, via, to, arrow: "end", tint, weight: 4.4, ...evidence });

  text(892, 87, "Ibarra dives to save the pilot.", 43, "title", "red");
  text(892, 136, "In the chase it is Elías who jumps.", 36);
  const top = 359, bottom = 765;
  panel(42, 478, top, "Noli 23 · The fish corral", 504);
  panel(542, 500, top, "Noli 61 · The chase", 504);
  panel(1064, 294, top, "Fili 3 · On the Tabo", 504);
  panel(42, 645, bottom, "Fili 35 · At the wedding", 894);
  panel(713, 645, bottom, "Fili 39 · The Pacific cliff", 894);

  // The second plunge takes the pilot outside the fence. The two arcs end together.
  const fishing = "Noli 23 · Fishing, L7712–7731";
  for (let i = 0; i < 5; i++) {
    const x = 59 + i * 12;
    draw([[x, 425], [x - 2, 316], [x + 1, 310], [x + 4, 316], [x + 4, 425]], "gold", 1.5, "gold");
  }
  draw(box(47, 324, 100, 7), "gold", 2, "gold",
    mark("fence", "The empty net", [0, 2], "Noli 23 · La pesca, León tests the enclosure",
      "After the net comes up empty, León feels the cayman with the pole. He can feel it moving against the bamboo. The pilot brings it up onto the platform. Its next leap takes them both outside the enclosure."));
  draw([[54, 336], [110, 416], [110, 336], [54, 416]], "ink", 1.2);
  card([64, 240, 142, 57], "The pilot", 23, mark("pilot", "The pilot and the rope", [0], "Noli 23 · Fishing",
    "The pilot dives inside the corral with a rope and gets the cayman onto the platform. It lashes its tail and pulls him back under, this time outside the fence."), { text: "Dragged under" });
  card([218, 240, 119, 57], "Ibarra", 26, mark("rescue", "Ibarra follows", [0, 2], fishing,
    "The watchers have just enough time to recognize Ibarra as he plunges in after the pilot. The young fisherman and his father follow when they see the blood."), { tint: "red", text: "Dives after him" });
  card([361, 240, 146, 57], "Both rise", 23, mark("surface", "The two men surface", [0, 2], fishing,
    "The two men come up clinging to the dead cayman. The crowd reaches out to pull them from the water."), { text: "With the cayman" });
  arc("pilot", [[168, 400], [288, 463], [403, 407]], [455, 307], "ink",
    mark("drag", "Beyond the corral", [0, 2], fishing, "The cayman carries the pilot off the platform. This is his second descent."));
  arc("rescue", [[302, 375], [353, 397], [388, 366]], [407, 307], "red",
    mark("dive", "The rescue dive", [0, 2], fishing, "Ibarra follows the pilot into the water. Both men reappear together. The curves show their order, with no measure of depth."));

  // Keep the name and the hull together. Only the leap reaches the lake.
  const pursuit = "Noli 61 · The Chase on the Lake, L18657–18661";
  draw([[559, 254], [585, 271], [776, 271], [817, 254], [789, 329], [758, 349], [618, 349], [589, 327], [559, 254]], "red", 4, "gold",
    mark("hull", "A change of course", [0, 3], "Noli 61 · La caza en el lago, the two pursuing boats",
      "Elías steers toward Binangonan. With a second boat coming from the Pasig, he turns toward Talim Island. Before leaping he checks that Ibarra can handle the craft."));
  draw([[566, 271], [589, 284], [779, 284], [809, 269]], "red", 1.6);
  card([600, 287, 174, 52], "Ibarra", 30, mark("aboard", "Ibarra in the banka", [0, 3], pursuit,
    "Elías clasps Ibarra’s hand. Ibarra is still lying in the bottom of the boat when Elías pushes it away with his foot."), { text: "Lies in the banka", tint: "red" });
  card([816, 236, 130, 54], "Elías", 29, mark("elias", "Elías lets go", [0, 3], pursuit,
    "The handclasp fixes both men’s positions at the instant before Elías leaps."), { text: "Leaps out" });
  arc([828, 295], [[903, 318]], [991, 416], "ink",
    mark("leap", "Only Elías jumps", [0, 3], "Noli 61 · The Chase on the Lake, last shots near shore",
      "The pursuers follow the swimmer whenever his head breaks the surface. Ibarra’s boat drifts away. Half an hour later one rower thinks he sees blood near shore. His companions give no clear answer."));
  text(722, 432, "The pursuers follow the swimmer.", 22);
  text(722, 468, "The boat drifts away.", 22, "caption");

  draw([[1081, 240], [1341, 240], [1341, 317], [1227, 317], [1200, 343], [1207, 317], [1081, 317], [1081, 240]], "violet", 2, "violet", { line: "dashed" });
  card([1087, 246, 248, 65], "Ibarra swam", 27, mark("captain", "The captain’s account", [1, 0],
    "Fili 3 · Legends, L1216–1225 · Noli 61, L18657–18661",
    "Ben-Zayb tries three names. The Tabo’s captain gives Ibarra’s on the authority of the pursuing officer. The captain reckons thirteen years have passed. The earlier scene has Elías jumping."), { text: "The officer’s version", tint: "violet" });
  text(1211, 418, "The captain repeats it", 22);
  text(1211, 451, "thirteen years later", 23, "caption", "violet");
  text(1211, 479, "by his reckoning.", 20, "caption");

  text(700, 563, "Who follows the lamp into the river?   Who sees the chest sink?", 30, "title");

  // The pomegranate lamp and the turning steel box are emblems at enlarged scale.
  const wedding = "Fili 35 · The Fiesta, L11861–11873";
  draw(box(53, 716, 144, 11), "gold", 2, "gold",
    mark("warning", "The warning from the street", [1, 4], "Fili 35 · La fiesta, the light on the azotea",
      "The porter has turned Basilio away. Outside, he points out the light to Isagani and warns him of the danger. Thinking of Paulita, Isagani gets inside. The narrative then turns to the guests and their mysterious note."));
  draw(box(54, 655, 142, 7), "gold", 1.5, "gold");
  for (let i = 0; i < 7; i++) draw(box(58 + i * 21, 662, 6, 54), "gold", 1.2, "gold");
  draw(box(59, 727, 16, 36), "gold", 1.5, "gold");
  draw(box(169, 727, 16, 36), "gold", 1.5, "gold");
  arc([207, 705], [[276, 703]], [333, 780], "ink",
    mark("figure", "The unnamed jumper", [1, 4], wedding, "The servants call out and rush to the terrace. Before anyone brings a light, the stranger goes over the balustrade."));
  arc([207, 661], [[363, 658]], [472, 779], "red",
    mark("throw", "The lamp goes first", [1, 4], wedding, "The lamp hits the river before the servants can even cry thief. Its bearer follows with a splash."));
  draw([[343, 645], [338, 631], [349, 639], [358, 627], [364, 640], [378, 633], [370, 648]], "gold", 2.4, "gold");
  draw(ring(358, 663, 30, 25, 24), "red", 2.4, "gold",
    mark("lamp", "Simoun’s lamp", [1], "Fili 33 · La Ultima Razón, L11195–11199",
      "Simoun opens the case for Basilio. The gold lamp looks like a split pomegranate with carnelians for seeds."));
  draw([[345, 643], [340, 659], [357, 682], [371, 661], [366, 642]], "red", 1.3, "paper");
  for (const [x, y] of [[349, 654], [360, 652], [354, 664], [364, 662], [358, 673]]) draw(ring(x, y, 4), "red", 2, "red");
  card([493, 645, 180, 90], "Isagani?", 27,
    mark("isagani", "Isagani’s clue", [1], "Fili 37 · The Mystery, L12297–12324",
      "The accounts disagree about who jumped. Isagani smiles and imagines how the supposed thief might have acted with time to think. His words give readers a clue that the guests lacked."), { text: "His smile in chapter 37", shape: "box", tint: "violet", line: "dashed" });
  text(365, 827, "First the lamp, then its bearer.", 27);
  text(365, 864, "The guests cannot agree on a name.", 22, "caption");

  const cliff = "Fili 39 · Conclusion, L12910–12932";
  const crag = rough([[714, 674], [922, 678], [914, 700], [888, 715], [878, 747], [911, 765]], { amp: 6, closed: false });
  draw([...crag, [714, 765]], "ink", 2, "ink");
  for (let i = 0; i < 8; i++) {
    const x = 750 + i * 19;
    draw([[x, 697], [x - 14, 714], [x - 17, 736], [x - 30, 754]], "ink", 1);
  }
  card([735, 630, 167, 39], "Florentino", 24, mark("priest", "Alone on the cliff", [1, 5], cliff,
    "After Simoun dies, Padre Florentino takes the steel chest down the stairs to the cliff where Isagani used to sit."));
  arc([931, 675], [[1053, 665]], [1180, 778], "red",
    mark("chest", "The steel chest", [1, 5], cliff, "The chest turns in the moonlight as it falls. Florentino sees spray and hears the splash. He waits, but nothing surfaces."));
  const lid = pts => turned(pts, 23, 1054, 666);
  draw(lid(box(1017, 644, 74, 46)), "ink", 2.8, "blue");
  draw(lid([[1017, 660], [1091, 660]]), "ink", 2.4);
  for (const x of [1025, 1077]) draw(lid(box(x, 644, 6, 46)), "ink", 1.3, "paper");
  draw(lid(box(1049, 656, 10, 12)), "ink", 1.5, "gold");
  text(1256, 700, "The steel chest", 23);
  card([762, 805, 546, 37], "Nothing comes back.", 27,
    mark("prayer", "After the splash", [1, 5], "Fili 39 · Conclusion, L12930–12942",
      "Florentino asks Nature to guard the wealth. He imagines God drawing it up if a worthy purpose calls for it. The prayer leaves that day in the future."),
    { tint: "ink" });
  text(1035, 864, "Florentino prays for a worthy use one day.", 22, "caption");
  draw([[321, 924], [397, 924]], "ink", 3.2);
  draw([[384, 918], [397, 924], [384, 930]], "ink", 2.8);
  text(535, 930, "Action in the scene", 19, "caption");
  draw(box(731, 914, 55, 19), "violet", 2, "violet", { line: "dashed" });
  text(929, 930, "Report or inference", 19, "caption", "violet");
  return {
    ...common, id: "rizal", sources: bibliography, name: "Who left the boat?",
    note: "Follow the solid arcs across each waterline. The dashed words belong to a report or a guess. Compare Ibarra’s two positions before opening the captain’s story. The scenes share a waterline for comparison only. Heights, depths and the shapes of objects are imagined. Line numbers follow Charles Derbyshire’s English texts, with Noli in the collated copy.",
    geography: { chart: "diagram", archetype: "board", cartouche: [230, 107], spec },
    books: books([
      "Noli 23 and 61 isolate the rescue and the leap. The arrows follow the two men at issue. The pilot’s first dive inside the corral precedes the struggle drawn here. The fisherman and his father enter later.",
      "Fili 3 repeats an officer’s story. Chapters 35 and 37 separate the act from the guesses. Chapter 39 ends with a prayer for a possible future use of the treasure.",
    ]),
  };
}

function householdReadings(p) {
  const estate = reading("estate", "A name in the family papers",
    "One family builds its fortune in San Diego. The signature in Ibarra’s desk tells Elías where his own family’s troubles began.", [
      ["merchant", p.pedro, "The owner of the warehouse", "Noli 50 and 54 · The fire and the signature", "Elías first tells the story without a name for the merchant who blamed his bookkeeper. In the study he finds Pedro’s name among the family papers.", [0, 2]],
      ["grave", p.saturnino, "A wall around a grave", "Noli 10 · The indigo grower", "The newcomer claims the dead Spaniard as his father and walls in the tomb. The story of the wood gives us the relationship. Linking that Spaniard to Pedro draws on the later disclosure.", [0]],
      ["partner", p.rafael, "The next generation", "Noli 10 and 6 · The settler’s son and the partnership", "Rafael grows up among the people cultivating land by his father’s methods. He and Tiago plan to join their businesses by marrying their children.", [0]],
      ["surname", p.ibarra, "A shorter name", "Noli 54 · Sorting the letters", "Ibarra asks Elías to pick out letters from his father. Answering a question about a signature, he explains that his family shortened Eibarramendia to Ibarra.", [0]],
      ["dagger", p.elias, "The weapon falls", "Noli 54 and 61 · Dagger and banka", "The pilot demands an accounting from the great-grandson, picks up a dagger and drops it. During the escape Ibarra offers restitution. Elías declines to go abroad with him and draws pursuit away.", [0]],
    ]);
  const twins = reading("twins", "The inheritance Elías gives up",
    "Two inquiries into the same family history cost a laborer his freedom and his children their home.", [
      ["fire", p.clerk, "A public sentence", "Noli 50 · The warehouse", "The bookkeeper loses his standing after the fire. The man who comes back to his wife from the public whipping can no longer support her and their son.", [0, 2]],
      ["flight", p.grandmother, "A second flight", "Noli 50 · The sentence after childbirth", "After her husband dies she is punished in turn. She takes the two surviving sons into another province where they live from the woods.", [0, 2]],
      ["brother", p.balat, "The elder brother", "Noli 50 · The cotton tree", "The elder boy becomes an outlaw. The authorities display parts of his body in different towns, placing his head where his mother can see it.", [0, 2]],
      ["records", p.servant, "A search of the records", "Noli 50 · The proposal in Tayabas", "The younger brother finds his mother dead, flees and builds up savings as a laborer. Asking for a bride means bringing his family history to light.", [0, 2]],
      ["land", p.landowner, "Two uses of wealth", "Noli 50 · Prison and inheritance", "The young woman’s father has her suitor prosecuted. His wealth later gives their twins a comfortable youth and the prospect of farming together.", [0, 2]],
      ["truth", p.elias, "The servant testifies", "Noli 50 · The dispute over money", "A relative forces an old servant to give evidence. Elías learns he has mistreated his own father and renounces the fortune. The twins leave with their father.", [0, 2]],
      ["sister", p.twin, "A lost future", "Noli 50 · The description from Kalamba", "Her fiancé marries someone else. Months after his sister disappears Elías hears about a body found after a flood. He recognizes her from the description. The cause of death remains uncertain.", [0, 2]],
    ]);
  const match = reading("match", "Who can promise María Clara?",
    "A business alliance, a substitute suitor and two letters give different answers to the question of who decides the marriage.", [
      ["promise", p.tiago, "The fathers agree", "Noli 6 · Two families plan ahead", "Tiago and Rafael intend their children to marry. The proposal brings property as well as affection into the story.", [0]],
      ["letter", p.ibarra, "The parting letter", "Noli 7 · On the azotea", "During their reunion María Clara recalls what he wrote on leaving for Europe. The letter she has kept is later used against him.", [0]],
      ["veto", p.damaso, "A godfather intervenes", "Noli 36 · Tiago brings news", "Tiago reports that the friar has ordered him to break off the engagement after the confrontation at the dinner.", [0]],
      ["rival", p.linares, "A second proposal", "Noli 43 and 60 · The introduction and Tiago’s guests", "A letter of introduction puts Linares in Dámaso’s hands. By the party in Manila Tiago already speaks of the new prospect as his future son-in-law.", [0]],
      ["papers", p.pia, "Papers from before the birth", "Noli 60 · The exchange", "To secure the two letters in her mother’s hand, María has surrendered the one written by Ibarra. She tells him that she has two living fathers.", [0]],
      ["choice", p.maria, "A refusal", "Noli 62 and Epilogue · Convent or death", "Believing Ibarra dead, she presses her godfather to break the new engagement. The epilogue leaves her behind the walls of St. Clara and places Linares in Paco cemetery.", [0]],
    ]);
  const locket = reading("locket", "From Tiago’s gift to Simoun’s holster",
    "A jewel outlives the marriage plans. Each transfer puts a different price on it.", [
      ["gift", p.tiago, "A feast-day present", "Noli 27 · Tiago arrives in San Diego", "He gives his daughter a diamond and emerald locket with a supposed splinter from Saint Peter’s boat inside.", [0, 4]],
      ["basket", p.maria, "In the plaza", "Noli 27 · Iday tells the story", "After hearing why the crowd keeps its distance from a man with leprosy, she drops her new locket in his basket. Her friends question the use of such a gift.", [0, 4]],
      ["care", p.patient, "Payment for treatment", "Fili 4 · The history of the remaining jewel", "The sequel explains that the man gives the jewel to the student who treats him. The transfer happens outside the earlier scene.", [1, 3]],
      ["pledge", p.basilio, "A lover’s gift", "Fili 4 · Counting the ransom money", "Basilio gives it to Juli. She feels she must consult him before she can sell it, even with only half her father’s ransom in hand.", [1, 3]],
      ["service", p.juli, "A different pledge", "Fili 4 and 8 · The loan and the packing", "She commits her own labor for the missing money. As she packs to leave home on Christmas morning her hand touches the locket.", [1, 3]],
      ["offer", p.tales, "An interrupted consultation", "Fili 10 · Sinang remembers the jewel", "Simoun offers as much as five hundred pesos. Tales starts for town to consult Juli but turns aside when he sees the men on the disputed land.", [1]],
      ["exchange", p.ibarra, "What Simoun finds", "Fili 10 · The empty holster", "In place of his revolver the jeweler finds the locket and a signed note. Telesforo Juan de Dios says he needs the weapon to join the outlaws.", [1]],
    ]);
  const clearing = reading("clearing", "The field meant for Tales’s children",
    "The household pays in work, legal fees, military service and a ransom. Only at the rocks do we learn who the soldier is.", [
      ["brooms", p.selo, "The old woodcutter", "Noli 63 and Fili 4 · The brooms", "The sequel recalls the grandfather who made brooms when Basilio was a boy. Now he helps his son clear land and advises paying the small first rent.", [0, 1, 3]],
      ["labor", p.wife, "The cost of clearing", "Fili 4 · Illness in the family", "The entire household falls ill. Tales’s wife dies before the crop that brings the first claim from a religious corporation.", [1, 3]],
      ["child", p.lucia, "An elder daughter", "Fili 4 · Tales answers the governor", "Lucía dies with her mother. Tales says anyone claiming the ground must first make a sacrifice equal to theirs.", [1, 3]],
      ["fees", p.tales, "A lawsuit consumes the savings", "Fili 4 · The appeal and the draft", "The court finds for the friars. Tales appeals and needs money for lawyers. When Tano is conscripted his father declines to buy a substitute.", [1, 3]],
      ["juli", p.juli, "A daughter goes into service", "Fili 4, 23 and 30 · Ransom and petition", "Juli borrows against her labor to redeem her father. Basilio later redeems her. Trying to help him in turn after his arrest, she enters the convento with Sister Bali.", [1, 3]],
      ["spear", p.selo, "The hunting spear", "Fili 30 · The morning after the fall", "After the whispered news of a girl’s fatal fall and an old man’s fruitless search for the officials, Selo leaves his village carrying his spear.", [1]],
      ["carolino", p.tano, "Recognition on the rocks", "Fili 38 · Two men above the road", "Carolino fires at a familiar rifleman. A second man raises a spear and falls under the guards’ fire. Only then does the narrator name the soldier as Tano and the old man as Selo. The first man remains unnamed.", [1, 5]],
    ]);
  const wedding = reading("wedding", "The choice of a husband",
    "Paulita’s change of mind brings her former suitor to the street outside the feast. His uncle hears the last confession.", [
      ["search", p.victorina, "A request from Paulita’s aunt", "Fili 24 · The white horses", "Victorina asks Isagani if he has found her missing husband and sounds him out about Juanito. The husband is hidden in the very household to which Isagani belongs.", [1]],
      ["choice", p.paulita, "A change of heart", "Fili 32 · After the arrests", "Isagani’s willingness to share the fate of his fellow students counts against him. Paulita begins to prefer Juanito’s family connections and his talent for avoiding trouble.", [1]],
      ["carriage", p.juanito, "The wedding procession", "Fili 34 · Traffic near the Bridge of Spain", "Basilio recognizes the veiled bride beside Juanito. He remembers the preparations in Tiago’s former house and starts to understand where Simoun means to take the lamp.", [1]],
      ["warning", p.basilio, "A warning outside", "Fili 35 · The porter and the balcony", "Turned back at the door, Basilio encounters his friend outside. He tells him that the house can blow up at any moment.", [1]],
      ["guess", p.isagani, "What a thief might think", "Fili 35 and 37 · The unnamed figure and the conversation", "The wedding scene leaves the lamp bearer unnamed. Isagani later speculates about what the thief might have done given time to think. He leaves to rejoin his uncle.", [1]],
      ["rock", p.florentino, "A familiar rock", "Fili 39 · The last journey of the chest", "After hearing Simoun’s story and finding him dead, the priest takes the fortune to the cliff where his nephew used to sit. He casts it into the sea.", [1]],
    ]);
  const wages = reading("wages", "Which brother will study medicine?",
    "Basilio wants to earn enough to send his brother to school. Follow the family’s money and see who gets to study.", [
      ["charge", p.crispin, "An impossible sum", "Noli 15 · Counting in the belfry", "Crispín asks his brother to pay for the coins he is accused of stealing. They are worth thirty-two pesos. After fines Basilio expects only two pesos for the month.", [0]],
      ["peso", p.gamester, "A claim on the wages", "Noli 16 · The gamecock", "Ready to leave without seeing the boys, their father pauses when Sisa mentions Basilio’s expected pay. He asks her to keep a peso for him.", [0]],
      ["supper", p.sisa, "Three fish for two", "Noli 16–17 · Supper and a wound", "After her husband eats the first meal she divides three fish between the two absent boys. Only one comes back, with a wound to his head.", [0]],
      ["plans", p.basilio, "A herdsman and a physician", "Noli 17 · Plans for a new life", "Basilio wants to leave the belfry and work for Ibarra. In his imagined future his wages will support Crispín’s education in Manila. His brother might become a doctor.", [0]],
      ["escort", p.lucia, "A borrowed arm", "Noli 63 · The mountain bridge", "Lucía, the broom maker’s granddaughter, supports Basilio as he sets out to find his family. He promises the children he will bring Crispín back to play.", [0]],
      ["place", p.tiago, "A place in Manila", "Fili 6 · A carriage glimpsed in the street", "Basilio recognizes Tiago and Isabel and finds his way to the house. Tiago offers no wages but lets him study. The boy who meant to pay for his brother’s schooling will himself study medicine.", [1]],
    ]);
  const students = reading("students", "Who has a protector?",
    "Two suitors disagree over how to secure the academy. After the arrests, family connections matter more than ever.", [
      ["list", p.basilio, "A name to remember", "Fili 11 · The meeting at Los Baños", "The secretary names Basilio among the supporters of the language academy. Irene repeats hearsay about his family and the Civil Guard. The General wants his name noted.", [1]],
      ["friends", p.juanito, "An offer of influence", "Fili 14 · Seeking a way to Custodio", "Juanito proposes approaching Pepay, the dancer. When Isagani objects he also offers a connection to the lawyer’s seamstress.", [1]],
      ["pasta", p.isagani, "A schoolmate of his uncle", "Fili 14–15 and 22 · Pasta’s office and the theater", "Isagani prefers to ask the lawyer in person. He gets no help. When Makaraig announces that the students will merely collect the dues, Isagani rises without speaking.", [1]],
      ["will", p.tiago, "A lost patron", "Fili 26 and 29 · The arrest and the will", "Basilio is arrested while seeking a loan from Makaraig. Tiago’s will removes even a small legacy to him. Irene, the executor, announces that he has restored the twenty-five pesos.", [1]],
      ["arrival", p.florentino, "An uncle arrives late", "Fili 31 · The students are released", "Relatives intercede. Florentino reaches Manila a week after the trouble, and his nephew is the last of the group to be freed. Basilio remains in custody.", [1]],
      ["decision", p.paulita, "What it costs his nephew", "Fili 32 · Comparing the suitors", "Paulita now counts Isagani’s decision to share the students’ danger against him. His provincial origins and his priestly uncle look less attractive to her than Juanito’s prospects.", [1]],
    ]);
  return [[estate, twins, match, wages], [locket, clearing, students, wedding]];
}

// A single pair of letters distinguishes four different ties to María Clara.
// Set the two families beside each other at the hinge of Tiago’s household.
function households() {
  const bibliography = [...sources, spanish(0, 50), spanish(1, 4), spanish(0, 27), spanish(1, 38)];
  const rows = [268, 426, 550, 696, 858, 71, 152];
  const t = tree({ rows, gap: 8, couple: 28 });
  const xs = {};
  function person(id, row, x, name, epithet, house, evidence, extra) {
    xs[id] = x;
    t.person(id, row, name, epithet, { house, w: 150, h: 56, size: 16, ...evidence, ...extra });
  }
  function tie(from, to, kind, label, note, extra) {
    t.link(from, to, kind, { label, note, pinLabel: true, curve: 0, ...extra });
  }
  const main = { w: 196, h: 64, solid: true, major: true, size: 18 };
  const noli = (l, n) => cite([0], "Noli " + l, n);
  const fili = (l, n) => cite([1], "Fili " + l, n);

  person("pedro", 5, 146, "Pedro Eibarramendia", "The long surname", "ibarra",
    noli("54 · The signatures in the desk", "Crisóstomo names his Basque great-grandfather and explains why the family shortened its name. Elías identifies Pedro as the merchant who accused his own grandfather."), { w: 204 });
  person("rafael-mother", 5, 352, "Rafael’s mother", "From Manila", "ibarra",
    noli("10 · The marriage of Saturnino", "The account of the settlement names Saturnino’s son and grandson, but identifies his wife only by her city."));
  person("timoteo", 5, 917, "Don Timoteo", "The merchant", "pelaez",
    fili("32, 34 and 35 · Juanito’s father and the reception", "The merchant prepares Tiago’s former house for his son’s wedding. After much waiting he goes downstairs with Juanito to receive the Captain-General."));
  person("florentino-mother", 5, 1274, "The priest’s mother", "A vow and a fortune", "florentino",
    fili("2 · The priest’s first mass", "She compels her son to enter the seminary despite his objections. He loses the woman he loves and inherits his mother’s fortune."), { w: 174 });
  person("saturnino", 6, 146, "Saturnino", "The indigo grower", "ibarra",
    noli("10 · The account of the wood", "He says he is the son of the Spaniard found hanging from the balete. He walls in the grave and later marries a woman from Manila. Their son is Rafael."));
  person("tiburcio", 6, 332, "Don Tiburcio", "The doctor", "espadana",
    cite([0, 1], "Noli 42 · The Spanish administrator · Fili 24, the search", "The Espadañas pay the passage of his nephew from Madrid. By the time Victorina is asking Isagani to track down her husband, Tiburcio is hiding in the home of Isagani’s uncle."));
  person("victorina", 6, 533, "Doña Victorina", "Paulita’s aunt", "espadana",
    cite([0, 1], "Noli 42 · The Espadañas · Fili 1, 24 and 35", "She once hoped to have Linares manage her property. She now quizzes Isagani about Juanito and later escorts Paulita and Juanito into their wedding reception."));
  person("paulita", 6, 719, "Paulita Gómez", "The bride", "espadana",
    fili("24 and 32 · The carriage and the choice", "After the theater she can still laugh away Isagani’s fears about Juanito. When Isagani gives himself up alongside his fellow students, she decides she prefers a man who knows how to get on in Manila."));
  person("juanito", 6, 917, "Juanito Peláez", "Isagani’s rival", "pelaez",
    fili("32, 34 and 35 · The wedding", "Don Timoteo’s son mocks Isagani’s decision to share the students’ fate. Basilio sees Juanito beside Paulita in the wedding carriage."));
  person("isagani", 6, 1095, "Isagani", "The former suitor", "florentino",
    fili("35 and 37 · The balcony and the supposed thief", "Basilio finds him watching the bride on the groom’s arm. Later Isagani imagines a different choice for the supposed thief and takes leave of his hosts to return to his uncle."));
  person("florentino", 6, 1274, "Padre Florentino", "Isagani’s uncle", "florentino",
    fili("2 and 39 · Adoption and confession", "He adopts his nephew at his Pacific estate. Stories of the boy’s birth differ. At the end he hears Simoun’s real name, then takes the chest to a rock where Isagani used to sit."), { w: 166 });

  person("rafael", 0, 146, "Rafael Ibarra", "The business partner", "ibarra",
    noli("2 and 6 · L2448–2454, L3461–3475", "Ibarra bows when asked whether Rafael was his father. Rafael and Tiago had planned a marriage and a business partnership together."));
  person("linares", 0, 315, "Linares", "The new suitor", "espadana",
    noli("42, 43, 60, 62 and Epilogue · From Madrid to Paco", "Tiburcio’s nephew brings a letter to Dámaso. Tiago speaks of him as a son-in-law, but María refuses the match. The epilogue places Linares in Paco cemetery."), { w: 135, aliases: ["Alfonso Linares"] });
  person("isabel", 0, 472, "Isabel", "The aunt", "tiago",
    noli("6 · L3402–3429", "Her niece María Clara grows up in her care after Pía dies."));
  person("damaso", 0, 635, "Padre Dámaso", "The godfather", "tiago",
    cite([0, 1], "Noli 6, 60 and 62 · Fili, Derbyshire’s introduction, L140–148",
      "Dámaso stands sponsor at the baptism. He calls María his daughter in prayer, and she thanks him as her godfather. Derbyshire’s introduction to the sequel names him as her biological father."), { solid: true });
  person("pia", 0, 802, "Pía Alba", "The letter writer", "tiago",
    noli("6 and 60 · L3402–3429, L18337–18359", "Pía dies after María Clara’s birth. Two letters she wrote before it return to her daughter years later."));
  person("tiago", 0, 982, "Capitan Tiago", "The public father", "tiago",
    cite([0, 1], "Noli 6 and 36 · Fili 6, L1940–1951", "He and Rafael agree on the match. Later Tiago reports Dámaso’s order to break it off. The day María enters the nunnery, Tiago takes Basilio into his service."), { solid: true, aliases: ["Don Santiago de los Santos"] });
  person("sisa", 0, 1148, "Sisa", "Waits for both sons", "sisa",
    noli("15–17 · The Sacristans to Basilio", "The boys’ work in the belfry leaves Sisa waiting for two children. Only Basilio comes home."));

  person("gamester", 0, 1301, "Sisa’s husband", "The gambler", "sisa",
    noli("16–17 · The missing supper", "He eats the meal Sisa saved for their sons and asks her to keep a peso for him. Basilio’s vision of a new life for his family leaves his father out."), { w: 130, size: 15 });
  person("ibarra", 1, 146, "Crisóstomo Ibarra", "Later called Simoun", "ibarra",
    cite([0, 1], "Noli 2 and 61 · Fili 7 and 39, L12714–12726",
      "Basilio recognizes Simoun as the man who dug his mother’s grave, but he still wonders which stranger was Ibarra. The confession to Florentino brings together the return from Europe, the lost marriage and the friend who made escape possible."), {
      ...main, aliases: ["Juan Crisostomo Ibarra", "Simoun"],
      forms: [{ name: "Simoun", kind: "alias", certainty: "inferred", refs: [1], context: "The jeweler’s confession in chapter 39 completes the parallel." }],
    });
  person("maria", 1, 575, "María Clara", "Two living fathers", "tiago",
    noli("60 · María Clara Weds, L18337–18359", "She gives up Ibarra’s letter to recover two written by her mother. She speaks of two fathers without naming both. Her explanation leaves open what she could have foreseen about the use of his letter."), main);
  person("patient", 1, 801, "The man in the plaza", "Basilio’s patient", undefined,
    cite([0, 1, 4, 3], "Noli 27 · The basket · Fili 4, the locket", "Iday describes how the town keeps the man with leprosy at a distance. María Clara puts a jewel in his basket. Only the sequel explains how it came into Basilio’s hands."), { w: 176 });
  person("basilio", 1, 1008, "Basilio", "Student of medicine", "sisa",
    cite([0, 1], "Noli 17 and 63 · Fili 6–7, 23", "He returns alone to Sisa. Years later he works for Tiago, studies medicine and helps Juli out of service. At his mother’s grave he sees Simoun."), main);
  person("crispin", 1, 1254, "Crispín", "Held in the belfry", "sisa",
    noli("15 and 17 · L5292–5307, L5550–5560", "He faces an accusation of theft. His brother arrives home bleeding and without him."));

  person("elias", 4, 146, "Elías", "The leap", "elias",
    noli("61 · L18657–18661", "Elías takes Ibarra’s hand, then pushes the boat away from him as he jumps. Ibarra lies on the bottom."));
  const family = (episode, note) => cite([0, 2], "Noli 50 · " + episode, note);
  person("twin", 4, 339, "Elías’s twin", "The lost match", "elias",
    family("The search after the flood", "Educated at Concordia, she expects to marry when the twins inherit. After the court inquiry her former suitor marries another. Elías identifies a body by descriptions he hears months after she disappears."));
  person("balat", 3, 139, "Bálat", "The elder son", "elias",
    family("The basket in the tree", "He remembers a happier childhood before the family fled Manila. He takes to banditry. After his execution his brother finds their mother dead beneath a tree where the authorities displayed his head."));
  person("infant", 3, 319, "The infant", "Born in hiding", "elias",
    family("Flight from Manila", "Elías distinguishes the child who dies in the mountains from the younger brother born after the bookkeeper’s death. Two sons survive to leave the province with their mother."));
  person("servant", 3, 504, "The old servant", "The twins’ father", "elias",
    family("A request for marriage", "He finds work in Tayabas. A search of the records brings his past to light when he asks to marry. He goes to prison, then lives among his own children as a servant until a relative calls him to testify."));
  person("mother", 3, 710, "The twins’ mother", "From Tayabas", "elias",
    family("The secret birth", "Her father has the man she loves prosecuted. She gives birth to twins and dies while they are still very young. The children are brought up to believe their father dead."), { w: 170 });
  person("clerk", 2, 139, "The bookkeeper", "Accused in Manila", "elias",
    family("The warehouse fire", "Elías says no one knew how the fire started. His grandfather denies the charge, survives a public flogging and takes refuge in the mountains with his family."));
  person("grandmother", 2, 347, "His wife", "Mother of three", "elias",
    family("The second sentence", "Denied work while her husband is recovering, she has to support him and their son. After his death the authorities wait until she has given birth to have her flogged."));
  person("landowner", 2, 710, "The landowner", "Maternal grandfather", "elias",
    family("The inheritance", "The same grandfather who has the twins’ father prosecuted leaves the children an estate. The twins return to farm it together after their schooling."));
  person("selo", 2, 1071, "Tandang Selo", "The woodcutter", "tales",
    fili("4 and 38 · L1258–1274, L12525–12531", "Selo helps clear the land. Much later a soldier recognizes his grandfather in a dying man on a rock."));
  person("tales", 3, 1071, "Cabesang Tales", "Telesforo", "tales",
    fili("4 · L1258–1325, 10 · The note and 36 · The robbers’ disclosures", "The first successful crop brings a rent demand of twenty or thirty pesos. A later one brings a demand for fifty. The family moves into a wooden house in Sagpang. The report in chapter 36 identifies Tales as Matanglawin."), { ...main, aliases: ["Telesforo Juan de Dios", "Matanglawin"] });
  person("wife", 3, 1281, "Tales’s wife", "Dies in the clearing", "tales",
    cite([1, 3], "Fili 4 · The first clearing and the confiscated gun", "She dies with Lucía before the first harvest. Challenged about his patrols, Tales tells Selo that every stalk of cane stands for one of his wife’s bones."));
  person("juli", 4, 908, "Juli", "Juliana", "tales",
    fili("4, 6 and 23 · L1564–1578, L2076–2078, L8120–8123", "She agrees to begin work on Christmas to repay a loan. Basilio imagines their marriage and later buys her freedom from service."), { solid: true, aliases: ["Juliana"] });
  person("lucia", 4, 1096, "Lucía", "The eldest daughter", "tales",
    fili("4 · L1258–1274", "Lucía dies along with her mother while the family clears and cultivates the land."));
  person("tano", 4, 1281, "Tano", "The soldier Carolino", "tales",
    cite([1, 5], "Fili 38 · L12525–12531", "The account names the soldier Carolino as Tales’s son Tano as he recognizes his dying grandfather."),
    { aliases: ["Carolino"], forms: [{ name: "Carolino", kind: "alias", context: "Fili 38 reveals the soldier’s name.", refs: [1] }] });

  t.marry("pia", "tiago", [], { note: "Noli 6 · Pía and Tiago marry and acquire property at San Diego." });
  t.marry("sisa", "gamester", ["basilio", "crispin"], { busY: 360, note: "Noli 16–17 · Sisa saves supper for both boys. Their father eats it before Basilio returns alone." });
  t.marry("tiburcio", "victorina", [], { note: "Noli 42 · The couple arranges passage for Linares." });
  t.marry("paulita", "juanito", [], { note: "Fili 34–35 · Basilio recognizes Paulita in the wedding carriage. Victorina accompanies the couple into the reception." });
  t.marry("clerk", "grandmother", ["balat", "infant", "servant"], { busY: 620, note: "Noli 50 · The couple have one son when the warehouse burns. A second child dies in hiding. The last is born after the father’s death." });
  t.marry("servant", "mother", ["elias", "twin"], { kind: "liaison", busY: 756, note: "Noli 50 · The proposal brings prosecution. Their children are twins." });
  t.marry("tales", "wife", ["juli", "lucia", "tano"], { busY: 780, note: "Fili 4 · Both parents and all three children help clear the land. Fili 38 confirms Tano’s identity." });
  const quiet = { pinLabel: false };
  tie("landowner", "mother", "parent", "Father", "Noli 50 · Her wealthy father intervenes when her suitor’s history becomes known.");
  tie("pedro", "saturnino", "parent", "Claimed descent", "Noli 10 and 54 · Matching the unnamed Spaniard to Pedro depends on the two accounts of the family.", { ...quiet, certainty: "inferred" });
  t.marry("saturnino", "rafael-mother", ["rafael"], { busY: 213, note: "Noli 10 · Saturnino marries a woman from Manila. Rafael is their son." });
  tie("timoteo", "juanito", "parent", "Father", "Fili 32 · Paulita weighs Juanito’s family prospects.", quiet);
  tie("florentino-mother", "florentino", "parent", "Mother", "Fili 2 · He resists his mother’s choice of a profession.", quiet);
  tie("tiburcio", "linares", "kin", "Nephew", "Noli 42 · The doctor recalls a nephew studying law in Madrid.");
  tie("victorina", "paulita", "kin", "Niece", "Fili 1 · Victorina accompanies her niece.", quiet);
  tie("isagani", "paulita", "bond", "Former sweethearts", "Fili 24 and 32 · The conversation after the theater precedes the change in her affections.", { via: [[1051, 212], [759, 212]] });
  tie("florentino", "isagani", "adoptive", "Adopts", "Fili 2 · The priest adopts his nephew on his estate.", quiet);
  tie("linares", "maria", "bond", "Proposed match", "Noli 60 and 62 · Tiago expects the alliance. María Clara refuses it.");
  tie("maria", "patient", "bond", "Gives locket", "Noli 27 · María places her father’s gift in the basket.", quiet);
  tie("patient", "basilio", "bond", "Pays in kind", "Fili 4 · He gives the locket to Basilio for treating him.", quiet);
  tie("rafael", "ibarra", "parent", "Father", "Noli 2 · Ibarra answers the officer’s question with a bow.");
  tie("isabel", "maria", "foster", "Aunt and carer", "Noli 6 · Isabel raises her niece.");
  tie("damaso", "maria", "secret-parent", "Father in the letters", "Noli 60 and 62 · Derbyshire names Dámaso in his introduction to Fili, L140–148.", { certainty: "inferred" });
  tie("pia", "maria", "parent", "Mother", "Noli 6 · Pía dies after the birth.");
  tie("tiago", "maria", "bond", "Acknowledges her", "Noli 6 · Tiago promises his daughter to Rafael’s son.", { dotted: true });
  tie("tiago", "basilio", "bond", "Employs", "Fili 6 · Tiago admits Basilio to his household and allows him to study.", { via: [[957, 348]] });
  tie("ibarra", "maria", "bond", "Broken betrothal", "Noli 6 and 36 · The fathers agree, then Dámaso intervenes.");
  tie("elias", "ibarra", "bond", "Protects", "Noli 61 · Elías leaps away from Ibarra’s boat.", { via: [[39, 810], [39, 487]] });
  tie("basilio", "juli", "bond", "Hopes to marry", "Fili 6 · Basilio imagines the future after graduation.", { via: [[871, 694]] });
  tie("selo", "tales", "parent", "Father", "Fili 4 · Selo helps his son cultivate the land.");
  // Keep Elías’s rescue outside the two lines of descent.
  const { nodes, edges, unions } = t.layout();
  const cohorts = [2, 3, 3, 2, 3, 0, 3];
  const elders = new Set(["saturnino", "rafael-mother", "florentino-mother", "selo", "clerk", "grandmother", "landowner"]);
  const carers = new Set(["tiburcio", "victorina", "timoteo", "florentino"]);
  for (const node of nodes) {
    node.at[0] = xs[node.id];
    const cohort = elders.has(node.id) ? 1 : carers.has(node.id) ? 2 : cohorts[node.generation];
    node.generation = node.eraOrder = cohort;
  }
  for (const u of unions) {
    const [a, b] = u.partners.map(id => nodes.find(n => n.id === id));
    if (a.id === "saturnino") { u.at = [239, 119]; continue; }
    u.at[0] = (a.at[0] + a.w / 2 + b.at[0] - b.w / 2) / 2;
  }
  const routes = householdReadings(Object.fromEntries(nodes.map(n => [n.id, n.name])));
  const marks = [];
  const ink = (pts, weight = 1, fill, stroke = "trim") => marks.push({
    path: "M" + pts.map(p => p.map(round).join(" ")).join("L") + (fill ? "Z" : ""), stroke, weight, fill,
  });
  const words = (x, y, text, size, italic = false) => marks.push({ text, at: [x, y], size, italic });
  words(639, 780, "The price of a secret   ·   Noli 60", 19);
  const page = (x, y, a) => {
    const pose = pts => turned(pts.map(([px, py]) => [x + (px - x) * 0.46, y + (py - y) * 0.46]), a, x, y);
    ink(pose(box(x - 60, y - 69, 120, 138)), 2, "card");
    for (let i = 0; i < 7; i++) {
      const start = x - 45 + (i === 0 ? 15 : 0);
      ink(pose(times(i === 6 ? 10 : 18, j => [start + j * 4.5, y - 43 + i * 12 + Math.sin(2 * j + i) * 1.6])), 1.3);
    }
    ink(pose([[x - 10, y + 45], [x + 4, y + 49], [x + 10, y + 40], [x + 18, y + 44], [x + 40, y + 42]]), 1.9);
  };
  page(522, 830, -9);
  page(717, 830, -12);
  page(761, 830, 9);
  ink([[578, 831], [661, 831]], 2);
  ink([[594, 823], [578, 831], [594, 839]], 2);
  ink([[645, 823], [661, 831], [645, 839]], 2);
  words(522, 888, "Ibarra’s letter", 17);
  words(739, 888, "Two letters from Pía", 17);
  words(522, 907, "She gives it up.", 15, true);
  words(739, 907, "She gets them back.", 15, true);
  return {
    ...common, id: "rizal-kin", sources: bibliography, name: "María Clara’s two fathers",
    note: "Read the lines into María Clara separately. Pía’s husband arranges her marriage. Her godfather blocks it. The letter exchange hints at the second father, whom Derbyshire names in his introduction to the sequel. Ibarra and Simoun share one card in light of the final confession. The letter shapes are imagined. Read down from the bookkeeper to Elías and from Selo to Juli and Tano. The line at the left returns from Elías to Ibarra’s boat. The row above Linares follows two marriages linked by Victorina. The two short bonds on either side of the man in the plaza trace a locket.",
    geography: {
      chart: "genealogy", cartouche: [700, 52], subtitle: "Two letters and a broken match",
      houses: [
        { id: "ibarra", name: "Ibarra", color: "#31566f" }, { id: "tiago", name: "Tiago’s household", color: "#8b3e31" },
        { id: "elias", name: "Elías’s family", color: "#77502c" }, { id: "espadana", name: "The Espadañas", color: "#764b60" },
        { id: "pelaez", name: "Peláez", color: "#495239" }, { id: "florentino", name: "Florentino’s household", color: "#4d4f81" },
        { id: "sisa", name: "Sisa and her sons", color: "#286159" }, { id: "tales", name: "Selo’s family", color: "#70467a" },
      ],
      nodes, edges, unions,
      dynamic: { eras: [
        { id: "merchant", label: "Pedro’s generation", order: 0 },
        { id: "grandfather", label: "Grandparents", order: 1 },
        { id: "parents", label: "Parents and carers", order: 2 },
        { id: "young", label: "The younger generation", order: 3 },
      ] },
      vignettes: [{ name: "An exchange of letters", ...noli("60 · L18337–18359", "María gives up Ibarra’s letter to recover two from her mother."), marks }],
    },
    books: books([
      "Noli 2–62 and the epilogue. The match is a promise. Tiago’s public role and Dámaso’s sponsorship are explicit. Elías tells his own family story in chapter 50 and learns the merchant’s name in chapter 54.",
      "Fili 1–39. The introduction supplies Derbyshire’s reading of the paternity secret. Basilio’s hope to marry Juli remains a hope.",
    ], routes, bibliography),
  };
}

// Two approaches to the same grave. Both pass the brook. Only the boy
// reaches the balete by climbing across another tree.
function christmas() {
  const { group, shape, line, ribbon } = S;
  const bibliography = [
    ...sources, spanish(0, 27), spanish(0, 63), spanish(1, 6),
    spanish(1, 4), spanish(1, 30), spanish(1, 38), spanish(1, 39),
  ];
  const settlements = {};
  const point = (name, at, dy, kind, major = false, dx = 0) => {
    settlements[name] = { at, offset: [dx, dy], kind, major };
    return name;
  };
  const plaza = point("The plaza", [146, 319], 31, "landmark");
  const sentry = point("The alférez’s house", [329, 300], 32, "illustrated", true);
  const fields = point("Cultivated fields", [511, 333], -28, "landmark");
  const woodEdge = point("Edge of the wood", [683, 352], -28, "landmark");
  const brook = point("The brook", [832, 412], -40, "illustrated", true);
  const gate = point("The wooden gate", [1040, 530], 24, "illustrated", true);
  const treeFoot = point("The balete", [1160, 423], 46, "illustrated", true);
  const house = point("Tiago’s house", [149, 582], 32, "illustrated", true);
  const streets = point("Side streets", [354, 579], 28, "landmark");
  const road = point("The road to the wood", [554, 520], 35, "landmark");
  const hill = point("The hillock", [960, 380], -35, "landmark");
  const stones = point("Sisa’s grave", [1257, 497], 30, "illustrated", true);
  // The young people use two different corrals. The alarm belongs to the first.
  const beach = point("The beach", [471, 202], -20, "landmark");
  const drift = point("The drifting boats", [555, 126], 25, "illustrated");
  const pen = point("First corral", [683, 77], 23, "illustrated");
  const catchPen = point("Second corral", [813, 107], 23, "illustrated");
  const picnic = point("Picnic bank", [832, 211], 24, "landmark");
  const picnicTrip = reading("picnic", "María Clara and the fishing party",
    "Noli 23 · The outing begins before daylight. Follow the boats from the beach to the breakfast fires.", [
      ["beach", beach, "The mothers divide the party", "Noli 23 · Embarkation by torchlight", "Ibarra has arranged cushions and rugs, instruments and cooking fires aboard two boats fastened together. The mothers put the women in one and the men in the other.", [0]],
      ["drift", drift, "Refreshments on the water", "Noli 23 · Resting the oars", "The water is calm and the corrals close enough for the party to put down the oars. Among the young people the pilot keeps his distance.", [0]],
      ["rescue", pen, "A dangerous catch", "Noli 23 · The platform and the cayman", "A boatman ties up at the first set of posts. The fisherman’s empty net gives way to a struggle with a cayman. When the pilot is pulled off the platform Ibarra dives after him.", [0]],
      ["nets", catchPen, "A catch at every haul", "Noli 23 · The second enclosure", "The older women would have gone home. Here the nets come up full and Isabel makes sure the party leaves decoy fish in the trap.", [0]],
      ["fires", picnic, "Canopies by the brook", "Noli 23 · The wooded shore", "The party heads for the shore by Ibarra’s trees. Breakfast is served in the shade by a brook. Placing the picnic on the stream of the Christmas walks is a conjecture.", [0]],
    ]);
  const rectory = point("Parish rectory", [255, 375], 23, "illustrated");
  const hut = point("Sisa’s hut", [521, 437], 24, "illustrated", true);
  const bamboo = point("Bamboo thicket", [404, 385], 21, "illustrated");
  const watch = point("Watch-house", [333, 432], 22, "illustrated");
  const barracks = point("The barracks", [147, 428], 23, "illustrated");
  const tasio = point("Tasio’s door", [397, 485], 20, "illustrated");
  const bank = point("Riverbank", [590, 474], -22, "landmark");
  const host = point("Sinang’s house", [260, 504], 22, "illustrated", true, 36);
  const procession = point("The procession", [79, 361], 20, "landmark");
  const approach = point("Road into town", [82, 626], 21, "landmark");
  const search = reading("sisa", "Sisa looks for her sons",
    "Noli 18 and 21 · The mother’s search takes her between her garden and the authorities, then down to the river.", [
      ["basket", rectory, "Vegetables for the curate", "Noli 18 · In the kitchen", "Sisa climbs the stairs with a basket from her garden. Asking after Crispín, she hears that the theft has been reported and guards may already be at her house.", [0]],
      ["guards", hut, "Caps above the fence", "Noli 21 · The garden", "She runs home. Two guards are coming away with a hen. They summon her and demand to know where her sons have put the money.", [0]],
      ["rest", bamboo, "An offer to rest", "Noli 21 · On the road under guard", "They offer to let her rest in the shade where her husband used to help her with her basket when they were courting. She refuses.", [0]],
      ["town", watch, "The edge of town", "Noli 21 · The bantayan", "Telegraph poles mark the remaining distance to the little watch-house. At the entrance the guards let her walk ahead. The end of mass brings the townspeople out to see her.", [0]],
      ["release", barracks, "Two hours in a corner", "Noli 21 · The alférez gives an order", "The guards push her inside. At noon the alférez finally hears of the arrest, dismisses the accusation and orders her release.", [0]],
      ["return", hut, "Home at noon", "Noli 21 · After release", "She hurries along the dry road without covering her head. Once inside the hut she cannot keep still and soon goes looking for Tasio.", [0]],
      ["knock", tasio, "An empty house", "Noli 21 · The unanswered knock", "Tasio is away. Sisa returns to the hut and calls her sons, stopping to listen for an answer.", [0]],
      ["echo", bank, "Only her own voice", "Noli 21 · The cliffs and gully", "She climbs low cliffs and descends toward the river. Her calls come back in an echo above the noise of water and bamboo.", [0]],
      ["cloth", hut, "A scrap of clothing", "Noli 21 · The bamboo post", "Back at her hut she finds part of Basilio’s shirt on a post facing the precipice. She holds the bloodstained cloth up to the fading light.", [0]],
    ]);
  const locket = reading("evening", "María Clara takes a walk",
    "Noli 27 · Household lights lead the party past officials and into the corner of the plaza where two people stand apart.", [
      ["gift", house, "Her father’s gift", "Noli 27 · The eve of the fiesta", "Tiago has just given her the jeweled locket. He asks her to be back soon for dinner with Dámaso. She leaves with her friends, her aunt and Ibarra.", [0, 2]],
      ["chocolate", host, "A stop for chocolate", "Noli 27 · Capitan Basilio’s guests", "Sinang runs down to invite them in. The host has become a defender of Ibarra. After music and chocolate Sinang leaves with the party.", [0, 2]],
      ["lamps", rectory, "Unexpected lamps", "Noli 27 · The friars’ gathering", "Sinang notices lamps that Salví usually keeps unlit to save oil. María Clara picks out Dámaso and Sibyla among the company.", [0, 2]],
      ["shutters", sentry, "The dark windows", "Noli 27 · The one unlit house", "All the windows here are closed. The absence of lights prompts Sinang to recall how the Civil Guard interrupted the picnic.", [0, 2]],
      ["basket", plaza, "A jewel in a basket", "Noli 27 · The man at the corner", "María drops in her locket. Sisa takes the man’s arm and points to lights in the tower and convento as she calls for prayers for her sons.", [0, 2]],
      ["door", house, "Back at her door", "Noli 27 · A soldier takes Sisa away", "The sight of a soldier dragging Sisa away ends the pleasure of the walk. At the door María is disappointed again when Ibarra declines to come in.", [0, 2]],
    ]);
  const arrival = reading("arrival", "Basilio loses his ride",
    "Fili 5 · A succession of delays turns a carriage ride into a walk through San Diego.", [
      ["papers", approach, "A missing document", "Fili 5 · Before the procession", "The coachman has forgotten his identity paper. The Civil Guard takes him before the commandant, delaying the journey for hours.", [1]],
      ["kings", procession, "The three kings", "Fili 5 · The figures pass", "The carriage waits again as the procession passes. The sight of the kings on horseback prompts the coachman to ask about the king of his own people.", [1]],
      ["lamp", barracks, "One light too few", "Fili 5 · In front of the barracks", "Neither man notices their carriage lamp has gone out. A guard does. Basilio takes his bag and sets off on foot.", [1]],
      ["feast", host, "A jeweler at the feast", "Fili 5 · Capitan Basilio’s house", "Amid the sounds of cooking he sees Sinang and, farther inside, Simoun. The guests are making plans to see the jeweler’s wares in Tiani.", [1]],
      ["news", house, "An unwelcome answer", "Fili 5 · News of Sagpang", "Basilio asks the old man at Tiago’s house for news of Sagpang. Hearing about the kidnapping of Cabesang Tales costs him his appetite.", [1]],
    ]);

  // Three separate views along the foot of the plate. No road joins them.
  const village = point("Tales’s house", [109, 808], 21, "illustrated", true);
  const log = point("Wayside log", [242, 790], 22, "illustrated");
  const mistress = point("Penchang’s house", [351, 764], 22, "illustrated");
  const home = point("Juli’s hut", [92, 889], 21, "illustrated");
  const town = point("Tiani approach", [234, 871], 23, "landmark");
  const door = point("The convento", [376, 871], 22, "illustrated", true);
  const mayor = point("Gobernadorcillo", [480, 790], -24, "landmark");
  const justice = point("Justice of the Peace", [594, 767], -25, "landmark");
  const deputy = point("Teniente-mayor", [580, 837], -20, "landmark");
  const soldiers = point("Tiani barracks", [530, 887], 24, "illustrated");
  const service = reading("service", "Juli pledges her labor",
    "Fili 4, 8 and 10 · The jewels pay only part of her father’s ransom. Juli has kept Basilio’s gift.", [
      ["departure", village, "The Christmas farewell", "Fili 4 and 8 · Sagpang and the wooden steps", "Juli owes two hundred and fifty pesos. She jokes that she is going to college because her mistress speaks Spanish. Her grandfather gives his blessing in silence.", [1, 5]],
      ["log", log, "A look back", "Fili 8 · The roadside", "Carrying a bundle of clothes, she turns to look back at the half-closed windows and rustling bamboos. She sits down on a log to cry.", [1]],
      ["prayers", mistress, "The new work", "Fili 9–10 · Penchang at the jewel sale", "Penchang says she left Juli at home trying to memorize the curate’s booklet. In Sagpang the visitors are about to produce the one jewel Juli kept.", [1]],
    ]);
  const petition = reading("petition", "Juli seeks help for Basilio",
    "Fili 30 · The girl who went into service for her father now faces a different demand.", [
      ["arrest", home, "News from Manila", "Fili 30 · The hut shared with Selo", "Bali tells Juli of Basilio’s imprisonment. His patron is dead. She remembers Camorra’s demands after he helped secure her grandfather’s release.", [1, 6]],
      ["road", town, "The change of pace", "Fili 30 · The walk with Sister Bali", "After hearing a report of deportation she hurries to find Bali. Juli walks ahead at first, then falls behind as they near town.", [1, 6]],
      ["entry", door, "A hand against the wall", "Fili 30 · The threshold", "Juli resists until Bali describes the danger to Basilio. She enters with her eyes closed. The account shifts to townspeople whispering about a girl’s fatal fall from a window.", [1, 6]],
    ]);
  const appeal = reading("appeal", "The old man at the door",
    "Fili 30 · The narrator leaves the petitioner unnamed. Selo’s departure with a spear is reported the next morning.", [
      ["door", door, "The closed entrance", "Fili 30 · At twilight", "Sacristans guard the door. An old man pounds it with his fists and his head, unable to make himself understood. He is driven away.", [1, 6]],
      ["mayor", mayor, "The first official", "Fili 30 · The gobernadorcillo’s house", "The old man is told the official is away at the convento, the very building from which he has just been expelled.", [1, 6]],
      ["justice", justice, "The absent justice", "Fili 30 · The second inquiry", "The justice has been summoned to the convento. The man goes on to seek another official.", [1, 6]],
      ["deputy", deputy, "The deputy", "Fili 30 · The teniente-mayor", "This is the next appeal in both versions. Derbyshire places the deputy at the convento. The Spanish transcription has a negative in this clause, so his whereabouts remain open here.", [1, 6]],
      ["soldiers", soldiers, "The last appeal", "Fili 30 · At the barracks", "The lieutenant is also at the convento. The old man goes back to his village in tears. The chapter names Selo only when it reports his disappearance the following day.", [1, 6]],
    ]);
  const march = point("Mountain road", [730, 891], 23, "landmark");
  const attack = point("Ambush", [848, 884], 24, "landmark");
  const cover = point("Tree cover", [950, 843], 22, "illustrated");
  const rock = point("Selo’s rock", [875, 789], -44, "illustrated", true);
  const patrol = reading("patrol", "Carolino climbs the slope",
    "Fili 38 · The guards look up toward an unseen enemy. Recognition comes only after they climb.", [
      ["prisoners", march, "The prisoners", "Fili 38 · The May march", "Guards escort a string of bound suspects along the foot of a mountain. Carolino protests when Mautang kicks those who fall.", [1, 7]],
      ["smoke", attack, "Smoke above the road", "Fili 38 · The corporal’s order", "Shots from above strike Mautang and the corporal. The wounded corporal orders the guards to fire on their prisoners.", [1, 7]],
      ["rifle", cover, "The first figure", "Fili 38 · Cover among the trunks", "The guards try to scale the slope. Under threat Carolino fires at a man signaling with a rifle. The cry sounds familiar. The text gives the man no name.", [1, 7]],
      ["spear", rock, "The second figure", "Fili 38 · A spear above the rock", "Other shots bring down an old man with a spear. The guards climb up. Carolino, now identified as Tano, recognizes his grandfather Selo, still pointing behind the rock.", [1, 7]],
    ]);
  const refuge = point("Florentino’s house", [1099, 799], 52, "illustrated", true);
  const steps = point("The stairs", [1185, 867], 23, "illustrated");
  const cliff = point("Isagani’s cliff", [1270, 824], -24, "landmark");
  const vigil = reading("vigil", "Florentino carries the chest",
    "Fili 39 · The priest keeps Simoun’s last confidence and takes the fortune to a place his nephew knew.", [
      ["room", refuge, "The sickroom", "Fili 39 · The servant’s lamp", "Florentino turns from the window and sees Simoun motionless in the lamplight. Finding no breath, he kneels and prays.", [1, 8]],
      ["stairs", steps, "Leaving the servants", "Fili 39 · The cabinet and stairs", "While the servants pray beside the bed, he removes the steel chest from a cabinet. After hesitating, he takes it downstairs.", [1, 8]],
      ["coast", cliff, "Over the Pacific", "Fili 39 · The cliff and the prayer", "He throws the chest from the rock where Isagani used to sit. The spray settles. His prayer imagines a future need for the treasure, but he sees nothing rise.", [1, 8]],
    ]);
  const a = name => settlements[name].at;
  const visit = (id, place, label, locator, note) => ({
    id, place, label, ...cite(id.startsWith("boy/") ? [0, 3] : [1, 4], locator, note),
  });
  const route = (name, note, visits) => ({ name, major: true, note, refs: visits[0].refs, stops: visits.map(v => v.place), visits });
  const boy = route("Basilio follows Sisa", "Noli 63 · A voice draws the boy through town. In the wood he has to climb over a wall to reach his mother.", [
    visit("boy/song", plaza, "A voice in the plaza", "Noli 63 · Christmas Eve, Sisa’s song", "His home is in ruins. Basilio hears his mother singing and limps toward the plaza."),
    visit("boy/sentinel", sentry, "The sentinel", "Noli 63 · The new alférez", "Basilio waits at a distance. A soldier approaches Sisa and she bolts. The boy runs after her."),
    visit("boy/fields", fields, "Out of town", "Noli 63 · The chase through the fields", "Outside town Sisa slows down until she hears her son calling. She runs again."),
    visit("boy/thorns", woodEdge, "A moving shadow", "Noli 63 · The Ibarra wood", "Past the cultivated fields Basilio follows his mother into the trees. Moonlight shows him her shadow through the vines."),
    visit("boy/crossing", brook, "Bare feet", "Noli 63 · The brook", "The two cross the stream. Bamboo thorns prick his bare feet on the sandy bank."),
    visit("boy/gate", gate, "Sisa holds it shut", "Noli 63 · The old Spaniard’s tomb", "Sisa gets inside the enclosure and holds the gate shut. Basilio tries the wall and finds a tree with a branch that meets the balete."),
    visit("boy/branches", treeFoot, "Across the branches", "Noli 63 · The balete and L19123–19153", "He drops into the enclosure and embraces his mother. When he comes to, she is dead. A wounded stranger later asks him to burn both bodies on one pyre."),
  ]);
  const student = route("Basilio returns", "Fili 5–7 · Thirteen years after Sisa’s death the student returns to her grave. The brook and the tree help him find it in the dark.", [
    visit("student/bells", house, "Bells for midnight mass", "Fili 5–6 · L1830–1835, L1872–1878", "Basilio slips out of Capitan Tiago’s house when the bells begin."),
    visit("student/watch", streets, "Looking back", "Fili 6 · L1872–1878", "He takes turns through the streets to make sure nobody follows. He avoids the usual paths."),
    visit("student/road", road, "A change of owner", "Fili 6 · L1876–1889", "Tiago bought the old Ibarra wood after the confiscation. The moon is waning. Basilio hears waves on the nearby lake."),
    visit("student/crossing", brook, "Stepping stones", "Fili 6 · L1885–1895", "He stumbles and doubles back. After half an hour he reaches the brook and crosses on stones."),
    visit("student/hill", hill, "The climb", "Fili 6 · L1891–1897", "Darkness makes the hillock look like a mountain. He climbs toward the crumbling walls."),
    visit("student/roots", treeFoot, "Inside the walls", "Fili 6 · L1894–1902", "The tree stands in the middle of the enclosure. Its roots rise among its trunks."),
    visit("student/grave", stones, "One pyre, one grave", "Fili 6–7 · L1900–1922, L2127–2157", "At the heap of stones Basilio remembers how the second stranger helped him burn the first and bury Sisa. Through the roots he recognizes his helper as Simoun. He still wonders which man was Ibarra."),
  ]);
  const leg = (from, to, ...via) => ({ from, to, via, directed: true, mode: "land" });
  const boatLeg = (...args) => ({ ...leg(...args), mode: "sea" });
  const walks = [
    leg(plaza, sentry, [195, 296], [232, 291], [277, 303]),
    leg(sentry, fields, [390, 287], [439, 300]),
    leg(fields, woodEdge, [564, 348], [621, 338]),
    leg(woodEdge, brook, [712, 379], [759, 409]),
    leg(brook, gate, [882, 455], [953, 500]),
    leg(gate, treeFoot, [1007, 454], [1035, 395], [1097, 384]),
    leg(house, streets, [211, 571], [239, 525], [305, 535]),
    leg(streets, road, [404, 575], [459, 544]),
    leg(road, brook, [622, 501], [717, 517], [693, 481], [739, 452]),
    leg(brook, hill, [881, 404], [916, 385]),
    leg(hill, treeFoot, [999, 410], [1074, 420]),
    leg(treeFoot, stones, [1230, 451], [1247, 476]),
  ];
  const passages = [
    ...walks,
    boatLeg(beach, drift, [506, 175]), boatLeg(drift, pen, [620, 115]),
    boatLeg(pen, catchPen, [743, 68]), boatLeg(catchPen, picnic, [858, 154]),
    leg(rectory, hut, [316, 368], [365, 374], [435, 410]),
    leg(hut, bamboo, [461, 421]), leg(bamboo, watch, [368, 394]),
    leg(watch, barracks, [273, 429], [210, 411]),
    leg(barracks, hut, [199, 459], [328, 468], [390, 449], [464, 452]),
    leg(hut, tasio, [491, 471], [434, 477]),
    leg(tasio, bank, [436, 477], a(hut), [565, 441]),
    leg(bank, hut, [562, 452]),
    leg(house, host, [222, 546]), leg(host, rectory, [202, 435]),
    leg(rectory, sentry, [290, 342]), leg(sentry, plaza, [277, 303], [232, 291], [195, 296]),
    leg(plaza, house, [99, 395], [66, 495], [88, 561]),
    leg(approach, procession, [50, 566], [44, 451]), leg(procession, barracks, [99, 396]),
    leg(barracks, host, [211, 461]), leg(host, house, [222, 546]),
    leg(village, log, [173, 783]), leg(log, mistress, [305, 765]),
    leg(home, town, [158, 870]), leg(town, door, [294, 882]),
    leg(door, mayor, [440, 859], [468, 833]), leg(mayor, justice, [533, 767]),
    leg(justice, deputy, [613, 795]), leg(deputy, soldiers, [563, 874]),
    leg(march, attack, [772, 867], [810, 869]), leg(attack, cover, [907, 890]),
    leg(cover, rock, [932, 811]), leg(refuge, steps, [1147, 815], [1154, 848]),
    leg(steps, cliff, [1230, 858]),
  ];
  const clean = pts => pts.map(p => p.map(round));
  const coast = rough([[-30, 188], [96, 194], [250, 176], [399, 208], a(beach), [635, 184], [823, 204], [959, 160], [1187, 165], [1450, 119]], { closed: false, amp: 9, levels: 3 });
  const coastBelow = rough([[1450, 723], [1351, 775], [1300, 796], [1294, 832], [1259, 878], [1276, 897], [1238, 949], [1225, 1004]], { closed: false, amp: 10, seed: 15 });
  const stream = smooth([[802, 684], [811, 605], [859, 520], a(brook), [862, 336], [833, 280], [867, 188]], 18);
  const river = smooth([[611, 684], [574, 617], [598, 579], a(bank), [535, 395], [539, 311], [498, 263], [512, 198]], 16);
  const ditch = [[541, 378], [479, 383], [443, 366], [416, 368]];
  const grove = rough([[917, 218], [743, 193], [655, 275], [679, 382], [648, 424], [615, 461], [665, 586], [854, 612], [1054, 664], [1305, 659], [1450, 600], [1450, 138], [1176, 175]], { amp: 13 });
  const land = {
    coast: [clean([...coast, ...coastBelow, [-30, 1020]])],
    rivers: [clean(stream), clean(river), ditch],
    // Noli 21, Sisa’s low cliffs. Fili 6, Basilio’s climb. Fili 38, the ambush.
    hills: [[[554, 422], [593, 434], [626, 484]], [[891, 376], [927, 353], [980, 361]]],
    ridges: [[[691, 797], [724, 771], [759, 773], [808, 797]]],
    forests: [clean(wood(grove, [[1133, 420, 241, 192], [1114, 615, 245, 76]]))],
    roads: walks.filter(p => p.from !== gate && p.from !== treeFoot).map(p => ({
      points: [a(p.from), ...p.via, a(p.to)], kind: "track",
    })),
  };
  const scene = [];
  for (const road of land.roads) {
    const track = smooth(road.points, 14);
    scene.push(shape(ribbon(track, 6), "interior", "#c9a366"));
  }
  // Shared street segments and footpaths are drawn only once.
  const lane = (kind, ...points) => {
    land.roads.push({ kind, points });
    scene.push(shape(ribbon(smooth(points, 14), kind === "road" ? 4.2 : 2.6), "interior", "#ad946c"));
  };
  lane("road", a(approach), [50, 566], [44, 451], a(procession), [99, 396], a(barracks), [211, 461], a(host), [222, 546], a(house));
  lane("street", a(rectory), [290, 342], a(sentry));
  lane("road", a(hut), [461, 421], a(bamboo), [368, 394], a(watch), [273, 429], [210, 411], a(barracks));
  lane("track", a(tasio), [436, 477], a(hut), [565, 441], a(bank));
  for (const p of passages.slice(passages.findIndex(p => p.from === village))) {
    if (p.from !== refuge) lane(p.from === march ? "road" : "track", a(p.from), ...p.via, a(p.to));
  }
  // The tower, roofs, paddy fields and unstable log bridge in Noli 10.
  for (const [x, y, w, h] of [[407, 239, 82, 35], [555, 234, 65, 68], [451, 349, 65, 22], [439, 567, 109, 43]]) {
    scene.push(shape(box(x, y, w, h), "interior", "#7f945e", "horizontal"));
    for (let i = 1; i < 4; i++) scene.push(line([[x + i * w / 4, y], [x + i * w / 4, y + h]], 0.75, "rail", 1.25));
  }
  for (const [x, y] of [[47, 296], [215, 276], [85, 494]]) {
    scene.push(B.hut(x, y, { scale: 1.19 }));
  }
  for (const [x, y] of [[179, 280], [70, 541], [517, 671], [663, 650]]) {
    scene.push(F.tree(x, y, { kind: "palm", scale: 1.27, seed: x }));
  }
  scene.push(B.church(111, 281, { spire: false, scale: 1.01 }));
  for (const name of [sentry, house]) scene.push(B.house(...a(name), { scale: 1.45, roofs: "hip", w: 38, floors: name === sentry ? 1 : 2, chimney: false }));
  scene.push(F.person(379, 296, { scale: 1.4 }));
  scene.push(shape(ribbon(stream, 14, 9), "water", "#55889b", "wave"));
  scene.push(shape(ribbon(river, 12, 19), "water", "#55889b", "wave"));
  scene.push(shape(ribbon(ditch, 4, 2), "water", "#79a8a5"));
  for (let i = -1; i <= 1; i++) {
    scene.push(F.rock(832 + 9 * i, 414 - i, { w: 10, h: 6, seed: 76 + i }));
    scene.push(shape(ribbon([[517, 334 + 2 * i], [557, 345 + 2 * i]], 2.1), "roof", "#ae855b"));
  }
  scene.push(shape(ribbon([[571, 514], [611, 505]], 5), "roof", "#b59165"));
  for (const name of [rectory, barracks, host, tasio]) {
    scene.push(B.house(...a(name), { w: name === barracks ? 46 : 33, pitch: 14, roofs: "hip", chimney: false }));
  }
  for (const name of [hut, watch, home]) scene.push(B.hut(...a(name), { scale: name === hut ? 1.3 : 1.12 }));
  for (let i = -2; i <= 2; i++) {
    const x = 402 + 6 * i, y = 349 + i * i * 3;
    scene.push(shape(ribbon([[x, 389], [x + 6, y]], 4, 2), "interior", "#84a04c"));
    scene.push(shape([[x + 5, y + 6], [x - 6, y - 4], [x, y - 2]], "interior", "#a1b770"));
  }
  // On the lake paired hulls distinguish the outing from the later flight.
  scene.push(F.boat(548, 119, { crew: 2, tint: "#dfab69" }), F.boat(560, 132, { crew: 3, tint: "#dfab69" }));
  for (const name of [pen, catchPen]) {
    const [x, y] = a(name);
    for (let i = -2; i <= 2; i++) scene.push(shape(box(x + i * 11, y - 19 - i * i, 3, 25), "roof", "#b99362"));
    scene.push(shape(box(x - 27, y - 13, 55, 4), "roof", "#e4c088"));
    scene.push(line([[x - 22, y - 9], [x, y + 5], [x + 22, y - 9]], 1.4, "rail"));
  }
  // The lower three settings are detached from San Diego and from one another.
  for (const points of [[[23, 685], [1377, 685]], [[663, 685], [663, 937]], [[1016, 685], [1016, 937]]]) {
    scene.push(shape(ribbon(points, 2.1), "interior", "#dbbe8a"));
  }
  for (const name of [village, mistress, door, soldiers, refuge]) {
    scene.push(B.house(...a(name), { w: [door, soldiers].includes(name) ? 57 : 38, floors: name === door ? 2 : 1, pitch: 13, roofs: "hip", chimney: false }));
  }
  scene.push(shape(ribbon([[226, 789], [260, 787]], 6), "roof", "#a97851"));
  for (const x of [950, 977]) scene.push(F.tree(x, 843, { scale: 0.97, seed: x }));
  scene.push(F.rock(864, 785, { w: 48, h: 28 }), F.rock(890, 791, { w: 31, h: 24, seed: 2 }));
  scene.push(F.person(872, 761, { scale: 1.1 }));
  for (const x of [1053, 1152]) scene.push(F.tree(x, 781, { kind: "palm", scale: 1.04, seed: x }));
  for (let i = 0; i < 8; i++) scene.push(shape(box(1122 + 6 * i, 800 + 8 * i, 17, 6), "roof", "#c7ab80"));

  // Leave a gap between roots for the lantern light in Fili 7.
  function balete() {
    const limbs = [], bark = "#936445";
    const branch = (pts, from, to) => limbs.push(shape(ribbon(smooth(pts, 17), from, to), "roof", bark));
    for (const sign of [-1, 1]) {
      branch([[0, -48], [sign * 20, -129], [sign * 88, -173], [sign * 155, -169]], 32, 6);
      branch([[sign * 13, -128], [sign * 45, -182], [sign * 67, -229]], 20, 4);
      for (const j of [0, 1, 2]) {
        const dx = 17 + 33 * j;
        branch([[sign * dx, -155], [sign * (dx - 17), -93], [sign * (dx - 12), -25], [sign * (dx + 27), 5]], 10, 4);
      }
    }
    branch([[-61, 8], [-19, -17], [-3, -94], [-18, -154], [-4, -222]], 28, 12);
    branch([[61, 8], [29, -19], [19, -80], [1, -143], [0, -201]], 22, 15);
    for (const [x, y, rx, ry] of [[-133, -176, 68, 50], [116, -170, 58, 61], [71, -203, 91, 55], [-66, -213, 87, 50], [0, -230, 81, 54], [7, -175, 87, 42]]) {
      const crown = rough(ring(x, y, rx, ry), { amp: 10, levels: 2, seed: x + 203 });
      limbs.push(shape(crown, "interior", y < -200 ? "#759369" : "#497467", "diagonal"));
    }
    return group(limbs);
  }
  scene.push(S.place(balete(), ...a(treeFoot), { scale: 0.81 }));
  scene.push(line([[956, 486], [978, 491], [1007, 493]], 4), line([[1071, 493], [1124, 493], [1175, 484]], 4));
  const gatePart = group(shape(box(-31, -58, 62, 58), "roof", "#906144"),
    times(8, i => line([[-28 + 8 * i, -55], [-28 + 8 * i, -3]], 1)),
    line([[-28, -53], [28, -5], [-28, -5], [28, -53]], 1.8));
  scene.push(S.place(gatePart, ...a(gate)));
  const mound = group(times(5, i => F.rock((i - 2) * 15, 0, { w: 20, h: 13, seed: i + 2 })),
    times(3, i => F.rock((i - 1) * 15, -10, { w: 17, h: 16, seed: i + 14 })), F.rock(3, -21, { w: 19, h: 12 }));
  scene.push(S.place(mound, ...a(stones)));
  return {
    ...common, id: "rizal-land", name: "Back to the balete", sources: bibliography,
    note: "Two Christmas Eves in San Diego. The boy runs after Sisa. Thirteen years later the student retraces part of his way to her grave. The river and fields follow Noli 10 and 21. The shared brook of Noli 23, 63 and Fili 6 is a conjecture. Paths, buildings, shoreline and positions are imagined. See note 50 to Noli 10 for the uncertainty about the town’s location. The three views below have separate scales. No journey connects the mountain road or the Pacific cliff to Tiani.",
    geography: { chart: "land", climate: "none", night: true, allEstimated: true, cartouche: [226, 78] },
    land, scene: group(scene), passages,
    places: {
      settlements,
      titles: {
        "The lake": [499, 65, -5, 27, "sea"],
        "San Diego": [277, 231, 0, 18, "polity"],
        "The Ibarra wood": [1115, 72, 0, 26, "polity"],
        "Tiago owns it when Basilio returns.": [1115, 106, 0, 18, "chamber"],
        "Noli 63 · A boy follows a song": [333, 630, 0, 19, "chamber"],
        "Fili 6 · A student returns": [333, 657, 0, 19, "chamber"],
        "Thirteen years after Sisa dies": [1118, 617, 0, 21, "chamber"],
        "Basilio remembers a grave and a pyre.": [1118, 643, 0, 17, "chamber"],
        "Sagpang and Tiani": [337, 720, 0, 20, "polity"],
        "Fili 38 · The patrol": [842, 721, 0, 21, "chamber"],
        "Fili 39 · The Pacific": [1190, 721, 0, 21, "chamber"],
      },
      regions: {
        "San Diego": [30, 171, 605, 502], "The Ibarra wood": [598, 133, 776, 540],
        "The fish corrals": [414, 18, 488, 240], "Tiani": [24, 692, 638, 246],
        "The mountain road": [668, 692, 345, 246], "The Pacific coast": [1022, 692, 355, 246],
      },
    },
    books: books([
      "Noli 10, 18, 21, 23, 27 and 63. The boy’s walk starts as he hears his mother’s voice. It ends inside the wall. The stranger asks for a pyre for them both. The other journeys trace Sisa’s search and María Clara’s two outings.",
      "Fili 4–10, 30 and 38–39. The student returns thirteen years after Sisa’s death. Burial and cremation belong to his memory of that night. The petitioner and the first man on the rock remain unnamed. The last walk ends above the sea.",
    ], [
      [boy, search, picnicTrip, locket],
      [{ ...student, refs: [...student.refs, 0], note: student.note + " Noli 63 gives the dying request he remembers." }, arrival, service, petition, appeal, patrol, vigil],
    ], bibliography),
  };
}

function generate(root) {
  for (const sheet of [waterline(), households(), christmas()]) {
    const dir = root + sheet.id.slice("rizal".length);
    const { spec, bytes } = writeSheet(dir, sheet);
    // The kit checks literal points. Fold repeated land vertices into the
    // manifest after that check so stops and track ends share an anchor.
    if (sheet.land) {
      const map = JSON.parse(readFileSync(spec, "utf8"));
      map.anchors = {};
      const { settlements } = sheet.places;
      const repeated = new Map();
      for (const [name, spot] of Object.entries(settlements)) {
        map.anchors[name] = spot.at;
        repeated.set(spot.at, name);
        spot.at = name;
      }
      for (const road of sheet.land.roads) road.points = road.points.map(p => repeated.get(p) || p);
      writeJSON(spec, map);
      writeJSON(join(dir, map.land), sheet.land);
      writeJSON(join(dir, map.places), sheet.places);
    }
    console.log(spec, bytes);
  }
}
if (require.main === module) generate(process.argv[2] || join("data", "rizal"));
