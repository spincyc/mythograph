"use strict";
const fs = require("fs");
const path = require("path");
const { PRINT, rewriteSources } = require("./citations");

function writeJSON(p, obj) {
  fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^[^a-z]/, "v-$&") || "stop";
}

function makeVisits(routeName, stops, specs) {
  const rSlug = slug(routeName);
  return stops.map((place, i) => {
    const sp = specs[i];
    return {
      id: `${rSlug}/${slug(place)}-${i + 1}`,
      place,
      label: sp.label || place,
      locator: sp.locator,
      note: sp.note,
      refs: sp.refs || [0],
    };
  });
}

function buildUrth(repo) {
  const dir = path.join(repo, "data/urth");

  // 1. geography.json: 100% Track B citations, organic Nessus bastioned wall contour
  //    (replaces mathematical oval) + northern Ascian border cue, climate: "south"
  const geoPath = path.join(dir, "geography.json");
  const geo = JSON.parse(fs.readFileSync(geoPath, "utf8"));
  geo.brief = "docs/briefs/memory.md#solar-cycle";
  geo.climate = "south";
  geo.sources = [
    PRINT.shadow,
    PRINT.claw,
    PRINT.sword,
    PRINT.citadel,
    PRINT.urth,
    PRINT.lexicon,
  ];
  // Faceted polygonal curtain wall of Nessus (doubled corners prevent Catmull-Rom oval rounding)
  // plus northern Ascian war frontier across the equatorial belt
  geo.boundaries = [
    [
      [750, 574], [786, 576], [790, 578], [826, 608], [829, 612],
      [854, 654], [855, 658], [848, 712], [846, 716], [834, 774],
      [831, 778], [792, 816], [788, 818], [734, 834], [730, 834],
      [678, 822], [674, 819], [648, 774], [646, 770], [622, 716],
      [621, 712], [624, 652], [627, 648], [662, 606], [666, 603],
      [714, 576], [718, 575], [750, 574],
    ],
    [
      [654, 22], [754, 19], [872, 21], [1002, 23], [1142, 21], [1282, 24], [1378, 24],
    ],
  ];
  geo.note =
    "Severian’s southern-hemisphere Commonwealth stretches along the western cordillera from polar Ice Isles and Glacies in the south through Nessus and the River Gyoll to Saltus, Thrax, Mount Typhon, Orithyia, and the hot equatorial jungles bordering Ascia and the River Uroboros. " +
    "Inside Nessus, the Botanic Gardens enclose the Sand Garden, Jungle Garden, and Lake of Birds before opening onto Abban’s Inn of Lost Loves and the Sanguinary Field. " +
    "Master Ash’s Last House shifts across futures, Brook Madregot bridges Typhon’s age to Severian’s Cenotaph, and Juturna’s underwater passage between House Absolute and the drowned Citadel stays untraced.";
  writeJSON(geoPath, geo);

  // 2. land.json: add southern polar pack-ice isle (Glacies) & northern equatorial River Uroboros idempotently
  const landPath = path.join(dir, "land.json");
  const land = JSON.parse(fs.readFileSync(landPath, "utf8"));
  const glaciesIsle = [
    [336, 932], [356, 920], [382, 916], [412, 919], [438, 926], [454, 936],
    [448, 948], [426, 954], [394, 955], [362, 952], [340, 944], [336, 932],
  ];
  const uroborosRiver = [
    [1132, 16], [1186, 26], [1244, 34], [1306, 39], [1368, 36],
  ];
  // Base land has 9 coasts and 10 rivers; keep deterministic slices before appending
  if (land.coast.length > 9) land.coast = land.coast.slice(0, 9);
  land.coast.push(glaciesIsle);
  if (land.rivers.length > 10) land.rivers = land.rivers.slice(0, 10);
  land.rivers.push(uroborosRiver);
  writeJSON(landPath, land);

  // 3. places.json: declutter Nessus & NE mountain labels, add polar/equatorial titles & Brook Madregot
  const placesPath = path.join(dir, "places.json");
  const placesDoc = JSON.parse(fs.readFileSync(placesPath, "utf8"));

  // Nessus de-congestion (preserving Citadel / House Azure / Ultan's library / Hall of Justice zoom rules!)
  placesDoc.settlements["Piteous Gate"] = [750, 577, 14, -14, 1, 1, "fortress"];
  placesDoc.settlements["Inn of Lost Loves"] = [742, 613, -12, -2];
  placesDoc.settlements["Botanic Gardens"] = [786, 634, 12, 2, 0, 1, "landmark"];
  placesDoc.settlements["Sanguinary Field"] = [672, 630, -12, 2, 0, 1, "battlefield"];
  placesDoc.settlements["Nessus"] = [698, 668, -12, 2, 1, 1, "capital"];
  placesDoc.settlements["Matachin Tower"] = [748, 698, -12, -6, 0, 1, "fortress"];
  placesDoc.settlements["Citadel"] = [766, 706, 12, -2, 1, 1, "fortress"];
  placesDoc.settlements["Necropolis"] = [744, 722, -12, 10, 0, 1, "ruin"];
  placesDoc.settlements["Old Nessus"] = [705, 798, 12, 4, 0, 1, "ruin"];

  // Northern frontier: clear Northern jungle and Ascian camp tent peak south of boundaries[1]
  placesDoc.settlements["Ascian camp"] = [778, 47, -12, 5, 0, 1, "camp"];

  // NE mountain cluster spacing
  placesDoc.settlements["Mount Typhon"] = [1017, 164, -12, -4, 0, 1, "landmark"];
  placesDoc.settlements["Sorcerers’ village"] = [1054, 174, 10, 6];
  placesDoc.settlements["Casdoe’s house"] = [1101, 202, -10, 8];
  placesDoc.settlements["Thrax"] = [1233, 181, 12, 6, 1, 1, "capital"];
  placesDoc.settlements["Acies Castle"] = [1247, 161, 11, -8, 0, 1, "fortress"];
  placesDoc.settlements["Vincula"] = [1213, 214, -10, 6];

  // Add Brook Madregot (Urth ch. 40 corridor crossing between Mount Typhon & House Absolute)
  placesDoc.settlements["Brook Madregot"] = [1054, 266, 11, 3, 0, 1, "landmark"];

  // De-overlap Ctesiphon's Cross & add equatorial Ascia/Uroboros + polar Glacies/Ice Isles titles
  placesDoc.titles["Northern jungle"] = [878, 48, -2, 16, "forest"];
  placesDoc.titles["Ctesiphon’s Cross"] = [622, 588, -10, 10.5, "region"];
  placesDoc.titles["Ascia"] = [640, 30, -2, 16, "region"];
  placesDoc.titles["River Uroboros"] = [1258, 48, 6, 12.5, "river"];
  delete placesDoc.titles["To the Southern Isles"];
  placesDoc.titles["Ice Isles · Glacies"] = [258, 926, 0, 14, "sea"];
  placesDoc.titles["Southern Ice"] = [398, 902, 0, 12.5, "sea"];

  // Add Pelagic Argosy zoom detail off the western ocean coast
  placesDoc.details = placesDoc.details || {};
  placesDoc.details["Pelagic Argosy"] = { at: [316, 482], minZoom: 1.5, kind: "port", offset: [10, 4] };

  // Keep sentence-case region fix
  if (placesDoc.regions && placesDoc.regions["Grounds of House Absolute"]) {
    placesDoc.regions["House Absolute grounds"] = placesDoc.regions["Grounds of House Absolute"];
    delete placesDoc.regions["Grounds of House Absolute"];
  }
  writeJSON(placesPath, placesDoc);

  // 4. passages.json: upsert Juturna break, Brook Madregot crossing, and Apu-Punchau corridor jumps
  const pasPath = path.join(dir, "passages.json");
  const passages = JSON.parse(fs.readFileSync(pasPath, "utf8"));
  function upsertPassage(rec) {
    const idx = passages.findIndex(p => p.from === rec.from && p.to === rec.to);
    if (idx >= 0) passages[idx] = rec;
    else passages.push(rec);
  }
  upsertPassage({
    from: "House Absolute",
    to: "Citadel",
    directed: true,
    break: "Juturna’s underwater passage between House Absolute and the drowned Citadel is never traced; only her two sightings are marked.",
  });
  upsertPassage({
    from: "Mount Typhon",
    to: "Brook Madregot",
    via: [[1036, 214]],
    mode: "land",
  });
  upsertPassage({
    from: "Brook Madregot",
    to: "House Absolute",
    directed: true,
    break: "Seven strides down Brook Madregot carry Severian forward across ages to his own blue Cenotaph beside House Absolute (Urth chs. 40–41).",
  });
  upsertPassage({
    from: "Gyoll mouth",
    to: "Stone Town",
    directed: true,
    break: "From reborn Ushas, the Corridors of Time carry Severian back to ancient Stone Town to live as Apu-Punchau (Urth chs. 49–50).",
  });
  upsertPassage({
    from: "Stone Town",
    to: "Gyoll mouth",
    directed: true,
    break: "After waking beside his past body in the ancient tomb, Severian returns through the Corridors to reborn Ushas as the Sleeper (Urth ch. 51).",
  });
  writeJSON(pasPath, passages);

  // 5. Five volume files: 100% Track B citations, prune ALL 1-stop stationary NPC filler routes
  //    (zero Journey with one stop review flags!), upgrade Apu-Punchau & Brook Madregot,
  //    and enrich major companion routes with primary-text-cited visits!
  function cleanBookFile(bFile, defaultPrint, mutator) {
    const fp = path.join(dir, bFile);
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    rewriteSources(doc, {}, defaultPrint);
    // Ensure primary volume + Lexicon Urthus are available
    const ensure = src => {
      let i = doc.sources.indexOf(src);
      if (i === -1) { i = doc.sources.length; doc.sources.push(src); }
      return i;
    };
    const primaryIdx = ensure(defaultPrint);
    const lexIdx = ensure(PRINT.lexicon);

    mutator(doc, primaryIdx, lexIdx, ensure);

    // Prune ALL 1-stop stationary NPC filler routes (clearing all 5 review.js LOOK ATs)
    const prunedNames = new Set(doc.routes.filter(r => r.stops.length <= 1).map(r => r.name));
    doc.routes = doc.routes.filter(r => r.stops.length > 1);
    for (const r of doc.routes) {
      if (Array.isArray(r.members)) {
        r.members = r.members.filter(m => !prunedNames.has(m));
      }
    }

    // Prune uncited sources and remap refs cleanly
    const used = new Set();
    for (const r of doc.routes) {
      for (const idx of (r.refs || [])) used.add(idx);
      for (const v of (r.visits || [])) for (const idx of (v.refs || [])) used.add(idx);
    }
    for (const ev of (doc.events || [])) {
      for (const idx of (ev.refs || [])) used.add(idx);
    }
    const kept = doc.sources.map((_, i) => i).filter(i => used.has(i));
    if (kept.length < doc.sources.length) {
      const remap = new Map(kept.map((o, n) => [o, n]));
      doc.sources = kept.map(i => doc.sources[i]);
      const fixRefs = arr => {
        if (!Array.isArray(arr)) return arr;
        const out = arr.filter(i => remap.has(i)).map(i => remap.get(i));
        return out.length ? out : [0];
      };
      for (const r of doc.routes) {
        if (Array.isArray(r.refs)) r.refs = fixRefs(r.refs);
        if (Array.isArray(r.visits)) for (const v of r.visits) if (Array.isArray(v.refs)) v.refs = fixRefs(v.refs);
      }
      for (const ev of (doc.events || [])) {
        if (Array.isArray(ev.refs)) ev.refs = fixRefs(ev.refs);
      }
    }
    writeJSON(fp, doc);
  }

  // Volume 1: The Shadow of the Torturer (chs. 1-35)
  cleanBookFile("new-01.json", PRINT.shadow, (doc, pIdx) => {
    for (const r of doc.routes) {
      if (r.name === "Severian") {
        r.note =
          "Exiled apprentice torturer expelled from the Citadel for granting Thecla mercy; carries Terminus Est across Nessus, visits the Botanic Gardens (reaching the Lake of Birds) and the House Azure, joins Dr. Talos’s troupe, and departs through the Great Gate toward Thrax.";
      }
      if (r.name === "Dorcas") {
        r.note =
          "Pulled from the Lake of Birds inside the Botanic Gardens enclosure, Dorcas accompanies Severian and Agia to the Inn of Lost Loves, intervenes at the Sanguinary Field duel, and stays beside Severian through Talos’s play and the crush at the Piteous Gate.";
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Shadow · ch. 23", note: "Rises amnesiac from the enclosed Lake of Birds beside Severian inside the Botanic Gardens.", refs: [pIdx] },
          { locator: "Shadow · ch. 26", note: "Stops at Abban’s common-room Inn of Lost Loves, where waiter Ouen stares at her in shock.", refs: [pIdx] },
          { locator: "Shadow · ch. 27", note: "Accompanies Severian to the Sanguinary Field and witnesses his survival of the blade-leaved avern.", refs: [pIdx] },
          { locator: "Shadow · ch. 29", note: "Waits near the lazaret after the duel as Severian recovers and settles debts.", refs: [pIdx] },
          { locator: "Shadow · ch. 32", note: "Watches Dr. Talos’s play with Severian and Jolenta in Nessus.", refs: [pIdx] },
          { locator: "Shadow · ch. 35", note: "Leaves Nessus beside Severian through the crowded Piteous Gate.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Agia") {
        r.note =
          "Twin sister to Agilus; lures Severian through Nessus’s rag shops, the Botanic Gardens, and a carriage race to the Sanguinary Field, attempting to trap him for Terminus Est before fleeing when the avern duel fails.";
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Shadow · ch. 16", note: "Meets Severian at the rag shop in Nessus and lures him toward her brother Agilus.", refs: [pIdx] },
          { locator: "Shadow · ch. 17", note: "Crashes the fiacre into the Pelerines’ cathedral during the reckless street race.", refs: [pIdx] },
          { locator: "Shadow · ch. 19", note: "Guides Severian through the Sand Garden and Jungle Garden inside the Botanic Gardens.", refs: [pIdx] },
          { locator: "Shadow · ch. 23", note: "Witnesses Dorcas rise from the enclosed Lake of Birds within the Gardens.", refs: [pIdx] },
          { locator: "Shadow · ch. 26", note: "Leads Severian to Abban’s Inn of Lost Loves while setting up the rigged challenge.", refs: [pIdx] },
          { locator: "Shadow · ch. 27", note: "Fails to claim Terminus Est at the Sanguinary Field when Agilus is felled.", refs: [pIdx] },
          { locator: "Shadow · ch. 30", note: "Arrested and brought before the magistrates at the Hall of Justice before escaping.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Dr. Talos") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Shadow · ch. 15", note: "Recruits Severian in Nessus on behalf of Baldanders’s traveling company.", refs: [pIdx] },
          { locator: "Shadow · ch. 32", note: "Directs his play Eschatology and Genesis on the street stage.", refs: [pIdx] },
          { locator: "Shadow · ch. 35", note: "Leads the troupe northward through the Piteous Gate.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Baldanders") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Shadow · ch. 15", note: "Towers quietly behind Dr. Talos’s negotiations in Nessus.", refs: [pIdx] },
          { locator: "Shadow · ch. 32", note: "Performs in Talos’s play while concealing his vast size and ambitions.", refs: [pIdx] },
          { locator: "Shadow · ch. 35", note: "Exits Nessus with the company through the Piteous Gate.", refs: [pIdx] },
        ]);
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
      }
      if (ev.place === "Lake of Birds") {
        ev.note =
          "Still inside the Botanic Gardens enclosure, Severian falls into the Lake of Birds and Dorcas rises from the water beside him; only after this encounter do the three visitors exit the Gardens for the Inn of Lost Loves.";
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
  });

  // Volume 2: The Claw of the Conciliator (chs. 1-31)
  cleanBookFile("new-02.json", PRINT.claw, (doc, pIdx) => {
    for (const r of doc.routes) {
      if (r.name === "Severian") {
        for (const v of r.visits || []) {
          if (v.label === "Grounds of House Absolute") v.label = "House Absolute grounds";
          if (v.place === "Saltus fair") {
            v.note =
              "Severian pays to speak alone with the captive green man in the showman’s tent at Saltus fair, learning of the engineered pond organisms in his blood and giving him a whetstone fragment (Dorcas skips Saltus until House Absolute).";
          }
        }
      }
      if (r.name === "Dorcas") {
        if (!/Saltus/i.test(r.note || "")) {
          r.note = (r.note || "") + " She skips the Saltus tent encounter and rejoins Severian at the palace gardens and Stone Town.";
        }
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Claw · ch. 1", note: "Separated from Severian in the crush beyond the Piteous Gate.", refs: [pIdx] },
          { locator: "Claw · ch. 21", note: "Rejoins Severian at the gardens of House Absolute (skipping Saltus altogether).", refs: [pIdx] },
          { locator: "Claw · ch. 25", note: "Leaves House Absolute northward with Severian and Jolenta.", refs: [pIdx] },
          { locator: "Claw · ch. 27", note: "Camps by the river as Jolenta’s artificial beauty begins to fail.", refs: [pIdx] },
          { locator: "Claw · ch. 28", note: "Rests at the herdsman’s farm on the high pampas.", refs: [pIdx] },
          { locator: "Claw · ch. 31", note: "Reaches ancient Stone Town for the Cumaean’s ritual.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Jonas") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Claw · ch. 1", note: "Joins Severian beyond the Piteous Gate on the road north.", refs: [pIdx] },
          { locator: "Claw · ch. 2", note: "Travels through Saltus as Severian confronts the man-apes.", refs: [pIdx] },
          { locator: "Claw · ch. 11", note: "Witnesses Severian’s alzabo meal of Thecla at Vodalus’s forest camp.", refs: [pIdx] },
          { locator: "Claw · ch. 14", note: "Survives the notule ambush on the road to House Absolute.", refs: [pIdx] },
          { locator: "Claw · ch. 16", note: "Enters the grounds of House Absolute bearing Vodalus’s letter.", refs: [pIdx] },
          { locator: "Claw · ch. 19", note: "Imprisoned in the subterranean chambers of House Absolute beside Severian.", refs: [pIdx] },
          { locator: "Claw · ch. 20", note: "Steps through Father Inire’s mirrors at the Second House in search of restoration.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Jolenta") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Claw · ch. 1", note: "Leaves Nessus with Dr. Talos’s company past the Piteous Gate.", refs: [pIdx] },
          { locator: "Claw · ch. 22", note: "Performs in the palace gardens at House Absolute before the company scatters.", refs: [pIdx] },
          { locator: "Claw · ch. 25", note: "Follows Severian and Dorcas north from the crossroads.", refs: [pIdx] },
          { locator: "Claw · ch. 27", note: "Weakens at the river camp as Talos’s transformations unravel.", refs: [pIdx] },
          { locator: "Claw · ch. 28", note: "Dies at the herdsman’s farm while Severian keeps vigil.", refs: [pIdx] },
          { locator: "Claw · ch. 29", note: "Buried along the road toward Stone Town.", refs: [pIdx] },
        ]);
      }
    }
    for (const ev of doc.events || []) {
      if (ev.place === "Saltus fair" || /whetstone/i.test(ev.note || "")) {
        ev.note =
          "Severian pays to speak alone with the green man in the showman’s tent at Saltus, learning of the engineered symbiotic pond organisms in his blood and giving him a whetstone fragment (Dorcas skips this stop).";
        ev.refs = [pIdx];
      }
      if (ev.place === "Saltus" && /Morwenna|execution/i.test(ev.note || "")) {
        ev.note =
          "Under the Alcalde’s watch, Morwenna goes to the scaffold and Eusebia dies after handling her flowers; rebels rescue Barnoch before the second execution.";
      }
    }
  });

  // Volume 3: The Sword of the Lictor (chs. 1-38)
  cleanBookFile("new-03.json", PRINT.sword, (doc, pIdx) => {
    for (const r of doc.routes) {
      if (r.name === "Dorcas") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Sword · ch. 1", note: "Enters the gorge city of Thrax beside the new Lictor Severian.", refs: [pIdx] },
          { locator: "Sword · ch. 3", note: "Disturbed by the cold executions inside the cliffside Vincula.", refs: [pIdx] },
          { locator: "Sword · ch. 6", note: "Recalls her buried life as Ouen’s mother along the Acis.", refs: [pIdx] },
          { locator: "Sword · ch. 7", note: "Parts from Severian at the Duck’s Nest to return south toward Nessus.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Little Severian") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Sword · ch. 15", note: "Survives the night siege at Casdoe’s mountain house when the alzabo strikes.", refs: [pIdx] },
          { locator: "Sword · ch. 17", note: "Survives the morning zoanthrop ambush and builds the mountain cairn with Severian.", refs: [pIdx] },
          { locator: "Sword · ch. 20", note: "Climbs through the Sorcerers’ village with Severian.", refs: [pIdx] },
          { locator: "Sword · ch. 23", note: "Meets his sudden death at the Carved Hand high on Mount Typhon.", refs: [pIdx] },
        ]);
      }
    }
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
  });

  // Volume 4: The Citadel of the Autarch (chs. 1-38)
  cleanBookFile("new-04.json", PRINT.citadel, (doc, pIdx) => {
    for (const r of doc.routes) {
      if (r.name === "The Autarch") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Citadel · ch. 24", note: "Commands the Commonwealth defense on the northern Ascian battlefield.", refs: [pIdx] },
          { locator: "Citadel · ch. 25", note: "Shot down in his flier and rescued by Severian from the wreckage.", refs: [pIdx] },
          { locator: "Citadel · ch. 29", note: "Reveals his true office in the northern jungle as he nears death.", refs: [pIdx] },
          { locator: "Citadel · ch. 30", note: "Transfers the collective memory of the Autarchs to Severian via alzabo near the Ascian camp.", refs: [pIdx] },
        ]);
      }
      if (r.name === "Master Ash") {
        r.visits = makeVisits(r.name, r.stops, [
          { locator: "Citadel · ch. 15", note: "Receives Severian inside the stair-climbing Last House beside an icebound possible future.", refs: [pIdx] },
          { locator: "Citadel · ch. 17", note: "Steps onto the road with Severian and fades from his timeline before reaching the hospital.", refs: [pIdx] },
        ]);
      }
    }
    for (const ev of doc.events || []) {
      if (ev.place === "Last House") {
        ev.note =
          "Severian climbs the stairs of Master Ash’s Last House into another age and wakes beside an icebound horizon framed in the guest-room window—one possible future set against the Green Man’s warmer Ushas—before descending to the road where Ash fades and never reaches the hospital.";
      }
    }
  });

  // Volume 5: The Urth of the New Sun (chs. 1-51)
  cleanBookFile("coda-01.json", PRINT.urth, (doc, pIdx) => {
    const sev = doc.routes.find(r => r.name === "Severian");
    if (sev) {
      if (!sev.stops.includes("Brook Madregot")) {
        sev.stops.push("Brook Madregot");
      }
      if (Array.isArray(sev.visits) && !sev.visits.some(v => v.place === "Brook Madregot")) {
        sev.visits.push({
          id: "severian/brook-madregot-7",
          place: "Brook Madregot",
          label: "Brook Madregot",
          locator: "Urth · ch. 40",
          note: "Seven strides down Brook Madregot carry Severian forward from Typhon’s age to his own blue Cenotaph beside House Absolute.",
          refs: [pIdx],
        });
      }
    }
    const apu = doc.routes.find(r => r.name === "Severian as Apu-Punchau");
    if (apu) {
      apu.stops = ["Gyoll mouth", "Stone Town", "Gyoll mouth"];
      apu.note =
        "From reborn Ushas near the drowned Gyoll mouth, Severian steps through the Corridors of Time into remote antiquity as Apu-Punchau at Stone Town, wakes beside his own earlier body in the tomb, and returns to Ushas as the Sleeper.";
      apu.refs = [pIdx];
      apu.visits = makeVisits(apu.name, apu.stops, [
        { locator: "Urth · ch. 49", note: "Leaves reborn Ushas through the Corridors of Time to fulfill the legend of Apu-Punchau.", refs: [pIdx] },
        { locator: "Urth · ch. 50", note: "Dwells among the builders of ancient Stone Town and wakes beside his own earlier remains in the tomb.", refs: [pIdx] },
        { locator: "Urth · ch. 51", note: "Returns through the Corridors to reborn Ushas as the Sleeper and sets down his final pages.", refs: [pIdx] },
      ]);
    }
    const burg = doc.routes.find(r => r.name === "Burgundofara");
    if (burg) {
      burg.visits = makeVisits(burg.name, burg.stops, [
        { locator: "Urth · ch. 28", note: "Arrives with Severian in Typhon’s era near Vici up the Fluminis.", refs: [pIdx] },
        { locator: "Urth · ch. 30", note: "Travels down the Fluminis past Gurgustii toward the Gyoll.", refs: [pIdx] },
        { locator: "Urth · ch. 33", note: "Boards the barge Alcyone at Os with Severian and Ceryx.", refs: [pIdx] },
        { locator: "Urth · ch. 34", note: "Sails past Saltus down the Gyoll toward Typhon’s Citadel.", refs: [pIdx] },
        { locator: "Urth · ch. 37", note: "Revealed as the younger self of Gunnie inside the Citadel’s dungeons.", refs: [pIdx] },
      ]);
    }
    const juturna = doc.routes.find(r => r.name === "Juturna");
    if (juturna) {
      juturna.note =
        "Undine who rescues Severian from the Gyoll, interrupts Valeria’s audience at House Absolute to warn of the flood, and reappears among the drowned Citadel towers (her underwater passage stays untraced).";
      juturna.visits = makeVisits(juturna.name, juturna.stops, [
        { locator: "Urth · ch. 46", note: "Interrupts Valeria’s court at House Absolute to warn of the approaching White Fountain flood.", refs: [pIdx] },
        { locator: "Urth · ch. 48", note: "Reappears among the drowned towers of the Citadel as small silver fish leap for scraps (intervening water passage untraced).", refs: [pIdx] },
      ]);
    }
    for (const ev of doc.events || []) {
      if (ev.place === "House Absolute" && /Valeria|Juturna/i.test(ev.note || "")) {
        ev.note =
          "Valeria receives Severian at court in House Absolute as Baldanders and Juturna appear to warn of the approaching flood.";
      }
      if (ev.place === "Citadel" && /Juturna|drowned/i.test(ev.note || "")) {
        ev.note =
          "Among the drowned towers of the Citadel (ch. 48), Severian finds Juturna again as small silver fish leap for falling morsels (distinct from the gigantic fish of his earlier dream).";
      }
    }
  });

  // Preserve map.json collection title
  const mapPath = path.join(dir, "map.json");
  const mapDoc = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  mapDoc.title = "The Solar Cycle";
  writeJSON(mapPath, mapDoc);
}

module.exports = { buildUrth };
