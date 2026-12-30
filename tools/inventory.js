// Packaging uses the same shelf identities and source register as the editorial report.
const fs = require("node:fs");
const path = require("node:path");
const { discoverMaps } = require("../engine/spec");
const mappings = require("../data/selection-identity.json");

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function unique(rows, key, label) {
  const index = new Map();
  for (const row of rows) {
    const id = key(row);
    check(id && !index.has(id), "Missing or duplicate " + label + " " + id);
    index.set(id, row);
  }
  return index;
}

function reviewedMembers(groups) {
  unique(groups, row => row.id, "selection");
  const members = groups.flatMap(({ id, unit, members }) => members.map(row => ({ ...row, id, unit })));
  return unique(members, row => row.world + "/" + row.index, "selection member");
}

const reviewed = reviewedMembers(mappings);

function assignment(world, index) {
  const row = reviewed.get(world.id + "/" + index);
  if (row) {
    const book = world.books[index];
    check(book.title === row.title && book.series === row.series && (book.unit || "book") === row.unit,
      "Review changed selection " + row.id + " on " + world.id);
  }
  return row;
}

// Keep the legacy title grouping for unreviewed rows and custom specs.
// Prefixes keep a local title from colliding with a reviewed ID.
function shelfIndex(worlds, useReviewed) {
  const shelves = new Map();
  const byReviewedTitle = new Map();
  if (useReviewed) {
    const titleByWorld = new Map(worlds.map(w => [w.id, w.title]));
    for (const group of mappings) {
      for (const m of group.members) {
        const col = titleByWorld.get(m.world);
        if (!col) continue;
        const k = col + "\0" + m.title;
        if (!byReviewedTitle.has(k)) byReviewedTitle.set(k, group.id);
      }
    }
  }
  for (const w of worlds) {
    // Reviewed trees and analytical diagrams carry guide volumes, not new shelf books.
    if (!w.companion && ["genealogy", "diagram"].includes(w.geography?.chart)) continue;
    if (!shelves.has(w.title)) shelves.set(w.title, new Map());
    const groups = shelves.get(w.title);
    for (const [i, b] of w.books.entries()) {
      const row = useReviewed && assignment(w, i);
      const matchedId = row?.id || (useReviewed && byReviewedTitle.get(w.title + "\0" + b.title));
      const key = matchedId ? "id:" + matchedId : "title:" + b.title;
      if (!groups.has(key)) groups.set(key, { members: [] });
      const group = groups.get(key);
      group.unit = b.unit || "book";
      group.members.push(w.id + "/" + i);
    }
  }
  return shelves;
}

function unitCounts(groups) {
  return tally([...groups.values()].map(group => group.unit));
}

function shelfCounts(worlds, useReviewed = true) {
  return Object.fromEntries([...shelfIndex(worlds, useReviewed)].map(([title, groups]) => [title, unitCounts(groups)]));
}

function tally(values) {
  const result = {};
  for (const value of values) result[value] = (result[value] || 0) + 1;
  return result;
}

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const json = file => JSON.parse(read(file));

function joinDecisions(groups, reviews) {
  const changes = new Set();
  for (const { id, check: number, at, decision, evidence, changes: files, resolution, sources } of reviews) {
    const original = groups.get(id)?.checks[number - 1];
    const key = id + "/" + number;
    check(Number.isInteger(number) && original && original.at === at, "Stale or missing decision target " + key);
    check(!original.review, "Duplicate decision " + key);
    original.review = { decision, evidence, resolution, files, sources };
    for (const file of files) changes.add(file);
  }
  return [...changes].sort();
}

function research(collections) {
  const early = json("research/verification-v6/register.json");
  const late = json("research/verification-v7/register.json");
  const works = early.targets.flatMap(file => {
    const { works = [] } = json(file); // The collation report has no works.
    for (const work of works) {
      const link = path.basename(file, ".json") + ".md#" + work.id;
      check(early.directory[work.id] === link && late.directory[work.id]?.prior === "../verification-v6/" + link,
        "Register mismatch " + work.id);
    }
    return works;
  });
  const groups = unique(works, work => work.id, "research group");
  const reviews = late.targets.flatMap(file => {
    const { reviews } = json(file);
    for (const { id } of reviews) {
      check(late.directory[id]?.review === path.basename(file, ".json") + ".md#" + id, "Review index mismatch " + id);
    }
    return reviews;
  });
  const changes = joinDecisions(groups, reviews);
  check(JSON.stringify(changes) === JSON.stringify([...late.changedFiles].sort()), "Changed file index mismatch");
  // A sheet that was drawn again from its sources may have dropped the file that an old decision changed.
  const redrawn = file => {
    const map = file.split("/").slice(0, 2).join("/") + "/map.json";
    return fs.existsSync(path.join(root, map)) && json(map).standard === 3;
  };
  for (const file of changes) check(fs.existsSync(path.join(root, file)) || redrawn(file), "Missing atlas edit " + file);

  for (const w of works) {
    const { id, target, checks, sources, readings } = w;
    check(fs.existsSync(path.join(root, target)), "Missing research target " + target);
    w.scope = collections.has(id) ? "live" : id === "bible" ? "bible" : "proposed";
    w.guides = [];
    for (const record of [...checks, ...readings]) {
      check(record.refs.every(n => Number.isInteger(n) && sources[n - 1]), "Bad one-based reference " + id);
    }
    const reviewedChecks = checks.flatMap((c, i) => c.review ? [i + 1] : []);
    check(JSON.stringify(reviewedChecks) === JSON.stringify(late.directory[id].checks), "Decision index mismatch " + id);
    for (const item of w.selections || w.titles || []) {
      check(item.checks.length && item.checks.every(n => Number.isInteger(n) && checks[n - 1]),
        "Bad check assignment " + id + "/" + item.title);
    }
  }
  // Reading numbers locate documentation only. Use each guide's explicit
  // Wave 41 link to identify the subject, including companion entries.
  const byLink = new Map(Object.entries(early.directory).map(([id, link]) => [link, groups.get(id)]));
  const guideFiles = new Set([...read("docs/readings/by-source.md").matchAll(/\(([\w-]+\.md)#reading-\d+\)/g)].map(m => m[1]));
  for (const file of guideFiles) {
    for (const section of read("docs/readings/" + file).split('<a id="reading-').slice(1)) {
      const anchor = file + "#reading-" + section.split('"')[0];
      const link = section.match(/\[Wave 41\]\(\.\.\/\.\.\/research\/verification-v6\/([^)]*)\)/)?.[1];
      const group = byLink.get(link);
      check(group, "Unmapped guide " + anchor);
      const line = section.match(/^Checks? .+$/m)?.[0] || "";
      const checks = [];
      for (const [, wave, target, n] of line.matchAll(/verification-v(\d)\/([\w-]+\.md#[\w-]+)-(\d+)\)/g)) {
        const original = group.checks[Number(n) - 1];
        const current = original?.review ? wave === "7" && target === late.directory[group.id].review : wave === "6" && target === link;
        check(original && current, "Stale guide check " + anchor + "/" + n);
        checks.push(Number(n));
      }
      check(!line || checks.length, "Unresolved guide checks " + anchor);
      group.guides.push({ anchor, title: section.match(/^#+ (.+)$/m)?.[1], checks, groupOnly: !line });
    }
  }
  for (const w of works) check(w.guides.length, "Missing reading guide " + w.id);
  return { groups, changes };
}

function scripture(canon, checks, lines) {
  const byCode = unique(checks.map(({ at, verses, lines: positions }, i) => {
    const code = verses[0].split(" ")[0];
    check(verses.length === positions.length && verses.every((verse, j) =>
      verse.startsWith(code + " ") && lines[positions[j] - 1]?.startsWith(verse + " ")), "Bad verse key " + code);
    return { code, name: at.split(" ·")[0], check: i + 1, verses };
  }), item => item.code, "Bible check");
  unique(canon, item => item.code, "canon code");
  check(byCode.size === canon.length, "Bible coverage mismatch");
  return canon.map(({ code, name }) => {
    const entry = byCode.get(code);
    check(entry?.name === name, "Bible label mismatch " + code);
    return entry;
  });
}

// A zero-based legacy position is a source pointer, never a permanent ID.
// The stop sequence and membership remain on the local row through regrouping.
function routeRecord(route) {
  const seen = new Set();
  const returns = [];
  for (const [index, name] of route.stops.entries()) {
    if (seen.has(name)) returns.push(index);
    seen.add(name);
  }
  const { name, stops, members, visits } = route;
  return { name, stops, members, returns, ids: visits?.map(visit => visit.id) };
}

function localRows(worlds, collections, groups) {
  const byTitle = unique([...collections.values()], item => item.title, "collection title");
  const maps = unique(discoverMaps().map(file => {
    const spec = json("data/" + file);
    return { ...spec, dir: path.posix.dirname("data/" + file) };
  }), spec => spec.id, "sheet");
  const rows = [], inherited = [], context = [];
  const pending = new Set(reviewed.keys());
  for (const world of worlds) {
    const { id, title, geography, books } = world;
    const map = maps.get(id);
    const collection = byTitle.get(title);
    check(collection && map?.title === title, "Unmapped sheet " + id);
    const group = groups.get(collection.id);
    const kind = geography.chart === "timeline" ? "timeline" : geography.chart === "genealogy" ? "guide" : "spatial";
    if (kind === "guide" && geography.chart === "genealogy") {
      const source = json(path.posix.join(map.dir, map.geography));
      for (const table of ["nodes", "unions", "edges"]) {
        const field = table === "nodes" ? "status" : "certainty";
        for (const [index, item] of (source[table] || []).entries()) {
          if (!(field in item)) inherited.push({ world: id, table, index, field });
        }
      }
    }
    if (kind === "timeline") {
      if (geography.standard === 3 && group.selections.length !== books.length) {
        const manifestFile = path.join(root, "sources", collection.id, "manifest.json");
        const unavailable = new Set(
          fs.existsSync(manifestFile)
            ? (json("sources/" + collection.id + "/manifest.json").volumes || [])
                .filter(v => v.status === "unavailable" || v.available === false || v.locator_mode === "unavailable")
                .map(v => v.title)
            : [],
        );
        const bookTitles = new Set(books.map(b => b.title));
        const missing = group.selections.filter(s => !bookTitles.has(s.title));
        check(missing.every(s => unavailable.has(s.title)) && group.selections.length - missing.length === books.length,
          "Timeline size drift " + id);
      } else {
        check(group.selections.length === books.length, "Timeline size drift " + id);
      }
    }
    const events = new Map((geography.events || []).map(event => [event.name, event]));
    const selectionByTitle = new Map(group.selections.map(s => [s.title, s]));
    for (const [index, book] of books.entries()) {
      const file = path.posix.join(map.dir, map.books[index]);
      const mapped = assignment(world, index);
      if (mapped) {
        check(mapped.file === map.books[index] && mapped.id.startsWith(collection.id + "/"), "Moved member " + file);
        pending.delete(id + "/" + index);
      }
      const row = {
        collection: collection.id, world: id, index, file, kind,
        title: book.title, series: book.series, unit: kind === "guide" ? "guide" : book.unit || "book",
        selection: mapped?.id, routes: book.routes.map(routeRecord),
      };
      if (kind === "timeline") {
        const selection = geography.standard === 3
          ? (selectionByTitle.get(book.title) || group.selections[index])
          : group.selections[index];
        check(selection && (selection.path === file || geography.standard === 3) && selection.title === book.title, "Timeline selection mismatch " + file);
        row.checks = selection.checks;
        for (const name of new Set(book.routes.flatMap(route => route.stops))) {
          const event = events.get(name);
          check(event, "Unmapped timeline event " + name);
          if (!event.books?.includes(book.title)) context.push({ file, event: event.id, books: event.books || [] });
        }
      }
      rows.push(row);
    }
  }
  check(!pending.size, "Missing reviewed members " + [...pending]);
  return { rows, inherited, context };
}

function inventory() {
  // Companion sheets belong to one proposed group, outside this register.
  const worlds = require("./data").compile().worlds.filter(w => !w.companion);
  const collections = unique(json("data/taxonomy.json").collections, row => row.id, "taxonomy root");
  const { groups, changes } = research(collections);
  for (const { title, worldId, id } of collections.values()) {
    check(worlds.some(w => w.id === worldId && w.title === title) && groups.get(id)?.selections, "Missing root " + id);
  }
  const bible = scripture(json("data/bible/canon.json"), groups.get("bible").checks, read("data/bible/dra.txt").split("\n"));
  const { rows, inherited, context } = localRows(worlds, collections, groups);
  const legacy = shelfIndex(worlds, false);
  const current = shelfIndex(worlds, true);
  const shelves = [];
  const candidates = [];
  let oldManifest = 0;
  for (const { id, title, worldId } of collections.values()) {
    const members = rows.filter(row => row.collection === id);
    const spatial = members.filter(row => row.kind === "spatial");
    const timeline = members.filter(row => row.kind === "timeline");
    const oldBooks = new Set(spatial.map(row => row.title)).size;
    oldManifest += oldBooks;
    const before = legacy.get(title);
    const after = current.get(title);
    shelves.push({
      id, title, worldId, oldBooks, legacy: unitCounts(before), current: unitCounts(after),
      before: Object.fromEntries(before), after: Object.fromEntries(after),
    });
    for (const row of spatial.filter(row => !row.selection)) {
      const matches = timeline.filter(t => t.title === row.title && t.series === row.series && t.unit === row.unit);
      candidates.push({ file: row.file, matches: matches.map(t => t.file) });
    }
  }
  const routes = rows.flatMap(row => row.routes);
  const works = [...groups.values()];
  const scopes = {};
  for (const scope of ["live", "bible", "proposed"]) {
    const subset = works.filter(work => work.scope === scope);
    const checks = subset.flatMap(work => work.checks);
    scopes[scope] = {
      groups: subset.length, guides: subset.flatMap(work => work.guides).length, checks: checks.length,
      comparisons: subset.flatMap(work => work.readings).length, decisions: checks.filter(check => check.review).length,
    };
  }
  const total = index => [...index.values()].reduce((n, groups) => n + groups.size, 0);
  const shared = new Map();
  for (const { file, matches } of candidates) {
    for (const match of matches) {
      if (!shared.has(match)) shared.set(match, []);
      shared.get(match).push(file);
    }
  }
  const multiple = Object.fromEntries([...shared].filter(([, files]) => files.length > 1));
  const summary = {
    scopes, sheets: worlds.length, local: tally(rows.map(row => row.kind)),
    oldManifest, oldShelf: total(legacy), newShelf: total(current),
    units: tally(rows.filter(row => row.kind === "timeline").map(row => row.unit)),
    reviewedMembers: reviewed.size, unreviewed: candidates.length, multiple: Object.keys(multiple).length,
    unmapped: candidates.filter(c => !c.matches.length).length, ambiguous: candidates.filter(c => c.matches.length > 1).length,
    routes: routes.length, visits: routes.flatMap(route => route.stops).length,
    singletons: routes.filter(route => route.stops.length === 1).length,
    returningRoutes: routes.filter(route => route.returns.length).length, returns: routes.flatMap(route => route.returns).length,
    context: context.length, inherited: tally(inherited.map(row => row.table)),
    groupOnly: works.flatMap(work => work.guides).filter(guide => guide.groupOnly).length,
    decisions: tally(works.flatMap(work => work.checks).filter(c => c.review).map(c => c.review.decision)),
    changedFiles: changes.length,
  };
  return { summary, shelves, rows, candidates, multiple, inherited, context, bible, works };
}

function html(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function references(sources) {
  return '<ul class="sources">' + sources.map(({ label, url, kind }) => {
    check(url === undefined || /^https?:\/\//i.test(url), "Unsupported citation URL");
    const title = url ? '<a rel="noreferrer" href="' + html(url) + '">' + html(label) + "</a>" : html(label);
    return "<li>" + title + " · " + html(kind) + "</li>";
  }).join("") + "</ul>";
}

// Keep checks scoped to the work and show its comparisons separately.
// A comparison of readings need not address the reviewed check.
function editorialReport({ works, rows, summary, candidates }) {
  const sorted = [...works].sort((a, b) => a.title.localeCompare(b.title, "en"));
  const disputes = [];
  const timeline = new Map(rows.filter(r => r.kind === "timeline").map(r => [r.file, r]));
  const evidence = row => row.checks.map(n =>
    `<a href="#check-${html(row.collection)}-${n}">Check ${n}</a>`).join(" · ");
  const scopes = { live: "Atlas link", bible: "Bible book", proposed: "Work figure" };

  const directory = sorted.map(work => {
    const { title, checks, readings, sources } = work;
    const id = html(work.id);
    const cited = item => references(item.refs.map(n => sources[n - 1]));
    const entries = checks.map((item, i) => {
      const { review } = item;
      const key = id + "-" + (i + 1);
      const label = `Check ${i + 1} · ${html(item.at)}`;
      const prior = `<div><b>Wave 41 · Finding</b><p>${html(item.finding)}</p>${cited(item)}</div>`;
      const later = review ? `<div><b>Wave 42 · ${html(review.decision)} · ${html(review.evidence)}</b>
        <p>${html(review.resolution)}</p>${references(review.sources)}</div>` : "";
      const edits = review?.files.length
        ? `<p class="caption">Referenced edits · ${review.files.map(file => `<code>${html(file)}</code>`).join(" · ")}</p>`
        : "";
      const comparison = `<div class="${review ? "columns" : "finding"}">${prior}${later}</div>${edits}`;
      if (review?.decision === "disputed") {
        disputes.push({ key, title: html(title), body: `<article id="dispute-${key}">
          <h3>${html(title)}</h3><p class="caption">${label}</p>${comparison}
          <nav><a href="#group-${id}">All checks and readings</a><a href="#top">Back to disputes</a></nav></article>` });
      }
      return `<details id="check-${key}"><summary>${label}</summary>${comparison}</details>`;
    }).join("");
    const alternatives = readings.map((r, i) => `<details><summary>Comparison ${i + 1} · ${html(r.case)}</summary>
      <p>${html(r.counter)}</p><p><b>Judgment</b> · ${html(r.judgment)}</p>${cited(r)}</details>`).join("");
    return `<details class="group" id="group-${id}"><summary>${html(title)}
      <small>${scopes[work.scope]} · ${checks.length} ${checks.length === 1 ? "check" : "checks"}</small></summary>
      <p class="caption">${id} · ${html(work.target)}</p>${entries}${alternatives}
      <nav><a href="#groups">Group index</a><a href="#top">Back to disputes</a></nav></details>`;
  }).join("\n");

  const identities = mappings.map(({ id }) => {
    const members = rows.filter(r => r.selection === id);
    const list = members.map(r => `<li>${html(r.title)} · ${html(r.series)}<br><code>${html(r.file)}</code></li>`).join("");
    return `<article class="identity"><h3>${html(id)}</h3><ul>${list}</ul>
      <nav>${evidence(members.find(r => r.kind === "timeline"))}</nav></article>`;
  }).join("");
  const possible = candidates.map(({ file, matches }) => {
    const links = matches.map(match => `<code>${html(match)}</code> · ${evidence(timeline.get(match))}`).join("<br>");
    return `<li><code>${html(file)}</code><br>${links || "No match"}</li>`;
  }).join("");

  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mythograph · Editorial review</title>
<style>
*{box-sizing:border-box}
body{max-width:72rem;margin:auto;padding:clamp(1rem,4vw,4rem);background:#fbf9f2;color:#243334;font:1.08rem/1.55 Georgia,serif;overflow-wrap:anywhere}
a{color:#155b60;text-underline-offset:.2em}a:hover,summary:hover{color:#883618}
:focus-visible{outline:3px solid #ad530e;outline-offset:4px}
h1,h2,h3{font-weight:normal;line-height:1.14;margin:0 0 .5em;text-wrap:balance}
h1{font-size:clamp(2.3rem,6vw,4.3rem)}h2{font-size:2.1rem;margin-top:2em}h3{font-size:1.65rem}
b,.caption,small,nav,.sources{font: .92rem/1.55 system-ui,sans-serif}
b,small,.caption{color:#78371e}b{font-weight:600}small{display:block}
nav{display:flex;gap:.4rem 1.4rem;flex-wrap:wrap}nav a{padding:.4rem 0}
p{max-width:68ch;margin:.55rem 0 1rem}
article,details{border-top:1px solid #cfc9b9;padding:1.4rem 0}
article:target,details:target{border-top:3px solid #983f19}
article,.group{scroll-margin-top:1rem}
ol{padding-left:1.35em;margin:1.8rem 0;columns:2 20rem}
li{break-inside:avoid;margin-bottom:.45rem}ul{padding-left:1.2rem}
.columns{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr));gap:1rem 2.5rem}
.columns>div{min-width:0}
details{padding:.2rem 0}details details{margin-left:1em}
summary{cursor:pointer;padding:.65rem 0}summary::marker{color:#78371e}
code{font-size:.8em}
@media print{body{background:white;padding:0}nav{display:none}.columns{display:block}h3{break-after:avoid}}
</style>
<main id="top">
<b>Mythograph · Local editorial review · Spoilers</b>
<h1>Where the sources disagree</h1>
<nav><a href="#identities">Selection identities</a><a href="#groups">All ${works.length} groups</a></nav>
<p>These ${disputes.length} checks remain disputed. Compare the original finding with the later decision and its evidence. The review covers recorded claims. Individual marks still need inspection.</p>
<ol>${disputes.map(d => `<li><a href="#dispute-${d.key}">${d.title}</a></li>`).join("")}</ol>
${disputes.map(d => d.body).join("\n")}
<h2 id="identities">Selection identities</h2>
<p>The shelf moves from ${summary.oldShelf} to ${summary.newShelf} selections. The two captions for days 4–5 describe the same interval. The Whorl arc keeps its local series label.</p>
${identities}
<details><summary>${candidates.length} spatial candidates awaiting review</summary>
<p>Each spatial file appears above its possible timeline matches. These links point to checks for the timeline selection. Text matches alone cannot establish identity.</p><ul>${possible}</ul></details>
<h2 id="groups">Research groups</h2>
<p>The register holds ${summary.scopes.live.guides + summary.scopes.bible.guides + summary.scopes.proposed.guides} works across these ${works.length} groups. ${summary.scopes.live.guides} are on reviewed atlas sheets and ${summary.scopes.bible.guides} are books in the Bible reader. The ${summary.scopes.proposed.guides} entries originally classed as proposals are research notes, and some of them have a figure, a companion map or a study. Some document only a listing or credit.</p>
<p>Open a group to inspect its checks, later decisions and comparisons. Use your browser’s Find command to locate a title.</p>
${directory}
</main>
<script>
function reveal() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches("details")) {
    for (let item = target; item; item = item.parentElement.closest("details")) item.open = true;
    target.scrollIntoView();
    target.querySelector("summary").focus({preventScroll:true});
  }
}
addEventListener("hashchange", reveal);
reveal();
</script></html>`;
}

module.exports = { research, editorialReport, assignment, shelfCounts, inventory, reviewedMembers, joinDecisions, scripture };

if (require.main === module) {
  const report = inventory();
  if (process.argv.includes("--html")) console.log(editorialReport(report));
  else console.log(JSON.stringify(process.argv.includes("--json") ? report : report.summary, null, 2));
}
