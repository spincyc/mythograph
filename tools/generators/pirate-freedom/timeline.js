// The flight to Miami ends the account. The links back from it belong
// to the priest’s plan and can be read by selecting the scene.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { prepare } = require("../../../atlas/render/timeline-layout");
const { outBase, sheetWords } = require("../../kit/source");
const { timelineSheet } = require("../../kit/sheets/timeline");
const { weigh, writeJSON } = require("../../kit/write");
const { GROUP, loadSourceGroup, resolveSheetDir, writeStage } = require("./common");

const SHEET = "pirate-freedom-timeline";

// A scene may have witnesses in two chapters. Give it one place in the
// register, keeping the full citation, including page numbers, for a close look.
function chapterOf(scene) {
  const chapter = /^ch(\d+)$/.exec(scene.unit);
  return chapter ? "Ch. " + Number(chapter[1]) : scene.locator.split(",")[0];
}

// In the view by person bring forward the member of the company whose
// action gives this scene its name. Keep all the witnesses on its card.
function orderCast(geo) {
  const leads = {
    ignacio: ["pf-lessons", "pf-abbot-gate", "pf-stolen-chicken", "pf-ignacio-guards"],
    burt: ["pf-veracruz-burt", "pf-burt-captures", "pf-burts-offer", "pf-weald-refit", "pf-slaver-taken",
      "pf-voted-captain", "pf-refuses-burt", "pf-marooned", "pf-burt-cape-horn", "pf-burt-tests-novia",
      "pf-portobello", "pf-santa-maria", "pf-whom-burt-trusts", "pf-burt-dies"],
    novia: ["pf-five-captives", "pf-novia-disguise", "pf-novias-tale", "pf-novia-reveal", "pf-wife-and-maid",
      "pf-novia-leaves", "pf-novia-returns", "pf-voice-santa-lucia", "pf-vincente-taken", "pf-novia-chained",
      "pf-novia-forces-harbor", "pf-novia-council", "pf-novias-oath", "pf-novia-overboard", "pf-lady-at-the-inn",
      "pf-veracruz-wedding"],
    lesage: ["pf-prize", "pf-rio-hato"],
    azuka: ["pf-azuka-and-lesage", "pf-azuka-in-the-kitchen", "pf-fat-virgin-azuka", "pf-in-the-hold",
      "pf-azuka-by-night", "pf-march-to-santa-maria", "pf-sabina-lost"],
    bouton: ["pf-stranger-aboard", "pf-jaime-explained"],
    rombeau: ["pf-white-ship", "pf-line-of-three"],
  };
  const events = new Map(geo.events.map(e => [e.id, e]));
  for (const [actor, ids] of Object.entries(leads)) for (const id of ids) {
    const event = events.get(id);
    if (!event?.actors?.includes(actor)) throw Error(actor + " is absent from " + id);
    event.actors = [actor, ...event.actors.filter(a => a !== actor)];
  }
}

// A cabin takes the position of her ship, which in turn moves with
// the voyage. The other places of the scene identify the sea or shore.
function locate(geo, group, sheet) {
  const vessel = id => {
    for (let p = group.byId.places.get(id); p; p = group.byId.places.get(p.within_id))
      if (p.kind === "ship" || p.kind === "boat") return true;
    return false;
  };
  // The same hull keeps its link to the map through a change of name.
  const renamed = new Map([
    ["santa-charita", "scn-pf-weald-refit"],
    ["santa-sabina", "scn-pf-santa-sabina-named"],
  ]);
  for (const e of geo.events) {
    const event = group.byId.events.get(e.id);
    for (const [id, change] of renamed) {
      if (!e.place_ids?.includes(id) || event.story_order < group.byId.scenes.get(change).story_order) continue;
      const before = sheet.wording.scene_names[id], after = sheet.wording.captions["renamed-" + id];
      const names = group.byId.places.get(id).aliases;
      if (!names.includes(before) || !names.includes(after)) throw Error("Unknown ship name for " + id);
      e.sceneLabel = e.sceneLabel.split(" · ").map(s => s === before ? after : s).join(" · ");
    }
    if (event.theater_id) continue;
    const shore = e.place_ids?.find(id => !vessel(id));
    if (shore) e.theater = group.byId.places.get(shore).theater_id;
  }
}

function buildSpec(group = loadSourceGroup(GROUP)) {
  const sheet = group.sheets[SHEET];
  const { say } = sheetWords(group, SHEET);
  const tier0 = Object.keys(sheet.wording.event_short_names), tier1 = [];
  const seen = new Set(), chapters = {};
  for (const id of sheet.scope.event_ids) {
    const event = group.byId.events.get(id);
    chapters[id] = chapterOf(group.byId.scenes.get(event.scene_id));
    const opening = [event.track_id, event.era_id, chapters[id]].join("/");
    if (!seen.has(opening) && !tier0.includes(id)) tier1.push(id);
    seen.add(opening);
  }
  const built = timelineSheet(group, sheet, {
    standard: 4, ...(sheet.companion ? { companion: sheet.companion } : {}), tier0, tier1, major: tier0, chapters,
    names: sheet.wording.event_names,
    tints: {
      "modern-life": "#37614e", "voyages-fleet": "#235b6b",
      "households-masks": "#843925", "modern-frame": "#634667",
    },
    theaters: group.geography.theaters.map(({ id }) => ({ id, label: say("th-" + id) })),
  });
  built.map.lead = sheet.lead;
  const g = built.geography;
  g.dynamic.projectionLabels = Object.fromEntries(sheet.projections.map(p => [p, say("proj-" + p)]));
  locate(g, group, sheet);
  orderCast(g);
  // The ordinate compares the scenes on this plate. A passage left out
  // of the selection carries no extra weight in the order of telling.
  [...g.events].sort((a, b) => a.readingOrder - b.readingOrder).forEach((e, i) => {
    e.readingOrder = i + 1;
    if (e.date) e.sceneLabel = [e.date, e.sceneLabel].filter(Boolean).join(" · ");
  });
  const loops = group.chronology.loops;
  g.cycle = {
    causalRoots: loops.root_event_ids,
    loops: loops.loops.map(l => ({
      id: l.id, label: l.label, kind: l.kind, closed: l.closed, eventIds: l.event_ids, note: l.note,
    })),
  };
  const plate = prepare({ ...g, standard: built.map.standard });
  const headings = new Set(plate.engraving.filter(it => it.text && it.minZoom === sheet.plate.depth[1].from).map(it => it.text));
  for (const chapter of new Set(Object.values(chapters))) {
    if (!headings.has(chapter)) throw Error("Missing chapter heading for " + chapter);
  }
  if (plate.events.length !== sheet.scope.event_ids.length || plate.links.length !== sheet.scope.event_link_ids.length)
    throw Error("A scene or a link is missing from the chronicle.");
  for (const e of plate.events) {
    const index = plate.engraving.filter(it => it.text && it.minZoom === sheet.plate.depth.at(-1).from && it.of?.[1] === e);
    const words = italic => index.filter(it => Boolean(it.italic) === italic).map(it => it.text).join(" ");
    if (words(false) !== e.name || words(true) !== [e.locator, e.sceneLabel].filter(Boolean).join(" · "))
      throw Error("Incomplete entry in the scene register for " + e.id);
  }
  return built;
}

function buildTimeline(out, options) {
  const dir = resolveSheetDir(SHEET, out);
  const { map, geography, places, books } = buildSpec();
  fs.mkdirSync(dir, { recursive: true });
  for (const [file, doc] of Object.entries({ "map.json": map, "geography.json": geography, "places.json": places, ...books }))
    writeJSON(path.join(dir, file), doc);
  if (!options?.draft) writeStage(dir);
  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) console.log(buildTimeline(outBase()));
module.exports = { buildTimeline, buildSpec };
