const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const { worlds } = compile({ ids: ["malazan", "malazan-timeline"], reliefTier: "none" });
const books = worlds.find(world => world.id === "malazan").books;
const { events } = worlds.find(world => world.id === "malazan-timeline").geography;
const book = title => books.find(volume => volume.title === title);
const event = id => events.find(entry => entry.id === id);

test("Path to Ascendancy volumes precede Night of Knives and Gardens of the Moon", () => {
  const pta = ["Dancer’s Lament", "Deadhouse Landing", "Kellanved’s Reach", "Forge of the High Mage"];
  const maxPta = Math.max(...events.filter(e => (e.books || []).some(b => pta.includes(b))).map(e => e.t));
  const nok = event("ev-v6-prologue-1-murl-refuses-the-last");
  assert.ok(maxPta < nok.t, "Path to Ascendancy precedes Night of Knives (1154 BS)");
  for (const title of pta) assert.ok(book(title), `world map includes ${title}`);
});

test("The Silver Lake heading (1159 BS) precedes Gardens of the Moon (1163 BS) without erasing the dating tension", () => {
  const raid = event("ev-v4-ch01-5-karsa-vows-to-raid");
  const pale = event("ev-v1-ch03-15-toc-meets-paran-outside");
  assert.match(raid.date, /1159/);
  assert.match(pale.date, /1163/);
  assert.ok(raid.t < pale.t);
  const hoc = book("House of Chains");
  assert.ok(hoc.routes.some(r => r.name === "Karsa Orlong"));
  assert.ok(hoc.routes.some(r => r.name === "Torvald Nom"));
  assert.ok(hoc.routes.some(r => r.name === "Trull Sengar"));
});

test("Toll the Hounds Harllo scenes follow Memories of Ice in chronology", () => {
  const capustan = event("ev-v3-ch18-5-whiskeyjacks-veterans-break-the");
  const harllo = event("ev-v10-ch05-19-harllo-dodges-snells-elbow");
  assert.ok(capustan.t < harllo.t);
  assert.ok(book("Memories of Ice"));
  assert.ok(book("Toll the Hounds"));
});
