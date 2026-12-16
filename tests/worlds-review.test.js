const test = require("node:test");
const assert = require("node:assert/strict");
const { events } = require("../data/three-body-timeline/geography.json");

test("Red Coast’s eight-year exchange spans about four light-years in each direction", () => {
  const broadcast = events.find(e => e.id === "red-coast-transmission");
  const warning = events.find(e => e.id === "listener-1379-reply");
  assert.equal(Number(warning.date) - Number(broadcast.date), 8);
  assert.match(broadcast.worldLabel, /4-ly.*outbound/);
  assert.match(warning.worldLabel, /4 ly each way/);
});

test("the Preiss crossing prompts the Adro dive in both readings of Leviathan Falls", () => {
  const chart = require("../data/expanse-timeline/geography.json");
  const { routes } = require("../data/expanse-timeline/vol-09-leviathan-falls.json");
  const crossing = chart.events.find(e => e.id === "duarte-hive");
  const dive = chart.events.find(e => e.id === "adro-diamond-duarte-hive");
  const session = chart.sessions.find(s => s.eventId === dive.id);
  assert.ok(crossing.t < session.t0 && session.t0 <= dive.t && dive.t <= session.t1);
  assert.ok(crossing.readingOrder < dive.readingOrder);
  assert.ok(chart.links.some(link => link.from === crossing.id && link.to === dive.id));
  const { stops } = routes.find(r => r.name === "Leviathan Falls · Arc");
  const i = stops.indexOf(crossing.name);
  assert.ok(i >= 0);
  assert.equal(stops[i + 1], dive.name);
});
