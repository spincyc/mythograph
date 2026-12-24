const test = require("node:test");
const assert = require("node:assert/strict");
const { inventory, editorialReport, shelfCounts, reviewedMembers, joinDecisions, scripture } = require("../tools/inventory");
const mappings = require("../data/selection-identity.json");
const report = inventory();
const { rows, shelves, summary, works, bible, candidates, context } = report;

test("the editorial register covers all groups and does not register proposed works", () => {
  assert.deepEqual(summary.scopes, {
    live: { groups: 57, guides: 260, checks: 425, comparisons: 100, decisions: 337 },
    bible: { groups: 1, guides: 73, checks: 73, comparisons: 11, decisions: 1 },
    proposed: { groups: 177, guides: 361, checks: 885, comparisons: 212, decisions: 227 },
  });
  assert.equal(summary.groupOnly, 9);
  assert.equal(works.filter(w => w.scope === "proposed" && w.guides.length === 1).length, 125);
  assert.equal(works.flatMap(w => w.titles || []).length, 107);
  assert.equal(works.filter(w => w.checks.some(c => c.review)).length, 141);
  assert.equal(summary.changedFiles, 364);
  assert.deepEqual(summary.decisions, { correct: 289, retain: 116, qualify: 148, disputed: 12 });
  assert.deepEqual(works.filter(w => w.scope === "live").map(w => w.id).sort(), shelves.map(s => s.id).sort());
  assert.equal(shelves.filter(s => s.id !== s.worldId).length, 9);
});

test("decisions require the original check number within the right group and a matching locator", () => {
  const fixture = () => new Map([
    ["a", { checks: [{ at: "one" }, { at: "two" }] }],
    ["b", { checks: [{ at: "three" }] }],
  ]);
  const review = { id: "a", check: 1, at: "one", changes: [] };
  for (const damage of [{ id: "b" }, { check: 2 }, { check: 0 }, { id: "absent" }]) {
    assert.throws(() => joinDecisions(fixture(), [{ ...review, ...damage }]), /decision target/);
  }
  assert.throws(() => joinDecisions(fixture(), [review, review]), /Duplicate decision a\/1/);
});

test("Tobias follows the canon at 17 and check 40, preserving Douay verse keys", () => {
  assert.equal(bible.length, 73);
  assert.deepEqual(bible[16], { code: "TOB", name: "Tobias", check: 40, verses: ["TOB 9:3", "TOB 9:6"] });
  const one = [{ at: "Tobias · 9:3", verses: ["TOB 9:3"], lines: [1] }];
  assert.throws(() => scripture([{ code: "TOB", name: "Esther" }], one, ["TOB 9:3 ..."]), /Bible label/);
  assert.throws(() => scripture([bible[16]], one, ["TOB 9:30 ..."]), /Bad verse key/);
});

test("only the two abbey captions change shelf membership, preserving the Whorl's series", () => {
  // A drawn sheet may be added. None may be lost.
  assert.ok(summary.sheets >= 235, summary.sheets + " sheets");
  assert.deepEqual(summary.local, Object.fromEntries(Object.keys(summary.local).map(kind => [kind, rows.filter(row => row.kind === kind).length])));
  assert.deepEqual(summary.units, { book: 244, part: 46, season: 3, overview: 4 });
  assert.deepEqual([summary.oldManifest, summary.oldShelf, summary.newShelf], [297, 298, 297]);
  const membership = groups => Object.values(groups).map(g => g.members);
  for (const { id, before, after, oldBooks } of shelves) {
    assert.equal(Object.keys(after).length, oldBooks, id);
    const old = membership(before);
    if (id === "name-of-the-rose") {
      assert.deepEqual(after["id:name-of-the-rose/days-4-5"].members, ["name-of-the-rose/1", "name-of-the-rose-timeline/1"]);
      assert.deepEqual(old.splice(3), [["name-of-the-rose-timeline/1"]]);
      old[1].push("name-of-the-rose-timeline/1");
    }
    assert.deepEqual(membership(after), old, id);
  }
  const whorl = rows.filter(row => row.selection === "solar-cycle/return-to-the-whorl");
  assert.deepEqual(Object.fromEntries(whorl.map(row => [row.world, row.series])), {
    "solar-whorl": "The Book of the Short Sun · Whorl Arc",
    "solar-blue-green": "The Book of the Short Sun",
    "solar-cycle-timeline": "The Book of the Short Sun",
  });
  assert.equal(summary.reviewedMembers, 9);
  assert.equal(candidates.length, summary.unreviewed);
  assert.ok(candidates.length >= 350, candidates.length + " candidates");
  assert.ok(candidates.every(c => c.matches.length === 1));
  assert.ok(summary.multiple >= 60 && summary.multiple <= 76, summary.multiple + " shared matches");
  assert.equal(summary.context, context.length);
  assert.ok(context.length > 0);
  assert.ok(context.some(c => c.event === "me-mirror" && c.file.includes("silmarillion")));
  const inheritedTally = {};
  const rawGeographies = new Map();
  for (const item of report.inherited) {
    inheritedTally[item.table] = (inheritedTally[item.table] || 0) + 1;
    if (!rawGeographies.has(item.world)) {
      rawGeographies.set(item.world, require(`../data/${item.world}/geography.json`));
    }
    const target = rawGeographies.get(item.world)[item.table]?.[item.index];
    assert.ok(target && !(item.field in target), `${item.world}.${item.table}[${item.index}]`);
  }
  assert.deepEqual(summary.inherited, inheritedTally);
});

test("a duplicate assignment or stale caption cannot reuse a reviewed ID in the default collection", () => {
  const duplicate = structuredClone(mappings);
  duplicate[0].members.push(duplicate[1].members[0]);
  assert.throws(() => reviewedMembers(duplicate), /duplicate selection member/);
  const world = { id: "name-of-the-rose", title: "Example", books: [{ title: "A different book" }] };
  assert.throws(() => shelfCounts([world]), /Review changed selection/);
  assert.deepEqual(shelfCounts([world], false), { Example: { book: 1 } });
});

test("every old route retains its ordered members, singletons and later visits", () => {
  let routes = 0, visits = 0, singletons = 0, returningRoutes = 0, returnsCount = 0;
  for (const row of rows) {
    const raw = require("../" + row.file);
    assert.equal(raw.routes.length, row.routes.length);
    for (const [index, route] of raw.routes.entries()) {
      const { name, stops, members, visits: routeVisits } = route;
      const returns = stops.flatMap((stop, i) => stops.indexOf(stop) < i ? [i] : []);
      assert.deepEqual(row.routes[index], { name, stops, members, returns, ids: routeVisits?.map(v => v.id) }, row.file);
      routes++;
      visits += stops.length;
      if (stops.length === 1) singletons++;
      if (returns.length) {
        returningRoutes++;
        returnsCount += returns.length;
      }
    }
  }
  assert.equal(summary.routes, routes);
  assert.equal(summary.visits, visits);
  assert.equal(summary.singletons, singletons);
  assert.equal(summary.returningRoutes, returningRoutes);
  assert.equal(summary.returns, returnsCount);
  assert.ok(routes >= 8500 && visits >= 35000 && returningRoutes >= 1500 && returnsCount >= returningRoutes);
  const pages = rows.find(row => row.world === "piranesi").routes.find(r => r.name.includes("Torn Pages"));
  assert.deepEqual(pages.returns, [2]);
  assert.deepEqual(pages.ids, ["pages/departure", "pages/nest", "pages/return"]);
});

test("the private report links every dispute, group, reviewed identity and candidate to its own evidence", () => {
  const page = editorialReport(report);
  const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  const targets = new Set(ids);
  assert.equal(ids.length, targets.size);
  for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(targets.has(id), id);
  assert.equal(ids.filter(id => id.startsWith("dispute-")).length, 12);
  assert.equal(ids.filter(id => id.startsWith("group-")).length, 235);
  assert.equal(ids.filter(id => id.startsWith("check-")).length, 1383);
  assert.doesNotMatch(page, /<(?:script|link|img) [^>]*(?:src|href)=/);
  for (const work of works) {
    assert.ok(targets.has("group-" + work.id));
    for (const [index, item] of work.checks.entries()) {
      if (item.review?.decision !== "disputed") continue;
      const key = "dispute-" + work.id + "-" + (index + 1);
      const article = page.split('<article id="' + key + '">')[1].split("</article>")[0];
      const text = article.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">");
      assert.ok(text.includes(item.finding) && text.includes(item.review.resolution), key);
      for (const source of [...item.refs.map(n => work.sources[n - 1]), ...item.review.sources]) {
        assert.ok(text.includes(source.url ?? source.label) && text.includes(source.label), key);
      }
    }
  }
  const identities = page.split('<h2 id="identities">')[1].split('<h2 id="groups">')[0];
  for (const row of rows.filter(r => r.kind === "timeline")) {
    for (const n of row.checks) assert.ok(identities.includes(`href="#check-${row.collection}-${n}"`), row.file);
  }
  for (const { file } of candidates) assert.ok(identities.includes(file));
  assert.ok(identities.includes(candidates.length + " spatial candidates awaiting review"));
});

test("editorial text stays inert and source links require a web URL", () => {
  const fixture = { ...report, works: [structuredClone(works[0])] };
  const work = fixture.works[0];
  work.title = "<img src=x>";
  assert.match(editorialReport(fixture), /&lt;img src=x&gt;/);
  work.sources[work.checks[0].refs[0] - 1].url = "javascript:alert(1)";
  assert.throws(() => editorialReport(fixture), /Unsupported citation URL/);
});
