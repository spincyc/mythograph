const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review, strokes } = require("../tools/review");
const { measure, evaluate, floors, integrity, genealogyComponents, trackBSources, unionLinkCount } = require("../tools/depth");
const { weakDomain, weakLinks } = require("../tools/citation-domains");

test("review.js does not flag 'witness' as jargon while keeping real meta-jargon", () => {
  const [malazan] = compile({ ids: ["malazan-genealogy"] }).worlds;
  const findings = review(malazan);
  assert.ok(
    !findings.some(f => f.kind === "Jargon" && f.what.includes("“witness”")),
    "malazan-genealogy should not flag 'witness' as jargon",
  );
  // Real meta-jargon (e.g., provenance, telemetry, dossier, canonical, ontology, matrix, regime) remains flagged.
  const [ti] = compile({ ids: ["treasure-island"] }).worlds;
  const noisy = structuredClone(ti);
  noisy.geography.note = "A canonical dossier tracing the provenance, ontology, matrix, regime, and telemetry of the witness Karsa Orlong.";
  const noisyFindings = review(noisy);
  for (const word of ["canonical", "dossier", "provenance", "ontology", "matrix", "regime", "telemetry"]) {
    assert.ok(
      noisyFindings.some(f => f.kind === "Jargon" && f.what.includes(`“${word}”`)),
      `expected real meta-jargon ${word} to remain flagged`,
    );
  }
  assert.ok(
    !noisyFindings.some(f => f.kind === "Jargon" && f.what.includes("“witness”")),
    "witness must not be flagged as jargon",
  );
});

test("review.js strokes() samples SVG arc (A/a) and smooth Bezier (S/s, T/t) curves instead of straight chords", () => {
  // Semicircle from (0, 0) to (100, 0) with radius 50 sweeping upward/downward must sample intermediate curved points.
  const [arc] = strokes("M 0 0 A 50 50 0 0 1 100 0");
  assert.ok(arc.length > 8, `expected arc to be sampled into >8 points, got ${arc.length}`);
  assert.deepEqual(arc[0], [0, 0]);
  assert.deepEqual(arc.at(-1), [100, 0]);
  const midArc = arc[Math.floor(arc.length / 2)];
  assert.ok(Math.abs(midArc[1]) > 40, `expected arc midpoint off the y=0 chord, got (${midArc[0]}, ${midArc[1]})`);

  // Compact arc flags without spaces (e.g. 01100) must also parse accurately.
  const [compactArc] = strokes("M0 0A50 50 0 01100 0");
  assert.ok(compactArc.length > 8);
  assert.deepEqual(compactArc.at(-1), [100, 0]);

  // Smooth cubic Bezier S must reflect the prior C control point and sample curve interior.
  const [smoothC] = strokes("M 0 0 C 0 80 50 80 50 0 S 100 -80 100 0");
  assert.ok(smoothC.length >= 16, `expected C+S to produce >=16 points, got ${smoothC.length}`);
  assert.ok(smoothC.some(([, y]) => y < -20), "reflected S segment must dip into negative y");

  // Smooth quadratic Bezier T must reflect the prior Q control point.
  const [smoothQ] = strokes("M 0 0 Q 25 60 50 0 T 100 0");
  assert.ok(smoothQ.length >= 16, `expected Q+T to produce >=16 points, got ${smoothQ.length}`);
  assert.ok(smoothQ.some(([, y]) => y < -20), "reflected T segment must curve into negative y");
});

test("reviewTimeline() ignores minZoom > 1 zoom-tier false collisions and catches vertical link risers slicing labels", () => {
  const [scTl] = compile({ ids: ["solar-cycle-timeline"] }).worlds;
  const scFindings = review(scTl);
  assert.deepEqual(scFindings.filter(f => f.level === "must"), [], "solar-cycle-timeline has zero MUST FIX findings");
  assert.deepEqual(
    scFindings.filter(f => f.kind === "Link through timeline label"),
    [],
    "remediated solar-cycle-timeline clears all Link through timeline label findings",
  );

  // Synthetic cross-track link slicing an unrelated zoom-1 label box must trigger Link through timeline label as look.
  const slicedSc = structuredClone(scTl);
  slicedSc.geography.links.push({
    from: "sc-apu-punchau",
    to: "sc-lake-limna",
    kind: "causal",
    channel: "top",
    label: "Synthetic cross-track link",
    locator: "Synthetic test",
    refs: [0],
  });
  const linkHits = review(slicedSc).filter(f => f.kind === "Link through timeline label");
  assert.ok(linkHits.length > 0, "reviewTimeline must detect vertical link risers slicing event _labelBox");
  assert.ok(linkHits.every(f => f.level === "look"), "timeline link-slice check emits as look");

  // Two events at the same timestamp/track do NOT false-collide at zoom 1 when one is gated to minZoom > 1.
  const [pfTl] = compile({ ids: ["pirate-freedom-timeline"] }).worlds;
  const withZoomed = structuredClone(pfTl);
  const baseEv = withZoomed.geography.events.find(e => (e.minZoom ?? 1) <= 1);
  withZoomed.geography.events.push({
    ...structuredClone(baseEv),
    id: "wave0-zoom-only-detail",
    name: "Zoom-Only Detail Event",
    minZoom: 2.2,
  });
  const zFindings = review(withZoomed);
  assert.ok(
    !zFindings.some(f => f.kind === "Timeline label overlap" && f.what.includes("Zoom-Only Detail Event")),
    "minZoom > 1 event must not trigger zoom-1 Timeline label overlap",
  );
});

test("review.js detects zoom-1 orphans, exterior perimeter detours, cartouche-on-roof collisions, and board link/card issues", () => {
  const { worlds } = compile({
    ids: [
      "wizard-knight-genealogy",
      "sorcerers-house-genealogy",
      "solar-cycle-genealogy",
      "sorcerers-house",
      "iran-turan",
    ],
  });
  const byId = new Map(worlds.map(w => [w.id, w]));

  // 1. Remediated wizard-knight-genealogy clears zoom-1 orphans and hidden edges; mutating edges to minZoom > 1 triggers both gates.
  const wkGen = byId.get("wizard-knight-genealogy");
  const wkFindings = review(wkGen);
  assert.deepEqual(wkFindings.filter(f => f.level === "must"), []);
  assert.ok(!wkFindings.some(f => f.kind === "Zoom-1 orphan nodes"), "remediated wizard-knight-genealogy has zero zoom-1 orphans");
  assert.ok(!wkFindings.some(f => f.kind === "Hidden genealogy edges"), "remediated wizard-knight-genealogy has zero hidden-edge warnings");

  const brokenWk = structuredClone(wkGen);
  for (const e of brokenWk.geography.edges) e.minZoom = 2.0;
  const brokenWkFindings = review(brokenWk);
  const orphanHit = brokenWkFindings.find(f => f.kind === "Zoom-1 orphan nodes");
  const hiddenHit = brokenWkFindings.find(f => f.kind === "Hidden genealogy edges");
  assert.ok(orphanHit && orphanHit.level === "look", "detects zoom-1 orphans when edges are hidden behind minZoom > 1");
  assert.ok(hiddenHit && hiddenHit.level === "look", "detects >40% hidden minZoom > 1 edges on mutated genealogy");

  // 2. Remediated sorcerers-house-genealogy clears perimeter wire detours (and solar-cycle-genealogy stays clean);
  // routing an edge outside the card frame triggers Perimeter wire detour as look.
  const shGen = byId.get("sorcerers-house-genealogy");
  const shgFindings = review(shGen);
  assert.deepEqual(shgFindings.filter(f => f.level === "must"), []);
  assert.ok(!shgFindings.some(f => f.kind === "Perimeter wire detour"), "remediated sorcerers-house-genealogy has zero perimeter detours");
  const scgFindings = review(byId.get("solar-cycle-genealogy"));
  assert.ok(!scgFindings.some(f => f.kind === "Perimeter wire detour"), "does not false-flag normal curves on solar-cycle-genealogy");

  const brokenShg = structuredClone(shGen);
  const maxY = Math.max(...brokenShg.geography.nodes.map(n => n.at[1]));
  const bottomNodes = brokenShg.geography.nodes
    .filter(n => Math.abs(n.at[1] - maxY) < 20)
    .sort((a, b) => a.at[0] - b.at[0]);
  const firstBottom = bottomNodes[0], lastBottom = bottomNodes.at(-1);
  const detourY = maxY + 100;
  brokenShg.geography.edges.push({
    from: firstBottom.id,
    to: lastBottom.id,
    kind: "kin",
    via: [[firstBottom.at[0], detourY], [lastBottom.at[0], detourY]],
    locator: "Letter 1",
    refs: [0],
  });
  const detourHit = review(brokenShg).find(f => f.kind === "Perimeter wire detour");
  assert.ok(detourHit && detourHit.level === "look", "detects exterior perimeter wire detours on mutated genealogy");
  assert.match(detourHit.what, /outside the card frame/);

  // 3. Remediated sorcerers-house clears cartouche-over-structure; moving the cartouche onto the roof triggers it as look.
  const sh = byId.get("sorcerers-house");
  const shFindings = review(sh);
  assert.deepEqual(shFindings.filter(f => f.level === "must"), []);
  assert.ok(!shFindings.some(f => f.kind === "Cartouche over structure"), "remediated sorcerers-house clears cartouche over structure");

  const brokenSh = structuredClone(sh);
  brokenSh.geography.cartouche = [666, 249];
  const cartHit = review(brokenSh).find(f => f.kind === "Cartouche over structure");
  assert.ok(cartHit && cartHit.level === "look", "detects cartouche-on-roof collision on mutated elevation");
  assert.match(cartHit.what, /roof/);

  // 4. Board non-orthogonal link crossings & sparse cards
  const cleanBoard = byId.get("iran-turan");
  const cleanFindings = review(cleanBoard);
  assert.ok(!cleanFindings.some(f => f.kind === "Crossing board links"), "orthogonal elbow board has no non-orthogonal link crossings");
  assert.ok(!cleanFindings.some(f => f.kind === "Sparse board card"), "well-proportioned board has no sparse cards");

  const syntheticBoard = structuredClone(cleanBoard);
  syntheticBoard.geography.hypotheses = [];
  syntheticBoard.geography.spec = [
    { mark: "card", id: "c1", name: "Card One", title: "One", box: [80, 120, 260, 180], note: "Sparse card.", locator: "Ch. 1", refs: [0] },
    { mark: "card", id: "c2", name: "Card Two", title: "Two", text: "Second node in top-right.", box: [700, 120, 220, 90], note: "Second.", locator: "Ch. 2", refs: [0] },
    { mark: "card", id: "c3", name: "Card Three", title: "Three", text: "Third node in bottom-left.", box: [80, 520, 220, 90], note: "Third.", locator: "Ch. 3", refs: [0] },
    { mark: "card", id: "c4", name: "Card Four", title: "Four", text: "Fourth node in bottom-right.", box: [700, 520, 220, 90], note: "Fourth.", locator: "Ch. 4", refs: [0] },
    { mark: "link", id: "l1", from: "c1", to: "c4", bend: "straight", note: "Diagonal A.", locator: "Ch. 1", refs: [0] },
    { mark: "link", id: "l2", from: "c2", to: "c3", bend: "straight", note: "Diagonal B.", locator: "Ch. 2", refs: [0] },
  ];
  const boardFindings = review(syntheticBoard);
  assert.ok(boardFindings.some(f => f.level === "look" && f.kind === "Crossing board links"), "detects non-orthogonal board link crossings");
  assert.ok(boardFindings.some(f => f.level === "look" && f.kind === "Sparse board card"), "detects overly sparse board cards");
});

test("depth.js credits distinct Track B print citations toward sources floors and counts unions alongside edges", () => {
  // 1. Track B: 0 web URLs, single edition in geography.sources + 6 distinct item chapter locators passes sources >= 6.
  const trackB = {
    id: "sample-track-b",
    geography: {
      chart: "genealogy",
      brief: "docs/briefs/sample.md",
      sources: ["Gene Wolfe, The Knight (Tor Books, 2004)"],
      houses: [{ id: "h1" }, { id: "h2" }],
      nodes: Array.from({ length: 12 }, (_, i) => ({
        id: `n${i}`,
        name: `Node ${i}`,
        locator: `Ch. ${i + 1}`,
        refs: [0],
      })),
      unions: [
        { partners: ["n0", "n1"], children: ["n2", "n3", "n4"] },
        { partners: ["n4", "n5"], children: ["n6", "n7", "n8"] },
        { partners: ["n8", "n9"], children: ["n10", "n11"] },
      ],
      edges: [],
    },
    books: [],
  };
  assert.equal(trackBSources(trackB), 12);
  assert.equal(unionLinkCount(trackB.geography.unions), 11);
  const row = measure(trackB, 32000);
  assert.equal(row.metrics.sources, 12);
  assert.equal(row.metrics.unions, 3);
  assert.equal(row.metrics.unionLinks, 11);
  assert.equal(row.metrics.edgeKinds, 2);
  assert.equal(row.metrics.genealogyOrphans, 0);
  assert.equal(row.metrics.genealogyComponents, 1);
  const required = floors("genealogy", row.metrics);
  const ev = evaluate(row.metrics, required);
  assert.deepEqual(ev.failed, []);
  assert.equal(ev.depthScore, 1);
  assert.deepEqual(integrity(trackB, row.metrics, required), []);

  // Track B also credits distinct chapter/letter citations across geography.sources + books[*].sources.
  const splitBooks = {
    id: "sample-track-b-books",
    geography: {
      chart: "land",
      sources: [
        "Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 1, pp. 9–10",
        "Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 2, pp. 11–21",
      ],
    },
    books: [
      {
        sources: [
          "Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 5, pp. 31–42",
          "Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 9, pp. 63–77",
          "Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 34, pp. 241–250",
        ],
        routes: [],
      },
    ],
  };
  assert.equal(trackBSources(splitBooks), 5);
  assert.equal(measure(splitBooks, 80000).metrics.sources, 5);

  // Repeating the exact same chapter cannot pad Track B sources.
  const padded = structuredClone(trackB);
  for (const n of padded.geography.nodes) n.locator = "Ch. 1";
  assert.equal(trackBSources(padded), 1);
  assert.ok(evaluate(measure(padded, 32000).metrics, required).failed.some(d => d.startsWith("sources:")));

  // Diagnostic metrics detect orphans & multiple components accurately.
  const splitTree = {
    nodes: [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }, { id: "e" }],
    unions: [{ partners: ["a", "b"], children: ["c"] }],
    edges: [{ from: "d", to: "d", kind: "identity" }],
  };
  assert.equal(genealogyComponents(splitTree), 3);
  const splitRow = measure({ id: "split", geography: { chart: "genealogy", ...splitTree }, books: [] }, 5000);
  assert.equal(splitRow.metrics.genealogyOrphans, 2);
  assert.equal(splitRow.metrics.genealogyComponents, 3);
});

test("citation-domains.js flags unauthorized PDF hosts (libris.ro, pdfcoffee, etc.) and Reddit while allowing legitimate author/ebook links", () => {
  assert.equal(weakDomain("https://cdn4.libris.ro/userdocspdf/955/Cavalerul%20-%20Gene%20Wolfe.pdf"), "libris.ro");
  assert.deepEqual(
    weakLinks("Romanian PDF https://cdn4.libris.ro/userdocspdf/955/Cavalerul%20-%20Gene%20Wolfe.pdf and https://www.reddit.com/r/genewolfe/comments/abc"),
    ["https://cdn4.libris.ro/userdocspdf/955/Cavalerul%20-%20Gene%20Wolfe.pdf", "https://www.reddit.com/r/genewolfe/comments/abc"],
  );
  for (const [url, expected] of [
    ["https://pdfcoffee.com/book-pdf-free.html", "pdfcoffee.com"],
    ["https://oceanofpdf.com/authors/gene-wolfe/book/", "oceanofpdf.com"],
    ["https://dokumen.pub/some-text.html", "dokumen.pub"],
    ["https://www.scribd.com/document/12345/book", "scribd.com"],
    ["https://anyflip.com/abc/def/", "anyflip.com"],
    ["https://old.reddit.com/r/fantasy", "reddit.com"],
    ["https://www.goodreads.com/book/show/12345", "goodreads.com/book/show/"],
  ]) {
    assert.equal(weakDomain(url), expected, url);
  }
  // DNS boundaries & permitted domains stay unblocked.
  for (const ok of [
    "https://notlibris.ro/file.pdf",
    "https://www.everand.com/book/769201134/A-Brightness-Long-Ago",
    "https://www.patreon.com/csfriedman/posts/history-of-erna-175250867",
    "https://www.goodreads.com/author_blog_posts/12345",
    "Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), Letter 2, p. 20",
  ]) {
    assert.equal(weakDomain(ok), null, ok);
    assert.deepEqual(weakLinks(ok), [], ok);
  }
});
