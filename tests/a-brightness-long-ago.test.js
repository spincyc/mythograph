const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, time, kin, stairs] = require("./companion")(
  "a-brightness-long-ago", "a-brightness-long-ago", "a-brightness-long-ago-timeline",
  "a-brightness-long-ago-kin", "a-brightness-long-ago-stairs",
);
const indexed = rows => Object.fromEntries(rows.filter(r => r.id).map(r => [r.id, r]));
const events = indexed(time.geography.events);
const marks = indexed(stairs.geography.spec);
const routes = map.books[0].routes;
const [danio] = routes;
const visits = routes.flatMap(r => r.visits);
const branches = kin.books[0].routes.flatMap(r => r.visits || []);
const step = id => visits.find(v => v.id === id);
const chapters = "I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII".split(" ");
const scene = /^Chapter ([IVX]+) · (\S.*)$/;

test("Danio takes the court post. Alviso’s bookshop remains a possibility", () => {
  assert.deepEqual(danio.stops, ["Seressa", "Avegna", "Mylasia", "Palace stairs"]);
  const cuts = map.passages.filter(p => !p.names && danio.stops.includes(p.from) && danio.stops.includes(p.to));
  assert.deepEqual(cuts.map(p => [p.from, p.to]), danio.stops.slice(1).map((to, i) => [danio.stops[i], to]));
  assert.ok(cuts.every(p => p.directed && p.break && !p.via && !p.mode));
  assert.match(events.service.note, /Only in imagination/);
  assert.ok(events.cleric.t < events.school.t && events.school.t < events.guarino.t);
  assert.ok(events.stories.t < events.service.t && events.stories.order > events.service.order);
});

test("Adria sees a servant at the very moment Danio thinks himself unseen", () => {
  const wine = danio.visits.at(-1);
  assert.equal(wine.id, "danio/wine");
  assert.deepEqual(wine.links.map(l => l.hash), [
    "#a-brightness-long-ago-stairs?item=servant", "#a-brightness-long-ago-timeline?event=outline",
  ]);
  assert.equal(events.recognition.t, events.outline.t);
  assert.ok(events.recognition.order < events.execution.order && events.execution.order < events.outline.order);
  assert.ok(events.execution.t > events.outline.t && events.pause.t > events.execution.t);
  assert.equal(marks.missed.line, "dashed");
  assert.equal(marks["missed-outline"].to, "outline");
  assert.equal(marks["outline-servant"].to, "servant");
  assert.equal(marks.servant.locator, "Chapter I · unit 49");
  assert.equal(marks.servant.title, "A servant");
  assert.equal(marks["adria-name"].title, "Adria Ripoli");
  assert.equal(marks["outline-wine"].line, "dashed");
  assert.equal(marks.wine.line, "dashed");
});

test("Danio’s parents, cousin and patrons have distinct ties. Folco is Adria’s uncle", () => {
  const { edges, unions } = kin.geography;
  const kind = (from, to) => edges.find(e => e.from === from && e.to === to)?.kind;
  assert.deepEqual(unions.map(u => [u.partners, u.kind, u.children || []]), [
    [["corinna", "arimanno"], "marriage", ["adria", "ripoli-sons"]],
    [["caterina", "folco"], "marriage", []],
    [["wife", "teobaldo"], "marriage", ["trussio"]],
    [["teobaldo", "ginevra"], "marriage", ["sons"]],
    [["first-wife", "danio"], "marriage", ["daughter", "child"]],
    [["danio", "second-wife"], "marriage", []],
    [["nardo", "trussio"], "liaison", []],
    [["antenami", "jelena"], "liaison", []],
  ]);
  assert.match(unions.find(u => u.id === "second").note, /liaison.*Chapter XIV.*marriage.*Chapter XVI/);
  assert.equal(kind("uberto", "boy"), "parent");
  assert.equal(kind("erigio", "leonora"), "parent");
  assert.equal(kind("arimanno", "caterina"), "kin");
  assert.equal(kind("predecessor", "folco"), "parent");
  assert.equal(kind("folco", "teobaldo"), "bond");
  assert.equal(kind("piero", "scarsone"), "kin");
  assert.equal(kind("piero", "versano"), "parent");
  assert.equal(kind("piero", "antenami"), "parent");
  assert.deepEqual(edges.filter(e => e.kind === "parent" && e.to === "danio").map(e => e.from), ["tailor", "mother"]);
  assert.equal(kind("alviso", "danio"), "kin");
  assert.equal(kind("folco", "adria"), "kin");
  assert.equal(kind("morani", "children"), "parent");
  assert.equal(kind("morani", "danio"), "bond");
  assert.equal(kind("guarino", "danio"), "bond");
  assert.equal(kind("danio", "adria"), "bond");
  assert.equal(kind("adria", "danio"), undefined);
});

test("The rope misdirects pursuit. Adria goes back for cloth, then for light", () => {
  const wounded = routes.find(r => r.visits[0].id === "wounded/entry");
  assert.deepEqual(wounded.stops, [
    "Count’s door", "Carpet", "Fireside", "Carpet", "Shutters", "Carpet", "Inner door",
    "Bedposts", "Lion panel", "Table lamp", "Lion panel", "Hidden stair",
  ]);
  assert.match(map.passages.find(p => p.from === "Shutters" && p.to === "City square").break, /deception/);
  for (const route of routes) {
    for (let i = 1; i < route.stops.length; i++) {
      const legs = map.passages.filter(p => p.from === route.stops[i - 1] && p.to === route.stops[i]);
      const selected = legs.find(p => p.names?.includes(route.name)) || legs.find(p => !p.names);
      assert.ok(selected?.directed, route.name);
      if (selected.break) {
        if (route.time === "Chapter I") assert.match(selected.break, /^Chapter I(?:,| · )/);
        else assert.ok(selected.break.startsWith(route.visits[i].locator + " · "));
        assert.ok(!selected.via && !selected.mode);
      } else {
        assert.ok(selected.via.length);
        const sailing = ["embassy/anchor", "embassy/harbour"].includes(route.visits[i].id);
        assert.equal(selected.mode, sailing ? "sea" : "land");
      }
    }
  }
});

test("The late return to the school explains recognition, not mutual acquaintance", () => {
  assert.ok(events.steps.order < events.garden.order && events.garden.t < events.recognition.t);
  assert.ok(events.name.order > events.alias.order && events.name.t < events.alias.t);
  assert.equal(events.alias.t, events.contrast.t);
  assert.equal(marks["adria-name-garden"].to, "garden");
  assert.equal(marks["servant-again"].to, "again");
  const links = time.geography.links.map(e => [e.from, e.to, e.kind].join("/"));
  for (const key of ["recognition/outline/convergence", "steps/garden/time-jump", "name/contrast/causal",
    "farm/alias/causal", "wound/dressing/causal"]) assert.ok(links.includes(key));
});

test("Each stop cites the excerpt, longer preview, cast or a named scene in the translated edition", () => {
  const title = "A Brightness Long Ago";
  for (const view of [map, time, kin, stairs]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
    assert.match(view.geography.sources[0], /penguinrandomhouseretail\.com\/book\/\?isbn=9780451472991$/);
    assert.deepEqual(view.books[0].sources, view.geography.sources);
    assert.match(view.geography.sources[1], /everand\.com\/book\/769201134\/A-Brightness-Long-Ago$/);
    const leaves = view.geography.sources.slice(2, 7).map(url => new URL(url).searchParams.get("pPageID"));
    assert.deepEqual(leaves, view === stairs ? ["15", "16", "17"] : ["15", "16", "17", "12", "13"]);
    if (view === stairs) {
      assert.equal(view.geography.sources.length, 5);
    } else {
      assert.match(view.geography.sources[7], /^Guy Gavriel Kay, Блеск минувших дней .*Ibragimova, AST, 2021, ISBN 978-5-17-135648-4, Chapters I–XVII$/);
      assert.deepEqual(view.geography.sources.slice(8), ["https://brightweavings.com/danica-and-leonora/"]);
      assert.match(view.books[0].limits, /transcription.*Russian translation/);
    }
  }
  const people = indexed(kin.geography.nodes);
  const original = [
    ...danio.visits, ...kin.geography.vignettes,
    time.geography.links.find(l => l.from === "recognition" && l.to === "outline"),
    ...["tailor", "mother", "folco", "alviso", "danio", "adria", "guarino", "morani", "children"].map(id => people[id]),
    ...["pause", "death", "cleric", "farewell", "school", "guarino", "service", "stories", "wine",
      "recognition", "silence", "execution", "outline"].map(id => events[id]),
    ...Object.values(marks).filter(m => !["garden", "adria-name-garden", "again", "servant-again"].includes(m.id)),
  ];
  const alsoListed = { danio: [0, 2], adria: [0, 2], guarino: [0, 3], folco: [0, 3] };
  for (const item of original) {
    assert.match(item.locator, /^Chapter I · units? \d+/);
    assert.deepEqual(item.refs, people[item.id] === item ? alsoListed[item.id] || [0] : [0]);
  }
  assert.equal(new Set(visits.map(v => v.id)).size, visits.length);
  assert.equal(new Set(branches.map(v => v.id)).size, branches.length);
  for (const item of [...visits, ...branches, ...kin.geography.nodes, ...kin.geography.vignettes, ...Object.values(events),
    ...time.geography.links, ...Object.values(marks)]) {
    assert.ok(item.note);
    if (item.refs[0] === 0) assert.match(item.locator, /^Chapter I · units? \d+/);
    else if (item.refs[0] === 1) assert.match(item.locator, /^Chapter I · \S/);
    else if (item.refs[0] === 7) {
      const match = scene.exec(item.locator);
      assert.ok(match && chapters.includes(match[1]), item.locator);
      assert.deepEqual(item.refs, item.note.includes("Leonora") || item.id === "leonora" ? [7, 8] : [7]);
    } else {
      assert.ok([2, 3, 4].includes(item.refs[0]));
      assert.match(item.locator, /^Principal Characters · In /);
    }
  }
  for (const event of [...time.geography.events, ...time.geography.links]) assert.deepEqual(event.books, [title]);
  for (const { links } of visits) for (const link of links) {
    const [sheet, kind, id] = link.hash.slice(1).split(/[?=]/);
    assert.equal(sheet, kind === "event" ? time.id : stairs.id);
    assert.ok((kind === "event" ? events : marks)[id]);
  }
});

test("The landing, low gate and flight along the river belong to different accounts", () => {
  assert.deepEqual(routes.find(r => r.visits[0].id === "escape/recital").stops.slice(-5),
    ["Lion panel", "Hidden stair", "Low gate", "Olive grove", "Jelena’s house"]);
  assert.match(step("escape/exit").locator, /^Chapter II · Coppo/);
  assert.match(step("return/horse").locator, /^Chapter IV/);
  assert.ok(events.steps.order < events.garden.order && events.garden.order < events.descent.order);
  assert.ok(events.gate.order > events.grove.order && events.gate.t < events.grove.t);
  assert.ok(events.back.order > events.burial.order && events.back.t < events.merchant.t);
  assert.equal(events.execution.t, events.crowd.t);
  assert.match(events.crowd.note, /crowd kill Morani/);
  assert.notEqual(events.merchant.t, events.novarro.t);
});

test("Adria places second and the shoemaker profits from a place ticket", () => {
  assert.match(events.second.note, /riderless horse wins.*second/);
  assert.equal(events.second.t, events.ticket.t);
  assert.match(events.ticket.note, /blue.*green.*first three/);
  const wager = branches.filter(v => v.id.startsWith("wager/"));
  assert.deepEqual(wager.map(v => v.place), ["Mina Sacchetti", "Carderio", "Adria Ripoli", "Carderio", "Leora"]);
  assert.ok(wager.every(v => v.locator.startsWith("Chapter VII · ")));
  assert.match(events.books.note, /half of Alviso/);
  assert.ok(events.teacher.t < events.books.t && events.books.t < events.envoy.t);
});

test("The last stand precedes the bells and the letter resolves the family accusation", () => {
  const { links, events: rows } = time.geography;
  assert.deepEqual([...new Set(rows.map(e => scene.exec(e.locator)[1]))], chapters);
  assert.ok(events.breach.t < events.bells.t && events.breach.order > events.cousin.order);
  assert.ok(events.oath.t < events.school.t && events.oath.order > events.second.order);
  assert.ok(events.loss.t < events.grief.t && events.grief.t < events.dagger.t);
  assert.equal(events.pause.t, events.council.t);
  assert.equal(rows.at(-1).id, "council");
  assert.match(events.protection.note, /admits the lie.*Vaneta.*widow/);
  assert.match(events.sons.note, /marriage rumour/);
  for (const [from, to, kind] of [["bells", "last-ship", "time-jump"], ["dagger", "cousin", "causal"],
    ["copies", "protection", "causal"], ["kick", "second", "causal"]]) {
    assert.ok(links.some(l => l.from === from && l.to === to && l.kind === kind));
  }
  assert.equal(step("dispatch/mission").place, "Dubrava");
  assert.match(map.passages.find(p => p.to === "Dubrava").break, /mission lies ahead/);
  assert.equal(step("cleric/walls").place, "Sarantium");
  assert.equal(step("remedy/east").place, "Sauradian village");
});
