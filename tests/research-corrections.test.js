const test = require("node:test");
const assert = require("node:assert/strict");

function timeline(id) {
  const root = `../data/${id}-timeline/`;
  const map = require(root + "map.json");
  const { events, sources } = require(root + map.geography);
  return {
    scene: Object.fromEntries(events.map(e => [e.id, e])),
    references: event => event.refs.map(i => sources[i]),
    books: map.books.map(path => require(root + path)),
  };
}

test("Odyssey XIX, XXI and XXIII give three different uses of the scar", () => {
  const { scene, books } = timeline("odyssey");
  const basin = scene["od-day39-scar"];
  const contest = scene["od-contest"];
  const bed = scene["od-bed"];
  assert.ok(basin.actors.includes("eurycleia") && basin.actors.includes("athena"));
  assert.ok(bed.actors.includes("eurycleia"));
  for (const herdsman of ["eumaeus", "philoetius"]) {
    assert.ok(!basin.actors.includes(herdsman));
    assert.ok(contest.actors.includes(herdsman));
    assert.ok(scene["od-day40-bow"].actors.includes(herdsman));
  }
  for (const book of [books[0], books[3]]) {
    const stops = name => book.routes.find(route => route.name === name).stops;
    assert.deepEqual(stops("Eurycleia"), [basin.name, bed.name]);
    assert.ok(stops("Athena").includes(basin.name));
    for (const name of ["Eumaeus", "Philoetius"]) {
      assert.ok(!stops(name).includes(basin.name));
      assert.ok(stops(name).includes(contest.name));
    }
  }
});

test("Lucia appears again in the rose and Bernard identifies her", () => {
  const { scene, references, books } = timeline("divine-comedy");
  const last = scene["dc-bernard"];
  const lucia = books[0].routes.find(r => r.name === "St. Lucia");
  assert.ok(last.actors.includes("st-lucia"));
  assert.deepEqual(lucia.stops.slice(-2), [scene["dc-lucia-gate"].name, last.name]);
  const canto = references(last).find(url => url.endsWith("#CantoIII.XXXII"));
  assert.ok(canto && lucia.refs.some(i => books[0].sources[i] === canto));
});

test("Guanyin is invoked in chapter 27 and the turtle infers the omission in 99", () => {
  const { scene, references, books } = timeline("journey-to-the-west");
  const banishment = scene["jttw-white-bone"];
  assert.ok(!banishment.actors.includes("guanyin"));
  const route = books[1].routes.find(r => r.name === "Guanyin Bodhisattva");
  assert.ok(!route.stops.includes(banishment.name));
  assert.ok(route.stops.includes("Red Boy’s Fire"));
  const crossing = scene["jttw-81st-trial"];
  const chapters = references(crossing).map(url => decodeURI(url));
  for (const n of ["049", "099"]) assert.ok(chapters.some(s => s.endsWith(n + "回")));
  assert.match(crossing.note, /hesitates in silence/);
  assert.doesNotMatch(JSON.stringify(require("../data/journey-to-the-west-hierarchy/geography.json")), /40%/);
});

test("Monte Cristo separates the rock, flagstone and chest, and the two signatures", () => {
  const { scene } = timeline("monte-cristo");
  assert.match(scene["mc-treasure-cave"].note, /twentieth rock.*round rock.*square flagstone.*second chamber/);
  assert.match(scene["mc-caderousse-slain"].note, /Danglars.*deposition.*Andrea Cavalcanti.*whisper/);
  assert.match(scene["mc-rome-carnival"].note, /23 February.*21 February/);
});

test("William opens the mirror while Adso holds the lamp, and Jorge later throws it", () => {
  const { scene } = timeline("name-of-the-rose");
  assert.match(scene["nr-d6-compline"].note, /holds the lamp while William presses q and r/);
  assert.match(scene["nr-d7-night2"].note, /Jorge snatches the lamp.*fire starts.*rest of the book/);
});

test("Rudy’s vision has its own age and Howth marks the proposal", () => {
  const { scene, books } = timeline("ulysses");
  assert.match(scene["ul-vision"].note, /eleven.*29 December 1893.*ten in June 1904/);
  const proposal = scene["ul-howth"];
  assert.match(proposal.name, /Proposal/);
  for (const book of books.filter(b => proposal.books.includes(b.title))) {
    assert.ok(book.routes[0].stops.includes(proposal.name), book.title);
  }
});

test("The final disappearance in Blood Meridian stays uncounted", () => {
  const { spec } = require("../data/blood-meridian-flow/geography.json");
  const end = spec.casualties.find(e => e.stage === "fort-griffin");
  assert.equal(end.kind, "vanished");
  assert.equal(end.delta, "?");
  assert.equal(spec.stages.find(s => s.id === end.stage).strength, undefined);
});

test("Bax reports the deed twice, while the final signature stays disputed", () => {
  const { byId } = require("../tools/kit/source").loadSourceGroup("sorcerers-house");
  const given = byId.events.get("sh-squat-deed"), explained = byId.events.get("sh-how-he-knew");
  assert.match(given.locator, /^Letter 2,/);
  assert.match(given.note, /Martha gives him the deed/);
  assert.match(explained.locator, /^Letter 34,/);
  assert.match(explained.note, /Martha owns that she gave him the house/);
  const last = byId.items.get("l44");
  assert.match(last.name, /Signed George/);
  assert.equal(byId.epistemic_threads.get("ep-letter44-twin-swap").certainty, "disputed");
  // The clues for either twin stand on the sheet, and the compiler finds only an empty cabinet.
  const { routes, sources } = require("../data/sorcerers-house-letters/book-01.json");
  const visit = id => routes.flatMap(r => r.visits).find(v => v.id === id);
  assert.match(visit("bax/hands").note, /one with each hand/);
  assert.match(visit("after/cabinet").note, /empty cabinet/);
  assert.ok(visit("after/cabinet").refs.some(i => /Compiler’s Note/.test(sources[i])));
});

test("The flood north of Culvern follows the earlier fighting at Silver Lake", () => {
  const flood = timeline("malazan").scene["mal-witness-1"];
  assert.deepEqual(flood.books, ["The God Is Not Willing"]);
  assert.match(flood.note, /rising seas.*Culvern.*Malazan marines/i);
});

test("Natural Selection and Blue Space agree about the first move", () => {
  const { routes } = require("../data/three-body-galaxy/gal-02.json");
  const report = name => routes.find(r => r.name === name).note;
  assert.match(report("Zhang Beihai"), /Ultimate Law acts first/);
  assert.match(report("Natural Selection"), /when Ultimate Law attacks/);
  assert.match(report("Blue Space"), /Survives Ultimate Law/);
});

test("Harker interviews the carriers while the boxes go to separate addresses", () => {
  const { routes } = require("../data/dracula/dracula.json");
  const harkerStops = routes.find(r => r.name === "Jonathan Harker").stops;
  assert.ok(!harkerStops.includes("Mile End") && !harkerStops.includes("Bermondsey"),
    "Harker does not escort the Mile End or Bermondsey boxes himself");
  const { items } = require("../sources/dracula/structures.json");
  const byId = id => items.find(i => i.id === id);
  assert.match(byId("box-carfax-29").title, /29/);
  assert.match(byId("box-piccadilly-9").title, /Bloxam.*5 \+ 4/);
  assert.match(byId("box-piccadilly-9").note, /eight boxes.*box #50 has vanished/i);
  assert.match(byId("box-mile-end-6").note, /Smollet.*six|6/i);
  assert.match(byId("box-bermondsey-6").note, /Smollet/i);
  const sweep = timeline("dracula").scene["ev-sweep-49"];
  assert.match(sweep.note, /Carfax \(29\).*Piccadilly \(8\).*Mile End \(6\).*Bermondsey \(6\)/);
});

test("Ahab's claim leaves the coin on the mast and the search for one son continues", () => {
  const { scene } = timeline("moby-dick");
  assert.match(scene["md-chase-day1"].note, /leaves the coin on the mast.*ten times/);
  assert.match(scene["md-gam8-rachel"].note, /two separated groups.*larger group first.*still missing/);
  assert.match(scene["md-epilogue"].note, /bowsman takes.*Ishmael replaces.*second day/);
});

test("Birth precedes Duncan's recovery, but Paul learns of the twins afterward", () => {
  const { scene } = timeline("dune");
  const birth = scene["twins-born-paul-exile"];
  assert.ok(birth.t < scene["hayt-awakens"].t && scene["hayt-awakens"].t < scene["scytale-hostage"].t);
  assert.match(birth.note, /After Hayt recovers.*Tandis.*Harah/);
  const family = JSON.stringify(require("../data/dune-genealogy/geography.json"));
  assert.doesNotMatch(family, /Leto II’s twins/);
});

test("The Halo project and the escape have different rosters", () => {
  const { routes } = require("../data/three-body-sol/tb-03.json");
  const project = routes.find(r => r.name === "Halo City / Curvature Drive Team");
  assert.ok(project.members.includes("Thomas Wade"));
  assert.equal(project.stops.at(-1), "Halo City");
  const escape = routes.filter(r => r.stops.includes("Curvature Propulsion Halo Track"));
  assert.deepEqual(escape.map(r => r.name).sort(), ["AA (Ai AA)", "Cheng Xin"]);
  for (const route of escape) assert.match(route.time, /Bunker Era Year 68/);
});

test("Tarman passes Cassarick before the transfer to Paragon at Trehaug", () => {
  const { routes } = require("../data/elderlings/fitzfool-03.json");
  const stops = name => routes.find(route => route.name === name).stops;
  const downriver = ["Kelsingra", "Cassarick", "Trehaug"];
  assert.deepEqual(stops("Tarman").slice(0, 3), downriver);
  assert.ok(!stops("Tarman").includes("Bingtown"));
  assert.deepEqual(stops("Paragon").slice(0, 2), ["Trehaug", "Bingtown"]);
  for (const name of ["FitzChivalry Farseer", "The Fool", "Perseverance", "Lant", "Spark"]) {
    assert.deepEqual(stops(name).slice(0, 4), [...downriver, "Bingtown"]);
  }
  assert.deepEqual(stops("Vivacia").slice(-2), ["Bingtown", "Trehaug"]);
});

test("Cerrick distinguishes Sefton’s morning ceremony from the feast Egg attends", () => {
  const { routes } = require("../data/asoiaf/dunk-02.json");
  assert.match(routes.find(r => r.name === "Septon Sefton").note, /marries Rohanne and Eustace/);
  const { scene, books } = timeline("asoiaf");
  const wedding = scene["asoiaf-webber"];
  const arc = books.find(b => b.title === "The Sworn Sword").routes[0];
  for (const record of [wedding, arc]) {
    assert.match(record.note, /Sefton married the couple that morning.*Egg attends the wedding feast/);
  }
});

test("Sengupta survives the shuttle landing and confronts Brüks on Earth", () => {
  const { routes } = require("../data/firefall/ff-02.json");
  const pilot = routes.find(r => r.name === "Rakshi Sengupta");
  assert.equal(pilot.stops.at(-1), "Earth");
  const { scene, references } = timeline("firefall");
  assert.match(scene.shuttle.note, /Sengupta/);
  assert.match(scene.pacific.note, /Sengupta.*confrontation follows the landing/);
  assert.ok(references(scene.pacific).some(url => url.includes("pg=PA314")));
});

test("Lamsar crosses the planes with Rackhir while Brut leads Tanelorn’s defence", () => {
  const { routes } = require("../data/elric/elric-05.json");
  const archer = routes.find(r => r.name === "Rackhir the Red Archer");
  const defender = routes.find(r => r.name === "Brut of Lashmar");
  assert.match(archer.note, /asks Lamsar/);
  assert.deepEqual(defender.stops, ["Tanelorn"]);
  assert.match(defender.note, /Brut leads the defence/);
  assert.match(timeline("elric").scene["el-gray-lords"].note, /Lamsar.*Brut leads/);
});
