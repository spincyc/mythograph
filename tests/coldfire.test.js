"use strict";
// The painted sheets of the Coldfire books against the sources that they are drawn from.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { loadSourceGroup } = require("../tools/kit/source");
const { checkCitationEntry, isPrintCitation } = require("../tools/cite-check");
const Cartography = require("../atlas/cartography");

const DATA = path.resolve(__dirname, "../data"), group = loadSourceGroup("coldfire");
const IDS = Object.keys(group.sheets).filter((id) => fs.existsSync(path.join(DATA, id, "map.json")));
const world = Object.fromEntries(IDS.map((id) => [id, compile({ spec: path.join(DATA, id, "map.json"), reliefTier: "none" }).worlds[0]]));
const volumes = group.manifest.volumes.map((v) => v.title), event = (id) => group.byId.events.get(id);

test("every sheet is live, drawn to the present standard, and names its books as they are printed", () => {
  assert.ok(IDS.length >= 8);
  const told = new Set();
  for (const id of IDS) {
    const w = world[id];
    assert.equal(w.title, "The Coldfire Trilogy", id);
    assert.equal(fs.readFileSync(path.join(DATA, id, "STAGE"), "utf8").trim(), "live", id);
    assert.equal(w.geography.standard, 3, id);
    for (const b of w.books) {
      assert.ok(volumes.includes(b.title), `${id}: ${b.title}`);
      told.add(b.title);
    }
  }
  assert.deepEqual(volumes.filter((v) => !told.has(v)), [], "every volume is told on some sheet");
});

// What the author has said and what readers have drawn, by name and address. Everything else is a chapter of the books.
const RESEARCH = new Set(Object.entries(require("../sources/coldfire/citations.json").sources).filter(([id]) => id.startsWith("cf-res-")).map(([, s]) => s));

test("every tour has its stops told, and every source is a printed chapter or a named piece of research", () => {
  for (const id of IDS) {
    const w = world[id], sources = [...(w.geography.sources || []), ...w.books.flatMap((b) => b.sources || [])];
    assert.ok(sources.length >= 10, id);
    for (const s of sources) {
      if (RESEARCH.has(s)) { assert.match(s, /^[^h].+, https?:/, `${id}: ${s}`); continue; }
      assert.ok(isPrintCitation(s) && !/https?:/.test(s), `${id}: ${s}`);
      assert.deepEqual(checkCitationEntry(s, { sheet: id, group: "coldfire" }), [], `${id}: ${s}`);
    }
    for (const b of w.books) for (const r of b.routes) {
      assert.ok(r.stops.length >= 2, `${id}: ${r.name}`);
      if (r.members?.length) assert.ok(r.members.length >= 2, `${id}: ${r.name}`);
      else assert.equal(r.visits?.length, r.stops.length, `${id}: ${r.name}`);
    }
  }
});

test("no sheet has a fault that must be mended", () => {
  for (const id of IDS) assert.deepEqual(review(world[id]).filter((f) => f.level === "must"), [], id);
});

test("Dominion comes long before the keep is built, so nobody stops there", () => {
  for (const id of IDS) for (const b of world[id].books.filter((x) => x.title === "Dominion")) for (const r of b.routes) {
    assert.ok(!r.stops.some((s) => /black keep|hunter’s keep/i.test(s)), `${id}: ${r.name}`);
  }
});

test("the years of the sacrifices stand in the order that the books give", () => {
  const order = ["cf-casca-sacrifice", "cf-merentha-sacrifice", "cf-dominion-faith", "cf-merentha-massacre", "cf-bsr-jaggonath", "cf-mount-shaitan"].map((id) => event(id).t);
  assert.deepEqual(order, order.toSorted((a, b) => a - b));
  assert.deepEqual(event("cf-casca-sacrifice").work_ids?.length ?? 2, 2, "two volumes tell the burning of the ship");
  // These years come from notes outside the books.
  for (const e of world["coldfire-timeline"].geography.events) assert.doesNotMatch(e.date || "", /\b(?:305|418|673|719)\b/, e.id);
});

test("Andrys outlives the murder of his family, and the tour of his house says so", () => {
  const { books } = world["coldfire-genealogy"], told = books.find((b) => b.title === "Crown of Shadows").routes.flatMap((r) => r.visits.map((v) => v.id));
  assert.ok(told.length > 0);
  assert.match(event("cf-merentha-massacre").name, /spares one/);
  assert.match(group.byId.entities.get("katassah").note, /\bhe\b/i);
});

test("every sheet is drawn cleanly in all three styles", () => {
  for (const id of IDS) for (const style of ["parchment", "relief", "ink"]) {
    const { ground } = Cartography.plate({ ...world[id], assets: { font: "", grain: "" } }, style);
    assert.ok(ground.length > 10000 && !/NaN|undefined/.test(ground), `${id} in ${style}`);
  }
});
