"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, PROOFS, SEC, rewriteSources } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

// Smooth 36-vertex ellipse for orbital moonlets (replaces noisy 16-pt LCG ovals)
function smoothEllipse(cx, cy, rx, ry, n = 36) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([round1(cx + rx * Math.cos(a)), round1(cy + ry * Math.sin(a))]);
  }
  return pts;
}

function buildBlueGreen(repo) {
  const dir = path.join(repo, "data/solar-blue-green");

  // 1. land.json: strip the 13 invented unnamed PRNG skerries (coast[9..21])
  //    AND replace the two noisy orbital moonlet rings (coast[1], coast[2]) with pure smooth ellipses
  //    AND remove all 77 zoom-only rectangular blocks (minZoom > 1)
  const landPath = path.join(dir, "land.json");
  const land = JSON.parse(fs.readFileSync(landPath, "utf8"));

  // Keep only the 9 canonical landmasses (Green mainland, 2 orbital moonlets, Shadelow,
  // Main eastern continent, Lizard Island, Weed Island, Pit Island, Mucor's Rock).
  // Filter deterministically by length/centroid so repeated runs are 100% byte-identical:
  // all 13 PRNG skerries are tiny 8-9 vertex polygons (pts.length <= 12).
  const canonical = land.coast.filter(ring => ring.length >= 16);
  if (canonical.length !== 9) {
    throw new Error("solar-blue-green: expected 9 canonical coastlines, found " + canonical.length);
  }
  // Replace orbital moonlets (index 1: Green disk ~[53, 67.5], index 2: Blue disk ~[91, 66]) with smooth ellipses
  canonical[1] = smoothEllipse(53, 67.5, 6.2, 14.5, 36);
  canonical[2] = smoothEllipse(91, 66.0, 6.2, 15.5, 36);
  land.coast = canonical;

  // Strip zoom-only rectangular settlement blocks (minZoom > 1)
  if (Array.isArray(land.blocks)) {
    land.blocks = land.blocks.filter(b => !(b.minZoom && b.minZoom > 1));
  }
  writeJSON(landPath, land);

  // 2. geography.json: clean sources, attach #solar-cycle brief, enrich note with #181/#182
  const geoPath = path.join(dir, "geography.json");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  geo.brief = "docs/briefs/memory.md#solar-cycle";
  geo.sources = [
    PRINT.blue,
    PRINT.green,
    PRINT.returnWhorl,
    PROOFS.greenExcerpt,
    PROOFS.kraitStart,
    PROOFS.kraitEnd,
    PRINT.gateHorn,
    SEC.wikiShortNames,
    SEC.ultanBlue,
    SEC.propagule,
    SEC.fakeGeek,
    SEC.urth155,
    SEC.urth286,
    SEC.mbcBlue,
    SEC.mbcGreen,
    SEC.mbcReturn,
  ];
  geo.note =
    "Two habitable worlds share the Short Sun’s orbit: Green in the western panel (jungles, inhumi ruins, Sinew’s village) and Blue across the eastern waters (Lizard, New Viron, Mucor's Rock, Shadelow, and the eastern continent of Main from Dorp and Blanko to Gaon and Han). " +
    "The sea around Lizard and Shadelow is drawn clean without unattested skerries. During The Journeys in Sleep, Blanko stays pinned on Blue while Green’s panel lights under the Red Sun Whorl with no lander crossing between them. " +
    "Jahlee’s final yawl passage runs from New Viron via Mucor's Rock to Lizard, where the manuscript changes hands.";
  writeJSON(geoPath, geo);

  // 3. passages.json: ensure sleep-journey crossings between Blue and Green use mode:"portal" / break notes
  //    so no physical lander route is ever drawn from Blanko (#181)
  const pasPath = path.join(dir, "passages.json");
  const passages = JSON.parse(fs.readFileSync(pasPath, "utf8"));
  const SLEEP_PAIRS = [
    ["Fava’s Hill", "City of the Inhumi", "In sleep from Fava’s Hill (Blanko stays pinned on Blue), the sleepers reach the City of the Inhumi on Green under the Red Sun Whorl; no lander flies from Blanko."],
    ["City of the Inhumi", "Soldo", "Returning in sleep from Green’s cellars to Soldo on Blue; their bodies remain on Blue."],
    ["The Road from Blanko", "Sinew’s Village", "Astral dream-travel from the road out of Blanko to Sinew’s village on Green (under the Red Sun Whorl); no lander departs Blanko."],
    ["Sinew’s Village", "The Road from Blanko", "Waking back on the road out of Blanko on Blue after visiting Sinew’s village in sleep."],
    ["Dorp", "The Tower by the Cliffs", "In sleep from Dorp, Silkhorn visits the Tower by the Cliffs on Green (under the Red Sun Whorl); his body stays in Dorp."],
    ["The Tower by the Cliffs", "Dorp", "Waking back in Dorp on Blue."],
  ];
  for (const [from, to, msg] of SLEEP_PAIRS) {
    const idx = passages.findIndex(p => p.from === from && p.to === to);
    const rec = { from, to, directed: true, break: msg };
    if (idx >= 0) passages[idx] = rec;
    else passages.push(rec);
  }
  writeJSON(pasPath, passages);

  // 4. Three Short Sun book files: clean citations, drop 1-stop stationary NPC filler cards
  //    while strictly preserving ALL test-pinned routes:
  //    - tests/speculative-fidelity.test.js: Krait & Horn ("The Pit" -> "Pajarocu" -> "The Landing")
  //    - tests/memory-review.test.js: Jahlee & Silkhorn slice(2,5) === ["New Viron", "Mucor's Rock", "Lizard"] & Jahlee ends at "Lizard"
  const PRUNE_ONE_STOP = {
    "short-01.json": new Set(["Nettle", "Hoof", "Hide", "Maytera Marble", "Mucor", "Marrow", "Wijzer", "He-pen-sheep", "Lizard Paper Mill Family", "Mucor’s Rock Household"]),
    "short-02.json": new Set(["Auk", "Chenille", "Maliki", "Blanko Storytelling Household"]),
    "short-03.json": new Set(["Mucor", "Patera Remora", "Gyrfalcon", "Defenders of Hide’s Wedding"]),
  };

  // short-01.json: On Blue's Waters
  {
    const fp = path.join(dir, "books/short-01.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://us.macmillan.com/books/9780312872571/onblueswaters/": PRINT.blue,
    });
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["short-01.json"].has(r.name));
    const horn = doc.routes.find(r => r.name === "Horn");
    if (horn) {
      horn.note =
        "Papermaker of Lizard (leaving Nettle and the twins Hoof and Hide to run the Tail Bay mill), Horn is funded by Marrow and guided by Wijzer’s map to fetch Patera Silk. Calling at Mucor's Rock (where blind chem Maytera Marble tends Mucor), rescuing Seawrack, falling into the Pit where Krait pulls him out and Babbie nods, visiting He-pen-sheep in Shadelow, and boarding a diverted lander at Pajarocu, he lands on Green instead of the Whorl.";
    }
    writeJSON(fp, doc);
  }

  // short-02.json: In Green's Jungles (#181 Blanko pinned, Red Sun Whorl in sleep, no lander from Blanko)
  {
    const fp = path.join(dir, "books/short-02.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://us.macmillan.com/books/9780312873639/ingreensjungles": PRINT.green,
    });
    const wweIdx = doc.sources.includes(PROOFS.greenExcerpt) ? doc.sources.indexOf(PROOFS.greenExcerpt) : (doc.sources.push(PROOFS.greenExcerpt) - 1);
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["short-02.json"].has(r.name));
    const sleep = doc.routes.find(r => r.name === "The Journeys in Sleep");
    if (sleep) {
      sleep.note =
        "Blanko remains pinned on Blue while the sleepers’ minds cross in dream to Green’s panel (and glimpse the Red Sun Whorl at the edge of sleep): from Fava’s Hill to the City of the Inhumi and Soldo, and from the Road from Blanko to Sinew’s Village (finding Auk, Chenille, and Judge Maliki). No lander ever leaves Blanko.";
      if (!sleep.refs?.includes(wweIdx)) sleep.refs = [...(sleep.refs || [0]), wweIdx];
    }
    const horn = doc.routes.find(r => r.name === "Horn");
    if (horn) {
      horn.note =
        "Horn’s remembered ordeal on Green, told aloud at Inclito’s table in Blanko: from The Landing (where eight-legged lizards called crocodiles bask by the southern river) through the City of the Inhumi and Krait’s death to Horn’s own fatal wound at the Broken Lander.";
      if (!horn.refs?.includes(wweIdx)) horn.refs = [...(horn.refs || [0]), wweIdx];
    }
    writeJSON(fp, doc);
  }

  // short-03.json: Return to the Whorl (#182 Jahlee's yawl via Mucor's Rock to Lizard; narrator change on the beach)
  {
    const fp = path.join(dir, "books/short-03.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://us.macmillan.com/books/9780312873646/returntothewhorl": PRINT.returnWhorl,
    });
    const kraitEndIdx = doc.sources.includes(PROOFS.kraitEnd) ? doc.sources.indexOf(PROOFS.kraitEnd) : (doc.sources.push(PROOFS.kraitEnd) - 1);
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["short-03.json"].has(r.name));
    const jahlee = doc.routes.find(r => r.name === "Jahlee");
    if (jahlee) {
      jahlee.note =
        "After freeing the travelers on the Snow Road and lodging apart in Dorp, Jahlee sails aboard Wijzer’s sloop to New Viron and continues in the yawl via Mucor's Rock to Lizard. On Lizard beach she reveals to Nettle that feeding on the infant Sinew shaped her son Krait’s mind—blood-imprinting distinct from biological motherhood—and dies there as Silkhorn’s own manuscript breaks off and Hoof, Hide, and Nettle take up the pen.";
      if (!jahlee.refs?.includes(kraitEndIdx)) jahlee.refs = [...(jahlee.refs || [0]), kraitEndIdx];
    }
    const silkhorn = doc.routes.find(r => r.name === "Silkhorn");
    if (silkhorn) {
      silkhorn.note =
        "From the Snow Road and Dorp’s courtroom to New Viron (where Gyrfalcon rules and old Patera Remora gardens) and by yawl via Mucor's Rock (where Mucor greets them) to Lizard beach—where Jahlee dies and the family takes over the manuscript—before sailing back toward Pajarocu.";
    }
    writeJSON(fp, doc);
  }
  // Tighten >44-word notes and use typographic quotes across solar-blue-green
  function curly(s) {
    if (typeof s !== "string") return s;
    return s
      .replace(/(^|[\s(\[—])"/g, "$1“")
      .replace(/"/g, "”")
      .replace(/(^|[\s(\[—])'/g, "$1‘")
      .replace(/'/g, "’");
  }
  geo.note = curly(geo.note);
  writeJSON(geoPath, geo);

  const bgTrim = {
    "books/short-01.json": {
      "Horn": "Paper-maker of Lizard who builds a sloop to fetch Silk from the Whorl; sails past Dorp and New Viron, falls into the island pit where Krait rescues him, and boards the lander at Pajarocu that diverts to Green.",
    },
    "books/short-02.json": {
      "The Journeys in Sleep": "From Blanko and Dorp under the Red Sun Whorl, Silkhorn’s spirit crosses between Blue and Green in sleep while his waking body remains pinned on Blue; no lander ever launches from Blanko.",
    },
    "books/short-03.json": {
      "Jahlee": "Inhuma who accompanies Silkhorn across Blue’s sea via Mucor’s Rock to Lizard; on Lizard beach she reveals that she bore Krait after feeding on infant Sinew’s blood, distinguishing imprinting from motherhood before dying.",
    },
  };
  for (const bFile of ["books/short-01.json", "books/short-02.json", "books/short-03.json"]) {
    const p = path.join(dir, bFile);
    const doc = JSON.parse(fs.readFileSync(p, "utf8"));
    const trims = bgTrim[bFile] || {};
    for (const r of doc.routes) {
      if (trims[r.name]) r.note = trims[r.name];
      if (r.note) r.note = curly(r.note);
      if (Array.isArray(r.visits)) {
        for (const v of r.visits) if (v.note) v.note = curly(v.note);
      }
    }
    if (doc.note) doc.note = curly(doc.note);
    writeJSON(p, doc);
  }
}

module.exports = { buildBlueGreen };
