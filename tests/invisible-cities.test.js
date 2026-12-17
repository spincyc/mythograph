const test = require("node:test");
const assert = require("node:assert/strict");
const { library } = require("../tools/data");

const [sheet] = library({ ids: ["invisible-cities"], vectorOnly: true }).worlds;
const { spec } = sheet.geography;
const drawings = spec.filter(m => m.mark === "shape" && m.note);
const cities = drawings.filter(m => !m.tint).sort((a, b) => a.at[0] - b.at[0]);
const series = [
  ["Cities & Memory", "Diomira Isidora Zaira Zora Maurilia"],
  ["Cities & Desire", "Dorothea Anastasia Despina Fedora Zobeide"],
  ["Cities & Signs", "Tamara Zirma Zoe Hypatia Olivia"],
  ["Thin Cities", "Isaura Zenobia Armilla Sophronia Octavia"],
  ["Trading Cities", "Euphemia Chloe Eutropia Ersilia Esmeralda"],
  ["Cities & Eyes", "Valdrada Zemrude Baucis Phyllis Moriana"],
  ["Cities & Names", "Aglaura Leandra Pyrrha Clarice Irene"],
  ["Cities & the Dead", "Melania Adelma Eusapia Argia Laudomia"],
  ["Cities & the Sky", "Eudoxia Beersheba Thekla Perinthia Andria"],
  ["Continuous Cities", "Leonia Trude Procopia Cecilia Penthesilea"],
  ["Hidden Cities", "Olinda Raissa Marozia Theodora Berenice"],
];

test("Weaver’s eleven series each have five cities in their own order", () => {
  const rows = [...new Set(cities.map(m => m.at[1]))].sort((a, b) => a - b);
  assert.equal(rows.length, series.length);
  assert.equal(new Set(cities.map(m => m.path)).size, 55);
  series.forEach(([label, names], i) => {
    const row = cities.filter(m => m.at[1] === rows[i]);
    assert.deepEqual(row.map(m => m.name), names.split(" "));
    assert.ok(spec.some(m => m.text === label));
    row.forEach((m, j) => assert.ok(m.locator.endsWith(label + " " + (j + 1)), m.name));
  });
});

test("Calvino opens the diagonals in I, turns at Baucis and closes them in IX", () => {
  // A diagonal advances one series while counting down from the fifth city to the first.
  const diagonals = series.flatMap(([, names], row) =>
    names.split(" ").map((name, col) => ({ name, row, diagonal: row + col })))
    .sort((a, b) => a.diagonal - b.diagonal || a.row - b.row);
  const chapters = "I II III IV V VI VII VIII IX".split(" ");
  assert.deepEqual(cities.map(m => m.name), diagonals.map(d => d.name));
  diagonals.forEach(({ diagonal }, i) => {
    const chapter = chapters[Math.min(8, Math.max(0, diagonal - 3))];
    assert.ok(cities[i].locator.startsWith("Ch. " + chapter + " · "), cities[i].name);
  });
  assert.deepEqual(cities.slice(26, 29).map(m => m.name), ["Ersilia", "Baucis", "Leandra"]);
  const thread = spec.filter(m => m.mark === "link");
  assert.deepEqual(thread.map(m => [m.from, m.to]), cities.slice(1).map((m, i) => [cities[i].id, m.id]));
  assert.deepEqual(sheet.books[0].routes, []);
});

test("the city Marco always describes belongs to the conversation", () => {
  const frame = drawings.filter(m => m.tint === "red");
  assert.deepEqual(frame.map(m => m.locator.split(" · ")[0]), ["Ch. I", "Ch. II", "Ch. V", "Ch. VI", "Ch. VIII", "Ch. IX", "Ch. IX"]);
  assert.match(frame.find(m => m.id === "venice").note, /every city he describes is about Venice/);
  assert.match(cities.find(m => m.name === "Pyrrha").note, /low houses/);
  assert.match(cities.at(-1).note, /seed of an unjust one/);
});
