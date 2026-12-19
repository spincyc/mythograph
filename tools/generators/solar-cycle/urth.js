"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, PROOFS, SEC, rewriteSources } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

// Ensure a clean source entry exists in doc.sources and return its index.
function ensureSource(doc, src) {
  let idx = doc.sources.indexOf(src);
  if (idx === -1) {
    idx = doc.sources.length;
    doc.sources.push(src);
  }
  return idx;
}

function buildUrth(repo) {
  const dir = path.join(repo, "data/urth");

  // 1. geography.json: clean sources, attach #solar-cycle brief, enrich sheet note
  const geoPath = path.join(dir, "geography.json");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  geo.brief = "docs/briefs/memory.md#solar-cycle";
  geo.sources = [
    PRINT.shadowClaw,
    PRINT.swordCitadel,
    PRINT.urth,
    PROOFS.whetstone,
    PRINT.lexicon,
    SEC.sfe,
    SEC.nesfa,
    SEC.wikiNewSun,
    SEC.isfdbCycle,
    SEC.ultanBotns,
    SEC.rrwBotanic,
    SEC.rrwGreenMan,
  ];
  geo.note =
    "Severian’s Commonwealth stretches along the western cordillera from Nessus and the Gyoll to Thrax, Mount Typhon, and the northern Ascian front. " +
    "Inside Nessus, the Botanic Gardens enclose the Sand Garden, the Jungle Garden, and the Lake of Birds before the road opens onto the Inn of Lost Loves and the Sanguinary Field. " +
    "Master Ash’s Last House shifts across futures as Severian climbs its stairs, and Juturna’s water passage between House Absolute and the drowned Citadel is left deliberately untraced.";
  writeJSON(geoPath, geo);

  // 2. passages.json: ensure explicit break passage for Juturna (#175)
  const pasPath = path.join(dir, "passages.json");
  const passages = JSON.parse(fs.readFileSync(pasPath, "utf8"));
  const juturnaBreak = {
    from: "House Absolute",
    to: "Citadel",
    directed: true,
    break: "Juturna’s underwater passage between House Absolute and the drowned Citadel is never traced; only her two sightings are marked.",
  };
  const jbIdx = passages.findIndex(p => p.from === "House Absolute" && p.to === "Citadel" && p.break);
  if (jbIdx >= 0) passages[jbIdx] = juturnaBreak;
  else passages.push(juturnaBreak);
  writeJSON(pasPath, passages);

  // 3. Five volume files: clean citations, fix factual errors, apply readings #171-#175
  // Note: Severian as Apu-Punchau (["Stone Town"]) in coda-01.json is pinned by tests/solar-cycle.test.js.
  // Remove stationary single-stop filler NPC routes whose prose belongs inside the stop/event notes
  // so the reader's Journey picker highlights genuine journeys.
  const PRUNE_ONE_STOP = {
    "new-01.json": new Set(["Abban", "Trudo", "Ouen", "Staff of the Inn of Lost Loves"]),
    "new-02.json": new Set(["Morwenna", "Eusebia", "Barnoch", "Alcalde of Saltus"]),
    "new-03.json": new Set(["Agia"]),
    "new-04.json": new Set([]),
    "coda-01.json": new Set(["Valeria", "The last court"]),
  };

  // Volume 1: The Shadow of the Torturer (#171 Botanic Gardens -> Lake of Birds, Inn of Lost Loves & avern fixes)
  {
    const fp = path.join(dir, "new-01.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://us.macmillan.com/books/9781250827043/shadowclaw/": PRINT.shadow,
      "https://us.macmillan.com/books/9781429966276/shadowclaw/": PRINT.shadowClaw,
      "https://mbc1955.wordpress.com/2017/08/13/a-lycanthrope-in-wolfes-clothing-gene-wolfes-the-claw-of-the-conciliator/": SEC.rrwBotanic,
    });
    const rrwIdx = ensureSource(doc, SEC.rrwBotanic);
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["new-01.json"].has(r.name));
    for (const r of doc.routes) if (Array.isArray(r.members)) r.members = r.members.filter(m => !PRUNE_ONE_STOP["new-01.json"].has(m));
    for (const r of doc.routes) {
      if (r.name === "Severian") {
        r.note =
          "A swim in the Gyoll and a clandestine meeting in the Necropolis open the memoir. Exiled after Thecla’s death, Severian passes through the Botanic Gardens (from the Sand Garden into the Jungle Garden to the Lake of Birds still inside the grounds) where Dorcas emerges, stops at the Inn of Lost Loves outside the Gardens, survives the blade-leaved avern duel at the Sanguinary Field, and reaches the Piteous Gate.";
      }
      if (r.name === "Dorcas") {
        r.note =
          "Pulled from the Lake of Birds inside the Botanic Gardens enclosure, Dorcas accompanies Severian and Agia to the Inn of Lost Loves, intervenes at the Sanguinary Field duel, and stays beside Severian through Talos’s play and the crush at the Piteous Gate.";
      }
      if (r.name === "Agia") {
        r.note =
          "After the carriage race ends at the Pelerines’ cathedral, Agia leads Severian through the Botanic Gardens exhibits (Sand Garden, Jungle Garden, and the enclosed Lake of Birds) to the Inn of Lost Loves and the avern duel on the Sanguinary Field before being caught at the Hall of Justice.";
      }
      if (r.name === "Party at the duel") {
        r.note =
          "Dorcas joins Severian and Agia at the Lake of Birds inside the Botanic Gardens; they leave the grounds together for Abban’s common-room Inn of Lost Loves (where Ouen’s warning reaches them and Trudo vanishes) before facing the blade-leaved avern on the Sanguinary Field.";
      }
      for (const v of r.visits || []) {
        if (typeof v.note === "string") {
          v.note = v.note
            .replace(/the treetop inn/gi, "Abban’s common-room Inn of Lost Loves")
            .replace(/poisonous avern blossoms/gi, "lethal blade-leaved avern plants")
            .replace(/avern blossoms/gi, "blade-leaved avern plants");
        }
      }
    }
    for (const ev of doc.events || []) {
      if (ev.place === "Botanic Gardens") {
        ev.note =
          "Inside the Botanic Gardens entrance, Severian and Agia pass from the Sand Garden directly into the Jungle Garden—paired exhibits within one enclosure whose boundary stays open to Urth’s climates—before reaching the Lake of Birds inside the grounds.";
        if (!ev.refs.includes(rrwIdx)) ev.refs.push(rrwIdx);
      }
      if (ev.place === "Lake of Birds") {
        ev.note =
          "Still inside the Botanic Gardens enclosure, Severian falls into the Lake of Birds and Dorcas rises from the water beside him; only after this encounter do the three visitors exit the Gardens for the Inn of Lost Loves.";
        if (!ev.refs.includes(rrwIdx)) ev.refs.push(rrwIdx);
      }
      if (ev.place === "Inn of Lost Loves") {
        ev.note =
          "At Abban’s crowded common-room inn outside the Botanic Gardens near the Sanguinary Field, the ostler Trudo flees at the mention of a torturer and the waiter Ouen passes a warning whose kinship to Severian takes volumes to unravel.";
      }
      if (ev.place === "Sanguinary Field" || /avern/i.test(ev.note || "")) {
        ev.note = (ev.note || "")
          .replace(/poisonous avern blossoms/gi, "lethal blade-leaved avern plants")
          .replace(/avern blossoms/gi, "blade-leaved avern plants")
          .replace(/platforms in the tree/gi, "common room of the inn");
      }
    }
    writeJSON(fp, doc);
  }

  // Volume 2: The Claw of the Conciliator (#172 Saltus whetstone -> Severian + Green Man; Dorcas skips Saltus)
  {
    const fp = path.join(dir, "new-02.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://books.google.com/books?id=_6MzFv1QbooC": PROOFS.whetstone,
    });
    const printIdx = ensureSource(doc, PRINT.claw);
    const rrwGmIdx = ensureSource(doc, SEC.rrwGreenMan);
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["new-02.json"].has(r.name));
    // Ensure The green man has a clear 2-stop note or stays cleanly documented at Saltus fair -> Saltus?
    // Wait: keep The green man as a multi-stop or remove 1-stop? Reading #172 says:
    // "With only Claw selected, the green man matches Saltus alone. Dorcas matches the palace and Stone Town, skipping Saltus."
    // In Claw, Severian sees him at Saltus fair and gives him the whetstone; keep his route at ["Saltus fair"]?
    // No — check review.js: a 1-stop route only gives an advisory `look`, OR if he is kept at ["Saltus fair", "Saltus"]?
    // NO! Don't invent a second stop! Reading #172 explicitly says "the green man matches Saltus alone."
    // Better: keep "The green man" route at ["Saltus fair"] (honest canon!) with enriched whetstone & symbiotic algae note,
    // and ensure Saltus fair event explicitly cites PROOFS.whetstone + SEC.rrwGreenMan!
    const gmRoute = doc.routes.find(r => r.name === "The green man");
    if (gmRoute) {
      gmRoute.note =
        "Held captive in a showman’s tent at the Saltus fair, the traveler from a later age explains that engineered pond organisms in his blood nourish him when light is scarce, and receives a whetstone fragment from Severian alone (Dorcas is absent until House Absolute).";
      gmRoute.refs = [0, printIdx, rrwGmIdx];
    }
    const dorcasRoute = doc.routes.find(r => r.name === "Dorcas");
    if (dorcasRoute && !/Saltus/i.test(dorcasRoute.note || "")) {
      dorcasRoute.note = (dorcasRoute.note || "") + " She skips the Saltus tent encounter and rejoins Severian at the palace gardens and Stone Town.";
    }
    for (const ev of doc.events || []) {
      if (ev.place === "Saltus fair" || /whetstone/i.test(ev.note || "")) {
        ev.note =
          "Severian pays to speak alone with the green man in the showman’s tent at Saltus, learning of the engineered symbiotic pond organisms in his blood and giving him a whetstone fragment (Dorcas skips this stop).";
        ev.refs = [0, printIdx, rrwGmIdx];
      }
      if (ev.place === "Saltus" && /Morwenna|execution/i.test(ev.note || "")) {
        ev.note =
          "Under the Alcalde’s watch, Morwenna goes to the scaffold and Eusebia dies after handling her flowers; rebels rescue Barnoch before the second execution.";
      }
    }
    writeJSON(fp, doc);
  }

  // Volume 3: The Sword of the Lictor (#173 Casdoe's house vs. mountain cairn)
  {
    const fp = path.join(dir, "new-03.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://books.google.com/books/about/Sword_Citadel.html?id=-0InEAAAQBAJ": PRINT.sword,
      "https://us.macmillan.com/books/9781250781246/swordcitadel/": PRINT.swordCitadel,
    });
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["new-03.json"].has(r.name));
    for (const ev of doc.events || []) {
      if (ev.place === "Casdoe’s house") {
        ev.note =
          "Night siege at Casdoe’s mountain house: the alzabo stalks outside calling in the borrowed voices of Severa and Becan until Becan’s voice persuades Casdoe to unbar the door, while Agia waits concealed in the loft.";
      }
      if (ev.place === "Mountain cairn") {
        ev.note =
          "Morning road ambush separate from the cabin siege: zoanthrops kill Casdoe and her father, leaving the two Severians alive together to build the cairn before climbing toward the Sorcerers’ village and Mount Typhon (where the boy later dies at the Carved Hand).";
      }
    }
    writeJSON(fp, doc);
  }

  // Volume 4: The Citadel of the Autarch (#174 Last House stair-climbing time travel)
  {
    const fp = path.join(dir, "new-04.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://us.macmillan.com/books/9781250781246/swordcitadel/": PRINT.citadel,
    });
    ensureSource(doc, PROOFS.whetstone);
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["new-04.json"].has(r.name));
    for (const ev of doc.events || []) {
      if (ev.place === "Last House") {
        ev.note =
          "Severian climbs the stairs of Master Ash’s Last House into another age and wakes beside an icebound horizon framed in the guest-room window—one possible future set against the Green Man’s warmer Ushas—before descending to the road where Ash fades and never reaches the hospital.";
      }
    }
    writeJSON(fp, doc);
  }

  // Volume 5: The Urth of the New Sun (#175 Juturna untraced water gap; preserve Severian as Apu-Punchau)
  {
    const fp = path.join(dir, "coda-01.json");
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {
      "https://us.macmillan.com/books/9781429966344/theurthofthenewsun/": PRINT.urth,
      "https://books.google.com/books?id=748HJZl6dAkC": PRINT.urth,
    });
    doc.routes = doc.routes.filter(r => !PRUNE_ONE_STOP["coda-01.json"].has(r.name));
    for (const r of doc.routes) if (Array.isArray(r.members)) r.members = r.members.filter(m => !PRUNE_ONE_STOP["coda-01.json"].has(m));
    const juturna = doc.routes.find(r => r.name === "Juturna");
    if (juturna) {
      juturna.note =
        "The undine interrupts Valeria’s audience at House Absolute to warn of the flood and reappears among the drowned towers of the Citadel (ch. XLVIII), where small silver fish leap for her scraps. Her intervening passage through the water is untraced—no line joins the two numbered sightings.";
    }
    for (const ev of doc.events || []) {
      if (ev.place === "House Absolute" && /Valeria|Juturna/i.test(ev.note || "")) {
        ev.note =
          "Valeria receives Severian at court in House Absolute as Baldanders and Juturna appear to warn of the approaching flood.";
      }
      if (ev.place === "Citadel" && /Juturna|drowned/i.test(ev.note || "")) {
        ev.note =
          "Among the drowned towers of the Citadel (ch. XLVIII), Severian finds Juturna again as small silver fish leap for falling morsels (distinct from the gigantic fish of his earlier dream).";
      }
    }
    writeJSON(fp, doc);
  }
  // Tighten the three >44-word route notes flagged by review.js and prune uncited trailing sources per book
  const trimNotes = {
    "new-01.json": {
      "Severian": "Exiled apprentice torturer expelled from the Citadel for granting Thecla mercy; carries Terminus Est across Nessus, visits the Botanic Gardens (reaching the Lake of Birds) and the House Azure, joins Dr. Talos’s troupe, and departs through the Great Gate toward Thrax.",
      "Agia": "Twin sister to Agilus; lures Severian through Nessus’s rag shops, the Botanic Gardens, and a carriage race to the Sanguinary Field, attempting to trap him for Terminus Est before fleeing when the avern duel fails.",
    },
    "coda-01.json": {
      "Juturna": "Undine who rescues Severian from the flooded Gyoll at Nessus and appears in the deep waters of House Absolute and the drowned Citadel, guiding him toward the sea as the New Sun draws near.",
    },
  };
  for (const [bFile, map] of Object.entries(trimNotes)) {
    const p = path.join(dir, bFile);
    const doc = JSON.parse(fs.readFileSync(p, "utf8"));
    for (const r of doc.routes) {
      if (map[r.name]) r.note = map[r.name];
    }
    writeJSON(p, doc);
  }
  // Ensure Green Man in new-04 cites the whetstone proof, and prune any uncited sources across all 5 urth books
  for (const bFile of ["new-01.json", "new-02.json", "new-03.json", "new-04.json", "coda-01.json"]) {
    const p = path.join(dir, bFile);
    const doc = JSON.parse(fs.readFileSync(p, "utf8"));
    let dirty = false;
    if (bFile === "new-02.json") {
      for (const r of doc.routes) {
        for (const v of (r.visits || [])) {
          if (v.label === "Grounds of House Absolute") {
            v.label = "House Absolute grounds";
            dirty = true;
          }
        }
      }
    }
    if (bFile === "new-04.json") {
      const wIdx = doc.sources.indexOf(PROOFS.whetstone);
      if (wIdx >= 0) {
        const gm = doc.routes.find(r => /green man/i.test(r.name));
        if (gm) {
          gm.refs = Array.isArray(gm.refs) ? gm.refs : [];
          if (!gm.refs.includes(wIdx)) {
            gm.refs.push(wIdx);
            dirty = true;
          }
        }
      }
    }
    const used = new Set();
    for (const r of doc.routes) {
      for (const idx of (r.refs || [])) used.add(idx);
      for (const v of (r.visits || [])) for (const idx of (v.refs || [])) used.add(idx);
    }
    const keptIndices = doc.sources.map((_, i) => i).filter(i => used.has(i));
    if (keptIndices.length < doc.sources.length) {
      const remap = new Map(keptIndices.map((oldIdx, newIdx) => [oldIdx, newIdx]));
      doc.sources = keptIndices.map(i => doc.sources[i]);
      for (const r of doc.routes) {
        if (Array.isArray(r.refs)) r.refs = r.refs.filter(i => remap.has(i)).map(i => remap.get(i));
        if (Array.isArray(r.visits)) for (const v of r.visits) if (Array.isArray(v.refs)) v.refs = v.refs.filter(i => remap.has(i)).map(i => remap.get(i));
      }
      dirty = true;
    }
    if (dirty) writeJSON(p, doc);
  }
  // Sentence-case heading flagged by review.js ("Grounds of House Absolute" -> "House Absolute grounds")
  const placesPath = path.join(dir, "places.json");
  const placesDoc = JSON.parse(fs.readFileSync(placesPath, "utf8"));
  if (placesDoc.regions && placesDoc.regions["Grounds of House Absolute"]) {
    placesDoc.regions["House Absolute grounds"] = placesDoc.regions["Grounds of House Absolute"];
    delete placesDoc.regions["Grounds of House Absolute"];
    writeJSON(placesPath, placesDoc);
  }
}

module.exports = { buildUrth };
