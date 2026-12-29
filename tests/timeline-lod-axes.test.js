"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const timelineLayout = require("../atlas/render/timeline-layout");
const timelineRender = require("../atlas/render/timeline");
const styles = require("../engine/styles").loadStyles();

function sampleMultiAxisGeo() {
  return {
    chart: "timeline",
    archetype: "chronicle",
    standard: 3,
    calendar: "Test Chronology",
    scale: {
      unit: "year",
      segments: [
        { id: "era-1", t0: 0, t1: 100, weight: 1, breakAfter: true },
        { id: "era-2", t0: 1000, t1: 1020, weight: 1.4 },
      ],
    },
    eras: [
      { id: "era-1", label: "First Colony", dates: "Years 1–100", t0: 0, t1: 100 },
      { id: "era-2", label: "Modern Crisis", dates: "Years 1000–1020", t0: 1000, t1: 1020 },
    ],
    tracks: [
      { id: "tr-west", label: "Western Realm", kind: "world", tint: "#8c3b2e" },
      { id: "tr-east", label: "Eastern Realm", kind: "world", tint: "#2c688a" },
    ],
    events: [
      { id: "e1", name: "Landing at Plateau", t: 10, era: "era-1", track: "tr-west", theater: "th-west", books: ["Book Two"], readingOrder: 4, actors: ["hero"], date: "Year 10", major: true, kind: "milestone", place_ids: ["pl-plateau"] },
      { id: "e2", name: "Treaty of the Ridge", t: 70, era: "era-1", track: "tr-east", theater: "th-east", books: ["Book Two"], readingOrder: 5, actors: ["rival"], date: "Year 70", kind: "revelation", place_ids: ["pl-ridge"] },
      { id: "e3", name: "March North", t: 1004, era: "era-2", track: "tr-west", theater: "th-west", books: ["Book One"], readingOrder: 1, actors: ["hero"], date: "Year 1004", major: true, kind: "milestone", place_ids: ["pl-north"] },
      { id: "e4", name: "Siege of the Keep", t: 1016, era: "era-2", track: "tr-east", theater: "th-east", books: ["Book One"], readingOrder: 2, actors: ["hero", "rival"], date: "Year 1016", major: true, kind: "battle", place_ids: ["pl-keep"] },
      // Semantic-zoom LOD Tier 1 & Tier 2 events
      { id: "d1", name: "Scout Report at Creek", t: 1006, era: "era-2", track: "tr-west", theater: "th-west", books: ["Book One"], readingOrder: 3, actors: ["hero"], date: "Day 4", minZoom: 1.6, lod: 1, kind: "milestone", place_ids: ["pl-north"] },
      { id: "d2", name: "Night Watch on the Rampart", t: 1014, era: "era-2", track: "tr-east", theater: "th-east", books: ["Book One"], readingOrder: 6, actors: ["rival"], date: "Day 18", minZoom: 2.8, lod: 2, kind: "milestone", place_ids: ["pl-keep"] },
    ],
    links: [
      { from: "e1", to: "e3", kind: "causal", label: "Legacy awakens", major: true },
      { from: "d1", to: "d2", kind: "foreshadow", label: "Warning echoed", minZoom: 2 },
    ],
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "reading-2d", "theaters", "volumes", "characters"],
      bookOrder: ["Book One", "Book Two"],
      theaters: [
        { id: "th-west", label: "West Continent" },
        { id: "th-east", label: "East Continent" },
      ],
      actors: [
        { id: "hero", label: "Hero" },
        { id: "rival", label: "Rival" },
      ],
    },
  };
}

test("Standard-3 timeline separates resting 1x milestones from semantic-zoom LOD details and preserves zoom links", () => {
  const geo = sampleMultiAxisGeo();
  const geom = timelineLayout.prepare(geo);
  assert.equal(geom.events.length, 6);
  assert.equal(geom.restingEventCount, 4);
  assert.equal(geom.lodEvents.length, 2);
  assert.equal(geom.lodLinks.length, 1);
  assert.ok(geom.lodEvents.every((e) => Array.isArray(e.at) && e._effMinZoom > 1 && e._lodDetail));
  assert.ok(geom.lodLinks[0].d.startsWith("M"), "zoom link must be curve-routed instead of dropped");

  // Resting 1x SVG includes double neatline, omits zoom-only labels, and stays clean
  const data = { id: "test-tl", name: "Test Chronology", title: "Test", geography: geo };
  const svg1 = timelineRender(styles.timeline.parchment, geo, geom, data, { zoomRatio: 1 });
  assert.ok(svg1.includes("Landing at Plateau"));
  assert.ok(!svg1.includes("Night Watch on the Rampart"), "minZoom 2.8 detail must not clutter 1x plate");
  assert.ok(svg1.includes("M7 7H1393V953H7Z"), "museum double neatline frame present");

  // Zoomed 3.5x SVG reveals LOD details cleanly
  const svg3 = timelineRender(styles.timeline.parchment, geo, geom, data, { zoomRatio: 3.5 });
  assert.ok(svg3.includes('data-layer="lod-events"'));
  assert.ok(svg3.includes("Scout Report at Creek"));
  assert.ok(svg3.includes("Night Watch on the Rampart"));
});

test("Standard-3 multi-axis projections (reading-2d, theaters, volumes, characters) stay in engraved museum style and actually re-axis", () => {
  const geo = sampleMultiAxisGeo();
  const r2d = timelineLayout.prepare(geo, { projection: "reading-2d" });
  assert.ok(r2d.engraving && r2d.engraving.length > 10);
  assert.equal(r2d.axis.label, "Story Time × Reading Order");
  assert.equal(r2d.tracks[0].label, "Book One");
  assert.equal(r2d.lodEvents.length, 2);

  const th = timelineLayout.prepare(geo, { projection: "theaters" });
  assert.ok(th.engraving && th.engraving.length > 10);
  assert.deepEqual(th.tracks.map((t) => t.id), ["th-west", "th-east"]);

  const vol = timelineLayout.prepare(geo, { projection: "volumes" });
  assert.ok(vol.engraving && vol.engraving.length > 10);
  assert.deepEqual(vol.tracks.map((t) => t.label), ["Book One", "Book Two"]);

  const ch = timelineLayout.prepare(geo, { projection: "characters" });
  assert.ok(ch.engraving && ch.engraving.length > 10);
  assert.deepEqual(ch.tracks.map((t) => t.label), ["Hero", "Rival"]);

  // B1: chronicle with defaultProjection "calendar-worlds" MUST stay in engraved LOD mode (never fall back to V2!)
  const cal = timelineLayout.prepare(geo, { projection: "calendar-worlds" });
  assert.ok(cal.engraving && cal.engraving.length > 10, "calendar-worlds must stay engraved");
  assert.equal(cal.lodEvents.length, 2, "calendar-worlds must preserve LOD separation");

  // H1: describeControls must NOT add a broken 6th "reading" projection when "reading-2d" is present,
  // and legacy non-standard-3 timelines must NOT expose dead multi-axis buttons.
  const ctrl = timelineLayout.describeControls(geo);
  assert.ok(!ctrl.projections.some((p) => p.id === "reading"), "no duplicate legacy reading button when reading-2d exists");
  const legacyGeo = { ...geo, standard: undefined, dynamic: {} };
  const legacyCtrl = timelineLayout.describeControls(legacyGeo);
  assert.ok(!legacyCtrl.projections.some((p) => ["reading-2d", "theaters", "volumes", "characters"].includes(p.id)));

  // H7: reading-2d distributes events cleanly even when readingOrder is absent
  const noRO = { ...geo, events: geo.events.map(({ readingOrder, ...rest }) => rest) };
  const r2dNoRO = timelineLayout.prepare(noRO, { projection: "reading-2d" });
  const ys = new Set(r2dNoRO.events.filter((e) => !e._lodDetail).map((e) => e.at[1]));
  assert.ok(ys.size >= 3, "events without readingOrder must not collapse onto a single row line");

  // Maren double-ring bullseye icon must be keyed in footer legend
  assert.ok(cal.key.some((k) => k.id === "event:major"), "Turning point double-ring marker must be in key");
});
