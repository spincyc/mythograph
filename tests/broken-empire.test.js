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
    assert.match(index(nodes).degran.locator, /28–31 March/);
    assert.match(index(nodes).degran.note, /stepbrother/);
    assert.deepEqual(unions[1].children, ["degran"]);
    assert.deepEqual(edges.filter(e => e.to === "merrith").map(e => e.from), ["sareth"]);
    assert.deepEqual(unions.map(u => u.partners),
      [["mother", "olidan"], ["olidan", "sareth"], ["jorg", "miana"], ["makin", "nessa"], ["katherine", "orrin"], ["coast", "grandmother"]]);
    assert.deepEqual(unions[5].children, ["mother", "robert"]);
    assert.deepEqual(edges.filter(e => e.from === "kalam").map(e => e.to), ["miana", "lolly"]);
    assert.ok(edges.some(e => e.kind === "kin" && e.from === "sareth" && e.to === "katherine"));
    assert.deepEqual(unions[0].children, ["will", "jorg"]);
    assert.deepEqual(unions[2].children, ["child"]);
    assert.deepEqual(unions[3].children, ["cerys"]);
  });

  test("The campaigns reach Honas, Halradra and Rigden Rock in the primary chapters", () => {
    const [prince, king] = map.books.map(b => b.routes);
    const at = (routes, place) => routes.flatMap(r => r.visits).find(v => v.place === place);
    assert.match(at(prince, "Honas slope").locator, /Prince 35/);
    assert.match(at(prince, "Portcullis").note, /Gorgoth/);
    assert.match(at(king, "Halradra").locator, /King 21/);
    assert.match(at(king, "Cantanlona").locator, /King 30/);
    assert.match(at(king, "High caves").note, /six pots/);
    assert.match(at(king, "Rigden Rock").note, /Egan/);
    assert.ok(events.honas.t < events.knife.t && events.knife.t < events.gog.t);
    assert.ok(events.snow.t < events.shot.t && events.shot.t < events.pages.t);
    assert.match(events.open.locator, /King of Thorns.*45/);
    assert.match(events.bride.note, /Orrin/);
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
  test("the public vote settles the crown, leaving Taproot’s count in doubt", () => {
    assert.match(marks.charcoal.note, /twenty-six if Makin/);
    assert.equal(marks["kenn-subtotal"].line, "dashed");
    assert.match(marks.subtotal.note, /cannot reconstruct/);
    assert.match(marks.assent.note, /Attar, Conquence and Scorron/);
    assert.match(events.assent.locator, /52/);
    assert.match(map.books[2].routes.at(-2).visits.at(-1).note, /Chella/);
  });

  test("the William at the gates is the younger emperor’s uncle", () => {
    const nodes = index(family.geography.nodes);
    assert.equal(nodes.child.name, "Little Will");
    assert.equal(events.recognition.name, nodes.will.name);
    assert.match(events.young.note, /six/);
    assert.match(events.model.locator, /54/);
    assert.match(map.books[2].routes.at(-1).visits.at(-1).note, /Fexler built a model/);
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
    assert.deepEqual(kin.geography.unions.map(u => u.children), [["emy", "children", "karl", "son"]]);
    assert.equal(events.hero.narrativeRole, "flashback");
    assert.ok(events.hero.t < events.cry.t && events.hero.readingOrder > events.cry.readingOrder);
    assert.deepEqual(kin.geography.edges.filter(e => e.from === "father").map(e => e.to), ["martus", "darin", "jal"]);
    assert.ok(kin.geography.edges.some(e => e.from === "queen" && e.to === "father"));
  });
  test("the strongroom precedes the reversal and Serah’s designation comes in the last volume", () => {
    const events = index(time.geography.events);
    assert.ok(events.son.t < events.pinch.t && events.pinch.t < events.spirits.t);
    const line = kin.books[0].routes.find(r => r.visits?.[0].id === "succession/roland");
    const choice = line.visits.find(v => v.place === "Serah");
    assert.match(choice.locator, /33/);
    assert.match(choice.note, /heir/);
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
  test("the key changes hands before Snorri enters Hel and again before Jalan follows", () => {
    const [echo, witch, mine] = vault.books[0].routes.slice(-3);
    assert.match(echo.visits[3].note, /cannot hold/);
    assert.match(witch.visits.at(-1).note, /Florence/);
    assert.deepEqual(mine.stops.slice(2), ["Kara’s keeping", "Snorri’s crossing", "The theft", "Threshold", "Hel"]);
    assert.deepEqual(mine.visits.map(v => v.id.split("-").at(-1)), ["1", "7", "3", "2", "4", "5", "6"]);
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
  test("a new caravan takes Jalan to the coast before the defence of Vermillion", () => {
    const [home, siege, wheel] = map.books[0].routes.slice(-3);
    assert.deepEqual(home.stops.slice(1, 4), ["Salt train", "Al-Aran", "Port French"]);
    assert.match(siege.visits.at(-2).note, /Appan Gate/);
    assert.match(wheel.visits.at(-1).note, /Serah/);
    assert.match(wheel.visits.at(-1).locator, /33/);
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
    assert.match(marks.ancient.locator, /commentary on paragraph 3/);
    assert.match(marks.speech.note, /dialogue/);
  });

  test("Makin’s exact turn of phrase opens under the arch", () => {
    const { loadReader, checkRoute } = require("./reader-route");
    checkRoute(loadReader(), view, "#broken-empire-solomon?item=yours", "yours");
  });
});
