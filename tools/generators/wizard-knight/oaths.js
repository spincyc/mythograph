// Canonical standard-3 museum-print heraldic & custody-chain plate for wizard-knight-oaths
// ("The Black Sword and the Gray", tier: "structure", chart: "elevation").
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and monochrome
// Ink styles with horizon: 960, strictly reference-only base geometry (sOf = 0, tOf = 0, ZERO
// cast.js vignettes, ZERO dark sky/forest boxes, ZERO baked warning story captions), 1-to-1 keyed
// structural symbols, 2 canonical toggleable geography.overlays[] (defaultOn: false), and clean
// non-overlapping open-gutter + narrative-break routing across all 3 tours from sources/wizard-knight/
// (NEVER doubling back over itself, NEVER slicing Eterne's hilt or blade, and meeting ONLY at
// "The king and Able exchange swords").
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { outBase, sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  loadWKGroup,
  loadWKSheet,
  buildSourceIndex,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { BOXES, cx, cy, drawOathsScene } = require("./oaths-scene");

const SHEET = "wizard-knight-oaths";

// High-contrast archival tour tints legible across Folio, Blueprint, and Ink.
const TINT = ["#1e7446", "#b86814", "#246696"];

const B = BOXES;
const vowAt = (k) => B.vowCards.find((c) => c.key === k);
const etAt = (k) => B.eterneCols.find((c) => c.key === k);
const deadAt = (k) => B.deadTablets.find((t) => t.key === k);
const stAt = (k) => B.stolenCols.find((c) => c.key === k);
const stTab = (k) => B.stolenTablets.find((t) => t.key === k);

// Every tour stop seated in an unobstructed open-gutter anchor beside its column or tablet!
// Notice: given/tent and stolen/tent share the EXACT event "The king and Able exchange swords",
// seated dead-center above the Exchange Nexus Chamber [700, 550]!
const STOPS = {
  // Tour 1 (The Knight, major): Promised and won
  "promised/ravd": [cx(vowAt("ravd")), 256],
  "promised/vow": [cx(vowAt("vow")), 256],
  "promised/broken": [cx(vowAt("broken")), 256],
  "promised/mace": [cx(vowAt("mace")), 256],
  "promised/tale": [cx(etAt("weland")), 310],
  "promised/voice": [cx(deadAt("grotto")) - 64, 434],
  "promised/well": [cx(etAt("grengarm")), 310],
  "promised/dead": [cx(deadAt("grotto")) + 64, 434],
  "promised/unworthy": [cx(etAt("skoll")), 310],

  // Tour 2 (The Wizard, major): Given up and given back
  "given/svon": [cx(etAt("able")), 310],
  "given/thrown": [cx(etAt("leort")) - 42, 310],
  "given/leort": [cx(etAt("leort")) + 42, 310],
  "given/ships": [cx(deadAt("ships")), 434],
  "given/loth": [cx(deadAt("loth")), 434],
  "given/taken": [cx(etAt("arnthor")), 310],
  "given/bridge": [cx(deadAt("bridge")), 434],
  "given/tent": [cx(B.exchangeCard), 550],
  "given/ford": [cx(etAt("ford")), 310],

  // Tour 3 (The Wizard): The sword that thirsts
  "stolen/uri": [cx(stAt("uri")), 686],
  "stolen/escan": [cx(stAt("escan")), 686],
  "stolen/redhall": [cx(stAt("redhall")), 686],
  "stolen/fates": [cx(stTab("fates")), 816],
  "stolen/wall": [cx(stAt("wall")), 686],
  "stolen/tent": [cx(B.exchangeCard), 550], // shared stop with given/tent!
  "stolen/caan": [cx(stAt("caan")), 686],
};

// Explicit open-gutter routes + canonical narrative breaks when jumping between bands or across a blade!
// Guarantees ZERO doubling-back, ZERO overlapping opposing tracks, and ZERO slicing through either sword!
const TOUR_WAYS = {
  // Tour 1 — Band I runs cleanly left-to-right at y = 256; clean narrative break enters Band II;
  // Weland -> Toug draws sweeps smoothly around the outer-left paper margin x = 12 (completely
  // outside Band II's frame x = 28 & 34u clear of Eterne's pommel!); non-sequential custody/battle
  // jumps across Eterne's blade use clean canonical narrative breaks!
  "promised/ravd>promised/vow": { via: [[360, 256]] },
  "promised/vow>promised/broken": { via: [[692, 256]] },
  "promised/broken>promised/mace": { via: [[1024, 256]] },
  "promised/mace>promised/tale": { break: "No Sword Before Eterne · Eterne" },
  "promised/tale>promised/voice": { via: [[24, 310], [20, 336], [20, 412], [24, 434]] },
  "promised/voice>promised/well": { break: "Grotto of the Griffin · Grengarm" },
  "promised/well>promised/dead": { break: "Grengarm · The dead who bore her unworthily" },
  "promised/dead>promised/unworthy": { break: "Grotto of the Griffin · Sir Skoll" },

  // Tour 2 — stays cleanly on its own side of Eterne's blade, using breaks whenever crossing registers!
  "given/svon>given/thrown": { via: [[788, 310]] },
  "given/thrown>given/leort": { via: [[886, 300]] },
  "given/leort>given/ships": { break: "Leort · The ships" },
  "given/ships>given/loth": { via: [[694, 434]] },
  "given/loth>given/taken": { break: "Sir Loth · King Arnthor" },
  "given/taken>given/bridge": { break: "King Arnthor · No Valkyrie" },
  "given/bridge>given/tent": { via: [[1196, 548], [980, 550]] },
  "given/tent>given/ford": { break: "The king and Able exchange swords · East ford" },

  // Tour 3 — runs smoothly along Band III upper corridor y = 686; clean narrative breaks across blade/exchange!
  "stolen/uri>stolen/escan": { via: [[472, 686]] },
  "stolen/escan>stolen/redhall": { via: [[692, 686]] },
  "stolen/redhall>stolen/fates": { break: "Redhall · Five brothers" },
  "stolen/fates>stolen/wall": { break: "Five brothers · Shield-wall" },
  "stolen/wall>stolen/tent": { break: "Shield-wall · The king and Able exchange swords" },
  "stolen/tent>stolen/caan": { break: "The king and Able exchange swords · The Black Caan" },
};

function buildTitles(source, sheet, say) {
  const { byId } = source;
  const titles = {};
  const ids = {};
  const put = (text, at, size, kind = "plain", extra = {}) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate resting title "${text}"`);
    titles[text] = { at: at.map(K.round), size, kind, ...extra };
  };

  // Top Header Title Plaque & 1-to-1 Key Labels (strictly from sources/wizard-knight/, ALL >= 15.6u!)
  put(sheet.name, [cx(B.title), B.title.y + 29], 23.5, "tier");
  put(sheet.subtitle, [cx(B.title), B.title.y + 58], 15.6, "plain");
  put(`${sheet.title} · ${sheet.author}`, [cx(B.title), B.title.y + 78], 15.6, "plain");

  put(`${say("eterne")} · Given up`, [802, 54], 15.8, "plain");
  put(`${say("stolen")} · Thirsts`, [828, 89], 15.8, "plain");
  put("Vow · Promised", [1164, 54], 15.8, "plain");
  put("Not told · Never says", [1188, 89], 15.8, "plain");

  // Band I — No Sword Before Eterne
  put(byId.systems_and_motifs.get("no-sword-before-eterne").name, [700, 154], 17.8, "tier");
  const vowLabels = [
    [`${byId.items.get("relic-battlemaid").name} · ${byId.entities.get("ravd").name}`, "relic-battlemaid"],
    [say("vow"), "disiri"],
    [say("broken"), "custody-battlemaid"],
    [byId.items.get("relic-swordbreaker").name, "relic-swordbreaker"],
  ];
  B.vowCards.forEach((c, i) => {
    const [label, id] = vowLabels[i];
    put(label, [cx(c), cy(c) + 5], 16.0, "plain");
    if (id) ids[label] = id;
  });

  // Band II — Eterne: The Black Sword & Her Dead
  put(`${say("eterne")} · ${say("dead")}`, [700, 294], 17.8, "tier");
  const eterneLabels = [
    [say("weland"), "weland", 16.2, "plain"],
    [`${say("skoll")} · Phantom knights`, "knights_who_held_eterne", 15.6, "plain", 15],
    [say("grengarm"), "grengarm", 16.2, "plain"],
    [say("able"), "able_art", 18.2, "tier"],
    [byId.entities.get("leort").name, "leort", 16.2, "plain"],
    [say("arnthor"), "arnthor", 16.0, "plain"],
    ["East ford · Nobody says", null, 15.6, "plain", 13],
  ];
  B.eterneCols.forEach((c, i) => {
    const [label, id, size, kind, wrap] = eterneLabels[i];
    put(label, [cx(c), cy(c) + (wrap ? 2 : 5)], size, kind, wrap ? { wrap } : {});
    if (id) ids[label] = id;
  });

  // Four Summons-of-the-Dead Tablets (strictly from sources/wizard-knight/, clean wraps!)
  const deadLabels = [
    ["Toug draws · Grotto of the Griffin", 22],
    ["Aelfrice · The ships", 24],
    ["Trial of arms · Sir Loth", 26],
    ["King Arnthor · No Valkyrie", 28],
  ];
  B.deadTablets.forEach((t, i) => {
    const [label, wrap] = deadLabels[i];
    put(label, [cx(t), cy(t) + (label.length > wrap ? 3 : 5)], 15.8, "plain", { wrap });
  });

  // Central Exchange Nexus Band (sole canonical crossing of the two swords!)
  put(byId.events.get("wk-w-sword-swap").name, [cx(B.exchangeCard), cy(B.exchangeCard) + 5], 17.4, "tier");
  put("Gives Eterne back · To Able", [144, cy(B.exchangeCard) + 5], 15.6, "plain");
  put("Stolen sword · To Arnthor", [1258, cy(B.exchangeCard) + 5], 15.6, "plain");

  // Band III — The Stolen Sword
  put(`${say("stolen")} · ${sheet.tours[2].name}`, [700, 678], 17.8, "tier");
  const stolenLabels = [
    [say("chest"), null, 15.8, "plain", 14],
    [say("uri"), "uri", 16.4, "plain"],
    [say("escan"), "escan", 16.0, "plain"],
    [say("redhall"), null, 16.2, "plain"],
    ["Shield-wall", null, 16.2, "plain"],
    [say("caan"), "black_caan", 17.6, "tier"],
  ];
  B.stolenCols.forEach((c, i) => {
    const [label, id, size, kind, wrap] = stolenLabels[i];
    put(label, [cx(c), cy(c) + (wrap ? 2 : 5)], size, kind, wrap ? { wrap } : {});
    if (id) ids[label] = id;
  });

  // Lower Stolen-Sword Mystery Tablets (zero warning captions, 100% from sources!)
  put(say("owner"), [cx(B.stolenTablets[0]), cy(B.stolenTablets[0]) + 5], 16.0, "plain");
  const fatesTitle = `${byId.systems_and_motifs.get("six-fates").name} · ${say("helms")}`;
  put(fatesTitle, [cx(B.stolenTablets[1]), cy(B.stolenTablets[1]) + 5], 16.0, "plain");
  ids[fatesTitle] = "six-fates";

  return { titles, ids };
}

// Two canonical toggleable overlays grounded strictly in sources/wizard-knight/ (defaultOn: false).
function buildOverlays(source) {
  const ghostsSys = source.byId.systems_and_motifs.get("eternes-ghosts");
  const fatesSys = source.byId.systems_and_motifs.get("six-fates");
  const ey = B.eterneBladeY;
  const sy = B.stolenBladeY;

  return [
    {
      id: "eterne-and-her-dead",
      label: ghostsSys.name,
      note: source.byId.items.get("relic-eterne").note,
      defaultOn: false,
      kind: "current",
      color: "#1e7446",
      lines: [
        { points: B.eterneCols.map((c) => [cx(c), ey]), width: 2.8 },
        {
          points: [[cx(etAt("arnthor")), ey], [cx(B.exchangeCard), cy(B.exchangeCard)], [cx(etAt("ford")), ey]],
          width: 2.2,
          dash: [6, 3.5],
          smooth: true,
        },
        ...B.deadTablets.map((t) => ({
          points: [[cx(t), ey], [cx(t), cy(t)]],
          width: 1.9,
          dash: [4, 3],
        })),
      ],
      markers: [
        ...B.eterneCols.map((c) => ({ at: [cx(c), ey], r: 4.8, kind: "diamond" })),
        { at: [cx(B.exchangeCard), cy(B.exchangeCard)], r: 5.4, kind: "ring" },
      ],
    },
    {
      id: "stolen-blade-six-fates",
      label: fatesSys.name,
      note: fatesSys.note,
      defaultOn: false,
      kind: "fault",
      color: "#a8382c",
      polygons: [
        {
          points: [
            [B.stolenTablets[0].x, B.stolenTablets[0].y],
            [B.stolenTablets[0].x + B.stolenTablets[0].w, B.stolenTablets[0].y],
            [B.stolenTablets[0].x + B.stolenTablets[0].w, B.stolenTablets[0].y + B.stolenTablets[0].h],
            [B.stolenTablets[0].x, B.stolenTablets[0].y + B.stolenTablets[0].h],
          ],
          opacity: 0.13,
          hatch: "diag",
        },
        {
          points: [
            [B.stolenTablets[1].x, B.stolenTablets[1].y],
            [B.stolenTablets[1].x + B.stolenTablets[1].w, B.stolenTablets[1].y],
            [B.stolenTablets[1].x + B.stolenTablets[1].w, B.stolenTablets[1].y + B.stolenTablets[1].h],
            [B.stolenTablets[1].x, B.stolenTablets[1].y + B.stolenTablets[1].h],
          ],
          opacity: 0.13,
          hatch: "diag",
        },
      ],
      lines: [
        { points: B.stolenCols.map((c) => [cx(c), sy]), width: 2.6 },
        {
          points: [[cx(stAt("wall")), sy], [cx(B.exchangeCard), cy(B.exchangeCard)], [cx(stAt("caan")), sy]],
          width: 2.2,
          dash: [6, 3.5],
          smooth: true,
        },
      ],
      markers: [
        ...B.stolenCols.map((c) => ({ at: [cx(c), sy], r: 4.8, kind: "ring" })),
        { at: [cx(B.exchangeCard), cy(B.exchangeCard)], r: 5.4, kind: "diamond" },
      ],
    },
  ];
}

const between = ([a, b], [c, d]) => [K.round((a + c) / 2), K.round((b + d) / 2 + 6)];

function buildOaths(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = loadWKGroup();
  const { sheet } = loadWKSheet(SHEET);
  const { say } = sheetWords(source, SHEET);
  const { byId } = source;

  const about = buildSourceIndex(source, sheet.sources);
  const settlements = {};
  const passages = new Map();
  const tours = sheetTours(source, SHEET);
  const src = sheet.books.map(() => buildSourceIndex(source));

  const routes = tours.map((tour, i) => {
    const list = src[sheet.books.findIndex((b) => b.work_id === sheet.tours[i].work_id)];
    const visits = tour.stops.map((stop) => {
      const it = stop.item_id ? byId.items.get(stop.item_id) : byId.events.get(stop.event_id);
      if (!STOPS[stop.id]) throw new Error(`${SHEET}: ${stop.id} has no place on the sheet`);
      settlements[stop.place] = { at: STOPS[stop.id].map(K.round), minZoom: 16, kind: "illustrated" };
      return {
        id: stop.id,
        place: stop.place,
        label: stop.heading || it.title || it.name,
        locator: it.locator,
        note: stop.note || it.note,
        refs: list.refs(it.refs),
      };
    });
    visits.slice(1).forEach((v, n) => {
      const prev = visits[n];
      const from = prev.place;
      const to = v.place;
      const wayKey = `${prev.id}>${v.id}`;
      const spec = TOUR_WAYS[wayKey];
      if (!passages.has(`${to}>${from}`)) {
        if (spec?.break) {
          passages.set(`${from}>${to}`, { from, to, directed: true, break: spec.break });
        } else {
          const via = spec?.via || [between(settlements[from].at, settlements[to].at)];
          passages.set(`${from}>${to}`, { from, to, via, mode: "land" });
        }
      }
    });
    return {
      name: tour.name,
      tint: TINT[i],
      ...(tour.major ? { major: true } : {}),
      note: tour.note,
      refs: [...new Set(visits.flatMap((v) => v.refs))],
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const art = tidy(lean(drawOathsScene(), { off: 0.22, under: 42 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference oaths plate must keep sOf = 0`);
  }
  const { titles, ids } = buildTitles(source, sheet, say);
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference oaths plate must keep tOf = 0`);
  }

  const geography = {
    chart: "elevation",
    horizon: 960,
    brief: sheet.brief,
    note: sheet.note,
    sources: about.list,
    overlays: buildOverlays(source),
    structures: art.structures,
    lines: art.lines,
  };

  const books = sheet.books.map((v, b) => ({
    title: v.title,
    series: v.series,
    limits: v.limits,
    sources: src[b].list,
    routes: routes.filter((_, i) => sheet.tours[i].work_id === v.work_id),
  }));

  const places = { settlements, titles, ids };
  const tagGroup = {
    ...source,
    sheets: {
      ...source.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });
  Object.assign(places.ids, ids);
  tellNames(tagGroup, SHEET, places, books);

  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: [...passages.values()],
    books,
  });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [[28, 128, 1344, 114], [28, 274, 1344, 266], [28, 654, 1344, 274]];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) throw new Error(`${SHEET} misdrawn:\n  - ${bad.join("\n  - ")}`);

  const files = books.map((_, i) => `book-0${i + 1}.json`);
  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    tier: sheet.tier || "structure",
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    ...(sheet.companion ? { companion: sheet.companion } : {}),
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: files,
  };

  for (const [file, data] of [
    ["map.json", mapDoc],
    ["geography.json", geography],
    ["places.json", places],
    ["passages.json", [...passages.values()]],
    ...files.map((f, i) => [f, books[i]]),
  ]) {
    writeCompactJSON(path.join(dir, file), data);
  }
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildOaths };

if (require.main === module) {
  const { bytes, limit } = buildOaths(outBase());
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
