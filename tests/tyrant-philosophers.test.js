const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const { plate } = require("../atlas/cartography");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const companion = require("./companion");
const group = "tyrant-philosophers";
const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const hits = (view, style, focusId) => indexed(plate({ ...view, assets: { font: "" } }, style, { dynamicView: { focusId } }).geom.hits);

function evidence(title, ...views) {
  const year = {
    "City of Last Chances": 2022, "House of Open Wounds": 2023, "Days of Shattered Faith": 2024,
    "Lives of Bitter Rain": 2025, "Pretenders to the Throne of God": 2026,
  }[title];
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
        // Every claim retains live evidence. Only a fully located passage from
        // this volume may supplement the linked sources.
        assert.match(g.sources[row.refs[0]], /^https:/);
        for (const ref of row.refs) {
          const source = g.sources[ref];
          if (source.startsWith("Adrian Tchaikovsky, ")) {
            assert.ok(source.startsWith("Adrian Tchaikovsky, " + title + " (Head of Zeus, " + year + "), "));
            assert.match(source, /, Ch\. [1-4], .+\.$/);
            assert.ok(row.refs.some(r => g.sources[r].startsWith("https://samples.overdrive.com/")
              || g.sources[r].endsWith("1st-chapter.pdf")));
          } else assert.match(source, /^https:/);
        }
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

function companionScenes(elevation, timeline, lastChapter, lastEvent) {
  test("The illustrated routes and the chronology follow the same passages through the closing chapter", () => {
    const reader = loadReader();
    const routes = timeline.books[0].routes.slice(1);
    const scenes = elevation.books[0].routes.slice(-routes.length);
    const added = routes.flatMap(r => r.visits);
    const events = timeline.geography.events.slice(-added.length);
    assert.equal(routes.length, 5);
    assert.equal(events.at(-1).id, lastEvent);
    assert.equal(events.at(-1).date, "Chapter " + lastChapter);
    assert.equal(new Set(added.map(v => v.locator)).size, added.length);
    const illustration = scenes.flatMap(r => r.visits);
    assert.equal(new Set(illustration.map(v => v.place)).size, added.length);
    for (const v of illustration) assert.deepEqual(elevation.places.settlements[v.place].slice(0, 2),
      require("../data/" + elevation.id + "/map.json").anchors[v.id.split("/")[1]]);
    for (const [index, route] of routes.entries()) {
      assert.equal(route.name, scenes[index].name);
      assert.equal(route.visits.length, index < 2 ? 6 : 9);
      assert.equal(new Set(scenes[index].stops).size, route.visits.length);
    }
    for (const [i, v] of scenes.flatMap(r => r.visits).entries()) {
      const e = events[i];
      assert.equal(v.id, added[i].id);
      assert.equal(v.locator, e.locator);
      assert.equal(added[i].locator, e.locator);
      assert.equal(v.place, added[i].label);
      assert.equal(v.note, e.note);
      assert.notEqual(added[i].note, v.note);
      for (const url of e.refs.map(r => timeline.geography.sources[r])) {
        if (!url.startsWith("https://books.google.com/")) continue;
        const p = new URL(url).searchParams;
        assert.ok(p.get("vq"));
        assert.match(p.get("pg"), /^PT[0-9]+$/);
        assert.ok(e.locator.includes(p.get("pg")));
      }
      assert.deepEqual(v.refs.map(r => elevation.geography.sources[r]), e.refs.map(r => timeline.geography.sources[r]));
      checkRoute(reader, timeline, v.links[0].hash, e.id);
    }
  });
}

describe("City of Last Chances", () => {
  const [house, gift, day] = companion(group, group, group + "-gift", group + "-timeline");
  evidence("City of Last Chances", house, gift, day);
  companionScenes(house, day, 49, "landlord");
  test("Lemya turns back, then the shrine offer precedes the opening of the Wood", () => {
    const e = indexed(day.geography.events);
    assert.ok(e.pavise.t < e.shield.t && e.shield.t < e.shrine.t && e.shrine.t < e.passage.t);
    assert.match(e.shield.locator, /PT440/);
    assert.match(e.shrine.locator, /PT510/);
    assert.match(e.passage.locator, /PT520/);
  });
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
  companionScenes(tent, time, 51, "free");
  test("A contract, a weapon and the terms given to guests have separate witnesses", () => {
    const e = indexed(time.geography.events);
    assert.match(e.letter.locator, /PT488, PT490/);
    assert.match(e.chain.locator, /PT504/);
    assert.match(e.toast.locator, /PT593/);
    assert.ok(e.bearer.t < e.defy.t && e.print.t < e.flight.t && e.flight.t < e.toast.t);
    assert.match(e.farewell.locator, /PT606/);
  });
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
    assert.match(m.protest.locator, /PT418/);
    assert.match(m.audience.locator, /PT471/);
    assert.match(m.rising.locator, /PT521/);
    assert.match(m.last.locator, /PT540/);
    assert.ok(m.last.refs.map(r => sources[r]).every(url => url.startsWith("https://books.google.com/")));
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

const { checkRoute, loadReader } = require("./reader-route");

describe("Days of Shattered Faith", () => {
  const [gate, fees, sequence] = companion(group, group + "-gate", group + "-gate-pay", group + "-gate-timeline");
  evidence("Days of Shattered Faith", gate, fees, sequence);
  companionScenes(gate, sequence, 50, "sea");
  test("Two chapters intervene between the challenge and the offering at sea", () => {
    const e = indexed(sequence.geography.events);
    assert.deepEqual([e.word, e.escortjars, e.boarding, e.wagon, e.sea].map(r => r.date),
      [47, 48, 48, 49, 50].map(n => "Chapter " + n));
    assert.match(e.boarding.locator, /PT556/);
    assert.match(e.wagon.locator, /PT570/);
    assert.match(e.sea.locator, /PT576/);
    assert.ok(e.word.t < e.boarding.t && e.boarding.t < e.wagon.t && e.wagon.t < e.sea.t);
  });
  test("The transfer ends at the threshold and the explanation follows at home", () => {
    const [escort] = gate.books[0].routes;
    assert.deepEqual(escort.stops, ["Coregan’s cellar", "Sand Lanes", "Prison threshold"]);
    const last = escort.visits.at(-1);
    assert.equal(last.id, "gil/free");
    const reader = loadReader();
    assert.equal(reader.findVisit(gate, last.id).index, 2);
    checkRoute(reader, sequence, last.links[0].hash, "free");
    checkRoute(reader, fees, last.links[1].hash, "doors");
    const e = indexed(sequence.geography.events);
    assert.ok(e.refuse.t < e.duty.t && e.duty.t < e.arrest.t);
    assert.equal(sequence.passages[0].from, e.arrest.name);
    assert.equal(sequence.passages[0].to, e.cellar.name);
    assert.ok(e.meet.t < e.free.t && e.free.t < e.account.t);
    assert.match(e.account.locator, /Gil Behind Bars/);
  });
  test("The promise and the watch have separate counts", () => {
    const m = indexed(fees.geography.spec);
    assert.match(m.promise.note, /promise/);
    assert.equal(m.fifty.title, "50 shillings");
    assert.equal(m.ten.title, "10 shillings");
    assert.match(m.ten.note, /until dawn/);
    const circles = fees.geography.spec.filter(mark => mark.mark === "shape" && mark.fill !== "paper");
    assert.equal(circles.filter(mark => mark.tint === "gold").length, 50);
    assert.equal(circles.filter(mark => mark.tint === "teal").length, 10);
    for (const style of Object.keys(fees.styles)) {
      const on = hits(fees, style, "fifty");
      assert.ok(on.fifty.relatedIds.includes("ten"));
      assert.equal(on.fifty.locator, "Gil Behind Bars · first count");
      assert.deepEqual(on.fifty.refs, [0]);
    }
    checkRoute(loadReader(), fees, "#tyrant-philosophers-gate-pay?item=fifty", "fifty");
  });
});

describe("Lives of Bitter Rain", () => {
  const [hall, sequence] = companion(group, group + "-window", group + "-window-timeline");
  evidence("Lives of Bitter Rain", hall, sequence);
  companionScenes(hall, sequence, 10, "future");
  test("The first return to Jarokir predates the review of postings", () => {
    const e = indexed(sequence.geography.events);
    assert.match(e.file.locator, /PT36/);
    assert.match(e.port.locator, /PT41/);
    assert.match(e.general.locator, /PT71/);
    assert.match(e.record.locator, /PT81/);
    assert.ok(e.port.t < e.general.t && e.general.t < e.record.t && e.record.t < e.badge.t);
  });
  test("The fire enters through the door and Angilly gets out through the window", () => {
    const [child, fire] = hall.books[0].routes;
    assert.deepEqual(fire.stops, ["Only door", "Nearest table"]);
    assert.deepEqual(child.stops, ["Class table", "Table by the wall", "High window", "Outside in the mud"]);
    const reader = loadReader();
    const gap = reader.findVisit(hall, "angilly/gap");
    assert.equal(gap.route, child);
    assert.equal(gap.index, 2);
    checkRoute(reader, sequence, child.visits[gap.index].links[0].hash, "latch");
  });
  test("The bell is heard too late and the next child belongs to a look ahead", () => {
    const e = indexed(sequence.geography.events);
    assert.ok(e.lost.t < e.handle.t && e.flames.t < e.toll.t);
    assert.ok(e.latch.t < e.next.t && e.next.t < e.mud.t);
    assert.equal(e.next.locator, "A Fire out of Season · ¶ 26");
    assert.match(e.next.note, /later in the infirmary/);
    assert.equal(e.next.kind, "revelation");
    checkRoute(loadReader(), sequence, "#tyrant-philosophers-window-timeline?event=next", "next");
  });
});
