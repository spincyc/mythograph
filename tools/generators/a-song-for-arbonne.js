// node tools/generators/a-song-for-arbonne.js [data/a-song-for-arbonne[-timeline|-kin|-score]]
const fs = require("node:fs");
const path = require("node:path");
const { group, shape, place, round, line, times, ring, box, arc, smooth, dice, roof, ribbon, hachures, shade, arch } = require("../kit/shapes");
const { person, boat, tree, rock } = require("../kit/figures");
const { wood, panel } = require("../kit/map");
const { writeSheet, writeJSON, weigh } = require("../kit/write");

const companion = "a-song-for-arbonne";
const title = "A Song for Arbonne";
const base = { title, companion, author: "Guy Gavriel Kay", category: "Fantasy", preview: [0, 0, 1400, 960] };
const [chapter, , allard, webb] = require("../../data/plates/kay.json")[companion].sources.map(s => s[1]);
const preview = "https://www.everand.com/book/769144660/A-Song-for-Arbonne";
const ladies = "https://brightweavings.com/wp-content/uploads/2019/07/Faire_Ladies_Re-Imagined_Female_Characte.pdf";
const walsh = "https://dspace.library.uvic.ca/server/api/core/bitstreams/e940bac7-3960-43b1-b98f-7d89d379698d/content";
const passage = episode => "Guy Gavriel Kay, A Song for Arbonne, Penguin ebook (2002) · " + episode;
const quoted = (pages, episode, via) => "Guy Gavriel Kay, A Song for Arbonne, " + pages + " · " + episode + " · quoted in " + via;
const court = passage("Prologue · Aelis remembers Signe’s court and Guibor’s remark on laughter");
const alliance = passage("Prologue · Aelis’s return from Rian’s Island, marriage and comparison with Beatritz");
const archway = passage("Prologue · Ariane at the Arch of the Ancients and the attack on Riquier’s escort");
const cottage = passage("Prologue · the falcon mask comes off in the charcoal-burner’s cottage");
const hearing = passage("Chapter 1 · Soresina’s outcry and Ariane’s proposed session of the Court of Love");
const succession = quoted("pp. 322–23", "Galbert’s intended successor and the boy’s refusal", "Walsh, pp. 57–59");
const pledge = quoted("pp. 368–69", "Rosala and Blaise kneel before the fire", "Walsh, p. 62");
const challenge = quoted("p. 447", "Blaise cites the Books of Othair to Galbert", "Walsh, pp. 63–64");
const thanks = passage("Chapter 1 · the sail passes, Luth gives thanks and Hirnan grips his arm");
const satire = passage("Chapter 1 · Evrard’s retreat to the island and new verses in Tavernel");
const swim = passage("Chapter 1 · the offer of a tithe, two swimmers and Roche’s lamp");
const ending = quoted("p. 513", "Luth’s song on the road south", "Allard, closing discussion");
const evidence = (locator, refs, note) => ({ locator, refs, note });
const scene = (number, detail) => "Guy Gavriel Kay, A Song for Arbonne (1992), chapter " + number + " · " + detail;
const translated = (number, detail) => "Гай Гэвриел Кей, Песнь для Арбонны (2005), trans. N. Ibragimova, chapter " + number + " · " + detail;
const boarding = translated(1, "Maritte spots the ropes and Roche loses his lamp");
const landing = translated(1, "Hirnan takes both craft into the cove and Maffour climbs");
const bargain = translated(1, "the missing sailboat and Beatritz’s terms for Luth");
const victory = scene(18, "Urté’s charge, the king’s death and Thierry’s horns");
const naming = translated(10, "the birth at Barbentain and Rosala’s choice of name");
const muster = translated(15, "Fulk’s account of his orders and the death of his father at Iersen Bridge");
const dart = scene(17, "Ranald’s challenge, the hidden crossbow and Rosala’s farewell");
const standards = scene(18, "Rudel’s standard and the turn of the Savaric horsemen");
const secret = translated(18, "Urté’s account of the kitchen and hall at Miraval");
const plan = scene(18, "Galbert’s last conversation with Blaise");
const offer = scene(19, "the ride under the arch and Bertran’s question in the doorway");
const birthnight = scene(19, "Ariane’s account of the second birth and the signal by the lake");
const talairGarden = scene(19, "Rinette’s two inheritances and Signe’s arrival in the garden");
const lament = scene(19, "Lisseut waits by the road and rides back along Lake Dierne");
const bow = scene(19, "the High Priestess’s instructions and the shot recalled on the road");
const vidan = "Guy Gavriel Kay, A Song for Arbonne (1992), closing vidan of Lisseut of Vezét · the lament and the elegy";
const viaText = " The Penguin preview covers the opening. Later chapter references use unofficial English and Russian transcriptions. The 2005 Russian edition credits N. Ibragimova for the prose. Page numbers belong to the editions quoted in the essays.";
const excerpt = "Paragraphs count the nonempty paragraphs after the chapter heading in the Bright Weavings extract, including fragments and verse.";
const cite = (range, note) => ({ locator: "Chapter 1 · ¶" + range, refs: [0], note });
function view(suffix, name, note, limits, geography, routes = [], sources = [chapter]) {
  return {
    ...base, id: companion + suffix, name, note,
    // The drawing kit checks links. The sheet compiler also accepts
    // printed references, indexed in the same order as the route notes.
    geography: { ...geography, sources }, sources: sources.filter(s => /^https?:/.test(s)),
    books: [{ title, limits, routes, sources }],
  };
}

// The three arcs are revisions of one lyric. Only the top two speakers
// connect to Blaise. The question of who heard the prayer stays open.
function score() {
  const spec = [];
  const add = mark => spec.push({ ...mark, books: [title] });
  const text = (x, y, text, size = 22, style = "caption", tint = "ink") =>
    add({ mark: "text", at: [x, y], text, size, style, tint });
  const rule = (y, from = 58, to = 1342) =>
    add({ mark: "rule", points: [[from, y], [to, y]], weight: 1, tint: "gold" });
  const draw = (path, tint, weight, extra) => add({ mark: "shape", path, tint, weight, ...extra });
  const card = (id, x, y, w, title, size, tint, evidence, shape = "plain") =>
    add({ mark: "card", id, box: [x - w / 2, y - 27, w, 54], title, size, shape, tint, ...evidence });
  const link = (from, to, name, evidence, opts = {}) =>
    add({ mark: "link", id: from + "-" + to, from, to, name, arrow: "end", tint: "teal", weight: 3, ...opts, ...evidence });

  text(875, 89, "A prayer travels farther than a warning", 44, "title");
  text(875, 134, "Arrows show who hears. Gold lines show sequence.", 24);
  rule(171);
  card("evrard", 154, 262, 209, "Evrard", 37, "teal",
    cite("2–4", "The joglars usually sing the troubadours’ work. Here the poet must listen to his own voice as he composes."));
  text(154, 313, "By the pool", 20);
  const words = [
    ["sky", "Moonlight above", "The first line leaves the moonlight high in the sky."],
    ["fall", "Moonlight falling", "After a pause Evrard tries giving the light a downward movement."],
    ["foam", "Stars and seafoam", "Another pause. The sky gains stars and the sea catches the light."],
  ];
  words.forEach(([id, label, note], i) => {
    const y = 204 + i * 58;
    card(id, 560, y, 242, label, 25, "ink", cite("5–11", note));
    link("evrard", id, "Draft " + (i + 1), cite("5–11", note), { arrow: "none", weight: 2, tint: "gold" });
    link(id, "blaise", "Blaise hears " + label.toLowerCase(), cite("3–13",
      "Blaise hears the poet before he sees him. The singing continues while the men skirt the wood."),
      { via: [[839, y]], bend: "arc", weight: 2 });
  });
  card("blaise", 1128, 262, 204, "Blaise", 34, "teal",
    cite("3–13, 23–25", "He hears the changes to the song and winces at Maffour’s flattery."), "round");
  rule(368, 58, 756);
  card("maffour", 154, 425, 209, "Maffour", 37, "ink",
    cite("23–30", "Maffour identifies himself, offers to deliver a message and asks for a hearing. Blaise intervenes."));
  text(154, 476, "Beside Evrard", 20);
  card("title", 560, 425, 242, "“Your grace”", 29, "teal",
    cite("23–25", "The title comes from Mallin’s instructions. Blaise thinks it absurd to grant Evrard such rank."), "round");
  link("maffour", "title", "The opening words", cite("23–25", "Maffour manages the required honorific."),
    { arrow: "none", weight: 2, tint: "gold" });
  link("title", "blaise", "Blaise winces", cite("23–25", "Blaise is still hidden when he hears the honorific."),
    { via: [[939, 332]], bend: "arc" });
  card("poet", 1128, 425, 260, "Evrard answers", 27, "teal",
    cite("23–30", "Evrard challenges Maffour’s intrusion and refuses a hearing."), "round");
  link("title", "poet", "A reply", cite("23–30", "Evrard replies to the overtures before the speech can begin."));
  card("speech", 500, 498, 334, "The prepared speech", 26, "red",
    cite("26–30", "Blaise strikes the poet. Maffour can only offer to recite his speech on the way back."));
  draw("M690 498 H782 M780 479 V517 M790 479 V517", "red", 4);
  text(1003, 505, "Blaise cuts the exchange short.", 22, "caption", "red");
  rule(547);

  card("luth", 154, 672, 209, "Luth", 42, "ink", cite("38–45",
    "Luth has every reason to fear the goddess he thanked at sea. Now even his lips seem to have dried up."));
  text(154, 723, "On watch", 21);
  text(464, 575, "Earlier · at sea", 17, "heading", "teal");
  card("prayer", 464, 615, 244, "A quiet prayer", 30, "teal",
    cite("40", "Luth remembers his thanks to Rian carrying much farther than a man from the hills expected. He remembers Hirnan’s painful grip too."));
  link("luth", "prayer", "In memory", cite("40", "The earlier prayer returns to Luth on the plateau."),
    { line: "dashed", arrow: "none", weight: 2 });
  // The order is clear. Neither the first challenge nor the subsequent
  // view from the patrol boat identifies which sound alerted the guards.
  const afloat = (loc, note) => evidence("Chapter 1 · the passing sail · " + loc, [2, 3], note);
  const sequence = { arrow: "none", weight: 2, tint: "gold" };
  card("clutch", 733, 615, 178, "Hirnan’s grip", 23, "ink",
    afloat("the two benchmates", "As the patrol goes past, Hirnan tries to silence the neighbour who has just given thanks. He takes Luth by the arm."));
  card("outcry", 956, 615, 176, "Luth cries out", 23, "ink",
    afloat("pain in the skiff", "Luth reacts aloud to the grip. His cry of pain is louder than his prayer."));
  card("hail", 1214, 615, 221, "A man calls out", 23, "teal",
    evidence("Chapter 1 · the hail from the other boat", [2, 3, 4], "After a pause a man on the sailboat demands to know who is there. Blaise claims the men are fishing."), "round");
  link("prayer", "clutch", "A hand on his arm", afloat("Hirnan’s reaction", "Blaise looks round in time to see the grip. It comes too late to silence the prayer."), sequence);
  link("clutch", "outcry", "A louder sound", afloat("the cry", "Hirnan’s attempt at keeping the skiff quiet hurts Luth. The resulting exclamation breaks the silence again."), sequence);
  link("outcry", "hail", "After a pause", afloat("the demand", "A challenge follows the two sounds. The order cannot tell us which of the two reached the patrol."), sequence);
  text(987, 575, "Which sound reached the sailboat?", 27, "caption", "teal");
  const waves = times(10, i => " Q" + (652 + i * 69) + " 638 " + (686 + i * 69) + " 661").join("");
  for (let i = 0; i < 2; i++) draw("M617 661" + waves, "teal", 2.8 - i, { at: [0, i * 9] });

  text(487, 699, "Now · the plateau", 17, "heading", "red");
  card("corfe", 489, 739, 310, "A corfe whistle", 33, "red",
    cite("42–45", "Vanne and Luth have agreed to imitate a bird if either needs help. Luth sees the masked figures and purses his lips."));
  link("luth", "corfe", "The attempt", cite("42–45", "Luth tries to call Vanne."), { arrow: "none", tint: "red" });
  add({ mark: "dot", shape: "ring", at: [753, 739], r: 46, tint: "red", id: "silence", name: "No sound",
    ...cite("42–45", "Luth produces no sound. The dagger checks his next impulse, to scream. No warning reaches Vanne.") });
  link("corfe", "silence", "Dry lips", cite("45", "Fear stops the whistle before the blade stops the scream."),
    { arrow: "none", weight: 5, tint: "red" });
  text(950, 751, "No sound", 37, "title", "red");
  card("vanne", 1198, 739, 218, "Vanne", 33, "ink",
    cite("42–45", "Vanne has gone down the rope. He and Luth know the signal, but Luth never makes it."), "round");
  text(1198, 787, "No warning reaches him.", 21);
  rule(798);
  text(139, 846, "Luth", 26, "heading", "teal");
  const memory = (loc, note) => evidence("Chapter 19 · " + loc, [6], note);
  card("oath", 358, 838, 222, "An oath", 25, "ink",
    memory("the chamber and the owl", "The High Priestess tells the archer what to do if the king comes into range. Luth kneels and swears to keep his mission secret."));
  card("soft", 609, 838, 210, "A soft prayer", 24, "teal",
    memory("the bow in the tree", "His first quiet prayer carried over open water. Now Luth speaks softly again, high in the branches above a battlefield. This time he has chosen the moment."));
  card("arrow", 860, 838, 216, "Luth’s arrow", 24, "ink",
    evidence("Chapters 18–19 · the crimson shaft · James Allard on the king’s death", [1, 6, 7],
      "Those below see an arrow drop from the sky. Only when Luth recalls the shot do we learn that he prayed before releasing it."));
  card("coda", 1167, 838, 334, "He sings on an empty road", 24, "teal",
    evidence("James Allard · concluding discussion of Luth, quoted p. 513 · Chapter 19", [1, 5, 6],
      "Allard returns to Luth on the road south. Luth doubts his own singing voice and sings anyway."), "round");
  link("oath", "soft", "A secret kept", memory("the covered quiver", "He conceals the red owl feathers and rides to the valley. He waits in silence until Urté’s charge brings Ademar into the open."), sequence);
  link("soft", "arrow", "Prayer and release", memory("the helmet cast aside", "Ademar throws off the helmet dented in combat. Luth prays and launches the arrow in the high arc he has practised for months."), sequence);
  link("arrow", "coda", "From the battle to the road", evidence("Chapter 19 · the two moons · Allard, p. 513", [1, 5, 6],
    "Luth waits for darkness and climbs down without a sound. The lake is already behind him when the white moon rises. No listener is named on that stretch of road."), sequence);

  text(139, 918, "Lisseut", 25, "heading", "teal");
  const singer = (loc, note) => evidence("Chapter 19 · " + loc, [8], note);
  card("call", 358, 910, 222, "No call", 24, "red",
    singer("Blaise rides past the elms", "Lisseut has followed Blaise to the arch. She means to call to him, but his name sticks in her throat."));
  card("lullaby", 609, 910, 210, "A lullaby", 24, "ink",
    singer("the empty path", "Once he has gone she finds her voice again. The words she sings in the twilight belong to an old lullaby."));
  card("music", 860, 910, 216, "Her own tune", 24, "ink",
    singer("the road by Lake Dierne", "Riding back towards the castle she begins to think of a song whose words and tune belong to none of the poets whose work she knows."));
  card("anthem", 1167, 910, 334, "A lament for all the dead", 24, "teal",
    evidence("Closing vidan of Lisseut · the first composition", [9],
      "The song for two dead friends passes into the keeping of people who have lost others in the war. The short life of Lisseut records what it came to mean to them."), "round");
  link("call", "lullaby", "The voice returns", singer("the path bends east", "She can still picture her room at home as she watches Blaise disappear. Only after the image fades does she sing."), sequence);
  link("lullaby", "music", "Hooves at the forest edge", singer("a rider heading south", "The sound of a horse heading south moves Lisseut to leave the shelter of the elms. The rider goes unnamed."), sequence);
  link("music", "anthem", "The song the countess wanted", evidence("Chapter 17 · Alain’s tears · Chapter 19 · the lakeshore · closing vidan", [10, 8, 9],
    "Signe wanted a song for Remy and Aurelian but told the grieving musicians it could wait. Only in the final account do we learn that Lisseut’s first song was for the two friends."), sequence);
  return view("-score", "Whose voice carries?", "Blaise can hear a poet composing and a messenger flattering him. Luth’s prayer travels farther than he means it to. Follow his next attempt to the empty circle. Vanne is already below.",
    excerpt + " The three curves show revisions of a single lyric. The last rows follow two singers separately. The archer’s song closes chapter 19. A short life of Lisseut follows it." + viaText,
    { chart: "diagram", archetype: "board", cartouche: [221, 97], spec }, [], [
      chapter, allard, preview, thanks, swim, ending, bow, victory, lament, vidan,
      scene(17, "Lisseut and Alain learn the fate of Remy and Aurelian"),
    ]);
}

// Story height is ordinal. A new point for the telling of an earlier
// incident returns to its original height, including the grip at sea.
function timeline() {
  const sources = [chapter, preview, allard, webb, ladies, walsh, court, alliance, archway, cottage,
    hearing, satire, thanks, swim, succession, pledge, challenge, ending,
    quoted("p. 185", "the owl in Tavernel at Midsummer", "Walsh, p. 61"),
    quoted("pp. 200, 216", "Blaise with Ariane and his new reading of Aelis", "Walsh, p. 60"),
    quoted("p. 90", "the first proclamation", "Allard, the High Elder’s speech"),
    quoted("p. 444", "the countess postpones a song for the dead", "Allard, on the limits of music"),
    quoted("p. 437", "Blaise faces his country’s banner", "Walsh, p. 63"),
    quoted("p. 511", "the High Priestess on the conditions of intervention", "Allard, final paragraph"),
    boarding, landing, bargain, naming, muster, dart, standards, victory, secret, plan, offer, birthnight, talairGarden,
    lament, bow, vidan,
    translated(4, "Lisseut performs Alain’s song at Tavernel"),
    translated(13, "the herald and the standard before the duel"),
    translated(16, "the quarrel over command"),
    translated(17, "Lisseut and Rinette on the isle"),
    scene(17, "Lisseut thinks back to Alain and the countess before the parley"),
    scene(18, "Urté explains the council to Bertran"),
    "Гай Гэвриел Кей, Песнь для Арбонны (2005), trans. N. Ibragimova, opening life of Anselme of Cauvas · the count’s apprenticeship"];
  const events = [];
  const add = (track, id, t, name, date, source, narrativeRole = "main", kind = "milestone") =>
    events.push({ id, t, name, date, order: events.length + 1, readingOrder: events.length + 1,
      track, books: [title], ...source, narrativeRole, kind });
  const before = (id, t, name, loc, refs, note, role = "prologue") =>
    add("heirs", id, t, name, "Prologue", evidence("Prologue · " + loc, refs, note), role);
  add("singers", "anselme", 0.5, "Anselme", "Opening life", evidence("Opening life · Anselme and Count Folquet", [46],
    "The son of a scribe rises high enough to teach a count to make songs. The brief life of Anselme opens the book long before the ride from Miraval."), "prologue");
  before("ride", 5, "Aelis rides", "the two departures from Miraval", [1],
    "Urté rides west to hunt. His wife takes the lakeshore road with Ariane and six corans. The declared destination is a visit to the duchess of Talair.");
  before("promise", 3, "Midwinter", "Ariane’s mistaken lyric", [1],
    "At the winter feast in Barbentain Aelis made a promise. A song that reaches Miraval without an author’s name is the answer. Ariane misquotes it and her cousin chooses to let the mistake stand.", "flashback");
  before("laughter", 1, "Signe’s laughter", "Guibor speaking to his daughter", [6, 1],
    "At sixteen, back from the island, Aelis learns how much her father values her mother’s way of holding the court together.", "flashback");
  before("alliance", 2, "A ducal marriage", "the bargain with Urté", [7, 1],
    "Within a year of that conversation Guibor has married his daughter to Urté. On the road she compares her own prospects with those of Beatritz, already a priestess.", "flashback");
  before("arch", 6, "The ambush", "the elm avenue and the bowshot", [8, 1],
    "Ariane sees the arch for the first time. Aelis asks to turn aside. When masked men bring down the escort she shoots one of the attackers in the shoulder.");
  before("falcon", 7, "The falcon mask", "the meeting in the hut", [9, 1],
    "Bertran takes off his mask and the danger changes. The ambush was planned. His cousin Valery really has been wounded. Aelis tells Bertran that she means to have his child.");

  const sea = (id, t, name, loc, refs, note, role) =>
    add("song", id, t, name, "Ch. 1", evidence("Chapter 1 · " + loc, [...refs, 1], note), role);
  sea("oars", 15, "Eight oars", "the skiff in moonlight", [],
    "Blaise would have preferred six men. The corans insisted on eight setting out so that the poet would bring the homeward party to Rian’s sacred nine.");
  sea("baude-song", 11, "A paid poet", "Mallin’s wool money", [],
    "As he rows, Blaise remembers why a baron of the high country paid a poet to praise his wife. Mallin’s own standing would rise with Soresina’s fame.", "flashback");
  sea("cry", 12, "Soresina cries out", "the unlocked door", [10],
    "After hearing a joglar sing one of his ballads, Evrard enters Soresina’s chamber and kisses her in her sleep. Her outcry carries through the castle.", "flashback");
  sea("verses", 13, "A name reused", "the new verses in Tavernel", [11],
    "Evrard retreats to the island and turns the name he once used to praise Soresina against her. Students on the mainland add verses.", "flashback");
  sea("letters", 14, "Unanswered letters", "the order to Blaise", [11],
    "After weeks of ridicule, with his letters to Evrard still unanswered, Mallin sends his corans to bring the poet back.", "flashback");
  sea("sail", 16, "The sail passes", "the guard boat beside the rocks", [12],
    "Blaise and Maffour call a halt to the rowing. The patrol is outside them. For a moment it looks as if the island’s own shadow will keep them safe.");
  sea("thanks", 17, "Thanks aloud", "Luth beside Hirnan", [12],
    "Luth murmurs his thanks to Rian. Hirnan grabs his arm and Luth cries out. Both sounds precede the challenge from the sailboat.");
  sea("fish", 18, "A fishing story", "the voice over the water and Roche’s lamp", [13],
    "Blaise claims they are fishermen. Maffour offers a tithe while Blaise and Hirnan swim towards the patrol. Roche raises his lamp and counts too many people in the skiff.");
  add("song", "ropes", 18.3, "Ropes", "Ch. 1", evidence("Chapter 1 · Maritte breaks in", [24],
    "Maritte recognizes a bundle of ropes where the fishermen should have nets. She begins to warn Roche just before he is pulled overboard. His lamp goes out in the water."));
  add("song", "cove", 18.6, "The cove", "Ch. 1", evidence("Chapter 1 · the two boats and the pine", [25],
    "Hirnan takes the captured boat west, with Maffour following in the skiff. Maffour climbs first and fixes a rope to a pine. Blaise leaves Luth and Vanne on guard above the boats."));
  for (const [id, t, name, loc, note] of [
    ["track", 19, "Hirnan’s track", "1–4", "Here the Bright Weavings extract begins. The party is already in the trees. Men moving towards the lights hear a singer nearer at hand."],
    ["drafts", 20, "Three drafts", "5–13", "Evrard sings several drafts of the same moonlight lines. Blaise’s men are still approaching under cover."],
    ["messenger", 21, "Flattery", "16–25", "Two wait at the edge of the wood. At Blaise’s signal Maffour goes in and uses the title Mallin required."],
    ["blow", 22, "Blaise interrupts", "26–30", "The answer from the bench lasts longer than Blaise can bear. His blow ends the exchange before Maffour can make his prepared speech."],
    ["burden", 23, "Hirnan carries", "31–32", "Hirnan takes the unconscious poet on his shoulder. Blaise now leads the return towards the wood."],
  ]) add("song", id, t, name, "¶" + loc, cite(loc, note));

  const rows = [
    ["night", 4, "Forest noises", "33–34", "At the change of viewpoint the noises in the wood keep startling Luth."],
    ["alone", 5, "Left alone", "33–34", "Vanne keeps going to check the sailboat and listen in the forest. Luth has to stand watch alone."],
    ["baude", 2, "Above Castle Baude", "35", "Last summer he brought Hirnan and Giresse safely back down the slopes in a storm. Luth remembers leading the very men who might think him a coward."],
    ["return", 6, "Vanne returns", "36–37", "Luth starts at a sound. It is only his partner returning from the trees. Their orders forbid conversation."],
    ["eight", 7, "Eight trespassers", "37", "He counts all eight of them on Rian’s holy ground. For Luth the danger lies in coming here without proper consecration."],
    ["home", 1, "His grandmother", "38–39", "The woman who raised Luth worshipped Rian and Corannos. Her teaching helps explain his particular terror of this island."],
    ["prayer", 3, "Prayer at sea", "40", "He meant his thanks for Rian. He had no idea how far even a murmur would travel over the water."],
    ["grip", 3, "Hirnan’s grip", "40–41", "The pain of Hirnan’s grip belongs to the same recollection. Luth tries to work himself up to indignation."],
    ["pact", 8, "The agreement", "42–45", "Vanne reminds him that either man can whistle like a corfe to summon the other."],
    ["descent", 9, "Down the rope", "42–45", "Luth watches the rope slacken as Vanne reaches the rocks."],
    ["knot", 10, "A sound knot", "42–45", "He knows enough to test the knot at the tree. He straightens and steps back into someone."],
    ["whistle", 11, "Silent whistle", "42–45", "He tries to give the agreed signal. His lips are too dry to make a sound."],
    ["blade", 12, "A second silence", "45–46", "He opens his mouth to scream. A blade at his throat stops him."],
    ["order", 13, "A voice in a mask", "46–49", "The priestess in the wolf mask speaks. The reply Luth longs to make stays in his head."],
    ["forest", 14, "Into the forest", "46–49", "The priestess gestures. Luth moves among the masked figures and loses sight of the moon."],
  ];
  // Keep the original stop names and addresses of the watch sequence.
  const heights = [0, 9, 10, 17, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];
  for (const [id, t, name, loc, note] of rows)
    add("watch", id, heights[t], name, "¶" + loc, cite(loc, note), t < 4 ? "flashback" : "main");

  const later = (track, id, t, name, loc, refs, note, role, kind) =>
    add(track, id, t, name, loc.split(" · ")[0].replace(/^Chapter /, "Ch. "), evidence(loc, refs, note), role, kind);
  later("song", "missing", 29.5, "One boat left", "Chapter 1 · Blaise returns to the rim", [26],
    "The sailboat and the prisoners have gone. Vanne is unconscious in the skiff. While his men take the poet down, Blaise goes back alone to search the wood for Luth.");
  later("watch", "price", 30, "Rian’s price", "Chapter 1 · the torch in the trees · Allard on pp. 41, 44", [26, 2],
    "The priestess lets Blaise take the poet. Luth must remain to serve Rian in atonement for the trespass of the whole company.");
  later("blaise", "rebuke", 31, "A priestess’s advice", "Island · Kay, pp. 47–48, quoted in Walsh, pp. 60–64", [5],
    "The priestess tells the northerner he will need more curiosity if he is to lead men here. He almost kneels to a priestess of a goddess his country refuses to worship.");
  later("north", "treaty", 10.5, "The treaty song", "Before the speech · Allard on Bertran’s satire", [2],
    "Allard places Bertran’s satire before the island mission. The song reproaches Ademar and Daufridi over a settlement that gave Valensa land and Gorhaut money.", "flashback");
  later("north", "speech", 32, "A first proclamation", "Gorhaut · Kay, p. 90, quoted in Allard and Walsh, p. 54", [20, 2, 5],
    "Galbert denounces the southern worship of Rian. Allard notes how useful the insult to the king has become for a speaker who was already planning war.");
  later("singers", "garden-song", 32.5, "Alain’s garden song", "Chapter 4 · the harp at Tavernel", [40],
    "Lisseut names the poet and dedicates the performance to the goddess and to Ariane. She lets the harp quiet her audience and keeps the pause before the turn of the song short.");
  later("blaise", "owl", 33, "The white owl", "Midsummer · Kay, p. 185, quoted in Walsh, p. 61", [18, 5],
    "In a room in Tavernel, Beatritz’s owl settles on Blaise’s shoulder. Walsh reads that moment as a sign of approval that Blaise will remember.");
  later("blaise", "ariane", 34, "Ariane in Tavernel", "Tavernel · Kay, pp. 200, 216, quoted in Walsh, p. 60", [19, 5],
    "With Ariane, Blaise discovers that he can hear Aelis’s story without dismissing her. It strikes him how far this takes him from his father.");
  later("heirs", "feud", 8, "Aelis’s last words", "Earlier birth · Webb on Bertran’s search", [3, 4],
    "Webb says Aelis named Bertran as her son’s father before she died. Urté refused to tell his rival the boy’s fate. The earlier birth belongs to the history behind Ariane’s conversation.", "flashback");
  later("heirs", "flight", 35, "Rosala takes refuge", "Chapter 10 · Rosala’s journey recalled at the birth", [27, 3, 4],
    "Rosala leaves word that she will be safer with her own family in Savaric. Her actual destination is Arbonne. Webb sees in her flight the occasion Galbert needs for war.", "flashback");
  later("heirs", "cadar", 36, "Cadar’s godparents", "Chapter 10 · dawn at Barbentain · Webb on the two sponsors", [27, 3],
    "Rosala names her child for her father, Cadar de Savaric. Word reaches Lussan fair that Signe and Bertran have been seen in the goddess’s temple and the god’s chapel.", "main", "birth");
  later("north", "refusal", 36.5, "Why defend Arbonne?", "Before the claim · Kay, pp. 275–77, quoted in Walsh, pp. 61, 63", [5],
    "Blaise argues that burning Arbonne would betray Gorhaut’s own religious calling. He feels the absence of the owl that had settled on him at Midsummer.");
  later("blaise", "judgment", 37, "A second look", "Rosala · Kay, p. 308, quoted in Walsh, p. 62", [5],
    "Blaise sees how much he missed by thinking of Rosala simply as the woman selected for his older brother.");
  later("blaise", "vocation", 9, "The post refused", "Youth · Kay, pp. 322–23, quoted in Walsh, pp. 57–59", [14, 5],
    "The younger son had refused the career in the priesthood his father planned for him. The reader now sees what the family lost when Galbert’s plan failed.", "flashback");
  later("north", "standard", 38, "A claim in public", "Chapter 13 · the herald before the duel", [41],
    "The herald announces Blaise’s claim before the assembled court. Daufridi rises. The man from Gorhaut turns to see the royal standard flying above his own tent.");
  later("blaise", "invocation", 39, "Blaise prays to Rian", "Chapter 13 · before the duel · Kay, p. 328, quoted in Walsh, pp. 61–62", [41, 5],
    "Blaise asks the blessing of Rian for the first time. Then he draws his sword. His new prayer leaves his devotion to Corannos intact.");
  later("heirs", "kneel", 40, "Before the fire", "Cadar · Kay, pp. 368–69, quoted in Walsh, p. 62", [15, 5],
    "Rosala and Blaise both end up on their knees. His claim to rule would be worthless, he tells her, if she and Cadar were handed over.");
  later("north", "fulk", 41, "Savaric decides", "Chapter 15 · Fulk recounts the march", [28],
    "Ordered to join the High Elder, Rosala’s brother stops in the snow to tell his men why he is going over to Blaise. Eighteen of the company ride away.", "flashback");
  later("north", "council", 42, "An order", "Chapter 16 · Signe and the two dukes", [42],
    "Signe refuses Bertran’s offer to stand aside. If he will not take command she will treat it as treason. Urté walks out of the council.");
  later("singers", "isle", 43, "By the lake", "Chapter 17 · Lisseut challenges Rinette", [43],
    "Lisseut cannot pity the invaders who have been burning women alive. She takes the priestess’s calm for indifference until Rinette lets her see how frightened she is.");
  later("blaise", "banner", 45, "Under which banner?", "Armies · Kay, p. 437, quoted in Walsh, p. 63", [22, 5],
    "Having claimed Gorhaut’s crown, Blaise must go into battle against his own king. The army he faces bears the banner of the god he has sworn to serve.");
  later("north", "defer", 46, "Music deferred", "Chapter 17 · before the parley · Kay, p. 444, quoted in Allard", [21, 2, 44],
    "At the parley Lisseut recalls seeing Alain weep at the news that Remy and Aurelian have been killed scouting the enemy. Signe says someone should make a song for them, but it can wait.", "flashback");
  later("north", "books", 47, "A son answers", "Before the battle · Kay, p. 447, quoted in Walsh, pp. 63–64", [16, 5],
    "Blaise invokes the Books of Othair. He accuses his father of betraying the god whose teaching demands protection of the helpless.");
  later("north", "dart", 48, "The hidden bow", "Chapter 17 · the formal challenge", [29],
    "Ranald challenges Ademar. Galbert saves the king by firing a poisoned dart from a concealed crossbow into his elder son’s neck.");
  later("heirs", "renamed", 49, "Cadar Ranald", "Chapter 17 · in the grass beside the dying man", [29],
    "Ranald asks Rosala to protect Cadar. She gives the child his name. Blaise feels what might be a last answering pressure from his brother’s hands.", "main", "death");
  later("north", "battle", 49, "Lake Dierne", "Chapters 17–18 · the fighting to the north · Borowska-Szerszun, p. 175", [29, 30, 4],
    "The fighting begins while Ranald is dying. The would-be king of Gorhaut must return to the Arbonne lines and face the men he once fought beside.", "main", "battle");
  later("north", "rally", 50, "Two standards", "Chapter 18 · Rudel’s signal", [30],
    "On Blaise’s order the flag of Gorhaut goes up beside the one for Arbonne. Men of Garsenc turn towards it. As the battle breaks up, Fulk takes his riders south towards the lake.");
  later("north", "charge", 51, "Miraval rides", "Chapter 18 · the riders of Miraval", [30, 31],
    "Urté’s corans ride straight past the exposed men of Savaric and into the ranks of Gorhaut. Ademar must face the man he thought had come to help him.");
  later("watch", "arrow", 52, "Luth’s arrow", "Chapter 18 · Ademar’s death · Allard on the closing pages", [31, 2],
    "An arrow falls from the sky and strikes Ademar in the eye. The crimson shaft and owl fletching are clues. The archer’s own account comes only on the road south.", "main", "death");
  later("blaise", "horns", 53, "The horns", "Chapter 18 · Blaise calls for an end to the killing", [31],
    "Blaise can stop his own men. It takes Thierry’s horns to check the pursuit by the men of Arbonne. The soldiers of Gorhaut begin throwing down their weapons.");
  later("north", "trap", 41.9, "A staged quarrel", "Chapter 18 · Urté explains the council", [45],
    "The night before the council, Urté advised Signe to give Bertran command. The public quarrel would give him a reason to approach Ademar.", "flashback");
  later("heirs", "son", 8.4, "The boy by the fire", "Chapter 18 · Urté tells Bertran about his son", [32],
    "Urté says the premature child died in his arms at Miraval. Keeping the end from Bertran meant that his rival would never dare kill the only man who knew.", "flashback");
  later("heirs", "release", 54, "Urté dies", "Chapter 18 · the last words to Bertran", [32, 35],
    "Urté contradicts Bertran one last time about which of the two could love Aelis. His death ends the condition that bound Ariane to silence.", "main", "death");
  later("blaise", "design", 55, "Galbert’s defence", "Chapter 18 · father and son within the ring of archers", [33],
    "Galbert says he meant one son to rule and intended the treaty to finance a war while weakening Ademar. Blaise struggles to believe him. Thierry’s archers execute the High Elder.");
  later("heirs", "offer", 56, "In the doorway", "Chapter 19 · Blaise follows a horse’s tracks", [34],
    "Back at the cottage Bertran asks Blaise whether he would object if he proposed to Rosala. If she accepted, Bertran would bring up Cadar as his heir.");
  later("heirs", "second-birth", 8.2, "A second cry", "Chapter 19 · Ariane recalls the back stair", [35],
    "After the duke takes the boy downstairs, Ariane delivers a girl. Only thirteen herself, she swears to keep the secret while Urté lives. She carries the baby down the back stair.", "flashback", "birth");
  later("heirs", "crossing", 8.6, "The blue crescent", "Chapter 19 · the hut with dry kindling", [35],
    "Ariane lights a signal for the island priestesses, changes the child’s rich wrappings for a rag and begs them to take her. She asks that the girl be named after the blue moon.", "flashback");
  later("heirs", "twin", 57, "Rinette’s claim", "Chapter 19 · Ariane at the cottage · Borowska-Szerszun, pp. 171, 175 · Walsh, p. 65", [35, 36, 4, 5, 3],
    "Ariane has already told Rinette. Now she tells Bertran and Blaise that the girl has chosen to leave the sanctuary. The possible marriage would bring the two lines of succession together.", "main", "revelation");
  later("singers", "silent", 58, "Blaise rides past", "Chapter 19 · Lisseut under the elms", [37],
    "Lisseut means to call out but cannot say his name. She watches Blaise disappear where the avenue bends towards the lake. An old lullaby comes to her on the empty path.");
  later("singers", "own", 60, "Her own song", "Chapter 19 · the ride along the shore", [37],
    "After another rider goes by, Lisseut turns back towards the castle lights. This time she cannot put a poet’s name to either the words or the tune. Both belong to her.");
  later("heirs", "torches", 58, "In the garden", "Chapter 19 · the light of the torches at Talair", [36],
    "Rinette thinks of the castle and country she stands to inherit. The first to come looking for her is her grandmother Signe. The countess is crying.");
  later("watch", "practice", 32, "The eastern shore", "Chapter 19 · Luth remembers his training", [38],
    "The High Priestess sends Luth to practise alone at the eastern end of the island. It takes weeks and months to master the steep flight of the arrow.", "flashback");
  later("watch", "help", 42.5, "The goddess’s terms", "Chapter 19 · the white owl in the chamber · Kay, p. 511, quoted in Allard and Walsh, p. 64", [38, 23, 2, 5],
    "The High Priestess tells Luth that those who seek the goddess’s help must act for themselves. His secret orders are to wait in a particular tree for a chance to kill Ademar.", "flashback");
  later("watch", "hide", 44, "First to arrive", "Chapter 19 · the covered quiver", [38],
    "Luth sails to the mainland, buys a horse and rides day and night. He climbs the tree at dusk before either army has reached the valley.", "flashback");
  later("watch", "shot", 52, "The prayer", "Chapter 19 · Ademar throws off his helmet", [38],
    "Replaying the shot, Luth remembers the king discarding his damaged helmet. He prays softly and sends the crimson arrow almost straight up.", "flashback");
  later("watch", "road", 61, "Luth sings", "Chapter 19 · Kay, p. 513, quoted in Allard", [17, 2, 38],
    "On the road south, with no audience to please, the man who failed to whistle rides singing. He knows what sort of singer he is.", "epilogue");
  later("singers", "lament", 62, "The lament", "Closing vidan · Lisseut’s first composition", [39],
    "The brief life of Lisseut identifies her first song as a lament for the two lost companions. In time people sing it for everyone who died in the war.", "appendix");
  later("singers", "elegy", 63, "For King Blaise", "Closing vidan · the two wives and the elegy", [39],
    "The account looks forward to the king’s death and Lisseut’s elegy. It records her friendship with both his wives and declines to repeat stories about the father of her son Aurelian.", "appendix");

  const byId = new Map(events.map(e => [e.id, e]));
  for (const id of ["ride", "falcon", "cry", "thanks", "baude", "home", "prayer", "whistle", "forest", "owl",
    "feud", "vocation", "kneel", "battle", "twin", "road"]) byId.get(id).major = true;
  const follow = (name, time, note, ids) => {
    const line = ids.map(id => byId.get(id));
    return { name, time, note, stops: line.map(e => e.name), refs: [...new Set(line.flatMap(e => e.refs))] };
  };
  const routes = [
    follow("Luth’s watch", "Chapter 1 · ¶33–49", "Follow the watch in reading order. His thoughts take us to the hills, to the woman who raised Luth and to the prayer at sea.", rows.map(r => r[0])),
    follow("The line of Arbonne", "Prologue to the settlement", "Aelis rides to meet a poet. Follow the daughter’s inheritance from that ride to the disclosure after the battle.",
      ["ride", "promise", "laughter", "alliance", "arch", "falcon", "ariane", "feud", "battle", "son", "release", "second-birth", "crossing", "twin", "torches"]),
    follow("The price of a song", "Chapter 1 · Baude to the island", "Trace the consequences of the baron’s patronage in story order, from a profitable song to the loss of a coran.",
      ["baude-song", "cry", "verses", "letters", "oars", "sail", "thanks", "fish", "ropes", "cove", "track", "drafts", "messenger", "blow", "burden", "missing", "price"]),
    follow("Blaise and Rian", "From the island to the battle", "Blaise was raised to reject the goddess. After meeting Beatritz he begins to question his father’s teachings.",
      ["rebuke", "owl", "ariane", "refusal", "vocation", "invocation", "banner", "books", "battle", "horns", "design"]),
    follow("The child in exile", "Rosala’s flight and its consequences", "The High Elder needs grounds for war. The fugitive answers by securing allies both south and north of the frontier.",
      ["speech", "flight", "cadar", "judgment", "kneel", "fulk", "books", "dart", "renamed", "offer"]),
    follow("Gorhaut and its king", "Treaty to peace", "From Bertran’s ridicule of a treaty to a possible marriage, the struggle for the crown turns on what Gorhaut owes its neighbours.",
      ["treaty", "speech", "refusal", "banner", "defer", "books", "battle", "arrow", "twin"]),
    follow("The archer’s voice", "Last summer to the final road", "The coran who fears the forest had already hit a target in the dark. He needs no listener at the close.",
      ["baude", "thanks", "whistle", "price", "practice", "help", "hide", "arrow", "shot", "road"]),
    follow("Whose song?", "From the opening life to the closing one", "At Tavernel Lisseut names the man whose words she sings. By Lake Dierne a new tune comes to her. The closing account follows it beyond the war.",
      ["anselme", "garden-song", "isle", "defer", "silent", "own", "lament", "elegy"]),
    follow("Who serves the king?", "The claim and the battle", "Blaise takes the field under a rival royal standard. Follow the choices made in its shadow by the men of Garsenc, Savaric and Miraval.",
      ["standard", "fulk", "council", "banner", "dart", "battle", "rally", "charge", "arrow", "horns", "trap", "design"]),
  ];
  const link = (from, to, kind, label, loc, refs, note, curve) =>
    ({ from, to, kind, label, books: [title], ...evidence(loc, refs, note), curve });
  const scale = (unit, count) => ({ unit, segments: [{ id: unit, t0: 0, t1: count + 1, weight: 1, mode: "linear" }] });
  const tick = (t, label) => ({ t, label, major: true });
  const read = (id, label) => tick(byId.get(id).order, label);
  return view("-timeline", "Luth remembers", "Read to the right through the novel. A downward turn returns to an earlier scene. Luth’s prayer at sea comes twice, first in Blaise’s hearing and then in the memory of the man who said it.",
    excerpt + viaText + " The two short lives frame the selected scenes. The garden and watch share an interval. Their exact timing remains open.", {
      chart: "timeline", archetype: "warp", cartouche: [290, 36], calendar: "From the lakeshore to the road south",
      chronology: {
        basis: "Follow the order of telling from the life of Anselme to that of Lisseut. The death at Miraval and the shot that kills Ademar each come into focus through two separate accounts.",
        uncertainty: "Height gives relative order. Childhood memories and the birth accounts share bands without exact times. The training and journey fit between the island bargain and the battle. Their placement against the council is conjectural. The last two heights span years.",
        travel: "The opening ride and final battle share Lake Dierne. Luth’s recollections take him from a plateau on Rian’s Island to the high ground above Baude, then out to sea.",
        refs: [0, 1, 2, 3, 4, 5, 31, 32, 35, 38, 39, 46],
      },
      tracks: [
        { id: "heirs", label: "Aelis and Rosala", kind: "thread", tint: "#9c6432" },
        { id: "song", label: "The poet of Baude", kind: "thread", tint: "#425e89" },
        { id: "watch", label: "Luth’s watch", kind: "personal", tint: "#376c67" },
        { id: "north", label: "The war with Gorhaut", kind: "realm", tint: "#9a4537" },
        { id: "singers", label: "Lisseut and song", kind: "thread", tint: "#9a3b60" },
        { id: "blaise", label: "Blaise and Rian", kind: "personal", tint: "#745688" },
      ],
      axis: { label: "Reading order", ticks: [read("ride", "Prologue"), read("oars", "Chapter 1"), read("track", "The wood"),
        read("night", "¶33"), read("prayer", "¶40"), read("forest", "¶49"), read("speech", "Gorhaut"),
        read("ariane", "Tavernel"), read("vocation", "Garsenc"), read("books", "Dierne"), read("offer", "The hut"), read("road", "Close")] },
      warp: {
        mode: "narrative",
        readingScale: { ...scale("passage", events.length), xLeft: 160, xRight: 1368 },
        storyScale: { ...scale("moment", 63), yTop: 118, yBottom: 862 },
        storyLabel: "Story order",
        storyTicks: [tick(2, "Marriage"), tick(5, "The ride"), tick(9, "Childhood"), tick(12, "Baude"), tick(17, "At sea"),
          tick(21, "On the island"), tick(26, "The attempt"), tick(29, "The forest"), tick(33, "Midsummer"), tick(36, "Cadar"), tick(42, "Council"), tick(49, "Battle"), tick(56, "The hut"), tick(61, "The road")],
      },
      events,
      links: [
        link("ride", "promise", "retrograde", "A wrong lyric", "Prologue · Ariane sings", [1], "The mistake sends Aelis back to the promise behind the song.", 21),
        link("oars", "baude-song", "retrograde", "Why row?", "Chapter 1 · Blaise remembers Baude", [1], "As he rows Blaise rehearses the chain of events that made it necessary to fetch the poet.", -25),
        link("verses", "letters", "causal", "Ridicule", "Chapter 1 · Mallin’s response", [11, 1], "With his household laughed at and his letters ignored, Mallin orders the expedition.", -20),
        link("alone", "baude", "retrograde", "Last summer", "Chapter 1 · ¶33–35", [0], "The noises seem to accuse him of cowardice. He remembers the rescue above Castle Baude.", -21),
        link("eight", "home", "retrograde", "His upbringing", "Chapter 1 · ¶37–39", [0], "His thoughts turn from the trespass to the beliefs he grew up with.", -20),
        { ...link("prayer", "thanks", "retrograde", "One prayer", "Chapter 1 · ¶40 and the earlier patrol", [0, 12, 1], "What Luth recalls on the plateau was first heard from Blaise’s place in the boat. The grip and the cry followed."), via: [[562, 820], [468, 860], [434, 793]] },
        link("release", "twin", "causal", "An oath ends", "Chapters 18–19 · the death and the disclosure", [32, 35], "The death of the duke frees Ariane to tell Bertran of a second child.", 26),
        link("hide", "shot", "causal", "The view from the tree", "Chapter 19 · the crimson shaft", [38, 31], "Luth has taken his place before either army arrives. He is still hidden there when Ademar throws off his helmet.", -14),
        link("cadar", "kneel", "causal", "Protection", "Kay, p. 369 · Walsh, p. 62 · Webb on Rosala", [15, 5, 3], "The heir whose safety Rosala sought is the child Blaise now includes in his pledge.", 20),
      ],
      annotations: [
        { at: [215, 180], width: 310, title: "Who led whom?", text: "Above Baude, Luth brought Hirnan and Giresse home through a storm. On the plateau he can’t even call Vanne back." },
        { at: [586, 180], width: 310, title: "Two attempts at a warning", text: "The whistle fails before the blade touches Luth. The blade stops his next impulse, a scream." },
        { at: [246, 371], width: 280, title: "One prayer, heard twice", text: "First Blaise hears Luth give thanks. Only on the plateau do we learn how far Luth thinks his voice carried." },
        { at: [992, 811], width: 310, title: "Two songs after battle", text: "Luth sings for himself. Lisseut’s song for two friends becomes a lament for all the dead." },
      ],
    }, routes, sources);
}

// The twins share parents but have different histories of disclosure.
// Keep disputed paternity distinct from a marriage or a sponsor's oath.
function kin() {
  const sources = [webb, preview, ladies, walsh, allard, court, alliance, archway, cottage, hearing, succession, pledge, challenge,
    naming, muster, dart, standards, secret, plan, offer, birthnight, talairGarden, translated(19, "Cadar’s surname as Blaise passes under the arch")];
  const houses = [
    { id: "miravel", name: "Miraval", color: "#32556b", note: "Urté’s household on Lake Dierne. Webb spells the name Miravel." },
    { id: "talair", name: "Talair", color: "#973b35", note: "Bernart is duke when his younger son rides out in a mask. By the time of the satire the poet himself holds the title." },
    { id: "garsenc", name: "Garsenc", color: "#40644c", note: "The inheritance Rosala wants to secure for Cadar. The crown Blaise claims is a separate prize." },
    { id: "arbonne", name: "Barbentain", color: "#966427", note: "Guibor and Signe rule together in Aelis’s memory. Signe rules as a widow by the time Gorhaut threatens Arbonne." },
    { id: "carenzu", name: "Carenzu", color: "#69537e", note: "Ariane inherits the direction of the Court of Love from her aunt." },
    { id: "savaric", name: "Savaric", color: "#80502f", note: "The northern house lost a duke at Iersen Bridge. His daughter gives his name to her child in exile. His son has to decide which side a displaced northerner should fight for." },
    { id: "gorhaut", name: "Gorhaut", color: "#4b5268", note: "Ademar holds the throne at the time of the treaty with Valensa." },
  ];
  const nodes = [], edges = [], unions = [];
  const add = (id, name, epithet, at, house, source, more = {}) =>
    nodes.push({ id, name, epithet, at, house, w: 142, h: 63, size: 17, ...source, ...more });
  const tie = (label, source) => ({ label, pinLabel: true,
    note: source.locator + " " + source.refs.map(n => "[" + (n + 1) + "]").join(" ") + " · " + source.note });
  const link = (from, to, kind, label, source, more) => edges.push({ from, to, kind, ...tie(label, source), ...more });
  const marry = (partners, at, label, source, more) =>
    unions.push({ partners, at, kind: "marriage", ...tie(label, source), ...more });
  const report = (section, note) => evidence("Janeen Webb · Post-Romantic Romance · " + section, [0], note);
  const birth = report("Aelis’s deathbed", "Aelis tells Urté that Bertran fathered the son she has just borne. The disclosure gives her husband a secret his rival cannot afford to lose.");
  const silence = report("Bertran’s search", "Urté keeps the boy’s fate to himself. Webb sees that silence as a guarantee of his own safety.");
  const claim = report("the heir to Garsenc", "Webb names Ranald as Rosala’s husband and his younger brother Blaise as the father of her child.");
  const sponsors = report("the birth in Arbonne", "Rosala makes Countess Signe and Bertran godparents. Webb reads that choice as a means of securing their protection against Galbert.");
  const parents = evidence("Prologue · the countess’s laughter", [5, 1],
    "In public Signe presides over a circle of admirers. In private Guibor consults her on decisions of state. He once told Aelis how much that public laughter was worth to his rule.");
  const daughters = evidence("Prologue · the ride along Lake Dierne", [6, 1],
    "Guibor gives Aelis to the duke to secure his allegiance. Her older sister Beatritz has already gone to serve Rian. Aelis sees in her sister’s calling another route to power.");
  const courtship = evidence("Prologue · unmasking in the cottage", [8, 1],
    "Aelis and Bertran planned the ambush. In private she declares her intention to have a child by him. Bertran begins to say what this could mean for the duchess and her father.");
  const twins = evidence("Chapter 19 · Ariane’s account · Borowska-Szerszun, pp. 171, 175", [20, 21, 2],
    "The second child is born after Urté has taken the boy away. Ariane alone hears the new baby cry. Rinette grows up on the isle within sight of her father’s castle.");
  const household = evidence("Chapter 10 · Barbentain · Chapter 15 · Fulk on Iersen Bridge", [13, 14],
    "Duke Cadar died defending the lands he shared with the men of the north. His son Fulk commands those men. His daughter Rosala gives her father’s name to the next generation.");
  const parley = evidence("Chapter 17 · the dart and the final naming", [15],
    "Galbert shoots his firstborn during Ranald’s challenge to the king. With his last breath Ranald accepts Rosala’s gift of his own name to the child he has never seen.");
  const successionAtCourt = evidence("Chapter 1 · the hearing on Soresina’s response", [9, 1],
    "Signe passes the title of queen of the Court of Love to her niece. Ariane’s proposed hearing on the outcry at Baude shows what the new queen can do with that office.");
  const father = evidence("Webb · the sons of Galbert and the flight to Arbonne", [0, 10, 3],
    "The High Elder has two sons. He meant the younger to follow him into the priesthood. Blaise’s refusal upsets a plan to keep his father’s power in the family.");
  const crown = evidence("Allard · Galbert’s court speech, p. 90 and discussion", [4, 0],
    "The king relies on his adviser. Allard reads the treaty and the appeal to wounded pride as steps in Galbert’s plan to bring a son of his own to the throne.");
  const refusal = evidence("Kay, pp. 368–69 · quoted by Walsh, p. 62", [11, 3],
    "Each tries to kneel to the other. Blaise tells Rosala that his claim to the crown would mean nothing if he yielded her and Cadar.");
  const settlement = evidence("Chapter 19 · Ariane and Blaise outside the hut · Walsh, p. 65 · Borowska-Szerszun, p. 175", [20, 21, 0, 2, 3],
    "Walsh calls it a pledge. Ariane speaks of a possible marriage. Rinette has yet to answer.");
  const focus = { major: true, solid: true, w: 160, size: 18 };
  add("ariane", "Ariane", "Queen of Love", [104, 183], "carenzu", evidence("Prologue · the arch · Chapter 1 · the hearing", [7, 9, 1],
    "Aelis has charge of her young cousin’s court training at Miraval. The girl who questions an honorific on the road will one day judge the manners of a baron’s household."));
  add("guibor", "Guibor", "Count of Arbonne", [278, 183], "arbonne", parents);
  add("signe", "Signe", "Countess", [473, 183], "arbonne", evidence("Prologue · Barbentain · Webb · the godparents", [5, 0, 2],
    "Aelis remembers her mother as the founder of the Courts of Love. Years later Rosala can call on the widowed ruler herself to stand godmother to her child."), focus);
  add("bernart", "Bernart", "Duke of Talair", [635, 183], "talair", evidence("Prologue · the announced visit to Talair", [1, 8],
    "A visit to the duchess would place Aelis in the household of Duke Bernart. The opening quietly singles out the duke’s younger son among all the people she could meet there."));
  add("duke-cadar", "Cadar de Savaric", "Fell at Iersen", [991, 124], "savaric", household, { w: 158 });
  add("fulk", "Fulk", "Duke of Savaric", [1022, 243], "savaric", evidence("Chapter 15 · Fulk recounts the winter march · Chapter 18 · the standards", [14, 16],
    "Galbert’s messenger turns his company west. Fulk halts to explain his break with the king and to let his men choose. All but eighteen stay with him. At Dierne they fight for Blaise."), { w: 149 });
  add("galbert", "Galbert", "High Elder", [1177, 183], "garsenc", father, focus);
  add("beatritz", "Beatritz", "Elder daughter", [104, 368], "arbonne", evidence("Prologue · the priestess in the eastern mountains · Webb · ritual blindness", [6, 0],
    "At the time of the ride her sister imagines Beatritz rising in the priesthood because of her birth. Webb describes the later High Priestess’s choice to undergo the old blinding rite."));
  add("urte", "Urte", "Duke of Miraval", [275, 368], "miravel", evidence("Chapter 18 · beside the wounded duke · Webb on the search", [17, 0],
    "To Bertran’s belief that only pride could have moved him, the dying Urté replies that it was Aelis who did not love him. Unlike his rival, he could write no songs."), { aliases: ["Urté de Miraval"] });
  add("aelis", "Aelis", "Guibor’s heir", [463, 368], "miravel", evidence("Prologue · marriage to Urté and the last exchange in the cottage", [6, 8, 0],
    "The count’s daughter knows what her lineage offers Urté. At the cottage she tells Bertran why her husband’s indifference matters so much to her. Webb follows the consequences to her deathbed."), focus);
  add("bertran", "Bertran", "Poet and duke", [671, 368], "talair", evidence("Prologue · the falcon mask · Webb · the two boys", [8, 0, 4],
    "The younger son who takes off the mask becomes duke of Talair. Aelis names him as the father of her son. Rosala names him as a godparent to hers."), focus);
  add("valery", "Valery", "Wounded cousin", [807, 183], "talair", evidence("Prologue · the arrow and the discarded mask", [7, 8, 1],
    "Aelis’s shot wounds the man in the wolf mask. Bertran calls Valery his cousin and admits that the warning about wearing armour came without an explanation."));
  add("rosala", "Rosala", "Chooses allies", [903, 368], "garsenc", sponsors);
  add("ranald", "Ranald", "Elder son", [1082, 368], "garsenc", claim);
  add("ademar", "Ademar", "King of Gorhaut", [1283, 368], "gorhaut", crown);
  add("first", "Aelis’s son", "Bertran searches", [556, 528], "miravel", evidence("Janeen Webb · Bertran’s search · Chapter 18 · Urté’s account", [0, 17, 2],
    "Urté says the boy came two months early and died in his arms beside the fire. Bertran had suspected murder. As Borowska-Szerszun observes, there is no independent account of the death."), { ...focus, w: 185 });
  add("second", "Rosala’s son", "Cadar of Garsenc", [899, 554], "garsenc", evidence("Janeen Webb · the heir to Garsenc · Chapters 10, 17 and 19 · Kay, p. 369, quoted by Walsh", [0, 13, 15, 19, 11, 3],
    "Born Cadar de Savaric, he becomes Cadar Ranald de Garsenc at his mother’s word. Blaise thinks himself the likely father. After Ranald’s death Bertran would raise the boy as heir to Talair if Rosala agreed."), { ...focus, w: 187, aliases: ["Cadar"] });
  add("rinette", "Rinette", "Hidden daughter", [554, 732], "arbonne", twins, focus);
  add("blaise", "Blaise", "Younger son", [1177, 732], "garsenc", evidence("Chapters 18–19 · Galbert’s defence and the ride to the arch · Walsh, pp. 57–64", [10, 11, 12, 3, 18, 19, 22],
    "Blaise refuses a priesthood. He stakes his claim to rule on protecting Rosala and Cadar. Galbert later says he always wanted a son on the throne. Riding alone, Blaise thinks of his own probable son."), focus);

  marry(["rosala", "ranald"], [993, 368], "Marriage", claim);
  marry(["guibor", "signe"], [371, 183], "Rule", parents, { children: ["beatritz", "aelis"], busY: 278 });
  marry(["urte", "aelis"], [365, 368], "Alliance", daughters);
  marry(["aelis", "bertran"], [567, 368], "Lovers", courtship, { kind: "liaison" });
  marry(["rinette", "blaise"], [861, 732], "Marriage pledged?", settlement);
  link("ariane", "signe", "kin", "Niece", successionAtCourt, { via: [[104, 109], [473, 109]] });
  link("ariane", "blaise", "liaison", "Lovers in Tavernel", evidence("Kay, pp. 200, 216 · Walsh, p. 60 · Borowska-Szerszun, pp. 173, 175–76", [3, 2],
    "The queen of the Court of Love and the northerner are lovers. His political future lies with Ariane’s cousin’s daughter."), { via: [[23, 183], [23, 887], [1177, 887]] });
  link("bernart", "bertran", "parent", "Younger son", evidence("Prologue · Talair across the water and the falcon mask", [1, 8],
    "The younger son in Duke Bernart’s household is identified when the leader of the ambush unmasks."));
  link("valery", "bertran", "kin", "Cousins", evidence("Prologue · the wound", [8], "Bertran can joke about his cousin’s dislike of armour. Aelis knows just how close she came to killing him."));
  link("duke-cadar", "rosala", "parent", "Daughter", household, { via: [[921, 202], [921, 273]] });
  link("duke-cadar", "fulk", "parent", "Son", household);
  link("first", "rinette", "kin", "Twins", twins);
  link("aelis", "first", "parent", "Mother", birth);
  link("bertran", "first", "secret-parent", "Named father", birth, { certainty: "disputed" });
  link("aelis", "rinette", "parent", "Mother", twins, { via: [[392, 484], [392, 674]] });
  link("bertran", "rinette", "secret-parent", "Father", twins, { via: [[703, 484], [703, 674]] });
  link("bertran", "second", "bond", "Godfather", sponsors);
  link("signe", "second", "bond", "Godmother", sponsors, { via: [[473, 81], [903, 81], [903, 246], [790, 326], [790, 418]] });
  link("rosala", "second", "parent", "Mother", sponsors);
  link("galbert", "ranald", "parent", "Elder son", parley);
  link("galbert", "ademar", "bond", "Advises", crown);
  link("galbert", "blaise", "parent", "Younger son", father);
  link("ranald", "blaise", "kin", "Brothers", evidence("Webb · the heir to Garsenc · Walsh, p. 65", [0, 3],
    "Blaise fathers the child his elder brother needs. Walsh records the brothers’ reconciliation as Ranald lies dying."), { via: [[1090, 562]] });
  link("blaise", "second", "secret-parent", "Likely father", evidence("Chapter 19 · under the arch · Webb on Cadar", [19, 0, 11, 3],
    "Where Webb identifies Blaise as Cadar’s father, Blaise himself thinks in probabilities. He expects Rosala to keep the matter to herself."), { certainty: "disputed" });
  link("ademar", "blaise", "bond", "Rivals", evidence("Kay, p. 447 · quoted by Walsh, pp. 63–64", [12, 3],
    "In front of his father Blaise denies the king’s legitimacy and appeals to the duty of Gorhaut to defend the persecuted."), { via: [[1281, 565]] });

  const label = (x, y, text, size = 20, italic = true) => ({ text, at: [x, y], size, italic });
  const vignettes = [
    { name: "The deathbed", ...birth, marks: [
      label(194, 503, "Who heard?", 27, false),
      label(194, 541, "Aelis tells Urté who fathered"),
      label(194, 569, "her son. His silence keeps"),
      label(194, 597, "Bertran searching."),
      { path: "M56 630 H332", stroke: "trim", weight: 1 },
    ] },
    { name: "The other twin", ...twins, marks: [
      label(194, 684, "Who survived?", 27, false),
      label(194, 722, "The child who can inherit"),
      label(194, 750, "Arbonne is the daughter"),
      label(194, 778, "hidden at birth."),
    ] },
    { name: "After the battle", ...settlement, marks: [
      { path: "M408 804 H1144", stroke: "trim", weight: 1 },
      label(864, 847, "Blaise loves Ariane. Will Rinette offer him her hand for peace?", 23),
    ] },
  ];
  const byId = new Map(nodes.map(n => [n.id, n]));
  const trail = (name, time, note, steps) => {
    const visits = steps.map(([id, label, text, locator, refs]) => {
      const n = byId.get(id);
      return { id: steps[0][0] + "/" + id, place: n.name, label, locator: locator || n.locator, refs: refs || n.refs, note: text };
    });
    return { name, time, note, stops: visits.map(v => v.place), visits, refs: [...new Set(visits.flatMap(v => v.refs))] };
  };
  const routes = [
    trail("Guibor’s alliance", "Prologue · the road to Talair", "Aelis measures the bargain her father made against other kinds of power she has seen in her family.", [
      ["guibor", "A political match", "The count has to keep a powerful duke loyal. Giving him a daughter makes the interests of the two houses harder to separate.", "Prologue · after Aelis returns from Rian’s Island", [6, 1]],
      ["signe", "A model at home", "Aelis recalls a marriage in which the count relies on his wife’s judgment after the public entertainment ends."],
      ["ariane", "Another marriage ahead", "Looking at her young cousin, Aelis dreads seeing a girl like herself sent away to another Urté.", "Prologue · Ariane offers a cloak", [1]],
      ["beatritz", "The eldest child", "As a priestess the older daughter can expect to exercise influence quite apart from a husband."],
      ["aelis", "The second daughter", "The daughter who can carry a claim to Arbonne has become the means of holding Miraval to the count."],
      ["urte", "An heir wanted", "From the duke’s side of the bargain, Aelis sees the continuing need for a son.", "Prologue · Urté’s search for an heir", [6, 1]],
    ]),
    trail("The duke’s secret", "The ambush and the long search", "The visit announced to one ducal household becomes a feud between two.", [
      ["bernart", "The pretext", "A visit to the duchess gives Aelis a reason to travel towards the duke’s castle."],
      ["valery", "A real wound", "The arrow hits a kinsman of the very man who arranged the seizure with her."],
      ["bertran", "The younger son", "Behind the falcon mask is the poet whose love song has already reached Miraval."],
      ["aelis", "The plan in full", "In the cottage she tells the young man she means to have his child. His first concern is the significance of her rank."],
      ["first", "A disclosure", "Aelis’s last words to her husband identify the boy’s father, according to Webb."],
      ["urte", "Leverage", "Bertran has a reason to leave his rival alive as long as only Urté can answer his question about the boy."],
    ]),
    trail("A son for Garsenc", "From Gorhaut to the birth in Arbonne", "Follow Rosala’s answer to the danger Galbert poses to her child.", [
      ["galbert", "The threat", "In Webb’s account the High Elder drives his pregnant daughter-in-law to seek safety abroad."],
      ["ranald", "The husband", "His marriage establishes the household in which Rosala needs an heir. Webb says Ranald cannot father a child."],
      ["rosala", "A choice of protectors", "In Arbonne she can still act for Garsenc by committing powerful people to the defence of her son."],
      ["signe", "The countess", "Naming the ruler godmother puts the child under the protection of the woman who can speak for Arbonne."],
      ["bertran", "A second obligation", "The duke who has spent years looking for one child is publicly entrusted with the care of another."],
      ["second", "The pledge", "Cadar’s name enters Blaise’s own account of the obligations that go with a claim to the crown."],
    ]),
    trail("The contested crown", "From the treaty to the settlement", "The king’s adviser and his younger son both imagine a new government for Gorhaut. They disagree about its first duty.", [
      ["ademar", "A vulnerable king", "The treaty with Valensa supplies the material for a satire on the young king’s honour.", "Allard · Bertran’s song on the peace with Valensa", [4]],
      ["galbert", "The family plan", "The father who had a place in the clergy ready for Blaise now has a king to steer towards war."],
      ["blaise", "A counterclaim", "He challenges the king and his father by invoking an obligation to protect those under threat."],
      ["second", "The test case", "The safety of Rosala and Cadar is already at stake when Blaise explains what a claim to the throne is worth."],
      ["rinette", "The other inheritance", "Peace depends on recognition of a daughter of Aelis and Bertran. A union with Blaise would link the houses across the frontier."],
    ]),
    trail("Ariane’s oath", "Chapters 18–19 · two accounts of the same night", "Urté speaks as he lies dying. His death releases Ariane from her oath. Each knows the fate of one child.", [
      ["urte", "A room by the fire", "The duke says he carried the first child down to the women in the kitchen while he tried to decide what to do.", "Chapter 18 · Urté describes the storm", [17]],
      ["first", "The lost heir", "Had the child been his, the duke says, he would have inherited Miraval and Barbentain. When Urté took him to the hall, the baby was already weak.", "Chapter 18 · the boy in the great hall", [17]],
      ["aelis", "The second labour", "After her husband and the priestess leave the room, Aelis calls on her thirteen-year-old cousin for help. She has another child to deliver.", "Chapter 19 · Ariane recalls the bedchamber", [20]],
      ["ariane", "A limit to silence", "She promises to tell no one of the second birth while Urté lives. Fleeing down the back stair, she takes even the knowledge of the child’s sex away from Miraval.", "Chapter 19 · the oath and the flight", [20]],
      ["rinette", "A name from the sky", "Ariane passes the baby off as her own. She asks the priestesses to name the child for the blue crescent hanging over the lake.", "Chapter 19 · the priestesses’ boat", [20]],
      ["bertran", "Told second", "The duke has often seen the girl without noticing a resemblance. Ariane told Rinette first and promised to defend whatever choice she made.", "Chapter 19 · the news reaches the cottage and Rinette remembers the offer", [20, 21]],
      ["beatritz", "An aunt after all", "In the castle garden Rinette begins sorting out her new relations. The High Priestess whose path she might have followed was her mother’s elder sister.", "Chapter 19 · the garden at Talair", [21]],
      ["signe", "The first visitor", "Rinette wonders whether the king or her father will come. When she turns at a footstep it is the countess who stands before her, weeping.", "Chapter 19 · the garden torches", [21]],
    ]),
    trail("Cadar’s three houses", "Chapters 10–19 · from Savaric to Talair", "A name bestowed at birth, a second given at a death and an offer of a third inheritance trace the cost of choosing a side.", [
      ["duke-cadar", "The northern duke", "His death at Iersen Bridge is still a living memory among the men who rode with him. The child born in Barbentain bears his full name.", "Chapters 10 and 15 · the naming and the muster", [13, 14]],
      ["fulk", "The uncle’s decision", "The duke’s son asks the men of Savaric to back a claimant who opposed the treaty that cost them their lands. At the lake he takes them round the fighting towards the enemy rear.", "Chapters 15 and 18 · Fulk’s choice and the turn south", [14, 16]],
      ["galbert", "A crown for a son", "The High Elder later tells Blaise he had originally intended to put Ranald on the throne. At the parley he saves the reigning king at Ranald’s expense.", "Chapters 17–18 · the crossbow and Galbert’s defence", [15, 18]],
      ["ranald", "One request", "He asks his wife to guard Cadar. His praise of the boy’s name moves Rosala to kneel beside him in the grass.", "Chapter 17 · the poisoned dart", [15]],
      ["rosala", "A name restored", "She adds Ranald to the child’s given name and replaces her own family name with his. He lives long enough to thank her.", "Chapter 17 · Rosala’s farewell", [15]],
      ["blaise", "A private reckoning", "Riding towards the arch, the surviving brother thinks about his own probable paternity. Here the English transcription uses Savaric again. The Russian one retains Garsenc.", "Chapter 19 · the elms and the arch", [19, 22]],
      ["bertran", "Permission to ask", "In the cottage doorway the duke asks Blaise whether he would object to a proposal to the widow. Rosala has yet to be asked.", "Chapter 19 · Bertran’s question", [19]],
      ["second", "A conditional heir", "Bertran would bring up his godson as his own successor. The offer comes just before Ariane tells him that he has a living daughter.", "Chapter 19 · the flask passes back and forth", [19, 20]],
      ["rinette", "A castle of her own", "At Talair the daughter reckons herself heir to her father’s castle as well as to Arbonne. No further settlement of the boy’s possible claim is given.", "Chapter 19 · Rinette in the garden", [21]],
    ]),
    trail("The Court of Love", "From Signe’s court to a marriage for peace", "The countess can give her niece the rule of the Court of Love. The inheritance of Arbonne follows a different branch.", [
      ["signe", "The founder", "Her daughter remembers Signe holding a hall full of powerful men in delighted attention.", "Prologue · the laughter at Barbentain", [5, 1]],
      ["ariane", "The office passes", "The countess gives her office to her niece. Ariane can decide that Soresina’s conduct deserves a hearing."],
      ["blaise", "A lover", "At Tavernel the intimacy between Ariane and Blaise changes how he thinks of Aelis.", "Kay, pp. 200, 216 · Walsh, p. 60", [3]],
      ["rinette", "A different choice", "Aelis’s surviving daughter can make peace through a marriage with the man Ariane loves.", "Borowska-Szerszun, pp. 173, 175–76", [2]],
    ]),
  ];
  return view("-kin", "Two declarations", "Follow Bertran from his lost son to the child he stands godfather to. Below the boys, the pledge between Rinette and Blaise brings the two successions together.",
    "Urté is Urte in Webb. The boy’s death rests on Urté’s testimony. Walsh calls the match a pledge. Chapter 19 leaves both marriages under discussion." + viaText,
    { chart: "genealogy", cartouche: [700, 42], houses, nodes, edges, unions, vignettes }, routes, sources);
}

// Chapter 1 ¶33–34, 42–45. Vanne goes over the side of the plateau
// on the rope. Draw the rim and the foot of the drop together so the
// relief, facets of the rock face and landing all share the same section.
function escarpment(divide, rocks) {
  // x, height on the page of the rim, height on the page of the surf.
  const section = [
    [divide, 605, 733], [771, 613, 732], [794, 640, 750], [832, 643, 753],
    [845, 637, 741], [868, 609, 706], [895, 605, 702], [914, 593, 681],
    [944, 603, 698], [1001, 623, 717], [983, 621, 706], [1007, 598, 668],
    [1026, 588, 659], [1047, 553, 641], [1079, 548, 644], [1108, 560, 659],
    [1123, 553, 658], [1160, 543, 676], [rocks[0], 549, rocks[1]], [1197, 540, 663],
    [1210, 525, 635], [1238, 522, 627], [1253, 491, 600], [1286, 479, 593],
    [1298, 465, 572], [1317, 433, 525], [1344, 433, 528], [1367, 409, 496], [1400, 395, 484],
  ];
  const rim = section.map(([x, y]) => [x, y]);
  const foot = section.map(([x, , y]) => x === rocks[0] ? rocks : [x, y]);
  // The rim turns inland on both sides of the rope descent. Keep the
  // plateau open between these shoulders. Castle Baude is a memory.
  const brow = rim.slice(2, -1).map(([x, y]) => [x, y - 13]);
  const leftShoulder = [[799, 570], [822, 557], [840, 527], [838, 505], [852, 468], [881, 439]];
  const rightShoulder = [[1252, 409], [1283, 386], [1299, 361], [1328, 355], [1359, 331]];
  const rng = dice(712);
  const seams = section.map(([x, top, base], i) => {
    const drift = () => x === divide || x === 1400 ? 0 : rng(-5, 5);
    return [rim[i], [x + drift(), top + rng(21, 34)], [x + drift(), base - rng(14, 31)], foot[i]];
  });
  const face = group(
    seams.slice(1).map((right, i) => {
      const left = seams[i];
      const tint = rim[i + 1][1] < rim[i][1] ? "#667283" : "#999eaa";
      // Moonlit ledges on the projecting faces, darkened at water level.
      return group(
        shape([...left, ...right.slice().reverse()], "foundation", shade(tint, rng(.9, 1.1))),
        shape([left[0], left[1], right[0]], "interior", shade(tint, 1.24)),
        shape([left[3], left[2], right[3]], "masonry", shade(tint, .73), "diagonal"),
      );
    }),
    hachures(rim, { length: 17, gap: 6, weight: .7 }),
  );
  return { face, foot, hills: [brow, leftShoulder, rightShoulder] };
}

// Facing sketches of the same island at different scales. The plate
// retains the bare gap between the wood and the palm, and the drop
// between the knot and the rocks. Nothing joins the sketches by land.
function island() {
  const divide = 740;
  const anchors = {
    track: [130, 301], bend: [270, 295], wait: [300, 507], palm: [490, 521], bench: [581, 594],
    turn: [535, 764], wood: [247, 687], plateau: [960, 349], knot: [1145, 504], rocks: [1178, 680],
    forest: [948, 193], boat: [1048, 817],
  };
  const { track, bend, wait, palm, bench, turn, wood: back, plateau, knot, rocks, forest, boat: sail } = anchors;
  const at = ([x, y], dx, dy) => [x + dx, y + dy];
  const camp = group(
    // The palisade encloses the three domes only.
    [455, 535, 615].map((x, i) => {
      const y = i === 1 ? 138 : 167;
      return group(shape(box(x - 34, y, 68, 216 - y), "masonry", "#c2c6c6"),
        roof(x - 34, y, 68, 44, { style: "dome", tint: "#c0d2e4" }),
        shape(arc(x, y, 21, 44, 180, 360, 20), "interior", "#ecf3f8"),
        shape(box(x - 36, y, 72, 5), "interior", "#dfe9ef"),
        times(4, j => arch(x - 28 + j * 16, y + 10, 9, 194 - y - 10,
          { tint: j === i ? "#ffdc84" : "#445a73" })));
    }),
    times(29, i => {
      const x = 391 + 10 * i;
      return shape([[x, 232], [x, 204], [x + 5, 196], [x + 10, 204], [x + 10, 232]], "roof", "#9b714d");
    }),
    line([[394, 222], [677, 222]], 2),
  );
  // Dark leaves and flecks of blossom make the garden edge legible
  // without filling the open grass Blaise has to cross (¶13–19).
  const hedge = (x, y, h, seed) => group(
    tree(x, y, { kind: "bush", h, seed, tint: "#557567" }),
    times(3, i => shape(ring(x - 10 + 10 * i, y - h / 2 + 4 * Math.sin(seed + 2 * i), 3, 3, 7),
      "interior", ["#f2c3bb", "#d3888b", "#c7b1eb"][(seed + i) % 3])),
  );
  const garden = group(
    shape(ring(...at(bench, 22, 21), 82, 45, 42), "masonry", "#bead88"),
    shape(ring(...at(bench, 22, 21), 75, 39, 42), "water", "#a9d4d2", "wave"),
    tree(...palm, { kind: "palm", h: 107 }),
    tree(659, 519, { kind: "palm", h: 92 }),
    shape(box(...at(bench, -36, -15), 62, 10), "masonry", "#ddc8a7"),
    shape(box(...at(bench, -30, -5), 8, 12), "masonry"),
    shape(box(...at(bench, 12, -5), 8, 12), "masonry"),
    person(...bench, { pose: "sit", scale: 3.5, tint: "#874342" }),
    person(...at(palm, 18, 7), { scale: 3.5, dress: "robe", flip: true, tint: "#cccacc" }),
    [0, 1].map(i => person(...at(wait, -57 + i * 24, -27), { scale: 3.5, pose: "crouch", tint: "#ad805a" })),
    // Hedges stop short of the palm.
    times(6, i => hedge(460 + 43 * i, 724 + (i % 2) * 3, 28, i)),
    times(5, i => hedge(446, 583 + i * 33, 24, i + 8)),
    times(4, i => line(arc(...at(bench, -13, -42), 43 + 12 * i, 43 + 12 * i, 230, 310, 16), 1.6, "canal")),
  );
  const { face, foot, hills } = escarpment(divide, rocks);
  const rng = dice(470);
  const rope = smooth([at(knot, 9, -24), at(knot, 24, 39), at(rocks, -5, -87), rocks], 10);
  const shore = group(
    face,
    times(6, i => rock(...at(rocks, (i - 2) * 18, rng(4, 18) - Math.max(0, i - 3) * 17),
      { w: 31, h: rng(17, 31), seed: i, tint: "#8897a1" })),
    tree(...knot, { h: 168, seed: 6, tint: "#526e57" }),
    [-29, -24].map(dy => shape(ribbon(arc(...at(knot, 0, dy), 11, 4, -15, 195, 14), 4), "interior", "#e8c48a")),
    shape(ribbon(rope, 6, 4.5), "interior", "#e8c48a"),
    line(rope, 1.4, "cable"),
    // The empty ring recurs in the comparison of voices.
    line(arc(...at(knot, -161, -35), 68, 68, 0, 360, 42), 3.7, "canal"),
    person(...at(knot, -176, -3), { scale: 4.5, tint: "#4b637a" }),
    person(...at(knot, -144, -3), { scale: 4.5, tint: "#9c342a", dress: "robe", flip: true, mask: true, pose: "point", hold: "dagger" }),
    times(3, i => person(...at(forest, -60 + 26 * i, -7 - 4 * i),
      { scale: 3, dress: "robe", mask: true, pose: "walk", tint: i % 2 ? "#a2433e" : "#d5d6d2", flip: true })),
    times(2, i => person(...at(sail, -21 + i * 41, 0), { scale: 2.5, pose: "sit", tint: "#bfbd98", dress: "robe" })),
    boat(...sail, { w: 53, scale: 2.6, crew: 0, oars: false }),
    line([at(sail, 0, -16), at(sail, 0, -107)], 3),
    shape([at(sail, 3, -102), at(sail, 62, -32), at(sail, 3, -31)], "interior", "#f4e8ce"),
    times(6, i => line(arc(...sail, 94 + i * 31, 25 + i * 7, 3, 177, 27), 1.7, "canal")),
  );
  const trees = [
    wood([[25, 260], [322, 257], [371, 274], [310, 408], [338, 490], [199, 576], [219, 702],
      [182, 748], [51, 776], [26, 745]], [[183, 310, 140, 72], [242, 487, 100, 84]]),
    wood([[772, 61], [1320, 62], [1372, 187], [1276, 283], [1195, 225], [1048, 295],
      [928, 246], [817, 392], [777, 531]], [[941, 174, 136, 82]]),
  ];
  const forests = [
    [145, 444, 77], [235, 385, 54], [95, 558, 90], [164, 682, 79],
    [101, 750, 83], [816, 331, 57], [1082, 207, 87], [1169, 251, 105], [1278, 210, 83], [1320, 193, 73],
  ].map(([x, y, h], seed) => tree(x, y, { h, seed, tint: seed % 2 ? "#517864" : "#607d67" }));
  const pathToGarden = [track, bend, [345, 325], [309, 397], wait];
  const scene = group(camp, garden, shore, forests,
    shape(box(divide - 11, 12, 22, 936), "interior", "#95a9bc"),
    shape(ribbon(smooth(pathToGarden.slice(0, 3), 15), 10, 5), "interior", "#b8a995", "diagonal"),
    times(10, i => {
      const x = rng(345, 420), y = rng(543, 653);
      return line([[x - 5, y - 10], [x, y], [x + 3, y - 11]], .65, "guide", 1.5);
    }),
  );
  const stop = (at, x, y) => ({ at, offset: [x, y], major: true, kind: "illustrated" });
  const places = {
    settlements: {
      "Rough track": stop(track, 0, 28), "Two wait": stop(wait, -22, 33),
      "Hedge gap": stop(palm, -22, 19), "Evrard’s bench": stop(bench, 19, 94),
      "South end": stop(turn, 0, 29), "Toward the wood": stop(back, 9, -17),
      "Plateau": stop(plateau, 28, -18), "Rope tree": stop(knot, 43, -45),
      "Forest": stop(forest, 0, 30), "Rocks": stop(rocks, 57, 28),
    },
    titles: {
      "Rian’s sanctuary": [535, 57, 0, 22, "polity"], "Palisade": [534, 261, 0, 16, "plain"],
      "Guest quarters": [529, 331, 0, 18, "plain"], "Open grass": [384, 437, 0, 14, "plain"],
      "The garden": [464, 868, 0, 26, "region"], "Luth’s watch": [1071, 48, 0, 25, "region"],
      "No whistle": [944, 564, 0, 21, "warning"], "Two clerics": [907, 792, 0, 15, "plain"],
      "The earlier prayer": [1049, 912, 0, 22, "sea"],
    },
    regions: { "The garden": panel(0, 0, divide, 960), "Luth’s watch": panel(divide, 0, 1400, 960) },
  };
  const passages = [
    { from: "Rough track", to: "Two wait", via: pathToGarden.slice(1, -1) },
    { from: "Two wait", to: "Hedge gap", via: [at(wait, 97, -10)] },
    { from: "Hedge gap", to: "Evrard’s bench", via: [at(palm, 52, 28)] },
    { from: "Evrard’s bench", to: "South end", via: [at(bench, -80, 71)] },
    { from: "South end", to: "Toward the wood", via: [at(turn, -129, 9)] },
    { from: "Toward the wood", to: "Plateau", directed: true,
      break: "Chapter 1 · ¶31–34 · The telling leaves Blaise and turns to Luth on watch. There is no scene of the two meeting." },
    { from: "Plateau", to: "Rope tree", via: [at(plateau, 112, 14)] },
    { from: "Rope tree", to: "Forest", via: [at(knot, -185, -25), at(plateau, -48, -17)] },
    { from: "Forest", to: "Plateau", via: [at(forest, 34, 69)] },
    { from: "Rope tree", to: "Rocks", via: [at(knot, 24, 39)] },
  ];
  const visit = (id, place, label, range, note, item) => ({
    id, place, label, ...cite(range, note),
    ...(item && { links: [{ label: "Compare the voices", hash: "#" + companion + "-score?item=" + item }] }),
  });
  const route = (name, time, note, visits) => ({ name, time, note, visits, stops: visits.map(v => v.place), major: true, refs: [0] });
  const routes = [
    route("Blaise and Luth", "Chapter 1 · ¶1–49", "Follow the change of viewpoint. The two paths end at different edges of the wood.", [
      visit("garden/track", "Rough track", "A sound overhead", "1–4", "Hirnan leads the way east. Blaise hears wings and will not look up. The bird could be an owl or a corfe. The next sound is human.", "blaise"),
      visit("garden/wait", "Two wait", "Thiers and Giresse", "12–17", "At the south end of the wood Blaise remembers Portezza. He leaves two of the six men here. Four go on across the grass."),
      visit("garden/palm", "Hedge gap", "Guard or admirer?", "18–22", "A priestess stands beside a palm. Blaise cannot tell whether she is guarding the poet or listening for pleasure. He silences her."),
      visit("garden/bench", "Evrard’s bench", "A message cut short", "23–30", "Maffour gets through his flattery. Blaise strikes Evrard before the prepared speech can begin.", "title"),
      visit("garden/south", "South end", "A new burden", "31–32", "Hirnan shoulders the poet. Blaise now leads, heading away from the sanctuary lights."),
      visit("garden/wood", "Toward the wood", "Turning back", "31–32", "They circle toward cover. Blaise thinks ahead to the mainland. The extract leaves them on the island."),
      visit("watch/plateau", "Plateau", "All eight", "33–40", "Luth counts the island party, including both men on watch. Above Castle Baude he once led others to safety. Here he remembers a prayer carrying across the sea.", "prayer"),
      visit("watch/knot", "Rope tree", "A silent warning", "42–45", "Vanne is below. Luth checks the knot and turns to find the masked company behind him. He tries to whistle and makes no sound.", "silence"),
      visit("watch/trees", "Forest", "A gesture suffices", "46–49", "The priestess in the wolf mask speaks. Luth has no reply. At her gesture he stumbles among the trees with the priestesses."),
    ]),
    route("Vanne", "Chapter 1 · ¶33–45", "Vanne repeatedly leaves Luth to check the boat or listen among the trees. Follow his last return and descent in the passage.", [
      visit("vanne/forest", "Forest", "Listening for friends", "33–37", "Vanne has been listening for the returning men. The sounds of the same wood terrify Luth."),
      visit("vanne/return", "Plateau", "Back on watch", "36–37", "Luth starts at the sound of Vanne coming back. Their silence makes matters worse."),
      visit("vanne/rope", "Rope tree", "A signal agreed", "42–45", "Before he leaves again Vanne reminds Luth of the whistle either can use to call the other.", "corfe"),
      visit("vanne/rocks", "Rocks", "The rope goes slack", "42–45", "Luth can tell Vanne has reached the bottom. He cannot make the agreed signal.", "vanne"),
    ]),
  ];
  // Keep the two island close-ups on a common drawing grid. Coordinates
  // used as anchors must retain object identity across the transformation.
  const inset = new Map();
  function onIsland(p) {
    if (!inset.has(p)) inset.set(p, [round(391 + p[0] * .72), round(20 + p[1] * .72)]);
    return inset.get(p);
  }
  const islandAnchors = Object.fromEntries(Object.entries(anchors).map(([k, p]) => [k, onIsland(p)]));
  for (const s of Object.values(places.settlements)) {
    s.at = onIsland(s.at);
    s.offset = s.offset.map(n => Math.round(n * .72));
  }
  for (const [name, [x, y, angle, size, kind]] of Object.entries(places.titles))
    places.titles[name] = [...onIsland([x, y]), angle, Math.max(13, Math.round(size * .83)), kind];
  for (const p of passages) if (p.via) p.via = p.via.map(onIsland);
  const split = onIsland([divide, 0])[0];

  // The old high road and the river give the order of the inland places.
  // The lakeside ride is a separate enlargement. Its temple stands in
  // fresh water, far from the larger island where Aelis studied.
  const north = [203, 242], pass = [207, 286], lussan = [210, 351], court = [229, 462], tavernel = [242, 764];
  const crag = [98, 431], flock = [125, 494], descent = [78, 545], baude = [104, 611];
  const shrine = [148, 702], coast = [111, 780], refuge = [809, 284];
  const miraval = [446, 909], vines = [547, 866], bendOfRoad = [633, 836], elms = [613, 809];
  const archOfStone = [586, 775], hut = [584, 722], lakeBattle = [867, 775];
  const signal = [637, 883], isle = [759, 827], talair = [808, 743];
  const firstOars = [994, 891], pines = [1145, 855], skiff = [1242, 766], swimmers = [1183, 787];
  const patrol = [985, 801], sailPast = [1129, 806], about = [1344, 849], lamp = [1306, 774];
  const station = (at, x, y, kind, major = true) => ({ at, offset: [x, y], major, kind });
  Object.assign(places.settlements, {
    "Gorhaut": station(north, 22, 5, "illustrated"),
    "Mountain pass": station(pass, 2, 38, "pass"),
    "Lussan": station(lussan, 21, 4, "city"),
    "Barbentain": station(court, 21, 6, "fortress"),
    "Tavernel": station(tavernel, 18, -5, "port"),
    "Castle Baude": station(baude, 19, 9, "fortress"),
    "High crag": station(crag, -9, -15, "landmark", false),
    "Sheep thieves": station(flock, -12, -16, "landmark", false),
    "Lower slopes": station(descent, 0, 24, "landmark", false),
    "Sanctuary": station(shrine, -12, -7, "temple", false),
    "The coast": station(coast, 0, 23, "port", false),
    "Island retreat": station(refuge, 0, 7, "illustrated", false),
    "Miraval": station(miraval, 0, 25, "fortress"),
    "Vineyards": station(vines, -16, -8, "landmark", false),
    "Lake road": station(bendOfRoad, 6, 24, "landmark", false),
    "Elm avenue": station(elms, -16, 10, "landmark", false),
    "The arch": station(archOfStone, -24, -12, "ruin"),
    "The cottage": station(hut, -19, 0, "landmark"),
    "Signal hut": station(signal, -18, 15, "landmark", false),
    "Rian’s isle": station(isle, 19, 31, "illustrated"),
    "Talair": station(talair, 0, -17, "fortress"),
    "Battle": station(lakeBattle, 2, -15, "battlefield"),
    "Eight oars": station(firstOars, 0, 26, "illustrated"),
    "Towards the pines": station(pines, 0, 25, "illustrated", false),
    "Skiff": station(skiff, 0, -17, "illustrated"),
    "Swimmers": station(swimmers, 0, -17, "illustrated", false),
    "Patrol": station(patrol, 0, -18, "illustrated"),
    "Dark sail": station(sailPast, -14, -15, "illustrated", false),
    "Turning": station(about, -8, 25, "illustrated", false),
    "Lamp": station(lamp, 0, -17, "illustrated"),
    "Sailboat": station(islandAnchors.boat, 59, -22, "illustrated"),
  });
  // The extract puts the retreat on the island but never locates a room.
  delete places.titles["Guest quarters"];
  Object.assign(places.titles, {
    "Guest quarters": [795, 247, 0, 14, "plain"],
    "North beaches": [517, 102, 0, 16, "sea"],
    "The high road": [308, 378, 0, 17, "plain"],
    "Arbonne River": [289, 614, -77, 16, "river"],
    "Southwest hills": [108, 383, 0, 14, "plain"],
    "Arbonne": [203, 876, 0, 27, "region"],
    "Lake Dierne": [788, 909, 0, 21, "sea"],
    "The patrol turns": [1166, 710, 0, 21, "region"],
  });
  places.regions = {
    "The garden": panel(391, 0, split, 686), "Luth’s watch": panel(split, 0, 1400, 686),
    "The high road": panel(0, 0, 391, 960), "Lake Dierne": panel(391, 686, split, 960),
    "The patrol": panel(split, 686, 1400, 960),
  };
  const sources = [chapter, preview, archway, cottage, satire, thanks, swim, ladies, allard,
    passage("Prologue · the road of the Ancients beside the Arbonne River"),
    passage("Chapter 1 · the western pines, the northern beaches and the rocky landing"),
    boarding, landing, bargain, bow, birthnight, talairGarden, offer, lament, victory];
  const walk = (from, to, ...via) => passages.push({ from, to, via });
  const gap = (from, to, reason) => passages.push({ from, to, directed: true, break: reason });
  walk("Tavernel", "Barbentain", [226, 649], [215, 504]);
  walk("Barbentain", "Lussan", [213, 424]);
  walk("Lussan", "Mountain pass", [205, 295]);
  walk("Mountain pass", "Gorhaut", [205, 265]);
  walk("Miraval", "Vineyards", [476, 898], [517, 873]);
  walk("Vineyards", "Lake road", [594, 857]);
  walk("Lake road", "Elm avenue", [626, 823]);
  walk("Elm avenue", "The arch", [602, 792]);
  walk("The arch", "The cottage", [581, 766], [577, 738]);
  walk("Vineyards", "Signal hut", [584, 871], [608, 879]);
  walk("Signal hut", "Rian’s isle", [663, 875], [715, 845]);
  gap("Rian’s isle", "Talair", "Chapter 19 · the story passes from the infant on the lake to the woman at Talair twenty-three years later.");
  walk("Battle", "Elm avenue", [834, 742], [779, 728], [701, 747], [642, 785]);
  walk("Lake road", "Talair", [650, 819], [698, 778], [749, 752]);
  walk("High crag", "Sheep thieves", [101, 457], [118, 468]);
  walk("Sheep thieves", "Lower slopes", [106, 512], [80, 527]);
  walk("Castle Baude", "Sanctuary", [117, 656], [140, 676]);
  walk("Sanctuary", "The coast", [135, 730], [107, 760]);
  gap("The coast", "Island retreat", "Chapter 1 · Evrard sails to the island. His ports and his course are unnamed.");
  gap("Island retreat", "Evrard’s bench", "Chapter 1 · the preview gives the retreat and the later extract finds him composing beside the pool. His route through the grounds is unknown.");
  walk("Eight oars", "Towards the pines", [1068, 881]);
  walk("Towards the pines", "Skiff", [1190, 837], [1223, 803]);
  walk("Skiff", "Swimmers", [1220, 779], [1201, 783]);
  walk("Patrol", "Dark sail", [1057, 794]);
  walk("Dark sail", "Turning", [1229, 842], [1312, 860]);
  walk("Turning", "Lamp", [1340, 820], [1328, 800]);
  gap("Lamp", "Sailboat", "Chapter 1 · the view moves from the interception at sea to the captured boat in the cove. The two drawings have different scales.");
  gap("Swimmers", "Rough track", "Chapter 1 · Hirnan takes the captured boat west and climbs the rope. The inland track begins in another view. The landing route follows the climb in detail.");
  gap("Lower slopes", "Eight oars", "Chapter 1 · ¶35 · last summer’s pursuit is a memory from before this spring’s expedition.");
  gap("Skiff", "Plateau", "Chapter 1 · ¶37 looks back to the seizure before the landing. The patrol and the plateau use different scales.");
  gap("Forest", "Battle", "Chapters 1 and 19 · months of practice at the east end of the island precede the crossing. Luth buys a horse on the mainland. His road inland is unnamed.");

  walk("Sailboat", "Rocks", [1185, 557], [1211, 539]);
  gap("Plateau", "Rough track", "Chapter 1 · Hirnan takes the lead in single file. The forest continues beyond the edge of each enlargement.");
  const sceneVisit = (id, place, label, locator, refs, note) => ({ id, place, label, ...evidence(locator, refs, note) });
  const prologue = (id, place, label, loc, note, refs = [1, 2]) =>
    sceneVisit("aelis/" + id, place, label, "Prologue · " + loc, refs, note);
  const sea = (id, place, label, loc, refs, note) =>
    sceneVisit(id, place, label, "Chapter 1 · " + loc, [1, ...refs], note);
  const addRoute = (name, time, note, visits) => routes.push({ ...route(name, time, note, visits),
    refs: [...new Set(visits.flatMap(v => v.refs))] });
  addRoute("Aelis and her escort", "Prologue · the morning ride", "Leave the announced road to Talair at Ariane’s request. Beyond the arch only two masked riders accompany Aelis.", [
    prologue("miraval", "Miraval", "Two departures", "the hunt and the visit", "Urté goes hunting to the west. His wife takes six armed corans and her cousin Ariane north and east along the lake.", [1]),
    prologue("vines", "Vineyards", "Looking back", "the two castles", "From the curving road Aelis can look back across Urté’s vines to Miraval. Talair stands across the water on the northern shore.", [1]),
    prologue("lake", "Lake road", "A smaller island", "the view of three fires", "She sees smoke from a temple on the lake. She studied on another island of Rian, much farther south, out at sea.", [1]),
    prologue("avenue", "Elm avenue", "A detour", "Ariane’s gasp", "Ariane has never seen the ancient monument. Riquier allows a closer look, and the party turns into the trees."),
    prologue("arch", "The arch", "Under the stone", "the seizure", "The escort is pulled from the saddle before it reaches the arch. Aelis shoots a masked man, then rides beneath the stone with him and his leader."),
    prologue("cottage", "The cottage", "Behind the mask", "the charcoal-burner’s hut", "They ride almost due north, leaving the shore to curve away east. At the forest edge the leader follows her inside and unmasks as Bertran.", [1, 3]),
  ]);
  addRoute("The road of the Ancients", "Prologue · Aelis sees the arch", "The narrator traces a second surviving work of the builders of the arch. Follow the high road inland in the order the places are named.", [
    ["sea", "Tavernel", "The southern end", "The high road starts beside the sea, the southern end of the narrator’s survey of the surviving road."],
    ["count", "Barbentain", "The count’s island", "The road runs north beside the Arbonne. The count’s seat is on an island in the river near the passes."],
    ["fair", "Lussan", "Up the river", "Lussan is the next name in the account. The same prologue compares Aelis’s marriage to the award of a tournament prize at its fair."],
    ["pass", "Mountain pass", "Through the heights", "The road continues through the mountains. The marker stones, some fallen into the grass, preserve writing no one can read."],
    ["north", "Gorhaut", "Across the divide", "The old road carries on beyond the mountains into the northern country. No northern terminus is specified."],
  ].map(([id, place, label, text]) => sceneVisit("road/" + id, place, label, "Prologue · the old road beside the Arbonne", [9, 1], text)));
  addRoute("Evrard of Lussan", "Chapter 1 · the retreat and the seizure", "The poet withdraws from Baude under the goddess’s protection. His next journey begins on Hirnan’s shoulder.", [
    sea("evrard/baude", "Castle Baude", "A cry in the castle", "Soresina’s chamber", [4], "In the high country a kiss wakes the sleeping Soresina. Her furious response sends the poet out before sunrise."),
    sea("evrard/shrine", "Sanctuary", "Consecration", "Evrard’s departure", [4], "Evrard seeks the nearest sanctuary of Rian for a blessing and consecration. The narrator gives no name or direction."),
    sea("evrard/coast", "The coast", "A boat for the island", "the journey to the sea", [4], "He continues to the coast. The point of embarkation is unknown. The coast mark keeps that question separate from the reference to Tavernel on the high road."),
    sea("evrard/island", "Island retreat", "An audience abroad", "satire and the students", [4], "The mark stands for a retreat somewhere on the island. His satire travels back to the mainland, where students in Tavernel add verses."),
    visit("evrard/bench", "Evrard’s bench", "His own singer", "2–11, 19", "With no joglar to try out a melody for him, Evrard sings beside the pool.", "evrard"),
    visit("evrard/south", "South end", "A forced departure", "28–32", "Blaise’s blow ends the argument and Hirnan lifts the poet bodily."),
    visit("evrard/wood", "Toward the wood", "Beyond the lights", "32", "The men turn away from the temple buildings. The garden passage ends before they reach their boat."),
  ]);
  addRoute("Maritte and Roche", "Chapter 1 · the interception", "The patrol turns back after hearing a sound. Follow the lamp into the water, then change scale to find the anchored sailboat below the watch.", [
    sea("patrol/watch", "Patrol", "Outside the skiff", "the first sound of the sailboat", [5], "A single sail circles the island. Blaise expects the watchers to look out to sea while the skiff lies inside their course."),
    sea("patrol/pass", "Dark sail", "Almost past", "Luth’s thanks", [5], "The sailboat is already going by when Luth speaks and then cries out. The text leaves open which sound gives them away."),
    sea("patrol/turn", "Turning", "A challenge", "the order to identify themselves", [5, 6], "A man calls out. The sailboat swings back and Blaise improvises his answer about fishing."),
    sceneVisit("patrol/lamp", "Lamp", "Too many fishermen", "Chapter 1 · Roche counts and Maritte interrupts", [6, 1, 11],
      "Roche thinks he sees fishing gear. Maritte recognizes ropes in place of nets. The lamp goes out in the sea as the swimmers pull the priest overboard."),
    visit("patrol/boat", "Sailboat", "Two prisoners", "34, 37", "Luth remembers the men seizing two of Rian’s servants before they landed. Vanne now goes down to check on the two clerics."),
  ]);
  addRoute("Hirnan", "Chapter 1 · navigator and bearer", "At sea Blaise depends on Hirnan’s judgment. On land the man who first finds the path must leave someone else to lead.", [
    sea("hirnan/oars", "Eight oars", "At the bow", "Hirnan’s directions", [10], "Hirnan steers the rowers towards the pines. He has visited this island before."),
    sea("hirnan/pines", "Towards the pines", "The harder landing", "the western side", [10], "The northern beaches would be too exposed. The men of Baude can manage rock, though a sheer cliff would defeat them on the way back."),
    sea("hirnan/skiff", "Skiff", "Too late for silence", "the passing sail", [5], "Hirnan grabs his neighbour’s arm after the prayer. Luth’s second sound is louder."),
    sea("hirnan/swim", "Swimmers", "Over opposite sides", "Blaise’s whispered plan", [6], "Hirnan follows Blaise into the cold water. They swim towards the patrol and draw together to speak quietly."),
    visit("hirnan/track", "Rough track", "A way through", "1–4", "Among the roots and low branches Hirnan finds a track running east and west."),
    visit("hirnan/wait", "Two wait", "Six become four", "12–17", "A glance passes between Hirnan and Blaise. Thiers and Giresse stay at the wood when the other four advance."),
    visit("hirnan/gap", "Hedge gap", "With Thulier", "18–21", "Hirnan and Thulier bind the unconscious priestess in the shadows beside the palm."),
    visit("hirnan/bench", "Evrard’s bench", "A sour offer", "29–31", "Hirnan declines Maffour’s offer to recite his speech after all. He lifts Evrard."),
    visit("hirnan/turn", "South end", "A new leader", "32", "Blaise takes the lead on the way out of the garden. Hirnan has his hands full."),
  ]);
  addRoute("Luth the archer", "Last summer to the battle at Lake Dierne", "Read the archer’s story in time order. His memory of a bowshot in the dark matters again when the armies meet.", [
    visit("luth/crag", "High crag", "A storm above Baude", "35", "Luth remembers the crags where he feels at home. Last summer he pursued sheep thieves with Hirnan and Giresse."),
    visit("luth/flock", "Sheep thieves", "A shot in darkness", "35", "He remembers killing one of the thieves with his bow. The exact spot on the slopes is unknown."),
    visit("luth/down", "Lower slopes", "The guide", "35", "Luth led his companions and the flock back down safely. That memory comes to him alone on the plateau."),
    sea("luth/row", "Eight oars", "The man at the front", "the skiff draws near", [10], "Here Blaise would rather have left him behind. The northerner doubts the judgment of a man who fears sea monsters."),
    sea("luth/prayer", "Skiff", "The prayer itself", "Hirnan’s grip", [5], "As the sail passes Luth thanks Rian and then cries out when Hirnan grips his arm."),
    visit("luth/plateau", "Plateau", "The prayer remembered", "37–40", "Luth is certain they have no right to be here. He remembers how sound carried over the water.", "prayer"),
    visit("luth/tree", "Rope tree", "No warning", "42–45", "He checks the knot but cannot give the whistle to call Vanne back.", "silence"),
    visit("luth/forest", "Forest", "Taken inland", "46–49", "A masked priestess speaks. Luth can only follow the company into the trees."),
    sceneVisit("luth/battle", "Battle", "Above the valley", "Chapters 18–19 · Luth’s tree · Allard on the arrow · Borowska-Szerszun, p. 175", [14, 19, 8, 7],
      "Luth climbs the tree before the armies arrive. He fires after Urté comes down from the west and Ademar throws off his helmet. The mark locates the battle. The exact tree is unknown."),
  ]);

  const atSea = (id, place, label, loc, ref, note) =>
    sceneVisit(id, place, label, "Chapter 1 · " + loc, [ref], note);
  addRoute("The landing", "Chapter 1 · from the patrol to the path", "Hirnan steers the captured patrol boat with Maffour following in the skiff. They need a place where the men can get back down the rocks with a prisoner.", [
    atSea("landing/lamp", "Lamp", "A warning interrupted", "Roche leans forward", 11,
      "The priest leans forward to look more closely at the skiff. A swimmer pulls him overboard. He manages a breath before a blow knocks him out."),
    atSea("landing/sail", "Sailboat", "Two craft under orders", "the ropes on the patrol boat", 11,
      "The swimmers bind Roche and Maritte. Blaise puts Maffour in command of the skiff and tells him to follow the captured vessel."),
    atSea("landing/rocks", "Rocks", "Room to climb", "the narrow opening in the rocks", 12,
      "Hirnan takes both boats into a small cove. He lowers the sail and sets the anchor. The rock face here is low enough for Maffour to climb unaided."),
    atSea("landing/knot", "Rope tree", "The first man up", "Maffour at the pine", 12,
      "Maffour takes a loop of rope over one shoulder. From the top he ties the rope to a pine and drops the free end to the others."),
    atSea("landing/plateau", "Plateau", "Two guards", "the return of the boots and swords", 12,
      "Hirnan and Blaise come up last. Luth looks relieved when Blaise tells him to stay here with Vanne. His partner tries to hide his disappointment."),
    visit("landing/track", "Rough track", "A line of six", "1–4", "The men enter the wood under Hirnan’s guidance. He finds an eastward way through the undergrowth."),
  ]);
  addRoute("Blaise looks for Luth", "Chapter 1 · the return from the garden", "The party comes back with the poet. A look over the edge of the plateau sends Blaise back into the wood.", [
    atSea("search/rim", "Plateau", "The missing sail", "a look over the edge", 13,
      "The rope is still there but the patrol boat has gone. Vanne is lying in the skiff. Maffour goes down and calls back that he is breathing."),
    atSea("search/trees", "Forest", "One man for another", "the torch and the owl", 13,
      "Blaise sends the others down with Evrard and searches alone. The High Priestess tells him Luth will remain to serve the goddess."),
    atSea("search/rope", "Rope tree", "Taking the rope", "the retreat from the priestess", 13,
      "Back in the moonlight, Blaise crosses the plateau and unties Maffour’s rope. He winds it around himself."),
    atSea("search/rocks", "Rocks", "The last descent", "the skiff stands off", 13,
      "Blaise climbs down the face of the rock. Before he has to swim the crew row in for him. He tells them the terms of the exchange and takes his oar beside Maffour."),
  ]);
  const winter = (id, place, label, loc, ref, note) =>
    sceneVisit(id, place, label, "Chapter 19 · " + loc, [ref], note);
  addRoute("Rinette’s two homes", "Chapter 19 · Ariane’s account and the garden", "Follow Aelis’s daughter from Miraval to the sanctuary in the lake. Years pass before her future changes again, within sight of the isle.", [
    winter("child/castle", "Miraval", "The postern", "the back stair", 15,
      "Keeping the newborn under her cloak, Ariane passes down the stair and through the small gate without meeting anyone."),
    winter("child/vines", "Vineyards", "A ride east", "Ariane’s recurring dream", 15,
      "Ariane remembers the vines taking shape around her in flashes of lightning. The memory returns for years whenever thunder breaks."),
    winter("child/fire", "Signal hut", "Dry kindling", "the mound above the strand", 15,
      "She waits with the child until the storm passes. A flare on the mound brings a small boat from the isle. The exact position of the hut along this shore is uncertain."),
    winter("child/isle", "Rian’s isle", "A white sail", "the crossing under the blue moon", 15,
      "Two priestesses receive the child as a peasant girl’s unwanted baby. Ariane watches from the shore as the priestesses carry her back to their sanctuary."),
    winter("child/talair", "Talair", "Outside the warm rooms", "Rinette’s first evening at the castle", 16,
      "After the battle Ariane tells Rinette who she is. Rinette leaves her owl on the isle. Still in her robes, she asks to walk alone in her father’s walled garden."),
  ]);
  addRoute("Following Bertran", "Chapter 19 · the road from the battlefield", "Blaise follows a single horse towards the forest. The ride takes him back into the landscape of the prologue.", [
    winter("tracks/field", "Battle", "The fires behind him", "leaving the field", 17,
      "As the men light fires among the wounded, Blaise rides west towards the setting sun. The course past Talair is schematic."),
    winter("tracks/elms", "Elm avenue", "One horse", "the tracks among the elms", 17,
      "He stops to look back. A fresh trail shows him that he has been taking the same road as Bertran."),
    winter("tracks/arch", "The arch", "A moment in shadow", "the chill under the stone", 17,
      "Under the arch he thinks of his dead brother and father. His thoughts turn from the son he probably has to the history of Aelis and the two dukes."),
    winter("tracks/hut", "The cottage", "A shared flask", "the horse outside the hut", 17,
      "Past bare vines the forest comes into view. A familiar horse is tethered by the cottage. Bertran is sitting in the doorway of the place where his children were conceived."),
  ]);
  addRoute("Lisseut at dusk", "Chapter 19 · after the meeting in the cottage", "Follow the waiting singer back towards the lights of Talair. The lake road stands for the stretch of shore where she begins to compose.", [
    winter("music/arch", "The arch", "Out of sight", "the figures cut in the stone", 18,
      "In the dark Lisseut can no longer see the prisoners carved on the arch. For a while even this place seems peaceful."),
    winter("music/elms", "Elm avenue", "Shelter from the wind", "the empty path", 18,
      "She has let Blaise ride away. Only the sound of another horse passing to the south persuades her to leave the trees."),
    winter("music/lake", "Lake road", "A new melody", "the starlit shore", 18,
      "As she rides beside the water she begins thinking of a tune. She knows the work of the leading troubadours. This song belongs to none of them."),
    winter("music/lights", "Talair", "The lights ahead", "the return towards the castle", 18,
      "Shelter and friends lie ahead of her. The scene ends with the words and music taking shape as she rides. It leaves her arrival offstage."),
  ]);

  const beach = [[391, 71], [425, 60], [462, 62], [501, 50], [568, 39], [611, 47], [652, 33], [708, 29], [777, 19], [815, 26], [886, 18], [split, 24]];
  const mainland = [[0, 0], [391, 0], [391, 812], [349, 809], [322, 784], [285, 792], [257, 766], [233, 774],
    [209, 804], [178, 811], [151, 802], coast, [79, 789], [48, 774], [27, 749], [0, 745]];
  const lake = [[653, 826], [681, 804], [730, 767], [788, 751], [824, 756], [873, 801], [888, 837],
    [865, 873], [874, 904], [846, 944], [747, 950], [707, 923], [654, 904], [637, 868]];
  const road = [tavernel, [226, 649], [215, 504], court, [213, 424], lussan, [205, 295], pass, [205, 265], north];
  const marker = (point, dx = 0) => shape(ring(point[0] + dx, point[1], 3, 3, 8), "interior", "#ffdd83");
  const framing = group(
    shape(box(385, 12, 9, 936), "interior", "#95a9bc"),
    shape(box(391, 680, 996, 6), "interior", "#95a9bc"),
    shape(box(split - 7, 684, 14, 264), "interior", "#95a9bc"),
    shape(ring(759, 827, 16, 12, 10), "interior", "#61795f"),
    [-8, 0, 8].map(dx => marker([759, 826], dx)),
    // The courses cross at different moments. The sail has gone by
    // before Luth speaks. The short ripples mark the swimmers.
    line(smooth([patrol, [1057, 794], sailPast, [1229, 842], [1312, 860], about, [1340, 820], [1328, 800], lamp], 10), 1.8, "canal"),
    line(smooth([firstOars, [1068, 881], pines, [1190, 837]], 10), 2.2, "cable"),
    line(smooth([[1204, 823], [1223, 803], skiff], 10), 2.2, "cable"),
    shape(ring(lamp[0], lamp[1], 8, 8, 10), "interior", "#c57c3d"),
    line([[1312, 787], [1328, 798]], 2, "cable"),
    boat(...firstOars, { w: 38, scale: 1.9, crew: 0, oars: true }),
    [-1, 1].map(k => group(
      shape(ring(1184 + 8 * k, 787, 4, 4, 7), "interior", "#dba87e"),
      line(arc(1184 + 8 * k, 788, 7, 3, 0, 180, 7), 1.4, "canal"))),
    shape([[1220, 763], [1262, 763], [1253, 771], [1232, 771]], "roof", "#bb8350"),
    shape([[1119, 807], [1119, 774], [1144, 807]], "roof", "#637288"),
    [patrol, about, lamp, pines].map(p => marker(p)),
  );
  return {
    ...view("", "Rian’s Island", "Read the high road north from Tavernel. The island enlargements show the garden and the drop to the rocks. Below them, follow Aelis along Lake Dierne and see how the patrol turned back towards the skiff.",
      excerpt + " The insets have independent scales. The coast, relief, routes and unnamed stops are schematic. Breaks mark a change of scale, a gap in time or an unknown course." + viaText,
      { chart: "land", climate: "none", night: true, cartouche: [196, 89], compass: [497, 596], panels: { x: [391, split] } }, routes, sources),
    anchors: { ...islandAnchors, north, pass, lussan, court, tavernel, crag, flock, descent, baude, shrine, coast, refuge,
      miraval, vines, bendOfRoad, elms, archOfStone, hut, lakeBattle, signal, isle, talair, firstOars, pines, skiff, swimmers, patrol, sailPast, about, lamp },
    places, scene: group(place(scene, 391, 20, { scale: .72 }), framing), passages,
    land: {
      coast: [[...beach, [split, 960], [391, 960]], [[split, 0], [1400, 0], ...foot.slice().reverse().map(onIsland)], mainland],
      lakes: [lake],
      hills: [...hills.map(row => row.map(onIsland)), [[35, 457], [47, 422], [80, 413], [98, 431], [121, 454], [133, 471]],
        [[20, 626], [51, 594], [75, 599], [112, 633], [129, 658]]],
      ridges: [[[14, 304], [55, 284], [105, 308], [149, 295], [187, 313]],
        [[230, 304], [279, 277], [313, 289], [362, 266]], [[35, 679], [46, 655], [73, 651], [96, 663]]],
      rivers: [[[258, 276], [273, 339], [249, 395], [243, 449], [257, 480], [277, 503], [265, 566],
        [282, 594], [256, 656], [268, 713], [256, 766]],
        [[249, 395], [213, 429], [211, 475], [232, 496], [277, 503]]],
      forests: [...trees.map(row => row.map(onIsland)), [[415, 699], [574, 697], [601, 709], [554, 747], [460, 776], [405, 760]]],
      roads: [
        { kind: "track", minZoom: 1, points: pathToGarden.slice(0, 3).map(onIsland) },
        { kind: "highway", name: "The road of the Ancients", minZoom: 1, points: road },
        { kind: "road", minZoom: 1, points: [miraval, [476, 898], [517, 873], vines, [594, 857], bendOfRoad] },
        { kind: "avenue", minZoom: 1, points: [bendOfRoad, elms, archOfStone] },
        { kind: "track", minZoom: 1, points: [archOfStone, [581, 766], [577, 738], hut] },
      ],
    },
  };
}

// The kit checks numeric points. Save shared vertices by name after it
// has validated the stop list, so edits to the map move the paths too.
function write(dir, sheet) {
  const { spec } = writeSheet(dir, sheet);
  if (sheet.anchors) {
    const names = new Map(Object.entries(sheet.anchors).map(([name, point]) => [point, name]));
    const manifest = JSON.parse(fs.readFileSync(spec, "utf8"));
    writeJSON(spec, { ...manifest, anchors: sheet.anchors });
    for (const key of ["places", "land", "passages"]) {
      const data = JSON.stringify(sheet[key], (_, value) => names.get(value) ?? value);
      writeJSON(path.join(dir, manifest[key]), JSON.parse(data));
    }
  }
  console.log(sheet.id, weigh(spec).bytes, "bytes");
}

for (const make of [island, timeline, kin, score]) {
  const sheet = make();
  if (!process.argv[2] || path.basename(process.argv[2]) === sheet.id)
    write(process.argv[2] || path.join("data", sheet.id), sheet);
}
