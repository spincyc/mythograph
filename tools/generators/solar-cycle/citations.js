"use strict";
const fs = require("fs");
const path = require("path");

// Canonical Solar Cycle print editions (Track B primary citations)
const PRINT = {
  shadow: "Gene Wolfe, The Shadow of the Torturer (Simon & Schuster / Tor, 1980), chs. 1–35",
  claw: "Gene Wolfe, The Claw of the Conciliator (Timescape / Tor, 1981), chs. 1–31",
  sword: "Gene Wolfe, The Sword of the Lictor (Timescape / Tor, 1982), chs. 1–32",
  citadel: "Gene Wolfe, The Citadel of the Autarch (Timescape / Tor, 1983), chs. 1–38",
  urth: "Gene Wolfe, The Urth of the New Sun (Tor / Gollancz, 1987), chs. 1–50",
  shadowClaw: "Gene Wolfe, Shadow & Claw (Tor Orb, 1994), Books 1–2 of The Book of the New Sun",
  swordCitadel: "Gene Wolfe, Sword & Citadel (Tor Orb, 1994), Books 3–4 of The Book of the New Sun",
  nightside: "Gene Wolfe, Nightside the Long Sun (Tor, 1993), chs. 1–13",
  lake: "Gene Wolfe, Lake of the Long Sun (Tor, 1994), chs. 1–13",
  calde: "Gene Wolfe, Caldé of the Long Sun (Tor, 1994), chs. 1–16",
  exodus: "Gene Wolfe, Exodus from the Long Sun (Tor, 1996), chs. 1–18",
  litany: "Gene Wolfe, Litany of the Long Sun (GuildAmerica / Tor Orb, 1994), Books 1–2 of The Book of the Long Sun",
  epiphany: "Gene Wolfe, Epiphany of the Long Sun (Tor Orb, 1997), Books 3–4 of The Book of the Long Sun",
  blue: "Gene Wolfe, On Blue’s Waters (Tor, 1999), chs. 1–23",
  green: "Gene Wolfe, In Green’s Jungles (Tor, 2000), chs. 1–21",
  returnWhorl: "Gene Wolfe, Return to the Whorl (Tor, 2001), chs. 1–24",
  lexicon: "Michael Andre-Driussi, Lexicon Urthus: A Dictionary for the Urth Cycle (Sirius Fiction, 1994; 2nd ed., 2008)",
  gateHorn: "Michael Andre-Driussi, Gate of Horn, Book of Silk: A Guide to Gene Wolfe’s The Book of the Long Sun and The Book of the Short Sun (Sirius Fiction, 2012)",
};

// Verified page-locked primary Google Books proofs & verified excerpt URLs
const PROOFS = {
  whetstone: "https://books.google.com/books?id=_6MzFv1QbooC&pg=PT351&vq=whetstone",
  orpine: "https://books.google.com/books?id=-5Vyy-z-DZYC&pg=PA312&vq=Orpine",
  mamelta: "https://books.google.com/books?id=-5Vyy-z-DZYC&pg=PA460&vq=Mamelta",
  gulo: "https://books.google.com/books?id=DstcSVhSyRAC&pg=PA46&vq=Gulo",
  alambrera: "https://books.google.com/books?id=DstcSVhSyRAC&pg=PA80&vq=Alambrera",
  kraitStart: "https://books.google.com/books?id=-UXZtQzOmdsC&pg=PA8&vq=Krait",
  kraitEnd: "https://books.google.com/books?id=-UXZtQzOmdsC&pg=PA316&vq=Krait",
  greenExcerpt: "https://www.worldswithoutend.com/novel.asp?ID=697",
};

// Verified diverse secondary scholarship URLs
const SEC = {
  sfe: "https://sf-encyclopedia.com/entry/wolfe_gene",
  nesfa: "https://data.nesfa.org/press/Books/Wolfe.htm",
  isfdbCycle: "https://www.isfdb.org/cgi-bin/pe.cgi?1036",
  isfdbAuthor: "https://www.isfdb.org/cgi-bin/ea.cgi?171",
  ultanBotns: "https://ultan.org.uk/review-botns/",
  ultanBriah: "https://ultan.org.uk/five-steps-towards-briah/",
  ultanAugur: "https://ultan.org.uk/the-reader-as-augur/",
  ultanCatherine: "https://ultan.org.uk/the-death-of-catherine-the-weal/",
  ultanBlue: "https://ultan.org.uk/review-on-blues-waters/",
  propagule: "https://www.propagule.co/musings-motes/babbies-horn-s",
  rrwBotanic: "https://rereadingwolfe.podbean.com/e/tbotns-119-the-botanic-gardiens-gene-wolfe-s-the-shadow-of-the-torturer-the-book-of-the-new-sun/",
  rrwGreenMan: "https://rereadingwolfe.podbean.com/e/tbotns-2-3-the-showmans-tent",
  sunyThesis: "https://dspace.sunyconnect.suny.edu/server/api/core/bitstreams/37415ece-fafb-4aeb-8ff6-13981f53cd58/content#page=119",
  gwernBeiting: "https://gwern.net/doc/fiction/gene-wolfe/2008-beiting.pdf#page=14",
  ansible77: "https://ansible.uk/cc/cc77.html",
  fakeGeek: "https://fakegeekboy.wordpress.com/2024/03/18/gene-wolfes-solar-cycle-part-3-a-short-sun-coming-full-circle/",
  probableClaw: "https://probableimpossible.wordpress.com/2014/06/13/wolfe-2-the-claw-of-the-conciliator/",
  bookOfSilk: "https://thebookofsilk.blogspot.com/2010/09/encyclopedia-of-long-sun-m-r.html",
  wikiNewSun: "https://wolfewiki.com/pmwiki/pmwiki.php?n=Main.TheBookOfTheNewSun",
  wikiLongSun: "https://wolfewiki.com/pmwiki/pmwiki.php?n=Main.TheBookOfTheLongSun",
  wikiShortNames: "https://www.wolfewiki.com/pmwiki/pmwiki.php?n=TheBookOfTheShortSun.Names",
  urth155: "https://urth.net/whorl/archives/v0010/0155.shtml",
  urth286: "https://urth.net/whorl/archives/v0010/0286.shtml",
  urth519: "https://urth.net/whorl/archives/v0012/0519.shtml",
  urth4078: "https://urth.darkrealm.vip/thread/urth/4078",
  reactorShadow2: "https://reactormag.com/gene-wolfes-the-shadow-of-the-torturer-part-2/",
  reactorShadow3: "https://reactormag.com/gene-wolfes-the-shadow-of-the-torturer-part-3/",
  reactorClaw3: "https://reactormag.com/the-claw-of-the-conciliator-part-3-revelations-and-ritual/",
  reactorSword1: "https://reactormag.com/the-sword-of-the-lictor-part-1-of-loves-lost-and-found/",
  reactorCitadel1: "https://reactormag.com/rereading-gene-wolfe-the-citadel-of-the-autarch-part-1-a-festival-of-stories/",
  reactorCitadel3: "https://reactormag.com/the-citadel-of-the-autarch-part-3-closing-the-circle/",
  mbcShadow: "https://mbc1955.wordpress.com/2017/08/09/a-lycanthrope-in-wolfes-clothing-gen-wolfes-the-shadow-of-the-torturer/",
  mbcClaw: "https://mbc1955.wordpress.com/2017/08/13/a-lycanthrope-in-wolfes-clothing-gene-wolfes-the-claw-of-the-conciliator/",
  mbcSword: "https://mbc1955.wordpress.com/2017/08/16/a-lycanthrope-in-wolfes-clothing-gene-wolfes-the-sword-of-the-lictor/",
  mbcCitadel: "https://mbc1955.wordpress.com/2017/08/25/a-lycanthrope-in-wolfes-clothing-gene-wolfes-the-citadel-of-the-autarch/",
  mbcUrth: "https://mbc1955.wordpress.com/2017/11/15/a-lycanthrope-in-wolfs-clothing-gene-wolfes-the-urth-of-the-new-sun/",
  mbcNightside: "https://mbc1955.wordpress.com/2018/07/25/a-lycanthrope-in-wolfes-clothing-gene-wolfes-nightside-the-long-sun/",
  mbcLake: "https://mbc1955.wordpress.com/2018/07/28/a-lycanthrope-in-wolfes-clothing-gene-wolfes-lake-of-the-long-sun/",
  mbcCalde: "https://mbc1955.wordpress.com/2018/08/01/a-lycanthrope-in-wolfes-clothing-gene-wolfes-calde-of-the-long-sun/",
  mbcExodus: "https://mbc1955.wordpress.com/2018/08/04/a-lycanthrope-in-wolfes-clothing-gene-wolfes-exodus-from-the-long-sun/",
  mbcBlue: "https://mbc1955.wordpress.com/2018/08/29/a-lycanthrope-in-wolfes-clothing-gene-wolfes-on-blues-waters/",
  mbcGreen: "https://mbc1955.wordpress.com/2018/09/01/a-lycanthrope-in-wolfs-clothing-gene-wolfes-in-greens-jungles/",
  mbcReturn: "https://mbc1955.wordpress.com/2018/09/05/a-lycanthrope-in-wolfs-clothing-gene-wolfes-return-to-the-whorl/",
};

// Entries to ensure exist in data/citations.json whenever referenced
const NEW_CITATIONS = [
  { url: PROOFS.whetstone, type: "primary", label: "Gene Wolfe, Shadow & Claw (Tor), p. PT351: Severian gives the green man a whetstone fragment" },
  { url: PROOFS.orpine, type: "primary", label: "Gene Wolfe, Litany of the Long Sun (Tor), p. 312: Orpine at Orchid’s House" },
  { url: PROOFS.mamelta, type: "primary", label: "Gene Wolfe, Litany of the Long Sun (Tor), p. 460: Mamelta awakened in the sub-hull vaults" },
  { url: PROOFS.gulo, type: "primary", label: "Gene Wolfe, Epiphany of the Long Sun (Tor), p. 46: Caldé of the Long Sun tunnels and Gulo" },
  { url: PROOFS.alambrera, type: "primary", label: "Gene Wolfe, Epiphany of the Long Sun (Tor), p. 80: Caldé of the Long Sun siege" },
  { url: PROOFS.kraitStart, type: "primary", label: "Gene Wolfe, Return to the Whorl (Tor), p. 8: Horn, Krait, and the Blanko scroll" },
  { url: PROOFS.kraitEnd, type: "primary", label: "Gene Wolfe, Return to the Whorl (Tor), p. 316: Jahlee, Sinew, and Krait on Lizard" },
  { url: PROOFS.greenExcerpt, type: "primary", label: "Gene Wolfe, In Green’s Jungles, chapter 1 excerpt at Worlds Without End" },
  { url: SEC.rrwBotanic, type: "secondary", label: "ReReading Wolfe podcast, chapter 19, The Botanic Gardens" },
  { url: SEC.rrwGreenMan, type: "secondary", label: "ReReading Wolfe podcast, Claw ch. 3, The Showman’s Tent" },
];

// Deterministic source string replacement table (handles legacy URLs AND is a fixed point on clean strings)
const REPLACE = {
  "https://www.siriusfiction.com/lexicon.html": PRINT.lexicon,
  "https://www.siriusfiction.com/gatehorn.html": PRINT.gateHorn,
  "https://us.macmillan.com/books/9781429966276/shadowclaw/": PRINT.shadowClaw,
  "https://us.macmillan.com/books/9781250827043/shadowclaw/": PRINT.shadow,
  "https://us.macmillan.com/books/9781250781246/swordcitadel/": PRINT.swordCitadel,
  "https://us.macmillan.com/books/9781429966344/theurthofthenewsun/": PRINT.urth,
  "https://us.macmillan.com/books/9780765301383/litanyofthelongsun/": PRINT.litany,
  "https://us.macmillan.com/books/9780312872915/litanyofthelongsun/": PRINT.litany,
  "https://us.macmillan.com/books/9780312872502/epiphanyofthelongsun/": PRINT.epiphany,
  "https://us.macmillan.com/books/9780765341174/nightsidethelongsun/": PRINT.nightside,
  "https://us.macmillan.com/books/9781466828261/nightsidethelongsun/": PRINT.nightside,
  "https://us.macmillan.com/books/9780312854898/lakeofthelongsun/": PRINT.lake,
  "https://us.macmillan.com/books/9781429966207/lakeofthelongsun/": PRINT.lake,
  "https://us.macmillan.com/books/9780312855833/caldeofthelongsun/": PRINT.calde,
  "https://us.macmillan.com/books/9781429966740/caldeofthelongsun/": PRINT.calde,
  "https://us.macmillan.com/books/9780312855840/exodusfromthelongsun/": PRINT.exodus,
  "https://us.macmillan.com/books/9781466844230/exodusfromthelongsun/": PRINT.exodus,
  "https://us.macmillan.com/books/9780312872571/onblueswaters/": PRINT.blue,
  "https://us.macmillan.com/books/9780312873639/ingreensjungles": PRINT.green,
  "https://us.macmillan.com/books/9781429915489/ingreensjungles/": PRINT.green,
  "https://us.macmillan.com/books/9780312873646/returntothewhorl": PRINT.returnWhorl,
  "https://us.macmillan.com/books/9780765340832/returntothewhorl/": PRINT.returnWhorl,
  "https://books.google.com/books?id=_6MzFv1QbooC": PROOFS.whetstone,
  "https://books.google.com/books/about/Sword_Citadel.html?id=-0InEAAAQBAJ": PRINT.sword,
  "https://books.google.com/books?id=748HJZl6dAkC": PRINT.urth,
  "https://books.google.com/books?id=-5Vyy-z-DZYC": PROOFS.orpine,
  "https://books.google.com/books?id=DstcSVhSyRAC": PROOFS.gulo,
  "https://books.google.com/books?id=-UXZtQzOmdsC": PROOFS.kraitEnd,
  "https://books.google.com/books/about/Return_to_the_Whorl.html?id=-UXZtQzOmdsC": PROOFS.kraitEnd,
  "https://mbc1955.wordpress.com/tag/lake-of-the-long-sun/": SEC.mbcLake,
  "https://mbc1955.wordpress.com/tag/dorcas/": SEC.ultanBotns,
  "https://mbc1955.wordpress.com/tag/gene-wolfe/page/3/": SEC.ultanBriah,
};

// Rewrite a document's `sources` array via `overrideMap` (falling back to REPLACE),
// deduplicating cleanly and remapping every `refs` index recursively inside the document.
function rewriteSources(doc, overrideMap = {}) {
  const oldSources = doc.sources || [];
  const nextSources = [];
  const idxMap = new Map();
  oldSources.forEach((s, i) => {
    const mapped = overrideMap[s] ?? REPLACE[s] ?? s;
    let ni = nextSources.indexOf(mapped);
    if (ni === -1) {
      ni = nextSources.length;
      nextSources.push(mapped);
    }
    idxMap.set(i, ni);
  });
  doc.sources = nextSources;

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (Array.isArray(node.refs)) {
      const remapped = [];
      for (const r of node.refs) {
        const nr = idxMap.get(r);
        if (nr !== undefined && !remapped.includes(nr)) remapped.push(nr);
      }
      node.refs = remapped.length ? remapped : [0];
    }
    for (const v of Object.values(node)) walk(v);
  }
  walk(doc);
  return doc;
}

// Collect every URL referenced anywhere under data/ (excluding data/citations.json itself)
function collectReferencedUrls(dataDir) {
  const found = new Set();
  const urlRe = /https?:\/\/[^\s"'<>\\]+/g;
  function visit(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        visit(full);
      } else if (ent.name.endsWith(".json") && full !== path.join(dataDir, "citations.json")) {
        const raw = fs.readFileSync(full, "utf8");
        const matches = raw.match(urlRe);
        if (matches) matches.forEach(u => found.add(u));
      }
    }
  }
  visit(dataDir);
  return found;
}

// Sync data/citations.json deterministically: add verified Solar Cycle proofs/secondary URLs
// that are referenced in data/, and prune ONLY legacy Solar Cycle URLs no longer referenced anywhere in data/.
function syncCitationsJson(repo) {
  const dataDir = path.join(repo, "data");
  const citePath = path.join(dataDir, "citations.json");
  const citations = JSON.parse(fs.readFileSync(citePath, "utf8"));
  const referenced = collectReferencedUrls(dataDir);
  const legacySolarSet = new Set(Object.keys(REPLACE));

  // Prune any unreferenced URL from our replaced legacy set
  const kept = citations.filter(c => {
    if (legacySolarSet.has(c.url) && !referenced.has(c.url)) return false;
    return true;
  });

  const existing = new Set(kept.map(c => c.url));
  for (const entry of NEW_CITATIONS) {
    if (referenced.has(entry.url) && !existing.has(entry.url)) {
      kept.push(entry);
      existing.add(entry.url);
    }
  }

  fs.writeFileSync(citePath, JSON.stringify(kept, null, 2) + "\n", "utf8");
}

module.exports = { PRINT, PROOFS, SEC, REPLACE, rewriteSources, syncCitationsJson };
