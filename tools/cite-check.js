// Citation integrity gate (companion to tools/lint-canon.js and tools/citation-domains.js).
//
//   node tools/cite-check.js                              # corpus-wide audit summary
//   node tools/cite-check.js --group sorcerers-house      # strict gate on one research group
//   node tools/cite-check.js sorcerers-house urth         # strict gate on named sheets
//   node tools/cite-check.js --strict --json              # machine-readable strict report
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { compile, defaultSpec } = require("../engine/spec");
const { weakLinks } = require("./citation-domains");

const root = path.resolve(__dirname, "..");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const distinct = a => [...new Set(a)];

const PUBLISHER_BLURB_HOSTS = [
  "us.macmillan.com",
  "macmillan.com",
  "tor.com",
  "torforgeblog.com",
  "penguinrandomhouse.com",
  "harpercollins.com",
  "simonandschuster.com",
  "hachettebookgroup.com",
];

const STOREFRONT_HOSTS = [
  "siriusfiction.com",
  "amazon.com",
  "amazon.co.uk",
  "barnesandnoble.com",
  "bookshop.org",
  "abebooks.com",
  "ebay.com",
  "powells.com",
];

const PERSONAL_BLOG_SUFFIXES = [
  ".wordpress.com",
  ".blogspot.com",
  ".tumblr.com",
  ".substack.com",
  ".medium.com",
  ".livejournal.com",
];

const KNOWN_STUB_PATTERNS = [
  /[?&]action=edit\b/i,
  /[?&]redlink=1\b/i,
  /wolfewiki\.com\/pmwiki\/pmwiki\.php\?n=WolfeWiki\.PirateFreedom\b/i,
];

function extractUrl(source) {
  if (typeof source !== "string") return null;
  const match = source.match(/https?:\/\/[^\s<>"`]+/i);
  if (!match) return null;
  const raw = match[0].replace(/[,;:)\]}]+$/, "");
  if (!URL.canParse(raw)) return null;
  return new URL(raw);
}

function hostMatches(host, domain) {
  const h = host.toLowerCase().replace(/\.$/, "");
  return h === domain || h.endsWith("." + domain);
}

function googleBooksInfo(url) {
  if (!url) return null;
  const h = url.hostname.toLowerCase();
  if (!(h === "books.google.com" || h.startsWith("books.google."))) return null;
  const id = url.searchParams.get("id") ||
    /\/books\/(?:about|edition)\/[^/]+\/([A-Za-z0-9_-]+)/.exec(url.pathname)?.[1] ||
    null;
  const hasLocator = ["pg", "lpg", "vq", "dq", "q"].some(k => {
    const v = url.searchParams.get(k);
    return Boolean(v && v.trim());
  });
  return { id, hasLocator };
}

function isPrintCitation(source) {
  if (typeof source !== "string") return false;
  if (extractUrl(source)) return false;
  const s = source.trim();
  if (s.length < 12) return false;
  // Honest print citation: Author/Title plus an edition/year or explicit structural locator.
  const hasEdition = /\(\s*(?:[^()]*\d{4}[^()]*)\s*\)|\bISBN\b/i.test(s);
  const hasLocator = /\b(?:ch(?:ap(?:ter)?)?s?\.?\s*\d+|pp?\.?\s*\d+|letters?\s*\d+|book\s+[ivxlcdm\d]+|part\s+[ivxlcdm\d]+|act\s+[ivxlcdm\d]+|scene\s+\d+|canto\s+[ivxlcdm\d]+|prologue|epilogue|compiler[’']?s?\s+note|appendix)/i.test(s);
  return hasEdition || hasLocator;
}

function isLateBookLocator(locator) {
  if (typeof locator !== "string" || !locator.trim()) return false;
  if (/\b(?:epilogue|afterword|compiler[’']?s?\s+note|final|climax|ending|coda)\b/i.test(locator)) return true;
  for (const m of locator.matchAll(/\b(?:ch(?:ap(?:ter)?)?\.?|letter|part)\s*(\d+)\b/gi)) {
    if (Number(m[1]) >= 4) return true;
  }
  for (const m of locator.matchAll(/\bpp?\.?\s*(\d+)\b/gi)) {
    if (Number(m[1]) >= 40) return true;
  }
  return false;
}

function isPersonalBlogHost(hostname) {
  const h = hostname.toLowerCase();
  return PERSONAL_BLOG_SUFFIXES.some(sfx => h.endsWith(sfx));
}

function checkCitationEntry(entry, context = {}) {
  const findings = [];
  const raw = typeof entry === "string" ? entry : entry.url || "";
  const type = typeof entry === "object" && entry ? entry.type : context.type;
  const label = typeof entry === "object" && entry ? entry.label || "" : context.label || "";
  const locators = context.locators || [];
  const sheet = context.sheet || null;
  const group = context.group || null;
  const add = (level, rule, what, fix) => findings.push({ level, rule, group, sheet, url: raw, what, fix });

  // 1. Weak domains from citation-domains.js
  for (const bad of weakLinks(raw)) {
    add("error", "weak-domain", `blocked study-guide/wiki link ${bad}`, "Replace with a verified primary text or scholarly source.");
  }

  // Track B: plain print citations pass without a URL.
  const url = extractUrl(raw);
  if (!url) {
    if (isPrintCitation(raw)) return findings;
    if (type === "primary") {
      add("warn", "unstructured-print", `primary citation lacks edition/locator structure: ${raw}`,
        "Format as 'Author, Title (Publisher, Year), ch. X, \"Title\"' or attach a page-locked URL.");
    }
    return findings;
  }

  const host = url.hostname.toLowerCase();
  const href = url.href;

  // 2. Dead / stub URLs & storefronts
  if (KNOWN_STUB_PATTERNS.some(re => re.test(href))) {
    add("error", "stub-url", `empty wiki red-link or stub URL ${href}`, "Remove the stub link and cite a verified primary or secondary text.");
  }
  if (STOREFRONT_HOSTS.some(d => hostMatches(host, d))) {
    add("error", "storefront-url", `storefront URL ${host} is not an admissible citation`, "Replace with a page-locked preview, excerpt, or honest print citation.");
  }

  // 3. Google Books primary-locator rule
  const gb = googleBooksInfo(url);
  if (gb && !gb.hasLocator) {
    const hasPrintedLocator = isPrintCitation(raw.replace(href, "").trim()) || isPrintCitation(label);
    if (type === "primary" && !hasPrintedLocator) {
      add("error", "bare-google-books", `bare Google Books catalog URL labeled "primary" without pg=, lpg=, or vq=: ${href}`,
        "Add &pg= / &vq= to a verified snippet, downgrade type to \"research\", or supply an honest print citation.");
    } else if (type !== "research" && type !== "secondary" && !hasPrintedLocator) {
      add("warn", "bare-google-books", `bare Google Books catalog URL without pg=, lpg=, or vq=: ${href}`,
        "Attach &pg=/&vq= when citing a specific passage, or use an honest print citation.");
    }
  }

  // 4. Publisher marketing-blurb rule
  const isPublisherBlurb = PUBLISHER_BLURB_HOSTS.some(d => hostMatches(host, d));
  if (isPublisherBlurb) {
    const looksLikeExcerpt = /\b(?:excerpt|sample|preview|chapter[- ]?1|first[- ]?chapter)\b/i.test(url.pathname + " " + label);
    const lateUse = locators.some(isLateBookLocator);
    if (type === "primary" && !looksLikeExcerpt) {
      add("error", "marketing-blurb", `bare publisher product page labeled "primary": ${href}`,
        "Do not label a marketing blurb as \"primary\"; use a page-locked preview, verified excerpt, or honest print citation.");
    } else if (type === "primary" && lateUse) {
      add("error", "blurb-late-chapter", `opening-chapter publisher excerpt cited for late-book passage (${locators.find(isLateBookLocator)}): ${href}`,
        "Limit publisher excerpts to opening-chapter claims; cite page-locked text or print locators for later chapters.");
    } else if (!looksLikeExcerpt && lateUse) {
      add("error", "marketing-blurb", `publisher product page cited for late-book passage (${locators.find(isLateBookLocator)}): ${href}`,
        "Replace publisher catalog pages with verified passage citations.");
    }
  }

  // 5. Proof-retention rule: check against page-locked proofs in data/plates/*.json
  if (gb && gb.id && !gb.hasLocator && context.plateProofs?.has(gb.id)) {
    const kept = [...context.plateProofs.get(gb.id)][0];
    add("error", "proof-downgrade", `bare Google Books URL (${gb.id}) downgrades page-locked proof already in data/plates/: ${kept}`,
      "Retain or link the page-locked Google Books URL from data/plates/ instead of the bare catalog root.");
  }

  return findings;
}

function collectPlateProofs(dataDir) {
  const byWork = new Map();
  const dir = path.join(dataDir, "plates");
  if (!fs.existsSync(dir)) return byWork;
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) {
    const doc = read(path.join(dir, file));
    for (const [workId, plate] of Object.entries(doc)) {
      const proofs = new Map();
      for (const pair of plate.sources || []) {
        const u = extractUrl(pair[1] || pair[0]);
        const gb = googleBooksInfo(u);
        if (gb?.id && gb.hasLocator) {
          const set = proofs.get(gb.id) || new Set();
          set.add(u.href);
          proofs.set(gb.id, set);
        }
      }
      if (proofs.size) byWork.set(workId, proofs);
    }
  }
  return byWork;
}

function collectSheetLocatorsBySourceIndex(w) {
  const g = w.geography || {};
  const byGeoRef = new Map();
  const addRef = (map, idx, loc) => {
    if (!Number.isInteger(idx) || !loc) return;
    const arr = map.get(idx) || [];
    arr.push(String(loc));
    map.set(idx, arr);
  };
  for (const ev of g.events || []) for (const r of ev.refs || []) addRef(byGeoRef, r, ev.locator);
  for (const lk of g.links || []) for (const r of lk.refs || []) addRef(byGeoRef, r, lk.locator);
  for (const n of g.nodes || []) for (const r of n.refs || []) addRef(byGeoRef, r, n.locator);
  for (const e of g.edges || []) for (const r of e.refs || []) addRef(byGeoRef, r, e.locator);
  if (Array.isArray(g.spec)) {
    for (const m of g.spec) for (const r of m.refs || []) addRef(byGeoRef, r, m.locator);
  } else if (g.spec && typeof g.spec === "object") {
    const walk = node => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (Array.isArray(node.refs) && node.locator) for (const r of node.refs) addRef(byGeoRef, r, node.locator);
      for (const v of Object.values(node)) if (v && typeof v === "object") walk(v);
    };
    walk(g.spec);
  }

  const byBook = (w.books || []).map(b => {
    const map = new Map();
    for (const rt of b.routes || []) {
      const locs = (rt.visits || []).map(v => v.locator).filter(Boolean);
      for (const r of rt.refs || []) for (const loc of locs) addRef(map, r, loc);
      for (const v of rt.visits || []) for (const r of v.refs || []) addRef(map, r, v.locator);
    }
    return map;
  });
  return { byGeoRef, byBook };
}

function checkGroupDiversity(group, entries) {
  const findings = [];
  const nonPrimary = [];
  for (const item of entries) {
    if (item.type === "primary") continue;
    const u = extractUrl(item.url);
    if (!u) continue;
    nonPrimary.push(u.hostname.toLowerCase());
  }
  if (nonPrimary.length < 4) return findings;
  const counts = new Map();
  for (const host of nonPrimary) counts.set(host, (counts.get(host) || 0) + 1);
  for (const [host, count] of counts) {
    const share = count / nonPrimary.length;
    if (share > 0.50 && isPersonalBlogHost(host)) {
      findings.push({
        level: "error",
        rule: "source-diversity",
        group,
        sheet: null,
        url: host,
        what: `${count}/${nonPrimary.length} (${Math.round(share * 100)}%) of non-primary citations come from single personal blog ${host}`,
        fix: "Diversify secondary citations or replace blog summaries with primary-text locators.",
      });
    }
  }
  return findings;
}

// Every citation and locator on a sheet, read against the units its volumes have.
// A chapter that is not in the book is the one mistake a reader can catch at once.
function checkUnits(world, group, reader) {
  const findings = [], seen = new Set();
  const look = text => {
    if (seen.has(text)) return;
    seen.add(text);
    for (const problem of reader(text, []).problems)
      findings.push({ level: "error", rule: "no-such-unit", group, sheet: world.id, url: text, what: `${JSON.stringify(text)}: ${problem}`, fix: "Give the chapter and pages as the book has them." });
  };
  const go = node => {
    if (Array.isArray(node)) node.forEach(go);
    else if (node && typeof node === "object") for (const [key, value] of Object.entries(node)) {
      if (key === "sources" && Array.isArray(value)) value.filter(v => typeof v === "string" && !extractUrl(v)).forEach(look);
      else if (key === "locator" && typeof value === "string") look(value);
      else if (key !== "relief") go(value);
    }
  };
  go([world.geography, world.books, world.passages, world.places]);
  return findings;
}

// How to read a locator of each group that has its volumes and units in sources/.
function locatorReaders() {
  // Loaded here because these read citations with this file themselves.
  const { loadRegistry, loadSourceGroup } = require("./kit/source"), { makeLocatorReader } = require("./check-sources");
  const known = loadRegistry().groups, readers = new Map();
  return group => {
    if (!Object.hasOwn(known, group)) return null;
    if (!readers.has(group)) readers.set(group, makeLocatorReader(loadSourceGroup(group)));
    return readers.get(group);
  };
}

function checkCorpus({ spec = defaultSpec, group: groupFilter = null, sheets: sheetFilter = [] } = {}) {
  const { groupOf, worksIn } = require("./depth");
  const dataDir = path.dirname(path.resolve(spec));
  const ids = groupFilter ? groupOf(groupFilter, dataDir).ids.filter(id => !sheetFilter.length || sheetFilter.includes(id)) : sheetFilter;
  if (groupFilter && !ids.length) throw new Error(`None of ${sheetFilter.join(", ")} belongs to the group ${groupFilter}`);
  const model = compile({ spec, reliefTier: "none", ids });
  model.works ||= worksIn(dataDir);
  const citations = model.citations || {};
  const taxonomy = new Map(read(path.join(dataDir, "taxonomy.json")).collections.map(c => [c.title, c.id]));
  const plateProofsByWork = collectPlateProofs(dataDir);
  const groupProofs = new Map();
  for (const w of model.works?.entries || []) {
    const proofs = plateProofsByWork.get(w.id);
    if (!proofs) continue;
    const merged = groupProofs.get(w.group) || new Map();
    for (const [gbId, urls] of proofs) {
      const set = merged.get(gbId) || new Set();
      for (const u of urls) set.add(u);
      merged.set(gbId, set);
    }
    groupProofs.set(w.group, merged);
  }

  const { worlds } = model;
  if (!worlds.length) throw new Error("There is no sheet to check");
  const readerOf = locatorReaders();
  let withUnits = 0;

  const findings = [];
  const groupNonPrimary = new Map();
  for (const w of worlds) {
    const group = w.companion || taxonomy.get(w.title) || w.id;
    const proofs = groupProofs.get(group);
    const { byGeoRef, byBook } = collectSheetLocatorsBySourceIndex(w);
    const groupList = groupNonPrimary.get(group) || [];
    const seenInSheet = new Set();

    const inspectList = (srcList, locMap) => {
      (srcList || []).forEach((src, idx) => {
        const meta = citations[src] || {};
        const key = `${src}|${(locMap.get(idx) || []).slice(0, 3).join(";")}`;
        if (seenInSheet.has(key)) return;
        seenInSheet.add(key);
        const type = meta.type || (isPrintCitation(src) ? "primary" : undefined);
        if (type !== "primary") groupList.push({ url: src, type });
        findings.push(...checkCitationEntry(
          { url: src, type, label: meta.label || "" },
          { group, sheet: w.id, locators: locMap.get(idx) || [], plateProofs: proofs },
        ));
      });
    };

    const reader = readerOf(group);
    if (reader) {
      withUnits++;
      findings.push(...checkUnits(w, group, reader));
    }
    inspectList(w.geography?.sources, byGeoRef);
    (w.books || []).forEach((b, bi) => inspectList(b.sources, byBook[bi]));
    groupNonPrimary.set(group, groupList);
  }

  for (const [group, list] of groupNonPrimary) {
    // Deduplicate identical URLs within the group before computing blog share.
    const uniqueByUrl = [...new Map(list.map(x => [x.url, x])).values()];
    findings.push(...checkGroupDiversity(group, uniqueByUrl));
  }

  // Deduplicate identical sheet findings
  const uniq = [...new Map(findings.map(f => [JSON.stringify([f.level, f.rule, f.group, f.sheet, f.url]), f])).values()];
  return {
    checkedSheets: worlds.length,
    withUnits,
    errors: uniq.filter(f => f.level === "error").length,
    warnings: uniq.filter(f => f.level === "warn").length,
    findings: uniq,
  };
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      group: { type: "string" },
      spec: { type: "string", default: defaultSpec },
      strict: { type: "boolean" },
      json: { type: "boolean" },
      help: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log("node tools/cite-check.js [SHEET...] [--group ID] [--strict] [--json]");
    return;
  }
  const targeted = Boolean(values.group || positionals.length);
  const res = checkCorpus({ spec: values.spec, group: values.group || null, sheets: positionals });
  if (values.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`Checked ${res.checkedSheets} sheet${res.checkedSheets === 1 ? "" : "s"}, ${res.withUnits} of them against the chapters and pages of their volumes: ${res.errors} error${res.errors === 1 ? "" : "s"}, ${res.warnings} warning${res.warnings === 1 ? "" : "s"}`);
    if (targeted && res.withUnits < res.checkedSheets) console.log(`  NOT RUN for ${res.checkedSheets - res.withUnits}: ${values.group || "their group"} has no volumes and units in sources/, so nobody has looked whether the chapters and pages they name exist`);
    for (const f of res.findings.slice(0, targeted ? 100 : 25)) {
      console.log(`  [${f.level.toUpperCase()}] ${f.rule} (${f.sheet || f.group}): ${f.what}`);
    }
    if (!targeted && res.findings.length > 25) {
      console.log(`  ... and ${res.findings.length - 25} more (pass --group ID or --json for full list)`);
    }
  }
  // A group that was asked for and could not be compared has not passed.
  if ((targeted || values.strict) && res.errors > 0 || values.group && !res.withUnits) process.exitCode = 1;
}

module.exports = {
  checkCitationEntry,
  checkCorpus,
  checkGroupDiversity,
  checkUnits,
  collectPlateProofs,
  googleBooksInfo,
  isLateBookLocator,
  isPrintCitation,
};

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
