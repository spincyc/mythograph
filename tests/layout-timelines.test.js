const test = require("node:test");
const assert = require("node:assert/strict");
const timeline = require("../atlas/render/timeline");
const { compile } = require("../tools/data");
const { marks, review } = require("../tools/review");
const { typeWidth } = require("../tools/type");

const ids = [
  "aeneid", "asoiaf", "banished", "bas-lag", "black-company", "covenant", "dark",
  "dying-earth", "elderlings", "elric", "empire-of-salt", "expanse", "first-law",
  "gormenghast", "green-bone", "iliad", "mason-dixon", "monte-cristo", "outer-dark",
  "pirate-freedom", "wizard-knight",
].map(id => id + "-timeline");
const { worlds } = compile({ ids });
const prepare = id => timeline.prepare(worlds.find(w => w.id === id + "-timeline").geography);
const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

test("timeline lettering fits without losing milestones, links or names", () => {
  for (const w of worlds) {
    const geo = w.geography;
    const geom = timeline.prepare(geo);
    assert.deepEqual(geom.events.map(e => e.id), geo.events.map(e => e.id), w.id);
    assert.equal(geom.links.length, geo.links.length, w.id);
    assert.deepEqual(geom.ribbons.map(r => r.label), (geo.ribbons || []).map(r => r.label), w.id);
    const problems = review(w).filter(f =>
      /^(Type |Small type|Bare ground|Plate too large)/.test(f.kind) &&
      !(f.level === "look" && f.kind === "Type under 10 px on a laptop" && geo.standard === 3),
    );
    assert.deepEqual(problems, [], w.id);
  }
});

test("long scale captions wrap into the rail in both clock rows", () => {
  for (const id of ["iliad", "monte-cristo", "covenant", "mason-dixon"]) {
    const geom = prepare(id);
    for (const axis of [geom.axis, ...geom.secondaryAxes]) {
      const { lines, x, size, tracking } = timeline.layout.axisCaption(axis);
      assert.equal(lines.join(" "), axis.label.toUpperCase(), id);
      assert.ok(size >= 8 && x >= geom.railLeft, id);
      for (const line of lines) assert.ok(x + typeWidth(line, size, false, tracking) <= geom.railRight, line);
    }
  }
  const geom = prepare("mason-dixon");
  for (const [tag, breaks] of [["A", geom.scaleBreaks], ["B", geom.secondaryAxes[0].breaks]]) {
    const ys = geom.tracks.filter(t => t._axisTag === tag).map(t => t._spineY);
    const bands = geom.trackBreaks.filter(b => b.ys.includes(ys[0]));
    assert.deepEqual(bands.map(b => b.x), breaks.map(b => b.x));
    for (const band of bands) assert.deepEqual(band.ys, ys);
  }
});

test("cycles give unused channels back to the event rows", () => {
  // Dark without the links below its rows has the upper channel alone.
  const dark = worlds.find(w => w.id === "dark-timeline").geography, low = new Set(prepare("dark").links.filter(l => l._highway === "bottom").map(l => l.label));
  const over = { ...dark, links: dark.links.filter(l => !low.has(l.label)) };
  for (const [id, top, bottom, geom] of [["elric", false, false, prepare("elric")], ["dark, above", true, false, timeline.prepare(over)], ["dark", true, true, prepare("dark")]]) {
    assert.equal(Boolean(geom.channels.top), top, id);
    assert.equal(Boolean(geom.channels.bottom), bottom, id);
    if (!bottom) assert.equal(geom.tracks.at(-1).yBottom, 922);
    for (const link of geom.links.filter(l => l._highway)) {
      const [low, high] = geom.channels[link._highway];
      assert.ok(link.mid[1] >= low && link.mid[1] <= high, link.label);
    }
  }
});

test("a chronology note uses the cited reading and leaves all plotted marks clear", () => {
  for (const id of ["aeneid", "banished", "green-bone"]) {
    const w = worlds.find(w => w.id === id + "-timeline");
    const geo = w.geography;
    const geom = timeline.prepare(geo);
    const note = geom.annotations.find(a => a._chronology);
    assert.ok(note, id);
    assert.deepEqual(note.refs, geo.chronology.refs);
    assert.equal(note.lines.join(" ").replaceAll("’", "'"),
      (geo.chronology.travel || geo.chronology.uncertainty).replaceAll("’", "'"));
    const [x, y] = note.at, box = [x, y, x + note.width, y + note.h];
    for (const ev of geom.events) assert.ok(!overlaps(box, ev._hitBox), ev.id);
    for (const span of geom.spans) assert.ok(!overlaps(box, span._box), span.label);
    for (const path of [...geom.ribbons, ...geom.links, ...geom.storyCurve]) {
      for (const [u, v] of path.pts) assert.ok(!overlaps(box, [u, v, u, v]), path.d);
    }
    for (const style of Object.values(w.styles)) {
      const drawn = marks(timeline(style, geo, geom, w));
      for (const text of note.lines) {
        const line = drawn.find(d => d.text === text);
        assert.ok(line && line.box[0] > x && line.box[2] < x + note.width, text);
      }
    }
  }
});
test("warp:dilation weights track heights by density, prunes empty resting tracks, and separates major event typography", () => {
  const md = worlds.find(w => w.id === "mason-dixon-timeline");
  const baseGeo = md.geography;
  const geom = timeline.prepare(baseGeo);
  const bTracks = geom.tracks.filter(t => t._axisTag === "B");
  if (bTracks.length >= 2) {
    const heights = bTracks.map(t => t.yBottom - t.yTop);
    assert.ok(Math.max(...heights) > Math.min(...heights) + 2, "density-weighted warp tracks differ in height");
  }
  const majorSizes = geom.events.filter(e => e.major).map(e => e._fontSize);
  const minorSizes = geom.events.filter(e => !e.major).map(e => e._fontSize);
  assert.ok(Math.max(...majorSizes) > Math.max(...minorSizes), "major events carry larger typography than minor beats");

  // Adding an unused empty track is pruned at rest when autoLayout !== false.
  const withEmpty = {
    ...baseGeo,
    tracks: [...baseGeo.tracks, { id: "unused-empty-track", label: "Unused", axisId: baseGeo.tracks[0].axisId }],
  };
  const prunedGeom = timeline.prepare(withEmpty);
  assert.ok(!prunedGeom.tracks.some(t => t.id === "unused-empty-track"), "empty resting track pruned");
});
