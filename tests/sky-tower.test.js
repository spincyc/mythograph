const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const trips = require("../atlas/journeys");

const { worlds: [wu] } = compile({ ids: ["malazan"] });
const book = wu.books.find(b => b.title === "Stonewielder");
const route = name => book.routes.find(r => r.name === name);
const rescuers = ["Blues", "Shell", "Fingers", "Lazar", "The Avowed rescue party"];

test("the approach to Shelter combines a mountain crossing and Orzu’s boat", () => {
  for (const name of rescuers) {
    const r = route(name);
    assert.deepEqual(r.stops.slice(0, 2), ["Stratem", "Stormwall"]);
    assert.match(trips.breakBefore(wu, r, 1), /Icebacks.*Shelter.*Orzu/);
    assert.deepEqual(trips.segmentInfo(wu, ...r.stops.slice(0, 2), name).points, []);
  }
});

test("the Avowed escaping by warren encounter Skinner at Sky Tower", () => {
  for (const name of [...rescuers, "Iron Bars"]) {
    const r = route(name);
    assert.deepEqual(r.stops.slice(-2), ["Stormwall", "Sky Tower"]);
    assert.equal(trips.segmentInfo(wu, "Stormwall", "Sky Tower", name).mode, "portal");
    assert.ok(r.refs.some(i => book.sources[i].endsWith("/Skinner")));
  }
  for (const name of ["Corlo", "Jemain"]) assert.deepEqual(route(name).stops, ["Stormwall"]);
  for (const name of ["Skinner", "Mara", "The Disavowed"]) assert.deepEqual(route(name).stops, ["Sky Tower"]);
});
