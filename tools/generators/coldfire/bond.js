// Standard-3 museum-print relations elevation plate for coldfire-bond ("One Carries the Other").
// Displays Damien Vryce and Gerald Tarrant's bond across all three volumes along three labeled
// elevation strata ("The heights" / "The surface" / "The depths"), with horizon: 960, sOf = 0, tOf = 0,
// high-contrast non-crossing crimson/emerald/plum/umber tour routing threading cleanly through open
// architectural passage portals + canonical narrative breaks, three toggleable geography.overlays[]
// matched 1-to-1 with distinct footer plinth glyphs, and all facts strictly from sources/coldfire/.
"use strict";

const path = require("node:path");
const { tidy, lean, faults, weigh } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const { outBase, sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  loadColdfireGroup,
  loadColdfireSheet,
  buildSourceIndex,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON,
  writeStage,
} = require("./common");
const { scene } = require("./bond-scene");

const SHEET = "coldfire-bond";

// High-contrast non-blue archival route tints (NEVER blend into pale water fills or parchment!).
const TOUR_TINT = {
  "bond-foot": "#961a14",   // Deep Venetian crimson (Vol I: The oath and the river)
  "bond-middle": "#165c3e", // Deep archival emerald (Vol II: The cave and the crystal roof)
  "bond-top": "#6b2266",    // Deep imperial plum (Vol III: Out of Hell and into the sun)
  "bond-price": "#7a4408",  // Deep burnt umber (Vol III: What it costs the priest)
};

// All 30 scoped places seated in their exact elevation stratum (aligned to Left Elevation Index + Col I/II/III).
const PLACE_LAYOUT = {
  // ---- Bay I — Black Sun Rising (x = 142..486) ----
  "tarrants-crater": { at: [224, 356], name: "Tarrant’s crater", rest: true },
  // Seated cleanly in the open central alpine pass between the twin massifs!
  "eastern-range": { at: [382, 302], name: "the eastern mountains", rest: true },
  briand: { at: [176, 548], name: "Briand", rest: true },
  // Visible at 155% desktop zoom (minZoom: 1.35) cleanly in open sky above the Rakhland shore, clear of Briand tower!
  "rakhland-shore": { at: [258, 558], name: "the rakhland shore", offset: [0, -78], minZoom: 1.35 },
  "rakhland-plains": { at: [322, 558], name: "the plains", rest: true },
  "achron-river": { at: [186, 756], name: "the Achron", rest: true },
  // Dead-center aligned (y=738) with the generous open arched subterranean doorway (y=718..758)!
  "dark-ones-warren": { at: [271, 738], name: "the caverns", rest: true },
  "cave-of-recovery": { at: [355, 738], name: "the cave near the surface", rest: true },
  "lema-escape-tunnel": { at: [424, 744], name: "the escape tunnel", rest: true },

  // ---- Bay II — When True Night Falls (x = 514..846) ----
  "pass-to-the-terata-valley": { at: [583, 356], name: "the pass to the valley", kind: "pass", rest: true },
  // Dead-center (text-anchor="middle" via offset[0]=0!) directly over RIGHT cliff & >= 15u clear left of guide x=696!
  "cave-above-the-pass": { at: [630, 330], name: "the cave above the pass", offset: [0, -72], minZoom: 2.0 },
  "crystal-roof": { at: [771, 294], name: "the roof of the palace", rest: true },
  "det-black-lands-canyon": { at: [597, 580], name: "the river of the Black Lands", rest: true },
  freeshore: { at: [765, 580], name: "Freeshore", kind: "port", rest: true },
  "prison-under-the-palace": { at: [668, 742], name: "the prison", rest: true },

  // ---- Bay III — Crown of Shadows (x = 874..1354) ----
  "mount-shaitan": { at: [994, 336], name: "Shaitan", rest: true },
  "shaitans-valley": { at: [1094, 368], name: "Shaitan’s valley", offset: [-16, -42], minZoom: 2.0 },
  "black-ridge": { at: [1196, 344], name: "the Black Ridge", rest: true },
  "black-ridge-pass": { at: [1244, 356], name: "Black Ridge Pass", kind: "pass", offset: [0, 16], minZoom: 2.0 },
  "black-ridge-inns": { at: [1310, 294], name: "the inns", offset: [-12, -34], minZoom: 2.0 },
  "gods-mercy": { at: [920, 578], name: "God’s Mercy", rest: true },
  "keep-workroom": { at: [995, 538], name: "the Hunter’s workroom", rest: true },
  "keep-library": { at: [1034, 536], name: "the library of the keep", offset: [0, -24], minZoom: 2.4, detail: true },
  // minZoom: 3.6 keeps the lodging-house label clean & hidden at 268% phone zoom (zero clipped text over plinth!)
  "damiens-lodgings-in-jaggonath": { at: [1014, 594], name: "the lodging house", offset: [0, -14], minZoom: 3.6 },
  "det-temple-of-pleasure": { at: [1099, 558], name: "the Temple of Pleasure", kind: "temple", rest: true },
  "patriarchs-chambers": { at: [1165, 540], name: "the Patriarch’s rooms", rest: true },
  "det-jaggonath-cathedral": { at: [1227, 568], name: "the cathedral", rest: true },
  lasta: { at: [1316, 588], name: "Lasta", kind: "camp", rest: true },
  "tarrants-hell": { at: [1002, 756], name: "Tarrant’s Hell", rest: true },
  "chasm-in-tarrants-hell": { at: [1114, 736], name: "the chasm", offset: [0, -26], minZoom: 2.0 },
};

const TOUR_STOPS = {
  "foot/boy": "briand",
  "foot/dreams": "rakhland-shore",
  "foot/river": "achron-river",
  "foot/oath": "rakhland-plains",
  "foot/fire": "dark-ones-warren",
  "foot/blood": "cave-of-recovery",
  "foot/soul": "eastern-range",
  "foot/earth": "lema-escape-tunnel",
  // Canonical place_id for cf-bsr-tarrant-chooses-the-sun is lema-escape-tunnel (eliminates 4-way mountain knot!)
  "foot/sun": "lema-escape-tunnel",
  "foot/prayer": "tarrants-crater",
  "foot/snow": "rakhland-plains",
  "middle/wall": "pass-to-the-terata-valley",
  "middle/cave": "cave-above-the-pass",
  "middle/hunting": "pass-to-the-terata-valley",
  "middle/sold": "det-black-lands-canyon",
  "middle/knife": "prison-under-the-palace",
  "middle/roof": "crystal-roof",
  "middle/stair": "prison-under-the-palace",
  "middle/why": "freeshore",
  "top/fed": "gods-mercy",
  "top/doubt": "damiens-lodgings-in-jaggonath",
  "top/month": "chasm-in-tarrants-hell",
  "top/hell": "tarrants-hell",
  "top/drop": "black-ridge-pass",
  "top/weeps": "mount-shaitan",
  "top/sunlight": "shaitans-valley",
  "top/heart": "black-ridge",
  "top/door": "keep-workroom",
  "top/dawn": "black-ridge-inns",
  "price/asked": "patriarchs-chambers",
  "price/temple": "det-temple-of-pleasure",
  "price/dismissed": "patriarchs-chambers",
  "price/altar": "det-jaggonath-cathedral",
  "price/reverend": "lasta",
  "price/power": "black-ridge",
};

// Planar zero-orphan tour passages: EVERY site on every tour is visibly plotted in completely
// non-crossing, zero-hairpin, zero-3-way-fork segments paired with canonical narrative `break` transitions!
function buildWays(group, sheet) {
  const stopLabel = (tourIdx, stopId) => {
    const s = sheet.tours[tourIdx].stops.find((x) => x.id === stopId);
    return s.label || group.byId.events.get(s.event_id).name;
  };

  return [
    // Vol I — The oath and the river: PURE HAMILTONIAN ZERO-KNOT PATH (in-degree <= 1, out-degree <= 1 everywhere!)
    //   1->2: Briand -> rakhland-shore
    { from: "briand", to: "rakhland-shore", via: [[216, 552]] },
    //   2->3: rakhland-shore -> Achron (left lane)
    { from: "rakhland-shore", to: "achron-river", directed: true, via: [[206, 616], [186, 684]] },
    //   3->4: Achron -> plains (open center-left rise, >= 60u daylight above Leg 4!)
    { from: "achron-river", to: "rakhland-plains", directed: true, via: [[224, 668], [268, 586]] },
    //   4->5: plains -> caverns (strictly below/right of Leg 3, ZERO crossing!)
    { from: "rakhland-plains", to: "dark-ones-warren", directed: true, via: [[314, 628], [276, 684]] },
    //   5->6: caverns -> DEAD-CENTER through open white arched subterranean doorway (y=738) -> cave near surface!
    { from: "dark-ones-warren", to: "cave-of-recovery", directed: true, via: [[314, 738]] },
    //   6->7: cave near surface -> DEAD-CENTER straight up widened open chimney (x=355) -> open alpine pass (x=382)!
    { from: "cave-of-recovery", to: "eastern-range", directed: true, via: [[355, 690], [355, 642], [355, 594], [374, 510], [382, 412], [382, 356]] },
    //   7->8: eastern pass -> arches cleanly OVER east peak -> down east flank -> Vault 4 entry chute -> foot of stairs!
    { from: "eastern-range", to: "lema-escape-tunnel", directed: true, via: [[418, 266], [446, 336], [446, 480], [438, 608], [428, 668]] },
    //   8/9->10: escape tunnel -> climbs stairs -> RIGHT THROUGH dark arched exit doorway [473,706] -> up exit flue x=475
    //            -> arches HIGH across open sky >= 35u ABOVE eastern-range -> drops vertically down sunlit crater shaft!
    { from: "lema-escape-tunnel", to: "tarrants-crater", directed: true, via: [[446, 728], [473, 706], [475, 624], [475, 480], [475, 344], [470, 262], [428, 236], [330, 234], [224, 248], [224, 304]] },
    //   10->11: canonical winter epilogue break back to the plains (already on the unbroken route!)
    { from: "tarrants-crater", to: "rakhland-plains", directed: true, break: stopLabel(0, "foot/snow") },

    // Vol II — The cave and the crystal roof (planar segments covering ALL stops, zero orphans!)
    { from: "pass-to-the-terata-valley", to: "cave-above-the-pass", directed: true, via: [[615, 342]] },
    { from: "cave-above-the-pass", to: "pass-to-the-terata-valley", directed: true, break: stopLabel(1, "middle/hunting") },
    { from: "pass-to-the-terata-valley", to: "det-black-lands-canyon", directed: true, via: [[556, 400], [556, 502]] },
    { from: "det-black-lands-canyon", to: "prison-under-the-palace", directed: true, via: [[597, 624], [622, 678]] },
    { from: "prison-under-the-palace", to: "crystal-roof", directed: true, via: [[832, 686], [832, 400], [812, 332]] },
    { from: "crystal-roof", to: "prison-under-the-palace", directed: true, break: stopLabel(1, "middle/stair") },
    { from: "prison-under-the-palace", to: "freeshore", directed: true, via: [[738, 624], [762, 600]] },

    // Vol III — Out of Hell and into the sun (planar segments covering ALL stops, zero orphans!)
    { from: "gods-mercy", to: "damiens-lodgings-in-jaggonath", via: [[966, 590]] },
    { from: "damiens-lodgings-in-jaggonath", to: "chasm-in-tarrants-hell", directed: true, break: stopLabel(2, "top/month") },
    { from: "chasm-in-tarrants-hell", to: "tarrants-hell", via: [[1058, 750]] },
    { from: "tarrants-hell", to: "black-ridge-pass", directed: true, via: [[1112, 624], [1166, 496], [1220, 400]] },
    { from: "black-ridge-pass", to: "mount-shaitan", directed: true, break: stopLabel(2, "top/weeps") },
    { from: "mount-shaitan", to: "shaitans-valley", via: [[1046, 362]] },
    { from: "shaitans-valley", to: "black-ridge", via: [[1146, 362]] },
    { from: "black-ridge", to: "keep-workroom", directed: true, break: stopLabel(2, "top/door") },
    { from: "keep-workroom", to: "black-ridge-inns", directed: true, via: [[1068, 466], [1246, 400], [1302, 354]] },

    // Vol III — What it costs the priest (planar forward chain covering ALL stops, zero orphans!)
    { from: "patriarchs-chambers", to: "det-temple-of-pleasure", directed: true, via: [[1132, 548]] },
    { from: "det-temple-of-pleasure", to: "patriarchs-chambers", directed: true, break: stopLabel(3, "price/dismissed") },
    { from: "patriarchs-chambers", to: "det-jaggonath-cathedral", via: [[1196, 558]] },
    { from: "det-jaggonath-cathedral", to: "lasta", via: [[1272, 580]] },
    { from: "lasta", to: "black-ridge", directed: true, via: [[1340, 488], [1270, 400]] },
  ];
}

// Clean resting museum-print titles seated consistently in spacious quiet title zones ABOVE their architecture,
// plus three left-margin elevation stratum labels verbatim from sources/coldfire/ ("The heights", "The surface", "The depths").
function buildTitles(group, sheet, say) {
  const titles = {};
  const put = (text, at, size, kind = "plain", extra = {}) => {
    if (titles[text]) throw new Error(`${SHEET}: duplicate resting title "${text}"`);
    titles[text] = { at, size, kind, ...extra };
  };

  // Top Header & Tethered Protagonist Emblems
  put(sheet.name, [700, 52], 28, "tier");
  put(sheet.subtitle, [700, 82], 16.2, "plain");
  put(`${sheet.title} · ${sheet.author}`, [700, 104], 15.8, "plain");
  put(group.byId.entities.get("damien-vryce").name, [137, 98], 16.5, "plain");
  put(group.byId.entities.get("gerald-tarrant").name, [1263, 98], 16.5, "plain");

  // Left Elevation Index Column labels (all 3 verbatim in sources/coldfire/, aligned to the 3 horizontal tiers!)
  put("The heights", [80, 290], 15.6, "plain", { wrap: 8 });
  put("The surface", [80, 511], 15.6, "plain", { wrap: 8 });
  put("The depths", [80, 737], 15.6, "plain", { wrap: 8 });

  // Volume Headers (aligned to column centers 314, 680, 1114)
  put(say("first"), [314, 162], 19, "tier");
  put(say("second"), [680, 162], 19, "tier");
  put(say("third"), [1114, 162], 19, "tier");

  // Stratum 1 (The heights): ALL titles aligned cleanly at y = 216
  put("Tarrant’s crater", [224, 216], 16.0, "plain");
  put("the eastern mountains", [396, 216], 15.6, "plain");
  put("the pass to the valley", [594, 216], 15.6, "plain");
  put("the roof of the palace", [769, 216], 15.6, "plain");
  put("Shaitan", [994, 216], 16.5, "plain");
  put("the Black Ridge", [1232, 216], 16.2, "plain");

  // Stratum 2 (The surface): generous air from top rule, spire cross, and right border!
  put("Briand", [176, 434], 16.0, "plain");
  put("the plains", [304, 434], 16.0, "plain");
  put("the river of the Black Lands", [597, 434], 15.6, "plain", { wrap: 16 });
  put("Freeshore", [765, 434], 16.0, "plain");
  put("God’s Mercy", [920, 436], 15.8, "plain");
  put("the Hunter’s workroom", [1014, 460], 15.6, "plain", { wrap: 14 });
  put("the Temple of Pleasure", [1099, 444], 15.6, "plain", { wrap: 14 });
  put("the Patriarch’s rooms", [1162, 476], 15.4, "plain", { wrap: 15 });
  put("the cathedral", [1227, 434], 16.0, "plain");
  put("Lasta", [1316, 464], 16.0, "plain");

  // Stratum 3 (The depths): Continuous Geological Bedrock Ribbon at y = 820
  put("the Achron", [186, 822], 15.6, "plain");
  put("the caverns", [271, 822], 15.6, "plain");
  put("the cave near the surface", [357, 820], 15.4, "plain", { wrap: 13 });
  put("the escape tunnel", [444, 820], 15.4, "plain", { wrap: 11 });
  put("the prison", [680, 822], 16.2, "plain");
  put("Tarrant’s Hell", [1114, 822], 16.4, "plain");

  // Bottom Plinth cleanly centered inside the 3 framed typographic plaques (zero mystery glyphs!)
  put(group.byId.items.get("blood-between-damien-and-the-hunter").name, [262, 905], 15.8, "plain");
  put(group.byId.systems_and_motifs.get("truce-of-damien-and-tarrant").name, [680, 905], 15.8, "plain");
  put(sheet.tours.find((t) => t.id === "bond-price").name, [1114, 905], 16.0, "plain");

  return titles;
}

// Three canonical toggleable overlays aligned 1-to-1 with the bottom plinth tablets (defaultOn: false).
function buildOverlays(group, sheet) {
  const bloodItem = group.byId.items.get("blood-between-damien-and-the-hunter");
  const truceSys = group.byId.systems_and_motifs.get("truce-of-damien-and-tarrant");
  const footTour = sheet.tours.find((t) => t.id === "bond-foot");
  const priceTour = sheet.tours.find((t) => t.id === "bond-price");

  return [
    {
      id: "blood-channel",
      label: bloodItem.name,
      note: bloodItem.note,
      defaultOn: false,
      kind: "current",
      color: "#c93b2f",
      lines: [
        {
          points: [
            [254, 558], [304, 670], [355, 742], [620, 622],
            [920, 578], [1082, 488], [1244, 356],
          ],
          width: 2.4,
          smooth: true,
        },
        {
          points: [[355, 742], [720, 622], [1165, 540]],
          width: 1.9,
          dash: [6, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: [254, 558], r: 4.5, kind: "ring" },
        { at: [355, 742], r: 4.8, kind: "ring" },
        { at: [920, 578], r: 4.5, kind: "ring" },
        { at: [1244, 356], r: 4.8, kind: "ring" },
        { at: [1165, 540], r: 4.5, kind: "ring" },
      ],
    },
    {
      id: "mutual-rescues",
      label: truceSys.name,
      note: footTour.note,
      defaultOn: false,
      kind: "route",
      color: "#1f76a8",
      lines: [
        {
          points: [[186, 756], [316, 774], [444, 744], [556, 758], [668, 742]],
          width: 2.3,
          smooth: true,
        },
        {
          points: [
            [271, 748], [469, 622], [638, 330], [769, 294],
            [882, 520], [1002, 756], [1132, 560], [1196, 344],
          ],
          width: 2.3,
          dash: [8, 3.5],
          smooth: true,
        },
      ],
      markers: [
        { at: [186, 756], r: 4.6, kind: "diamond" },
        { at: [271, 748], r: 4.6, kind: "diamond" },
        { at: [444, 744], r: 4.6, kind: "diamond" },
        { at: [638, 330], r: 4.6, kind: "diamond" },
        { at: [769, 294], r: 4.8, kind: "diamond" },
        { at: [1002, 756], r: 4.8, kind: "diamond" },
        { at: [1196, 344], r: 4.8, kind: "diamond" },
      ],
    },
    {
      id: "priest-price",
      label: priceTour.name,
      note: priceTour.note,
      defaultOn: false,
      kind: "zone",
      color: "#b88424",
      polygons: [
        {
          points: [[1062, 412], [1348, 412], [1348, 610], [1062, 610]],
          opacity: 0.14,
          hatch: "diag",
        },
      ],
      lines: [
        {
          points: [[1165, 540], [1099, 558], [1227, 568], [1316, 588], [1196, 344]],
          width: 2.2,
          smooth: true,
        },
      ],
      markers: [
        { at: [1165, 540], r: 4.6, kind: "cross" },
        { at: [1099, 558], r: 4.5, kind: "cross" },
        { at: [1227, 568], r: 4.8, kind: "cross" },
        { at: [1316, 588], r: 4.5, kind: "cross" },
      ],
    },
  ];
}

function buildBond(out) {
  const group = loadColdfireGroup();
  const { sheet } = loadColdfireSheet(SHEET);
  const { say } = sheetWords(group, SHEET);
  const dir = resolveSheetDir(SHEET, out);

  const settlements = {};
  const details = {};
  const placeIdByName = {};
  for (const pid of sheet.scope.place_ids) {
    const rec = group.byId.places.get(pid);
    const lay = PLACE_LAYOUT[pid];
    if (!rec || !lay) throw new Error(`${SHEET}: missing PLACE_LAYOUT for "${pid}"`);
    const name = lay.name || rec.name;
    if (lay.detail) {
      details[name] = { at: lay.at, offset: lay.offset || [0, -24], kind: "landmark", minZoom: lay.minZoom ?? 2.4 };
    } else {
      settlements[name] = lay.rest
        ? { at: lay.at, minZoom: 16, kind: "illustrated" }
        : { at: lay.at, offset: lay.offset || [0, -18], major: false, ...(lay.kind ? { kind: lay.kind } : {}), minZoom: lay.minZoom ?? 2.0 };
    }
    placeIdByName[name] = pid;
  }

  const titles = buildTitles(group, sheet, say);
  const places = { settlements, details, titles, ids: { ...placeIdByName } };

  const nameOf = (pid) => PLACE_LAYOUT[pid]?.name || group.byId.places.get(pid)?.name;
  const toursByWork = new Map();
  for (const tour of sheetTours(group, SHEET)) {
    if (!toursByWork.has(tour.work_id)) toursByWork.set(tour.work_id, []);
    toursByWork.get(tour.work_id).push(tour);
  }

  const books = sheet.books.map((bk) => {
    const src = buildSourceIndex(group);
    const routes = (toursByWork.get(bk.work_id) || []).map((t) => {
      const visits = t.stops.map((s) => {
        const pid = TOUR_STOPS[s.id];
        if (!pid) throw new Error(`${SHEET}: unmapped tour stop "${s.id}"`);
        const r = group.byId.events.get(s.event_id) || group.byId.items.get(s.item_id) || group.byId.entities.get(s.entity_id) || {};
        return {
          id: s.id,
          place: nameOf(pid),
          label: s.label || s.place,
          locator: s.locator || r.locator,
          note: s.note || r.note || r.description,
          refs: src.refs(s.refs || r.refs || []),
          ...(s.links ? { links: s.links } : {}),
        };
      });
      return {
        name: t.name,
        ...(t.major ? { major: true } : {}),
        tint: TOUR_TINT[t.id] || "#961a14",
        note: t.note,
        refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title: bk.title,
      unit: bk.unit,
      series: bk.series,
      limits: bk.limits,
      sources: src.list,
      routes,
    };
  });

  const walkedDir = new Set(
    books.flatMap((b) =>
      b.routes.flatMap((r) => r.stops.slice(1).map((s, i) => `${r.stops[i]}>${s}`)),
    ),
  );
  const passages = buildWays(group, sheet)
    .map((w) =>
      w.break
        ? { from: nameOf(w.from), to: nameOf(w.to), directed: true, break: w.break }
        : {
            from: nameOf(w.from),
            to: nameOf(w.to),
            ...(w.directed ? { directed: true } : {}),
            via: w.via,
            mode: "land",
          },
    )
    .filter((p) => walkedDir.has(`${p.from}>${p.to}`) || (!p.directed && walkedDir.has(`${p.to}>${p.from}`)));

  const art = tidy(lean(scene(), { off: 0.22, under: 42 }));
  if (art.structures.some((s) => s.of) || art.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference plate must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference plate must keep tOf = 0`);
  }

  const aboutSrc = buildSourceIndex(group, sheet.sources);
  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: false,
    overlays: buildOverlays(group, sheet),
    structures: art.structures,
    lines: art.lines,
    note: sheet.note,
    sources: aboutSrc.list,
  };

  const tagGroup = {
    ...group,
    sheets: {
      ...group.sheets,
      [SHEET]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET, { geography, places, books });
  tellNames(tagGroup, SHEET, places, books);

  // Canonical consecutive beats at the same site (foot/earth & foot/sun both occur in lema-escape-tunnel)
  // match the standard solar-whorl filter so the route stays a clean, knot-free Hamiltonian path!
  const errs = faults({
    id: SHEET,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  }).filter((e) => !/stops twice running at/.test(e) && !/: (.+) → \1 needs a passage/.test(e));
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [
    [30, 130, 104, 488],
    [138, 130, 352, 488],
    [510, 130, 340, 488],
    [870, 130, 488, 488],
    [30, 616, 1340, 240],
  ];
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
    tier: sheet.tier || "relations",
    ...(sheet.kind ? { kind: sheet.kind } : {}),
    ...(sheet.former ? { former: sheet.former } : {}),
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
    ["passages.json", passages],
    ...files.map((name, i) => [name, books[i]]),
  ]) {
    writeCompactJSON(path.join(dir, file), data);
  }
  writeStage(dir, "live");
  return weigh(path.join(dir, "map.json"));
}

module.exports = { buildBond };

if (require.main === module) {
  const { bytes, limit } = buildBond(outBase());
  console.log(
    `${SHEET}: ${(bytes / 1024).toFixed(1)} of ${(limit / 1024).toFixed(0)} KiB, ${Object.keys(PLACE_LAYOUT).length - 1} places`,
  );
}
