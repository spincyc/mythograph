const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const companion = require("./companion");
const group = "tyrant-philosophers";
const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const hits = (view, style, focusId) => indexed(plate({ ...view, assets: { font: "" } }, style, { dynamicView: { focusId } }).geom.hits);

function evidence(title, ...views) {
  test("The locators, source numbers and addresses agree in every view", () => {
    const sets = indexed(views);
    for (const view of views) {
      const g = view.geography;
      assert.equal(view.title, title);
      assert.deepEqual(view.books.map(b => b.title), [title]);
      assert.ok(view.books[0].limits);
      assert.deepEqual(view.books[0].sources, g.sources);
      assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
      const visits = view.books[0].routes.flatMap(r => r.visits || []);
      const events = [...(g.events || []), ...(g.links || [])];
      for (const row of events) assert.deepEqual(row.books, [title]);
      for (const row of [...events, ...visits, ...(g.spec || []).filter(m => m.id)]) {
        assert.ok(row.note && row.locator && row.refs.length);
        for (const ref of row.refs) assert.match(g.sources[ref], /^https:/);
      }
      for (const { hash } of visits.flatMap(v => v.links)) {
        const [id, key, target] = hash.slice(1).split(/[?=]/);
        const to = sets[id].geography;
        assert.ok(indexed(key === "event" ? to.events : to.spec)[target]?.note, hash);
      }
      if (g.chart === "timeline") {
        assert.deepEqual(g.chronology.refs, [0]);
        assert.equal(g.scale.unit, "passage");
        assert.deepEqual(view.books[0].routes[0].stops, g.events.map(e => e.name));
      }
    }
  });
}

describe("City of Last Chances", () => {
  const [house, gift, day] = companion(group, group, group + "-gift", group + "-timeline");
  evidence("City of Last Chances", house, gift, day);
  test("The student’s gift goes to the fire and the personal blessing goes to her", () => {
    const [cloth, yasnic] = house.books[0].routes;
    assert.deepEqual(cloth.stops, ["Student’s room", "Common room", "Back yard"]);
    assert.equal(cloth.visits.at(-1).id, "cloth/fire");
    assert.equal(cloth.visits.at(-1).links[1].hash, "#tyrant-philosophers-gift?item=ash");
    assert.deepEqual(yasnic.stops, ["Yasnic’s room", "Common room"]);
    const m = indexed(gift.geography.spec);
    assert.equal(m["blessing-student"].from, "blessing");
    assert.match(m.blessing.title, /Yasnic/);
    assert.equal(m["priest-ash"].to, "ash");
    for (const style of Object.keys(gift.styles)) {
      assert.equal(hits(gift, style)["own-swap"], undefined);
      const on = hits(gift, style, "own");
      assert.ok(on.own.relatedIds.includes("swap"));
      assert.ok(!on.own.relatedIds.includes("ash"));
      assert.ok(on.priest.relatedIds.includes("ash"));
    }
  });
  test("The cut falls on page five and the news reaches the street after the sacrifice", () => {
    const e = indexed(day.geography.events);
    assert.equal(day.passages[0].to, e.return.name);
    assert.match(day.passages[0].break, /p. 5/);
    assert.ok(e.heard.t < e.return.t && e.return.t < e.endeavour.t);
    assert.ok(e.refuse.t < e.bless.t && e.bless.t < e.gift.t);
    assert.ok(e.gift.t < e.alarm.t && e.alarm.t < e.ash.t && e.ash.t < e.news.t);
  });
});

describe("House of Open Wounds", () => {
  const [tent, voices, time] = companion(group, group + "-tent", group + "-tent-voices", group + "-tent-timeline");
  evidence("House of Open Wounds", tent, voices, time);
  test("The signal sends the silent man inside and another patient goes to the pipe", () => {
    const [silent, orderly, gut] = tent.books[0].routes;
    assert.equal(silent.visits.at(-1).id, "ribs/inside");
    assert.equal(silent.stops.at(-1), "Saw and tongs");
    assert.equal(orderly.stops.at(-1), "The Butcher’s ear");
    assert.equal(gut.stops.at(-1), "Pipe corner");
    assert.equal(silent.visits.at(-1).links[0].hash, "#tyrant-philosophers-tent-timeline?event=inward");
    const e = indexed(time.geography.events);
    assert.ok(e.brief.t < e.ribs.t && e.ribs.t < e.inward.t && e.inward.t < e.gut.t);
    assert.ok(e.pipe.t < e.allowed.t);
    assert.match(e.incoming.note, /heading back/);
    for (const style of Object.keys(voices.styles)) {
      const on = hits(voices, style, "ribs");
      assert.equal(on.ribs.meta.clickPatch.focusId, "ribs");
      assert.ok(on.ribs.relatedIds.includes("inward"));
      assert.ok(!on.ribs.relatedIds.includes("pipe"));
      assert.ok(on.hand.relatedIds.includes("phial"));
      assert.ok(on.pelvis.relatedIds.includes("flask"));
    }
  });
});

describe("Pretenders to the Throne of God", () => {
  const [siege] = companion(group, group + "-siege");
  evidence("Pretenders to the Throne of God", siege);
  test("Pal spans the siege and Kiffel’s crossing leaves her office intact", () => {
    const m = indexed(siege.geography.spec);
    const { sources } = siege.geography;
    assert.match(sources[m.camp.refs[0]], /pg=PT31/);
    assert.match(sources[m.niev.refs[0]], /pg=PT41/);
    assert.deepEqual(m.kiffel.refs, [1, 2]);
    assert.match(sources[m.easy.refs[0]], /pdf#page=33/);
    assert.match(sources[m.uneasy.refs[0]], /bloomsbury.com\/us/);
    for (const style of Object.keys(siege.styles)) {
      const pal = hits(siege, style, "pal").pal;
      assert.equal(pal.meta.clickPatch.focusId, "pal");
      assert.ok(["renegades", "army"].every(id => pal.relatedIds.includes(id)));
      const champion = hits(siege, style, "kiffel").kiffel;
      assert.equal(champion.meta.clickPatch.focusId, "kiffel");
      assert.match(champion.note, /city champion/);
      assert.ok(["camp", "niev"].every(id => champion.relatedIds.includes(id)));
      assert.ok(!champion.relatedIds.includes("army"));
    }
  });
});
