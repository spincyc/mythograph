const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const companion = require("./companion");
const group = "broken-empire";
const index = items => Object.fromEntries(items.filter(i => i.id).map(i => [i.id, i]));

function verify(...views) {
  test("thumbnails fit and every scene and link has a passage", () => {
    for (const view of views) {
      assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
      const g = view.geography;
      const check = (claim, sources) => {
        assert.ok(claim.note && claim.locator && claim.refs.length, claim.id);
        for (const i of claim.refs) assert.match(sources[i], /^https:\/\//);
      };
      for (const item of [g.events, g.links, g.nodes, g.vignettes, g.spec?.filter(m => m.id)].flat().filter(Boolean)) {
        check(item, g.sources);
        if (g.events || g.spec) assert.equal(item.books.length, 1);
      }
      for (const book of view.books) {
        assert.ok(book.limits.length);
        for (const visit of book.routes.flatMap(r => r.visits || [])) {
          check(visit, book.sources);
          for (const { hash } of visit.links) {
            const [id, key, target] = hash.slice(1).split(/[?=]/);
            const other = views.find(v => v.id === id).geography;
            const mark = index(key === "event" ? other.events : other.spec)[target];
            assert.ok(mark.books.includes(book.title), hash);
          }
        }
      }
    }
  });
}

describe("The Broken Empire", () => {
  const [map, time, family, voices] = companion(group, group, "broken-empire-timeline", "broken-empire-kin", "broken-empire-voices");
  const [prince, king, emperor] = map.books.map(b => b.routes[0]);
  const marks = index(voices.geography.spec);
  const events = index(time.geography.events);
  verify(map, time, family, voices);

  test("Prince of Thorns · Jorg names the captive before the captive begins the title", () => {
    assert.deepEqual(prince.stops, ["Mabberton", "Lich Road", "The gibbet"]);
    assert.equal(prince.visits.at(-1).links[0].hash, "#broken-empire-voices?item=gomst");
    assert.deepEqual(voices.geography.spec.filter(m => m.from && m.books.includes("Prince of Thorns")).map(m => m.to),
      ["gomst", "prince", "captain"]);
    assert.match(marks.captain.note, /Makin/);
    assert.equal(events.name.t - events.thorn.t, 4);
    assert.equal(events.heir.t, 14);
    assert.match(marks.garrison.note, /Coddin/);
  });

  test("King of Thorns · the journal holds a plan, the box withholds Degran", () => {
    assert.deepEqual(king.stops, ["Chamber door", "A doorway", "Throne room"]);
    assert.match(marks.today.note, /cannot confirm the burial/);
    assert.equal(marks["box-memory"].line, "dashed");
    assert.match(marks.luntar.note, /Degran/);
    assert.equal(events.vigil.t, 18);
    assert.ok(events.pages.readingOrder < events.vigil.readingOrder);
    assert.equal(events.coast.certainty, "inferred");
    const { nodes, unions, edges } = family.geography;
    assert.ok(!nodes.some(n => n.id === "degran"));
    assert.deepEqual(unions.map(u => u.partners),
      [["mother", "olidan"], ["olidan", "sareth"], ["jorg", "miana"], ["makin", "nessa"]]);
    assert.ok(edges.some(e => e.kind === "kin" && e.from === "sareth" && e.to === "katherine"));
    assert.deepEqual(unions[0].children, ["will", "jorg"]);
    assert.deepEqual(unions[2].children, ["child"]);
    assert.deepEqual(unions[3].children, ["cerys"]);
  });

  test("Emperor of Thorns · the seven troops leave Makin free to bargain", () => {
    assert.deepEqual(["will", "west", "summons", "troops"].map(id => events[id].t), [8, 12, 16, 20]);
    assert.deepEqual(emperor.stops, ["Balcony", "Coddin’s room", "Courtyard"]);
    assert.equal(emperor.visits.at(-1).id, "guard/yard");
    assert.match(marks.troop.note, /350 guards/);
    assert.match(marks.seven.note, /seven votes/);
    assert.match(marks.makin.note, /Osser Gant/);
    assert.equal(marks["seven-makin"].line, "dashed");
    assert.deepEqual([events["old-vyene"].t, events.vyene.t], [15, 20]);
  });
});

describe("Road Brothers", () => {
  const [stories] = companion(group, "broken-empire-stories");
  verify(stories);
  test("the first ten leave four spaces, with one place for both Troy titles", () => {
    const cards = stories.geography.spec.filter(m => m.mark === "card");
    assert.equal(cards.length, 14);
    assert.deepEqual(cards.flatMap((c, i) => c.shape === "page" ? [i + 1] : []), [5, 10, 12, 14]);
    assert.deepEqual(cards.filter(c => c.name.includes("Troy")).map(c => c.id), ["troy"]);
    assert.equal(cards[9].title, "No Other Troy");
    assert.match(cards[9].name, /No Second Troy/);
    assert.match(cards[3].note, /reader identifies a village witch/);
    assert.match(cards[12].locator, /2015 position 10/);
  });
});

describe("Prince of Fools", () => {
  const [garden, time, kin] = companion(group, "broken-empire-garden", "broken-empire-garden-timeline", "broken-empire-garden-kin");
  verify(garden, time, kin);
  test("the hound prompts a memory, the barrel resumes the garden escape", () => {
    const route = garden.books[0].routes[0], events = index(time.geography.events);
    assert.deepEqual(route.stops.slice(-4), ["Rain barrel", "Shed roof", "Garden wall", "Kings Way"]);
    assert.equal(route.visits[2].links[0].hash, "#broken-empire-garden-timeline?event=cry");
    assert.deepEqual(time.geography.links.map(l => [l.from, l.to]),
      [["cry", "riders"], ["hero", "barrel"], ["rank", "naming"], ["saturnalia", "rebuke"], ["break", "split"]]);
    assert.match(events.trond.note, /Tuttugu/);
    assert.deepEqual(kin.geography.unions.map(u => u.children), [["emy", "children"]]);
    assert.equal(events.hero.narrativeRole, "flashback");
    assert.ok(events.hero.t < events.cry.t && events.hero.readingOrder > events.cry.readingOrder);
    assert.deepEqual(kin.geography.edges.filter(e => e.from === "father").map(e => e.to), ["martus", "darin", "jal"]);
    assert.ok(kin.geography.edges.some(e => e.from === "queen" && e.to === "father"));
  });
});

describe("The Liar’s Key", () => {
  const [vault] = companion(group, "broken-empire-vault");
  verify(vault);
  test("thirteen arches, one black, and a vertical fall through the hatch", () => {
    const route = vault.books[0].routes[0], p = vault.places.settlements;
    assert.equal(route.visits[1].id, "earth/hatch");
    assert.deepEqual(route.stops, ["Shaft", "Ceiling hatch", "Living soil"]);
    assert.equal(new Set(route.stops.map(k => p[k][0])).size, 1);
    assert.ok(p.Shaft[1] < p["Ceiling hatch"][1] && p["Ceiling hatch"][1] < p["Living soil"][1]);
    assert.equal(vault.geography.structures.filter(s => s.tint === "#addad7").length, 12);
    assert.equal(vault.geography.structures.filter(s => s.tint === "#22252b").length, 1);
  });
});

describe("The Wheel of Osheim", () => {
  const [map] = companion(group, "broken-empire-caravan");
  verify(map);
  test("Jalan sees the caravan in a valley between sand dunes", () => {
    const { coast, deserts, hills, ridges } = map.land;
    const [, y] = map.places.settlements["Meeting point"];
    assert.ok(deserts.length);
    assert.ok(hills.some(crest => crest.every(([, h]) => h < y)));
    assert.ok(hills.some(crest => crest.every(([, h]) => h > y)));
    assert.deepEqual(coast, []);
    assert.deepEqual(ridges, []);
    assert.match(map.books[0].routes[0].visits[0].note, /at least a hundred camels/);
  });
  test("one eastbound journey, two proposed stops and no mapped river", () => {
    const route = map.books[0].routes[0], p = map.places.settlements;
    const [x, y] = p["Meeting point"];
    assert.deepEqual(route.stops, ["Meeting point", "Eastward", "Night camp"]);
    assert.equal(route.visits[1].id, "malik/east");
    assert.ok(x < p.Eastward[0] && p.Eastward[0] < p["Night camp"][0]);
    assert.ok(map.places.titles.Oasis[0] < x && map.places.titles.Hamada[1] > y);
    assert.ok(map.places.titles["Three miles west"] && map.places.titles["Two days south"]);
    assert.deepEqual(map.land.rivers, []);
  });
});

describe("Solomon · first page", () => {
  const [view] = companion(group, "broken-empire-solomon");
  const marks = index(view.geography.spec);
  verify(view);
  test("six paragraphs of reflection precede the reported claim and threat", () => {
    const opening = ["rule", "comma", "heroes", "slopes", "books", "stamp", "yours"];
    assert.deepEqual(opening.map(id => marks[id].locator.split(" ").at(-1)), ["1", "2", "3", "4", "5", "6", "7"]);
    assert.match(marks.rule.note, /good reason/);
    assert.match(marks.yours.note, /no proof of parentage/);
    assert.match(marks.threat.note, /excerpt ends/);
    assert.deepEqual([marks.warning.from, marks.warning.to, marks.warning.line], ["yours", "threat", "dashed"]);
    assert.equal(marks.yours.locator, marks.threat.locator);
    assert.deepEqual(view.books[0].routes, []);
  });

  test("Makin’s exact turn of phrase opens under the arch", () => {
    const { loadReader, checkRoute } = require("./reader-route");
    checkRoute(loadReader(), view, "#broken-empire-solomon?item=yours", "yours");
  });
});
