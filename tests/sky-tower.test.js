const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const trips = require("../atlas/journeys");

const { worlds: [wu] } = compile({ ids: ["malazan"], reliefTier: "none" });
const book = wu.books.find(b => b.title === "Stonewielder");
const route = name => book.routes.find(r => r.name === name);

test("the approach to Shelter combines a mountain crossing and Orzu’s boat", () => {
  for (const name of ["Blues", "Crimson Guard"]) {
    const r = route(name);
    assert.deepEqual(r.stops.slice(0, 2), ["Stratem", "Stormwall"]);
    assert.match(trips.breakBefore(wu, r, 1), /Icebacks.*Orzu.*Shelter/);
    assert.deepEqual(trips.segmentInfo(wu, ...r.stops.slice(0, 2), name).points, []);
  }
});

test("the Avowed escaping Stormwall reach Sky Tower via Remnant Isle or warren", () => {
  for (const name of ["Blues", "Crimson Guard"]) {
    const r = route(name);
    assert.deepEqual(r.stops.slice(-2), ["Stormwall", "Sky Tower"]);
    assert.equal(trips.segmentInfo(wu, "Stormwall", "Sky Tower", name).mode, "portal");
    assert.ok(r.refs.some(i => /Stonewielder/.test(book.sources[i])));
  }
  for (const name of ["Iron Bars", "Shellarr", "Fingers", "Lazar"]) {
    const r = route(name);
    assert.ok(r.stops.includes("Stormwall") && r.stops.includes("Sky Tower"), name);
    assert.ok(r.refs.some(i => /Stonewielder/.test(book.sources[i])), name);
  }
});
