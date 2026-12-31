// The three shared instants and the hour of writing must keep their own
// abscissae. The size of a caption can never move a stroke along this ruler.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { loadSourceGroup, outBase, sheetWords } = require("../../kit/source");
const { timelineSheet } = require("../../kit/sheets/timeline");
const { weigh, writeJSON } = require("../../kit/write");
const { prepare } = require("../../../atlas/render/timeline-layout");

const SHEET = "treasure-island-timeline";

function typeset(record) {
  for (const [key, text] of Object.entries(record)) {
    if (text && typeof text === "object") typeset(text);
    if (typeof text === "string" && ["note", "label", "date", "basis", "uncertainty", "travel"].includes(key))
      record[key] = text.replace(/(^|[\s(])'/g, "$1‘").replace(/'/g, "’").replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”");
  }
}

// The people view needs one lead for a scene in company. Follow the
// corresponding band unless someone else takes the action in that scene.
function orderCast(g) {
  const leads = {
    "dr-livesey": ["ti-dr-livesey-confronts-and-subdues-the", "ti-captain-suffers-a-stroke-and-livesey", "ti-dr-livesey-arrives-at-dawn-and-treat", "ti-livesey-warns-silver-of-squalls-and"],
    "squire-trelawney": ["ti-walking-the-busy-quays-to-meet-squir", "ti-walking-the-quays-and-reporting-to-t", "ti-hands-unjackets-the-long-nine-trelaw"],
    "long-john-silver": ["ti-jim-delivers-trelawneys-note-to-long", "ti-black-dog-bolts-and-silver-stages-an", "ti-landfall-sighted-silver-identifies-the-unmarked", "ti-alan-screams-in-the-marsh-and", "ti-port-in-spanish-america-and-silvers"],
    "captain-smollett": ["ti-captain-smollett-confronts-trelawney", "ti-captain-smollett-writes-the-ships-lo", "ti-smollett-sets-watches-and-doctor-rev", "ti-smollett-refuses-and-furious-silver", "ti-smollett-reprimands-garrison-and-set"],
    "abraham-gray": ["ti-sinking-surplus-arms-rallying-abraham-gray", "ti-gray-and-hunter-witness-pirates-salv"],
    "ben-gunn": ["ti-ben-gunn-tells-flints-past-and-strik", "ti-ben-gunn-sets-parley-terms-before-ro", "ti-reunion-in-ben-gunns-cave-amid-flint"],
    "israel-hands": ["ti-waiting-on-the-tide-and-handss-wine", "ti-jim-spies-hands-hiding-a-bloody-dirk", "ti-hands-charges-with-dirk-grounding-se", "ti-shrouds-standoff-thrown-dirk-and-hands"],
  };
  const first = new Map(), events = new Map(g.events.map((e) => [e.id, e]));
  for (const [actor, scenes] of Object.entries(leads)) for (const id of scenes) {
    if (!events.get(id)?.actors?.includes(actor)) throw Error(`${actor} is absent from ${id}`);
    first.set(id, actor);
  }
  for (const e of g.events) {
    const lead = first.get(e.id) || g.dynamic.actors.find((a) => a.trackId === e.track && e.actors?.includes(a.id))?.id;
    if (lead) e.actors = [lead, ...e.actors.filter((id) => id !== lead)];
  }
}

function locateVoyage(g, places) {
  const coracle = places.get("ben-gunns-handmade-boat");
  const vessel = (id) => {
    let place = places.get(id);
    for (let depth = 0; place && depth < 8; depth++, place = places.get(place.within_id))
      if (place.kind === "ship" || place.kind === "boat") return place.id;
  };
  for (const e of g.events) {
    if (!e.place_ids?.length) continue;
    // The ship changes waters. Her compartments keep their own links, but
    // the port or sea in this scene determines the geographical band.
    const water = e.place_ids.find((id) => !vessel(id));
    if (water) e.theater = places.get(water).theater_id;

    // The section shows the coracle at the hawser. Once adrift, keep
    // the boat in the scene and locate it by this stretch of water.
    if (places.get(water)?.kind === "sea" && e.place_ids.includes(coracle.id))
      e.mobilePlace = { id: coracle.id, label: coracle.name, at: water };

    // Lead the reader to the working part of the ship before the hull.
    if (e.place_ids[0] === "hispaniola") {
      const rest = e.place_ids.slice(1);
      e.place_ids = [...rest.filter(vessel), ...rest.filter((id) => !vessel(id)), "hispaniola"];
    }
  }
}

function buildSpec() {
  const group = loadSourceGroup("treasure-island"), sheet = group.sheets[SHEET];
  const { say } = sheetWords(group, SHEET);
  const tier0 = Object.keys(sheet.wording.event_short_names);
  const headings = new Set(), tier1 = [];
  for (const event of group.chronology.events) {
    // A later chapter can identify a witness. Keep its citation in refs,
    // but put the scene under the chapter that actually tells it.
    const scene = group.byId.scenes.get(event.scene_id);
    if (scene?.locator) event.locator = scene.locator;
    if (!headings.has(event.locator) && !tier0.includes(event.id)) tier1.push(event.id);
    headings.add(event.locator);
  }
  const built = timelineSheet(group, sheet, {
    standard: 4, companion: sheet.companion, tier0, tier1, major: tier0,
    names: sheet.wording.event_names,
    weights: { "track-jim": 8.1, "track-loyalists": 10, "track-mutineers": 5.35, "track-frame": 2.9 },
    tints: {
      "track-jim": "#275f74", "track-loyalists": "#3b685b",
      "track-mutineers": "#883d2c", "track-frame": "#6b5245",
    },
    theaters: [
      { id: "west-country-england", label: say("th-west-country") },
      { id: "atlantic-and-spanish-main", label: say("th-atlantic") },
      { id: "treasure-island", label: say("th-island") },
    ],
  });
  built.map.lead = sheet.lead;
  const g = built.geography;
  locateVoyage(g, group.byId.places);
  orderCast(g);
  g.dynamic.projectionLabels = Object.fromEntries(sheet.projections.map((p) => [p, say("proj-" + p)]));
  typeset(g);
  typeset(built.books);
  const plate = prepare({ ...g, standard: built.map.standard });
  const paired = plate.events.filter((e) => plate.events.some((p) => e !== p && e.t === p.t));
  if (paired.length !== 6 || paired.some((e) => !plate.events.some((p) => p.t === e.t && p.track !== e.track && p.at[0] === e.at[0])))
    throw Error("Jim and the doctor must meet on one vertical at departure, the cannon shot and the return.");
  if (plate.events.length !== sheet.scope.event_ids.length || plate.links.length !== sheet.scope.event_link_ids.length)
    throw Error("A scene or a link is missing from the chronicle.");
  for (const e of plate.events) {
    const index = plate.engraving.filter((item) => item.text && item.minZoom === 2.8 && item.of?.[1] === e);
    const words = (italic) => index.filter((item) => item.italic === italic).map((item) => item.text).join(" ");
    if (words(false) !== e.name || words(true) !== [e.locator, e.sceneLabel].filter(Boolean).join(" · "))
      throw Error("Incomplete entry in the scene register for " + e.id);
  }
  return built;
}

function generate(out) {
  const dir = path.resolve(out || path.join(__dirname, "../../../data"), SHEET);
  const { map, geography, places, books } = buildSpec();
  fs.mkdirSync(dir, { recursive: true });
  for (const [file, doc] of Object.entries({ "map.json": map, "geography.json": geography, "places.json": places, ...books }))
    writeJSON(path.join(dir, file), doc);
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");
  return { dir, ...weigh(path.join(dir, "map.json")) };
}

if (require.main === module) console.log(generate(outBase()));
module.exports = { generate, buildSpec, SHEET };
