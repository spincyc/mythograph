// node tools/generators/tigana.js [data/tigana[-timeline|-kin|-faces]]
const path = require("node:path");
const { readFileSync } = require("node:fs");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { panel, town } = require("../kit/map");
const { person, crowd, bird } = require("../kit/figures");
const { arch, arrow, box, group, hachures, heightAt, line, place, ribbon, roof, shape, smooth, times } = require("../kit/shapes");

const companion = "tigana", title = "Tigana", books = [title];
const [extract, introduction, toyryla, webb] = require("../../data/plates/kay.json").tigana.sources.map(s => s[1]);
const chapter = (p, note) => ({ locator: "Chapter 8 · ¶" + p, refs: [0], note });
const sample = "https://www.penguinrandomhouse.com/books/392080/tigana-by-guy-gavriel-kay/";
const novel = episode => "Guy Gavriel Kay, Tigana (1990) · " + episode;
const sources = [
  extract, introduction, toyryla, webb, sample,
  novel("Part I · A Blade in the Soul, chapters 1–6 · Sandre’s vigil and the history told in the wood"),
  novel("Part II · Dianora, chapters 7–8 · the tribute voyage, the square and the audience chamber"),
  novel("Part III · Ember to Ember, chapters 9–12 · Tregea, Castle Borso and the Braccio meeting"),
  novel("Part IV · The Price of Blood, chapters 13–16 · the garden, the Sanctuary and the divided company"),
  novel("Part V · The Memory of a Flame, chapters 17–20 · the Dive, Solinghi’s and the battle"),
  novel("Epilogue · the three riders above the Sperion"),
];
const limits = "Count the 52 nonempty paragraphs after the chapter heading in Kay’s extract, including fragments. Dianora’s brother goes unnamed there.";
const critical = "Kay’s chapter 8 extract and the publisher’s opening sample have their own links. Elsewhere the chapter references follow selected passages checked in an unofficial transcription, without page numbers. Webb and Töyrylä distinguish the reader’s discovery about Rhun from what Alessan knows.";
const ref = ch => ch === "Prologue" || ch === 1 ? 4 : ch === "Epilogue" ? 10 : ch <= 6 ? 5 : ch <= 8 ? 6 : ch <= 12 ? 7 : ch <= 16 ? 8 : 9;
const episode = (ch, where, note, ...also) => ({
  locator: (typeof ch === "number" ? "Chapter " + ch : ch) + " · " + where, note, refs: [ref(ch), ...also],
});
function sheet(id, name, note, geography, routes = [], bibliography = sources, extra = critical) {
  return {
    id: companion + id, name, title, author: "Guy Gavriel Kay", category: "Fantasy", companion,
    preview: [0, 0, 1400, 960], note,
    // The drawing kit takes URLs here. The compiler also accepts print citations in both source lists.
    sources: bibliography.filter(s => s.startsWith("https://")), geography: { ...geography, sources: bibliography },
    books: [{ title, routes, sources: bibliography, limits: [limits, extra].filter(Boolean).join(" ") }],
  };
}

function write({ anchors, ...view }) {
  const dir = process.argv[2] || path.join(__dirname, "../../data", view.id);
  if (path.basename(dir) !== view.id) return;
  const { spec } = writeSheet(dir, view);
  // The kit checks numeric positions before the compiler resolves names.
  if (anchors) {
    const names = new Map(Object.entries(anchors).map(([id, p]) => [p, id]));
    const resolve = v => names.get(v) ?? (Array.isArray(v) ? v.map(resolve)
      : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, p]) => [k, resolve(p)])) : v);
    writeJSON(spec, { ...JSON.parse(readFileSync(spec, "utf8")), anchors });
    for (const key of ["land", "places", "passages"]) writeJSON(path.join(dir, key + ".json"), resolve(view[key]));
  }
  const { bytes } = weigh(spec);
  const limit = plateLimit({ geography: { ...view.geography, ...view.scene } });
  if (bytes >= limit) throw Error(view.id + " exceeds the plate budget");
  console.log(view.id, bytes, "bytes");
}

// The eye has the same pupil as the affirmative mark. The second panel
// reopens the problem at six moments outside the selected paragraphs.
function faces() {
  const spec = [];
  const text = (x, y, text, size, style = "label", tint = "ink") =>
    spec.push({ mark: "text", at: [x, y], text, size, style, tint });
  const card = (id, x, y, width, height, title, text, evidence, tint = "ink", size = 18, shape = "round") =>
    spec.push({ mark: "card", id, title, text, tint, size, shape, box: [x-width/2, y, width, height], books, ...evidence });
  const rule = (a, b, line = "dotted") => spec.push({ mark: "rule", points: [a, b], line });
  const trace = (id, from, to, name, evidence, tint = "ink") =>
    spec.push({ mark: "link", id, from, to, name, tint, arrow: "end", weight: 2, books, ...evidence });
  text(609, 73, "One window, two names", 29);
  text(609, 106, "What can a soldier see?", 20, "caption");
  card("morning", 149, 175, 220, 60, "Lower Corte", "Morning · Both boys",
    chapter("7–17", "The boy can name the square and the streets. The soldier wants the town. Naddo gives the new name twice before Dianora’s brother manages it."), "ink", 21);
  card("naddo", 429, 175, 220, 60, "Tigana", "Holiday afternoon · Naddo",
    chapter("23–32", "The soldiers bring four men from Asoli before the boys. A reward of twenty gold ygras rides on the first correct repetition. Naddo says the name clearly."), "gold", 21);
  card("cries", 709, 175, 220, 60, "Tigana, three times", "Dianora’s brother",
    chapter("34–45", "He objects that the men cannot hear the name. The blade draws blood. He obeys, shouting it with pride. The test has acquired an audience."), "teal", 21);
  trace("change", "morning", "naddo", "The demand changes",
    chapter("13–17, 23–30", "In the first encounter the soldiers want the name they imposed on the city. After the Ember Days they ask for the one their king has tried to suppress. The arrow crosses an interval of repeated harassment."));
  trace("audience", "naddo", "cries", "A crowd gathers",
    chapter("29–37", "The answer that fails to earn the merchants their money is still a private humiliation. By the time the second boy refuses, the cost of backing down has changed for the patrol."), "gold");
  const x = [329, 531, 733], y = [336, 447, 558];
  for (const [i, [label, p, note, tint]] of [
    ["Merchants", "23–27", "The four men coming up from the harbour are recognizable by their clothes. For this test it matters that they are from another province.", "gold"],
    ["Soldiers", "9–12, 24–29", "The force that chooses the place and the question also assigns the prize. None of that guarantees that they can keep the answer.", "red"],
    ["Residents", "35–37, 46", "People in the street and the people at other windows can hold the word. Dianora watches from upstairs.", "teal"],
  ].entries()) spec.push({ mark: "band", id: "column-" + i, books, box: [x[i]-90, 248, 180, 368],
    label, name: label, size: 15, anchor: "middle", tint, ...chapter(p, note) });
  for (const [i, [title, detail, p, note]] of [
    ["Repeat the name", "The wager", "27–32", "A public test requires a spoken answer. The soldier addresses only the four traders. Failure in the first column tells us nothing about whether the other groups were asked."],
    ["Keep the name", "After the cries", "44–46", "Dianora’s account makes a claim about what persists after the sound has gone. It distinguishes listeners who remember it from others for whom it immediately slips away."],
    ["Read the faces", "After the silence", "46–47", "This last question changes the object of attention. A response on a listener’s face can reach somebody who has already lost the name."],
  ].entries()) card("test-" + i, 130, y[i]-37, 193, 74, title, detail, chapter(p, note), "ink", 22, "plain");
  for (const h of [391, 502]) rule([42, h], [819, h]);
  const response = (id, i, j, result, name, p, note) => {
    const [shape, tint, r] = result === null ? ["ring", "ink", 14] :
      result ? ["circle", "teal", 22] : ["cross", "red", 20];
    spec.push({ mark: "dot", id, at: [x[i], y[j]], r, shape, tint, name, books, ...chapter(p, note) });
  };
  response("wager", 0, 0, false, "No one wins", "27–32", "Each merchant has the same chance. None can tell the soldier what Naddo said.");
  response("command", 1, 0, null, "Who has to repeat it?", "27–32", "The soldier offers the reward. Nobody asks him to try.");
  response("bystanders", 2, 0, null, "Outside the wager", "27, 35–37", "The wager covers only the traders. More people gather after Naddo speaks.");
  response("traders", 0, 1, false, "The four from Asoli", "45–46", "Even after the three cries, the merchants lose the word.");
  response("forget", 1, 1, false, "The soldiers lose it", "45–47", "The soldiers have got exactly what they ordered. They cannot keep the name in mind.");
  response("keep", 2, 1, true, "The residents keep it", "45–46", "The listeners in the street and at the windows hear both the name and the pride in the cry. They can carry that memory away.");
  response("aside", 0, 2, null, "Out of reach", "41, 46–47", "The four men move away from the sword. Dianora never tells us what they make of the faces around them.");
  response("see", 1, 2, true, "What the soldiers see", "46–47", "The soldiers can read the pride on the faces turned towards the boy. They understand that much, even if they can barely explain how their game went wrong.");
  response("windows", 2, 2, null, "The watching crowd", "35–37, 46–47", "Dianora notices onlookers. We hear what the crowd remembers, but how any one neighbour reads another’s face stays open.");
  spec.push({
    mark: "link", id: "pride", from: "keep", to: "see", arrow: "end", weight: 4.5,
    tint: "teal", via: [[679, 490], [627, 558]], name: "Pride travels by sight", books,
    ...chapter("46–47", "The people who can hold the word give the soldiers a way to know what it means to them."),
  });
  spec.push({
    mark: "shape", at: [x[1], y[2]], tint: "teal", weight: 5,
    path: "M-79 0 Q0 -77 79 0 Q0 77 -79 0 Z",
  });
  text(423, 657, "The soldiers see what the word means.", 26, "label", "teal");
  for (const [i, [shape, tint, label]] of [["cross", "red", "Cannot"], ["circle", "teal", "Can"], ["ring", "ink", "Unanswered"]].entries())
    spec.push({ mark: "dot", at: [x[i]-60, 694], shape, r: 9, tint, label, size: 17 });
  text(125, 701, "Paragraphs 46–47", 17, "caption");
  rule([38, 723], [819, 723], "double");
  text(427, 759, "What lies outside the window?", 22);
  card("west", 133, 788, 192, 65, "Harbour", "West · The sea",
    chapter("23–26, 46", "The traders come uphill. The harbour below and the sea beyond it give the cry a western horizon. The text does not report a reply from the water."), "blue");
  card("square", 427, 788, 238, 65, "The square", "Two boys among soldiers",
    chapter("23–24, 44–46", "The patrol surrounds the boys in the middle. The words travel in both directions. The boy remains in place for the duration of his cry."), "teal");
  card("east", 720, 788, 198, 65, "Temples", "East · Two statues lost",
    chapter("20, 46", "The three temples still stand. Two sculptures that Dianora’s father made for them have been destroyed. The buildings outlast his work."), "gold");
  trace("roofs", "square", "west", "Over the western roofs", chapter("45–46", "Dianora follows the cry beyond the faces she can see, over the houses towards the sea. It is the voice that travels this way. The boys later turn in the opposite direction."), "blue");
  trace("sound", "square", "east", "Towards the temples", chapter("20, 45–46", "The eastern limit of the image carries the voice towards the places where the sculptor’s work has been lost. The buildings remain recognizable landmarks."), "gold");
  card("curtain", 426, 869, 773, 55, "The boys vanish around the corner.", "Dianora draws the curtains only then.",
    chapter("48–52", "After the beating her brother helps Naddo to his feet. The two go east towards work. The account stops following them at a corner, so even a reader who knows their destination cannot see them arrive."), "ink", 19, "plain");
  rule([843, 37], [843, 921], "double");

  // Keep the event and the reading of it separately selectable. A wrong
  // inference is an observation about the witness, not about the subject.
  text(1109, 63, "Other onlookers", 29);
  text(1109, 96, "What a listener brings to a scene", 18, "caption");
  const comparison = (i, id, title, locator, refs, first, last, finding, tint) => {
    const y = 145 + 134*i;
    text(1110, y-7, title, 15, "heading", tint);
    const cite = note => ({ locator, refs, note });
    card(id+"-before", 972, y+9, 204, 65, first[0], first[1], cite(first[2]), tint, 18);
    card(id+"-after", 1249, y+9, 223, 65, last[0], last[1], cite(last[2]), tint, 18);
    trace(id, id+"-before", id+"-after", finding[0], cite(finding[1]), tint);
    text(1110, y+101, finding[0], 16, "caption");
  };
  comparison(0, "river", "Prologue · The Deisa", "Prologue · Saevar by the river", [1],
    ["Voices at night", "Soldiers singing", "The sculptor can hear the forces across the river singing as his own people do. That unexpected resemblance complicates the hatred he thinks a soldier should feel."],
    ["A line of fires", "More men opposite", "He cannot pick out the individual figures on the other bank. What the pattern of campfires does convey is the imbalance in numbers before the second battle."],
    ["Saevar counts fires across the river.", "The indications are uneven. The sight of the fires supports an estimate of the hostile force. The beauty of the voices leaves the moral character of any individual enemy unsettled."], "blue");
  comparison(1, "song", "Chapter 5 · The wood", "Chapters 2 and 5 · the cradle song in Astibar", [2],
    ["A remembered tune", "Devin plays it", "Devin and his father could share the tune when very little else passed between them. Having the melody is compatible with growing up ignorant of its geographical origin."],
    ["A city of towers", "Alessan knows it", "Alessan recognizes the song of Avalle. Catriana supplies words for the tune and Devin hears the place named in a way that makes his own childhood sound different."],
    ["Others know more than the singer.", "The recognition belongs to other Tiganese before it belongs to Devin. His ability to repeat the name confirms what Alessan has inferred from a performance in another province."], "gold");
  comparison(2, "dive", "Chapter 17 · The Dive", "Chapter 17 · Devin in the rigging · Töyrylä, Multiple Focalization", [3, 4],
    ["Brandin watches", "Devin reads his face", "In the waiting crowd Devin looks for a sign of what it costs the king to let a woman risk her life. He takes the outward stillness as evidence about the man’s capacity for feeling."],
    ["Dianora surfaces", "A judgment revised", "The king’s response when the diver comes back to shore makes the singer reconsider. Töyrylä compares this view from the ship with the accounts nearer the ceremony."],
    ["The second look changes Devin’s first verdict.", "The square might suggest that anyone can read another’s feelings in a face. The Dive gives a counterexample. Devin needs to see what happens when the danger has passed."], "teal");
  comparison(3, "fool", "Chapter 17 · The fool", "Chapter 17 · the man in the rigging and Rhun · Töyrylä on p. 661", [3, 4, 5],
    ["A sailor answers", "Brandin’s fool", "A description by someone next to Devin can supply an office at court. It supplies no history of how the man came to hold that office."],
    ["Alessan looks", "A baffling affinity", "What the prince feels at the sight of Rhun exceeds the information his companion can obtain by asking a sailor. He still cannot account for the sense of a bond."],
    ["A title can hide a life.", "Webb’s distinction matters here. The later recognition available to a reader cannot be moved backwards into Alessan’s thoughts by treating his sense of kinship as knowledge."], "violet");
  comparison(4, "reunion", "Chapter 18 · Solinghi’s", "Chapter 18 · the embrace · Töyrylä, Communal Viewpoints", [3, 4],
    ["Baerd and Naddo", "Two names heard", "In a tavern in Senzio the two boys of the old square meet as men. Both their names and the intensity of their feeling are available to the company around them."],
    ["The patrons decide", "They misread the bond", "The patrons make a confident inference about the relationship. They have never seen the two boys share the fireside of the sculptor’s household."],
    ["Few know the history behind the names.", "Where the soldiers grasped the response to a word they could not retain, these onlookers hear the words but still get the history wrong. Töyrylä treats the tavern as a communal point of view."], "gold");
  comparison(5, "release", "Chapter 20 · The hill", "Chapter 20 · Valentin and d’Eymon after Brandin’s fall · Webb, Three strands of action", [3, 5],
    ["A name returns", "Valentin speaks", "The king’s spell has ended. Dianora can test that possibility because a man from Ygrath stands close enough to hear what the dying speaker says."],
    ["The chancellor", "His face gives an answer", "The response on d’Eymon’s face tells Dianora that this time a foreigner hears the name. It matters that he is from outside the province."],
    ["Dianora now reads the chancellor’s face.", "The position of the observer has reversed. The face in the square revealed the survival of a memory within a people. The face on the hill reveals that the name can travel beyond them again."], "teal");
  return sheet("-faces", "The name on their faces",
    "Read down the soldiers’ column. The cross belongs to a word they cannot keep. The eye belongs to the reaction they can read. Follow its line back to the residents. Open circles leave questions unanswered in this scene. Select the arrows on the right to compare six other acts of recognition.",
    { chart: "diagram", archetype: "board", cartouche: [216, 96], spec },
    [], [extract, sample, sources[5], sources[9], toyryla, webb], critical + " The three tests apply to the afternoon only. The map of the cry below the table indicates direction, without proposing a distance at which anyone heard it.");
}

// The first run follows the order of the recollection. The break separates
// remembered history from the main year. Number the scenes, not the days.
function timeline() {
  const tracks = [
    ["dianora", "Dianora", "Older sister", "#21645c"],
    ["brother", "Her brother", "From the square", "#2e5478"],
    ["pressure", "Authority", "King and soldiers", "#994032"],
    ["witness", "Onlookers", "What they know", "#754c22"],
    ["singers", "Musicians", "Devin and allies", "#66458a"],
    ["prince", "Alessan", "The campaign", "#345e40"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  const events = [], eras = [], ticks = [];
  function beat(t, track, id, name, date, evidence, kind = "milestone") {
    const segment = t > 22 ? "later" : "memory";
    events.push({ id, track, t, segment, name, date, books, major: true, kind, ...evidence });
  }
  beat(1, "pressure", "stevan", "Stevan falls", "First Deisa",
    episode(5, "Baerd’s account in the wood", "Brandin has sent his younger son south from Corte. Valentin kills Stevan on the riverbank. The history comes to Devin much later, in the Sandreni wood.", 1), "battle");
  beat(2, "prince", "camp", "The two princes", "Five days later",
    episode("Prologue", "Valentin visits Saevar", "Valentin has walked among the campfires. Corsin and Loredan have done the same. The enemy army is close enough for voices to travel between the camps."));
  beat(2, "witness", "fires", "The far bank", "Before dawn",
    episode("Prologue", "Saevar’s estimate", "A sculptor who came to war with a sword listens to the other side singing. The number of fires across the Deisa tells him how little chance his side has."));
  beat(3, "brother", "father", "Saevar dies", "Second Deisa",
    episode(7, "Dianora names her father", "The child too young to accompany Saevar to the front loses his father at the second battle. Dianora remembers the unfamiliar weapon the sculptor took with him.", 4), "death");
  beat(4, "pressure", "spell", "Renaming", "After defeat",
    episode(5, "Baerd on the cost of defeat", "Brandin ruins the towers of Avalle and strips the province of Tigana of its name. The new public names honour his son and the neighbouring province.", 1, 6));
  beat(5, "dianora", "name", "Lower Corte", "A first time",
    chapter("1", "The opening asks when Dianora first used the new name. Her memory of saying it comes before the story of her brother saying it."));
  beat(6, "brother", "birthday", "Fifteen", "Autumn",
    chapter("2–3", "Dianora has turned sixteen. When her brother turns fifteen she makes a cake to share among the five at home."));
  beat(7, "dianora", "signal", "A noise at night", "Before sleep",
    chapter("6", "He lets her hear him coming in. Only then can she sleep. This first sound is meant for her alone."));
  beat(8, "dianora", "open", "An open window", "Spring morning",
    chapter("7–8", "Airing the room puts her in a position to hear the soldiers too."));
  beat(9, "pressure", "town", "Which town?", "In the square",
    chapter("9–12", "A soldier insists on the town’s name after the boy has given him the square and the streets."));
  beat(10, "brother", "lower", "The new name", "After Naddo",
    chapter("13–19", "Naddo answers twice. The other boy gives in and says Lower Corte. For this morning they can go."));
  beat(11, "brother", "detours", "Earlier starts", "Through spring",
    chapter("20–22", "The boys vary their way to work. They seldom escape the patrol."));
  beat(12, "dianora", "same", "The same window", "Holiday afternoon",
    chapter("22–23", "Dianora watches whenever they take the way across the square. One holiday they set out after lunch."));
  beat(12, "brother", "lunch", "After lunch", "A half day",
    chapter("23–24", "The boys cross the square to work on a holiday afternoon. The patrol surrounds them in the middle."));
  beat(13, "pressure", "price", "Twenty gold ygras", "A soldier’s offer",
    chapter("24–27", "Four men from Asoli arrive. A soldier promises the first to repeat the name a small fortune."));
  beat(14, "witness", "failure", "No reply", "Four merchants",
    chapter("29–32", "Naddo answers the demand for the old name. No trader can repeat it."));
  beat(15, "dianora", "watchers", "More faces", "Other windows",
    chapter("34–37", "Her brother refuses. Now that others are watching, Dianora fears the soldiers will feel obliged to assert their authority."));
  beat(16, "pressure", "blade", "The sword", "An order",
    chapter("38–43", "The men from Asoli step clear. The soldier wounds the boy and again demands the name."));
  beat(17, "brother", "cry", "Three cries", "Tigana",
    chapter("44–45", "His sister hears him give the old name three times. His obedience has become a public act of defiance."));
  beat(17, "witness", "retain", "A name to keep", "Residents",
    chapter("45–46", "As the cry carries across the square, the residents can hold the name and the pride in it."), "discovery");
  beat(18, "pressure", "faces", "They read faces", "Soldiers",
    chapter("46–47", "The soldiers look around. They cannot keep the name, yet they see what their demand has stirred in the crowd."), "revelation");
  beat(19, "dianora", "curtains", "Curtains drawn", "The corner",
    chapter("48–52", "The soldiers beat both boys. Dianora waits for them to turn out of sight before she lets herself cry."));
  const add = (t, track, id, name, ch, scene, note, ...also) =>
    beat(t, track, id, name, ch === "Epilogue" ? ch : "Ch. " + ch, episode(ch, scene, note, ...also));
  add(20, "brother", "beach", "A riselka", 8, "A farewell at home",
    "Baerd returns from the beach with news of what he has seen. The separation that follows ends the intimacy into which loss had driven the two siblings.", 3);
  add(21, "dianora", "voice", "Another accent", 7, "The road through Certando",
    "The young exile learns to sound like a native of the highlands. She carries that identity through the border forts back to the province from which she fled.");
  add(22, "dianora", "tribute", "Tribute", 7, "The galley at Stevanien",
    "A woman born in Tigana would have been exempt. Treated as a Certandan, Dianora can be taken aboard a ship bound for the man she intends to kill.", 2);
  add(23, "pressure", "duke", "A duke dies?", 1, "The talk in Astibar",
    "News of Sandre’s death sets off a debate over Alberico’s motives in allowing a public funeral. What the crowd thinks it knows will prove dangerously incomplete.");
  add(24, "singers", "bird", "Wine at the Bird", 2, "Tannery Lane",
    "Devin meets Rovigo over wine. The singer takes the encounter as a chance one. The merchant can already name the household that will shelter the fugitives.");
  add(25, "singers", "rites", "A first lament", 3, "The Sandreni Palace",
    "The singers perform at the mourning rites. Devin’s curiosity about Catriana leads him away from the courtyard and towards a discovery about the night’s vigil.");
  add(26, "pressure", "herado", "The informer", 4, "Alberico interrupts the vigil",
    "At the lodge the invader names Herado, a grandson of the duke. The family gathering that was supposed to conceal a plot has exposed the conspirators.");
  add(27, "brother", "history", "Baerd’s history", 5, "In the Sandreni wood",
    "Under cover of darkness Baerd tells Devin about the two invasions. He gives the sequence that leads from the division of Brandin’s army to a province the listener cannot at first name.");
  add(27, "singers", "cradle", "A cradle song", 5, "Catriana sings of Avalle",
    "The childhood tune Devin was playing in Astibar now has words. Under the imposed names there survives a home whose loss he can feel even without memories of his own.");
  add(28, "prince", "oath", "A singer joins", 5, "In his mother’s name",
    "Devin asks to join the exiles. Alessan knows that the pledge carries more weight than Devin realizes. He and Baerd can remember the mother the singer never knew.", 2);
  add(29, "singers", "supper", "Rovigo’s guests", 6, "The gate and the late meal",
    "The singers are intercepted on the road. A welcome and a meal bring them into contact with Alais and Selvena, and Devin revises his account of the meeting at the Bird.");
  add(29, "pressure", "vial", "A father’s visit", 6, "Tomasso’s last dream",
    "The prisoner sees his father offer a vial. The plot that protected the duke in his coffin has left his son in the hands of the torturers.");
  add(30, "singers", "water", "A winter leap", 9, "Tregea bridge, recollected",
    "Catriana proposes to fake her own death. Downstream Devin and Baerd must wait in the winter dusk to see whether the river will bring her within reach.");
  add(31, "prince", "bond", "Erlein bound", 9, "The argument by the river",
    "Alessan takes control of Erlein’s service. The troubadour insists there are reasons, including safety on the roads, for opposing the prince’s purpose.");
  add(32, "singers", "borso", "A dream at Borso", 10, "Catriana’s troubled sleep",
    "In Alienor’s castle Catriana revisits the bridge in a dream. Memories of her parents bring back the ring, her origin and the argument that ended her childhood at home.");
  add(33, "pressure", "attack", "An attempt", 8, "Camena in the audience chamber",
    "Dianora’s intervention saves the king from the singer’s attack. Isolla’s words expose the quarrel between Brandin and the royal household across the sea.", 3);
  beat(34, "dianora", "rescue", "Alone that night", "After the rescue",
    episode(8, "The saishan · Webb on the spring parallel", "On a much later spring Ember Day, Dianora saves Brandin’s life. Alone that night, she is swept back into the history of the family his conquest broke.", 3));
  beat(34, "brother", "baerd", "Night Walkers", "Baerd",
    episode(11, "The hill · Webb on the Night of the Dead", "Webb pairs the siblings on this night. Far from his sister, Baerd fights for the Night Walkers and wins the prospect of help against the king she has saved.", 3));
  add(35, "prince", "marius", "A king’s promise", 12, "Braccio Pass",
    "Devin watches the meeting from the heights. Marius is willing to risk his own new position for an agreement that will change the balance between the foreign rulers.", 8);
  add(35, "dianora", "pool", "The garden pool", 13, "A riselka in the King’s Garden",
    "While Alessan is riding out from Borso, Dianora has gone into the garden. What the riselka shows her leads her to the sea and the revival of a Chiaran ceremony.");
  add(36, "prince", "ducas", "Ducas turns", 14, "Pursuit in the pass",
    "An encounter with outlaws brings Alessan together with one of the defenders of Borifort. The confrontation turns into a chance to strike the pursuing Barbadians.");
  add(37, "singers", "cairns", "The cairns", 15, "Crossing at sunrise",
    "South of the forts, Devin enters his native province for the first time since infancy. The moment refuses to supply the rush of feeling he has prepared himself to expect.");
  add(38, "prince", "curse", "A mother’s curse", 15, "Pasithea at the Sanctuary",
    "Pasithea has summoned her last living son. She calls his long wait cowardice. He tries to explain how the object of his campaign has changed since he left her.");
  add(38, "witness", "spy", "An eavesdropper", 15, "Savandi flees",
    "An unintended listener makes the private meeting dangerous. Devin chases the man before news of Alessan’s presence can get back to the power that occupies the province.");
  add(39, "brother", "envoys", "Envoys at Ortiz", 16, "The Quileian flag",
    "Baerd, Sandre and Catriana keep watch as Siferval receives the emissaries. The promises made in the high pass have begun to produce visible consequences.");
  add(40, "pressure", "abdication", "A new realm", 17, "The library, recalled",
    "Brandin tells Dianora that Girald will succeed him in Ygrath. He means to rule the western provinces in their own right. The news unsettles Alberico in chapter 16.", 8);
  add(41, "singers", "ship", "The Sea Maid", 16, "Rovigo’s river meeting",
    "Alais sails on the annual voyage. At Tregea her father rows to meet the men waiting on the bank and discovers that his former duke is alive.");
  add(42, "dianora", "dive", "The ring", 17, "The ceremony in the harbour",
    "Dianora enters the water before the assembled ships and recovers the ring. The old ceremony gives Brandin’s new claim to the western provinces a public form.", 2);
  beat(42, "witness", "affinity", "A likeness felt", "Ring Dive",
    episode(17, "Töyrylä · Multiple Focalization · p. 661", "In the passage Töyrylä quotes, Alessan feels a connection with Rhun. The fool’s visible anxiety draws the prince even though he cannot explain the connection.", 2));
  add(43, "singers", "shore", "She returns", 17, "Devin looks again",
    "The watcher in the rigging has read Brandin’s stillness as coldness. The return of the diver obliges him to reconsider that verdict.", 2);
  add(44, "brother", "naddo", "Two names", 18, "Solinghi’s · the embrace",
    "Baerd and Naddo recognize each other. To the patrons the spoken names and the embrace seem clear evidence of a bond. They get the nature of it wrong.", 2);
  add(45, "singers", "comb", "A hidden blade", 18, "The weapon market",
    "Catriana can buy a poisoned weapon that looks like a woman’s ornament. The choice grows out of the difficulty of getting two rival armies to commit themselves.");
  add(46, "pressure", "anghiar", "Anghiar dies", 18, "The Governor’s Castle",
    "A Barbadian envoy lies dead. Catriana’s public cry from the window points the blame west before she jumps into the garden.");
  add(47, "prince", "lament", "A second lament", 19, "At Solinghi’s",
    "The prince plays and Devin sings the lament he sang at Sandre’s funeral. This time their grief is for Catriana. Listeners gather in the street.");
  add(48, "singers", "saved", "Another window", 19, "Erlein’s return",
    "The wizard comes in through the window carrying the woman for whom they have just sung. Catriana can finally speak to Alessan about her father’s departure before the Deisa.");
  add(49, "pressure", "invasion", "The border falls", 19, "Word from both directions",
    "Alberico’s armies have crossed the frontier. Brandin’s ships are coming south from Farsaro. The rivals will meet outside Senzio.");
  add(50, "brother", "defend", "Holding the ridge", 20, "The King’s Guard advances",
    "Baerd and his allies defend the wizards south of Brandin’s hill. The two boys from the square face the king’s forces again on much less unequal terms.");
  add(50, "prince", "aid", "A distant answer", 20, "The link to Certando",
    "At Borso, Elena understands the summons. The Night Walkers can help hold back the stronger sorcerer while the men on the ridge decide how long to prolong the contest.");
  add(51, "pressure", "release", "The last spell", 20, "The signal and the valley",
    "The wizards withdraw their help from Alberico. Brandin’s final expenditure of power destroys his rival and lets the man kept as his fool act for himself.");
  beat(52, "witness", "reader", "The reader learns", "Rhun’s viewpoint",
    episode(20, "Rhun’s thoughts · Töyrylä and Webb", "The change of viewpoint identifies Rhun as Valentin. Webb stresses that Alessan never learns that this man was his father.", 2, 3), "revelation");
  add(52, "dianora", "bladehill", "A king struck", 20, "The blade on the hill",
    "Dianora sees Rhun drive his blade into Brandin. The chancellor’s response to the old name tells her that the barrier to hearing it has fallen.");
  add(53, "dianora", "sea", "To the water", 20, "The northern goat track",
    "Leaving Scelto with the dead, Dianora goes down towards the shore. The sea to which the garden vision pointed has come to mean more than the Dive.");
  add(54, "brother", "towers", "Avalle again", "Epilogue", "Baerd’s plans",
    "Above the valley Baerd imagines towers, bridges and houses rising. He still does not know what became of his sister.");
  add(55, "witness", "riders", "Three riders", "Epilogue", "The path above the Sperion",
    "Baerd, Sandre and Devin see a riselka together. The encounter leaves futures open. The text does not assign each rider an outcome.");
  for (const [id, label, dates, first, last] of [
    ["river", "The Deisa", "Prologue · Ch. 5", 1, 4],
    ["home", "At home", "Ch. 8 · ¶1–6", 5, 7],
    ["spring", "Morning", "¶7–19", 8, 10],
    ["games", "Detours", "¶20–24", 11, 12],
    ["holiday", "The wager", "¶24–52", 13, 19],
    ["parting", "Exile", "Ch. 7–8", 20, 22],
    ["vigil", "The vigil", "Part I", 23, 29],
    ["night", "Embers", "Parts II–III", 30, 35],
    ["split", "Two roads", "Part IV", 36, 41],
    ["last", "Dive and battle", "Part V", 42, 53],
    ["end", "After", "Epilogue", 54, 55],
  ]) {
    const segment = last <= 22 ? "memory" : "later";
    eras.push({ id, segment, t0: first - .5, t1: last + .5, label });
    ticks.push({ segment, t: (first + last) / 2, label: dates, major: true });
  }
  const links = [];
  const join = (from, to, label, evidence, kind = "causal") => links.push({ from, to, label, kind, books, ...evidence });
  join("town", "lower", "A demand", chapter("9–17", "The soldier will settle for nothing less than Lower Corte."));
  join("price", "failure", "The wager", chapter("27–32", "The offered gold gives the four men every reason to try."));
  join("retain", "faces", "Pride", chapter("46–47", "The crowd makes the effect of the cry legible to the soldiers."));
  join("cradle", "oath", "The words", episode(5, "Devin’s answer", "The words of the cradle song allow the listener to name himself. He commits his voice to Alessan’s cause."));
  join("rescue", "baerd", "One night", episode(11, "Webb’s comparison of chapters 8 and 11",
    "Webb sets the siblings’ contrary actions on the same night. Dianora has preserved the life Baerd needs help to end. Neither sibling knows what the other has done.", 3, 6), "convergence");
  join("affinity", "shore", "Another look", episode(17, "The two men on the ship", "The Dive lets one musician see the fool’s distress and the other revise a reading of the king’s face. They have watched the same danger from the same ship.", 2), "convergence");
  join("reader", "bladehill", "A name", episode(20, "Rhun acts", "The reader can name the hand that strikes. In the scene itself it takes another utterance of Tigana for the chancellor to show that the name is audible.", 3), "convergence");
  const chronology = {
    basis: "The prologue and chapter 5 supply the war that precedes the memories in chapter 8. A break separates the tribute voyage from the main action, which runs from the autumn vigil through spring, battle and epilogue.",
    uncertainty: "The intervals are unequal. Shared positions group related scenes, without implying identical clock times. Webb pairs the two Ember Day scenes. Chapter 17 looks back to the change of government already reported in chapter 16. The charts stop at the riders’ encounter.",
    travel: "In the square follow the boys only to the corner. After the long break, compare the southern route to the Sanctuary with the voyage to Senzio. The linked intervention at the battle joins the ridge and the castle without moving Elena across the Palm.",
    refs: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  };
  const routes = [];
  function guide(id, name, note, sequence) {
    const visits = sequence.map(([key, label, note]) => {
      const e = events.find(e => e.id === key);
      return { id: id + "/" + key, place: e.name, label, locator: e.locator, refs: e.refs, note };
    });
    routes.push({ name, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))] });
  }
  guide("window", "Dianora’s recollection", "Return to the same window as the soldiers’ demand changes from the new name to the old one.", [
    ["name", "Who said it first?", "Dianora begins by trying to place her own use of the imposed name. Only after this question does she turn to what she heard the boys say."],
    ["birthday", "Counting the household", "The cake is shared five ways. Naddo the apprentice belongs to that count, so what she will see from the window concerns two members of her household."],
    ["signal", "An intended listener", "The brother can make his return audible to the one person waiting for it. That private arrangement establishes what a sound can do between these children."],
    ["open", "An accidental listener", "No one in the square has to tell Dianora what happened. It is her decision to air the room that puts her within earshot."],
    ["town", "The extent of an answer", "A child can name every approach to the square without satisfying the soldier. The settlement as a whole has become a test of obedience."],
    ["lower", "A name in two voices", "This morning the apprentice’s readiness to answer does not excuse the other boy from saying the same thing. Later the order of the two speakers will matter again."],
    ["detours", "A choice of streets", "Repeated encounters take up less space in the telling than the first one. The change in departure time shows how far the patrol reaches into ordinary work."],
    ["same", "The price of watching", "She can make a habit of standing at the window only when the boys go this way. A different route takes them out of her view."],
    ["lunch", "A different hour", "The half holiday accounts for the change to an afternoon departure. The boys have changed their hours and still encounter the same men."],
    ["price", "An inducement", "Twenty gold ygras makes it hard to explain the merchants’ silence as simple reluctance. They would benefit from a correct answer."],
    ["failure", "A word without an echo", "Naddo has pronounced the old word clearly enough. The strangers’ inability to give it back is what the soldiers meant to demonstrate."],
    ["watchers", "A second audience", "When she sees people at other windows, Dianora realizes that the same game now puts the soldiers’ authority on view."],
    ["blade", "A visible injury", "The blood on the cloth can be seen upstairs. What follows will be just as public, though much less easily controlled by the man with the sword."],
    ["cry", "An order obeyed", "Her brother has done exactly as commanded. The threefold delivery reaches far beyond the small group for whose amusement he was told to speak."],
    ["retain", "What the street carries away", "The local listeners retain a name and the pride with which it was given. This is the first result of the soldiers’ experiment that they did not want."],
    ["faces", "Reading the listeners", "The men who set the test can understand their mistake by looking around them. That evidence is available even after the word has gone."],
    ["curtains", "The limit of the view", "She remains until her brother has helped the apprentice away. She can describe their turn, but the reader does not follow them to work."],
  ]);
  guide("father", "At the Ring Dive and after",
    "Trace the difference between the father readers can identify and the man his son can see. The two vantage points stay separate to the end.", [
      ["stevan", "A death that outlasts a battle", "The death of the invader’s son is the reason to look again at what happened to the enemy father who killed him."],
      ["camp", "The prince speaks freely", "Before the spell the father can talk to an artist about what he fears for his sons. The openness of the exchange makes the later restraint harder to bear."],
      ["fires", "What cannot be counted", "Saevar’s guess about the coming defeat rests on evidence across the water. He has no means of guessing the peculiar form that his friend’s survival will take."],
      ["spell", "A name taken away", "Baerd’s history explains what happened to the country. The personal story of the prince remains incomplete even after Devin understands the collective punishment."],
      ["curse", "The son’s obligations", "Pasithea addresses the one son left to her as the person who must act for a dead family. Neither side of the quarrel can make use of what the ending reveals."],
      ["affinity", "Recognition withheld", "The mysterious feeling belongs to Alessan at this moment. Töyrylä draws attention to the restricted knowledge available from the ship."],
      ["reader", "A new point of view", "Only the disclosure from within Rhun’s experience supplies the missing identity. The reader may remember the harbour encounter differently from this point on."],
      ["bladehill", "The consequence on the hill", "Dianora can see the released man and the chancellor. The knowledge available to her here does not become a message delivered to the prince on the other ridge."],
    ]);
  guide("return", "Dianora’s two shores",
    "The sequence of voyages begins with a borrowed voice. The woman who contrives to be taken as tribute later volunteers to go into the harbour herself.", [
      ["father", "A sculptor’s daughter", "Dianora’s name in the tribute chapter connects her to the man remembered on the riverbank. Her father’s death supplies an intimate motive for the journey."],
      ["beach", "A brother goes away", "A sighting beside the sea changes her brother’s direction. Only later does the telling allow a reader to set her own encounter with a riselka alongside his."],
      ["voice", "A disguise that can be heard", "Where Naddo was made to say the right name, Dianora needs listeners to hear the right accent. The voice she cultivates makes a new origin credible."],
      ["tribute", "The rule that excludes her", "The prohibition on taking anyone from the conquered province is meant to keep enemies away. Her devised identity turns the restriction into a way to reach the king."],
      ["attack", "A chance to let him die", "An assassin offers her the result she once intended to achieve herself. In the moment of danger her response protects the man who destroyed her home."],
      ["rescue", "The past comes back", "The memories of the square enter the account at this point in the novel. The extended early sequence on the chart is what returns to her on this particular night."],
      ["pool", "Her own vision", "The pool narrows a whole tangle of possibilities to an image of the sea. Nothing in the image gives the reader a date or the outcome of the ceremony."],
      ["abdication", "A kingdom at stake", "A king who has ceded his earlier crown must win assent from the people among whom he intends to remain. The water ceremony now has political consequences."],
      ["dive", "An answer in public", "The diver can bring back a token that the waiting people can see. That public assurance has a different meaning for the man whose life she saved in private."],
      ["sea", "A last descent", "No fleet watches her go into the water here. This return to the shore comes after the two deaths on the hill and after her last instructions to Scelto."],
    ]);
  guide("duchy", "From mourning to a real loss",
    "A public ritual opens a path to conspiracy. The song first offered for a living man returns when the singers believe Catriana dead.", [
      ["duke", "A public concession", "A funeral with full rites looks like a conciliatory gesture. It also creates the conditions in which the rulers of the city can learn who still honours the duke."],
      ["bird", "A carefully casual meeting", "A singer seeking a drink is easy to meet if the right people know where he has gone. The purpose of this meeting will become clear only after the arrests."],
      ["rites", "A company at work", "For Menico the performance is an opportunity. For the singers who follow the politics of the household it is also access to a palace."],
      ["herado", "The enemy inside", "Herado’s information makes the private vigil perilous before the plotters even reach the lodge. The lie about Sandre’s death still protects one participant."],
      ["vial", "A father in a dream", "Tomasso cannot know how to account for his visitor. The reader who has seen Sandre alive can give a different account of the event."],
      ["supper", "The other household", "Rovigo’s family have no reason to expect these guests. A home and a meal make the apparent good fortune of the meeting in Tannery Lane intelligible."],
      ["ship", "A dead man recognized", "When Rovigo kneels on the riverbank the news of the duke’s death has come full circle. The merchant has been risking his own family throughout."],
      ["lament", "A different dedication", "The same music now has different force for the performers. The listeners at the inn can hear the loss without knowing the reason."],
      ["saved", "A return through a window", "The supposed victim of the fall arrives alive. As at the beginning of the book, the people performing the rites know less than another participant."],
    ]);
  guide("leap", "Catriana’s two falls",
    "Catriana wants the people who see her first jump to believe her dead. At the castle she expects to die and has to rely on help she has not arranged.", [
      ["cradle", "Giving someone else a past", "The woman who supplies the words of a song for Devin knows what it means to discover a family history kept from a child."],
      ["water", "A reception downstream", "The companions’ position on the bank is the difference between the story outsiders will be told and the survival on which the plan depends."],
      ["borso", "The danger remembered", "The dream interrupts any easy assumption that surviving the river leaves the event behind. In the castle the memories of the bridge and of the cottage return together."],
      ["envoys", "The pressure builds", "Watching the emissaries arrive confirms that the prince has found help. The remaining obstacle is the reluctance of the rival rulers to risk their gains."],
      ["comb", "An opportunity", "A commonplace ornament can cross a guarded threshold. Catriana has spent the afternoon deciding what her companions would try to prevent if they knew."],
      ["anghiar", "The public part", "The weapon is used in a room. The declaration is made at a window where anyone below can hear. An attack by a single person can now be read as a political act."],
      ["lament", "What those below believe", "The prince and the singer respond to what their eyes have told them. Neither has seen what happened to Catriana in the interval before they return to the inn."],
      ["saved", "A reason to revise the story", "The wizard can supply an account of the fall that the onlookers could not give. Surviving also lets Catriana reconsider her father’s decision to keep his family alive."],
    ]);
  guide("coalition", "How the ridge holds",
    "Follow the allies and the unwilling participant whose separate interventions make it possible to affect the balance of power in the valley.", [
      ["history", "Divided provinces", "Baerd’s account begins with armies defeated one at a time. It establishes the cost of treating the restoration of a single province as a sufficient aim."],
      ["oath", "An unexpected recruit", "Alessan has one more singer, capable of moving from town to town with the company. Devin will also turn out to be a useful runner."],
      ["bond", "Service without consent", "Erlein joins the mission under compulsion. His later contribution does not settle the argument over whether the prince was justified in taking away his choice."],
      ["baerd", "A debt beyond the pass", "Baerd has fought on behalf of people whose fields are threatened by an enemy he recognizes. The help he wins will come from far outside the valley at Senzio."],
      ["marius", "An opening to the south", "The proposal made to Marius depends on the ruler of Quileia taking an interest in a conflict north of the mountains."],
      ["ducas", "A defender of Borifort", "A man capable of fielding a band of armed followers is useful in a very different way from an absent king. Ducas will help protect a fixed position."],
      ["spy", "What a runner can stop", "A single listener might have put an end to the plan by identifying the visitor to the Sanctuary. The chase is an effort to stop that knowledge travelling."],
      ["invasion", "The armies converge", "The news from sea and land supplies the two conditions for using the position the companions have scouted south of town."],
      ["defend", "A line against the Guard", "The intervention can last only if the wizards are protected. A ridge within reach of Brandin’s mind is also within reach of his soldiers."],
      ["aid", "A summons at Borso", "The women can answer from another province. This intervention appears to the men at the battle as a change in the strength of their defence."],
      ["release", "Withdrawing support", "The aim has never been to give Alberico a victory. The timing of the withdrawal makes Brandin spend the power that has sustained a much older wrong."],
    ]);
  guide("signs", "What a sign can tell",
    "Three meetings with a riselka offer a way of reading the ending. The last meeting leaves even the identity of the person most at risk uncertain.", [
      ["beach", "A story brought home", "His sister has only Baerd’s report of the encounter on the beach. His decision to leave gives that report consequences she will have to live with."],
      ["pool", "A woman’s path", "The pattern of the single woman who sees a riselka makes the vision intelligible to Dianora. Her first way of following it is to plan the Dive."],
      ["dive", "A possible fulfilment", "On the day of the ceremony the sea and the crowd match the terms of the vision. That need not exhaust what the image can mean."],
      ["sea", "A second reading", "The final walk brings the image of entering water back into play in an utterly different context from the public celebration."],
      ["towers", "A brother’s hope", "Baerd’s plans are stated as wishes. The hope of finding his sister remains among them, even as he suspects he may never learn her fate."],
      ["riders", "A sign shared by three", "The three men are together when they see the figure beside the road. The novel closes without distributing their futures among them."],
    ]);
  return sheet("-timeline", "What reaches the window",
    "Start with the voices across the Deisa. The window enlarges one afternoon of a much longer history. After the break, the two siblings pass the same spring night on opposite sides of the struggle over Brandin. At the Dive compare Alessan’s sensation of kinship with what the reader will discover on the hill.",
    { chart: "timeline", archetype: "chronicle", calendar: "From the Deisa to the three riders", cartouche: [330, 39],
      scale: { unit: "passage", xLeft: 146, xRight: 1368, breakGap: 24,
        segments: [
          { id: "memory", t0: .5, t1: 22.5, mode: "linear", weight: 22, breakAfter: true },
          { id: "later", t0: 22.5, t1: 55.5, mode: "linear", weight: 33 },
        ] },
      chronology, axis: { ticks }, eras, tracks, events, links },
    routes);
}

// A west–east strip through the district. The window fronts face out of the
// page. The two small emblems below the Triad stand for the lost sculptures.
const teal = "#235f59", red = "#963f29", stone = "#e1c392", blue = "#315b83";
const scale = 6;
function ledge(x, y, central) {
  const w = central ? 176 : 120, h = central ? 158 : 115;
  const masonry = (a, b, width, depth) => shape(box(a, b, width, depth), "masonry", stone);
  const figure = (dx, flip, hat) => {
    const watcher = person(dx, 38, { scale, dress: "robe", hat, flip, tint: teal });
    // Detail strokes render above masonry. Keep robe folds behind the sill.
    watcher.lines = watcher.lines.filter(l => l.points.every(([, y]) => y < -3));
    return watcher;
  };
  return place(group(
    arch(-w/2, -h, w, h, { tint: stone, kind: "masonry" }),
    arch(12-w/2, 12-h, w-24, h-12, { tint: "#fff0c6", kind: "glass" }),
    times(9, i => {
      const point = r => [Math.cos(Math.PI*i/8)*r, -h+w/2-Math.sin(Math.PI*i/8)*r];
      return line([point(w/2-12), point(w/2)], 1.1);
    }),
    central ? figure(-2, false, "long") : [figure(-20, false, "bun"), figure(20, true, "hair")],
    [-1, 1].map(sign => {
      const p = (dx, v) => [sign*(w/2-12-dx), v];
      return shape([p(0, 0), p(0, -h+w/2), p(11, 24-h), p(30, 19-h), p(15, -35), p(23, 0)], "roof", red);
    }),
    masonry(-w/2, 0, w, 44), masonry(-w/2-9, -3, w+18, 11), masonry(-w/2-5, 37, w+10, 7),
    times(7, i => line([[w*(i-3)/8, 11], [w*(i-3)/8, 34]], 1, "wall", 1.5)),
  ), x, y);
}
function temples(x, y) {
  const temple = group(
    shape(box(-37, -60, 74, 60), "interior", "#997955"),
    times(4, i => shape(box(-38+i*22, -60, 10, 60), "masonry", "#f1d6a5")),
    shape(box(-44, -65, 88, 9), "masonry", stone),
    shape([[-47, -65], [0, -97], [47, -65]], "roof", red),
    shape(box(-43, -6, 86, 8), "masonry", stone),
    shape(box(-48, 2, 96, 7), "masonry", stone),
  );
  return place(group(
    [-1, 0, 1].map(d => place(temple, 102*d, d ? 0 : -29)),
    [-1, 1].map(s => place(group(
      shape(box(-31, 32, 62, 7), "masonry", stone),
      shape(box(-24, 39, 48, 28), "masonry", stone),
      shape(box(-34, 67, 68, 8), "masonry", stone),
      line([[-9, 41], [-2, 48], [-7, 52], [6, 66]], 1.8),
    ), 50*s, 0)),
  ), x, y);
}
function square(x, y) {
  return place(group(
    // The three fans of sound point to the open windows.
    [-1, 0, 1].map(d => place(group(
      [-1, 0, 1].map(k => shape(ribbon([[k*7, -31], [k*31, k ? -91 : -119]], 2, 9), "roof", red))
    ), 0, -158, { turn: 61*d, scale: d ? 1.6 : 1 })),
    person(-152, -58, { scale, dress: "cloak", tint: red, flip: true, hold: "sword" }),
    person(152, -58, { scale, dress: "cloak", tint: red, hold: "sword" }),
    person(-68, -58, { scale, tint: "#906934" }),
    person(0, -58, { scale, hat: "long", tint: blue }),
    crowd(0, 187, { scale, w: 95, n: 13, rows: 1, tint: teal }),
  ), x, y);
}
// The cry travels over the roofs in both directions (¶46).
function rooftops(blocks) {
  return blocks.map(({ points: [a, , c] }, i) => {
    const h = [17, 21, 19][i % 3];
    return place(group(
      shape(box(-16, 16-h, 32, h), "masonry", stone),
      roof(-16, 16-h, 32, 12, { style: i % 3 ? "hip" : "gable", tint: "#b66c48" }),
      [-8, 8].map(x => arch(x-3, 21-h, 6, 9, { tint: "#71543d" })),
    ), (a[0]+c[0])/2, (a[1]+c[1])/2);
  });
}
function land() {
  const anchors = {
    harbour: [239, 673], hill: [454, 605], square: [700, 579], exit: [989, 579],
    corner: [1190, 605], ledge: [700, 205], temples: [1190, 203],
  };
  const { harbour, hill, square: centre, exit, corner, ledge: sill, temples: triad } = anchors;
  const [cx, cy] = centre;
  const uphill = [harbour, [353, 651], hill, [554, 579], centre];
  const east = [centre, exit, [1108, 587], corner];
  // Chapter 8 ¶23–26. The merchants walk on the upper verge of the hill.
  // Its seaward end wraps around the quay. The square stays level.
  const slope = [[284, 625], [340, 610], [415, 585], [463, 570], [514, 561]];
  const northBank = [[244, 539], [259, 517], [266, 493], [284, 474], [313, 462]];
  const southBank = [[291, 693], [347, 681], [391, 663], [435, 636], [484, 625], [532, 606]];
  const foot = [[288, 744], [311, 737], [342, 734], [371, 716], [396, 695]];
  const verge = slope.map(([x, y]) => [x, y-17]);
  const coast = [
    [309, -50], [314, 190], [286, 237], [279, 271], [298, 307], [293, 363],
    [263, 388], [257, 412], [242, 425], [243, 472], [236, 489], [207, 515],
    [202, 531], [172, 556], [185, 569], [202, 574], [228, 560], [269, 577],
    [269, 640], harbour, [176, 667], [183, 698], [262, 729], [254, 761],
    [238, 791], [234, 814], [242, 830], [234, 867], [246, 903], [225, 933],
    [207, 943], [195, 990], [1450, 990], [1450, -50],
  ];
  const blocks = [
    ...town([1213, 466], { cols: 4, rows: 2, block: [51, 49], street: 15 }).blocks,
    ...town([1302, 641], { cols: 2, rows: 2, block: [47, 55], street: 13 }).blocks,
    ...town([323, 830], { cols: 2, rows: 2, block: [49, 45], street: 12, turn: 9 }).blocks,
  ];
  const scenery = group(
    rooftops(blocks),
    line(smooth(verge), 1), hachures(verge, { length: 8, gap: 6, weight: .6 }),
    // Keep the western approach and the last sight of the boys separate.
    shape(arrow(uphill.slice(0, -1), { tail: 6, neck: 11, head: 30 }), "roof", "#865326"),
    shape(arrow([[cx+89, cy], ...east.slice(1)], { tail: 7, neck: 12, head: 33 }), "interior", blue),
    times(4, i => {
      const x = 305+i*49;
      return person(x, heightAt(slope, x)-27, {
        scale, pose: "walk", hat: "brim", tint: ["#935f35", "#b47d32", "#895133", "#c18846"][i],
      });
    }),
    times(9, i => {
      const x = [48, 77, 61][i % 3], y = 510+i*42;
      return group(
        line(smooth([[x, y], [x+24, y-5], [x+55, y+2], [x+78, y-3]], 9), 1.2, "canal"),
        line([[x+7, y+6], [x+24, y+2], [x+38, y+5]], .8, "canal"),
      );
    }),
    ledge(...sill, true),
    [-1, 1].map(d => ledge(cx+262*d, 302, false)),
    [[485, 127, -12], [528, 94, 10], [881, 111, 9], [928, 67, -15]].map(([x, y, turn]) =>
      bird(x, y, { scale: 2.15, turn, tint: "#634735" })),
    temples(...triad), square(...centre),
    // A turn past the corner cuts off Dianora’s view.
    line([[corner[0]-116, 555], [corner[0]+33, 555], [corner[0]+33, 725]], 4),
    // Repeat the pair as a separate scene beside the label for the turn.
    person(1108, 835, { scale, pose: "walk", tint: "#906934" }),
    person(1155, 835, { scale, pose: "walk", hat: "long", tint: blue }),
  );
  const link = (label, suffix) => ({ label, hash: "#tigana-" + suffix });
  const visit = (id, place, label, p, note, ...links) => ({
    id, place, label, ...chapter(p, note), ...(links.length ? { links } : {}),
  });
  function route(name, time, tint, note, visits) {
    return { name, time: "Chapter 8 · ¶" + time, major: true, refs: [0], tint, note, visits, stops: visits.map(v => v.place) };
  }
  const routes = [
    route("Dianora", "7–22, 35–37, 52", teal, "She watches both encounters from the same upstairs room.", [
      visit("window/ledge", "Dianora’s window", "A place to listen", "7–22, 35–37, 52",
        "An open window lets Dianora hear the boys say Lower Corte one morning. She returns to watch as often as they cross this way. On the holiday she sees other faces at other windows.",
        link("The morning demand", "timeline?event=town"), link("The afternoon crowd", "timeline?event=watchers")),
    ]),
    route("Merchants from Asoli", "23–32", "#865326", "The men approach from below. A soldier calls them into the square.", [
      visit("asoli/harbour", "Harbour", "Four men uphill", "23–26",
        "Four traders climb from the harbour as the soldiers surround the boys. The soldier stops all four."),
      visit("asoli/wager", "The square", "A fortune on offer", "26–32",
        "The traders stand before the boys. Twenty gold ygras await the first who can say the old name back. Naddo speaks. No one wins.",
        link("The wager", "faces?item=wager")),
    ]),
    route("Dianora’s brother and Naddo", "44–52", blue, "The boys leave together after the beating. Dianora stays upstairs.", [
      visit("boys/cry", "The square", "Faces around the boys", "44–50",
        "Her brother’s cry carries towards the sea and the temples. The soldiers cannot hold the word. They can see what it does to the people at the windows and in the street.",
        link("What the soldiers see", "faces?item=see"), link("Who keeps the word?", "faces?item=keep")),
      visit("boys/corner", "Street corner", "The last turn", "50–52",
        "Dianora’s brother helps Naddo to his feet. He leads him east towards work. They disappear at the corner. Only now does she leave the window.",
        link("Curtains drawn", "timeline?event=curtains")),
    ]),
  ];
  // Two local insets at independent scales. Keep anchor identity for both
  // street passages when moving the drawing into the north-west corner.
  const inset = ([x, y]) => [+(.4*x).toFixed(1), +(166+.4*y).toFixed(1)];
  const small = Object.fromEntries(Object.entries(anchors).map(([id, p]) => [id, inset(p)]));
  const reduce = p => small[Object.keys(anchors).find(k => anchors[k] === p)] || inset(p);
  const streets = [uphill.map(reduce), east.map(reduce)];
  const stops = {};
  const point = (key, at, kind, offset = [0, 21], major = false, minZoom = 1) =>
    stops[key] = { at, kind, major, offset, minZoom };
  point("Dianora’s window", small.ledge, "illustrated", [0, 36], true);
  point("Harbour", small.harbour, "port", [0, 20], true);
  point("The square", small.square, "illustrated", [0, 19], true);
  point("Street corner", small.corner, "landmark", [0, -20], true);
  const passages = [
    { from: "Harbour", to: "The square", directed: true, via: streets[0].slice(1, -1) },
    { from: "The square", to: "Street corner", directed: true, via: streets[1].slice(1, -1) },
  ];
  const roads = [
    { name: "Uphill from the harbour", points: streets[0], kind: "street", minZoom: 1.75 },
    { name: "East to the corner", points: streets[1], kind: "street", minZoom: 1.75 },
  ];
  // Astibar detail. The printed inset fixes the estate sequence. Buildings
  // within the capital and the bends of the wood path are illustrative.
  point("The Bird", [84, 659], "landmark", [0, 23]);
  point("Sandreni Palace", [173, 640], "capital", [0, -19], true);
  point("East Gate", [234, 653], "landmark", [32, -12]);
  point("Prison", [161, 684], "fortress");
  point("Rovigo’s gate", [329, 706], "landmark", [11, 4]);
  point("Sandreni Wood", [338, 778], "landmark", [-15, 3]);
  point("Hunting lodge", [419, 811], "camp", [0, 23], true);

  const distrada = [[-8, 680], [22, 673], [42, 653], [53, 658], [85, 642], [119, 645], [152, 619],
    [178, 614], [203, 631], [230, 630], [256, 652], [300, 649], [334, 658], [414, 648], [454, 666],
    [480, 684], [507, 755], [496, 789], [522, 824], [518, 867], [493, 892], [471, 929], [461, 966], [-8, 966]];
  // Peninsula map. At a headland or port use its vertex in the coast below.
  point("Tigana", [660, 742], "capital", [-12, 4], true);
  point("Sperion ford", [771, 768], "landmark", [0, -14]);
  point("Avalle", [816, 812], "city", [-13, 4], true);
  point("Eanna’s Sanctuary", [769, 844], "temple", [-13, 4], true);
  point("Riders’ path", [727, 817], "landmark", [0, -14], false, 1.8);
  point("Forese", [854, 757], "fortress", [-12, -10]);
  point("Sinave", [927, 751], "fortress", [14, -9]);
  point("Border cairns", [887, 790], "landmark", [11, -9]);
  point("Highland village", [950, 818], "landmark", [0, 19]);
  point("Castle Borso", [1050, 786], "fortress", [13, 2], true);
  point("Braccio Pass", [1020, 857], "pass", [0, 27], true);
  point("Fort Ortiz", [1041, 738], "fortress", [12, 0]);
  point("Roadside grove", [1093, 671], "landmark", [0, 21], false, 1.5);
  point("Tregea", [1265, 658], "city", [13, -9], true);
  point("Bridge", [1217, 651], "landmark", [0, -16], false, 1.6);
  point("River rendezvous", [1283, 666], "landmark", [9, 18], false, 1.6);
  point("Crossroads inn", [1069, 512], "landmark", [4, -15], false, 1.6);
  point("Erlein’s riverbank", [969, 552], "camp", [15, 11], false, 1.6);
  point("Tregea cliffs", [1323, 587], "landmark", [0, 21], false, 1.45);
  point("Ardin", [1345, 510], "port");
  point("Astibar", [1322, 465], "capital", [0, -17], true);
  point("The Archipelago", [1323, 366], "landmark", [0, 24]);
  point("Ferraut", [1040, 474], "city", [0, 23], true);

  point("Senzio", [1136, 238], "port", [15, -9], true);
  point("Solinghi’s", [1136, 259], "landmark", [-15, 1], false, 1.5);
  point("Weapon market", [1162, 267], "landmark", [12, 2], false, 1.7);
  point("Governor’s Castle", [1153, 287], "fortress", [13, 8], false, 1.65);
  point("Farsaro", [1184, 147], "port", [-12, -9], true);
  point("Landing beach", [1080, 293], "landmark", [-10, 2], false, 1.65);
  point("Brandin’s hill", [1106, 310], "battlefield", [14, 4]);
  point("Alessan’s ridge", [1094, 349], "battlefield", [15, 4]);
  point("Sea path", [1054, 324], "landmark", [-12, -2], false, 1.7);
  point("Corte", [629, 612], "port", [17, -5], true);
  point("Gulf of Corte", [832, 471], "landmark", [0, 22]);
  point("Deisa", [719, 683], "battlefield", [-10, -15], true);
  point("Asoli coast", [631, 424], "landmark", [15, 0]);
  point("Strait of Asoli", [649, 173], "landmark", [0, -15]);
  point("Chiara", [842, 212], "port", [-14, -8], true);
  point("King’s Garden", [901, 224], "landmark", [0, 21], false, 1.55);
  const peninsula = [
    [606, 977], [640, 937], [659, 915], [650, 877], [622, 840], [614, 821], [633, 808], [658, 814],
    [673, 795], [672, 767], [660, 742], [636, 731], [627, 705], [609, 681], [626, 664], [640, 633],
    [629, 612], [604, 604], [612, 590], [642, 564], [650, 539], [639, 500], [613, 477], [622, 448],
    [631, 424], [653, 399], [644, 370], [655, 346], [652, 314], [668, 274], [664, 230], [647, 195],
    [663, 183], [695, 222], [713, 260], [748, 307], [754, 363], [780, 425], [776, 462], [790, 493],
    [758, 511], [745, 538], [750, 573], [771, 567], [794, 550], [831, 538], [853, 520], [849, 484],
    [885, 473], [936, 449], [958, 412], [987, 388], [1023, 379], [1047, 363], [1054, 324], [1080, 293],
    [1107, 266], [1136, 238], [1129, 220], [1171, 203], [1211, 177], [1255, 198], [1298, 245],
    [1314, 276], [1265, 269], [1235, 254], [1211, 297], [1196, 329], [1195, 391], [1181, 421],
    [1165, 451], [1161, 485], [1191, 504], [1250, 473], [1283, 469], [1322, 465], [1349, 439],
    [1368, 454], [1372, 483], [1364, 504], [1345, 510], [1323, 522], [1306, 552], [1286, 577],
    [1291, 591], [1275, 597], [1244, 606], [1268, 625], [1283, 666], [1264, 680], [1223, 690],
    [1237, 706], [1265, 733], [1241, 742], [1210, 741], [1229, 772], [1202, 815], [1155, 843],
    [1139, 899], [1156, 948], [1203, 977],
  ];
  const islands = [
    [[842, 212], [817, 204], [822, 187], [811, 163], [852, 149], [876, 162], [914, 155], [955, 169],
      [966, 188], [990, 195], [1002, 220], [989, 249], [977, 266], [975, 305], [956, 284], [927, 261],
      [901, 256], [870, 267], [825, 248], [845, 229]],
    [[1184, 147], [1156, 138], [1184, 120], [1207, 123], [1236, 157], [1190, 162]],
    [[1323, 366], [1310, 335], [1322, 319], [1342, 308], [1339, 337], [1328, 354]],
    [[1297, 293], [1282, 316], [1267, 306], [1274, 284], [1293, 281]],
    [[1344, 378], [1356, 397], [1351, 420], [1331, 389], [1328, 367]],
    [[622, 104], [647, 122], [648, 144], [633, 139], [615, 121]],
  ];
  const via = (from, to, points, mode = "land") => passages.push({ from, to, via: points, mode });
  const cut = (from, to, reason) => passages.push({ from, to, break: reason });
  function road(from, to, points, name, kind = "road") {
    via(from, to, points);
    roads.push({ name, points: [stops[from].at, ...points, stops[to].at], kind, minZoom: 1 });
  }
  function read(slug, name, time, tint, note, list, extend) {
    const visits = list.map(([id, place, ch, label, note, ...also]) => ({
      id: slug + "/" + id, place, label, ...episode(ch, label, note, ...also),
    }));
    const itinerary = extend || { name, tint, visits: [] };
    if (!extend) routes.push(itinerary);
    itinerary.visits.push(...visits);
    itinerary.time = time;
    itinerary.note = note;
    itinerary.stops = itinerary.visits.map(v => v.place);
    itinerary.refs = [...new Set(itinerary.visits.flatMap(v => v.refs))];
  }
  read("tribute", "Dianora", "Chapters 7–8, 13, 17, 20", teal,
    "Dianora watches both encounters from the same room. Years later she must pass for a foreigner in her own country to qualify as tribute. After a public return from the sea on Chiara, she makes a private descent to it south of Senzio.", [
      ["ford", "Sperion ford", 7, "Crossing north of Avalle", "Dianora fords the river on the way out of her province. The map locates the Sperion between Avalle and the sea. The ford’s exact position is unknown.", 11],
      ["village", "Highland village", 7, "Western Certando", "In an isolated community near the old trade roads she acquires a convincing highland voice. The village is unnamed."],
      ["sinave", "Sinave", 7, "Shopping at the fort", "She lingers among the occupying troops, buying clothes fit for a city and letting people hear where she comes from."],
      ["forese", "Forese", 7, "The merchant’s duties", "Her Senzian companion stops for trade and inspection. They have crossed back into the territory where she was born."],
      ["queen", "Avalle", 7, "The Queen in Stevanien", "The leather and wool districts are familiar. In the renamed city she serves the governor and catches the attention of Rhamanus."],
      ["river", "Tigana", 7, "Transfer downriver", "A galley carries inland tribute down the Sperion to the larger ship. The point marks the outlet near the capital. The landing stage is unspecified."],
      ["corte", "Corte", 7, "Coastal collections", "The Tribute Ship collects dues on the coast of Corte. The province’s port represents the call. No particular quay is named."],
      ["asoli", "Asoli coast", 7, "Asoli’s contribution", "The cargo includes cheese from the western shore. Among the women on the ship, one comes from Asoli."],
      ["strait", "Strait of Asoli", 7, "Through the passages", "In clear weather the ship threads the strait into the Chiaran Sea."],
      ["saishan", "Chiara", 7, "Red and gold sails", "On the approach to the Great Harbour Dianora remembers how improbable her success seemed. She enters Brandin’s household.", 2],
      ["riselka", "King’s Garden", 13, "Images in the pool", "The riselka draws her to the water. The vision gives Dianora a reason to seek the old ceremony of the sea."],
      ["ring", "Chiara", 17, "The Ring Dive", "From the harbour the crowd watches her recover the ring. Her return gives Devin a new way to read Brandin’s face.", 2],
      ["fleet", "Farsaro", 20, "Aboard the flagship", "On the waiting ship she wonders if Baerd might be among the men about to fight."],
      ["landing", "Landing beach", 20, "Ships on the sand", "The fleet has come ashore south of Senzio. From the high ground she can place the ships behind her."],
      ["canopy", "Brandin’s hill", 20, "Beside the king", "She stands close enough to bring water. She sees Rhun stab Brandin and hears the name the spell had suppressed.", 3],
      ["sea", "Sea path", 20, "The northern goat track", "She follows a track out of sight of those on the hill, leaves her clothes on the sand and walks into the sea."],
    ], routes[0]);
  cut("Dianora’s window", "Sperion ford", "The upper sketch ends when she draws the curtains. Chapter 7 recalls a later departure at the scale of the Palm.");
  via("Sperion ford", "Highland village", [[817, 782], [844, 807], [884, 823]]);
  via("Highland village", "Sinave", [[961, 798], [952, 770]]);
  road("Sinave", "Forese", [[909, 752], [884, 761]], "Customs road");
  road("Forese", "Avalle", [[841, 781], [823, 793]], "Road to Stevanien");
  const lowerRiver = [[784, 787], [771, 768], [745, 757], [728, 739], [705, 734], [681, 746]];
  via("Avalle", "Tigana", lowerRiver, "river");
  via("Tigana", "Corte", [[609, 729], [583, 684], [590, 644]], "sea");
  via("Corte", "Asoli coast", [[587, 590], [600, 551], [610, 524], [586, 476], [602, 448]], "sea");
  via("Asoli coast", "Strait of Asoli", [[605, 385], [628, 315], [635, 241], [617, 188]], "sea");
  via("Strait of Asoli", "Chiara", [[714, 166], [766, 201], [802, 223]], "sea");
  via("Chiara", "King’s Garden", [[865, 215], [875, 225]]);
  via("Chiara", "Farsaro", [[801, 228], [790, 165], [817, 127], [921, 113], [1031, 149], [1137, 162]], "sea");
  via("Farsaro", "Landing beach", [[1107, 182], [1077, 239]], "sea");
  via("Landing beach", "Brandin’s hill", [[1100, 293]]);
  via("Brandin’s hill", "Sea path", [[1089, 316], [1068, 319]]);

  read("devin", "Devin in Astibar", "Chapters 2–6", blue,
    "The singer who met Rovigo by chance thinks he is returning to the inn. At the merchant’s gate he has to revise both assumptions.", [
      ["wine", "The Bird", 2, "Wine in Tannery Lane", "Devin follows the smell towards the harbour. His conversation with a merchant furnishes an unexpected refuge later."],
      ["lament", "Sandreni Palace", 3, "The mourning rites", "The company sings for Sandre. Away from the courtyard Devin follows Catriana and overhears enough to seek the lodge."],
      ["loft", "Hunting lodge", 4, "Above the bier", "Devin watches through a crack in the floor until Alessan calls him down. They have to get out of the lodge when the riders approach."],
      ["trees", "Sandreni Wood", 5, "A song in the trees", "While they hide from the riders, Catriana sings and Baerd explains how Tigana lost its name. Devin learns where his father came from."],
      ["coffin", "Hunting lodge", 5, "The splintered coffin", "The survivors reckon with the betrayal. The father whose funeral brought Devin here is alive."],
      ["gate", "Rovigo’s gate", 6, "A lantern by the road", "Returning along the Ardin road, Devin, Catriana and Alessan meet the merchant. His reception exposes the care behind their supposed chance meeting."],
    ]);
  read("vigil", "Tomasso and the bier", "Chapters 1, 3–4, 6", red,
    "The announced destination is the family crypt at dawn. Betrayal at the vigil interrupts that itinerary.", [
      ["pall", "Sandreni Palace", 3, "A public funeral", "The palace receives the mourners. Obsequies announced in chapter 1 put the family briefly at the centre of Astibar again.", 4],
      ["gate", "East Gate", 4, "An hour before sunset", "Tomasso escorts the bier out of the city. Even the order of the riders is part of the plan."],
      ["road", "Sandreni Wood", 4, "Leaving the highway", "The escort turns onto the estate path and the servants withdraw towards the manor.", 11],
      ["owl", "Hunting lodge", 4, "The second owl call", "The conspirators have company. The intrusion of armed men puts Tomasso into Alberico’s hands."],
      ["vial", "Prison", 6, "Sandre’s vial", "Feverish in captivity, Tomasso takes his father for a dream. The poison offers an escape from what the morning would bring."],
    ]);
  road("The Bird", "Sandreni Palace", [[119, 656], [145, 647]], "From the tannery quarter", "street");
  road("Sandreni Palace", "East Gate", [[192, 652], [211, 653]], "Procession", "street");
  via("Sandreni Palace", "Hunting lodge", [[221, 661], [295, 688], [353, 746], [338, 778], [378, 783], [400, 805]]);
  road("East Gate", "Sandreni Wood", [[288, 676], [329, 706], [367, 744]], "Estate turn");
  road("Sandreni Wood", "Hunting lodge", [[357, 791], [380, 783], [394, 811]], "Vigil path", "track");
  via("Hunting lodge", "Rovigo’s gate", [[398, 806], [380, 783], [347, 771], [367, 744]]);
  cut("Hunting lodge", "Prison", "The journey into custody is not narrated. Chapter 6 finds Tomasso a prisoner.");
  roads.push({ name: "Astibar to Ardin", points: [[367, 744], [432, 762], [451, 809], [464, 895], [480, 912]], kind: "road", minZoom: 1 });

  read("west", "Brandin’s western army", "Prologue and chapter 5", red,
    "Baerd reconstructs the conquest for Devin. The force divides at Corte. Stevan goes south first and his father returns to avenge him.", [
      ["island", "Chiara", 5, "The island falls", "The invasion begins on the island. The Grand Duke dies and resistance on Sangarios fails."],
      ["asoli", "Asoli coast", 5, "The second province", "Baerd places the fall of Asoli after the island. The marker stands for the province. The passage to Corte follows the coast schematically."],
      ["division", "Corte", 5, "Dividing the army", "Brandin sends Stevan against the unconquered territory in the south while he turns east."],
      ["east", "Ferraut", 5, "Facing Alberico", "The smaller force is meant to keep the other invader occupied. The provincial centre stands for this front."],
      ["return", "Deisa", "Prologue", "Fires on the north bank", "Five days separate the battle that cost Brandin his son from Saevar’s last night with Valentin. Brandin’s larger force waits across the water.", 1, 5],
      ["revenge", "Tigana", 5, "The royal city by the bay", "Brandin’s retaliation reaches both the upland towers and the coastal defences. This point marks the capital, without ordering the two destructions.", 1],
    ]);
  cut("Chiara", "Asoli coast", "Baerd gives the order of conquest, without a landing site or a road across Asoli.");
  via("Corte", "Ferraut", [[736, 597], [821, 567], [917, 541], [962, 493]]);
  via("Ferraut", "Deisa", [[957, 547], [887, 594], [823, 615], [777, 661]]);
  via("Deisa", "Tigana", [[712, 703], [683, 723]]);

  read("east", "Catriana’s two visits to Tregea", "Chapters 9–10, 16", "#8c4e2b",
    "The river holds the secret of her staged death. By spring a new mission brings the company back to the same town.", [
      ["bridge", "Bridge", 9, "The winter leap", "Catriana’s plan to make the Barbadians believe in her suicide depends on the height of a bridge and the speed of the current."],
      ["water", "River rendezvous", 9, "Downstream in winter", "Devin and Baerd wait on the bank for her to reach them. Chapter 16 recalls the same wait on a warmer night.", 8],
      ["winter", "Ferraut", 9, "Northwest after the leap", "The following morning the carts leave Tregea. The party spends time in Ferraut town again that winter."],
      ["cart", "Crossroads inn", 9, "The carts south", "Devin catches up with Catriana and the others a mile beyond the inn. The marker represents the junction, with the precise mile unmeasured."],
      ["binding", "Erlein’s riverbank", 9, "The wizard and the prince", "Alessan has taken away Erlein’s freedom. Catriana watches the men by the water. The camp lies west of the road north of Fort Ciorone."],
      ["borso", "Castle Borso", 10, "A bridge in a dream", "In Alienor’s castle Catriana relives the terror of the winter jump."],
      ["envoys", "Fort Ortiz", 16, "The Quileian flag", "From the hills she, Baerd and Sandre watch the envoys received outside the fort."],
      ["soldiers", "Roadside grove", 16, "The passing army", "A confrontation with six soldiers recalls the square for Baerd. The group will need another cart and horse."],
      ["market", "Tregea", 16, "The central market", "Eight days later they leave their replacement cart at an inn. The market and the twisting streets make the town dangerous for someone thought dead."],
    ]);
  via("Bridge", "River rendezvous", [[1237, 655], [1255, 649], [1265, 658]], "river");
  via("River rendezvous", "Ferraut", [[1240, 646], [1204, 607], [1122, 580], [1081, 518]]);
  cut("Ferraut", "Crossroads inn", "The winter trading circuit includes journeys back and forth before the southward turn. The inn’s precise site is unknown.");
  road("Crossroads inn", "Erlein’s riverbank", [[1044, 534], [1021, 556], [996, 554]], "Certando road");
  via("Erlein’s riverbank", "Castle Borso", [[998, 558], [1021, 574], [1018, 618], [1044, 665], [1031, 702], [1041, 738], [1033, 768]]);
  road("Castle Borso", "Fort Ortiz", [[1033, 768], [1039, 755]], "Road north from Borso");
  via("Fort Ortiz", "Roadside grove", [[1033, 703], [1069, 682]]);
  via("Roadside grove", "Tregea", [[1142, 673], [1212, 688], [1245, 676]]);

  read("prince", "Alessan and Devin", "Chapters 10, 12, 14–15, 17–18", blue,
    "After an audience with a king in the mountains comes a reckoning at a deathbed. A ship brings the two men within sight of a father hidden by magic.", [
      ["castle", "Castle Borso", 10, "Alienor’s hospitality", "The travellers reach the stronghold below the pass. The lady and Alessan know each other well."],
      ["king", "Braccio Pass", 12, "A king from the south", "Devin finds a hidden vantage above the path. Alessan has come to enlist Marius of Quileia."],
      ["border", "Border cairns", 15, "South of the two forts", "After the encounter with Ducas and the fighting in chapter 14 they cross at sunrise. Devin waits to feel the change as he enters his birth province."],
      ["mother", "Eanna’s Sanctuary", 15, "At the infirmary", "The encounter with his dying mother tests Alessan’s long delay. Devin runs after the eavesdropper Savandi."],
      ["gulf", "Gulf of Corte", 17, "News before sailing", "The watchers have come from Corte. This gulf marks their departure waters, with no specific port asserted."],
      ["rigging", "Chiara", 17, "From the crowded ship", "The two men can see the king’s party. Alessan feels a connection with Rhun but cannot account for it.", 2],
      ["tavern", "Solinghi’s", 18, "Musicians again", "In Senzio, Alessan, Erlein and Devin perform as the threat of war gathers. The tavern is also a meeting place for allies."],
    ]);
  road("Castle Borso", "Braccio Pass", [[1045, 809], [1014, 832]], "Braccio approach", "track");
  via("Braccio Pass", "Border cairns", [[994, 829], [970, 802], [932, 800]]);
  via("Border cairns", "Eanna’s Sanctuary", [[854, 810], [834, 829], [796, 835]]);
  cut("Eanna’s Sanctuary", "Gulf of Corte", "The narration follows other travellers between the Sanctuary and the departure from Corte.");
  via("Gulf of Corte", "Chiara", [[860, 420], [841, 339], [807, 264], [819, 222]], "sea");
  cut("Chiara", "Solinghi’s", "Chapter 18 finds the musicians together in Senzio. The crossing is omitted here.");

  read("maid", "Rovigo and Alais aboard the Sea Maid", "Chapters 16, 18–19", "#32696e",
    "A father takes his daughter on his annual voyage. She meets the companions who helped him keep his secrets from her at home.", [
      ["home", "Astibar", 16, "A place on board", "Alais accepts Rovigo’s unexpected invitation. She remembers visiting the new ship with her parents."],
      ["islands", "The Archipelago", 16, "The bay opens out", "With Astibar to starboard, the ship passes between the islands before turning into the open sea."],
      ["storm", "Tregea cliffs", 16, "The storm", "Off northern Tregea the danger lies as much in the closeness of the rocky coast as in the wind."],
      ["friends", "River rendezvous", 16, "Rovigo rows in", "Rovigo rows to the riverbank where Baerd and Sandre wait. Chapter 18 recalls the return of the boat to Alais aboard the Sea Maid.", 9],
      ["letter", "Ardin", 19, "A letter to her mother", "Alais wonders what her mother will make of the letter her father sent across Astibar from Ardin."],
      ["fleet", "Farsaro", 18, "The island’s northern tip", "Rounding the island in the morning, Alais sees the fleet waiting for war."],
      ["arrival", "Senzio", 18, "With Catriana", "The girls enter a city full of visitors. A haircut aboard ship is one of the signs of their growing intimacy."],
      ["inn", "Solinghi’s", 19, "The shared room", "The inn becomes a sickroom when Erlein brings Catriana back."],
    ]);
  via("Astibar", "The Archipelago", [[1276, 441], [1244, 397], [1271, 363], [1316, 378]], "sea");
  via("The Archipelago", "Tregea cliffs", [[1348, 356], [1392, 428], [1391, 508], [1362, 549]], "sea");
  via("Tregea cliffs", "River rendezvous", [[1324, 617], [1305, 662]], "sea");
  via("River rendezvous", "Ardin", [[1320, 670], [1340, 599], [1332, 559], [1354, 522]], "sea");
  via("Ardin", "Farsaro", [[1391, 485], [1396, 366], [1363, 266], [1283, 136], [1221, 94], [1145, 118]], "sea");
  via("Farsaro", "Senzio", [[1149, 157], [1107, 212]], "sea");
  via("Senzio", "Solinghi’s", [[1147, 251]]);

  read("comb", "Catriana and the comb", "Chapters 18–19", red,
    "The market supplies the weapon. The castle window seems to guarantee that its owner will never use it again.", [
      ["market", "Weapon market", 18, "A concealed blade", "A day in Senzio’s market gives Catriana a plan and a weapon that can pass as an ornament."],
      ["disguise", "Solinghi’s", 18, "A black gown", "She leaves the inn dressed to reach the man she has chosen as her target."],
      ["window", "Governor’s Castle", 18, "Anghiar’s room", "She kills the Barbadian and calls out for Brandin. The people below the window see her fall."],
      ["saved", "Solinghi’s", 19, "A second window", "Erlein carries her through the window of the room she shares with Alais. The singers have already mourned her."],
    ]);
  via("Weapon market", "Solinghi’s", [[1158, 253]]);
  via("Solinghi’s", "Governor’s Castle", [[1146, 268], [1142, 279]]);

  read("ridge", "Baerd’s last campaign", "Chapters 18–20 and Epilogue", "#834870",
    "The men from the old square meet again. After battle Baerd’s thoughts turn from taking life to restoring the towers.", [
      ["naddo", "Solinghi’s", 18, "Two names in the tavern", "The bystanders misread Baerd and Naddo’s embrace. The two men once shared a house with Dianora.", 2],
      ["scouts", "Alessan’s ridge", 18, "Scouting the ground", "Baerd helps search for a place to watch the coming battle. Chapter 20 identifies the chosen ridge south of Brandin."],
      ["lament", "Solinghi’s", 19, "Back at the inn", "Baerd waits in the doorway of the room Catriana shared with Alais. Her companions have gathered after the fall from the castle."],
      ["defence", "Alessan’s ridge", 20, "The guard advances", "Baerd helps defend the wizards’ position. This time real Ygrathen soldiers come towards the ridge."],
      ["home", "Riders’ path", "Epilogue", "Above the Sanctuary", "Baerd speaks of rebuilding Avalle. The three riders meet a riselka on the path. Their separate futures remain open."],
    ]);
  via("Solinghi’s", "Alessan’s ridge", [[1123, 276], [1131, 313], [1110, 337]]);
  cut("Alessan’s ridge", "Riders’ path", "The epilogue resumes in the southern highlands. No return road is drawn.");
  const maps = novel("Maps · The Peninsula of the Palm and Astibar, facing leaves · provincial borders, waterways, mountain chains and the Sandreni estates");
  return {
    ...sheet("", "Dianora’s window",
      "At upper left follow the traders uphill, then the boys east. The child in blue sends three cries towards the windows. The birds recall paragraph 50. The two empty bases distinguish Saevar’s lost statues from the three standing temples. Below, the road from Astibar passes Rovigo’s land and a turn for the hunting lodge. On the Palm trace Dianora’s return in disguise to Avalle, now Stevanien. From the coast of her own Tigana, renamed Lower Corte, she goes by ship to Chiara.",
      { chart: "land", survey: true, climate: "none", symbolScale: .67, compass: [1307, 106],
        cartouche: [232, 47], panels: { x: [560] }, boundaries: [
          [[650, 539], [694, 536], [745, 538]],
          [[849, 484], [919, 469], [950, 522], [966, 545], [926, 609]],
          [[1023, 379], [1078, 399], [1154, 396], [1195, 391]],
          [[1161, 485], [1128, 523], [1140, 560], [1226, 553], [1291, 591]],
          [[627, 705], [663, 690], [719, 683], [782, 675], [836, 628], [926, 609], [1012, 628], [1075, 617], [1140, 560]],
          [[782, 675], [857, 711], [884, 761], [887, 790], [860, 859]],
          [[1075, 617], [1123, 658], [1151, 698], [1204, 743], [1241, 742]],
          [[650, 877], [729, 884], [798, 860], [860, 859], [959, 839], [1020, 857], [1102, 842], [1202, 815]],
        ] }, routes, [...sources, maps],
      critical + " The book’s two maps guide the outlines. Distances, street plans, architecture, costumes, station spacing and bends between named places are illustrative. Dashes mark frontiers. The enlargements of Astibar and the square have separate scales. The four traders, two boys and three temples follow Kay’s counts. Neither boy reaches work within the extract. A gap in a route preserves a change of scale or missing travel."),
    anchors: small, scene: group(
      // The Astibar inset marks vineyard rows on both sides of the estate.
      [[87, 748], [194, 790], [251, 871], [405, 740]].map(([x, y]) =>
        times(5, i => line([[x-38, y+i*7], [x+31, y-23+i*7]], 1.5))),
      place(scenery, 0, 166, { scale: .4 }), line([[12, 561], [546, 561]], 2)),
    land: {
      coast: [coast.map(reduce), distrada, peninsula, ...islands],
      roads, blocks: blocks.map(b => ({ ...b, points: b.points.map(reduce) })),
      hills: [slope, northBank, southBank, foot].map(h => h.map(reduce)).concat([
        [[922, 466], [969, 442], [983, 408]], [[1090, 301], [1099, 337], [1070, 370]],
        [[1243, 519], [1261, 506], [1288, 492]], [[1112, 574], [1157, 550], [1179, 523]],
      ]),
      rivers: [
        [[1110, 567], [1050, 554], [1008, 543], [965, 562], [948, 586], [926, 609], [868, 609],
          [836, 628], [830, 657], [808, 681], [782, 675], [745, 688], [719, 683], [676, 659], [640, 655], [626, 664]],
        [[1040, 474], [1033, 495], [1011, 505], [998, 534], [965, 562]],
        [[965, 562], [977, 529], [990, 479], [984, 452]],
        [[1020, 946], [971, 915], [919, 886], [860, 859], [816, 812], ...lowerRiver, [660, 742]],
        [[1187, 638], [1217, 651], [1237, 655], [1255, 649], [1265, 658], [1283, 666]],
        [[703, 319], [722, 332], [741, 336], [754, 363]],
      ],
      ridges: [
        [[859, 193], [905, 179], [952, 192]], [[1152, 219], [1195, 209], [1236, 231], [1270, 244]],
        [[669, 889], [709, 901], [785, 882], [823, 864]],
        [[866, 847], [931, 865], [976, 845]], [[1043, 831], [1101, 817], [1147, 804], [1174, 784]],
        [[1143, 748], [1178, 731], [1183, 703], [1195, 677]], [[998, 442], [1048, 421], [1069, 424]],
      ],
      marshes: [[[659, 348], [696, 322], [720, 350], [734, 410], [718, 473], [677, 485], [639, 460], [646, 415]]],
      forests: [[[309, 763], [356, 748], [420, 759], [442, 783], [434, 817], [390, 848], [320, 828], [302, 799]]],
    },
    places: {
      settlements: stops,
      details: { "Fort Ciorone": [1018, 589, 1.4, "fort"], "Borifort": [1220, 570, 1.5, "fort"], "Sfaroni Pass": [860, 859, 1.6, "pass"] },
      titles: {
        "Standing temples": [470, 177, 0, 16, "plain"], "Two statues lost": [475, 296, 0, 15, "warning"],
        "Out of sight": [456, 532, 0, 16, "warning"], "West to the sea": [83, 320, 0, 15, "sea"],
        "Four from Asoli": [144, 346, 0, 15, "plain"], "East to work": [378, 427, 0, 14, "plain"],
        "Three cries": [384, 321, 0, 15, "warning"], "Tigana": [280, 503, 0, 23, "warning"],
        "The people keep the name.": [280, 522, 0, 16, "plain"], "The soldiers read their faces.": [280, 540, 0, 16, "plain"],
        "Astibar and the vigil": [282, 598, 0, 25, "plain"],
        "The Sandreni estates": [156, 855, -8, 18, "region"], "To Ardin": [451, 929, 0, 14, "plain"],
        "Peninsula of the Palm": [909, 68, 0, 32, "polity"], "Chiaran Sea": [982, 346, -17, 18, "sea"],
        "Ferraut border": [1136, 422, 0, 14, "plain"], "Sangarios": [904, 212, 0, 15, "range"], "Asoli": [699, 382, -75, 20, "marsh"],
        "Certando": [970, 689, 0, 22, "polity"], "Quileia": [895, 926, 0, 22, "polity"],
        "Lower Corte": [766, 723, -6, 17, "warning"], "Stevanien": [818, 790, 0, 13, "warning"],
        "Sperion": [695, 770, 20, 14, "river"], "Sfaroni": [744, 919, -8, 16, "range"],
        "Parravi": [1143, 847, -16, 15, "range"],
      },
      regions: {
        "Uphill from the harbour": panel(15, 179, 340, 530),
        "Between the windows": panel(99, 123, 454, 525), "Eastward": panel(229, 125, 552, 526),
        "Astibar and the vigil": panel(8, 549, 553, 948), "The Palm": panel(565, 18, 1393, 952),
        "Chiara and Asoli": panel(569, 89, 1017, 534), "Senzio and the hills": panel(1012, 99, 1362, 429),
        "Tigana and Certando": panel(574, 624, 1145, 938),
      },
    },
    passages,
  };
}

// One father and his children per panel above. The lower rows compare
// what happens to an inheritance outside those three households.
function kin() {
  const houses = [
    ["king", "Ygrath", red], ["home", "Saevar’s family", teal], ["prince", "Tigana", blue],
    ["garin", "Avalle", "#674882"], ["duke", "Sandreni", "#a46125"], ["ship", "Rovigo’s family", "#355e75"],
    ["ring", "Ardin coast", "#8c4351"], ["founder", "Origins", "#6d5430"], ["borso", "Borso", "#466238"],
  ].map(([id, name, color]) => ({ id, name, color }));
  const nodes = [], unions = [], edges = [], vignettes = [];
  const person = (house, id, x, y, name, epithet, evidence, more) => nodes.push({
    id, at: [x, y], name, epithet, w: 126, h: 59, size: 16, major: true,
    house, solid: y === 153 || y === 426 || y === 731, ...evidence, ...more,
  });
  const marry = (a, b, children, note, kind = "marriage") =>
    unions.push({ partners: [a, b], children, kind, note });
  const link = (from, to, kind, note, more) => edges.push({ from, to, kind, note, ...more });
  const heading = (x, y, name, evidence) => vignettes.push({
    name, ...evidence, marks: [{ text: name, at: [x, y], size: 22 }],
  });
  const identity = (name, context, ...refs) => ({ name, context, refs, kind: "identity" });

  heading(237, 101, "Ygrath · a divided succession",
    episode(13, "Brandin on the plot", "The king’s wife and surviving son in Ygrath stand to gain by the death that his captive in Chiara has just prevented."));
  person("king", "dorotea", 148, 153, "Dorotea", "Queen in Ygrath",
    episode(7, "The absent queen", "Dorotea stays in Ygrath with Girald. The distance helps explain why Brandin conducts his household differently on Chiara. Isolla later speaks for those left behind.", 8));
  person("king", "brandin", 326, 153, "Brandin", "King of Ygrath",
    episode(5, "The campaign divides at Corte", "The king wants a second realm for his younger son. After Stevan falls he punishes a whole province, binding the survival of the curse to his own life.", 1));
  person("king", "girald", 148, 267, "Girald", "The regent",
    episode(8, "Isolla’s accusation", "The older son has the work of a ruler at home while his father remains king abroad. The charge concerns what Brandin owes the living child. Chapter 13 confirms the breach.", 8));
  person("king", "stevan", 326, 267, "Stevan", "Son at the Deisa",
    episode(5, "Valentin’s victory", "The intended beneficiary of conquest dies on the riverbank. His father gives his name to the ruined inland city of Avalle and strips Tigana of its own name.", 1, 6));
  marry("dorotea", "brandin", ["girald", "stevan"],
    "Chapters 7–8 and 13 · Dorotea and the elder son remain across the sea. Isolla charges Brandin with putting the dead child ahead of the living one and vindictiveness ahead of his wife.");

  heading(700, 101, "One home · three listeners",
    chapter("2–3, 6–8", "The household includes the apprentice and the children’s mother. Two boys cross the square while the daughter listens at the upstairs window."));
  person("home", "sculptor", 596, 153, "The sculptor", "Saevar",
    episode("Prologue", "A father by the Deisa", "Saevar remembers his wife and two children. In chapter 7 Dianora names him as her father. His statues of Morian and Eanna are lost, while their temples survive.", 0, 6),
    { forms: [identity("Saevar", "Dianora gives her father’s name in chapter 7. The sculptor of the prologue talks with Valentin.", 4, 6)] });
  person("home", "mother", 765, 153, "Their mother", "After the news",
    chapter("2–6", "She shares the naming cake and the hunger of the first winter. The news from the second battle has changed what she can do for her children."));
  person("home", "baerd", 625, 267, "Her brother", "Three cries",
    episode(8, "At the square and later at the beach", "The selected paragraphs leave him unnamed. The longer memory and Webb identify Baerd. A riselka at the beach precedes his departure. Above the valley in the epilogue he still hopes to find his sister.", 0, 3, 10),
    { forms: [{ name: "Baerd", kind: "name", context: "Webb identifies Dianora’s brother in the parallel accounts of the spring Ember Day.", refs: [3] }] });
  person("home", "dianora", 779, 267, "Dianora", "At the window",
    chapter("2–3, 7–8, 35–37", "She makes a cake for her brother’s naming day. Their mother and the apprentice share it. By spring she is watching the boys from her window."));
  person(undefined, "naddo", 486, 267, "Naddo", "Apprentice",
    episode(18, "The tavern reunion", "Naddo trained with Saevar. He is first to say Tigana at the soldiers’ bidding. In Senzio strangers hear the two men’s names but misread their embrace.", 0, 2));
  marry("sculptor", "mother", ["baerd", "dianora"],
    "Prologue · Saevar’s farewell to his family. Chapter 8 · the temple sculptures and the children’s memories. The siblings later become lovers in their isolation. Their eventual separation is part of Dianora’s account.");
  link("sculptor", "naddo", "bond", "Chapter 8, paragraphs 8 and 29–32 · Töyrylä on chapter 18. Naddo’s apprenticeship accounts for the third young person at home.", { dotted: true });

  heading(1158, 101, "Tigana · the concealed prince",
    episode(20, "Rhun’s thoughts", "The ending changes the meaning of Alessan’s earlier look at Brandin’s fool. The reader knows the father. The surviving son never does.", 2, 3));
  person("prince", "rhun", 1061, 153, "Rhun", "Brandin’s fool",
    episode(20, "The moment of release", "The prince who talked with the sculptor by the Deisa was kept alive and made to serve the conqueror. Even his own son saw him at the Dive without knowing him.", 2, 3, 4),
    { forms: [identity("Valentin", "Töyrylä traces the recognition to Rhun’s viewpoint. Webb notes that Alessan remains ignorant.", 2, 3, 9)] });
  person("prince", "pasithea", 1242, 153, "Pasithea", "At the Sanctuary",
    episode(15, "The summons to her son", "Valentin’s wife has already lost two sons. She asks why the survivor has waited so long, even as Brandin secures the goodwill of the western provinces."));
  person("prince", "corsin", 1004, 267, "Corsin", "Among the fires",
    episode("Prologue", "Valentin’s account of the camp", "One of the two princes who visit the men before the second battle. Saevar regrets never having sculpted either. Pasithea’s scene confirms the loss of both.", 8));
  person("prince", "loredan", 1156, 267, "Loredan", "At the Deisa",
    episode("Prologue", "The two young princes", "Loredan shares the task of giving the soldiers heart. Their father would have sent the boys away if he could. No individual age is assigned here.", 8));
  person("prince", "alessan", 1301, 267, "Alessan", "The survivor",
    episode(17, "The Ring Dive", "At the harbour Alessan feels an affinity with Rhun. He never learns that the fool is his father. His mother’s judgment reaches him directly at the Sanctuary.", 2, 3, 8));
  marry("rhun", "pasithea", ["corsin", "loredan", "alessan"],
    "Prologue and chapters 15, 20 · The marriage belongs to Valentin and Pasithea. Rhun is the identity under which Brandin keeps her husband at his court.");

  heading(222, 372, "The song from Avalle",
    episode(5, "Baerd and Alessan remember", "Devin knew the tune before he knew his mother’s name. The other men can remember the woman herself."));
  person("garin", "garin", 129, 426, "Garin", "Farmer in exile",
    episode(5, "After both battles", "Garin survives the Deisa and takes three boys north. His son’s idea of him as an uncommunicative farmer in Asoli cannot account for Alessan’s admiration."));
  person("garin", "micaela", 312, 426, "Micaela", "Devin’s mother",
    episode(5, "An oath in her name", "Devin has just pledged himself in memory of the mother he lost to war. Baerd gives the personal name that Garin never spoke to his sons. The prince’s origin story has a different Micaela."));
  person("garin", "povar", 82, 541, "Povar", "One of the twins",
    episode(2, "Childhood on the farm", "He joins Nico in teasing their little brother. When Devin returns after two nights away it is Povar who has already washed the sheets."));
  person("garin", "nico", 224, 541, "Nico", "Povar’s twin",
    episode(15, "The games field", "Watching the boys play at the Sanctuary brings back an excursion to the woods with both twins. For Devin the memories of childhood still belong to Asoli.", 5));
  person("garin", "devin", 366, 541, "Devin", "The singer",
    episode(5, "Naming himself in the wood", "The cradle song identifies his birthplace more securely than the provincial name he has used on tour. He can repeat the name that strangers cannot hold."),
    { forms: [identity("Devin di Tigana", "Chapter 5 · he gives his origin together with his father’s name after the account of the war.", 5)] });
  marry("garin", "micaela", ["povar", "nico", "devin"],
    "Chapters 2, 5 and 15 · Garin, a widower, takes the three sons away from Tigana. Music retrieves the memory of his wife even though the boys grew up without hearing her name.");

  heading(674, 372, "A funeral in Astibar",
    episode(4, "The lodge", "Three generations have a stake in the death of the duke. The son on the bier’s escort knows one secret and his nephew another."));
  person("duke", "sandre", 678, 426, "Sandre", "Duke of Astibar",
    episode(5, "The coffin and the dead", "The supposedly dead duke must reconstruct what his sons and grandson have done. His magic lets him reach the one son now most exposed to torture.", 9));
  person("duke", "gianno", 534, 541, "Gianno", "Herado’s father",
    episode(4, "Tomasso’s introduction", "Gianno is absent from the meeting. His son Herado is present, trusted by Tomasso and already in the service of the enemy."));
  person("duke", "tomasso", 678, 541, "Tomasso", "The escort",
    episode(6, "The last dream", "The son who helped devise the deception thinks he dreams his father’s forgiveness. The vial that appears with it will put him beyond further torture."));
  person("duke", "taeri", 822, 541, "Taeri", "At the vigil",
    episode(5, "A family blade", "Looking at the bodies by the fire, Sandre credits Taeri with killing the informer and then turning the blade on himself. The father had heard events from inside a coffin."));
  person("duke", "herado", 534, 621, "Herado", "Informer",
    episode(4, "Alberico names his source", "The grandson’s place among the pallbearers conceals a second allegiance. The revelation is particularly cruel to the uncle who thought so well of him."));
  for (const [child, note] of [
    ["gianno", "Sandre recalls the limits of his eldest son when speaking to Tomasso."],
    ["tomasso", "The father and son plan the circumstances of the supposed death together."],
    ["taeri", "The youngest son is among the men left dead beside the bier."],
  ]) link("sandre", child, "parent", "Chapters 4–6 · " + note);
  link("gianno", "herado", "parent", "Chapter 4 · Tomasso introduces his nephew as Gianno’s son.");

  heading(1154, 372, "The merchant’s daughters",
    episode(16, "An invitation at breakfast", "One daughter’s engagement prompts her father to take another to sea. Alais had never ventured to ask for that privilege."));
  person("ship", "edinio", 974, 426, "Edinio", "Banker and grower",
    episode(16, "An offer of a house", "Catini’s father knows Rovigo through business. He offers the young pair a house above his vineyard."));
  person("ship", "rovigo", 1140, 426, "Rovigo", "Sea Maid",
    episode(2, "Conversation at the Bird", "The captain presents himself to Devin as the father of four daughters. By the night of the vigil the singer meets the household that his new friend has been risking.", 8));
  person("ship", "alix", 1309, 426, "Alix", "By the hearth",
    episode(6, "A late supper", "Rovigo’s wife and daughters welcome the singers in the night. The efficient hostess gives Devin reason to revise the description he heard from her husband."));
  person("ship", "catini", 974, 541, "Catini", "Edinio’s son",
    episode(16, "Asking for Selvena", "Rovigo knows of the proposal before Catini makes it. The prospective bride has seen to that. Her father gives consent."));
  person("ship", "selvena", 1140, 541, "Selvena", "The second child",
    episode(16, "The red glove", "Her delight in preparing for marriage makes her father feel how quickly his daughters have grown. In chapter 6 she had sat close to another young man, the singer.", 5));
  person("ship", "alais", 1309, 541, "Alais", "Aboard at last",
    episode(16, "The captain’s invitation", "Alix understands her husband’s feelings over Selvena. What comes as a surprise to Alais is that he asks her to sail with him. Two younger girls remain at home.", 5));
  marry("rovigo", "alix", ["selvena", "alais"],
    "Chapters 2, 6 and 16 · Of the four daughters two have individual cards. The younger girls hear Selvena’s plans. Alais is older than Selvena.");
  link("edinio", "catini", "parent", "Chapter 16 · The suitor’s patronymic and his father’s offer of a house identify the family.");
  link("catini", "selvena", "bond", "Chapter 16 · The couple are betrothed. The father consents, but this scene is not their marriage ceremony.", { dotted: true });

  heading(222, 680, "A ring and a refusal",
    episode(19, "The talk after the rescue", "Catriana’s judgment on her own father meets a prince who knows what it means to be called a coward by a parent."));
  person("ring", "fisher", 129, 731, "Her father", "Before the battle",
    episode(19, "Catriana’s confession", "She cannot forgive the choice to leave before either battle on the Deisa. Alessan asks her to consider what a father with an infant to protect might have feared."));
  person("ring", "keeper", 312, 731, "Her mother", "Keeper of a ring",
    episode(10, "Remembering the cottage", "Catriana’s mother weeps when her daughter announces that she has discovered the meaning of the ring. Her husband’s anger and her own response differ.", 5));
  person("ring", "brothers", 129, 843, "The boys", "At home",
    episode(10, "The family quarrel", "The youngest begins to cry. The brothers figure in the memory through the effect on them of an argument about the place from which their parents came."), { kind: "composite" });
  person("ring", "catriana", 312, 843, "Catriana", "Bearer of the ring",
    episode(18, "The candle and the window", "She associates her act in Senzio with the forbidden candle lit by her mother. Surviving the fall allows her to say aloud what she has long felt obliged to redeem.", 7));
  marry("fisher", "keeper", ["brothers", "catriana"],
    "Chapters 10 and 19 · Catriana sees the departure from Tigana as a stain on the family. The prince questions the verdict. The parents are identified here by their relationship to her.");

  heading(678, 680, "A prince’s inherited power",
    episode(5, "The first prince", "The company tells the story of the god’s gift to his child to explain an authority that a living prince can still exercise."));
  person("founder", "adaon", 596, 731, "Adaon", "God of the waves",
    episode(5, "A limited gift", "The other two members of the Triad forbid immortality. Instead Adaon gives his mortal son power over the magic of the Palm."), { kind: "god" });
  person("founder", "first", 765, 731, "Micaela of old", "Mortal mother",
    episode(5, "Rahal’s parentage", "The origin story names this woman as the human parent of the first prince. Nothing in the episode identifies her with Devin’s much later mother."));
  person("founder", "rahal", 680, 843, "Rahal", "First prince",
    episode(5, "The line of princes", "The gift descends in the direct line. The account includes daughters as well as sons. The intervening generations between Rahal and Valentin are left unnumbered."));
  marry("adaon", "first", ["rahal"],
    "Chapter 5 · the origin account names the parents. No marriage ceremony or list of the intervening generations is supplied.", "liaison");
  person(undefined, "erlein", 839, 843, "Erlein", "Bound wizard",
    episode(9, "Protest by the river", "The descendant who can use the gift is Alessan. The wizard who bears its cost points to safety on the roads as one reason to question what the prince is doing."));
  heading(1154, 680, "Castle Borso",
    episode(10, "The widow’s castle", "The stories told on the road treat the castle as the setting of a romance. What cut the marriage short was a war."));
  person("borso", "cornaro", 1058, 731, "Cornaro", "Lord of Borso",
    episode(10, "Alienor’s marriage", "Cornaro dies in the invasion of Certando. His marriage has lasted only two years. The songs Devin knows about the clan outlast the lord."));
  person("borso", "alienor", 1240, 731, "Alienor", "Lady of Borso",
    episode(10, "Receiving the musicians", "The widow receives her visitors in the castle below the Braccio Pass. In the battle chapter her hospitality extends to Elena, who can answer the summons from Senzio.", 9));
  marry("cornaro", "alienor", [], "Chapter 10 · Cornaro’s death leaves Alienor a widow. A blank below the pair makes no claim about their descendants.");
  person(undefined, "elena", 1240, 843, "Elena", "Night Walker",
    episode(20, "Summons at the castle", "Waiting with Alienor, Elena hears the call and brings help from the Night Walkers to the wizards on the ridge. Baerd’s earlier service makes the response possible.", 3, 7));
  link("alienor", "elena", "bond", "Chapter 20 · A guest at Castle Borso when the summons comes.", { dotted: true });
  person(undefined, "alberico", 841, 621, "Alberico", "The informer’s lord",
    episode(4, "In the hunting lodge", "His agents turn the chance to eliminate him into a trap for the Sandreni. The ruined father eventually helps to decide his fate on the field at Senzio.", 9));
  link("herado", "alberico", "bond", "Chapter 4 · The duke’s grandson reports to the man his family hopes to kill.", { dotted: true });
  const chains = [];
  function follow(id, name, note, rows) {
    const visits = rows.map(([who, ch, label, interpretation, ...also]) => {
      const node = nodes.find(n => n.id === who);
      return { id: id + "/" + who, place: node.name, label, ...episode(ch, label, interpretation, ...also) };
    });
    chains.push({ name, note, visits, stops: visits.map(v => v.place), refs: [...new Set(visits.flatMap(v => v.refs))] });
  }
  follow("heirs", "A realm for a second son",
    "An intended bequest on one side of the sea produces a crisis in the succession on the other. Follow the family’s competing expectations through the assassination attempt.", [
      ["brandin", 5, "The proposed second kingdom", "The forces part company in Corte because the king believes his younger son can finish the conquest in the west.", 1],
      ["stevan", 5, "The river at sunset", "Stevan leaves no new realm to govern. His death changes what his father wants from the remaining province."],
      ["rhun", 20, "A captive at court", "The man who killed the king’s son has been kept within arm’s reach. Recognizing the captive explains how long the punishment has lasted.", 2, 3],
      ["dorotea", 8, "Isolla’s charge", "The queen at home and the dead son abroad have competing claims on Brandin. In the audience chamber Isolla forces that family quarrel into the open."],
      ["girald", 13, "A living son’s claim", "Brandin himself names the surviving son as a party to the attempt on his life. The regent’s position has failed to satisfy him."],
      ["dianora", 8, "An intervention", "The person who saves Brandin has better cause for vengeance than most of the court knows. Her act frustrates the interests of the king’s own family.", 3],
    ]);
  follow("succession", "Who can bind a wizard?",
    "Read from the origin story to the sons present on the riverbank and the son who survives. The last stop belongs to the person who challenges the use of that inheritance.", [
      ["first", 5, "The mortal parent", "The account in the wood begins with two parents of quite different standing. A human mother belongs to the claim the exiles make for the line."],
      ["adaon", 5, "What a god can give", "Denied the gift of endless life for his child, the god finds another way to distinguish the rulers of the chosen province."],
      ["rahal", 5, "A grant that descends", "The first ruler’s ability is transmissible. The tale specifies the continuing direct line as a condition, even when an invader holds the land."],
      ["rhun", "Prologue", "The prince beside Saevar", "At the Deisa the prince still has his own name and his men around him. Read the revelation in chapter 20 before treating his presumed death as a break in the line.", 9],
      ["corsin", "Prologue", "Two boys still in camp", "The father remembers how his sons try to cheer the soldiers. Their youth gives the question of who survives the battle a particular urgency."],
      ["loredan", 15, "The two dead sons", "Pasithea’s scene supplies the count of her losses. Only one of the three sons remains to answer for failing to restore Tigana sooner.", 4],
      ["alessan", 9, "The heir’s decision", "The prince regards the campaign as reason enough to bind a reluctant stranger. His right to command the wizard is now a practical question."],
      ["erlein", 9, "The cost to the bound man", "Erlein has an argument about the benefits of rule in the east. His ability to voice it survives the loss of his freedom to leave."],
    ]);
  follow("craft", "What survives the sculptor?",
    "Apprenticeship, kinship and a shared memory transmit different parts of Saevar’s work. At the last stop a son imagines building in a city his father knew.", [
      ["sculptor", "Prologue", "Art after the battle", "Valentin thinks an artist’s work may last. The empty places in the temples of chapter 8 put pressure on that hope.", 0],
      ["mother", 8, "A missing portrait", "Dianora remembers the ledge where her father’s portrait bust of her mother once stood. Even the furnishings of the house record a loss."],
      ["dianora", 17, "Lessons on the beach", "Her father once took both children to learn to swim in a sheltered cove. A skill learned beside one harbour returns to her in another."],
      ["naddo", 18, "The apprentice recognized", "When he meets his companion from home, an entire room can listen. The listeners lack the history that would explain the greeting.", 2],
      ["baerd", "Epilogue", "Towers to build", "Baerd’s wishes for Avalle include houses and temples as well as towers. The craft he imagines would make his attachment visible even to strangers."],
    ]);
  follow("trap", "The Sandreni betrayal",
    "Trace the information that the family’s enemies inherit from a trusted insider, then the counterstroke that survives the loss of the younger men.", [
      ["sandre", 4, "Planning at the estate", "A father and one son have rehearsed the finer points of the procession. Their plot depends on the privilege of a family vigil."],
      ["tomasso", 4, "Two late arrivals", "Tomasso welcomes his brother and his nephew into the room. He thinks he knows what the younger man is capable of."],
      ["gianno", 4, "The absent link", "The introduction identifies Herado through Gianno. The keen nephew belongs to a different branch from the uncle orchestrating the meeting."],
      ["herado", 4, "Two allegiances", "At the interruption Alberico knows enough to name his source. The presence of the duke’s grandson now explains the enemy’s knowledge."],
      ["taeri", 5, "Sandre’s reconstruction", "The informer and his uncle are dead. What Sandre heard is an important limit on the certainty of his explanation for the two deaths."],
      ["alberico", 20, "The duke returns", "The man who survived inside the coffin joins the wizards at Senzio. The tyrant who had seemed to dispose of a whole dynasty must reckon with Sandre again."],
    ]);
  follow("songs", "Who carries a cradle song?",
    "The music that identifies a family comes from before the move north. Follow the different ways it survives in the household that Garin keeps together.", [
      ["micaela", 5, "A voice beyond recall", "Devin cannot summon a memory of his mother singing. What he knows is a melody that belongs to her city."],
      ["garin", 2, "A small instrument", "A shared tune allows a rare closeness between the farmer and the youngest boy. Garin brings home a small syrenya after a market visit."],
      ["nico", 2, "The twins at home", "Nico and his brother join in the family singing. They can also make the youngest boy long to escape the farm."],
      ["povar", 15, "The first excursion", "As he approaches the Sanctuary, Devin remembers both twins taking him to cut wood. The family memories that come most easily belong far from these hills."],
      ["catriana", 5, "The words restored", "A singer from a second displaced family knows how to put words to the tune. The name Avalle returns in the song."],
      ["devin", 5, "A son’s declaration", "The singer can at last say which province he was born in. He gives his father’s name with it, even before he learns his mother’s."],
    ]);
  follow("household", "A betrothal and a voyage",
    "A local marriage changes the way a captain thinks about the future of his family. A different daughter reaps an unexpected benefit.", [
      ["edinio", 16, "What the banker offers", "The father of the groom offers a house. The families are already connected by their trade in the produce of Astibar."],
      ["catini", 16, "A formal approach", "The son approaches Rovigo with the request that the prospective bride has already told her father to expect."],
      ["selvena", 16, "Making a bridal glove", "For the young woman the wedding holds the promise of a household of her own. Her preparations unsettle the observer who still thinks of his little girl."],
      ["rovigo", 16, "A captain’s impulse", "His first voyage of the season is routine. The invitation he extends at home changes the role his other daughter can imagine for herself."],
      ["alix", 16, "The change at home", "Alix notices her husband’s unease. Her quiet gestures suggest she understands the source of it better than he does."],
      ["alais", 19, "A letter sent inland", "Now far from the household, Alais wonders how Alix will read the letter about the change in their voyage. Trust between her parents makes the journey possible."],
    ]);
  follow("reckoning", "Two judgments on a child",
    "In a room at Solinghi’s, the daughter who once accused a parent meets the son accused by his own mother. Each has a reason to understand the other.", [
      ["keeper", 10, "News at the cottage", "The daughter’s discovery of her origins brings tears from her mother. A ring has passed on what her parents have left unsaid."],
      ["fisher", 10, "An angry answer", "The father tries to justify what he has done for his family. His daughter hears a refusal to defend the place she has only just rediscovered."],
      ["brothers", 10, "The quarrel heard", "A boy cries as the father goes out. The dispute over a time before the family’s removal has found its way into the next generation."],
      ["catriana", 19, "Before the first battle", "She insists that the family left before even the victory at the Deisa. Her shame depends on that timing."],
      ["pasithea", 15, "A charge of cowardice", "The dying princess sees delay as betrayal. She and Catriana have applied a similarly severe test to someone close to them."],
      ["alessan", 19, "A prince’s answer", "Alessan tells Catriana how his mother judged him. He refuses the idea that a daughter must redeem her father by risking her life."],
    ]);
  return sheet("-kin", "Three fathers",
    "The top row follows three fathers into the war at the Deisa. Below, a cradle song, a funeral and a marriage proposal change what children can inherit. The last row compares family obligations with the prince’s inherited claim on a wizard. Read across households with the journeys. Broken lines show apprenticeship, betrothal, hospitality and the informer’s allegiance. Erlein stands apart because Alessan’s claim on him comes from a gift handed down through a different family.",
    { chart: "genealogy", houses, nodes, edges, unions, vignettes, cartouche: [700, 39] },
    chains, sources, critical + " The royal origin story records a belief about authority. No unnamed generations are supplied. The two Micaelas belong to different accounts. The siblings’ later sexual relationship is discussed in the household note. A family line in the table does not imply that the people shown knew one another’s later identities.");
}

for (const build of [land, timeline, kin, faces]) write(build());
