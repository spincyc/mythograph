const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { lintCanon } = require("../tools/lint-canon");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { contains } = require("../atlas/render/base");
const companion = require("./companion");
const reading = require("../research/tchaikovsky/shadows-of-the-apt.json");
const byId = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
function checkViews(worlds) {
  assert.deepEqual(lintCanon({ worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]} }), []);
  for (const w of worlds) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    const g = w.geography;
    for (const claim of [...g.events || [], ...g.links || [], ...g.nodes || [], ...g.vignettes || [],
      ...(g.spec || []).filter(m => m.id)]) {
      assert.ok(claim.note && claim.locator && claim.refs.length, claim.id);
      for (const ref of claim.refs) assert.match(g.sources[ref], /^https:\/\//);
    }
  }
}

describe("Shadows of the Apt · novels", () => {
  const [land, time, kin, board] = companion("shadows-of-the-apt", "shadows-of-the-apt",
    "shadows-of-the-apt-timeline", "shadows-of-the-apt-kin", "shadows-of-the-apt-witnesses");
  const events = byId(time.geography.events);
  const claims = byId(board.geography.spec);
  const routes = land.books.map(b => b.routes[0]);
  const visits = byId(land.books.flatMap(b => b.routes.flatMap(r => r.visits)));

  test("Taki circles an inland lake, the Tidenfree sails the sea and the Jamail stays by Khanaphes", () => {
    const { coast, lakes, ridges, rivers } = land.land;
    const places = land.places.settlements;
    const lake = lakes.find(poly => contains(poly, ...places.Exalsee.slice(0,2)));
    assert.ok(lake && lake.every(([x,y]) => coast.some(poly => contains(poly,x,y))));
    for (const stop of routes[2].stops) assert.ok(contains(lake, ...places[stop].slice(0,2)), stop);
    assert.ok(![...coast,...lakes].some(poly => contains(poly, ...places["Meeting barge"].slice(0,2))));
    const [hx,hy] = places["The Hitch"];
    assert.ok(ridges.some(line => line.every(([,y]) => y<hy) && line[0][0]<hx && line.at(-1)[0]>hx));
    const [kx,ky] = places.Khanaphes;
    assert.ok(rivers.some(line => line.some(([x,y]) => Math.hypot(x-kx,y-ky)<55)));
    assert.ok(land.places.titles.Jamail);
  });

  test("Each novel opens its own scenes and every event address belongs to the right book", () => {
    checkViews([land,time,kin,board]);
    const titles = reading.books.slice(0,10).map(b => b.title);
    assert.deepEqual(land.books.map(b => b.title), titles);
    assert.deepEqual([...new Set(Object.values(claims).flatMap(m => m.books))].sort(), [...titles].sort());
    assert.equal(time.geography.scale.segments.length, 3);
    assert.ok(time.geography.chronology.refs.length);
    const endings = ["allies","credit","theft","treaty","motive","fleet","rival","standdown","slings","envoy"];
    for (const [i,title] of titles.entries()) {
      const rows = time.geography.events.filter(e => e.books.includes(title));
      assert.deepEqual(rows.map(e => e.name), time.books[i].routes[0].stops);
      assert.ok(rows.length >= 6);
      assert.equal(rows.at(-1).id,endings[i]);
      assert.match(rows.at(-1).locator,/PT[0-9]+/);
      const edition = time.geography.sources[rows.at(-1).refs[0]];
      assert.match(edition,/^https:\/\/books\.google\.com\/books\?id=/);
      for (const book of [land.books[i],kin.books[i]]) {
        assert.equal(book.title,title);
        assert.ok(book.routes.length);
        for (const route of book.routes) {
          assert.ok(route.note && route.refs.length);
          assert.ok(route.stops.length >= 3);
          assert.deepEqual(route.visits.map(v => v.place), route.stops);
          for (const visit of route.visits) {
            assert.ok(visit.note && visit.locator && visit.refs.length);
            if (/PT[0-9]+/.test(visit.locator)) {
              assert.ok(visit.refs.some(ref => book.sources[ref] === edition), visit.id);
            }
            for (const link of visit.links || []) {
              const match = link.hash.match(/^#shadows-of-the-apt-timeline\?event=([a-z-]+)$/);
              assert.deepEqual(events[match[1]].books,[title],link.hash);
            }
          }
        }
      }
    }
    for (const world of [land,kin]) {
      const paths = world.books.flatMap(b => b.routes);
      assert.equal(new Set(paths.map(r => JSON.stringify(r.stops))).size, paths.length);
      const ids = paths.flatMap(r => r.visits.map(v => v.id));
      assert.equal(new Set(ids).size, ids.length);
    }
  });

  test("A charge precedes the silence, and Marius still dissents upstairs", () => {
    assert.ok(events.blame.t < events.silence.t && events.silence.t < events.doubt.t);
    assert.match(claims.marius.locator, /upstairs/);
    assert.match(claims.stenwold.note, /ram.*no answering blast/);
    assert.equal(visits["escape/lookout"].links[0].hash,"#shadows-of-the-apt-timeline?event=silence");
    assert.match(claims.alvdan.note, /knows each voice.*undecided/);
  });

  test("A captain answers after landing, where the missing vessels have nobody to ask", () => {
    assert.ok(events.hulls.t < events.resistance.t && events.resistance.t < events.captain.t);
    assert.match(events.captain.note, /lands.*captain confirms.*enslaved/);
    assert.match(claims.vanished.locator, /PT28/);
    assert.match(claims.objection.locator, /PT178/);
    assert.deepEqual(routes[5].stops,["Collegium","Kanateris","Collegium","Meeting barge",
      "Hermatyre","Collegium","Hermatyre","Cathedra Edmir","Collegium","Collegium bay"]);
    assert.match(visits["trade/home"].locator,/PT186/);
    assert.match(visits["trade/raft"].locator,/PT216/);
    assert.deepEqual(land.books[5].routes[1].stops,["Tree line","Felyal","Arvandine"]);
    assert.ok(events.ambush.t < events.pretender.t && events.pretender.t < events.fleet.t);
  });

  test("The two inheritances at sea and the two branches of Alvric stay distinct", () => {
    const {edges,unions} = kin.geography;
    assert.deepEqual(unions.find(u => u.kind==="marriage").partners,["tomasso","wys"]);
    assert.ok(edges.some(e => e.from==="edmir" && e.to==="aradocles" && e.kind==="parent"));
    assert.ok(edges.some(e => e.from==="claeon" && e.to==="aradocles" && e.kind==="kin"));
    assert.ok(edges.some(e => e.from==="alvric" && e.to==="karrec" && e.kind==="ancestor"));
    const marriage=edges.find(e => e.from==="che" && e.to==="thalric");
    assert.equal(marriage.kind,"marriage");
    assert.ok(events.museum.t < events.rival.t);
    assert.match(marriage.note,/PT581/);
    assert.match(events.envoy.note,/husband Thalric.*Ambassador Messel/);
  });

  test("Stenwold’s ward refuses, his niece has no request yet, the Assembly later votes", () => {
    const {edges,unions} = kin.geography;
    assert.deepEqual(unions[0].partners, ["atryssa","tisamon"]);
    assert.deepEqual(unions[0].children, ["tynisa"]);
    assert.equal(unions[0].kind,"liaison");
    assert.deepEqual(edges.filter(e => e.from==="stenwold").map(e=>[e.to,e.kind]),[["tynisa","foster"],["che","kin"]]);
    assert.match(claims.ward.note,/refuses.*without promising/);
    assert.match(claims.unasked.note,/yet to ask/);
    assert.ok(events.terms.t < events.invitation.t && events.invitation.t < events.vote.t);
    assert.match(events.terms.note, /Stenwold proposes/);
    const crossing = land.passages.find(p => p.to==="Khanaphes");
    assert.equal(crossing.from,"Jamail delta");
    assert.match(crossing.break,/dredged channel/);
    assert.match(visits["mission/delta"].locator,/PT105–106/);
    assert.deepEqual(routes[4].stops.slice(1,7),["Solarno","Ostrander","Oasis","Porta Rabi","Jamail delta","Khanaphes"]);
    assert.match(land.passages.find(p => p.from==="Asta").break, /landing site is unknown/);
  });

  test("An offer and an apparent sky are separated from later arrivals", () => {
    assert.deepEqual(routes[6].stops,["Windlass","The Hitch","Suon Ren","Leose"]);
    assert.match(visits["ridge/hitch"].note,/offers a landing/);
    assert.match(visits["ridge/suon"].locator,/PT27–31/);
    assert.match(visits["ridge/suon"].note,/walks through Suon Ren/);
    assert.match(claims.comfort.note,/pursuer.*quietly/);
    assert.deepEqual(routes[7].stops,["Collegium","Helleron","Capitas"]);
    assert.equal(visits["magni/rewind"].links[0].hash,"#shadows-of-the-apt-timeline?event=rewind");
    assert.match(events.rewind.note,/in one go.*heavier-than-air/);
    assert.deepEqual(routes[8].stops,["Collegium","Forest camp","Forest fight","Clearing","Collegium"]);
    assert.match(events.sun.note,/Praeda/);
    assert.ok(events.breach.t < events.occupation.t && events.occupation.t < events.slings.t);
    assert.deepEqual(routes[9].stops,["Cave fire","Cave mouth","Priests’ tunnel","Last stand","Collegium"]);
    assert.match(land.passages.find(p => p.from==="Last stand").break,/No passage/);
    assert.match(events.lights.note,/lures/);
  });
});

describe("Spoils of War · fiction order", () => {
  const [spoils] = companion("shadows-of-the-apt", "shadows-of-the-apt-spoils");
  test("A diamond dates only the first story, and a later pair shares Gaved", () => {
    checkViews([spoils]);
    assert.deepEqual(spoils.books.map(b => b.title), ["Spoils of War"]);
    const marks = byId(spoils.geography.spec);
    const stories = Object.values(marks).filter(m=>m.id.startsWith("story-"));
    assert.deepEqual(stories.map(m=>m.name),reading.books[10].contents);
    assert.match(marks.crash.note,/478.*470 to 482/);
    assert.match(stories[2].locator,/story 3, p. 65/);
    assert.doesNotMatch(stories.slice(1).map(m=>m.note).join(" "), /470|478|482/);
    assert.deepEqual([marks.gaved.from,marks.gaved.to], ["story-8","story-10"]);
    assert.match(marks.early.note,/qualifies/);
  });
});

const { loadReader, checkRoute } = require("./reader-route");
describe("A Time for Grief · The Last Ironclad", () => {
  const [pit] = companion("shadows-of-the-apt", "shadows-of-the-apt-ironclad");
  const marks = byId(pit.geography.spec);
  test("Tasky stages the Seventh Army but Varmen gives his prisoners the name of the Sixth", () => {
    checkViews([pit]);
    assert.deepEqual(pit.books.map(b=>b.title), ["A Time for Grief"]);
    assert.match(marks.spectacle.note, /Seventh Army/);
    assert.match(marks.sixth.note, /None .* served in the Sixth/);
    assert.match(marks.stand.locator, /The Last Ironclad · pp. 22–23/);
  });
  test("The charge splits two cities and the Sarnesh can still regroup", () => {
    checkRoute(loadReader(), pit, "#shadows-of-the-apt-ironclad?item=strike", "strike");
    assert.match(marks.strike.note, /Sarnesh and Kessen.*towards its own/);
    assert.match(marks.strike.locator, /p. 20/);
    assert.match(pit.geography.sources[marks.strike.refs[0]], /the-last-ironclad\.pdf$/);
    assert.match(marks.regroup.note, /Sarnesh lock shields/);
  });
});

describe("For Love of Distant Shores · Cities of Silver", () => {
  const [lake] = companion("shadows-of-the-apt", "shadows-of-the-apt-limnia");
  const marks = byId(lake.geography.spec);
  test("The upright sphere holds air until the beetle rolls it over", () => {
    checkViews([lake]);
    assert.deepEqual(lake.books.map(b=>b.title), ["For Love of Distant Shores"]);
    assert.match(marks.opening.note, /Collier leaves it clear/);
    assert.match(marks.side.note, /Fosse suspects.*side and the water rushes in/);
    assert.match(marks.coat.note, /limbs are wet.*head and torso stay dry/);
  });
  test("Tarn identifies the breach and Fosse makes the comparison", () => {
    checkRoute(loadReader(), lake, "#shadows-of-the-apt-limnia?item=breach", "breach");
    assert.match(marks.breach.note, /Tarn says acid.*Fosse remembers.*she thinks/);
    assert.match(marks.breach.locator, /Cities of Silver · p. 26/);
    assert.match(lake.geography.sources[marks.breach.refs[0]], /phinagler-Cities-of-Silver\.pdf$/);
    assert.match(marks.refuge.note, /Tarn says a water spider/);
  });
});

describe("The Scent of Tears · Old Blood", () => {
  const [fire] = companion("shadows-of-the-apt", "shadows-of-the-apt-old-blood");
  const marks = byId(fire.geography.spec);
  test("The scent leads to two magicians but misses their third companion", () => {
    checkViews([fire]);
    assert.deepEqual(fire.books.map(b=>b.title), ["The Scent of Tears"]);
    assert.match(marks.opening.note, /Adrian Tchaikovsky.*Old Blood.*Keris McDonald/);
    assert.match(marks.scent.note, /Two women buy loot/);
    assert.match(marks.ruthan.note, /Ruthan Bartrer.*woman without magic/);
    assert.match(marks.lure.note, /wonders whether/);
  });
  test("Force brings Uctebri to the fire and Julaea’s name keeps him there", () => {
    checkRoute(loadReader(), fire, "#shadows-of-the-apt-old-blood?item=julaea", "julaea");
    assert.match(marks.shove.note, /something sharp.*shove/);
    assert.doesNotMatch(marks.shove.note, /crossbow/);
    assert.match(marks.julaea.note, /tells him her name.*more.*than Ruthan’s crossbow/);
    assert.match(marks.julaea.locator, /Old Blood · Kindle sample · locs. 126–139/);
    assert.equal(fire.geography.sources[marks.julaea.refs[0]], "https://read.amazon.com/kp/embed?asin=B07HHFDJDF");
  });
});
