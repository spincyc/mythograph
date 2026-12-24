const test = require("node:test");
const assert = require("node:assert/strict");
const {
  checkCitationEntry,
  checkCorpus,
  checkGroupDiversity,
  googleBooksInfo,
  isPrintCitation,
} = require("../tools/cite-check");

test("primary-locator rule requires pg=/lpg=/vq= on primary Google Books URLs", () => {
  const bare = "https://books.google.com/books?id=QXHEG4KIiyAC";
  const locked = "https://books.google.com/books?id=QXHEG4KIiyAC&pg=PA20&vq=deed";
  assert.deepEqual(googleBooksInfo(new URL(bare)), { id: "QXHEG4KIiyAC", hasLocator: false });
  assert.deepEqual(googleBooksInfo(new URL(locked)), { id: "QXHEG4KIiyAC", hasLocator: true });
  assert.ok(checkCitationEntry({ url: bare, type: "primary", label: "Gene Wolfe, The Sorcerer's House" })
    .some(f => f.level === "error" && f.rule === "bare-google-books"));
  assert.deepEqual(checkCitationEntry({ url: locked, type: "primary", label: "Letter 2, p. 20" }), []);
});

test("marketing-blurb rule rejects bare publisher product pages and late-chapter excerpts", () => {
  const macmillan = "https://us.macmillan.com/books/9781429991773/thesorcerershouse/";
  assert.ok(checkCitationEntry({ url: macmillan, type: "primary", label: "The Sorcerer's House product page" })
    .some(f => f.level === "error" && f.rule === "marketing-blurb"));
  assert.deepEqual(checkCitationEntry(
    { url: macmillan, type: "primary", label: "Macmillan excerpt, chapter 1" },
    { locators: ["Ch. 1"] },
  ), []);
  assert.ok(checkCitationEntry(
    { url: macmillan, type: "primary", label: "Macmillan excerpt, chapter 1" },
    { locators: ["Ch. 28 · p. 205"] },
  ).some(f => f.level === "error" && f.rule === "blurb-late-chapter"));
});

test("source-diversity rule flags >50% single personal blog domain", () => {
  const blog = i => ({ url: `https://duchyofcumberbatch.wordpress.com/2015/06/${i}/post/`, type: "secondary" });
  const other = { url: "https://example.org/essay", type: "secondary" };
  assert.ok(checkGroupDiversity("wizard-knight", [blog(1), blog(2), blog(3), other])
    .some(f => f.level === "error" && f.rule === "source-diversity"));
  assert.deepEqual(checkGroupDiversity("wizard-knight", [blog(1), blog(2), other, { url: "https://example.edu/paper", type: "research" }]), []);
});

test("proof-retention rule blocks downgrading a page-locked plate proof to a bare catalog URL", () => {
  const plateProofs = new Map([["QXHEG4KIiyAC", new Set(["https://books.google.com/books?id=QXHEG4KIiyAC&pg=PA20&vq=deed"])]]);
  const bare = "https://books.google.com/books?id=QXHEG4KIiyAC";
  assert.ok(checkCitationEntry({ url: bare, type: "research", label: "Catalog" }, { plateProofs })
    .some(f => f.level === "error" && f.rule === "proof-downgrade"));
});

test("dead/stub URLs and storefronts are rejected while Track B print citations pass", () => {
  assert.ok(checkCitationEntry({ url: "https://www.wolfewiki.com/pmwiki/pmwiki.php?n=WolfeWiki.PirateFreedom", type: "secondary" })
    .some(f => f.level === "error" && f.rule === "stub-url"));
  assert.ok(checkCitationEntry({ url: "https://www.siriusfiction.com/twk.html", type: "secondary" })
    .some(f => f.level === "error" && f.rule === "storefront-url"));
  const printCite = 'Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 2, "Your Brother"';
  assert.equal(isPrintCitation(printCite), true);
  assert.deepEqual(checkCitationEntry({ url: printCite, type: "primary" }), []);
});

test("checkCorpus reports zero citation errors on remediated sorcerers-house and wizard-knight groups", () => {
  const sh = checkCorpus({ group: "sorcerers-house" });
  assert.equal(sh.errors, 0, "expected sorcerers-house citation errors to be 0");
  const wk = checkCorpus({ group: "wizard-knight" });
  assert.equal(wk.errors, 0, "expected wizard-knight citation errors to be 0");
});

test("a chapter or page the volume does not have is an error", () => {
  const { checkUnits } = require("../tools/cite-check");
  const { makeLocatorReader } = require("../tools/check-sources");
  const { loadSourceGroup } = require("../tools/kit/source");
  const reader = makeLocatorReader(loadSourceGroup("coldfire"));
  const sheet = (source, locator) => ({ id: "erna", geography: { sources: [source], nodes: [{ id: "a", locator }] }, books: [] });
  const good = "C. S. Friedman, Black Sun Rising (DAW Books, 1991), Ch. 2";
  assert.deepEqual(checkUnits(sheet(good, "Black Sun Rising Ch. 3"), "coldfire", reader), []);
  const found = checkUnits(sheet(good.replace("Ch. 2", "Ch. 999"), "Black Sun Rising Ch. 998"), "coldfire", reader);
  assert.deepEqual(found.map(f => [f.level, f.rule]), [["error", "no-such-unit"], ["error", "no-such-unit"]]);
  assert.match(found[0].what, /Ch\. 999 is not in black-sun-rising/);
});

test("a check that looked at no sheet fails and says so", () => {
  const { spawnSync } = require("node:child_process");
  const run = (...args) => spawnSync(process.execPath, ["tools/cite-check.js", ...args], { cwd: require("node:path").resolve(__dirname, ".."), encoding: "utf8" });
  for (const args of [["--group", "no-such-group"], ["no-such-sheet"], ["pirate-freedom", "--group", "coldfire"]]) {
    const done = run(...args);
    assert.equal(done.status, 1, args.join(" "));
    assert.ok(done.stderr.trim(), args.join(" "));
  }
  const good = run("--group", "coldfire");
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /^Checked (\d+) sheets, \1 of them against the chapters/);
  assert.equal(good.stderr, "");
});

test("a group whose chapters cannot be compared does not pass", () => {
  const run = (...args) => require("node:child_process").spawnSync(process.execPath, ["tools/cite-check.js", ...args], { cwd: require("node:path").resolve(__dirname, ".."), encoding: "utf8" });
  const none = run("--group", "malazan");
  assert.equal(none.status, 1);
  assert.match(none.stdout, /NOT RUN for \d+: malazan has no volumes and units/);
  assert.doesNotMatch(run("--group", "sorcerers-house").stdout, /NOT RUN/);
});
