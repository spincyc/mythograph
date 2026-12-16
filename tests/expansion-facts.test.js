// Structure alone cannot notice a fact attached to the wrong row. Pin the
// corrected ones by name, with the passage that settles each.
const test = require("node:test");
const assert = require("node:assert/strict");
const read = name => require("../data/plates/" + name + ".json");
const event = (subject, id, at) => read(subject)[id].events.find(e => e[0] === at);
const link = (subject, id, a, b) => read(subject)[id].links.filter(l => l[0] === a && l[2] === b);

test("the first day of the Decameron has its ten tellers in order", () => {
  const tellers = Array.from({ length: 10 }, (_, i) => event("poetry", "the-decameron", "Day 1 · " + (i + 1))[1]);
  assert.deepEqual(tellers, ["Pamfilo", "Neifile", "Filomena", "Dioneo", "Fiammetta", "Emilia", "Filostrato", "Lauretta", "Elisa", "Pampinea"]);
});

test("parents are filed as parents, so a family can find its children", () => {
  for (const [season, a, b] of [[1, "Michael", "Walt"], [3, "Danielle", "Alex"], [4, "Sun", "Ji Yeon"],
    [5, "Eloise", "Daniel Faraday"], [5, "Charles Widmore", "Daniel Faraday"], [6, "Christian", "Jack"]])
    assert.equal(link("media", "lost-season-" + season, a, b)[0][5], "parent", a);
  for (const subject of ["annals", "asia", "britain", "europe", "media", "shorter", "stage"])
    for (const [id, { links = [] }] of Object.entries(read(subject))) for (const l of links)
      if (/^(?:parent|father|mother) of$/.test(l[1])) assert.ok(["parent", "claim"].includes(l[5]), id + " " + l.join(" · "));
  assert.equal(link("stories", "four-branches-of-the-mabinogi", "Matholwch", "Gwern").length, 1);
});

test("places, chapters and names agree with their sources", () => {
  const [lon, lat] = require("../data/volume-locations.json").cryptonomicon["West Point"];
  assert.ok(Math.abs(lon + 76.8) < .1 && Math.abs(lat - 37.54) < .1, "the college is in Virginia");
  const chapters = read("speculative")["harrow-the-ninth"].events.map(e => +e[0].match(/^Chapter (\d+)/)?.[1]).filter(Boolean);
  assert.deepEqual(chapters, [...chapters].sort((a, b) => a - b));
  assert.ok(event("media", "twin-peaks-season-2", "S2 E20 · The Path to the Black Lodge"));
  assert.equal(event("pilgrims", "prince-caspian", "6")[4], undefined, "Glenstorm speaks before the council at the Dancing Lawn");
  const people = new Set(read("history")["parallel-lives"].links.flatMap(l => [l[0], l[2]]));
  for (const id of ["Cretan", "Pleader", "Brother", "Julia Aunt"]) assert.ok(!people.has(id), id);
  const headings = read("asia")["romance-of-the-three-kingdoms"].events.filter(e => /^Chapter \d+$/.test(e[0]));
  assert.equal(headings.length, 120);
  assert.equal(new Set(headings.map(e => e[1])).size, 120);
  assert.ok(headings.every(([, english, text]) => text.includes(english) && /^[\u4e00-\u9fff]/.test(text)));
});
