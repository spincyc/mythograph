const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const { worlds } = compile({ ids: ["malazan", "malazan-timeline"] });
const books = worlds.find(world => world.id === "malazan").books;
const { events } = worlds.find(world => world.id === "malazan-timeline").geography;
const book = title => books.find(volume => volume.title === title);
const event = id => events.find(entry => entry.id === id);
const route = (volume, name) => volume.routes.find(entry => entry.name === name);
const sources = (volume, name) => route(volume, name).refs.map(index => volume.sources[index]);

test("The proclamation starts the imperial count at seventy and leaves earlier travel undated", () => {
  const proclamation = event("mal-kellanveds-reach");
  assert.equal(proclamation.certainty, "disputed");
  assert.match(proclamation.note, /claims to be seventy/);
  const stages = [
    ["Dancer’s Lament", /before the empire/i],
    ["Deadhouse Landing", /before proclamation/i],
    ["Kellanved’s Reach", /founding/i],
    ["Forge of the High Mage", /after proclamation/i],
  ];
  for (const [title, stage] of stages) {
    const volume = book(title);
    assert.match(volume.limits, /claimed age|claims that age/);
    assert.ok(sources(volume, "Kellanved").some(s => /Kellanved’s Reach.*Ch\. 20.*seventy-year proclamation/.test(s)));
    for (const { name, time } of volume.routes) {
      assert.match(time, stage, title + " · " + name);
      assert.doesNotMatch(time, /\d{4}|\bBS\b/, title + " · " + name);
    }
  }
});

test("The Silver Lake heading and the report of Pale’s fall cannot date a four-year journey", () => {
  const raid = event("mal-karsa-raid"), pale = event("mal-siege-pale");
  assert.equal(raid.certainty, "disputed");
  assert.equal(pale.date, "1163 BS");
  const volume = book("House of Chains");
  assert.equal(route(volume, "Uryd raiders").time, raid.date);
  assert.match(volume.limits, /1159 BS.*Pale.*1163/);
  assert.ok(sources(volume, "Karsa Orlong").some(s => /House of Chains.*Ch\. 1.*Gardens of the Moon.*Ch\. 2.*1159–1163 BS heading conflict/.test(s)));
  for (const { time, name } of volume.routes) {
    assert.doesNotMatch(time, /1159[–-]/, name);
    if (/1159|raid/i.test(time)) assert.match(time, /disputed/, name);
  }
  assert.match(route(volume, "Torvald Nom").time, /After the raid/);
  assert.match(route(volume, "Karsa Orlong").time, /1164 BS.*disputed/);
  assert.equal(route(volume, "Trull Sengar").time, "1164 BS");
});

test("The two Harllos do not settle the interval from Capustan to Darujhistan", () => {
  const earlier = book("Memories of Ice"), later = book("Toll the Hounds");
  assert.ok(route(earlier, "Harllo"));
  assert.equal(event("mal-toll-hounds").certainty, "disputed");
  assert.match(later.limits, /five.*Capustan.*1164.*1167/);
  assert.ok(sources(later, "Harllo (younger)").some(s => /Toll the Hounds.*Ch\. 5.*Memories of Ice.*Ch\. 16.*Harllo’s age conflict/.test(s)));
  for (const { name, time } of later.routes) assert.match(time, /1167 BS.*disputed/, name);
});
