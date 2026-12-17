// A family tree: the households of George Eliot's "Middlemarch".
// node examples/kit/middlemarch.js && node tools/build.js --spec .scratch/kit/middlemarch/map.json --out .scratch/middlemarch.html
//
// Two marriages cross a generation. Dorothea marries Casaubon, then his young
// cousin Will, "old enough to be her father" and "young enough to have been
// his son". Bulstrode marries Will's grandmother, then Mr Vincy's sister.
const { tree, bands, regions } = require("../../tools/kit/tree");
const { finish } = require("../../tools/kit/write");

const PG = "https://www.gutenberg.org/cache/epub/145/pg145.txt";
const ROWS = [178, 388, 598, 808];
const t = tree({ rows: ROWS, gap: 14, couple: 32 });
const { person, marry, link } = t;
const at = (chapter, note) => ({ locator: chapter, note, refs: [0] });
const ROW = bands(ROWS, ["Dead before the story begins", "The older generation", "Young in 1829", "Born by the Finale"], { half: 64 });

// 1. People, oldest first. In each row they stand in the order written.
person("julia", 0, "Aunt Julia", "Casaubon’s aunt", { house: "ladislaw", ...at("Chapter IX", "Mr Casaubon’s mother’s sister. Dorothea finds her miniature at Lowick. She was disinherited, which is why Casaubon is rich, and why he pays for Will’s education.") });
person("pole", 0, "Will’s grandfather", "A Polish refugee", { house: "ladislaw", ...at("Chapter XXXVII", "A musical Polish patriot who could speak many languages and taught for his bread. Julia’s family disowned her for marrying him.") });
person("dunkirk", 0, "Mr Dunkirk", "Pawnbroker of Highbury", { house: "dunkirk", ...at("Chapter LXI", "His pawnbroker’s business was magnificent, and took in goods without asking where they came from. He dies soon after his only son.") });
person("mrs-dunkirk", 0, "Mrs Dunkirk", "Will’s grandmother", { house: "dunkirk", major: true, ...at("Chapter LXI", "A simple pious widow who adores Bulstrode. She will not marry him until her runaway daughter has been looked for. He lets her believe the daughter cannot be found.") });

person("brooke", 1, "Mr Brooke", "Uncle and guardian", { house: "brooke", ...at("Chapter I", "A bachelor of nearly sixty who brought up Dorothea and Celia after they lost their parents. He lives to a good old age and his estate goes to Dorothea’s son.") });
person("casaubon", 1, "Edward Casaubon", "Rector of Lowick", { house: "ladislaw", major: true, ...at("Chapter IX", "A scholar old enough to be Dorothea’s father. A codicil to his will takes his property from her if she marries Will.") });
person("father", 1, "Will’s father", "Julia’s son", { house: "ladislaw", ...at("Chapter XXXVII", "He inherited the music. Once he had made himself known to Casaubon the family went hungry no more, and he died soon after.") });
person("sarah", 1, "Sarah Dunkirk", "Went on the stage", { house: "dunkirk", ...at("Chapters XXXVII and LXI", "She ran away from her family and went on the stage. She was found, but Bulstrode kept it from her mother, so the money came to him.") });
person("bulstrode", 1, "Nicholas Bulstrode", "The banker", { house: "bulstrode", major: true, ...at("Chapter LXI", "Once the confidential accountant of Dunkirk’s business. He married the widow, and five years later her hundred thousand pounds made him a banker.") });
person("harriet", 1, "Harriet Bulstrode", "Mr Vincy’s sister", { house: "vincy", ...at("Chapter LXXIV", "When Bulstrode’s past comes out she stays with him: “Look up, Nicholas.”") });
person("walter", 1, "Walter Vincy", "The mayor", { house: "vincy", ...at("Chapter XI", "His family has kept a good house in Middlemarch for three generations. He married an innkeeper’s daughter.") });
person("lucy", 1, "Lucy Vincy", "Innkeeper’s daughter", { house: "vincy", ...at("Chapter XI", "Her sister was the second wife of old Featherstone, so her children hope to inherit from him.") });
person("featherstone", 1, "Peter Featherstone", "Of Stone Court", { house: "featherstone", ...at("Chapter XXIII", "Rich, old and spiteful. His first wife was Caleb Garth’s sister, his second Mrs Vincy’s. He leaves everything to a stranger.") });
person("caleb", 1, "Caleb Garth", "Land agent", { house: "garth", ...at("Chapter XXIII", "Honest, poor and devoted to “business”, by which he means work. He takes Fred on as his clerk.") });
person("susan", 1, "Susan Garth", "Once a teacher", { house: "garth", ...at("Chapter XXIV", "She still teaches her younger children and saved for Alfred’s premium, which Fred’s debt takes.") });
person("raffles", 1, "John Raffles", "Rigg’s stepfather", { house: "featherstone", ...at("Chapter LXI", "He married Rigg’s mother and was paid to keep quiet about Sarah Dunkirk. He comes back for more and dies at Stone Court.") });

person("james", 2, "Sir James Chettam", "Of Freshitt Hall", { house: "chettam", ...at("Chapter II", "He courts Dorothea first, then marries her sister. He always thinks her second marriage a mistake.") });
person("celia", 2, "Celia Brooke", "Dorothea’s sister", { house: "brooke", ...at("Chapter I", "The younger and calmer sister. It is her tears over Dorothea’s baby that bring the family together again.") });
person("dorothea", 2, "Dorothea Brooke", "Married twice", { house: "brooke", major: true, ...at("Finale", "She marries Casaubon, and little more than a year after his death she gives up his estate to marry his cousin.") });
person("will", 2, "Will Ladislaw", "Casaubon’s cousin", { house: "ladislaw", major: true, ...at("Chapter IX", "Casaubon calls him “a second cousin: the grandson, in fact, of … my aunt Julia.” His other grandmother married Bulstrode.") });
person("lydgate", 2, "Tertius Lydgate", "The new doctor", { house: "lydgate", ...at("Finale", "He wanted to reform medicine and ends with a fashionable practice. He dies at fifty, of diphtheria.") });
person("rosamond", 2, "Rosamond Vincy", "The mayor’s daughter", { house: "vincy", ...at("Finale", "After Lydgate’s death she marries an elderly, wealthy physician.") });
person("fred", 2, "Fred Vincy", "Hoped to inherit", { house: "vincy", ...at("Finale", "He expected Stone Court and gets nothing. He goes to work for Caleb Garth, and in the end he and Mary farm at Stone Court.") });
person("mary", 2, "Mary Garth", "Featherstone’s nurse", { house: "garth", major: true, ...at("Chapters XXIII and XXXIII", "His first wife’s niece. She refuses to burn a will for him on the night he dies. As children she and Fred were married with an umbrella ring.") });
person("rigg", 2, "Joshua Rigg", "Featherstone’s son", { house: "featherstone", ...at("Chapter XLI", "A frog-faced stranger at the funeral who is left the land and takes the name Featherstone. He sells Stone Court to Bulstrode.") });

person("arthur", 3, "Arthur Chettam", "Named after Mr Brooke", { house: "chettam", ...at("Chapter LIV", "Celia’s baby, who in her eyes outshines everything.") });
person("heir", 3, "Dorothea’s son", "Heir to Tipton", { house: "ladislaw", ...at("Finale", "He inherits Mr Brooke’s estate. He might have sat for Middlemarch and would not.") });
person("children", 3, "Four children", "Daughters among them", { house: "lydgate", kind: "lineage", ...at("Finale", "Rosamond’s second husband takes kindly to them.") });
person("boys", 3, "Three boys", "Two are “real Vincys”", { house: "garth", kind: "lineage", ...at("Finale", "Mrs Vincy is glad that two of them do not “feature the Garths”. The youngest is very like Caleb.") });

// 2. Couples and their children, then every other tie.
marry("julia", "pole", ["father"]);
marry("dunkirk", "mrs-dunkirk", ["sarah"]);
marry("father", "sarah", ["will"]);
marry("bulstrode", "mrs-dunkirk", [], { label: "First wife", note: "The marriage that made him rich. It crosses a generation: she is Will’s grandmother." });
marry("bulstrode", "harriet", [], { label: "Second wife" });
marry("walter", "lucy", ["rosamond", "fred"]);
marry("caleb", "susan", ["mary"]);
marry("casaubon", "dorothea", [], { label: "First husband", note: "“A sickly clergyman, old enough to be her father”, as Middlemarch tells it." });
marry("dorothea", "will", ["heir"], { label: "Second husband", note: "She gives up Casaubon’s estate to marry “his cousin—young enough to have been his son”." });
marry("james", "celia", ["arthur"]);
marry("lydgate", "rosamond", ["children"]);
marry("fred", "mary", ["boys"]);
link("julia", "casaubon", "kin", { label: "Aunt" });
link("brooke", "celia", "kin", { label: "Uncle" });
link("walter", "harriet", "kin", { label: "Sister" });
link("featherstone", "lucy", "kin", { label: "Her sister was his second wife" });
link("featherstone", "caleb", "kin", { label: "His sister was the first wife" });
link("featherstone", "rigg", "secret-parent", { label: "Son, owned only in the will" });
link("raffles", "rigg", "foster", { label: "Stepfather" });

const drawn = t.layout();
// The oldest row is short: end its band after the last card and use the corner for notes.
ROW[0].right = Math.max(...drawn.nodes.filter((n) => n.generation === 0).map((n) => n.at[0])) + 110;

module.exports = {
  id: "middlemarch", name: "Middlemarch · Who Married Whom", title: "Middlemarch", author: "George Eliot", category: "Classics", layout: "dense",
  note: "Four generations from the Project Gutenberg text. Rows are generations, not ages. Names left out by the novel are given by what the person is to someone else.",
  sources: [PG],
  geography: {
    chart: "genealogy", cartouche: [700, 40],
    houses: [
      { id: "brooke", name: "Brooke", color: "#3f5f7a" }, { id: "chettam", name: "Chettam", color: "#55606e" },
      { id: "ladislaw", name: "Casaubon and Ladislaw", color: "#7a3b2e" }, { id: "dunkirk", name: "Dunkirk", color: "#8a6a2e" },
      { id: "bulstrode", name: "Bulstrode", color: "#4b4b4b" }, { id: "vincy", name: "Vincy", color: "#a0522d" },
      { id: "lydgate", name: "Lydgate", color: "#2e5f6b" }, { id: "featherstone", name: "Featherstone", color: "#5e4a6e" }, { id: "garth", name: "Garth", color: "#3b6e58" },
    ],
    bands: ROW, nodes: drawn.nodes, unions: drawn.unions, edges: drawn.edges,
    annotations: [
      { at: [ROW[0].right + 26, ROW[0].top + 4], width: 318, kind: "note", title: "Across a generation", text: "Middlemarch remembers Dorothea as a girl who married a sickly clergyman old enough to be her father, then his cousin, young enough to have been his son. Bulstrode married that cousin’s grandmother." },
      { at: [ROW[0].right + 362, ROW[0].top + 4], width: 318, kind: "note", title: "What Raffles knew", text: "Mrs Dunkirk’s daughter had been found, and Bulstrode paid Raffles to go away. Raffles comes back as the stepfather of the man who inherits Stone Court." },
      { at: [700, ROW[3].top + 16], width: 330, kind: "note", title: "Featherstone’s double marriage", text: "His first wife was Caleb Garth’s sister and his second Mrs Vincy’s. So the Garth and Vincy children played together, and both families waited for his will." },
    ],
  },
  places: { regions: regions(ROW) },
  books: [{
    title: "Middlemarch", sources: [PG],
    routes: [
      { name: "Dorothea’s marriages", stops: ["Edward Casaubon", "Dorothea Brooke", "Will Ladislaw", "Dorothea’s son"], refs: [0], note: "Casaubon’s will tries to keep his widow from his cousin. She marries him anyway." },
      { name: "Bulstrode’s secret", stops: ["Mrs Dunkirk", "Nicholas Bulstrode", "Sarah Dunkirk", "Will Ladislaw", "John Raffles"], refs: [0], note: "The money Bulstrode married should have gone to Sarah and her son. Raffles knows." },
      { name: "Featherstone’s will", stops: ["Peter Featherstone", "Fred Vincy", "Mary Garth", "Joshua Rigg"], refs: [0], note: "Both families wait for the old man to die. He leaves Stone Court to the son nobody knew." },
    ],
  }],
};
if (require.main === module) {
  // One crossing is left: Featherstone's line to his son must pass the Garths' children.
  if (drawn.crossings.length) console.log(drawn.crossings.join("\n"));
  finish(module.exports);
}
