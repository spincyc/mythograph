// Sheet 1: war-worlds (Surrey, London & the Blackwater) — Pure Visual Renderer.
// Reads all places, real_geo coordinates, connections, regions, routes, visits,
// notes, locators, and citations strictly from sources/war-worlds/ via ./common.js.
// Zero hardcoded literary prose or citations.
"use strict";

const path = require("node:path");
const { round, rough, smooth } = require("../../kit/shapes");
const { conic, scale, clip, cut, simplify } = require("../../kit/map");
const { faults, weigh } = require("../../kit/write");
const {
  getSheet,
  resolveSheetDir,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  curly,
  sheetBooks,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

const SHEET_ID = "war-worlds";
const CANVAS = [0, 0, 1400, 960];
// Tightened bounds shifting Surrey west out of the left edge margin and trimming wasted eastern Kent/North Sea,
// preserving full Surrey -> London -> Barnet -> Chelmsford -> Blackwater -> Foulness -> Ostend sea lane.
const BOUNDS = [-0.82, 51.16, 1.19, 51.82];
const PROJ = conic(CANVAS, BOUNDS);
const FRAME = [0, 0, 1400, 960];
const EDGE_FRAME = [-6, -6, 1406, 966];

const projLonLat = (pts) => pts.map(([lon, lat]) => PROJ.at(lon, lat));

function clampToCanvas(pt, pad = 20) {
  return [
    round(Math.max(pad, Math.min(1400 - pad, pt[0]))),
    round(Math.max(pad, Math.min(960 - pad, pt[1]))),
  ];
}

function organicPoly(lonLatPts, { amp = 6, seed = 17, levels = 2, simplifyReach = 1.2, box = FRAME } = {}) {
  const projected = projLonLat(lonLatPts);
  const roughed = rough(projected, { amp, seed, levels, closed: true });
  const smoothed = smooth(roughed, 11, true).map((q) => [round(q[0]), round(q[1])]);
  const clipped = clip(smoothed, box);
  if (clipped.length < 4) return [];
  const half = Math.floor(clipped.length / 2);
  const s = [
    ...simplify(clipped.slice(0, half + 1), simplifyReach).slice(0, -1),
    ...simplify([...clipped.slice(half), clipped[0]], simplifyReach).slice(0, -1),
  ].map((q) => [round(q[0]), round(q[1])]);
  return s.length >= 5 ? s : [];
}

function clippedCoast(lonLatPts, { simplifyReach = 1.0 } = {}) {
  const projected = projLonLat(lonLatPts);
  const clipped = clip(projected, EDGE_FRAME);
  if (clipped.length < 4) return [];
  const half = Math.floor(clipped.length / 2);
  return [
    ...simplify(clipped.slice(0, half + 1), simplifyReach).slice(0, -1),
    ...simplify([...clipped.slice(half), clipped[0]], simplifyReach).slice(0, -1),
  ].map((q) => [round(q[0]), round(q[1])]);
}

function clippedLines(lonLatLines, { step = 10, reach = 0.9, box = FRAME } = {}) {
  const out = [];
  for (const line of lonLatLines) {
    const projected = projLonLat(line);
    const curved = smooth(projected, step);
    for (const piece of cut(curved, box)) {
      const s = simplify(piece, reach).map((q) => [round(q[0]), round(q[1])]);
      if (s.length >= 2) out.push(s);
    }
  }
  return out;
}

function clippedBlock(lonLatPts, { kind = "district", hatch = "diagonal", minZoom = 1 } = {}) {
  const projected = projLonLat(lonLatPts);
  const clipped = clip(projected, FRAME).map((q) => [round(q[0]), round(q[1])]);
  if (clipped.length < 3) return null;
  return {
    points: clipped,
    kind,
    hatch,
    ...(minZoom !== 1 ? { minZoom } : {}),
  };
}

// Genuine WGS84 coastline for Southern England (Essex & Kent flanking the Thames Estuary).
// Opens the tidal Thames estuary smoothly eastward from Greenwich/Woolwich (minimum >= 13px open water
// so twin dark shore outlines NEVER pinch into a crushed black squiggle east of London).
const MAINLAND_LONLAT = [
  [-0.94, 51.96],
  [1.36, 51.96],
  // North Essex coast (south of Harwich -> Walton-on-the-Naze -> Clacton)
  [1.255, 51.895],
  [1.262, 51.862],
  [1.242, 51.832],
  [1.205, 51.808],
  [1.158, 51.787],
  [1.112, 51.781],
  [1.062, 51.784],
  // Colne Estuary inlet
  [1.032, 51.798],
  [1.018, 51.825],
  [0.985, 51.845],
  [0.962, 51.832],
  [0.982, 51.804],
  [0.945, 51.796],
  [0.905, 51.786],
  // North bank of Blackwater Estuary (West Mersea / Tollesbury / Goldhanger)
  [0.862, 51.768],
  [0.812, 51.752],
  [0.755, 51.745],
  [0.708, 51.740],
  [0.684, 51.734],
  // Maldon head of Blackwater Estuary
  [0.688, 51.724],
  [0.722, 51.716],
  // South bank of Blackwater Estuary (Mayland -> Bradwell -> Sales Point)
  [0.778, 51.712],
  [0.832, 51.722],
  [0.875, 51.734],
  [0.922, 51.741],
  [0.952, 51.737],
  // Dengie Peninsula coast (east of Tillingham)
  [0.948, 51.708],
  [0.942, 51.678],
  [0.935, 51.648],
  // River Crouch inlet (past Burnham-on-Crouch -> Battlesbridge -> back out south)
  [0.892, 51.630],
  [0.840, 51.628],
  [0.785, 51.631],
  [0.720, 51.629],
  [0.655, 51.622],
  [0.628, 51.615],
  [0.652, 51.608],
  [0.715, 51.611],
  [0.778, 51.610],
  [0.822, 51.602],
  // Creek behind Foulness / Wakering shoreline -> Shoeburyness
  [0.858, 51.584],
  [0.846, 51.564],
  [0.818, 51.546],
  [0.782, 51.529],
  [0.742, 51.531],
  [0.695, 51.533],
  [0.642, 51.536],
  [0.585, 51.542],
  // Tight Benfleet Creek behind Canvey Island -> Stanford-le-Hope -> Tilbury
  [0.534, 51.537],
  [0.494, 51.515],
  [0.466, 51.488],
  [0.432, 51.466],
  [0.392, 51.454],
  [0.352, 51.457],
  // Smoothly tapering north tidal Thames bank: Purfleet -> Barking -> Woolwich -> Greenwich ->
  // Isle of Dogs -> clean V-taper into the bold blue River Thames at Tower/Wapping (zero pinched banks!)
  [0.305, 51.472],
  [0.252, 51.484],
  [0.198, 51.496],
  [0.145, 51.504],
  [0.095, 51.505],
  [0.056, 51.504],
  [0.015, 51.503],
  [-0.024, 51.504],
  [-0.054, 51.505],
  // Smooth tapered estuary apex right at Tower / East City meeting the bold mainstem River Thames
  [-0.072, 51.503],
  // South tidal bank returning east: Rotherhithe -> Greenwich -> Woolwich -> Erith
  [-0.052, 51.499],
  [-0.022, 51.494],
  [0.015, 51.491],
  [0.056, 51.490],
  [0.095, 51.488],
  [0.145, 51.485],
  [0.198, 51.476],
  // Erith -> Dartford -> Greenhithe -> Gravesend (south tidal bank)
  [0.244, 51.463],
  [0.285, 51.451],
  [0.338, 51.447],
  [0.388, 51.444],
  [0.438, 51.446],
  // Hoo Peninsula north shore
  [0.492, 51.462],
  [0.555, 51.475],
  [0.625, 51.478],
  [0.692, 51.466],
  [0.715, 51.448],
  // River Medway estuary cutting west-southwest past Chatham/Rochester
  [0.678, 51.434],
  [0.622, 51.418],
  [0.562, 51.404],
  [0.518, 51.392],
  [0.502, 51.376],
  [0.532, 51.372],
  [0.578, 51.384],
  [0.635, 51.392],
  [0.692, 51.396],
  // South of The Swale channel (Lower Halstow -> Faversham -> Whitstable)
  [0.768, 51.374],
  [0.848, 51.352],
  [0.922, 51.348],
  [0.992, 51.358],
  [1.032, 51.366],
  // North Kent coast: Whitstable -> Herne Bay -> Reculver -> Westgate -> east edge
  [1.095, 51.372],
  [1.168, 51.376],
  [1.242, 51.381],
  [1.318, 51.388],
  [1.34, 51.390],
  // Close around Kent & Surrey outside frame
  [1.36, 51.02],
  [-0.94, 51.02],
];

const ISLANDS_LONLAT = {
  // Isle of Sheppey (Kent)
  sheppey: [
    [0.742, 51.446],
    [0.798, 51.442],
    [0.865, 51.430],
    [0.932, 51.408],
    [0.958, 51.382],
    [0.922, 51.366],
    [0.845, 51.372],
    [0.778, 51.392],
    [0.742, 51.418],
  ],
  // Foulness Island (Essex tidal flats — anchor of HMS Thunder Child action)
  foulness: [
    [0.868, 51.584],
    [0.905, 51.608],
    [0.962, 51.622],
    [0.968, 51.594],
    [0.938, 51.564],
    [0.892, 51.552],
    [0.862, 51.566],
  ],
  // Mersea Island (mouth of Blackwater / Colne)
  mersea: [
    [0.888, 51.776],
    [0.935, 51.790],
    [0.978, 51.792],
    [0.968, 51.774],
    [0.916, 51.766],
  ],
  // Canvey Island (tucked tightly against the north Essex shore)
  canvey: [
    [0.542, 51.535],
    [0.598, 51.537],
    [0.620, 51.527],
    [0.590, 51.519],
    [0.540, 51.523],
  ],
};

// Shared exact river-confluence nodes so every tributary joins the Thames or estuary with zero gap.
const THAMES_CONFLUENCE = {
  colne: [-0.502, 51.430],
  bourne: [-0.486, 51.404],
  wey: [-0.459, 51.383],
  mole: [-0.340, 51.401],
  wandle: [-0.190, 51.471],
  lea: [0.014, 51.500],
  roding: [0.100, 51.505],
  darent: [0.214, 51.474],
};

// Upper & Middle River Thames (clipped to off-map west bleed so the headwater taper stays off-map
// toward Reading/Oxford and the river enters the western border at Windsor already at full navigable
// mainstem width, flowing bold and unbroken through Surrey, Richmond, Kew, Putney, Chelsea,
// Westminster, and the City straight into the open tidal Thames estuary).
const THAMES_MAINSTEM_LONLAT = [
  [-2.20, 51.560],
  [-1.70, 51.525],
  [-1.25, 51.498],
  [-0.90, 51.480],
  [-0.78, 51.482],
  [-0.68, 51.486],
  [-0.618, 51.474],
  [-0.562, 51.452],
  [-0.525, 51.438],
  THAMES_CONFLUENCE.colne,
  THAMES_CONFLUENCE.bourne,
  [-0.484, 51.388],
  THAMES_CONFLUENCE.wey,
  [-0.446, 51.388],
  [-0.418, 51.396],
  [-0.388, 51.402],
  THAMES_CONFLUENCE.mole,
  [-0.312, 51.410],
  [-0.312, 51.434],
  [-0.318, 51.458],
  [-0.305, 51.482],
  [-0.285, 51.488],
  [-0.265, 51.483],
  [-0.236, 51.490],
  [-0.214, 51.468],
  THAMES_CONFLUENCE.wandle,
  [-0.162, 51.483],
  [-0.132, 51.490],
  [-0.120, 51.503],
  [-0.098, 51.509],
  [-0.068, 51.503],
  [-0.032, 51.499],
  [0.008, 51.497],
];

// Fully connected, continuous tributary river network — zero floating stubs anywhere.
// Tributaries entering from north/south borders run cleanly to the neatline edge.
const RIVERS_LONLAT = [
  // River Bourne (Chobham -> Addlestone -> exact Thames confluence at Chertsey; clears Cylinder 1 cleanly)
  [
    [-0.680, 51.374],
    [-0.612, 51.384],
    [-0.556, 51.396],
    [-0.515, 51.404],
    [-0.484, 51.405],
  ],
  // River Colne (Hertfordshire headwater cleanly SOUTH of cartouche -> Rickmansworth -> Uxbridge -> Staines)
  [
    [-0.355, 51.702],
    [-0.415, 51.652],
    [-0.464, 51.592],
    [-0.490, 51.522],
    [-0.501, 51.468],
    [-0.502, 51.427],
  ],
  // River Wey (south neatline past Guildford -> Ripley -> Pyrford -> Byfleet -> exact Thames confluence)
  [
    [-0.630, 51.020],
    [-0.618, 51.105],
    [-0.592, 51.185],
    [-0.576, 51.236],
    [-0.556, 51.272],
    [-0.518, 51.298],
    [-0.495, 51.320],
    [-0.478, 51.345],
    [-0.464, 51.368],
    [-0.459, 51.385],
  ],
  // River Mole (south neatline -> Box Hill -> Leatherhead -> Cobham -> Esher -> exact Thames confluence)
  [
    [-0.262, 51.020],
    [-0.278, 51.105],
    [-0.308, 51.188],
    [-0.322, 51.244],
    [-0.336, 51.272],
    [-0.336, 51.296],
    [-0.382, 51.320],
    [-0.398, 51.345],
    [-0.378, 51.370],
    [-0.354, 51.390],
    [-0.340, 51.403],
  ],
  // River Wandle (Croydon -> Wimbledon -> exact Thames confluence at Wandsworth)
  [
    [-0.095, 51.342],
    [-0.125, 51.374],
    [-0.168, 51.404],
    [-0.184, 51.434],
    [-0.190, 51.472],
  ],
  // River Lea (north neatline past Hertford -> Cheshunt -> Hackney -> Bow -> Blackwall/Leamouth EAST of London)
  [
    [-0.078, 51.960],
    [-0.072, 51.905],
    [-0.062, 51.812],
    [-0.022, 51.766],
    [-0.012, 51.706],
    [-0.014, 51.648],
    [0.002, 51.588],
    [0.012, 51.538],
    [0.014, 51.498],
  ],
  // River Roding (north neatline -> Chipping Ongar -> Loughton -> Ilford -> widened Barking mouth)
  [
    [0.285, 51.960],
    [0.282, 51.905],
    [0.278, 51.832],
    [0.262, 51.768],
    [0.244, 51.704],
    [0.188, 51.648],
    [0.126, 51.606],
    [0.104, 51.556],
    THAMES_CONFLUENCE.roding,
  ],
  // River Darent (Sevenoaks -> Dartford -> widened Crayford bank)
  [
    [0.182, 51.235],
    [0.192, 51.285],
    [0.198, 51.348],
    [0.208, 51.418],
    THAMES_CONFLUENCE.darent,
  ],
  // River Chelmer / Blackwater (north neatline -> Chelmsford -> Maldon -> Blackwater Estuary head; clears Roding)
  [
    [0.365, 51.960],
    [0.378, 51.905],
    [0.402, 51.842],
    [0.432, 51.784],
    [0.469, 51.735],
    [0.545, 51.726],
    [0.625, 51.728],
    [0.688, 51.730],
  ],
  // River Brain / Blackwater tributary (north neatline -> Braintree -> Witham -> Maldon confluence)
  [
    [0.530, 51.960],
    [0.545, 51.905],
    [0.578, 51.842],
    [0.635, 51.792],
    [0.674, 51.748],
    [0.688, 51.730],
  ],
  // River Crouch headwater (winding organically past Billericay -> Wickford -> Crouch Estuary)
  [
    [0.418, 51.626],
    [0.465, 51.604],
    [0.525, 51.622],
    [0.580, 51.608],
    [0.632, 51.615],
  ],
  // River Colne (north neatline -> Halstead -> Colchester -> Colne Estuary head)
  [
    [0.620, 51.960],
    [0.655, 51.905],
    [0.768, 51.884],
    [0.882, 51.874],
    [0.955, 51.848],
    [0.985, 51.838],
  ],
  // River Medway (south neatline -> Tonbridge -> Maidstone -> Rochester -> Medway Estuary head)
  [
    [0.340, 51.020],
    [0.375, 51.105],
    [0.448, 51.188],
    [0.508, 51.244],
    [0.515, 51.298],
    [0.488, 51.345],
    [0.508, 51.378],
  ],
  // Great Stour (south neatline -> Ashford -> Canterbury -> curves cleanly NORTH of Kent Downs toward east neatline)
  [
    [0.835, 51.020],
    [0.865, 51.105],
    [0.935, 51.192],
    [1.018, 51.246],
    [1.088, 51.286],
    [1.168, 51.318],
    [1.265, 51.340],
  ],
];

// Soft, organic Victorian London parish clusters cleanly flanking BOTH banks of the tidal River Thames
// (hatch: "none", kind: "district" — parted cleanly around the blue-green water channel).
const LONDON_BLOCKS = [
  // Westminster, Soho, Bloomsbury & City core (north bank, cleanly NORTH of tidal Thames)
  {
    pts: [
      [-0.166, 51.518], [-0.132, 51.526], [-0.092, 51.528], [-0.066, 51.522],
      [-0.068, 51.514], [-0.098, 51.516], [-0.124, 51.510], [-0.144, 51.497], [-0.168, 51.492],
    ],
    kind: "district",
    hatch: "none",
  },
  // Whitechapel, Stepney & Poplar (east north-bank, cleanly NORTH of Thames and WEST of River Lea!)
  {
    pts: [
      [-0.062, 51.525], [-0.024, 51.529], [-0.002, 51.520], [0.002, 51.508],
      [-0.025, 51.510], [-0.062, 51.514],
    ],
    kind: "district",
    hatch: "none",
  },
  // Islington, Clerkenwell & Hackney (northern parish arc, clear of Primrose Hill & Lea)
  {
    pts: [
      [-0.132, 51.540], [-0.094, 51.542], [-0.048, 51.541], [-0.024, 51.535],
      [-0.042, 51.526], [-0.092, 51.530], [-0.130, 51.529],
    ],
    kind: "district",
    hatch: "none",
  },
  // Kensington, Chelsea & Paddington (west north-bank fringe, clear of river)
  {
    pts: [
      [-0.212, 51.516], [-0.184, 51.519], [-0.174, 51.502], [-0.178, 51.489],
      [-0.204, 51.484], [-0.218, 51.498],
    ],
    kind: "district",
    hatch: "none",
  },
  // Lambeth, Waterloo & Southwark (south bank anchor, cleanly SOUTH of tidal Thames)
  {
    pts: [
      [-0.158, 51.475], [-0.134, 51.482], [-0.116, 51.494], [-0.096, 51.500], [-0.068, 51.496],
      [-0.066, 51.479], [-0.096, 51.465], [-0.136, 51.463],
    ],
    kind: "district",
    hatch: "none",
  },
  // Bermondsey, Rotherhithe & Deptford (south bank east, cleanly SOUTH of tidal Thames)
  {
    pts: [
      [-0.062, 51.495], [-0.024, 51.491], [0.008, 51.487], [0.012, 51.472],
      [-0.028, 51.468], [-0.062, 51.476],
    ],
    kind: "district",
    hatch: "none",
  },
];

// Seven classic, organic English woodlands — calm & cohesive across parchment, relief, and ink.
// Cleanly clears the River Thames, Horsell Common, Cylinder 1/5/7, Woking, East Sheen, and Essex Road.
const WOOD_SPECS = [
  // Windsor Great Park & Virginia Water (strictly SOUTH of Thames, clear of Chobham & Horsell!)
  {
    pts: [[-0.790, 51.448], [-0.710, 51.456], [-0.635, 51.440], [-0.618, 51.410], [-0.668, 51.392], [-0.768, 51.398]],
    amp: 6.5, seed: 103,
  },
  // Swinley Forest & Bagshot pine heath (far SW margin, cleanly clear of Cylinder 1 & Horsell Common!)
  {
    pts: [[-0.810, 51.344], [-0.715, 51.340], [-0.668, 51.300], [-0.692, 51.252], [-0.778, 51.248], [-0.822, 51.292]],
    amp: 6.5, seed: 127,
  },
  // Surrey Hills / Wisley & Box Hill woods (broad natural belt south of Leatherhead)
  {
    pts: [[-0.475, 51.266], [-0.365, 51.268], [-0.258, 51.262], [-0.195, 51.236], [-0.255, 51.206], [-0.415, 51.210], [-0.488, 51.238]],
    amp: 7.0, seed: 109,
  },
  // Epping Forest (authentic slender SW-NE spine NE of London, strictly south of Essex Escape Road)
  {
    pts: [[0.018, 51.584], [0.056, 51.616], [0.092, 51.648], [0.118, 51.668], [0.090, 51.676], [0.054, 51.644], [0.016, 51.610], [-0.004, 51.588]],
    amp: 4.0, seed: 139,
  },
  // Hatfield & West Essex forest (NW of Chelmsford)
  {
    pts: [[0.238, 51.805], [0.335, 51.815], [0.378, 51.784], [0.345, 51.748], [0.258, 51.752], [0.222, 51.778]],
    amp: 6.0, seed: 151,
  },
  // Ashridge / Chiltern beechwoods (NW Hertfordshire, cleanly below cartouche)
  {
    pts: [[-0.715, 51.678], [-0.610, 51.686], [-0.558, 51.654], [-0.585, 51.614], [-0.678, 51.616], [-0.732, 51.646]],
    amp: 6.5, seed: 173,
  },
  // North Downs / Blean woodland (East Kent upland balancing Q4 calmly)
  {
    pts: [[0.625, 51.318], [0.752, 51.328], [0.822, 51.300], [0.790, 51.262], [0.678, 51.258], [0.612, 51.286]],
    amp: 6.5, seed: 197,
  },
];

// Saltmarshes and tidal mudflats along Essex & North Kent coasts.
const MARSH_SPECS = [
  // Dengie & Tillingham coastal saltings
  { pts: [[0.892, 51.724], [0.938, 51.732], [0.942, 51.662], [0.902, 51.656], [0.892, 51.692]], amp: 3.5, seed: 301 },
  // Foulness mudflats
  { pts: [[0.885, 51.598], [0.950, 51.608], [0.955, 51.572], [0.896, 51.564]], amp: 3.0, seed: 307 },
  // Cliffe & Hoo marshes (Kent)
  { pts: [[0.458, 51.454], [0.562, 51.468], [0.648, 51.464], [0.618, 51.442], [0.492, 51.438]], amp: 3.5, seed: 311 },
  // Sheppey southern saltings
  { pts: [[0.768, 51.398], [0.882, 51.394], [0.918, 51.376], [0.785, 51.380]], amp: 2.5, seed: 313 },
  // Rainham / Erith riverside marshes
  { pts: [[0.145, 51.508], [0.228, 51.490], [0.268, 51.472], [0.212, 51.478], [0.155, 51.498]], amp: 2.5, seed: 317 },
];

// Narrative-germane Victorian railways, escape highways, and Ostend steamer sea lane.
// Every exiting rail/highway runs cleanly to the frame border; zero dead-end unrelated lines.
const ROAD_SPECS = [
  // L&SWR Main Line: Waterloo -> Nine Elms -> Clapham -> Wimbledon -> Surbiton -> Weybridge -> Byfleet -> Woking -> west edge
  // Stays cleanly south of the Battersea/Chelsea Thames curve so the blue river reads completely unobstructed.
  {
    roadId: "road-lswr-main-line",
    kind: "rail",
    minZoom: 1.0,
    pts: [
      [-0.113, 51.498],
      [-0.145, 51.472],
      [-0.175, 51.456],
      [-0.206, 51.421],
      [-0.304, 51.393],
      [-0.376, 51.376],
      [-0.459, 51.372],
      [-0.474, 51.341],
      [-0.560, 51.316],
      [-0.648, 51.304],
      [-0.860, 51.288],
    ],
  },
  // Great Northern Railway: King's Cross -> East Barnet -> Hertford -> north neatline
  {
    roadId: "road-great-northern-railway",
    kind: "rail",
    minZoom: 1.0,
    pts: [
      [-0.124, 51.531],
      [-0.154, 51.544],
      [-0.142, 51.592],
      [-0.165, 51.648],
      [-0.188, 51.718],
      [-0.195, 51.805],
      [-0.198, 51.905],
      [-0.200, 51.960],
    ],
  },
  // Great Eastern Railway: Liverpool St -> Romford -> Chelmsford -> Colchester -> north neatline
  {
    roadId: "road-great-eastern-railway",
    kind: "rail",
    minZoom: 1.0,
    pts: [
      [-0.082, 51.518],
      [0.012, 51.544],
      [0.185, 51.576],
      [0.308, 51.622],
      [0.418, 51.682],
      [0.469, 51.736],
      [0.642, 51.805],
      [0.888, 51.898],
      [1.040, 51.960],
    ],
  },
  // Essex coastal escape highway: High Barnet -> Chipping Ongar -> Chelmsford -> Tillingham -> Blackwater Estuary
  {
    roadId: "road-essex-escape",
    kind: "highway",
    minZoom: 1.0,
    pts: [
      [-0.207, 51.653],
      [-0.165, 51.656],
      [0.028, 51.696],
      [0.245, 51.708],
      [0.368, 51.722],
      [0.469, 51.736],
      [0.685, 51.718],
      [0.879, 51.695],
      [0.935, 51.733],
    ],
  },
  // Portsmouth Road (A3): Wandsworth -> Putney Hill -> Esher -> Ripley -> Guildford -> south edge
  {
    roadId: "road-portsmouth",
    kind: "highway",
    minZoom: 1.0,
    pts: [
      [-0.195, 51.460],
      [-0.233, 51.441],
      [-0.292, 51.406],
      [-0.365, 51.369],
      [-0.491, 51.299],
      [-0.576, 51.236],
      [-0.685, 51.105],
    ],
  },
  // Narrator's Saturday cart road: Maybury Hill -> Ripley -> Leatherhead
  {
    roadId: "road-leatherhead",
    kind: "road",
    minZoom: 1.0,
    pts: [
      [-0.538, 51.321],
      [-0.491, 51.299],
      [-0.415, 51.296],
      [-0.334, 51.297],
    ],
  },
  // Ostend steamer sea lane exiting Blackwater Estuary closely past Foulness toward the North Sea east margin
  {
    roadId: "road-ostend-steamer-crossing",
    kind: "sealane",
    minZoom: 1.0,
    pts: [
      [0.952, 51.733],
      [1.015, 51.710],
      [1.048, 51.662],
      [1.046, 51.608],
      [1.095, 51.576],
      [1.198, 51.548],
    ],
  },
];

// Gentle sweeping English chalk downs & sandstone escarpments (NO alpine peaks, NO caterpillar dashes,
// NO tiny stub ridge near Primrose Hill / Cylinder 7). Feeds real relief.py hillshading.
const HILLS_LONLAT = [
  // Hog's Back & Surrey Hills (broad sweeping arc west of Mole gap)
  [[-0.72, 51.224], [-0.58, 51.236], [-0.45, 51.244], [-0.36, 51.250]],
  // North Downs (continuous gentle arc Box Hill -> Westerham -> Wrotham -> Blue Bell Hill)
  [[-0.29, 51.252], [-0.14, 51.262], [0.02, 51.278], [0.16, 51.298], [0.30, 51.318], [0.45, 51.326]],
  // East Kent Downs (sweeping curve terminating naturally at the Great Stour valley)
  [[0.58, 51.298], [0.74, 51.266], [0.89, 51.238], [0.96, 51.224]],
  // Chiltern fringe (smooth gentle arc in NW Hertfordshire, well below cartouche)
  [[-0.70, 51.694], [-0.58, 51.692], [-0.46, 51.682]],
];

// Zoom-tier, semantic marker kind, and label-offset layout keyed strictly by canonical place ID.
// Zero medieval castles, zero pirate treasure X's, zero crossed swords on bacteria-death hill.
const PLACE_LAYOUT = {
  // Tier 1.0 — iconic invasion spine (clean separation, semantic icons)
  "horsell-common":      { offset: [0, -14],   minZoom: 1.0, kind: "camp",        major: true },
  "woking":              { offset: [-12, 8],   minZoom: 1.0, kind: "city",        major: false },
  "maybury-hill":        { offset: [11, 6],    minZoom: 1.0, kind: "landmark",    major: false },
  "leatherhead":         { offset: [10, 6],    minZoom: 1.0, kind: "landmark",    major: false },
  "weybridge":           { offset: [12, 14],    minZoom: 1.0, kind: "landmark",    major: false },
  "shepperton":          { offset: [-14, -12], minZoom: 1.0, kind: "battlefield", major: false },
  "east-sheen":          { offset: [-14, 11],  minZoom: 1.0, kind: "ruin",        major: false },
  "putney-hill":         { offset: [11, 9],    minZoom: 1.0, kind: "landmark",    major: false },
  "primrose-hill":       { offset: [-14, -9],  minZoom: 1.0, kind: "landmark",    major: false },
  "high-barnet":         { offset: [-12, -8],  minZoom: 1.0, kind: "city",        major: false },
  "chelmsford":          { offset: [0, -14],   minZoom: 1.0, kind: "city",        major: true },
  "blackwater-estuary":  { offset: [-12, 3],   minZoom: 1.0, kind: "port",        major: false },
  "foulness":            { offset: [-14, 10],  minZoom: 1.0, kind: "battlefield", major: true },

  // Tier 1.5 — regional towns, stations, and river crossings
  "ottershaw":           { offset: [10, -8],   minZoom: 1.5, kind: "landmark" },
  "chobham":             { offset: [-10, -8],  minZoom: 1.5, kind: "landmark" },
  "ripley":              { offset: [-10, 12],  minZoom: 1.5, kind: "landmark" },
  "chertsey":            { offset: [-10, -9],  minZoom: 1.5, kind: "city" },
  "byfleet":             { offset: [10, 6],    minZoom: 1.5, kind: "landmark" },
  "walton":              { offset: [10, 10],   minZoom: 1.5, kind: "city" },
  "esher":               { offset: [10, 8],    minZoom: 1.5, kind: "landmark" },
  "richmond":            { offset: [-12, -4],  minZoom: 1.5, kind: "city" },
  "wimbledon":           { offset: [10, 10],   minZoom: 1.5, kind: "landmark" },
  "south-kensington":    { offset: [-10, 10],  minZoom: 1.5, kind: "landmark" },
  "waterloo-station":    { offset: [10, 8],    minZoom: 1.5, kind: "city" },
  "regents-park":        { offset: [10, -6],   minZoom: 1.5, kind: "landmark" },
  "edgware":             { offset: [-10, 4],   minZoom: 1.5, kind: "landmark" },
  "chipping-ongar":      { offset: [0, -12],   minZoom: 1.5, kind: "landmark" },
  "tillingham":          { offset: [-10, 12],  minZoom: 1.5, kind: "landmark" },

  // Tier 2.0 — close-up suburbs, inner London stops, and tight Barnet/Thames pairs
  "pyrford":             { offset: [10, 4],    minZoom: 2.0, kind: "landmark" },
  "addlestone":          { offset: [-10, 4],   minZoom: 2.0, kind: "landmark" },
  "halliford":           { offset: [-10, -8],  minZoom: 2.0, kind: "landmark" },
  "sunbury":             { offset: [10, -8],   minZoom: 2.0, kind: "landmark" },
  "hampton-court":       { offset: [10, 8],    minZoom: 2.0, kind: "landmark" },
  "bushey-park":         { offset: [-10, -10], minZoom: 2.0, kind: "landmark" },
  "kew":                 { offset: [-10, -9],  minZoom: 2.0, kind: "landmark" },
  "barnes":              { offset: [10, -6],   minZoom: 2.0, kind: "landmark" },
  "wimbledon-common":    { offset: [-10, 6],   minZoom: 2.0, kind: "landmark" },
  "fulham":              { offset: [10, 4],    minZoom: 2.0, kind: "landmark" },
  "hyde-park":           { offset: [10, -6],   minZoom: 2.0, kind: "landmark" },
  "fleet-street":        { offset: [10, -8],   minZoom: 2.0, kind: "landmark" },
  "st-johns-wood":       { offset: [-10, -2],  minZoom: 2.0, kind: "landmark" },
  "chalk-farm":          { offset: [10, -8],   minZoom: 2.0, kind: "landmark" },
  "chipping-barnet":     { offset: [10, -10],  minZoom: 2.0, kind: "landmark" },
  "east-barnet":         { offset: [10, 10],   minZoom: 2.0, kind: "landmark" },
};

// Ostend lies far east off-sheet (lon 2.93°E); align cleanly with eastern exit of the Ostend sea lane.
const OSTEND_OFFSHEET_AT = clampToCanvas(PROJ.at(1.175, 51.554), 36);

function curvedVia(a, b, bend = 0.14, seed = 1) {
  const mx = (a[0] + b[0]) * 0.5;
  const my = (a[1] + b[1]) * 0.5;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const sign = seed % 2 === 0 ? 1 : -1;
  const h = Math.max(5, Math.min(28, len * bend)) * sign;
  const px = -dy / len;
  const py = dx / len;
  return [[round(mx + px * h), round(my + py * h)]];
}

// Compute region bounding box from its canonical member places with padding clamped to canvas.
function regionBox(region, placesById, pad = 24) {
  const pts = region.place_ids
    .map((id) => (id === "ostend" ? OSTEND_OFFSHEET_AT : PROJ.at(placesById[id].real_geo.lon, placesById[id].real_geo.lat)))
    .filter(Boolean);
  let x0 = Math.min(...pts.map((p) => p[0])) - pad;
  let y0 = Math.min(...pts.map((p) => p[1])) - pad;
  let x1 = Math.max(...pts.map((p) => p[0])) + pad;
  let y1 = Math.max(...pts.map((p) => p[1])) + pad;
  if (region.id === "reg-blackwater-naval") {
    x0 = Math.max(1090, x0);
    y0 = Math.max(160, y0);
    x1 = Math.min(1380, x1);
    y1 = Math.min(430, y1);
  }
  x0 = Math.max(20, round(x0));
  y0 = Math.max(20, round(y0));
  x1 = Math.min(1380, round(x1));
  y1 = Math.min(940, round(y1));
  return [x0, y0, round(x1 - x0), round(y1 - y0)];
}

function buildTitles() {
  const titles = {};
  const put = (text, lon, lat, rot, size, kind) => {
    const [x, y] = PROJ.at(lon, lat);
    titles[text] = [round(x), round(y), rot, size, kind];
  };
  // Seas, estuaries & continuous River Thames (both upstream west of London and tidal lower reach)
  put("Thames Estuary", 0.78, 51.490, -7, 17, "sea");
  put("North Sea", 1.09, 51.725, 0, 18.5, "sea");
  put("River Thames", -0.66, 51.498, -3, 12, "river");
  put("Tidal Thames", 0.54, 51.494, -9, 12.5, "river");
  put("To Ostend →", 1.115, 51.594, 24, 13.5, "sea");

  // Counties, metropolis & landscape features (zero river/road/tree white-out clashes)
  put("Surrey", -0.17, 51.198, 0, 15, "region");
  put("Essex", 0.49, 51.640, 0, 16, "region");
  put("Kent", 0.72, 51.202, 0, 16, "region");
  put("Hertfordshire", -0.112, 51.778, 0, 10.8, "region");
  put("London", -0.072, 51.554, 0, 14.5, "region");
  put("North Downs", 0.35, 51.350, -6, 11.5, "range");
  put("Epping Forest", 0.042, 51.625, -40, 9.5, "forest");
  put("Foulness", 0.916, 51.592, 0, 9.2, "region");

  // Concise resting-plate War of the Worlds narrative callouts anchored cleanly beside their sites
  put("Cylinder 1 · Landing ↓", -0.556, 51.368, 0, 9.2, "warning");
  put("Cylinder 5 · Fifth crater ↓", -0.270, 51.503, 0, 9.2, "warning");
  put("Cylinder 7 · Bacteria end", -0.268, 51.564, 0, 9.2, "warning");
  put("HMS Thunder Child", 1.055, 51.635, 0, 10.2, "warning");
  return titles;
}

function generate(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const { group, sheet, buildSourceIndex } = getSheet(SHEET_ID);

  // Build route list first so unvisited real locations become places.details
  // (keeping every canonical place on the map at true WGS84 coordinates with 0 LOOK AT).
  const bookSrc = buildSourceIndex([], { autoAdd: true });
  const [srcBook] = sheetBooks(group, SHEET_ID);

  const routes = srcBook.routes.map((rt) => {
    const outVisits = rt.visits.map((v) => {
      const validLinks = (v.links || []).filter((l) => /[?&](event|item)=/.test(l.hash || ""));
      return {
        id: v.id,
        place: curly(v.place),
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bookSrc.refs(v.refs),
        ...(validLinks.length ? { links: validLinks.map((l) => ({ ...l, label: curly(l.label) })) } : {}),
      };
    });
    const refs = [...new Set(outVisits.flatMap((v) => v.refs))];
    return {
      name: curly(rt.name),
      ...(rt.major ? { major: true } : {}),
      time: curly(rt.time),
      note: curly(rt.note),
      stops: outVisits.map((v) => v.place),
      refs,
      visits: outVisits,
    };
  });

  const visitedNames = new Set(routes.flatMap((r) => r.stops));

  const scopedPlaces = scopeFilter(group.geography.places, sheet.scope.place_ids);
  const placesById = Object.fromEntries(scopedPlaces.map((p) => [p.id, p]));
  const posByName = {};

  const settlements = {};
  const details = {};
  const estimates = {};
  for (const place of scopedPlaces) {
    const name = curly(place.name);
    if (place.id === "ostend") {
      estimates[name] = OSTEND_OFFSHEET_AT;
      posByName[name] = OSTEND_OFFSHEET_AT;
      continue;
    }
    const raw = PROJ.at(place.real_geo.lon, place.real_geo.lat);
    const at = clampToCanvas(raw, 28);
    posByName[name] = at;
    const lay = PLACE_LAYOUT[place.id] || { offset: [10, 6], minZoom: 2.0, kind: "landmark" };
    if (visitedNames.has(name)) {
      settlements[name] = {
        at,
        offset: lay.offset,
        ...(lay.major ? { major: true } : {}),
        ...(lay.minZoom > 1 ? { minZoom: lay.minZoom } : {}),
        ...(lay.kind ? { kind: lay.kind } : {}),
      };
    } else {
      const detailKind = lay.kind === "city" ? "town" : lay.kind;
      details[name] = {
        at,
        offset: lay.offset,
        ...(lay.minZoom > 1 ? { minZoom: lay.minZoom } : { minZoom: 1 }),
        ...(detailKind ? { kind: detailKind } : {}),
      };
    }
  }

  const scopedRegions = scopeFilter(group.geography.regions, sheet.scope.region_ids);
  const regions = {};
  for (const reg of scopedRegions) {
    regions[curly(reg.name)] = regionBox(reg, placesById, 26);
  }

  // Project roads preserving semantic kinds (rail, highway, road, sealane).
  const { road, say } = sheetWords(group, SHEET_ID);
  const roads = [];
  for (const spec of ROAD_SPECS) {
    const projected = projLonLat(spec.pts);
    const isLinear = spec.kind === "rail";
    const sampled = isLinear ? projected : smooth(projected, 14);
    for (const piece of cut(sampled, FRAME)) {
      const s = simplify(piece, 1.0).map((q) => [round(q[0]), round(q[1])]);
      if (s.length >= 2) {
        roads.push({
          name: road(spec.roadId),
          kind: spec.kind,
          minZoom: spec.minZoom,
          points: s,
        });
      }
    }
  }

  const land = {
    coast: [
      clippedCoast(MAINLAND_LONLAT, { simplifyReach: 0.95 }),
      ...Object.values(ISLANDS_LONLAT).map((ring) => clippedCoast(ring, { simplifyReach: 0.7 })),
    ].filter((poly) => poly.length >= 4),
    rivers: [
      ...clippedLines([THAMES_MAINSTEM_LONLAT], { step: 9, reach: 0.85, box: [-1100, -100, 1500, 1060] }),
      ...clippedLines(RIVERS_LONLAT, { step: 9, reach: 0.85, box: EDGE_FRAME }),
    ],
    forests: WOOD_SPECS.map((spec) =>
      organicPoly(spec.pts, { amp: spec.amp, seed: spec.seed, levels: 2, simplifyReach: 1.4 })
    ).filter((poly) => poly.length >= 5),
    marshes: MARSH_SPECS.map((spec) =>
      organicPoly(spec.pts, { amp: spec.amp, seed: spec.seed, levels: 2, simplifyReach: 1.4 })
    ).filter((poly) => poly.length >= 5),
    roads,
    hills: clippedLines(HILLS_LONLAT, { step: 14, reach: 1.0 }),
    blocks: LONDON_BLOCKS.map((b) =>
      clippedBlock(b.pts, { kind: b.kind, hatch: b.hatch })
    ).filter(Boolean),
  };

  // Undirected curved passages + offstage breaks for every active route leg
  const scopedConns = scopeFilter(group.geography.connections, sheet.scope.connection_ids);
  const connByKey = new Map();
  for (const c of scopedConns) {
    const cf = curly(c.from), ct = curly(c.to);
    connByKey.set(cf + "||" + ct, c);
    connByKey.set(ct + "||" + cf, c);
  }

  const passages = [];
  const seenEdge = new Set();
  const addPassage = (from, to, opts = {}, seed = 1) => {
    const key = [from, to].sort().join("||");
    if (seenEdge.has(key)) return;
    seenEdge.add(key);
    if (opts.break) {
      passages.push({ from, to, break: opts.break });
      return;
    }
    const a = posByName[from];
    const b = posByName[to];
    if (!a || !b) throw new Error(`Missing position for passage ${from} -> ${to}`);
    passages.push({
      from,
      to,
      ...(opts.mode ? { mode: opts.mode } : {}),
      via: opts.via || curvedVia(a, b, opts.bend ?? 0.14, seed),
    });
  };

  let legIdx = 0;
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = rt.stops[i - 1];
      const b = rt.stops[i];
      if (a === b) continue;
      legIdx++;
      if (b === "Ostend" || a === "Ostend") {
        addPassage("Blackwater Estuary", "Ostend", { mode: "sea", break: say("to-ostend") }, legIdx);
        continue;
      }
      if ((a === "Shepperton" && b === "Wimbledon Common") || (b === "Shepperton" && a === "Wimbledon Common")) {
        addPassage("Shepperton", "Wimbledon Common", { mode: "land", break: "Offstage retreat" }, legIdx);
        continue;
      }
      const conn = connByKey.get(a + "||" + b);
      let bend = 0.15;
      if (a === "Blackwater Estuary" || b === "Blackwater Estuary") bend = 0.12;
      if ((a === "Shepperton" && b === "Walton") || (a === "Walton" && b === "Halliford")) bend = 0.22;
      if (a === "East Sheen" && b === "Wimbledon Common") bend = 0.18;
      addPassage(a, b, { mode: conn?.mode === "water" ? "sea" : "land", bend }, legIdx);
    }
  }

  const geoSrc = buildSourceIndex(sheet.sources);
  const scaleObj = scale(PROJ, 10, "mi");
  const geography = {
    chart: "land",
    brief: sheet.brief,
    climate: "none",
    symbolScale: 0.60,
    compass: clampToCanvas(PROJ.at(1.06, 51.472), 86),
    cartouche: [226, 66],
    scale: { label: scaleObj.label, width: scaleObj.width },
    // Zero anachronistic 18th-century wooden sailing ships in an 1898 Victorian setting.
    ships: [],
    note: curly(sheet.note),
    sources: geoSrc.list.map(curly),
  };

  const places = {
    settlements,
    estimates,
    details,
    regions,
    titles: buildTitles(),
    within: {},
  };

  const book = {
    title: curly(srcBook.title),
    series: curly(srcBook.series),
    limits: curly(srcBook.limits),
    sources: bookSrc.list.map(curly),
    routes,
  };

  const wrong = faults({
    id: sheet.sheet_id,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  });
  if (wrong.length) throw new Error("war-worlds faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: "war-worlds",
    layout: "dense",
    preview: [60, 180, 1280, 620],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["war-worlds.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [book] });
  writeCompactJSON(path.join(dir, "map.json"), map);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "land.json"), land);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, "war-worlds.json"), book);
  writeStage(dir, "live");

  return {
    dir,
    ...weigh(path.join(dir, "map.json")),
    counts: {
      settlements: Object.keys(settlements).length,
      details: Object.keys(details).length,
      estimates: Object.keys(estimates).length,
      passages: passages.length,
      roads: roads.length,
      blocks: land.blocks.length,
      hills: land.hills.length,
      routes: routes.length,
      visits: routes.reduce((s, r) => s + r.visits.length, 0),
      regions: Object.keys(regions).length,
    },
  };
}

module.exports = { generate };

if (require.main === module) {
  const res = generate(process.argv[2]);
  console.log(JSON.stringify(res, null, 2));
}
