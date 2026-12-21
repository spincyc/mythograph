"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, rewriteSources } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

function smoothEllipse(cx, cy, rx, ry, n = 36) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([round1(cx + rx * Math.cos(a)), round1(cy + ry * Math.sin(a))]);
  }
  return pts;
}

function curly(s) {
  if (typeof s !== "string") return s;
  return s
    .replace(/(^|[\s(\[—])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s(\[—])'/g, "$1‘")
    .replace(/'/g, "’");
}

function normalizePlaceName(name) {
  if (name === "Mucor's Rock") return "Mucor’s Rock";
  if (name === "Sinew’s Village" || name === "Sinew's Village") return "Qarya (Sinew’s Village)";
  return name;
}

function buildBlueGreen(repo) {
  const dir = path.join(repo, "data/solar-blue-green");

  // 1. land.json: keep 9 canonical landmasses, smooth orbital moonlets, strip zoom blocks
  const landPath = path.join(dir, "land.json");
  const land = JSON.parse(fs.readFileSync(landPath, "utf8"));
  const canonical = land.coast.filter(ring => ring.length >= 16);
  if (canonical.length !== 9) {
    throw new Error("solar-blue-green: expected 9 canonical coastlines, found " + canonical.length);
  }
  canonical[1] = smoothEllipse(56.5, 66.0, 10.5, 10.5, 36);
  canonical[2] = smoothEllipse(87.5, 66.0, 10.5, 10.5, 36);
  land.coast = canonical;
  // Soften The Pit island woodland (forests[2]) into an organic lobed contour (rectFill < 0.72)
  if (Array.isArray(land.forests) && land.forests.length > 2) {
    land.forests[2] = [
      [626, 404], [634, 384], [652, 370], [670, 386], [696, 368],
      [710, 392], [692, 410], [708, 434], [682, 446], [662, 426],
      [636, 442], [638, 418],
    ];
  }
  if (Array.isArray(land.blocks)) {
    land.blocks = land.blocks.filter(b => !(b.minZoom && b.minZoom > 1));
  }
  writeJSON(landPath, land);

  // 2. geography.json: 100% Track B citations, forestDensity cap (~480-580 KiB full SVG & crisp labels!),
  //    curly Mucor’s Rock, accurate Return Afterword scribe attribution (Hoof, Daisy, Hide & Vadsig)
  const geoPath = path.join(dir, "geography.json");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  geo.brief = "docs/briefs/memory.md#solar-cycle";
  geo.forestDensity = 0.16;
  geo.sources = [
    PRINT.blue,
    PRINT.green,
    PRINT.returnWhorl,
    PRINT.exodus,
    PRINT.gateHorn,
  ];
  geo.note =
    "Two habitable worlds share the Short Sun’s orbit: Green in the western panel (jungles, inhumi ruins, Great Sewer, Breeding Swamps, Auk’s Colony, and Qarya) and Blue across the eastern waters (Lizard, New Viron, Beled, Mucor’s Rock, Shadelow’s Land of Fires, Wichote and Pajarocu, and Main from Dorp and Blanko to Gaon and Han). " +
    "The sea around Lizard and Shadelow is drawn clean without unattested skerries. During The Journeys in Sleep, Blanko stays pinned on Blue while Green’s panel lights under the Red Sun Whorl with no lander crossing between them. " +
    "Jahlee’s final yawl passage runs from New Viron via Mucor’s Rock to Lizard; after Silkhorn and Nettle sail away, Hoof, Daisy, Hide, and Vadsig bind the Lizard Island trilogy.";
  writeJSON(geoPath, geo);

  // 3. places.json: fix Mucor’s Rock curly apostrophe, rename Sinew's Village -> Qarya (Sinew’s Village),
  //    add Land of Fires, Beled, Great Sewer, Breeding Swamps, Auk’s Colony; spread Blanko/Soldo/Fava cluster
  const placesPath = path.join(dir, "places.json");
  const places = JSON.parse(fs.readFileSync(placesPath, "utf8"));

  // Fix Mucor’s Rock & Qarya (Sinew’s Village) keys cleanly and idempotently
  if (places.settlements["Mucor's Rock"]) {
    places.settlements["Mucor’s Rock"] = places.settlements["Mucor's Rock"];
    delete places.settlements["Mucor's Rock"];
  }
  if (places.settlements["Sinew’s Village"]) {
    places.settlements["Qarya (Sinew’s Village)"] = places.settlements["Sinew’s Village"];
    delete places.settlements["Sinew’s Village"];
  }
  places.settlements["Qarya (Sinew’s Village)"] = {
    at: [292, 812],
    offset: [-26, 24],
    major: true,
    kind: "fortress",
  };

  // Fix coastal & border label clips cleanly inland
  places.settlements["The Landing"] = {
    at: [316, 172],
    offset: [0, 16],
    kind: "landmark",
  };
  places.settlements["He-pen-sheep’s Camp"] = {
    at: [472, 458],
    offset: [0, 14],
    kind: "camp",
  };
  places.settlements["The Nadi Landing"] = {
    at: [1112, 690],
    offset: [10, -10],
    kind: "landmark",
  };
  places.settlements["New Viron"] = {
    at: [1026, 458],
    offset: [12, -14],
    major: true,
    kind: "port",
  };

  // Spread crowded Blanko / Soldo / Fava's Hill / The Cornfields cluster
  places.settlements["Blanko"] = { at: [1174, 408], offset: [-14, -8], major: true, kind: "fortress" };
  places.settlements["The Cornfields"] = { at: [1228, 406], offset: [10, 4], kind: "battlefield" };
  places.settlements["Fava’s Hill"] = { at: [1234, 330], offset: [-12, -10], kind: "cross" };
  places.settlements["Soldo"] = { at: [1308, 330], offset: [12, 4], major: true, kind: "capital" };

  // Promote / add missing canonical stops cleanly without label crowding
  places.settlements["Land of Fires"] = { at: [464, 344], offset: [0, 16], kind: "camp" };
  places.settlements["Beled"] = { at: [1004, 286], offset: [12, 4], kind: "port" };
  places.settlements["Great Sewer"] = { at: [136, 448], offset: [10, 14], kind: "ruin" };
  places.settlements["Breeding Swamps"] = { at: [148, 578], offset: [0, 16], kind: "landmark" };
  places.settlements["Auk’s Colony"] = { at: [306, 224], offset: [-12, 4], kind: "camp" };
  // Remove Land of Fires from details since it is now a zoom-1 settlement
  if (places.details && places.details["Land of Fires"]) {
    delete places.details["Land of Fires"];
  }

  // Adjust nearby titles for crisp breathing room
  places.titles["Shadelow"] = { at: [458, 392], angle: 0, size: 15, kind: "polity" };
  places.titles["7 · the Neighbours"] = { at: [506, 488], angle: 0, size: 12, kind: "plain" };
  places.titles["15 · Fava dies"] = { at: [1304, 362], angle: 0, size: 12, kind: "plain" };
  places.titles["16 · Soldo beaten"] = { at: [1282, 434], angle: 0, size: 12, kind: "plain" };
  places.titles["Green"] = { at: [274, 608], angle: 0, size: 30, kind: "polity" };
  writeJSON(placesPath, places);

  // 4. passages.json: normalize Mucor’s Rock & Qarya (Sinew’s Village), preserve sleep break portals,
  //    and add clean passages for Land of Fires, Beled, Great Sewer, Breeding Swamps, Auk’s Colony
  const pasPath = path.join(dir, "passages.json");
  const rawPassages = JSON.parse(fs.readFileSync(pasPath, "utf8"));
  const passages = rawPassages.map(p => ({
    ...p,
    from: normalizePlaceName(p.from),
    to: normalizePlaceName(p.to),
    ...(p.break ? { break: curly(p.break).replace(/Sinew’s village/gi, "Qarya (Sinew’s Village)") } : {}),
  }));
  function upsertPassage(rec) {
    const idx = passages.findIndex(p => p.from === rec.from && p.to === rec.to);
    if (idx >= 0) passages[idx] = rec;
    else passages.push(rec);
  }
  const SLEEP_PAIRS = [
    ["Fava’s Hill", "City of the Inhumi", "In sleep from Fava’s Hill (Blanko stays pinned on Blue), the sleepers reach the City of the Inhumi on Green under the Red Sun Whorl; no lander flies from Blanko."],
    ["City of the Inhumi", "Soldo", "Returning in sleep from Green’s cellars to Soldo on Blue; their bodies remain on Blue."],
    ["The Road from Blanko", "Qarya (Sinew’s Village)", "Astral dream-travel from the road out of Blanko to Qarya (Sinew’s Village) on Green under the Red Sun Whorl; no lander departs Blanko."],
    ["Qarya (Sinew’s Village)", "The Road from Blanko", "Waking back on the road out of Blanko on Blue after visiting Qarya in sleep."],
    ["Dorp", "The Tower by the Cliffs", "In sleep from Dorp, Silkhorn visits the Tower by the Cliffs on Green under the Red Sun Whorl; his body stays in Dorp."],
    ["The Tower by the Cliffs", "Dorp", "Waking back in Dorp on Blue."],
  ];
  for (const [from, to, msg] of SLEEP_PAIRS) {
    upsertPassage({ from, to, directed: true, break: msg });
  }
  // New canonical stop passages
  upsertPassage({ from: "The Pit", to: "Land of Fires", via: [[558, 360]], mode: "sea" });
  upsertPassage({ from: "Land of Fires", to: "He-pen-sheep’s Camp", via: [[496, 386]], mode: "land" });
  upsertPassage({ from: "Dorp", to: "Beled", via: [[974, 206]], mode: "sea" });
  upsertPassage({ from: "Beled", to: "New Viron", via: [[1006, 372]], mode: "sea" });
  upsertPassage({ from: "City of the Inhumi", to: "Great Sewer", via: [[176, 418]], mode: "land" });
  upsertPassage({ from: "Great Sewer", to: "The Small Settlement", via: [[218, 486]], mode: "land" });
  upsertPassage({ from: "Great Sewer", to: "Breeding Swamps", via: [[142, 514]], mode: "land" });
  upsertPassage({ from: "Breeding Swamps", to: "The Broken Lander", via: [[186, 636]], mode: "land" });
  upsertPassage({ from: "Where Krait Dies", to: "Breeding Swamps", via: [[190, 532]], mode: "land" });
  upsertPassage({ from: "The Landing", to: "Auk’s Colony", via: [[312, 218]], mode: "land" });
  upsertPassage({ from: "Auk’s Colony", to: "Qarya (Sinew’s Village)", via: [[346, 536]], mode: "land" });
  writeJSON(pasPath, passages);

  // 5. Three Short Sun book files: 100% Track B citations, curly Mucor’s Rock,
  //    canonical new stops, accurate Return Afterword scribe attribution (Hoof, Daisy, Hide & Vadsig)
  const PRUNE_ONE_STOP = {
    "short-01.json": new Set(["Nettle", "Hoof", "Hide", "Maytera Marble", "Mucor", "Marrow", "Wijzer", "He-pen-sheep", "Lizard Paper Mill Family", "Mucor’s Rock Household"]),
    "short-02.json": new Set(["Auk", "Chenille", "Maliki", "Blanko Storytelling Household"]),
    "short-03.json": new Set(["Mucor", "Patera Remora", "Gyrfalcon", "Defenders of Hide’s Wedding"]),
  };

  function cleanBookDoc(doc, defaultPrint, pruneSet) {
    rewriteSources(doc, {}, defaultPrint);
    const ensure = src => {
      let i = doc.sources.indexOf(src);
      if (i === -1) { i = doc.sources.length; doc.sources.push(src); }
      return i;
    };
    const pIdx = ensure(defaultPrint);
    ensure(PRINT.gateHorn);

    doc.routes = doc.routes.filter(r => !pruneSet.has(r.name) && r.stops.length > 1);
    for (const r of doc.routes) {
      r.stops = r.stops.map(normalizePlaceName);
      if (Array.isArray(r.visits)) {
        for (const v of r.visits) {
          v.place = normalizePlaceName(v.place);
          if (v.label) v.label = normalizePlaceName(curly(v.label));
          if (v.note) v.note = curly(v.note).replace(/Mucor's Rock/g, "Mucor’s Rock");
        }
      }
      if (r.note) r.note = curly(r.note).replace(/Mucor's Rock/g, "Mucor’s Rock");
    }
    if (doc.note) doc.note = curly(doc.note).replace(/Mucor's Rock/g, "Mucor’s Rock");
    return { pIdx };
  }

  function pruneUnusedSources(doc) {
    const used = new Set();
    for (const r of doc.routes) {
      for (const idx of (r.refs || [])) used.add(idx);
      for (const v of (r.visits || [])) for (const idx of (v.refs || [])) used.add(idx);
    }
    const kept = doc.sources.map((_, i) => i).filter(i => used.has(i));
    if (kept.length < doc.sources.length) {
      const remap = new Map(kept.map((o, n) => [o, n]));
      doc.sources = kept.map(i => doc.sources[i]);
      const fix = arr => {
        if (!Array.isArray(arr)) return arr;
        const out = arr.filter(i => remap.has(i)).map(i => remap.get(i));
        return out.length ? out : [0];
      };
      for (const r of doc.routes) {
        if (Array.isArray(r.refs)) r.refs = fix(r.refs);
        if (Array.isArray(r.visits)) for (const v of r.visits) if (Array.isArray(v.refs)) v.refs = fix(v.refs);
      }
    }
  }

  // short-01.json: On Blue’s Waters (chs. 1-16)
  {
    const fp = path.join(dir, "books/short-01.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    const { pIdx } = cleanBookDoc(doc, PRINT.blue, PRUNE_ONE_STOP["short-01.json"]);
    const horn = doc.routes.find(r => r.name === "Horn");
    if (horn) {
      horn.note =
        "Paper-maker of Lizard who builds a sloop to fetch Silk from the Whorl; sails via New Viron and Mucor’s Rock, falls into the Pit where Krait rescues him, crosses Shadelow’s cold Land of Fires, and boards the diverted lander at Pajarocu.";
      // Idempotently insert "Land of Fires" between "The Pit" and "He-pen-sheep’s Camp"
      if (!horn.stops.includes("Land of Fires")) {
        const pitIdx = horn.stops.indexOf("The Pit");
        if (pitIdx >= 0) {
          horn.stops.splice(pitIdx + 1, 0, "Land of Fires");
          if (Array.isArray(horn.visits)) {
            horn.visits.splice(pitIdx + 1, 0, {
              id: "horn/land-of-fires",
              place: "Land of Fires",
              label: "Land of Fires",
              locator: "Blue · ch. 10",
              note: "Reaches the cold volcanic shore of Shadelow’s Land of Fires before trekking south toward He-pen-sheep’s Camp and Pajarocu.",
              refs: [pIdx],
            });
          }
        }
      }
    }
    pruneUnusedSources(doc);
    writeJSON(fp, doc);
  }

  // short-02.json: In Green’s Jungles (chs. 1-25)
  {
    const fp = path.join(dir, "books/short-02.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    const { pIdx } = cleanBookDoc(doc, PRINT.green, PRUNE_ONE_STOP["short-02.json"]);
    const sleep = doc.routes.find(r => r.name === "The Journeys in Sleep");
    if (sleep) {
      sleep.note =
        "From Blanko and Dorp under the Red Sun Whorl, Silkhorn’s spirit crosses between Blue and Green in sleep (visiting the inhumi ruins and Qarya) while his waking body remains pinned on Blue; no lander ever launches from Blanko.";
    }
    const horn = doc.routes.find(r => r.name === "Horn");
    if (horn) {
      horn.note =
        "Horn’s remembered ordeal on Green, told aloud at Inclito’s table in Blanko: from The Landing through the City of the Inhumi, the Great Sewer, Breeding Swamps, and Krait’s death to Horn’s fatal wound at the Broken Lander.";
      if (!horn.stops.includes("Great Sewer")) {
        const ciIdx = horn.stops.indexOf("City of the Inhumi");
        if (ciIdx >= 0) {
          horn.stops.splice(ciIdx + 1, 0, "Great Sewer");
          if (Array.isArray(horn.visits)) {
            horn.visits.splice(ciIdx + 1, 0, {
              id: "horn/great-sewer",
              place: "Great Sewer",
              label: "Great Sewer",
              locator: "Green · chs. 4–5",
              note: "Escapes the inhumi towers through the vast Neighbor-built Great Sewer beneath the city with the black sword.",
              refs: [pIdx],
            });
          }
        }
      }
      if (!horn.stops.includes("Breeding Swamps")) {
        const kdIdx = horn.stops.indexOf("Where Krait Dies");
        if (kdIdx >= 0) {
          horn.stops.splice(kdIdx + 1, 0, "Breeding Swamps");
          if (Array.isArray(horn.visits)) {
            horn.visits.splice(kdIdx + 1, 0, {
              id: "horn/breeding-swamps",
              place: "Breeding Swamps",
              label: "Breeding Swamps",
              locator: "Green · ch. 10; Return ch. 19",
              note: "Crosses Green’s stagnant Breeding Swamps where inhumi raise flower-trimmed mating huts before reaching the Broken Lander.",
              refs: [pIdx],
            });
          }
        }
      }
    }
    // Add canonical 2-stop route for Auk & Chenille's colony on Green (idempotent)
    if (!doc.routes.some(r => r.name === "Auk & Chenille")) {
      doc.routes.push({
        name: "Auk & Chenille",
        stops: ["The Landing", "Auk’s Colony", "Qarya (Sinew’s Village)"],
        note: "Settled on Green from the Whorl at the close of Exodus ch. 16, Auk and Chenille found a jungle colony and cross paths with Sinew’s palisaded town of Qarya.",
        refs: [pIdx],
        visits: [
          { id: "auk-chenille/the-landing", place: "The Landing", label: "The Landing", locator: "Exodus · ch. 16", note: "Exodus descent craft lands Auk, Chenille, and Viron’s thieves on Green’s northern shore.", refs: [pIdx] },
          { id: "auk-chenille/auks-colony", place: "Auk’s Colony", label: "Auk’s Colony", locator: "Green · ch. 24", note: "Auk and Chenille establish a fortified human outpost amid Green’s carnivorous jungle.", refs: [pIdx] },
          { id: "auk-chenille/qarya", place: "Qarya (Sinew’s Village)", label: "Qarya (Sinew’s Village)", locator: "Green · chs. 24–25", note: "Silkhorn’s sleep visit finds Auk and Chenille inside Colonel Abanja’s palisaded town of Qarya alongside Sinew and Bala.", refs: [pIdx] },
        ],
      });
    }
    pruneUnusedSources(doc);
    writeJSON(fp, doc);
  }

  // short-03.json: Return to the Whorl (chs. 1-20 & Afterword; preserved selection-identity!)
  {
    const fp = path.join(dir, "books/short-03.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    doc.title = "Return to the Whorl";
    doc.series = "The Book of the Short Sun";
    const { pIdx } = cleanBookDoc(doc, PRINT.returnWhorl, PRUNE_ONE_STOP["short-03.json"]);
    const jahlee = doc.routes.find(r => r.name === "Jahlee");
    if (jahlee) {
      jahlee.note =
        "Inhuma who accompanies Silkhorn across Blue’s sea via Mucor’s Rock to Lizard; on Lizard beach (ch. 15) she reveals she bore Krait after feeding on infant Sinew’s blood before dying.";
    }
    const silkhorn = doc.routes.find(r => r.name === "Silkhorn");
    if (silkhorn) {
      silkhorn.note =
        "From the Snow Road and Dorp’s courtroom to New Viron and by yawl via Mucor’s Rock to Lizard beach—where Jahlee dies—before sailing away with Nettle, Seawrack, Marble, and Oreb (leaving Hoof, Daisy, Hide, and Vadsig to bind the trilogy).";
    }
    const nettle = doc.routes.find(r => r.name === "Nettle");
    if (nettle) {
      nettle.note =
        "After receiving Jahlee’s confession on Lizard beach, Nettle sails away with Silkhorn, Seawrack, Maytera Marble, and Oreb toward Pajarocu while Hoof, Daisy, Hide, and Vadsig edit the Short Sun books on Lizard.";
    }
    // Include Trivigaunti coastal town Beled on Wijzer's coastal passage from Dorp to New Viron
    const wijzer = doc.routes.find(r => r.name === "Wijzer");
    if (wijzer && !wijzer.stops.includes("Beled")) {
      wijzer.stops = ["Dorp", "Beled", "New Viron"];
      wijzer.note = "Captain Wijzer sails south from Dorp past the Trivigaunti coastal port of Beled to New Viron.";
      wijzer.visits = [
        { id: "wijzer/dorp", place: "Dorp", label: "Dorp", locator: "Return · ch. 11", note: "Embarks from Dorp’s harbor carrying the travelers southward down Main’s coast.", refs: [pIdx] },
        { id: "wijzer/beled", place: "Beled", label: "Beled", locator: "Return · ch. 13", note: "Skirts the Trivigaunti coastal settlement of Beled along Main’s western shore.", refs: [pIdx] },
        { id: "wijzer/new-viron", place: "New Viron", label: "New Viron", locator: "Return · ch. 15", note: "Reaches New Viron before the crossing to Mucor’s Rock and Lizard Island.", refs: [pIdx] },
      ];
    }
    pruneUnusedSources(doc);
    writeJSON(fp, doc);
  }

  // Preserve map.json collection title
  const mapPath = path.join(dir, "map.json");
  const mapDoc = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  mapDoc.title = "The Solar Cycle";
  writeJSON(mapPath, mapDoc);
}

module.exports = { buildBlueGreen };
