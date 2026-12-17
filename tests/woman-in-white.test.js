const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { library } = require("../tools/data");

const spec = path.join(__dirname, "../data/woman-in-white/map.json");
const [sheet] = library({ spec, vectorOnly: true }).worlds;
const marks = sheet.geography.spec;
const item = id => marks.find(m => m.id === id);
const words = marks.filter(m => m.mark === "text").map(m => m.text).join(" ").replace(/\s+/g, " ");

test("Fosco tells the six July days just before Walter concludes", () => {
  const voices = marks.filter(m => m.id?.startsWith("voice-"));
  assert.match(voices.at(-2).name, /Count Fosco/);
  assert.match(voices.at(-1).name, /Walter Hartright/);
  assert.deepEqual(marks.filter(m => /^2[2-7]$/.test(m.text)).map(m => [m.text, m.at[0]]),
    [["22", 670], ["23", 730], ["24", 790], ["25", 850], ["26", 910], ["27", 970]]);
  assert.match(item("blackwater").note, /11 June 1850/);
  assert.match(item("forest-road").note, /Wednesday 24 July/);
  assert.match(item("death").name, /Anne dies on 25 July/);
  assert.match(item("arrival").note, /three on 26 July/);
  assert.match(item("drug").note, /next morning/);
  assert.match(item("asylum").note, /evening of 27 July/);
  assert.match(item("escape").note, /15 October/);
});

test("the certificate names Lady Glyde but the booking needs Owen to identify her", () => {
  const pairs = marks.filter(m => m.mark === "link").map(m => [m.from, m.to]);
  assert.ok(pairs.some(([a, b]) => a === "certificate" && b === "death"));
  assert.ok(pairs.some(([a, b]) => a === "percival-letter" && b === "train"));
  assert.ok(pairs.some(([a, b]) => a === "order-book" && b === "arrival"));
  assert.match(words, /Lady Glyde … died … 25th July 1850 … Aneurism/);
  assert.match(words, /Brougham to Count Fosco, 5 Forest Road\. Two o’clock\. \(John Owen\)\./);
  assert.match(item("owen").note, /passenger tells John Owen her name is Lady Glyde/);
  assert.match(item("owen").note, /date he cannot recall/);
});

test("the stone loses Laura’s birth and wedding dates when Anne gets her name back", () => {
  assert.match(words, /Born March 27th, 1829; married December 22nd, 1849; died July 25th, 1850\./);
  const tint = name => marks.find(m => m.text === name).tint;
  assert.equal(tint("Laura, Lady Glyde,"), "blue");
  assert.equal(tint("Anne Catherick, July 25th, 1850."), "gold");
  assert.equal(item("half-sisters").line, "dotted");
  assert.match(item("half-sisters").note, /Walter thinks Philip Fairlie/);
  assert.match(item("heir").note, /heir of Limmeridge/);
});
