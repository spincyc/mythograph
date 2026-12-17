const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const companion = require("./companion");
const { loadReader, checkRoute } = require("./reader-route");
const timeline = require("../atlas/render/timeline-layout");

const index = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
function readings(title, id, item, event) {
  const [board, chronology] = companion("dogs-of-war", id, id + "-timeline");
  const { spec } = board.geography;
  const { events, links } = chronology.geography;
  test("both views open at a cited passage in " + title, () => {
    const reader = loadReader();
    checkRoute(reader, board, "#" + id + "?item=" + item, item);
    checkRoute(reader, chronology, "#" + id + "-timeline?event=" + event, event);
    assert.deepEqual(board.books.map(b => b.title), [title]);
    for (const [world, marks] of [[board, spec.filter(m => m.id)], [chronology, [...events, ...links]]]) {
      for (const m of marks) {
        assert.ok(m.locator && m.note && m.refs.length);
        assert.deepEqual(m.books, [title]);
        assert.ok(m.refs.every(i => world.geography.sources[i]?.startsWith("https://")));
      }
    }
    assert.deepEqual(chronology.books[0].routes[0].stops, events.map(e => e.name));
    const book = chronology.books[0];
    assert.deepEqual(chronology.geography.chronology.refs, chronology.geography.sources.map((_, i) => i));
    assert.deepEqual([...new Set(events.flatMap(e => e.refs))].sort((a, b) => a - b), chronology.geography.chronology.refs);
    assert.ok(chronology.geography.sources.length >= 6);
    assert.ok(events.length >= 40 && book.routes.length >= 5);
    const byName = Object.fromEntries(events.map(e => [e.name, e]));
    for (const route of book.routes) {
      assert.ok(route.stops.length >= 3);
      assert.deepEqual(route.visits.map(v => v.place), route.stops);
      for (const v of route.visits) {
        const e = byName[v.place];
        assert.equal(v.locator, e.locator);
        assert.notEqual(v.note, e.note);
        assert.deepEqual(v.refs.map(i => book.sources[i]), e.refs.map(i => chronology.geography.sources[i]));
        for (const link of v.links) assert.ok(spec.some(m => m.id && link.hash === "#" + id + "?item=" + m.id));
      }
    }
    for (const event of events) {
      const leaf = event.locator.match(/PT[0-9]+$/)?.[0];
      if (leaf) assert.equal(new URL(chronology.geography.sources[event.refs[0]]).searchParams.get("pg"), leaf);
      else assert.deepEqual(event.refs, [0]);
    }
    const layout = timeline.prepare(chronology.geography, {});
    for (const { at: [x, y], width, h, title } of layout.annotations) {
      for (const { _hitBox: [left, top, right, bottom], id } of layout.events) {
        assert.ok(right < x || left > x + width || bottom < y || top > y + h, title + " overlaps " + id);
      }
    }
  });
  return { marks: index(spec), events: index(events), links, spec };
}

describe("Dogs of War", () => {
  const { marks, events, links } = readings("Dogs of War", "dogs-of-war", "enemy", "finish");

  test("Rex and Honey disagree over one camp and Master cites a single target", () => {
    assert.equal(marks["enemy-camp"].to, marks["civilians-camp"].to);
    assert.equal(marks["master-enemy"].to, "enemy");
    assert.ok(events.fear.t < events.challenge.t && events.challenge.t < events.query.t);
    assert.ok(links.some(l => l.from === "target" && l.to === "finish"));
    assert.match(marks.redacted.text, /unnamed/);
    assert.equal(events.publicity.segment, "redacted");
  });

  test("swarm integrity falls through four readings before a request for replacements", () => {
    const bars = [99, 81, 74, 67].map(n => marks["swarm-" + n]);
    assert.deepEqual(bars.map(b => Math.round((b.points[2][1] - b.points[0][1]) / 1.27)), [99, 81, 74, 67]);
    assert.deepEqual(Object.values(events).filter(e => e.track === "swarm" && e.locator.startsWith("Chapter 1 ·")).map(e => e.name),
      ["99% intact", "81% intact", "74% intact", "67% intact"]);
    assert.equal(marks.hatch.line, "dashed");
    assert.match(marks.hatch.note, /no further reading/);
    assert.ok(events.restore.t > events.replace.t);
    assert.match(events.restore.locator, /PT181/);
  });

  test("Rex separates a command from an incentive before his own last verdict", () => {
    assert.ok(events.admit.t < events.verdict.t && events.verdict.t < events.return.t);
    assert.ok(events.hierarchy.t < events.burn.t && events.burn.t < events.river.t);
    assert.ok(events.workers.t < events.timer.t && events.timer.t < events.toast.t);
    assert.match(events.toast.locator, /Chapter 48 .*PT271/);
    assert.match(marks.decide.note, /HumOS/);
  });
});

describe("Bear Head", () => {
  const { marks, events, spec } = readings("Bear Head", "dogs-of-war-bear-head", "lease", "lease");

  test("the scurf reading precedes the city’s rental on Jimmy’s homeward trip", () => {
    assert.equal(marks["scurf-cloud"].from, "scurf");
    assert.equal(marks["cloud-home"].to, "home");
    assert.ok(events.helmet.t < events.pressure.t && events.pressure.t < events.dig.t);
    assert.ok(events.dig.t < events.lease.t && events.lease.t < events.arrival.t);
    assert.match(events.pressure.name, /48 millibars/);
  });

  test("the city rents seventeen percent while Honey’s claim stays off the dial", () => {
    const ticks = spec.filter(m => m.mark === "rule" && m.points.length === 2 && m.points[0][1] < 610);
    assert.equal(ticks.length, 100);
    assert.equal(ticks.filter(m => m.tint === "teal").length, 17);
    assert.equal(marks.lease.title, "17%");
    assert.match(marks.honey.locator, /synopsis/);
    assert.equal(marks["honey-contact"].line, "dotted");
    const ride = Object.values(events).filter(e => e.t <= events.pay.t);
    assert.equal(ride.length, 15);
    assert.ok(!ride.some(e => /Honey/.test(e.name + e.note)));
    assert.ok(events.pay.t < events.deposit.t && events.deposit.t < events.speech.t);
    assert.match(events.locked.note, /Honey/);
    assert.ok(events.patch.t < events.release.t && events.release.t < events.refusal.t);
    assert.match(events.centuries.locator, /Chapter 28 .*PT351/);
    assert.ok(events.launch.t < events.centuries.t);
    assert.match(marks.release.locator, /Chapter 26/);
  });
});

describe("Bee Speaker", () => {
  const { marks, events, links } = readings("Bee Speaker", "dogs-of-war-bee-speaker", "lift", "admin");

  test("the ordered lift and voluntary help are alternatives while the repair is certain", () => {
    assert.equal(marks.order.line, "dashed");
    assert.equal(marks.choice.line, "dashed");
    assert.equal(marks.doubt.line, "dashed");
    assert.ok(events.lift.t < events.order.t && events.order.t < events.scent.t);
    assert.equal(events.order.certainty, "inferred");
    assert.equal(events.suspicion.certainty, "inferred");
    assert.ok(events.admin.t < events.suspicion.t);
    assert.ok(!links.some(l => l.from === "suspicion"));
    assert.deepEqual(marks.lift.refs, [0]);
    assert.match(marks["mars-earth"].note, /Wells/);
    assert.deepEqual(marks["earth-mars"].refs, [1]);
    assert.equal(marks["earth-mars"].line, "dotted");
  });

  test("Tecumo’s story runs back to the signal and Deacon yields before the signal is lost", () => {
    assert.ok(events.overlook.t < events.signal.t && events.signal.t < events.interface.t);
    assert.ok(events.accuse.t < events.culprit.t && events.culprit.t < events.escape.t);
    assert.ok(events.threat.t < events.break.t && events.break.t < events.static.t);
    assert.ok(events.tribute.t < events.successor.t && events.earpiece.t < events.new.t);
    assert.match(events.new.locator, /Chapter 66 .*PT422/);
    assert.match(marks.kneel.note, /Bellman/);
  });

  test("the repeated eleven compares two units without predicting a survival rate", () => {
    assert.deepEqual([events.years.name, events.count.name], ["Eleven years", "Eleven pups"]);
    assert.match(events.years.note, /automatic/);
    assert.match(events.survival.note, /refrains/);
    assert.equal(links.find(l => l.from === "years").kind, "convergence");
  });
});
