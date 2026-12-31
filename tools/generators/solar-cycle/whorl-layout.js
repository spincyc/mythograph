// The fields of the three sections have independent scales. The horizontal
// coordinates are fixed by their ground, the vertical section heights by the
// drawing. Stagger buildings seen one behind another on the same sightline.
"use strict";

const { loadGround, onSection, onPlan } = require("../../kit/ground");

const heights = {
  "west-pole": 217, "west-pole-reactor-viewing-room": 233,
  skylands: 110, "fabled-city-of-the-fliers": 124, "aureate-path": 196,
  "trivigaunti-camp": 274, "general-sabas-airship": 237,
  "eastern-rocky-desert": 285, "pas-shaped-city": 268,
  "mountains-that-look-at-mountains": 257, "mainframe-pylon": 208,

  endroad: 573, "godlings-bridge": 582, "bloods-villa": 520,
  "hyacinths-suite": 512, "mucors-room-conservatory": 529, "scyllas-fountain": 539,
  "old-cemetery": 500, "grand-manteion": 519, "olivines-workshop": 465,
  "the-fisc": 548, "caldes-palace": 488, "quadrifons-iron-door": 565,
  "the-palatine": 542, "prolocutors-palace": 520, "oratorium-abolitus": 612,
  schola: 497, ermines: 524, "the-juzgado": 565, "ermines-glasshouse-pool": 537,
  "lyrichord-room": 515, "viron-talus-foundry": 488, "gold-street": 558,
  "the-alameda": 601, "cage-street": 582, "viron-market": 559,
  "sky-above-viron": 436, viron: 535, "brick-street-manteion": 495,
  "sun-street-cenoby": 536, "sacred-window-sanctum": 521, "master-xiphias-house": 550,
  "the-alambrera": 596, "manteion-garden-arbor": 540, "ball-court": 486,
  "sun-street-manteion": 522, "sun-street-palaestra": 494,
  "sun-street-manse": 560, "sun-street": 576, "orchids-abandoned-manteion": 507,
  "sun-street-eating-house": 561, "teasels-tenement": 579, "orchids-yellow-house": 537,
  "burned-quarter": 559, "the-orilla": 597, "auks-bolthole": 612, "the-cock-tavern": 625,

  limna: 587, "the-rusty-lantern": 582, "pilgrims-way": 553,
  "scyllas-cliff-cavern": 648, "ayuntamiento-submarine": 662, "lake-limna": 608,
  "shrine-of-scylla": 537, urbs: 563, "palace-of-trivigaunte": 493,
  trivigaunte: 520, wick: 533, palustria: 551,

  "mainframe-tunnels": 713, "division-headquarters": 782, "tartaros-dark-shrine": 773,
  "lander-bays": 834, "crystal-observation-bubble": 867,
};

function project(sheet) {
  const ground = loadGround(sheet.group);
  const at = Object.assign({}, ...Object.values(ground).map(g => g.at));
  const [axial, outer] = sheet.axes.insets;
  const main = sheet.scope.place_ids.filter(id => !sheet.axes.insets.some(f => f.place_ids.includes(id)));
  const sections = {
    ...onSection(at, { ids: main, across: sheet.axes.across, x: [92, 1306] }),
    ...onSection(at, { ids: axial.place_ids, across: axial.across, x: [138, 1284], even: 0.15 }),
  };
  const worlds = onPlan(at, {
    ids: outer.place_ids.filter(id => id !== "short-sun-whorl"),
    box: [112, 809, 114, 92],
  });
  const point = { ...worlds };
  for (const [id, { x }] of Object.entries(sections)) {
    if (!Number.isFinite(heights[id])) throw new Error("No section height for " + id);
    point[id] = [x, heights[id]];
  }
  return point;
}

module.exports = { project };
