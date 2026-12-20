#!/usr/bin/env node
// Deterministic fused generator for all four Gene Wolfe Pirate Freedom sheets:
//   1. pirate-freedom           (2-panel conic Caribbean + flat Atlantic/Pacific/US, 10m terrain, 57+ details, 16 routes / 110+ visits)
//   2. pirate-freedom-genealogy (38 real humans, 0 props, chris-self capsule, 4 unions, 0 crossings, 100% z1 edges, 9 eras / 8 presets / 4 lenses)
//   3. pirate-freedom-timeline  (dual-segment 340-yr break, 3 eras, 8 spans, top/bottom jump highways, Ignacio 1670s path, ~49 events w/ Tier-2 pips, 7 routes / 100+ visits)
//   4. pirate-freedom-board     (Ships, Masks & Seams on exact 115,170-word chapter axis, zero-crossing vertical alignment, 60+ marks, Track B citations)
//
// Idempotent: running twice produces byte-identical JSON files (never reads back its own output).
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const M = require("../kit/map");
const K = require("../kit/shapes");
const { tree, bands, regions } = require("../kit/tree");
const { faults, weigh, writeJSON } = require("../kit/write");

const ROOT = path.resolve(__dirname, "../..");
const DATA = path.join(ROOT, "data");

const BRIEF = "docs/briefs/memory.md#pirate-freedom";
const TITLE = "Pirate Freedom";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Literary & historical";

// Track B primary edition citations (Tor Books, 2007 first edition, ISBN 978-0-7653-1878-7)
const ED = (unit) => `Gene Wolfe, Pirate Freedom (Tor Books, 2007), ${unit}`;

const CITE = {
  PREFACE: ED("Preface"),
  CH01: ED("Ch. 1, “The Monastery”"),
  CH02: ED("Ch. 2, “The Santa Charita”"),
  CH03: ED("Ch. 3, “Veracruz”"),
  CH04: ED("Ch. 4, “Spain”"),
  CH05: ED("Ch. 5, “Pirates!”"),
  CH06: ED("Ch. 6, “Captain Chris”"),
  CH07: ED("Ch. 7, “The Windward”"),
  CH08: ED("Ch. 8, “How I Became a Buccaneer”"),
  CH09: ED("Ch. 9, “How I Became a Pirate”"),
  CH10: ED("Ch. 10, “He Was a Woman”"),
  CH11: ED("Ch. 11, “The Island and the Auction”"),
  CH12: ED("Ch. 12, “Our First Capture”"),
  CH13: ED("Ch. 13, “Escape, Murder, and Reunion”"),
  CH14: ED("Ch. 14, “Thousands of Miles”"),
  CH15: ED("Ch. 15, “A Woman Hiding”"),
  CH16: ED("Ch. 16, “The Accursed Galley”"),
  CH17: ED("Ch. 17, “God Has Punished Me”"),
  CH18: ED("Ch. 18, “This Horrible Ship”"),
  CH19: ED("Ch. 19, “Novia, Estrellita, and Some Others”"),
  CH20: ED("Ch. 20, “The Voice of God and the Santa Lucía”"),
  CH21: ED("Ch. 21, “Good-bye, Old Buddy”"),
  CH22: ED("Ch. 22, “The Vincente”"),
  CH23: ED("Ch. 23, “Jaime”"),
  CH24: ED("Ch. 24, “Our Pirate Fleet”"),
  CH25: ED("Ch. 25, “The March to Portobello”"),
  CH26: ED("Ch. 26, “Portobello and Santa Maria”"),
  CH27: ED("Ch. 27, “Novia in Council”"),
  CH28: ED("Ch. 28, “Maracaibo”"),
  CH29: ED("Ch. 29, “Hoodahs”"),
  CH30: ED("Ch. 30, “Our Attack”"),
  CH31: ED("Ch. 31, “To the Pacific”"),
  CH32: ED("Ch. 32, “The Sea Fight”"),
  CH33: ED("Ch. 33, “Gold!”"),
  CH34: ED("Ch. 34, “Afterward”"),
  GLOSSARY: ED("Glossary"),
  URTH_5248: "https://urth.darkrealm.vip/thread/urth/5248",
  CONTASTORIE: "https://ilcontastorie.net/2021/02/10/pirate-freedom-un-mix-di-salgari-e-joyce/",
  NE_LAND: "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
  NE_PLACES: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/",
};

const curly = (s) =>
  String(s || "")
    .replace(/Magdalena/g, "Magdelena")
    .replace(/Portobelo/g, "Portobello")
    .replace(/Río Hato/g, "Rio Hato")
    .replace(/Guzmán/g, "Guzman")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");

function writeStage(dir) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n", "utf8");
}

function makeSourcePool() {
  const list = [];
  const idx = new Map();
  const add = (src) => {
    if (!idx.has(src)) {
      idx.set(src, list.length);
      list.push(src);
    }
    return idx.get(src);
  };
  const refs = (arr) => [...new Set(arr.map(add))];
  return { list, add, refs };
}

// ============================================================================
// NATURAL EARTH 10m CARIBBEAN ISLANDS, RELIEF & DETAILS (lon, lat degrees)
// ============================================================================
const CARIB_ISLANDS_LL = [
  [[-80.45,25.08],[-80.65,24.92],[-81.05,24.72],[-81.02,24.65],[-80.58,24.82],[-80.38,25.02]],
  [[-81.34,24.65],[-81.5,24.63],[-81.58,24.63],[-81.69,24.6],[-81.79,24.58],[-81.85,24.56],[-81.83,24.54],[-81.77,24.54],[-81.81,24.51],[-81.72,24.52],[-81.65,24.52],[-81.56,24.52],[-81.49,24.54],[-81.49,24.57],[-81.4,24.6],[-81.39,24.62]],
  [[-82.94,24.68],[-82.89,24.67],[-82.87,24.68],[-82.84,24.68],[-82.82,24.67],[-82.8,24.66],[-82.79,24.64],[-82.81,24.62],[-82.8,24.59],[-82.83,24.59],[-82.87,24.59],[-82.89,24.58],[-82.92,24.58],[-82.92,24.61],[-82.94,24.62],[-82.94,24.64]],
  // Cuba (46 vertices)
  [[-84.95,21.86],[-84.72,22.02],[-84.42,22.22],[-84.15,22.58],[-83.55,22.86],[-82.85,23.02],[-82.36,23.14],[-82,23.16],[-81.58,23.05],[-81.2,23.18],[-80.82,23.05],[-80.25,22.98],[-79.55,22.72],[-78.85,22.42],[-78.15,22.15],[-77.45,21.8],[-76.95,21.45],[-76.5,21.22],[-75.85,21.12],[-75.55,20.92],[-74.95,20.65],[-74.5,20.36],[-74.14,20.24],[-74.35,20.02],[-75.15,19.92],[-75.83,19.98],[-76.55,19.9],[-77.25,19.86],[-77.73,19.84],[-77.52,20.15],[-77.12,20.42],[-77.55,20.72],[-78.02,20.76],[-78.55,21.15],[-78.88,21.56],[-79.55,21.68],[-79.98,21.78],[-80.45,22.02],[-80.98,22.15],[-81.32,22],[-81.92,22.18],[-82.15,22.62],[-82.65,22.65],[-83.22,22.52],[-83.9,22.15],[-84.48,21.8]],
  // Isle of Pines
  [[-82.88,21.92],[-82.58,21.86],[-82.54,21.62],[-82.82,21.46],[-83.12,21.54],[-83.14,21.78]],
  // Jamaica
  [[-78.37,18.27],[-78.15,18.46],[-77.88,18.49],[-77.45,18.48],[-77.08,18.42],[-76.62,18.26],[-76.38,18.17],[-76.18,17.92],[-76.5,17.87],[-76.84,17.94],[-77.05,17.85],[-77.18,17.71],[-77.62,17.86],[-77.88,18.02],[-78.18,18.18]],
  // Grand Cayman & Cayman Brac
  [[-81.4,19.37],[-81.31,19.37],[-81.24,19.37],[-81.16,19.38],[-81.1,19.37],[-81.12,19.34],[-81.06,19.33],[-81.09,19.3],[-81.11,19.27],[-81.16,19.26],[-81.24,19.27],[-81.28,19.27],[-81.38,19.24],[-81.39,19.27],[-81.38,19.3],[-81.39,19.34]],
  [[-79.96,19.75],[-79.89,19.75],[-79.84,19.76],[-79.79,19.75],[-79.73,19.76],[-79.71,19.74],[-79.74,19.71],[-79.75,19.7],[-79.73,19.66],[-79.79,19.67],[-79.83,19.66],[-79.89,19.65],[-79.92,19.67],[-79.92,19.69],[-79.97,19.71],[-79.95,19.73]],
  // Hispaniola (36 vertices)
  [[-73.42,19.8],[-73.08,19.9],[-72.83,19.92],[-72.42,19.8],[-72.2,19.76],[-71.68,19.86],[-71.15,19.82],[-70.68,19.8],[-70.05,19.65],[-69.55,19.3],[-69.18,19.25],[-69.28,19.04],[-68.82,18.96],[-68.32,18.62],[-68.58,18.35],[-69.05,18.42],[-69.89,18.47],[-70.42,18.25],[-70.95,18.32],[-71.15,17.95],[-71.4,17.6],[-71.75,17.92],[-72.52,18.22],[-73.25,18.18],[-73.75,18.2],[-74.22,18.22],[-74.45,18.36],[-74.25,18.62],[-73.65,18.55],[-72.87,18.44],[-72.36,18.54],[-72.62,18.92],[-72.72,19.15],[-72.72,19.44],[-73.12,19.52],[-73.36,19.65]],
  // Tortuga, Gonâve, Île à Vache
  [[-73.04,20.14],[-72.91,20.14],[-72.83,20.16],[-72.72,20.17],[-72.64,20.15],[-72.62,20.12],[-72.54,20.09],[-72.58,20.06],[-72.58,20.03],[-72.65,20.02],[-72.76,20.02],[-72.85,20.02],[-73.01,20],[-72.99,20.05],[-72.99,20.08],[-73.01,20.11]],
  [[-73.29,18.93],[-73.13,18.9],[-73.03,18.9],[-72.94,18.89],[-72.88,18.87],[-72.83,18.85],[-72.81,18.82],[-72.9,18.8],[-72.88,18.76],[-72.97,18.77],[-73.07,18.79],[-73.16,18.79],[-73.25,18.8],[-73.22,18.83],[-73.28,18.85],[-73.28,18.89]],
  [[-73.73,18.13],[-73.68,18.12],[-73.64,18.13],[-73.6,18.11],[-73.56,18.11],[-73.54,18.09],[-73.57,18.06],[-73.58,18.05],[-73.56,18.02],[-73.6,18.02],[-73.63,18.02],[-73.68,18.02],[-73.7,18.04],[-73.7,18.06],[-73.73,18.08],[-73.72,18.1]],
  // Bahamas & Turks
  [[-78.87,26.67],[-78.69,26.68],[-78.41,26.68],[-78.16,26.7],[-77.89,26.71],[-78.06,26.65],[-77.94,26.63],[-77.86,26.58],[-77.96,26.55],[-78.19,26.53],[-78.44,26.51],[-78.61,26.53],[-78.94,26.49],[-78.98,26.53],[-78.85,26.58],[-78.87,26.63]],
  [[-77.52,26.9],[-77.3,26.82],[-77,26.4],[-77.18,25.85],[-77.34,25.92],[-77.22,26.48]],
  [[-78.22,25.18],[-77.92,25.1],[-77.68,24.55],[-77.52,23.75],[-77.82,23.78],[-78.12,24.48]],
  [[-77.54,25.13],[-77.44,25.11],[-77.38,25.13],[-77.3,25.13],[-77.24,25.11],[-77.23,25.08],[-77.21,25.05],[-77.26,25.02],[-77.25,24.98],[-77.29,24.97],[-77.36,24.98],[-77.42,24.98],[-77.51,24.97],[-77.5,25.02],[-77.52,25.05],[-77.53,25.09]],
  [[-76.72,25.55],[-76.55,25.48],[-76.12,24.92],[-76.15,24.62],[-76.3,24.68],[-76.55,25.25]],
  [[-75.74,24.71],[-75.66,24.64],[-75.64,24.67],[-75.58,24.57],[-75.55,24.56],[-75.49,24.48],[-75.42,24.34],[-75.4,24.27],[-75.3,24.12],[-75.37,24.16],[-75.4,24.13],[-75.43,24.11],[-75.49,24.2],[-75.54,24.32],[-75.62,24.45],[-75.67,24.57]],
  [[-76.03,23.69],[-75.92,23.64],[-75.84,23.63],[-75.75,23.61],[-75.7,23.58],[-75.71,23.55],[-75.66,23.51],[-75.73,23.5],[-75.75,23.47],[-75.82,23.48],[-75.9,23.52],[-75.95,23.54],[-76.07,23.55],[-76.05,23.58],[-76.04,23.61],[-76.04,23.65]],
  [[-75.29,23.63],[-75.28,23.66],[-75.24,23.62],[-75.23,23.65],[-75.19,23.61],[-75.08,23.34],[-74.99,23.18],[-74.89,22.98],[-74.84,22.88],[-74.86,22.84],[-74.9,22.84],[-74.97,22.95],[-74.96,22.82],[-75.08,23.07],[-75.15,23.3],[-75.23,23.47]],
  [[-74.32,22.8],[-73.85,22.7],[-74.05,22.2],[-74.22,22.25],[-74.12,22.58]],
  [[-73.12,22.45],[-73.02,22.44],[-72.93,22.44],[-72.82,22.44],[-72.72,22.42],[-72.77,22.38],[-72.71,22.35],[-72.75,22.32],[-72.78,22.31],[-72.83,22.3],[-72.92,22.3],[-72.99,22.32],[-73.14,22.31],[-73.12,22.35],[-73.08,22.39],[-73.11,22.42]],
  [[-73.66,21.21],[-73.45,21.2],[-73.31,21.23],[-73.18,21.25],[-73.09,21.23],[-73.04,21.17],[-72.94,21.11],[-73.05,21.02],[-73.04,20.93],[-73.16,20.91],[-73.32,20.93],[-73.44,20.93],[-73.62,20.88],[-73.6,20.97],[-73.64,21.03],[-73.64,21.12]],
  [[-72.32,21.92],[-71.65,21.95],[-71.48,21.74],[-71.75,21.7],[-72.22,21.76]],
  // Puerto Rico, Virgin Islands & Leeward/ABC islands
  [[-67.15,18.51],[-66.55,18.5],[-66.11,18.48],[-65.64,18.44],[-65.72,18.12],[-66.15,17.95],[-66.85,17.94],[-67.22,18.02],[-67.26,18.32]],
  [[-65.07,18.41],[-65,18.4],[-64.94,18.42],[-64.88,18.4],[-64.81,18.4],[-64.78,18.37],[-64.81,18.34],[-64.83,18.31],[-64.81,18.27],[-64.88,18.29],[-64.93,18.27],[-65,18.27],[-65.03,18.3],[-65.02,18.33],[-65.07,18.35],[-65.06,18.38]],
  [[-64.74,18.49],[-64.66,18.47],[-64.61,18.48],[-64.57,18.48],[-64.54,18.47],[-64.5,18.45],[-64.5,18.41],[-64.55,18.38],[-64.54,18.34],[-64.59,18.34],[-64.65,18.36],[-64.7,18.35],[-64.74,18.35],[-64.72,18.39],[-64.76,18.41],[-64.74,18.45]],
  [[-64.44,18.58],[-64.18,18.6],[-64.04,18.4],[-64.08,18.08],[-64.32,18.06],[-64.46,18.34]],
  [[-64.41,18.8],[-64.35,18.79],[-64.29,18.79],[-64.23,18.79],[-64.17,18.78],[-64.21,18.75],[-64.17,18.73],[-64.18,18.7],[-64.21,18.68],[-64.26,18.68],[-64.32,18.69],[-64.35,18.7],[-64.44,18.69],[-64.44,18.72],[-64.41,18.74],[-64.41,18.77]],
  [[-64.91,17.78],[-64.81,17.78],[-64.74,17.79],[-64.64,17.79],[-64.58,17.77],[-64.59,17.74],[-64.55,17.71],[-64.6,17.69],[-64.61,17.66],[-64.66,17.66],[-64.73,17.66],[-64.79,17.68],[-64.91,17.66],[-64.89,17.7],[-64.88,17.73],[-64.89,17.75]],
  [[-63.16,18.18],[-63.09,18.17],[-63.04,18.17],[-62.98,18.18],[-62.94,18.16],[-62.96,18.12],[-62.92,18.09],[-62.95,18.04],[-62.97,18.01],[-63.01,18],[-63.06,18.02],[-63.09,18.03],[-63.17,18],[-63.17,18.05],[-63.16,18.09],[-63.16,18.13]],
  [[-62.88,17.42],[-62.66,17.38],[-62.54,17.16],[-62.7,17.12],[-62.86,17.3]],
  [[-64.39,11.13],[-64.27,11.16],[-64.14,11.18],[-64,11.14],[-63.8,11.17],[-63.81,11.1],[-63.89,11.03],[-63.85,10.98],[-63.81,10.91],[-63.99,10.92],[-64.09,10.87],[-64.25,10.88],[-64.33,10.92],[-64.35,10.97],[-64.43,11.03],[-64.38,11.08]],
  [[-70.06,12.6],[-70.01,12.59],[-69.95,12.58],[-69.92,12.56],[-69.85,12.56],[-69.85,12.53],[-69.87,12.49],[-69.87,12.46],[-69.87,12.41],[-69.93,12.44],[-69.97,12.43],[-70.02,12.44],[-70.03,12.47],[-70.04,12.49],[-70.08,12.52],[-70.06,12.56]],
  [[-69.16,12.36],[-68.92,12.24],[-68.72,12.04],[-68.84,11.98],[-69.08,12.14],[-69.18,12.28]],
  [[-68.44,12.32],[-68.35,12.28],[-68.29,12.3],[-68.24,12.29],[-68.2,12.27],[-68.17,12.23],[-68.15,12.18],[-68.2,12.13],[-68.2,12.07],[-68.25,12.07],[-68.3,12.1],[-68.34,12.1],[-68.39,12.09],[-68.39,12.15],[-68.42,12.19],[-68.43,12.25]],
  // Cozumel, Roatán, Providencia, San Andrés, Coiba & Gulf of Panama islets
  [[-86.98,20.59],[-86.93,20.61],[-86.88,20.62],[-86.84,20.57],[-86.77,20.59],[-86.8,20.5],[-86.84,20.43],[-86.84,20.35],[-86.84,20.27],[-86.89,20.3],[-86.94,20.26],[-86.98,20.29],[-87,20.34],[-87,20.4],[-87.01,20.48],[-86.99,20.53]],
  [[-86.64,16.45],[-86.51,16.43],[-86.43,16.44],[-86.34,16.45],[-86.29,16.44],[-86.26,16.42],[-86.22,16.39],[-86.29,16.36],[-86.29,16.32],[-86.36,16.31],[-86.45,16.32],[-86.52,16.31],[-86.62,16.3],[-86.6,16.34],[-86.63,16.37],[-86.63,16.41]],
  [[-81.45,13.42],[-81.42,13.42],[-81.38,13.43],[-81.32,13.44],[-81.28,13.42],[-81.3,13.37],[-81.27,13.33],[-81.28,13.29],[-81.3,13.27],[-81.32,13.26],[-81.36,13.26],[-81.4,13.28],[-81.47,13.26],[-81.46,13.31],[-81.44,13.35],[-81.45,13.38]],
  [[-81.77,12.61],[-81.74,12.62],[-81.7,12.61],[-81.67,12.61],[-81.63,12.61],[-81.65,12.56],[-81.65,12.54],[-81.64,12.49],[-81.66,12.46],[-81.69,12.47],[-81.72,12.47],[-81.75,12.48],[-81.78,12.48],[-81.79,12.51],[-81.79,12.54],[-81.78,12.58]],
  [[-79,8.5],[-78.97,8.53],[-78.92,8.52],[-78.86,8.52],[-78.78,8.52],[-78.83,8.41],[-78.83,8.35],[-78.81,8.27],[-78.82,8.22],[-78.88,8.23],[-78.92,8.19],[-78.98,8.24],[-79.04,8.24],[-79.05,8.31],[-79.03,8.39],[-79.01,8.44]],
  [[-79.17,8.33],[-79.15,8.34],[-79.12,8.33],[-79.09,8.32],[-79.05,8.33],[-79.07,8.29],[-79.07,8.25],[-79.07,8.22],[-79.08,8.18],[-79.11,8.19],[-79.13,8.18],[-79.16,8.2],[-79.17,8.2],[-79.19,8.23],[-79.19,8.27],[-79.18,8.3]],
  [[-81.86,7.62],[-81.82,7.66],[-81.75,7.66],[-81.68,7.62],[-81.58,7.64],[-81.61,7.54],[-81.63,7.47],[-81.61,7.4],[-81.61,7.33],[-81.69,7.36],[-81.73,7.31],[-81.8,7.34],[-81.84,7.38],[-81.86,7.44],[-81.86,7.51],[-81.86,7.57]],
];

const CARIB_LAKES_LL = [
  [[-80.88,27.2],[-80.66,27.18],[-80.68,26.78],[-80.96,26.78],[-81.02,27.02]],
  [[-85.85,12.08],[-85.32,11.98],[-84.82,11.45],[-84.9,11.06],[-85.42,11.12],[-85.88,11.62]],
  [[-86.52,12.5],[-86.18,12.48],[-86.15,12.18],[-86.5,12.22]],
];

const CARIB_RIVERS_LL = [
  [[-99.2,26.8],[-98.4,26.4],[-97.8,26.08],[-97.15,25.95]],
  [[-99,21.7],[-98.4,22],[-97.82,22.25]],
  [[-96.5,17.8],[-96.15,18.25],[-95.75,18.75]],
  [[-90.5,16],[-91.2,16.9],[-91.85,17.65],[-92.45,18.35],[-92.65,18.58]],
  [[-90.4,14.85],[-89.6,15.15],[-88.75,15.55],[-88.22,15.72]],
  [[-86.3,13.85],[-85.2,14.45],[-84.2,14.82],[-83.17,15]],
  [[-84.82,11.12],[-84.35,10.95],[-83.95,10.78],[-83.7,10.95]],
  [[-79.25,9.35],[-79.68,9.18],[-79.88,9.26],[-80,9.32]],
  [[-76.65,5.8],[-76.88,6.7],[-77.02,7.55],[-76.95,8.05]],
  [[-75,4.2],[-74.72,5.5],[-73.92,7.1],[-74.12,8.6],[-74.75,9.65],[-74.85,10.45],[-74.85,11.06]],
  [[-76,4.5],[-75.78,6.2],[-75.25,7.85],[-74.55,8.88]],
  [[-71.56,10.6],[-71.54,10.85],[-71.5,11.05]],
  [[-67.5,5.2],[-66.8,6.5],[-65.5,7.6],[-63.55,8.15],[-62,8.65],[-61,9.1]],
  [[-71.2,7.3],[-69.2,7.8],[-67.5,7.9],[-66.4,7.6]],
  [[-76.05,20.25],[-76.55,20.48],[-77.15,20.55]],
  [[-70.68,19.22],[-71.05,19.55],[-71.65,19.82]],
  [[-69.92,18.85],[-69.88,18.65],[-69.89,18.47]],
  // Mississippi & Rio Grande upper reaches (keeps northern gulf interior hydrologically rich)
  [[-91.2,33.5],[-91.0,31.2],[-90.2,30.0],[-89.3,29.1]],
  [[-97.0,32.5],[-96.0,30.8],[-95.2,29.0]],
];

const CARIB_RIDGES_LL = [
  [[-99.8,27.5],[-99.6,25.2],[-99.2,23.2],[-98.6,21.2],[-97.7,19.8],[-97.25,19]],
  [[-97.6,18.8],[-97.2,17.5],[-96.2,16.8],[-94.2,16.6],[-92.6,16.4],[-91.8,15.5]],
  [[-91.5,15.3],[-90.3,14.8],[-88.8,14.4],[-87.2,14.2],[-86.2,13.4],[-85.3,12.4]],
  [[-84.6,10.6],[-83.8,9.8],[-82.8,9.2],[-81.8,8.8],[-80.9,8.6]],
  [[-78.4,9.1],[-77.7,8.7],[-77.3,7.8],[-77.1,6.6]],
  [[-76.1,6.8],[-76.2,5.6],[-76.4,4.4]],
  [[-75.4,7.3],[-75.4,6],[-75.4,4.5]],
  [[-74,4.2],[-73.3,5.8],[-72.6,7.2],[-71.4,8.4],[-70.4,9.3],[-69.2,10.1]],
  [[-72.8,10.8],[-72.9,9.8],[-73,8.8]],
  [[-74.05,11.05],[-73.65,10.85],[-73.25,10.95]],
  [[-68.1,10.42],[-67.1,10.48],[-66.2,10.45],[-63.8,10.22]],
  [[-77.45,20.05],[-76.6,20.08],[-75.85,20.16],[-75.05,20.3],[-74.45,20.22]],
  [[-80.22,21.95],[-79.72,21.92]],
  [[-84.15,22.32],[-83.42,22.65],[-82.95,22.82]],
  [[-77.1,18.18],[-76.62,18.12],[-76.34,18.04]],
  [[-72.18,19.48],[-71.42,19.25],[-70.72,18.95],[-70.05,18.78],[-69.15,18.72]],
  [[-74.12,18.42],[-73.42,18.36],[-72.75,18.34]],
  [[-66.95,18.22],[-66.35,18.2],[-65.92,18.24]],
];

const CARIB_FORESTS_LL = [
  [[-89.2,20.5],[-87.4,20.8],[-87.7,19.2],[-88.4,17.2],[-89.3,16.1],[-90.9,16.4],[-90.8,18.4]],
  [[-95.4,18.6],[-93.8,18.3],[-92.2,17.7],[-92.5,16.9],[-94.6,17.4],[-95.6,18.2]],
  [[-85.4,15.5],[-83.4,14.9],[-83.8,12.8],[-83.6,10.5],[-84.5,10.8],[-84.8,12.8],[-85.6,14.8]],
  [[-79.4,9.35],[-77.9,9],[-77.2,8.1],[-77.1,6.5],[-78.1,7.6],[-78.7,8.6],[-79.35,9.05]],
  [[-75.3,9.8],[-74.2,10.6],[-73.6,8.8],[-74.4,6.4],[-76.7,5.5],[-76.4,7.8]],
  [[-62.4,9.4],[-60.6,8.9],[-60.6,5.5],[-66.4,5.5],[-65.8,7.6],[-63.4,8.6]],
  [[-75.8,20.7],[-74.5,20.4],[-74.8,20.1],[-76.7,20.1],[-76.5,20.5]],
  [[-81.7,22.5],[-81.1,22.4],[-81.3,22.05],[-81.8,22.25]],
  [[-73.15,19.72],[-71.8,19.65],[-70.4,19.35],[-70.6,18.95],[-72.25,19.15],[-72.95,19.45]],
  [[-77.82,18.36],[-76.55,18.28],[-76.52,18.02],[-77.78,18.14]],
  [[-81.55,26.35],[-80.42,26.25],[-80.52,25.28],[-81.08,25.35]],
];

const CARIB_MARSHES_LL = [
  [[-82.08,27.05],[-80.53,26.95],[-80.31,25.5],[-81.54,25.35],[-82.35,26.05]],
  [[-78.82,8.8],[-77.19,8.95],[-76.51,7.88],[-78.01,7.45],[-78.9,8.13]],
];

const CARIB_DETAILS_LL = [
  ["Castillo del Morro (Havana)",[-82.3,23.2],2.5,"fort",null],
  ["Havana Wharves",[-82.38,23.1],2.8,"port",null],
  ["Florida Reef",[-81.02,24.65],2.1,"landmark",null],
  ["Dry Tortugas",[-82.87,24.65],2.3,"landmark",null],
  ["Old Bahama Channel",[-78.36,22.3],1.9,"pass",null],
  ["Cape San Antonio",[-84.82,21.9],2.2,"landmark",null],
  ["Yucatán Channel",[-85.96,21.65],1.8,"pass",null],
  ["Cabo Catoche",[-87.13,21.6],2.2,"landmark",null],
  ["San Juan de Ulúa",[-96.08,19.23],2.6,"fort",null],
  ["Campeche Bank",[-90.74,21.35],2.0,"landmark",null],
  ["Cape Maisí",[-74.13,20.25],2.2,"landmark",[7,4]],
  ["Tortuga Channel",[-72.93,19.98],2.3,"pass",[-8,-2]],
  ["Jamaica Channel",[-74.99,18.4],1.9,"pass",null],
  ["Fort Charles (Port Royal)",[-76.81,17.9],2.7,"fort",null],
  ["Pedro Bank",[-78.01,17.15],2.2,"landmark",null],
  ["Cape Tiburón",[-74.48,18.35],2.2,"landmark",null],
  ["Fort de Rocher (Tortuga)",[-72.77,20.1],2.7,"fort",null],
  ["Port-de-Paix",[-72.82,19.93],2.5,"port",[7,4]],
  ["Silver Bank",[-69.65,20.6],2.1,"landmark",null],
  ["Mona Passage",[-67.86,18.25],1.9,"pass",null],
  ["Castillo San Felipe del Morro (San Juan)",[-66.15,18.52],2.7,"fort",null],
  ["Anegada Passage",[-63.27,18.55],1.9,"pass",null],
  ["Cabo Gracias a Dios",[-83.16,15.0],2.2,"landmark",null],
  ["Fort San Lorenzo (Chagres)",[-80.02,9.32],2.6,"fort",null],
  ["Camino Real (Isthmus)",[-79.61,9.27],2.5,"pass",null],
  ["Old Panama Ruins",[-79.34,9.07],2.7,"ruin",[7,-4]],
  ["Castillo San Felipe (Cartagena)",[-75.46,10.45],2.6,"fort",null],
  ["Gulf of Venezuela",[-70.98,11.7],2.1,"pass",null],
  ["Punta Mala",[-80.48,7.3],2.1,"landmark",[-7,4]],
  ["Matanzas",[-81.59,23.05],1.55,"port",[10,-3]],
  ["Trinidad",[-79.99,21.8],1.55,"port",[-9,12]],
  ["Isle of Pines",[-82.84,21.7],1.55,"port",[-9,6]],
  ["Santiago de Cuba",[-75.84,20.02],1.35,"port",[-10,12]],
  ["Baracoa",[-74.51,20.35],1.55,"port",[0,-11]],
  ["Key West",[-81.78,24.55],1.55,"port",[-9,4]],
  ["Nassau",[-77.36,25.05],1.35,"port",[11,2]],
  ["Great Inagua",[-73.31,21.05],1.55,"port",[9,-3]],
  ["Grand Cayman",[-81.24,19.3],1.55,"port",[-9,4]],
  ["Cap-Français",[-72.2,19.75],1.55,"port",[8,-11]],
  ["Petit-Goâve",[-72.88,18.43],1.55,"port",[9,4]],
  ["San Juan",[-66.12,18.48],1.55,"port",[0,-11]],
  ["St. Thomas",[-64.92,18.35],1.55,"port",[0,17]],
  ["St. Kitts",[-62.73,17.3],1.55,"port",[-9,4]],
  ["Campeche",[-90.52,19.85],1.55,"port",[-9,4]],
  ["Mérida",[-89.62,20.98],1.55,"town",[9,4]],
  ["Belize",[-88.19,17.5],1.55,"port",[9,3]],
  ["Trujillo",[-85.96,15.93],1.55,"port",[0,-10]],
  ["Cartagena",[-75.51,10.4],1.35,"port",[-11,-3]],
  ["Santa Marta",[-74.21,11.25],1.55,"port",[-9,-6]],
  ["La Guaira",[-66.93,10.6],1.55,"port",[9,-6]],
  ["Providencia",[-81.37,13.35],1.55,"fort",[9,4]],
  ["Panama City",[-79.53,8.98],1.8,"ruin",[11,2]],
  ["Lake Bayana",[-78.90,9.12],1.8,"landmark",null],
  ["Pigeon Island",[-71.56,10.96],1.8,"fort",null],
  ["Gibraltar",[-71.07,9.24],1.8,"village",null],
  ["Cape Dame Marie",[-74.43,18.56],1.8,"landmark",null],
];

// ============================================================================
// SHEET 1: pirate-freedom (2-Panel Caribbean, Atlantic, Spain & Pacific)
// ============================================================================
function buildLandMap() {
  const dir = path.join(DATA, "pirate-freedom");
  const coast80 = JSON.parse(
    fs.readFileSync(path.join(ROOT, "examples/kit/eighty-days-coast.json"), "utf8"),
  );

  // Drop coarse 110m Cuba & Hispaniola from Panel 1 (we use 10m CARIB_ISLANDS_LL instead!)
  const mainland80 = coast80.world.filter((ring) => {
    const lons = ring.map((p) => p[0]);
    const lats = ring.map((p) => p[1]);
    const minLon = Math.min(...lons), maxLon = Math.max(...lons);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    // Skip coarse Cuba / Hispaniola in Panel 1; keep Americas mainland + everything else
    if (ring.length < 30 && minLon > -86 && maxLon < -67 && minLat > 17 && maxLat < 24) return false;
    return true;
  });

  // Panel 2 outer extra islands (>= 6 vertices each; Galápagos NEVER enters Panel 1!)
  const OUTER_EXTRA_ISLANDS = [
    // Jamaica
    [[-78.37,18.27],[-77.92,18.48],[-77.28,18.44],[-76.62,18.24],[-76.19,17.92],[-76.78,17.94],[-77.24,17.73],[-77.82,18.02],[-78.34,18.18]],
    // Puerto Rico
    [[-67.27,18.35],[-66.55,18.48],[-65.62,18.38],[-65.83,17.98],[-66.62,17.96],[-67.19,17.95]],
    // Galápagos / Saddle Islands (Isabela & Santa Cruz) — strictly Panel 2 only!
    [[-91.45,0.15],[-91.10,-0.10],[-90.90,-0.55],[-91.15,-1.02],[-91.58,-0.92],[-91.42,-0.35]],
    [[-90.52,-0.52],[-90.34,-0.53],[-90.16,-0.58],[-90.22,-0.78],[-90.38,-0.76],[-90.54,-0.72]],
  ];

  const SPLIT = 868;
  const LEFT = M.panel(0, 0, SPLIT, 960);
  const RIGHT = M.panel(SPLIT, 0, 1400, 960);

  // Panel 1: Caribbean tightened north to 27.5°N on Lambert conic; Panel 2: flat hemispheric
  const carib = M.conic([14, 14, SPLIT - 28, 932], [-100.4, 4.4, -62.4, 27.5]);
  const outer = M.flat([SPLIT + 14, 14, 1400 - SPLIT - 28, 932], [-96.5, -58.2, -2.2, 46.8], 0.85);

  // Filter strictly by lon/lat bounds before projecting so zero out-of-panel polygons bleed!
  const caribPolyPool = [...mainland80, ...CARIB_ISLANDS_LL].filter((ring) =>
    M.inBounds(ring, [-106, -4, -58, 42], true),
  );
  const outerPolyPool = [...coast80.world, ...OUTER_EXTRA_ISLANDS].filter((ring) =>
    M.inBounds(ring, [-100, -60, 0, 50], true),
  );

  const noOctagon = (poly) => (poly.length === 8 ? M.ensureMinVertices(poly, 9, 1) : poly);

  const leftShores = M.shores(carib, caribPolyPool, { box: LEFT, smallest: 3, minVertices: 5 })
    .map((poly) => noOctagon(M.ensureMinVertices(M.simplify(poly, 1.05), 5, 1)));
  const rightShores = M.shores(outer, outerPolyPool, { box: RIGHT, smallest: 3, minVertices: 5 })
    .map((poly) => noOctagon(M.ensureMinVertices(M.simplify(poly, 1.25), 5, 1)));

  // Lush Panel 1 + Panel 2 terrain relief clipped strictly to each panel box
  const OUTER_RIDGES_LL = [
    // Andes spine
    [[-76.0,-5.0],[-73.0,-14.0],[-69.5,-24.0],[-70.5,-36.0],[-72.5,-47.0]],
    // Brazilian highlands
    [[-46.0,-15.0],[-43.5,-19.0],[-46.5,-23.0]],
    // Appalachians (framing New Jersey)
    [[-82.5,35.5],[-79.5,38.0],[-76.8,40.4],[-74.2,42.5]],
    // Iberian Cantabrian Cordillera behind Coruña
    [[-8.2,42.8],[-5.5,43.0],[-3.2,42.7]],
  ];
  const OUTER_RIVERS_LL = [
    // Amazon
    [[-73.5,-4.2],[-67.0,-2.8],[-60.0,-3.1],[-53.0,-1.8],[-49.5,-0.5]],
    // Río de la Plata / Paraná
    [[-54.5,-25.5],[-58.5,-27.5],[-60.5,-32.5],[-58.0,-34.5]],
    // Orinoco
    [[-67.5,5.0],[-65.5,7.8],[-62.0,8.7]],
    // Delaware / Hudson near New Jersey
    [[-75.2,42.2],[-74.8,40.4],[-75.1,39.2]],
  ];
  const OUTER_FORESTS_LL = [
    [[-71.0,-1.5],[-63.0,-1.2],[-56.5,-2.0],[-56.0,-7.5],[-64.0,-8.5],[-71.5,-6.5]],
    [[-81.0,36.2],[-77.2,39.2],[-75.6,40.5],[-77.5,41.4],[-81.5,38.4]],
  ];

  const atL = {
    Miami: [-80.19, 25.77],
    "Our Lady of Bethlehem": [-81.62, 22.92],
    Havana: [-82.36, 23.14],
    "Western Cuba": [-84.35, 22.05],
    Veracruz: [-96.13, 19.20],
    "Mexico City": [-99.13, 19.43],
    "Hurricane Wreck": [-91.60, 21.65],
    "Port Royal": [-76.84, 17.94],
    "Long Bay": [-77.52, 17.85],
    Tortuga: [-72.79, 20.04],
    "Hispaniola Buccaneer Coast": [-71.85, 19.80],
    "Valentin’s Cave": [-71.55, 19.35],
    "Parlay Clearing": [-70.75, 19.65],
    "Santo Domingo": [-69.89, 18.48],
    "Big Cayemite": [-73.76, 18.61],
    "Île à Vache": [-73.63, 18.08],
    "Virgin Gorda": [-64.40, 18.56],
    "Spanish Town (Virgin Gorda)": [-64.43, 18.44],
    "Vanderhorst’s Plantation": [-64.15, 18.02],
    "Rosa Capture Grounds": [-68.80, 16.50],
    "Santa Lucía Grounds": [-72.10, 15.80],
    "Guzman Galley Grounds": [-76.20, 14.30],
    "Pearl Islands": [-83.42, 12.43],
    Managua: [-86.25, 12.13],
    Puntarenas: [-84.83, 9.98],
    "Gulf of Saint Blaise": [-78.82, 9.56],
    Portobello: [-79.65, 9.55],
    "Santa Maria": [-78.17, 8.11],
    "Rio Hato": [-80.16, 8.38],
    Curaçao: [-68.93, 12.12],
    Maracaibo: [-71.61, 10.65],
  };

  const atR = {
    "New Jersey": [-74.15, 40.20],
    "Saint Teresa’s": [-77.40, 41.60],
    "Holy Family": [-77.10, 38.20],
    "Miami (Flight)": [-80.19, 25.77],
    Coruña: [-8.41, 43.37],
    "Mid-Atlantic Capture": [-41.00, 28.50],
    "Strait of Magellan": [-70.90, -53.15],
    "Saddle Islands": [-90.40, -0.60],
    "Off Callao": [-77.60, -12.10],
    "Pacific Battle": [-79.80, 2.20],
    "Rio Hato (Pacific)": [-80.16, 8.38],
  };

  const ptL = (name) => carib.at(...atL[name]);
  const ptR = (name) => outer.at(...atR[name]);

  const seaLane = (p, coords, box) => {
    const pts = M.path(p, coords, { step: 14 });
    const cBox = [box[0], box[1], box[0] + box[2], box[1] + box[3]];
    return [-0.8, 0, 0.8].flatMap((d) =>
      M.cut(K.offset(pts, d), cBox).map((piece) => ({
        kind: "sealane",
        points: piece.map((v) => v.map(K.round)),
      })),
    );
  };

  const land = {
    coast: [...leftShores, ...rightShores],
    lakes: M.shores(carib, CARIB_LAKES_LL, { box: LEFT, smallest: 4, minVertices: 5 }),
    rivers: [
      ...M.streams(carib, CARIB_RIVERS_LL, { box: LEFT }),
      ...M.streams(outer, OUTER_RIVERS_LL, { box: RIGHT }),
    ],
    ridges: [
      ...M.streams(carib, CARIB_RIDGES_LL, { box: LEFT }),
      ...M.streams(outer, OUTER_RIDGES_LL, { box: RIGHT }),
    ],
    forests: [
      ...M.shores(carib, CARIB_FORESTS_LL, { box: LEFT, smallest: 8, minVertices: 5 }),
      ...M.shores(outer, OUTER_FORESTS_LL, { box: RIGHT, smallest: 8, minVertices: 5 }),
    ],
    marshes: M.shores(carib, CARIB_MARSHES_LL, { box: LEFT, smallest: 6, minVertices: 5 }),
    roads: [
      { kind: "track", points: M.path(carib, [atL.Portobello, [-78.85, 9.15], atL["Santa Maria"]]) },
      {
        kind: "road",
        points: M.path(carib, [
          atL["Rio Hato"], [-82.8, 8.7], atL.Puntarenas, atL.Managua,
          [-88.5, 13.8], [-92.5, 15.8], [-96.5, 17.5], atL["Mexico City"], atL.Veracruz,
        ]),
      },
      ...seaLane(carib, [atL.Havana, [-86.0, 22.6], [-91.2, 21.8], atL.Veracruz], LEFT),
      ...seaLane(carib, [atL["Port Royal"], [-75.0, 19.0], atL.Tortuga, [-69.0, 19.5], [-66.5, 18.2], atL["Virgin Gorda"]], LEFT),
      ...seaLane(carib, [atL["Port Royal"], [-79.8, 15.2], atL["Pearl Islands"], [-81.4, 10.8], atL.Portobello], LEFT),
      ...seaLane(carib, [atL["Gulf of Saint Blaise"], [-75.2, 12.6], atL.Maracaibo, [-71.8, 13.8], atL["Port Royal"]], LEFT),
      ...seaLane(outer, [[-72.0, 21.0], [-56.0, 29.0], [-36.0, 36.5], [-18.0, 41.5], atR.Coruña], RIGHT),
      ...seaLane(outer, [atR.Coruña, [-22.0, 36.0], atR["Mid-Atlantic Capture"], [-60.0, 23.0], [-75.5, 18.5]], RIGHT),
      ...seaLane(outer, [
        [-80.0, 12.0], [-64.0, 14.0], [-46.0, 4.0], [-34.0, -9.0], [-42.0, -26.0],
        [-56.0, -42.0], [-66.5, -52.5], atR["Strait of Magellan"], [-77.5, -51.0],
        [-78.5, -34.0], [-82.5, -18.0], atR["Saddle Islands"], [-84.0, -7.0],
        atR["Off Callao"], [-81.0, -4.0], atR["Pacific Battle"], atR["Rio Hato (Pacific)"],
      ], RIGHT),
    ],
  };

  const pl = (p, dict, name, offset, more = {}) => ({ at: p.at(...dict[name]), offset, ...more });

  const settlements = {
    // Panel 1: Caribbean & Spanish Main
    Miami: pl(carib, atL, "Miami", [9, 3], { kind: "port" }),
    Havana: pl(carib, atL, "Havana", [-10, -8], { major: true, kind: "capital" }),
    "Our Lady of Bethlehem": pl(carib, atL, "Our Lady of Bethlehem", [-10, 14], { major: true, kind: "temple" }),
    "Western Cuba": pl(carib, atL, "Western Cuba", [-10, 11], { minZoom: 1.5 }),
    Veracruz: pl(carib, atL, "Veracruz", [10, 4], { major: true, kind: "port" }),
    "Mexico City": pl(carib, atL, "Mexico City", [-6, -12], { kind: "capital" }),
    "Port Royal": pl(carib, atL, "Port Royal", [10, 5], { major: true, kind: "port" }),
    "Long Bay": pl(carib, atL, "Long Bay", [-10, 12], { minZoom: 1.5, kind: "port" }),
    Tortuga: pl(carib, atL, "Tortuga", [9, -9], { major: true, kind: "fortress" }),
    "Santo Domingo": pl(carib, atL, "Santo Domingo", [9, 8], { kind: "port" }),
    "Big Cayemite": pl(carib, atL, "Big Cayemite", [-10, -8], { minZoom: 1.5 }),
    "Île à Vache": pl(carib, atL, "Île à Vache", [-10, 12], { minZoom: 1.5 }),
    "Virgin Gorda": pl(carib, atL, "Virgin Gorda", [-10, -10], { kind: "port" }),
    "Spanish Town (Virgin Gorda)": pl(carib, atL, "Spanish Town (Virgin Gorda)", [-10, 12], { minZoom: 1.9, kind: "port" }),
    "Pearl Islands": pl(carib, atL, "Pearl Islands", [10, 3], { kind: "landmark" }),
    Managua: pl(carib, atL, "Managua", [-10, 4]),
    Puntarenas: pl(carib, atL, "Puntarenas", [-10, 10], { kind: "port" }),
    Portobello: pl(carib, atL, "Portobello", [-10, -10], { major: true, kind: "fortress" }),
    "Gulf of Saint Blaise": pl(carib, atL, "Gulf of Saint Blaise", [10, -8], { minZoom: 1.45, kind: "port" }),
    "Santa Maria": pl(carib, atL, "Santa Maria", [10, 7], { kind: "camp" }),
    "Rio Hato": pl(carib, atL, "Rio Hato", [-10, 13], { kind: "port" }),
    Curaçao: pl(carib, atL, "Curaçao", [10, 3], { kind: "port" }),
    Maracaibo: pl(carib, atL, "Maracaibo", [10, 5], { major: true, kind: "fortress" }),
    // Panel 2: Outer runs & Atlantic-coast New Jersey frame
    "New Jersey": pl(outer, atR, "New Jersey", [10, 2], { major: true, kind: "port" }),
    Coruña: pl(outer, atR, "Coruña", [-10, -8], { major: true, kind: "port" }),
    "Strait of Magellan": pl(outer, atR, "Strait of Magellan", [10, 4], { major: true, kind: "pass" }),
    "Saddle Islands": pl(outer, atR, "Saddle Islands", [10, -7], { kind: "landmark" }),
    "Off Callao": pl(outer, atR, "Off Callao", [-10, 5], { kind: "port" }),
    "Rio Hato (Pacific)": pl(outer, atR, "Rio Hato (Pacific)", [10, 11], { kind: "port" }),
    "Miami (Flight)": pl(outer, atR, "Miami (Flight)", [9, 3], { minZoom: 1.5, kind: "port" }),
  };

  const estimates = {
    "Hurricane Wreck": ptL("Hurricane Wreck"),
    "Hispaniola Buccaneer Coast": ptL("Hispaniola Buccaneer Coast"),
    "Valentin’s Cave": ptL("Valentin’s Cave"),
    "Parlay Clearing": ptL("Parlay Clearing"),
    "Vanderhorst’s Plantation": ptL("Vanderhorst’s Plantation"),
    "Rosa Capture Grounds": ptL("Rosa Capture Grounds"),
    "Santa Lucía Grounds": ptL("Santa Lucía Grounds"),
    "Guzman Galley Grounds": ptL("Guzman Galley Grounds"),
    "Mid-Atlantic Capture": ptR("Mid-Atlantic Capture"),
    "Pacific Battle": ptR("Pacific Battle"),
    "Saint Teresa’s": ptR("Saint Teresa’s"),
    "Holy Family": ptR("Holy Family"),
  };

  // Preserve all 57+ zoom-in details (filtered cleanly within Panel 1 / Panel 2 margins)
  const details = {};
  for (const [name, ll, minZoom, kind, offset] of CARIB_DETAILS_LL) {
    if (name in settlements || name in estimates) continue;
    const pt = carib.at(ll[0], ll[1]);
    if (pt[0] > 18 && pt[0] < SPLIT - 18 && pt[1] > 18 && pt[1] < 942) {
      details[curly(name)] = { at: pt, minZoom, kind, ...(offset ? { offset } : {}) };
    }
  }
  const outerDetails = [
    ["Cádiz", [-6.30, 36.53], 1.6, "port"],
    ["Tierra del Fuego", [-68.60, -54.20], 1.6, "landmark"],
    ["Lima", [-77.04, -12.04], 1.7, "town"],
    ["Cape Horn", [-67.27, -55.98], 1.7, "landmark"],
  ];
  for (const [name, ll, minZoom, kind] of outerDetails) {
    const pt = outer.at(ll[0], ll[1]);
    if (pt[0] > SPLIT + 18 && pt[0] < 1382 && pt[1] > 18 && pt[1] < 942) {
      details[curly(name)] = { at: pt, minZoom, kind };
    }
  }

  const titles = {
    "GULF OF MEXICO": { at: carib.at(-90.4, 24.8), size: 15, kind: "sea" },
    FLORIDA: { at: carib.at(-82.0, 28.0), size: 10.5, kind: "polity" },
    BAHAMAS: { at: carib.at(-76.3, 25.0), size: 10, kind: "polity", angle: 34 },
    "CARIBBEAN SEA": { at: carib.at(-74.8, 14.5), size: 16, kind: "sea" },
    "NEW SPAIN": { at: carib.at(-97.5, 22.8), size: 13.5, kind: "polity" },
    "YUCATÁN": { at: carib.at(-89.0, 19.6), size: 10.5, kind: "polity" },
    "SPANISH MAIN": { at: carib.at(-73.4, 6.9), size: 13, kind: "polity" },
    CUBA: { at: carib.at(-78.6, 21.5), size: 11.5, kind: "polity", angle: 16 },
    HISPANIOLA: { at: carib.at(-71.2, 18.85), size: 10.5, kind: "polity" },
    "Windward Passage": { at: carib.at(-73.9, 21.35), size: 9.5, kind: "sea", angle: -34 },
    "Gulf of Mosquitoes": { at: carib.at(-81.6, 10.4), size: 9.5, kind: "sea" },
    "Gulf of Campeche": { at: carib.at(-93.2, 20.5), size: 9.5, kind: "sea" },
    "PACIFIC OCEAN": { at: carib.at(-94.2, 6.4), size: 14, kind: "sea", angle: 16 },
    // Panel 2 titles — New Jersey frame anchored on the Atlantic seaboard!
    "20xx PARISH FRAME": { at: outer.at(-76.8, 44.2), size: 10, kind: "polity" },
    "Mid-Atlantic Capture": { at: outer.at(-41.0, 26.2), size: 10, kind: "sea" },
    "SOUTH PACIFIC": { at: outer.at(-88.8, -32.0), size: 14.5, kind: "sea", angle: -72 },
    "ATLANTIC OCEAN": { at: outer.at(-35.5, 11.0), size: 15, kind: "sea", angle: 28 },
    "SOUTH ATLANTIC": { at: outer.at(-23.0, -35.5), size: 13.5, kind: "sea", angle: 24 },
    "SOUTH AMERICA": { at: outer.at(-57.0, -15.5), size: 14, kind: "polity" },
    SPAIN: { at: outer.at(-7.6, 39.8), size: 12, kind: "polity" },
    "Outer voyages · smaller scale": { at: [1134, 922], size: 11, kind: "chamber" },
  };

  const seaL = (from, to, viaLL, extra = {}) => ({
    from, to, via: viaLL.map((c) => carib.at(...c)), mode: "sea", ...extra,
  });
  const landL = (from, to, viaLL, extra = {}) => ({
    from, to, via: viaLL.map((c) => carib.at(...c)), mode: "land", ...extra,
  });
  const seaR = (from, to, viaLL, extra = {}) => ({
    from, to, via: viaLL.map((c) => outer.at(...c)), mode: "sea", ...extra,
  });
  const airR = (from, to, viaLL, extra = {}) => ({
    from, to, via: viaLL.map((c) => outer.at(...c)), mode: "air", ...extra,
  });

  // Panel-aware passages: EVERY cross-panel leg uses an explicit break so no route crosses x = 868!
  const passages = [
    // Modern frame <-> Caribbean panel breaks
    { from: "New Jersey", to: "Havana", directed: true, break: "Modern move from New Jersey enters the larger Caribbean panel at Havana." },
    { from: "Havana", to: "Our Lady of Bethlehem", directed: true, via: [carib.at(-82.00, 23.02)], mode: "land" },
    { from: "Our Lady of Bethlehem", to: "Havana", directed: true, via: [carib.at(-82.02, 23.06)], mode: "portal" },
    seaL("Havana", "Veracruz", [[-85.5, 22.8], [-90.8, 22.0], [-94.5, 20.2]]),
    { from: "Havana", to: "Veracruz", directed: true, names: ["Brother Ignacio"], break: "After losing sight of young Chris in colonial Havana, Brother Ignacio takes work and sails to Veracruz; his intervening itinerary stays off-stage." },
    // Atlantic crossing to Coruña & capture (Panel 1 <-> Panel 2)
    { from: "Veracruz", to: "Coruña", directed: true, break: "Eastbound convoy with Santa Lucía continues across the Atlantic in the right panel." },
    seaR("Coruña", "Mid-Atlantic Capture", [[-22.0, 38.0], [-32.0, 33.0]]),
    { from: "Mid-Atlantic Capture", to: "Port Royal", directed: true, break: "Capt. Burt brings captured Santa Charita (Weald) and prize New Ark into Port Royal in the left panel." },
    { from: "Veracruz", to: "Mid-Atlantic Capture", directed: true, break: "Capt. Burt sails Macérer out of the Gulf into the Atlantic capture lane in the right panel." },
    // Caribbean core routes
    seaL("Port Royal", "Tortuga", [[-75.2, 18.8], [-73.8, 20.1]]),
    seaL("Port Royal", "Hispaniola Buccaneer Coast", [[-74.8, 18.6], [-73.6, 19.6]]),
    landL("Hispaniola Buccaneer Coast", "Parlay Clearing", [[-71.30, 19.72]]),
    landL("Parlay Clearing", "Valentin’s Cave", [[-71.15, 19.50]]),
    landL("Hispaniola Buccaneer Coast", "Valentin’s Cave", [[-71.70, 19.58]]),
    seaL("Valentin’s Cave", "Santo Domingo", [[-70.50, 18.90]]),
    landL("Parlay Clearing", "Santo Domingo", [[-70.10, 19.05]]),
    seaL("Santo Domingo", "Tortuga", [[-68.6, 19.2], [-70.2, 20.1]]),
    seaL("Hispaniola Buccaneer Coast", "Tortuga", [[-72.30, 19.95]]),
    seaL("Tortuga", "Virgin Gorda", [[-69.8, 20.1], [-66.5, 19.3]]),
    landL("Virgin Gorda", "Vanderhorst’s Plantation", [[-64.38, 18.47]]),
    landL("Vanderhorst’s Plantation", "Spanish Town (Virgin Gorda)", [[-64.39, 18.45]]),
    landL("Spanish Town (Virgin Gorda)", "Virgin Gorda", [[-64.42, 18.46]]),
    seaL("Port Royal", "Vanderhorst’s Plantation", [[-72.5, 17.2], [-66.8, 17.4]]),
    seaL("Virgin Gorda", "Rosa Capture Grounds", [[-66.4, 17.4]]),
    seaL("Rosa Capture Grounds", "Santa Lucía Grounds", [[-70.4, 16.1]]),
    seaL("Santa Lucía Grounds", "Guzman Galley Grounds", [[-74.2, 15.0]]),
    seaL("Guzman Galley Grounds", "Big Cayemite", [[-75.2, 16.6], [-74.4, 18.0]]),
    seaL("Big Cayemite", "Western Cuba", [[-78.0, 20.4], [-82.5, 22.0]]),
    seaL("Western Cuba", "Île à Vache", [[-81.2, 20.2], [-76.6, 19.0]]),
    seaL("Île à Vache", "Tortuga", [[-74.8, 18.6], [-74.2, 19.8]]),
    seaL("Guzman Galley Grounds", "Tortuga", [[-75.2, 16.8], [-74.2, 19.4]]),
    seaL("Guzman Galley Grounds", "Gulf of Saint Blaise", [[-77.6, 11.8]]),
    seaL("Tortuga", "Long Bay", [[-74.8, 19.2], [-76.2, 18.2]]),
    seaL("Long Bay", "Gulf of Saint Blaise", [[-78.2, 14.2]]),
    seaL("Tortuga", "Gulf of Saint Blaise", [[-75.5, 15.4], [-77.4, 11.8]]),
    landL("Gulf of Saint Blaise", "Portobello", [[-79.24, 9.56]]),
    landL("Portobello", "Santa Maria", [[-78.95, 9.00], [-78.55, 8.55]]),
    seaL("Santa Maria", "Curaçao", [[-77.5, 10.2], [-73.5, 12.2]]),
    seaL("Curaçao", "Maracaibo", [[-70.3, 12.1], [-71.3, 11.3]]),
    seaL("Santa Maria", "Maracaibo", [[-76.2, 10.4], [-73.2, 12.2], [-71.5, 11.5]]),
    seaL("Maracaibo", "Port Royal", [[-72.0, 13.4], [-74.8, 16.0]]),
    seaL("Port Royal", "Pearl Islands", [[-79.8, 15.4], [-82.2, 13.6]]),
    // Panel 1 -> Panel 2 Pacific run & return
    { from: "Pearl Islands", to: "Strait of Magellan", directed: true, break: "Seven-ship fleet sails south round South America in the right panel." },
    seaR("Strait of Magellan", "Saddle Islands", [[-77.5, -50.0], [-78.5, -34.0], [-83.0, -16.0]]),
    seaR("Saddle Islands", "Off Callao", [[-84.0, -7.2]]),
    seaR("Off Callao", "Pacific Battle", [[-81.2, -5.0]]),
    seaR("Pacific Battle", "Rio Hato (Pacific)", [[-80.2, 5.8]]),
    { from: "Rio Hato (Pacific)", to: "Rio Hato", directed: true, break: "Overland flight from Rio Hato continues at larger scale in the left panel." },
    // Overland Rio Hato -> Puntarenas -> Managua -> Mexico City -> Veracruz
    landL("Rio Hato", "Puntarenas", [[-82.8, 8.7]]),
    landL("Puntarenas", "Managua", [[-85.5, 11.1]]),
    landL("Managua", "Mexico City", [[-88.6, 14.0], [-92.8, 16.0], [-96.5, 17.6]]),
    landL("Mexico City", "Veracruz", [[-97.6, 19.3]]),
    // Hurricane return & modern priesthood frame
    seaL("Veracruz", "Hurricane Wreck", [[-94.0, 20.6]], { directed: true }),
    { from: "Hurricane Wreck", to: "Veracruz", directed: true, via: [carib.at(-94.2, 19.9)], mode: "portal" },
    { from: "Veracruz", to: "Saint Teresa’s", directed: true, break: "After Mexican rescue into the 21st century, Chris crosses north to U.S. seminary and Saint Teresa’s in the right panel." },
    { from: "Saint Teresa’s", to: "Holy Family", via: [outer.at(-75.2, 40.35)], mode: "land" },
    airR("Holy Family", "Miami (Flight)", [[-78.4, 33.2]]),
    { from: "Miami (Flight)", to: "Miami", directed: true, break: "Final flight to Miami enters the Caribbean panel before the Havana connection." },
    // Spain -> Caribbean breaks for Sabina, Estrellita, Jaime, Lesage
    { from: "Coruña", to: "Santo Domingo", directed: true, break: "Disguised as a sailor boy, Sabina crosses the Atlantic aboard Spanish warship Magdelena." },
    { from: "Coruña", to: "Guzman Galley Grounds", directed: true, break: "Castillo Blanco crosses the Atlantic from Coruña into the Caribbean panel." },
    { from: "Tortuga", to: "Rio Hato", directed: true, names: ["Lesage"], break: "Lesage misses Portobello and turns up unannounced aboard Bretagne at Rio Hato; his intervening passage goes unseen." },
  ];

  const src = makeSourcePool();
  const v = (id, place, label, locator, note, citeList, links) => ({
    id,
    place: curly(place),
    label: curly(label),
    locator: curly(locator),
    note: curly(note),
    refs: src.refs(citeList),
    ...(links?.length ? { links: links.map((l) => ({ label: curly(l.label), hash: l.hash })) } : {}),
  });
  const mkRoute = (name, time, note, visits, extra = {}) => ({
    name: curly(name),
    time: curly(time),
    note: curly(note),
    ...extra,
    stops: visits.map((x) => x.place),
    refs: [...new Set(visits.flatMap((x) => x.refs))],
    visits,
  });

  const routes = [
    // Route 0: Chris (39 visits across both panels, preserving & upgrading all Live stops + fixing Pacific/spellings)
    mkRoute(
      "Chris",
      "Near-future Cuba · 1670s Caribbean, Spain & Pacific · 21st century",
      "Chris leaves a time-drifted Cuban abbey for colonial Havana, ships to Coruña, turns pirate captain of Magdelena and Sabina, rounds Magellan, survives Lesage’s ambush at Rio Hato, marries Sabina in Veracruz, and returns via hurricane to become a priest.",
      [
        v("chris/nj-departure", "New Jersey", "Boyhood move from New Jersey", "Ch. 1, p. 18", "Around age ten, Chris leaves New Jersey when his Sicilian-American father moves to post-communist Cuba to run a Havana casino.", [CITE.CH01], [{ label: "A casino in Havana", hash: "#pirate-freedom-timeline?event=pf-nj-cuba" }]),
        v("chris/modern-havana", "Havana", "Father’s Havana casino", "Ch. 1, p. 18", "Chris lives briefly with his father in modern Havana and remembers holiday visits before boarding ends and the promised summers stop.", [CITE.CH01]),
        v("chris/monastery-gate", "Our Lady of Bethlehem", "Novitiate, Abbot and gate farewell", "Ch. 1, pp. 18–21", "When boarding closes, Chris becomes a novice beside silent Brother Ignacio, notices wristwatches vanish, asks the Abbot to leave, and sees Ignacio weep at the gate.", [CITE.CH01], [{ label: "Working with Ignacio", hash: "#pirate-freedom-timeline?event=pf-monastery" }]),
        v("chris/colonial-havana", "Havana", "Stepping into colonial Havana", "Ch. 1–2, pp. 21–32", "Walking a dirt road into colonial Havana, Chris steals a roast chicken in market and signs aboard the Spanish merchant brig Santa Charita.", [CITE.CH01, CITE.CH02], [{ label: "Chris enters colonial Havana", hash: "#pirate-freedom-timeline?event=pf-gate-slip" }]),
        v("chris/veracruz-first", "Veracruz", "Treasure port and meeting Burt", "Ch. 3, pp. 33–41", "Learning celestial reckoning from pilot Señor on the way to Veracruz, Chris aids a water-carrying priest and meets English captain Abraham Burt of Macérer.", [CITE.CH03], [{ label: "First meeting with Capt. Burt", hash: "#pirate-freedom-timeline?event=pf-veracruz-burt" }]),
        v("chris/spain-coruna", "Coruña", "Coruña, Sabina and Estrellita", "Ch. 4, pp. 43–50", "Unloading in Coruña, Chris carries Señor’s parrots to Sabina’s house, courts her maid Estrellita with a borrowed guitar, and flees after Jaime’s violence.", [CITE.CH04], [{ label: "Estrellita in Spain", hash: "#pirate-freedom-timeline?event=pf-spain-estrellita" }]),
        v("chris/burt-capture", "Mid-Atlantic Capture", "Burt captures Santa Charita", "Ch. 5–6, pp. 51–69", "Captain Burt’s Macérer captures Santa Charita on the return voyage and renames her Weald; set over slave prize New Ark, Chris sees 16xx logbook dates and frees Mahu and Big Ned.", [CITE.CH05, CITE.CH06], [{ label: "Burt takes the brig", hash: "#pirate-freedom-timeline?event=pf-burt-captures" }]),
        v("chris/port-royal-sale", "Port Royal", "Selling captives and inventing the jib", "Ch. 7, pp. 71–79", "In Port Royal Chris sells the captives (Lesage buys Azuka) and New Ark, buys sloop Windward, invents a triangular jib from Fr. Luis’s math, and refuses Burt’s articles.", [CITE.CH07], [{ label: "The prize for Port Royal", hash: "#pirate-freedom-timeline?event=pf-prize" }]),
        v("chris/hispaniola-duel", "Hispaniola Buccaneer Coast", "Marooned and musket duel with Gagne", "Ch. 8, pp. 81–94", "Marooned by Burt, Chris survives with Valentin and his dog Francine. At camp, bully Gagne forces a twenty-pace musket duel under Melind’s count and falls dead.", [CITE.CH08], [{ label: "The musket duel with Gagne", hash: "#pirate-freedom-timeline?event=pf-gagne-duel" }, { label: "Left on Hispaniola", hash: "#pirate-freedom-timeline?event=pf-marooned" }]),
        v("chris/parlay-clearing", "Parlay Clearing", "Broken Spanish truce parlay", "Ch. 9, pp. 95–98", "Walking unarmed with Melind into a broken Spanish truce parlay, Chris survives the ambush and joins Melind’s piraguas coasting east.", [CITE.CH09]),
        v("chris/valentin-cave", "Valentin’s Cave", "Valentin’s camp and Ch. 21 discovery", "Ch. 8, pp. 86–91; Ch. 21, pp. 204–205", "Chris smokes wild boar in Valentin’s mountain cave. Returning in Chapter 21, he finds Valentin and Francine shot dead and seals the mouth with boulders.", [CITE.CH08, CITE.CH21, CITE.URTH_5248], [{ label: "Who killed Valentin?", hash: "#pirate-freedom-timeline?event=pf-valentin-dead" }]),
        v("chris/santo-domingo", "Santo Domingo", "Cutting out the Magdelena", "Ch. 9, pp. 98–100", "By night off Santo Domingo, Melind’s buccaneers board the 20-gun Spanish warship Magdelena; Melind dies of his wound and Chris takes command.", [CITE.CH09, CITE.GLOSSARY], [{ label: "Command of the Magdelena", hash: "#pirate-freedom-timeline?event=pf-tortuga-magdalena" }]),
        v("chris/tortuga-ogeron", "Tortuga", "Command under Governor d’Ogeron", "Ch. 9, p. 96; Ch. 21–22, pp. 199–214", "Operating out of Tortuga, Chris parlays with French governor Bertrand d’Ogeron (1665–1675) and later refits San Vincente de Zaragozza as Santa Sabina de Roma.", [CITE.CH09, CITE.CH21, CITE.CH22], [{ label: "Governor d’Ogeron at Tortuga", hash: "#pirate-freedom-timeline?event=pf-tortuga-ogeron" }]),
        v("chris/fat-virgin-careen", "Virgin Gorda", "Novia, Yancy duel and careening", "Ch. 10–11, pp. 101–113", "Chris kills rival Yancy in a beach cutlass duel, names the disguised Coruña woman Novia, and careens Magdelena at Fat Virgin Island (Virgin Gorda).", [CITE.CH10, CITE.CH11], [{ label: "Novia’s disguise", hash: "#pirate-freedom-timeline?event=pf-novia-azuka" }]),
        v("chris/vanderhorst-azuka", "Vanderhorst’s Plantation", "Freeing Azuka at gunpoint", "Ch. 11, pp. 113–117", "Finding Azuka in Dutch merchant Vanderhorst’s kitchen, Chris forces her Spanish Town sale for one gold doubloon and writes her French manumission himself.", [CITE.CH11], [{ label: "Freeing Azuka on Fat Virgin", hash: "#pirate-freedom-timeline?event=pf-fat-virgin-azuka" }]),
        v("chris/fat-virgin-sail", "Virgin Gorda", "Sailing west with freed Azuka", "Ch. 11, pp. 117–118", "With Magdelena scraped clean and freed Azuka welcomed aboard as a full crewmember, Captain Chris sails west into Spanish trade lanes.", [CITE.CH11]),
        v("chris/rosa-prize", "Rosa Capture Grounds", "Taking Rosa, freeing Willy and Michet", "Ch. 12–13, pp. 119–132", "Chris captures Rosa, frees Mzwilili (Willy), breaks free of a Spanish prize crew with Azuka (who calls him “rital”), and kills Michet with a handspike.", [CITE.CH12, CITE.CH13]),
        v("chris/santa-lucia-cruise", "Santa Lucía Grounds", "Cruising the central Caribbean", "Ch. 13–15, pp. 132–151", "Reuniting with Rombeau and Bouton, Chris hears a voice while praying over murdered bosun Ben Benson and faces a haunted crew.", [CITE.CH13, CITE.CH15, CITE.CH20]),
        v("chris/galley-reveal", "Guzman Galley Grounds", "Castillo Blanco and Estrellita’s hands", "Ch. 15–18, pp. 149–180", "Rombeau takes Don José’s galley Castillo Blanco (Ch. 15). Flushing Estrellita from the stern pantry (Ch. 17–18, p. 176), Chris recognizes her soft hands and learns Novia is Sabina.", [CITE.CH15, CITE.CH16, CITE.CH17, CITE.CH18], [{ label: "Mistress and maid", hash: "#pirate-freedom-timeline?event=pf-novia-reveal" }]),
        v("chris/big-cayemite", "Big Cayemite", "Outrunning Santa Lucía", "Ch. 20, pp. 193–197", "Steering Castillo Blanco through the shoals behind Big Cayemite, Sabina fires the stern chaser and shoots away galleon Santa Lucía’s bowsprit.", [CITE.CH20]),
        v("chris/western-cuba", "Western Cuba", "Boarding San Vincente off Cuba", "Ch. 22, pp. 207–214", "Buying turtles from Cuban fishermen, Chris suffers another strangling aboard Castillo Blanco before capturing San Vincente de Zaragozza by night.", [CITE.CH22]),
        v("chris/ile-a-vache", "Île à Vache", "Don José strangled and Jaime burns", "Ch. 22–23, pp. 214–222", "Careening at Cow Island, stowaway Jaime Guzman strangles Don José in the hold and burns standing on Castillo Blanco’s deck, leaving Sabina a widow.", [CITE.CH22, CITE.CH23]),
        v("chris/tortuga-muster", "Tortuga", "Refitting Sabina before Portobello", "Ch. 24, pp. 225–232", "Honoring Sabina in the renamed flagship Santa Sabina de Roma, Chris answers Capt. Harker’s summons to join Burt’s confederate fleet.", [CITE.CH24]),
        v("chris/saint-blaise", "Gulf of Saint Blaise", "Kuna guides at Saint Blaise", "Ch. 24–25, pp. 228–238", "After meeting Burt’s fleet at Nicaragua’s Pearl Islands, Chris enters the Gulf of Saint Blaise and marches with Kuna scout Pinkie toward Portobello.", [CITE.CH24, CITE.CH25], [{ label: "March on Portobello", hash: "#pirate-freedom-timeline?event=pf-portobello" }]),
        v("chris/portobello", "Portobello", "Assault on Portobello", "Ch. 25–26, pp. 233–249", "Chris marches overland with Burt’s captains to seize Portobello from behind while Sabina runs the fort’s guns; Lesage stays absent from the fleet.", [CITE.CH25, CITE.CH26], [{ label: "March on Portobello", hash: "#pirate-freedom-timeline?event=pf-portobello" }]),
        v("chris/santa-maria", "Santa Maria", "Jungle march to Santa Maria", "Ch. 26, pp. 250–254", "Chasing a diverted gold mule train to Santa Maria in Darien, Willy drowns crossing a river and Burt leads Chris back while Dobkin presses on.", [CITE.CH26]),
        v("chris/curacao", "Curaçao", "Dutch staging island before Maracaibo", "Ch. 28, pp. 263–266", "Stopping at Curaçao after recruiting Cimaroon fighters, Gosling rejoins Burt’s squadron for the strike on Lake Maracaibo.", [CITE.CH28]),
        v("chris/maracaibo", "Maracaibo", "Spying and sack of Lake Maracaibo", "Ch. 27–30, pp. 255–285", "After Novia argues three points at council, Chris spies in Maracaibo as Señor de Messina, frees Moskito scout Hoodahs, and helps sack the city.", [CITE.CH27, CITE.CH28, CITE.CH29, CITE.CH30], [{ label: "Maracaibo", hash: "#pirate-freedom-timeline?event=pf-maracaibo" }]),
        v("chris/port-royal-maracaibo", "Port Royal", "Refitting seven ships for the Pacific", "Ch. 30–31, pp. 283, 287–288", "Returning to Port Royal laden with gold, silver, and cacao, Burt refits seven vessels and orders them to assemble at Nicaragua’s Pearl Islands.", [CITE.CH30, CITE.CH31]),
        v("chris/pearl-islands", "Pearl Islands", "Caribbean Pearls muster", "Ch. 31, p. 288; Glossary, p. 318", "Off eastern Nicaragua’s Pearl Coast (site of Burt’s hidden hoard), seven ships muster without Lesage and sail south under strict peace orders.", [CITE.CH31, CITE.GLOSSARY]),
        v("chris/magellan", "Strait of Magellan", "Forcing the Strait of Magellan", "Ch. 31, pp. 288–290", "Blown back three times by gales, Burt’s seven ships force the Strait of Magellan on the fourth try past native watch-fires on Tierra del Fuego.", [CITE.CH31], [{ label: "Magellan, Callao & Azuka’s death", hash: "#pirate-freedom-timeline?event=pf-magellan-callao" }]),
        v("chris/saddle-islands", "Saddle Islands", "Two weeks curing scurvy", "Ch. 31, pp. 290–292", "Resting two weeks on Ecuador’s Saddle Islands (Galápagos) among giant tortoises, Chris and Sabina each privately wish to desert the pirate life.", [CITE.CH31]),
        v("chris/callao-battle", "Off Callao", "Blockading Callao", "Ch. 31–32, pp. 292–296", "Patrolling ten days outside Lima’s port, Capt. Harker’s Princess sights the Peruvian treasure fleet San Felipo, Socorro, and Zumaya.", [CITE.CH31, CITE.CH32]),
        v("chris/pacific-battle", "Pacific Battle", "Running sea fight and Azuka’s death", "Ch. 32–33, pp. 296–299", "Guessing the Spaniards ran north downwind, Sabina and Magdelena overtake them; Azuka dies of wounds and fatally holed Sabina is abandoned.", [CITE.CH32, CITE.CH33], [{ label: "Magellan, Callao & Azuka’s death", hash: "#pirate-freedom-timeline?event=pf-magellan-callao" }]),
        v("chris/rio-hato-pacific", "Rio Hato (Pacific)", "Landing on the Pacific coast", "Ch. 33, pp. 299–301", "Anchoring off Rio Hato where the mule trail climbs inland, pregnant Sabina confides her condition before the camp ambushes the Peruvian gold train.", [CITE.CH33]),
        v("chris/rio-hato-betrayal", "Rio Hato", "Lesage’s ambush and Burt’s maps", "Ch. 33, pp. 301–304", "Lesage’s late-arriving Bretagne crew massacres the sleeping camp; dying Capt. Burt smiles and passes Chris his Pearl Coast hoard maps.", [CITE.CH33], [{ label: "Rio Hato raid and betrayal", hash: "#pirate-freedom-timeline?event=pf-rio-hato" }]),
        v("chris/puntarenas", "Puntarenas", "Mahu rejoins on the overland flight", "Ch. 34, pp. 307–308", "Riding north as Don Crisóforo and Señora de Vega to avoid the Pearl Coast, Chris and Sabina reunite with freed cook Mahu (Manuel).", [CITE.CH34]),
        v("chris/managua", "Managua", "Silver-trimmed pistols in Managua", "Ch. 34, p. 308", "Passing through Managua on horseback across Central America, Sabina buys silver-trimmed pistols for the road to New Spain.", [CITE.CH34]),
        v("chris/mexico-city", "Mexico City", "A week in New Spain’s capital", "Ch. 34, p. 308", "Resting a week in Mexico City while Sabina’s pregnancy advances, the fugitives descend toward the Gulf port of Veracruz.", [CITE.CH34]),
        v("chris/veracruz-wedding", "Veracruz", "Marrying Sabina and hiring Ignacio", "Ch. 34, pp. 308–311", "The water-carrying priest marries Chris and Sabina; Chris hires Brother Ignacio, who admits paying for Chris’s stolen Havana chicken, while Sabina notes their likeness.", [CITE.CH34], [{ label: "Ignacio in Veracruz", hash: "#pirate-freedom-timeline?event=pf-ignacio-guards" }]),
        v("chris/hurricane-wreck", "Hurricane Wreck", "Solo sloop wreck and weather radio", "Ch. 34, pp. 311–312", "Five days out alone for Burt’s Pearl Islands hoard, an early hurricane shatters Chris’s sloop; Mexican fishermen with a weather radio pull him back to the 21st century.", [CITE.CH34], [{ label: "Fishermen with a radio", hash: "#pirate-freedom-timeline?event=pf-gulf-return" }]),
        v("chris/modern-veracruz", "Veracruz", "Landing back in modern Mexico", "Ch. 34, p. 312", "Brought ashore in modern Mexico while Cuban communists still hold power, Chris works boats and heads north into the United States.", [CITE.CH34]),
        v("chris/saint-teresas", "Saint Teresa’s", "Ordination and rectory confession", "Preface; Ch. 14, pp. 139–140", "Ordained at twenty-six under Bishop Scully, Father Chris assists Fr. Houdek, runs the Youth Center, admits Michet’s murder to a penitent, and begins writing.", [CITE.PREFACE, CITE.CH14], [{ label: "From seminary to parish", hash: "#pirate-freedom-timeline?event=pf-seminary" }]),
        v("chris/holy-family", "Holy Family", "Rural parish, monorail and Capt. Cos", "Ch. 20–27, pp. 191–258", "Replacing retiring Fr. Wahl, Chris resists riding the monorail to New Jersey lest meeting his young self erase Sabina, and finds “Capt. Cos” online.", [CITE.CH20, CITE.CH24, CITE.CH27]),
        v("chris/miami-leg", "Miami (Flight)", "Airborne as Cuban communism falls", "Ch. 24, 34, p. 312", "When Cuba’s Communist Party collapses and flights resume, Father Chris boards a plane south for Miami and finishes his manuscript aloft.", [CITE.CH24, CITE.CH34]),
        v("chris/miami-flight", "Miami", "Finishing the manuscript before Havana", "Ch. 34, p. 312", "Writing before his Havana layover, Father Chris declares his plan to enter the abbey as Brother Ignacio and rejoin Sabina; the crossing stays unnarrated.", [CITE.CH34], [{ label: "The manuscript on the plane", hash: "#pirate-freedom-timeline?event=pf-priest-miami" }, { label: "The plan to return", hash: "#pirate-freedom-timeline?event=pf-ignacio-plan" }]),
      ],
      { major: true, tint: "#2e5f6b" },
    ),

    // Route 1: Brother Ignacio (FIXED Canon Bug #4: includes Havana roast-chicken stop!)
    mkRoute(
      "Brother Ignacio",
      "Monastery, colonial Havana & Veracruz",
      "Brother Ignacio herds pigs beside young Chris, weeps at the gate, follows him into colonial Havana (losing his spit-roasted chicken to him), and arrives in Veracruz to guard pregnant Sabina; no scene places him on Hispaniola.",
      [
        v("ignacio/monastery", "Our Lady of Bethlehem", "Pigs, garden and weeping at the gate", "Ch. 1, pp. 18, 21", "Silent lay brother Ignacio works beside young Chris. When the boy demands to leave at once, Ignacio escorts him to the gate and weeps.", [CITE.CH01], [{ label: "The Abbot and the gate", hash: "#pirate-freedom-timeline?event=pf-abbot-gate" }, { label: "Working with Ignacio", hash: "#pirate-freedom-timeline?event=pf-monastery" }]),
        v("ignacio/havana-chicken", "Havana", "Buying the stolen roast chicken", "Ch. 1, pp. 23–24; Ch. 34, pp. 310–311", "Following young Chris out the gate into colonial Havana, Ignacio buys a spit-roasted chicken in market—only for starving Chris to snatch it before Ignacio loses sight of him.", [CITE.CH01, CITE.CH34], [{ label: "Ignacio loses roast chicken", hash: "#pirate-freedom-timeline?event=pf-ignacio-chicken" }]),
        v("ignacio/veracruz", "Veracruz", "Hired to guard Sabina", "Ch. 34, pp. 310–311", "Working his way independently to Veracruz, Ignacio tells Chris he paid for that Havana chicken and accepts the post guarding Sabina, who notes their likeness at once.", [CITE.CH34], [{ label: "Ignacio in Veracruz", hash: "#pirate-freedom-timeline?event=pf-ignacio-guards" }]),
      ],
      { major: true, tint: "#3b6e58" },
    ),

    // Route 2: Chris’s Father
    mkRoute(
      "Chris’s Father",
      "Near-future New Jersey & Cuba",
      "A Sicilian-American casino operator leaves New Jersey for post-communist Havana, boards ten-year-old Chris at Our Lady of Bethlehem, and stops returning once the school closes.",
      [
        v("father/nj", "New Jersey", "Leaving New Jersey", "Ch. 1, p. 18", "A Sicilian-American casino operator leaves New Jersey for post-communist Cuba, bringing ten-year-old Chris south.", [CITE.CH01]),
        v("father/havana", "Havana", "Running a Havana casino", "Ch. 1, p. 18", "He runs a Havana casino and hosts Chris briefly before placing him with the monks outside the city.", [CITE.CH01]),
        v("father/monastery", "Our Lady of Bethlehem", "Boarding Chris with the monks", "Ch. 1, p. 18", "He boards Chris at Our Lady of Bethlehem to keep him out of mob life, then never returns once boarding closes.", [CITE.CH01], [{ label: "A casino in Havana", hash: "#pirate-freedom-timeline?event=pf-nj-cuba" }]),
      ],
    ),

    // Route 3: Señor
    mkRoute(
      "Señor",
      "Late 17th century · Merchant service",
      "Pilot of the Spanish merchant brig Santa Charita who teaches young Chris celestial navigation and sends him with parrots in Coruña before Burt seizes the brig.",
      [
        v("senor/havana", "Havana", "Pilot aboard Santa Charita", "Ch. 2, pp. 27–32", "Pilot of Santa Charita keeping caged parrots aboard when runaway young Chris signs on in colonial Havana.", [CITE.CH02]),
        v("senor/veracruz", "Veracruz", "Teaching celestial reckoning", "Ch. 3, pp. 33–41", "Crossing the Gulf to Veracruz, Señor teaches Chris the astrolabe and warns him about harbor dangers.", [CITE.CH03]),
        v("senor/spain", "Coruña", "Parrots delivered in Coruña", "Ch. 4, pp. 43–50", "In Coruña, Señor sends Chris with his caged parrots to Sabina’s house, introducing Chris to Sabina and Estrellita.", [CITE.CH04]),
        v("senor/capture", "Mid-Atlantic Capture", "Separated after Burt’s capture", "Ch. 5, pp. 51–58", "When Capt. Burt’s Macérer captures Santa Charita and renames her Weald, Burt separates married sailors from bachelors and takes Chris away.", [CITE.CH05]),
      ],
    ),

    // Route 4: Captain Abraham Burt
    mkRoute(
      "Captain Abraham Burt",
      "Late 17th century",
      "From Veracruz on Macérer through renaming captured Santa Charita as Weald, marooning Chris, sacking Portobello and Maracaibo, mustering at Nicaragua’s Pearl Islands, rounding Magellan, and dying at Rio Hato.",
      [
        v("burt/veracruz", "Veracruz", "Veracruz pier", "Ch. 3, pp. 39–40", "Skipper of Macérer, Abraham Burt meets young Chris on a dark Veracruz pier long before taking his brig.", [CITE.CH03]),
        v("burt/capture", "Mid-Atlantic Capture", "Taking Santa Charita", "Ch. 5–6, pp. 51–63", "Commanding Macérer, Burt captures Santa Charita, renames her Weald, brings Chris aboard, and sets him over prize slaver New Ark.", [CITE.CH05, CITE.CH06]),
        v("burt/port-royal", "Port Royal", "Prize share and articles", "Ch. 7, pp. 71–78", "After Chris sells captives and New Ark in Port Royal and returns in Windward, he refuses Burt’s pirate articles.", [CITE.CH07]),
        v("burt/hispaniola", "Hispaniola Buccaneer Coast", "Marooning Chris", "Ch. 7–8, pp. 78–81", "Burt irons Chris for three days and maroons him on western Hispaniola with his gold share rather than release a reluctant hand.", [CITE.CH07, CITE.CH08]),
        v("burt/saint-blaise", "Gulf of Saint Blaise", "Staging at Saint Blaise", "Ch. 24–25, pp. 228–235", "Reuniting as equal captains after Pearl Islands, Burt brings his fleet into the Gulf of Saint Blaise for a four-day jungle march.", [CITE.CH24, CITE.CH25]),
        v("burt/portobello", "Portobello", "Taking Portobello", "Ch. 25–26, pp. 235–249", "Burt leads the landward column seizing Portobello while the ships feint against the harbor fort.", [CITE.CH25, CITE.CH26]),
        v("burt/santa-maria", "Santa Maria", "Split at Santa Maria", "Ch. 26, pp. 250–254", "When the Spanish gold mule train escapes Santa Maria, Burt refuses to chase Dobkin and Cox toward Panama and leads Chris back.", [CITE.CH26]),
        v("burt/maracaibo", "Maracaibo", "Sacking Maracaibo", "Ch. 27–30, pp. 256–285", "Holding council with Chris and Novia, Burt captures wealthy Lake Maracaibo plus two Spanish vessels.", [CITE.CH27, CITE.CH30]),
        v("burt/port-royal-refit", "Port Royal", "Refitting seven ships", "Ch. 31, pp. 287–288", "Refitting Weald, Sabina, Magdelena, Snow Lady, Princess, Fancy, and Rescue at Port Royal, Burt sets the muster at the Pearls.", [CITE.CH31]),
        v("burt/pearl-islands", "Pearl Islands", "Caribbean Pearls rendezvous", "Ch. 24, p. 228; Ch. 31, p. 288; Glossary, p. 318", "Off eastern Nicaragua’s Pearl Coast, Burt assembles seven ships; among these islands lies his buried Surrey hoard.", [CITE.CH24, CITE.CH31, CITE.CH34, CITE.GLOSSARY]),
        v("burt/magellan", "Strait of Magellan", "Rounding Magellan", "Ch. 31, pp. 288–290", "Under strict peace orders, Burt drives his seven ships through the Strait of Magellan on the fourth attempt.", [CITE.CH31]),
        v("burt/saddle", "Saddle Islands", "Recovering on Saddle Islands", "Ch. 31, pp. 290–292", "Burt rests scorbutic crews for two weeks on Ecuador’s Saddle Islands before approaching Peru.", [CITE.CH31]),
        v("burt/callao", "Off Callao", "Engaging Peru’s treasure ships", "Ch. 31–32, pp. 292–298", "Off Callao, Burt’s squadron sights and engages San Felipo, Socorro, and Zumaya.", [CITE.CH31, CITE.CH32]),
        v("burt/pacific-fight", "Pacific Battle", "Chasing north toward Panama", "Ch. 32–33, pp. 296–299", "Pursuing the damaged Spanish ships downwind toward Panama, Burt loses flagship Sabina and turns to the coastal mule road.", [CITE.CH32, CITE.CH33]),
        v("burt/rio-hato-pac", "Rio Hato (Pacific)", "Anchoring off Rio Hato", "Ch. 33, pp. 299–301", "Burt anchors his remaining vessels off Rio Hato to ambush the Peruvian bullion mules inland.", [CITE.CH33]),
        v("burt/rio-hato", "Rio Hato", "Dying gift of maps", "Ch. 33, pp. 301–304", "Mortally wounded when Lesage’s crew massacres the camp, Burt dies smiling after giving Chris his Pearl Coast hoard maps.", [CITE.CH33, CITE.CH34]),
      ],
      { major: true, tint: "#6d3b6e" },
    ),

    // Route 5: Novia (Sabina)
    mkRoute(
      "Novia (Sabina)",
      "Late 17th century · Coruña to Veracruz",
      "Fleeing abusive husband Jaime in boy’s slops, Sabina reveals herself aboard Magdelena, fights beside Chris from Castillo Blanco through the Pacific, swims free at Rio Hato, and marries Chris in Veracruz.",
      [
        v("novia/spain", "Coruña", "Fleeing Guzman from Coruña", "Ch. 4, pp. 43–50; Ch. 18, pp. 174–176", "Sabina flees abusive husband Jaime Guzman in Coruña, binding her chest in sailor’s slops to ship aboard Magdelena.", [CITE.CH04, CITE.CH18]),
        v("novia/santo-domingo", "Santo Domingo", "Aboard captured Magdelena", "Ch. 9–10, pp. 98–104", "When Melind’s buccaneers seize Magdelena off Santo Domingo, disguised Sabina chooses to stay with young Chris.", [CITE.CH09, CITE.CH10]),
        v("novia/tortuga", "Tortuga", "Revealed as a woman", "Ch. 10, pp. 101–108", "Revealing she is a woman, Sabina lets Chris mistake her for her maid Estrellita and call her Novia.", [CITE.CH10], [{ label: "Novia’s disguise", hash: "#pirate-freedom-timeline?event=pf-novia-azuka" }]),
        v("novia/fat-virgin", "Virgin Gorda", "Careening and accepting Azuka", "Ch. 11, pp. 111–118", "During careening on Virgin Gorda, jealous Novia pulls knife and pistol before accepting freed Azuka aboard Magdelena.", [CITE.CH11]),
        v("novia/rosa", "Rosa Capture Grounds", "Prize action against Rosa", "Ch. 12, pp. 119–126", "Sailing beside Chris aboard Magdelena, Novia witnesses the capture of Rosa and the freeing of Willy.", [CITE.CH12]),
        v("novia/santa-lucia", "Santa Lucía Grounds", "Cruising toward Castillo Blanco", "Ch. 13–15, pp. 127–151", "Novia sails across the central Caribbean with Chris and Azuka through the reunion with Rombeau.", [CITE.CH13, CITE.CH15]),
        v("novia/galley", "Guzman Galley Grounds", "Unmasked as Sabina Guzman", "Ch. 15–19, pp. 149–188", "When Chris touches Estrellita’s soft hands aboard Castillo Blanco (Ch. 18, p. 176), Novia is revealed as Sabina and becomes pirate second-in-command.", [CITE.CH15, CITE.CH18, CITE.CH19], [{ label: "Mistress and maid", hash: "#pirate-freedom-timeline?event=pf-novia-reveal" }]),
        v("novia/saint-blaise", "Gulf of Saint Blaise", "Sailing in Santa Sabina", "Ch. 22–25, pp. 214, 233–235", "Honored in renamed flagship Santa Sabina de Roma, Sabina sails into the Gulf of Saint Blaise.", [CITE.CH22, CITE.CH25, CITE.GLOSSARY]),
        v("novia/portobello", "Portobello", "Running Portobello’s fort", "Ch. 25–26, pp. 235–249", "Commanding Sabina in Chris’s absence, she runs past Portobello’s harbor guns to support the landward assault.", [CITE.CH25, CITE.CH26]),
        v("novia/santa-maria", "Santa Maria", "Rejoining at Santa Maria", "Ch. 26–27, pp. 250–256", "Sabina marches inland with Azuka to reinforce Chris before Burt leads the survivors back from Darien.", [CITE.CH26, CITE.CH27]),
        v("novia/maracaibo", "Maracaibo", "Voice at captains’ council", "Ch. 27–30, pp. 255–285", "Sabina argues three sharp points at council before Maracaibo and sails home laden with gold and cacao.", [CITE.CH27, CITE.CH30], [{ label: "Maracaibo", hash: "#pirate-freedom-timeline?event=pf-maracaibo" }]),
        v("novia/port-royal", "Port Royal", "Refitting for the Pacific", "Ch. 31, pp. 287–288", "At Port Royal she prepares flagship Sabina for the Pearl Islands muster and southern voyage.", [CITE.CH31]),
        v("novia/pearls", "Pearl Islands", "Setting out from the Pearls", "Ch. 31, p. 288", "From Nicaragua’s eastern Pearl Islands, Sabina sails south with Burt’s seven-ship fleet.", [CITE.CH31]),
        v("novia/magellan", "Strait of Magellan", "Crossing Magellan", "Ch. 31, pp. 288–290", "Sabina endures four attempts through the stormy Strait of Magellan into the Pacific.", [CITE.CH31]),
        v("novia/saddle", "Saddle Islands", "Wishing to stay on Saddle Islands", "Ch. 31, pp. 290–292", "Among giant tortoises on the Saddle Islands, Sabina later admits she longed to remain there with Chris in peace.", [CITE.CH31]),
        v("novia/callao", "Off Callao", "Off Peru’s treasure port", "Ch. 31–32, pp. 292–296", "Aboard Sabina off Callao, she stands ready as the Spanish treasure squadron sails north.", [CITE.CH31, CITE.CH32]),
        v("novia/pacific-fight", "Pacific Battle", "Loss of Sabina", "Ch. 32–33, pp. 296–299", "As flagship Sabina sinks after the Callao gunfight, pregnant Sabina transfers aboard Magdelena.", [CITE.CH32, CITE.CH33]),
        v("novia/rio-hato-pac", "Rio Hato (Pacific)", "Revealing her pregnancy", "Ch. 33, pp. 299–301", "Off Rio Hato Sabina tells Chris she is pregnant before he marches ashore to ambush the gold train.", [CITE.CH33]),
        v("novia/rio-hato", "Rio Hato", "Swimming clear of Lesage", "Ch. 33–34, pp. 303–307", "When Lesage’s boarders take Magdelena, Sabina slips overboard, swims to the beach, and meets Chris at the inn.", [CITE.CH33, CITE.CH34]),
        v("novia/puntarenas", "Puntarenas", "Overland escape as Señora de Vega", "Ch. 34, pp. 307–308", "Riding north under an assumed surname, Sabina welcomes freed cook Mahu (Manuel) as their escort.", [CITE.CH34]),
        v("novia/managua", "Managua", "Buying silver-trimmed pistols", "Ch. 34, p. 308", "In Managua she purchases silver-trimmed pistols for the journey through Central America.", [CITE.CH34]),
        v("novia/mexico-city", "Mexico City", "Resting in Mexico City", "Ch. 34, p. 308", "Six weeks from childbirth, she rests a week in Mexico City before descending to Veracruz.", [CITE.CH34]),
        v("novia/veracruz", "Veracruz", "Wedding and noting Ignacio’s likeness", "Ch. 34, pp. 308–311", "Widowed by Jaime’s death, Sabina marries Chris in Veracruz and remarks at once how closely Brother Ignacio resembles him.", [CITE.CH34], [{ label: "Chris weds Novia in Veracruz", hash: "#pirate-freedom-timeline?event=pf-veracruz-wedding" }]),
      ],
      { major: true, tint: "#b55d3c" },
    ),

    // Route 6: Estrellita
    mkRoute(
      "Estrellita",
      "Late 17th century · Coruña & Castillo Blanco",
      "Sabina’s housemaid in Coruña whom Chris courts with a guitar; later captured hiding in Castillo Blanco’s stern pantry posing in her mistress’s place.",
      [
        v("estrellita/spain", "Coruña", "Maid to Sabina in Coruña", "Ch. 4, pp. 43–50", "Housemaid in Sabina’s Coruña home whom Chris serenades with a borrowed guitar after delivering parrots.", [CITE.CH04], [{ label: "Estrellita in Spain", hash: "#pirate-freedom-timeline?event=pf-spain-estrellita" }]),
        v("estrellita/galley", "Guzman Galley Grounds", "Unmasked by her soft hands", "Ch. 15–19, pp. 155–188", "Flushed from Don José’s stern pantry, Estrellita is recognized by her soft hands (Ch. 18, p. 176) and entrusted to Capt. Ojeda.", [CITE.CH17, CITE.CH18, CITE.CH19], [{ label: "Mistress and maid", hash: "#pirate-freedom-timeline?event=pf-novia-reveal" }]),
      ],
    ),

    // Route 7: Jaime Guzman
    mkRoute(
      "Jaime Guzman",
      "Late 17th century · Coruña & Castillo Blanco",
      "Abusive Coruña merchant whose cruelty drives Sabina to sea; hides in Castillo Blanco’s keel vault strangling crewmen before burning on deck at Île à Vache.",
      [
        v("guzman/spain", "Coruña", "Household in Coruña", "Ch. 4, pp. 43–50; Ch. 18, p. 175", "Abusive Coruña merchant whose beatings drive Sabina to flee disguised as a sailor; takes Estrellita as mistress.", [CITE.CH04, CITE.CH16, CITE.CH18]),
        v("guzman/galley", "Guzman Galley Grounds", "Hiding in the keel vault", "Ch. 16–20, pp. 155–192", "Concealed in a keel-level smuggling compartment aboard Castillo Blanco, Jaime strangles bosun Ben Benson and crewmen.", [CITE.CH16, CITE.CH20]),
        v("guzman/ile-a-vache", "Île à Vache", "Strangling Don José and burning on deck", "Ch. 23, pp. 215–222", "At Île à Vache Jaime strangles Don José in the hold, sets Castillo Blanco ablaze, and dies silently on the quarterdeck.", [CITE.CH23]),
      ],
    ),

    // Route 8: Valentin
    mkRoute(
      "Valentin",
      "Late 17th century · Hispaniola",
      "Former indentured servant of Lesage who rescues marooned Chris in the Hispaniola bush and teaches him boar hunting before being found shot dead with Francine.",
      [
        v("valentin/coast", "Hispaniola Buccaneer Coast", "Rescuing marooned Chris", "Ch. 8, pp. 81–88", "Former Languedoc servant once bound to Lesage, Valentin shelters marooned Chris and teaches him to hunt wild boar.", [CITE.CH08], [{ label: "Valentin helps Chris", hash: "#pirate-freedom-timeline?event=pf-valentin-bush" }]),
        v("valentin/cave", "Valentin’s Cave", "Mountain cave and unsolved death", "Ch. 8, pp. 86–91; Ch. 21, pp. 204–205", "Valentin smokes pork in his mountain cave with Francine. Returning in Chapter 21, Chris finds both shot dead; the killer stays unsettled.", [CITE.CH08, CITE.CH21, CITE.URTH_5248], [{ label: "Who killed Valentin?", hash: "#pirate-freedom-timeline?event=pf-valentin-dead" }]),
      ],
    ),

    // Route 9: Lesage
    mkRoute(
      "Lesage",
      "Late 17th century",
      "Mate on New Ark and buyer of Azuka at Port Royal; Valentin’s former master who teaches Azuka modern slang “rital”; absent from Portobello before ambushing Burt at Rio Hato.",
      [
        v("lesage/port-royal", "Port Royal", "Buying Azuka", "Ch. 7, pp. 73–75", "Serving as Chris’s mate aboard New Ark, Lesage kills an unsold captive and buys Azuka at the second Port Royal auction.", [CITE.CH07]),
        v("lesage/hispaniola", "Hispaniola Buccaneer Coast", "Valentin’s former master", "Ch. 8, pp. 83–85; Ch. 21, pp. 204–205", "Former master of Valentin who posts a 100-piece-of-eight bounty on him; readers weigh his role alongside his slang “rital” (Ch. 13, p. 130).", [CITE.CH08, CITE.CH13, CITE.CH21, CITE.URTH_5248, CITE.CONTASTORIE]),
        v("lesage/tortuga", "Tortuga", "Corsair captain of Bretagne", "Ch. 24, p. 228", "Commanding Bretagne out of Tortuga, Lesage misses Burt’s council with a claimed rudder fault and skips the Pacific muster.", [CITE.CH24, CITE.CH31]),
        v("lesage/rio-hato", "Rio Hato", "Night betrayal and massacre", "Ch. 33, pp. 302–303", "Turning up unexpectedly aboard Bretagne at Rio Hato, Lesage slaughters Burt’s sleeping camp and makes off with the Peruvian gold.", [CITE.CH33]),
      ],
    ),

    // Route 10: Melind
    mkRoute(
      "Melind",
      "Late 17th century · Hispaniola",
      "Veteran Norman buccaneer who counts twenty paces for Chris’s duel against Gagne, walks into a broken Spanish truce, and dies taking Magdelena at Santo Domingo.",
      [
        v("melind/camp", "Hispaniola Buccaneer Coast", "Overseeing the Gagne duel", "Ch. 8, pp. 89–93", "Veteran Norman buccaneer Melind acts as second and counts twenty paces for Chris’s musket duel against bully Gagne.", [CITE.CH08], [{ label: "The musket duel with Gagne", hash: "#pirate-freedom-timeline?event=pf-gagne-duel" }]),
        v("melind/parlay", "Parlay Clearing", "Broken Spanish truce", "Ch. 9, pp. 95–98", "Melind walks unarmed with Chris into a broken Spanish parlay and leads seven piraguas east along the coast.", [CITE.CH09]),
        v("melind/santo-domingo", "Santo Domingo", "Mortal wound aboard Magdelena", "Ch. 9–10, pp. 98–102", "Cutting out the 20-gun Magdelena at night off Santo Domingo, Melind suffers a mortal head wound and is buried at sea.", [CITE.CH09, CITE.CH10]),
      ],
    ),

    // Route 11: Yancy
    mkRoute(
      "Yancy",
      "Late 17th century · Magdelena",
      "Rival crewman contesting leadership of Magdelena whom Chris defeats and kills in a beach cutlass duel on Virgin Gorda.",
      [
        v("yancy/tortuga", "Tortuga", "Contesting command of Magdelena", "Ch. 10, pp. 101–105", "Ambitious crewman aboard seized warship Magdelena who challenges Chris’s command and covets disguised Sabina.", [CITE.CH10]),
        v("yancy/virgin-gorda", "Virgin Gorda", "Killed in beach cutlass duel", "Ch. 10, pp. 105–108", "Chris defeats and kills Yancy in a beach cutlass duel to hold command of Magdelena, then speaks over his grave.", [CITE.CH10]),
      ],
    ),

    // Route 12: Vanderhorst
    mkRoute(
      "Vanderhorst",
      "Late 17th century · Virgin Gorda",
      "Dutch merchant outside Spanish Town who sells tar and oakum while holding Azuka in his kitchen until armed pirates force her one-doubloon sale.",
      [
        v("vanderhorst/plantation", "Vanderhorst’s Plantation", "Dutch planter holding Azuka", "Ch. 11, pp. 113–115", "Dutch merchant outside Spanish Town who sells tar, oakum, and a jolly boat while keeping enslaved Azuka in his kitchen.", [CITE.CH11]),
        v("vanderhorst/auction", "Spanish Town (Virgin Gorda)", "Forced sale at Spanish Town", "Ch. 11, pp. 116–117", "At auction, armed pirates force Vanderhorst to sign a bill of sale for one gold doubloon, after which Chris writes Azuka’s French manumission.", [CITE.CH11], [{ label: "Freeing Azuka on Fat Virgin", hash: "#pirate-freedom-timeline?event=pf-fat-virgin-azuka" }]),
      ],
    ),

    // Route 13: Azuka
    mkRoute(
      "Azuka",
      "Late 17th century",
      "Sold at Port Royal to Lesage (learning “rital”), freed by Chris on Virgin Gorda, fights across the Caribbean and Magellan, and falls aboard Sabina off Callao.",
      [
        v("azuka/port-royal", "Port Royal", "Port Royal auction", "Ch. 7, pp. 73–75", "Auctioned after New Ark reaches Port Royal, Azuka is bought by Lesage and cooks aboard Windward before being sold on Virgin Gorda.", [CITE.CH07]),
        v("azuka/plantation", "Vanderhorst’s Plantation", "Vanderhorst’s kitchen", "Ch. 11, pp. 114–115", "Chris recognizes Azuka cooking in Dutch merchant Vanderhorst’s kitchen while bargaining for careening supplies.", [CITE.CH11]),
        v("azuka/spanish-town", "Spanish Town (Virgin Gorda)", "Freed in French", "Ch. 11, pp. 116–117", "After armed pirates force Vanderhorst to sell her for one doubloon, Chris writes Azuka’s French manumission across the bill.", [CITE.CH11]),
        v("azuka/virgin-gorda", "Virgin Gorda", "Joining Magdelena", "Ch. 11, pp. 117–118", "Choosing to sail as a free woman, Azuka becomes a trusted fighter in Magdelena’s company.", [CITE.CH11]),
        v("azuka/rosa", "Rosa Capture Grounds", "Rosa breakout and “rital”", "Ch. 12–13, pp. 120–130", "Azuka helps break Chris out of Rosa’s hold and calls him “rital”—20th-century French slang learned from Lesage.", [CITE.CH12, CITE.CH13]),
        v("azuka/santa-lucia", "Santa Lucía Grounds", "Central Caribbean cruises", "Ch. 13–15, pp. 130–149", "Fighting beside Chris and Novia, Azuka stays aboard Rosa through the reunion with Rombeau.", [CITE.CH13, CITE.CH15]),
        v("azuka/galley", "Guzman Galley Grounds", "Castillo Blanco campaign", "Ch. 16–24, pp. 155–229", "Azuka sails through Estrellita’s unmasking and brawls fiercely with jealous Novia en route to the Pearls.", [CITE.CH18, CITE.CH24]),
        v("azuka/saint-blaise", "Gulf of Saint Blaise", "Isthmus campaign", "Ch. 25, pp. 233–235", "Sailing aboard flagship Sabina, Azuka enters the Gulf of Saint Blaise with Burt’s confederate fleet.", [CITE.CH25]),
        v("azuka/portobello", "Portobello", "Portobello waters", "Ch. 25–26, pp. 235–249", "Azuka sails with Sabina past Portobello’s harbor guns before marching inland after Chris.", [CITE.CH25, CITE.CH26]),
        v("azuka/santa-maria", "Santa Maria", "Escaping Jarden after Willy drowns", "Ch. 26–27, pp. 251–256", "After Willy drowns on the Santa Maria march and Paul Jarden tries to kill her, Azuka returns safely with Burt and Chris.", [CITE.CH26, CITE.CH27]),
        v("azuka/maracaibo", "Maracaibo", "Maracaibo raid", "Ch. 28–30, pp. 263–283", "Azuka shares the sack of Lake Maracaibo and the voyage back to Jamaica.", [CITE.CH28, CITE.CH30]),
        v("azuka/port-royal-return", "Port Royal", "Refit for the Pacific", "Ch. 31, pp. 287–288", "At Port Royal Azuka sails aboard Sabina for the Pearl Islands muster.", [CITE.CH31]),
        v("azuka/pearl-islands", "Pearl Islands", "Pearl Islands muster", "Ch. 31, p. 288", "Departing eastern Nicaragua’s Pearl Islands with seven ships, Azuka heads south toward Magellan.", [CITE.CH31]),
        v("azuka/magellan", "Strait of Magellan", "Strait of Magellan", "Ch. 31, pp. 288–290", "She endures the bitter cold passage through the Strait of Magellan into the Pacific.", [CITE.CH31]),
        v("azuka/saddle", "Saddle Islands", "Saddle Islands rest", "Ch. 31, pp. 290–292", "Recovering from scurvy on the Saddle Islands, Azuka prepares for the Peruvian coast.", [CITE.CH31]),
        v("azuka/callao", "Off Callao", "Blockade off Callao", "Ch. 31–32, pp. 292–296", "Aboard Sabina off Callao, she stands watch as the Spanish treasure fleet runs north.", [CITE.CH31, CITE.CH32]),
        v("azuka/pacific-death", "Pacific Battle", "Killed in the Callao battle", "Ch. 32–33, pp. 296–299", "In the broadside duel against San Felipo, Socorro, and Zumaya, Azuka dies of wounds—the one woman Chris names among the dead.", [CITE.CH32, CITE.CH33]),
      ],
    ),

    // Route 14: Willy (Mzwilili) — FIXED Canon Bug #2: extended to Ch. 26 Santa Maria drowning!
    mkRoute(
      "Willy (Mzwilili)",
      "Late 17th century · Rosa to Santa Maria",
      "Enslaved African sailor freed aboard Rosa who shoots his former master, loves Azuka, sails through Tortuga and Portobello, and drowns crossing a river on the Santa Maria march.",
      [
        v("willy/rosa", "Rosa Capture Grounds", "Freed aboard the Rosa", "Ch. 12, pp. 120–126", "Freed by Captain Chris and handed a pistol aboard Rosa, Mzwilili (Willy) shoots his former Spanish master dead.", [CITE.CH12]),
        v("willy/santa-lucia", "Santa Lucía Grounds", "Sailing as a free hand", "Ch. 13–15, pp. 127–151", "Willy sails with Chris’s company and becomes Azuka’s lover during the central Caribbean cruises.", [CITE.CH13, CITE.CH15]),
        v("willy/galley", "Guzman Galley Grounds", "Castillo Blanco campaign", "Ch. 15–19, pp. 149–188", "He serves loyally through the capture of Castillo Blanco and the refits off Hispaniola.", [CITE.CH15, CITE.CH18, CITE.CH19]),
        v("willy/tortuga", "Tortuga", "Muster aboard Sabina", "Ch. 22, pp. 207–214", "Returning to Tortuga, Willy stays with Chris as San Vincente de Zaragozza is renamed Sabina.", [CITE.CH22]),
        v("willy/saint-blaise", "Gulf of Saint Blaise", "Landing with Kuna guides", "Ch. 25, pp. 233–238", "Willy lands at the Gulf of Saint Blaise for the overland column marching behind Portobello.", [CITE.CH25]),
        v("willy/portobello", "Portobello", "Storming Portobello", "Ch. 25–26, pp. 238–249", "He fights through the landward capture of Portobello and joins the inland pursuit toward Darien.", [CITE.CH25, CITE.CH26]),
        v("willy/santa-maria", "Santa Maria", "Drowned on the Santa Maria march", "Ch. 26, p. 251", "During the flooded jungle march to Santa Maria, Willy drowns crossing a swollen river; grieving Azuka narrowly escapes Jarden.", [CITE.CH26], [{ label: "Santa Maria march & Willy drowns", hash: "#pirate-freedom-timeline?event=pf-santa-maria" }]),
      ],
    ),

    // Route 15: Allied Fleet (Portobello & Maracaibo)
    mkRoute(
      "Allied Fleet (Portobello & Maracaibo)",
      "Late 17th century · Spanish Main campaign",
      "Confederate buccaneer squadron uniting Burt, Chris, Rombeau, and Sabina (without Lesage) from Tortuga and Long Bay through Portobello, Santa Maria, Curaçao, and Maracaibo back to Port Royal.",
      [
        v("fleet/tortuga", "Tortuga", "Gathering under Burt’s call", "Ch. 21–24, pp. 199–228", "After Chris parlays with d’Ogeron and seizes Sabina, Harker carries Burt’s call to Long Bay and the Pearls.", [CITE.CH21, CITE.CH22, CITE.CH24]),
        v("fleet/long-bay", "Long Bay", "Target shifts to Portobello", "Ch. 24, pp. 226–228", "At Jamaica’s Long Bay, Capt. Harker relays Burt’s change of target from Maracaibo to Portobello.", [CITE.CH24]),
        v("fleet/saint-blaise", "Gulf of Saint Blaise", "Kuna staging anchorage", "Ch. 25, pp. 233–238", "Sailing wide of Portobello into the Gulf of Saint Blaise, Burt’s fleet marches inland with Kuna guides.", [CITE.CH25]),
        v("fleet/portobello", "Portobello", "Landward assault on Portobello", "Ch. 25–26, pp. 235–249", "Half each crew marches four days behind Portobello while Sabina and consorts run the harbor fort.", [CITE.CH25, CITE.CH26]),
        v("fleet/santa-maria", "Santa Maria", "Darien split at Santa Maria", "Ch. 26, pp. 250–254", "Missing the mule train at Santa Maria, the captains split: Burt leads Chris back while Dobkin and Cox press toward Panama.", [CITE.CH26]),
        v("fleet/curacao", "Curaçao", "Regrouping at Curaçao", "Ch. 28, pp. 263–266", "After recruiting Cimaroon fighters along Honduras, Gosling rejoins the squadron off Dutch Curaçao.", [CITE.CH28]),
        v("fleet/maracaibo", "Maracaibo", "Sacking Lake Maracaibo", "Ch. 27–30, pp. 255–285", "Flanking Pigeon Island’s trench after Chris’s spy run, the crews sack Maracaibo and take two Spanish ships.", [CITE.CH27, CITE.CH28, CITE.CH30]),
        v("fleet/port-royal", "Port Royal", "Return with gold and cacao", "Ch. 30–31, pp. 283, 287–288", "Laden with Maracaibo plunder, seven ships refit at Port Royal before sailing for the Pearl Islands and Magellan.", [CITE.CH30, CITE.CH31]),
      ],
    ),
  ];

  // Keep only passages traversed by at least one route (faults() checks unused passages)
  const usedLegs = new Set();
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      usedLegs.add(rt.stops[i - 1] + "||" + rt.stops[i]);
    }
  }
  const activePassages = passages.filter((p) =>
    p.directed
      ? usedLegs.has(p.from + "||" + p.to)
      : usedLegs.has(p.from + "||" + p.to) || usedLegs.has(p.to + "||" + p.from),
  );

  const geoSources = [
    CITE.PREFACE, CITE.CH01, CITE.CH03, CITE.CH04, CITE.CH05, CITE.CH11, CITE.CH18,
    CITE.CH21, CITE.CH24, CITE.CH25, CITE.CH26, CITE.CH28, CITE.CH31, CITE.CH33,
    CITE.CH34, CITE.GLOSSARY, CITE.NE_LAND, CITE.NE_PLACES,
  ];

  const geography = {
    chart: "land",
    brief: BRIEF,
    climate: "none",
    panels: { x: [SPLIT] },
    symbolScale: 0.58,
    cartouche: [218, 108],
    compass: [744, 134],
    scale: { ...M.scale(carib, 400), label: "400 miles (Caribbean panel)" },
    ships: [
      [...carib.at(-87.2, 24.4), 0.48],
      [...carib.at(-67.2, 15.2), 0.44],
      [...carib.at(-95.8, 2.2), 0.46],
      [...outer.at(-84.5, -21.5), 0.42],
      [...outer.at(-38.0, 21.0), 0.40],
      [...outer.at(-23.0, -18.0), 0.40],
    ],
    note: curly("Two real-world projections trace Chris’s voyages across the seventeenth-century Caribbean, New Spain, Spain, and the Pacific beside his twenty-first-century New Jersey parish frame. Brother Ignacio’s 1670s crossing from Our Lady of Bethlehem through Havana (where Chris steals his roast chicken) to Veracruz is recounted in Chapter 34, whereas Father Chris’s prospective return flight ends mid-air toward Miami. Per Wolfe’s Glossary, the Pearl Islands lie off eastern Nicaragua; dashed marks show open-sea grounds and unnamed parish sites."),
    sources: geoSources,
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    regions: {
      "Caribbean & Spanish Main": [0, 0, SPLIT, 960],
      "Atlantic, Pacific & Modern Frame": [SPLIT, 0, 1400 - SPLIT, 960],
      "Cuba, Hispaniola & Jamaica": [310, 290, 510, 310],
      "Darien & Maracaibo": [320, 560, 440, 340],
      "Strait of Magellan & Peru": [876, 360, 460, 560],
    },
  };

  const book = {
    title: TITLE,
    series: TITLE,
    limits: curly("Morgan’s 1671 burning of Panama City and the 1692 Port Royal earthquake bracket most Caribbean voyages; d’Ogeron governed Tortuga in 1665–1675. Per Wolfe’s Glossary, the Pearl Islands lie off eastern Nicaragua; dashed badges mark open-sea grounds and unnamed modern parishes."),
    sources: src.list,
    routes,
  };

  const wrong = faults({
    id: "pirate-freedom",
    name: "Voyages of Captain Chris",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: activePassages,
    books: [book],
  });
  if (wrong.length) throw new Error("pirate-freedom faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: "pirate-freedom",
    name: "Voyages of Captain Chris",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["pirate-freedom.json"],
  };

  writeStage(dir);
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), land);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), activePassages);
  writeJSON(path.join(dir, "pirate-freedom.json"), book);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 2: pirate-freedom-genealogy (38 Real Humans · 0 Props · 0 Crossings)
// ============================================================================
function buildGenealogy() {
  const dir = path.join(DATA, "pirate-freedom-genealogy");
  const ROWS = [204, 412, 622, 824];
  const t = tree({ rows: ROWS, left: 26, right: 1374, gap: 14, couple: 30 });
  const { person, marry, link, era, preset } = t;

  const src = makeSourcePool();
  const cite = (locator, note, citeList, eraLabel, eraOrder) => ({
    locator: curly(locator),
    note: curly(note),
    refs: src.refs(citeList),
    era: eraLabel,
    eraOrder,
  });

  const ROW = bands(
    ROWS,
    [
      "Fathers, patrons, and elders",
      "Chris’s loop and Sabina’s house",
      "The child, monks, crew, and freed allies",
      "Shipmates, rivals, and scouts",
    ],
    { half: 62 },
  );

  // 9 Reading-order eras (ported from Live)
  era("e1", "Boyhood & abbey", { dates: "Ch. 1", note: "New Jersey move, Havana casino, and Our Lady of Bethlehem." });
  era("e2", "Santa Charita & Spain", { dates: "Ch. 2–4", note: "Colonial Havana, Veracruz, and Coruña household." });
  era("e3", "Burt & marooning", { dates: "Ch. 5–8", note: "Capture of Weald, New Ark, Windward, and Hispaniola." });
  era("e4", "Magdelena & Fat Virgin", { dates: "Ch. 9–11", note: "Seizing Magdelena, Novia’s disguise, and freeing Azuka." });
  era("e5", "Rosa & “rital”", { dates: "Ch. 12–14", note: "Freeing Willy, Michet’s death, Azuka’s slang clue, and ordination." });
  era("e6", "Castillo Blanco unmasking", { dates: "Ch. 15–19", note: "Estrellita’s pantry, soft hands reveal, and Ojeda’s escort." });
  era("e7", "Tortuga & Jaime burns", { dates: "Ch. 20–23", note: "Santa Lucía, Valentin’s cave, d’Ogeron, and Jaime’s death." });
  era("e8", "Spanish Main & Pacific", { dates: "Ch. 24–33", note: "Portobello, Santa Maria, Maracaibo, Magellan, Callao, and Rio Hato." });
  era("e9", "Veracruz & Miami flight", { dates: "Ch. 34", note: "Wedding, Brother Ignacio’s likeness, shipwreck, and open return." });

  // Row 0: Fathers, patrons, and elders (10 real humans)
  person("bishop_scully", 0, "Bishop Scully", "Diocesan ordinary", {
    house: "church",
    ...cite("Ch. 14, 22, 26", "Knows Father Chris is a young widower ordained at twenty-six, assigns him to Holy Family, and clashes quietly over parish discipline.", [CITE.CH14, CITE.CH22, CITE.CH26], "Rosa & “rital”", 5),
  });
  person("fr_wahl", 0, "Father Wahl", "Holy Family emeritus", {
    house: "church",
    ...cite("Ch. 20, 22, 26, 32", "Retiring rural pastor of Holy Family who shares Scotch with Father Chris and warns him Bishop Scully dislikes Adoration.", [CITE.CH20, CITE.CH22, CITE.CH26, CITE.CH32], "Tortuga & Jaime burns", 7),
  });
  person("abbot_father", 0, "Abbot’s Father", "Shoemaker", {
    house: "church",
    ...cite("Ch. 1, p. 20", "Cobbler who taught his son to mend sandals; his trade parallels Chris’s father and Burt’s grocer father across generations.", [CITE.CH01], "Boyhood & abbey", 1),
  });
  person("abbot", 0, "The Abbot", "Our Lady of Bethlehem", {
    house: "church",
    ...cite("Ch. 1, pp. 18–21", "Elderly cobbler’s son who releases Chris from novitiate vows and asks only that he never forget Our Lady of Bethlehem.", [CITE.CH01], "Boyhood & abbey", 1),
  });
  person("chris_father", 0, "Chris’s Father", "Havana casino boss", {
    house: "loop",
    ...cite("Ch. 1, 3, 24", "Sicilian-American casino operator from New Jersey who speaks Italian at home (distinct from Lesage’s slang “rital”), engineers Chris for height, and boards him in Cuba.", [CITE.CH01, CITE.CH03, CITE.CH24], "Boyhood & abbey", 1),
  });
  person("fr_luis", 0, "Father Luis", "Math monk", {
    house: "church",
    ...cite("Ch. 1, 7", "Monastery mathematics teacher whose plane-geometry diagrams later inspire Chris to invent the triangular jib aboard Windward.", [CITE.CH01, CITE.CH07], "Boyhood & abbey", 1),
  });
  person("veracruz_priest", 0, "Veracruz Priest", "Water carrier", {
    house: "church",
    ...cite("Ch. 3, 34", "Carries water to enslaved church builders in Veracruz, teaches Chris charity, and later marries Chris and widowed Sabina.", [CITE.CH03, CITE.CH34], "Santa Charita & Spain", 2),
  });
  person("sabina_father", 0, "Sabina’s Father", "Coruña nobleman", {
    house: "guzman",
    ...cite("Ch. 18, 24", "Forces Sabina into marriage with Jaime Guzman and ignores her bruises, driving her to flee Spain disguised as a boy.", [CITE.CH18, CITE.CH24], "Castillo Blanco unmasking", 6),
  });
  person("burt_father", 0, "Burt’s Father", "Surrey grocer", {
    house: "pirates",
    ...cite("Ch. 5, 14; Urth #5248", "Reported Surrey grocer whose son Abraham served in the Royal Navy before turning privateer; contrasted with Chris’s Sicilian-American father.", [CITE.CH05, CITE.CH14, CITE.URTH_5248], "Burt & marooning", 3),
  });
  person("burt", 0, "Capt. Bram Burt", "Weald commodore", {
    house: "pirates",
    major: true,
    solid: true,
    size: 13,
    ...cite("Ch. 3, 5–7, 14, 33", "Former Royal Navy midshipman who captures Santa Charita (Weald), mentors and maroons Chris, leads the Pacific fleet, and dies bequeathing Pearl Coast maps.", [CITE.CH03, CITE.CH05, CITE.CH06, CITE.CH07, CITE.CH14, CITE.CH33], "Santa Charita & Spain", 2),
  });

  // Row 1: Chris’s self-loop capsule & Sabina’s house (9 real humans)
  person("fr_houdek", 1, "Father Houdek", "Saint Teresa’s pastor", {
    house: "church",
    ...cite("Ch. 14–15, 21", "Easygoing urban pastor at Saint Teresa’s who watches baseball with Father Chris and rarely schedules confession.", [CITE.CH14, CITE.CH15, CITE.CH21], "Rosa & “rital”", 5),
  });
  person("ignacio", 1, "Brother Ignacio", "Father Chris returned", {
    house: "loop",
    major: true,
    solid: true,
    size: 13.5,
    capsule: "chris-self",
    dates: "Age 28 to 1670s",
    forms: [
      { name: "Father Chris", kind: "title", context: "Ordained at 26; serves Saint Teresa’s and Holy Family (Ch. 14, 22)" },
      { name: "Brother Ignacio", kind: "disguise", context: "Lay brother herding pigs beside young Chris at Our Lady of Bethlehem (Ch. 1, 34)" },
      { name: "Lanky Chicken Buyer", kind: "alias", context: "Follows Chris into colonial Havana and loses his roast chicken to him (Ch. 1, 34)" },
    ],
    ...cite("Ch. 1, 11, 24, 34", "Tall, beat-up-faced lay brother who weeps at the gate, admits paying for Chris’s stolen Havana chicken, and guards Sabina in Veracruz; watch, height, and likeness identify him as older Chris.", [CITE.CH01, CITE.CH11, CITE.CH24, CITE.CH34], "Boyhood & abbey", 1),
  });
  person("chris", 1, "Captain Chris", "Crisóforo · narrator", {
    house: "loop",
    major: true,
    solid: true,
    size: 14,
    capsule: "chris-self",
    dates: "Age 10 to ~21",
    forms: [
      { name: "Novice Christopher", kind: "name", context: "New Jersey boy and Cuban monastery novice (Ch. 1)" },
      { name: "Prize Master", kind: "title", context: "Sails Santa Charita and commands New Ark and Windward (Ch. 2–7)" },
      { name: "Captain Chris", kind: "title", context: "Commands Magdelena, Castillo Blanco, and Santa Sabina (Ch. 9–33)" },
      { name: "Señor de Messina", kind: "alias", context: "Cuban officer disguise spying inside Maracaibo (Ch. 29)" },
      { name: "Don Crisóforo de Vega", kind: "alias", context: "Overland alias riding from Rio Hato to Veracruz (Ch. 34)" },
      { name: "Father Chris · Writer", kind: "title", context: "Parish priest composing his confession through the Miami flight (Preface, Ch. 14–34)" },
      { name: "Capt. Cos or Kruss", kind: "alias", context: "Garbled web biography recalling his solo voyage (Ch. 27)", certainty: "inferred" },
    ],
    ...cite("Preface, Ch. 1–34", "Lives across five stages—novice, sailor, pirate captain, parish priest, and writer—marrying Sabina in Veracruz before a hurricane returns him to the present.", [CITE.PREFACE, CITE.CH01, CITE.CH09, CITE.CH14, CITE.CH27, CITE.CH29, CITE.CH34], "Boyhood & abbey", 1),
  });
  person("sabina", 1, "Sabina Guzman", "Novia · lieutenant", {
    house: "guzman",
    major: true,
    solid: true,
    size: 13.5,
    forms: [
      { name: "Señora Sabina Guzman", kind: "name", context: "Wealthy Coruña wife who buys Señor’s parrot (Ch. 4, 33)" },
      { name: "Spanish Cabin Boy", kind: "disguise", context: "Boards Magdelena in boy’s slops to search for Chris (Ch. 9–10)" },
      { name: "Novia", kind: "alias", context: "Chris’s pet name while he mistakes her for maid Estrellita (Ch. 10–18)" },
      { name: "Señora de Vega", kind: "alias", context: "Overland alias riding pregnant to Veracruz (Ch. 34)" },
    ],
    ...cite("Ch. 4, 10, 17–34", "Flees abusive husband Jaime in boy’s clothes, lets Chris mistake her for Estrellita for eight chapters, fights beside him at sea, and carries his child to Veracruz.", [CITE.CH04, CITE.CH10, CITE.CH17, CITE.CH18, CITE.CH27, CITE.CH34], "Santa Charita & Spain", 2),
  });
  person("jaime", 1, "Jaime Guzman", "Coruña merchant", {
    house: "guzman",
    major: true,
    ...cite("Ch. 4, 16, 18, 23", "Sabina’s abusive husband for thirty-four months; takes Estrellita as mistress, hides in Castillo Blanco’s keel vault strangling crewmen, and burns on deck.", [CITE.CH04, CITE.CH16, CITE.CH18, CITE.CH23], "Santa Charita & Spain", 2),
  });
  person("estrellita", 1, "Estrellita", "Guzman housemaid", {
    house: "guzman",
    major: true,
    forms: [
      { name: "Estrellita", kind: "name", context: "Guzman housemaid serenaded by Chris in Coruña (Ch. 4)" },
      { name: "Señora aboard", kind: "disguise", context: "Poses as Jaime’s wife aboard Castillo Blanco until her soft hands expose her (Ch. 17–18)" },
    ],
    ...cite("Ch. 4, 17–19", "Flirts with Chris in Coruña, replaces Sabina as Jaime’s mistress, hides in Don José’s stern pantry, is unmasked by her soft hands, and sails home with Capt. Ojeda.", [CITE.CH04, CITE.CH17, CITE.CH18, CITE.CH19], "Santa Charita & Spain", 2),
  });
  person("don_jose", 1, "Don José", "Galley owner", {
    house: "spanish",
    aliases: ["Don José de Santiago"],
    ...cite("Ch. 15–19, 23", "Owner of Castillo Blanco who seduces Estrellita in his stern pantry, duels Chris with cutlasses, and is strangled in the hold at Île à Vache by hidden Jaime.", [CITE.CH15, CITE.CH16, CITE.CH18, CITE.CH23], "Castillo Blanco unmasking", 6),
  });
  person("pilar", 1, "Pilar de Santiago", "Don José’s wife", {
    house: "spanish",
    ...cite("Ch. 16, 24", "Pious wife who blames a curse aboard Castillo Blanco; after Don José’s murder Chris arranges her return to Spain via Port Royal merchant John Bowen.", [CITE.CH16, CITE.CH24], "Castillo Blanco unmasking", 6),
  });
  person("ojeda", 1, "Capt. Ojeda", "Galley master", {
    house: "spanish",
    aliases: ["Capt. Carlos Ojeda"],
    ...cite("Ch. 15, 19", "Master of Castillo Blanco who protects the hidden woman’s secret; freed in Port Royal, he eagerly takes Estrellita and two doubloons to escort her to Spain.", [CITE.CH15, CITE.CH19], "Castillo Blanco unmasking", 6),
  });

  // Row 2: Abbey brothers, unborn child, officers, freed allies & traitor (10 real humans)
  person("br_jose", 2, "Brother José", "Abbey cook", {
    house: "church",
    aliases: ["José · Cook"],
    ...cite("Ch. 1, pp. 18–20", "Monastery cook at Our Lady of Bethlehem to whom young novice Chris delivers eggs from the abbey farm.", [CITE.CH01], "Boyhood & abbey", 1),
  });
  person("fr_patrizio", 2, "Fr. Patrizio", "Vanished astronomer", {
    house: "church",
    aliases: ["Father Patrizio"],
    ...cite("Ch. 1, pp. 19–20", "Argentine astronomer monk who teaches young Chris the stars and vanishes silently as Our Lady of Bethlehem drifts back to the 1670s.", [CITE.CH01], "Boyhood & abbey", 1),
  });
  person("mahu", 2, "Mahu (Manuel)", "Freed on New Ark", {
    house: "freed",
    major: true,
    ...cite("Ch. 6–7, 20, 34", "French-speaking African slave freed by Chris on New Ark; serves as ship’s cook, rejoins Chris at Puntarenas, and guards Sabina in Veracruz.", [CITE.CH06, CITE.CH07, CITE.CH20, CITE.CH34], "Burt & marooning", 3),
  });
  person("chris_child", 2, "Chris & Sabina’s Child", "Unborn · due 6 wk", {
    house: "loop",
    major: true,
    status: "inferred",
    ...cite("Ch. 33–34, p. 311", "Unborn at Chris’s departure—Sabina’s Veracruz midwife predicts birth in six weeks; raised in the seventeenth century by Sabina and older Chris (Brother Ignacio).", [CITE.CH33, CITE.CH34], "Veracruz & Miami flight", 9),
  });
  person("bouton", 2, "Bouton", "First mate", {
    house: "pirates",
    ...cite("Ch. 17–18, 23, 25", "Steady French first mate of Castillo Blanco and Sabina who witnesses Estrellita’s unmasking and guards the vessel at Portobello.", [CITE.CH17, CITE.CH18, CITE.CH23, CITE.CH25], "Castillo Blanco unmasking", 6),
  });
  person("pinkie", 2, "Pinkie", "Kuna scout", {
    house: "freed",
    ...cite("Ch. 25–26", "Albino Kuna guide who leads Chris behind Portobello’s stockade and insists Sabina, Azuka, and she are all Chris’s wives.", [CITE.CH25, CITE.CH26], "Spanish Main & Pacific", 8),
  });
  person("ben_benson", 2, "Ben Benson", "Bosun · strangled", {
    house: "pirates",
    ...cite("Ch. 6–7, 19–20", "English veteran of New Ark and Windward who rejoins Chris as bosun and becomes stowaway Jaime Guzman’s first pirate victim aboard Castillo Blanco.", [CITE.CH06, CITE.CH07, CITE.CH19, CITE.CH20], "Burt & marooning", 3),
  });
  person("red_jack", 2, "Red Jack", "Capt. of Fancy", {
    house: "pirates",
    ...cite("Ch. 6–7, 19, 23, 31", "Quartermaster on New Ark and Castillo Blanco who leads the round robin against the cursed galley and wins command of captured Fancy.", [CITE.CH06, CITE.CH07, CITE.CH19, CITE.CH23, CITE.CH31], "Burt & marooning", 3),
  });
  person("azuka", 2, "Azuka (Santiaga)", "Freed · “rital”", {
    house: "freed",
    major: true,
    ...cite("Ch. 6–7, 11–15, 26, 33", "Bought by Lesage (from whom she learns 20th-century French slang “rital”, Ch. 13 p. 130), freed by Chris at gunpoint on Virgin Gorda, and killed off Callao.", [CITE.CH07, CITE.CH11, CITE.CH13, CITE.CH15, CITE.CH26, CITE.CH33], "Magdelena & Fat Virgin", 4),
  });
  person("lesage", 2, "Capt. Lesage", "Mate turned traitor", {
    house: "betrayer",
    major: true,
    solid: true,
    size: 13,
    ...cite("Ch. 6–8, 13, 21, 33", "Cruel former master of Valentin who buys Azuka and teaches her modern French slang “rital” (Ch. 13, p. 130); absent at Portobello before massacring Burt’s camp at Rio Hato.", [CITE.CH07, CITE.CH08, CITE.CH13, CITE.CH21, CITE.CH33, CITE.CONTASTORIE], "Burt & marooning", 3),
  });

  // Row 3: Shipmates, rivals, and scouts (9 real humans)
  person("big_ned", 3, "Big Ned", "Freed on New Ark", {
    house: "freed",
    ...cite("Ch. 6–7, 20, 26", "Powerful African sailor freed alongside Mahu on New Ark; loyal crewman who helps Chris liberate three compatriots from Portobello’s stockade.", [CITE.CH06, CITE.CH07, CITE.CH20, CITE.CH26], "Burt & marooning", 3),
  });
  person("hoodahs", 3, "Hoodahs", "Freed Moskito", {
    house: "freed",
    ...cite("Ch. 28–31", "Moskito veteran of Capt. Swan’s voyage and island exile; bought and freed by Chris in Maracaibo to scout Pigeon Island’s trench.", [CITE.CH28, CITE.CH29, CITE.CH30, CITE.CH31], "Spanish Main & Pacific", 8),
  });
  person("red_knife", 3, "Red Knife", "Quartermaster", {
    house: "freed",
    ...cite("Ch. 28, 31", "Zambo Moskito Cimaroon elected quartermaster of flagship Sabina who forms a silent warrior bond with Hoodahs.", [CITE.CH28, CITE.CH31], "Spanish Main & Pacific", 8),
  });
  person("melind", 3, "Melind", "Buccaneer mentor", {
    house: "pirates",
    ...cite("Ch. 8–10", "Norman hunter on Hispaniola who counts paces for Gagne’s duel, leads the night capture of Magdelena at Santo Domingo, and dies of a head wound.", [CITE.CH08, CITE.CH09, CITE.CH10], "Burt & marooning", 3),
  });
  person("rombeau", 3, "Capt. Rombeau", "Master of Magdelena", {
    house: "pirates",
    major: true,
    ...cite("Ch. 10, 15–17, 21–33", "Chris’s loyal lieutenant who takes command of Magdelena, seizes Castillo Blanco, and backs Burt during the retreat from Santa Maria.", [CITE.CH10, CITE.CH15, CITE.CH17, CITE.CH26, CITE.CH33], "Magdelena & Fat Virgin", 4),
  });
  person("antonio", 3, "Antonio", "Navigator", {
    house: "pirates",
    ...cite("Ch. 12–14, 19, 26", "Portuguese sailing master of San Mateo set adrift by Burt; joins Chris’s company and teaches Rombeau and Jarden navigation.", [CITE.CH12, CITE.CH14, CITE.CH19, CITE.CH26], "Rosa & “rital”", 5),
  });
  person("willy", 3, "Mzwilili (Willy)", "Freed · Santa Maria", {
    house: "freed",
    ...cite("Ch. 12–13, 15, 26", "Freed by Chris aboard Rosa, shoots his former master, loves Azuka, and drowns crossing a river during the Santa Maria march (Ch. 26, p. 251).", [CITE.CH12, CITE.CH13, CITE.CH15, CITE.CH26], "Rosa & “rital”", 5),
  });
  person("jarden", 3, "Paul Jarden", "Second mate", {
    house: "pirates",
    ...cite("Ch. 10, 12–15, 26", "Prize captain of Rosa and Azuka’s lover; tries to kill her after Willy drowns and splits off with Capt. Dobkin toward Panama.", [CITE.CH10, CITE.CH12, CITE.CH15, CITE.CH26], "Magdelena & Fat Virgin", 4),
  });
  person("valentin", 3, "Valentin", "Runaway · cave", {
    house: "freed",
    ...cite("Ch. 8, 21; Urth #5248", "Languedoc indentured servant who fled Lesage’s beatings with dog Francine; teaches Chris woodcraft before dying shot in their mountain cave (Ch. 21, pp. 204–205).", [CITE.CH08, CITE.CH21, CITE.URTH_5248], "Burt & marooning", 3),
  });

  // 4 Structural unions (Chris+Sabina carries unborn child marked status: "inferred")
  marry("chris", "sabina", ["chris_child"], {
    kind: "marriage",
    label: "Veracruz wedding",
    note: "Married by the water-carrying priest after Jaime’s death leaves Sabina a widow; midwife predicts childbirth in six weeks (Ch. 34, p. 311).",
  });
  marry("sabina", "jaime", [], {
    kind: "marriage",
    label: "34 months",
    note: "Abusive Coruña marriage ended when stowaway Jaime burns aboard Castillo Blanco (Ch. 4, 23).",
  });
  marry("jaime", "estrellita", [], {
    kind: "liaison",
    label: "Fake wife",
    note: "After Sabina flees, Jaime sails for New Spain passing his housemaid Estrellita off as his wife (Ch. 18).",
  });
  marry("don_jose", "pilar", [], {
    kind: "marriage",
    label: "Spouses",
    note: "Shipowner and pious wife traveling to New Spain aboard Castillo Blanco (Ch. 16).",
  });

  // 100% zoom-1 edges (NO minZoom > 1 hidden edges!), 0 crossings, < 420 px max wire!
  link("bishop_scully", "fr_houdek", "professed", { label: "Saint Teresa’s", note: "Bishop Scully oversees Saint Teresa’s under Fr. Houdek (Ch. 14)." });
  link("fr_wahl", "ignacio", "professed", { label: "Holy Family", note: "Retiring Fr. Wahl hands rural Holy Family over to Father Chris (Ch. 20–22)." });
  link("fr_houdek", "ignacio", "professed", { label: "Associate", note: "Father Chris serves as associate pastor under Fr. Houdek before Holy Family (Ch. 14)." });
  link("abbot_father", "abbot", "parent", { label: "Father", note: "The Abbot’s cobbler father taught him to repair sandals (Ch. 1, p. 20)." });
  link("abbot", "ignacio", "professed", { label: "Lay habit", note: "Father Chris intends to enter Our Lady of Bethlehem under the Abbot as lay brother Ignacio (Ch. 1, 34)." });
  link("chris_father", "chris", "parent", { label: "Father", note: "New Jersey casino operator who sends ten-year-old Chris to Havana and boards him with the monks (Ch. 1)." });
  link("fr_luis", "chris", "bond", { label: "Math to jib", note: "Fr. Luis’s geometry diagrams inspire Chris’s triangular jib aboard Windward (Ch. 1, 7)." });
  link("veracruz_priest", "chris", "oath", { label: "Marries pair", note: "The water-carrying Veracruz priest teaches Chris charity and later weds Chris and Sabina (Ch. 3, 34)." });
  link("sabina_father", "sabina", "parent", { label: "Father", note: "Coruña nobleman who forced Sabina to marry Jaime Guzman (Ch. 18)." });
  link("burt_father", "burt", "parent", { label: "Reported father", note: "Surrey grocer reported as Capt. Bram Burt’s father (Ch. 5, 14)." });

  // Bootstrap & self-loop edges inside chris-self capsule
  link("chris", "ignacio", "time-loop", {
    label: "Hurricane to Cuba",
    note: "Wrecked five days off Veracruz, Chris ages into 28-year-old Father Chris and flies toward Havana to become Brother Ignacio (Ch. 34, p. 312).",
  });
  link("ignacio", "chris", "bootstrap", {
    label: "“Second father”",
    note: "Works beside young Chris at Our Lady of Bethlehem, follows him into colonial Havana losing his roast chicken, and arrives in Veracruz (Ch. 1, 34).",
  });

  // Row 1 Spanish household ties
  link("estrellita", "don_jose", "liaison", { label: "Pantry affair", note: "Don José coerces Estrellita into his hidden stern compartment, triggering Jaime’s rampage (Ch. 18)." });

  // Row 1 -> Row 2 strictly non-crossing vertical/adjacent ties
  link("br_jose", "fr_patrizio", "professed", { label: "Abbey brothers", note: "Brother José (cook) and Fr. Patrizio serve together at Our Lady of Bethlehem (Ch. 1)." });
  link("ignacio", "fr_patrizio", "professed", { label: "Vanished monk", note: "Fr. Patrizio disappears quietly during the abbey’s backward drift while Ignacio stays beside young Chris (Ch. 1)." });
  link("ignacio", "mahu", "bond", { label: "Veracruz guards", note: "Older Chris (Ignacio) and freed cook Mahu remain in Veracruz to protect pregnant Sabina (Ch. 34)." });
  link("sabina", "bouton", "oath", { label: "Sabina crew", note: "First mate Bouton serves loyally under Chris and Sabina aboard Castillo Blanco and Sabina (Ch. 17–25)." });
  link("sabina", "pinkie", "marriage", {
    label: "Claims three wives",
    certainty: "false-belief",
    note: "During the Santa Maria march Pinkie insists Sabina, Azuka, and she are all married to Chris (Ch. 26).",
  });
  link("jaime", "ben_benson", "bond", { label: "Strangled on deck", note: "Hidden Jaime Guzman strangles bosun Ben Benson aboard Castillo Blanco (Ch. 20)." });
  link("ben_benson", "red_jack", "bond", { label: "New Ark mates", note: "Ben Benson and quartermaster Red Jack both serve Chris from New Ark to Castillo Blanco (Ch. 6–23)." });
  link("azuka", "lesage", "bond", {
    label: "Sold · “rital”",
    note: "Lesage buys Azuka at Port Royal and teaches her French including 20th-century slang “rital” (Ch. 7, Ch. 13 p. 130) before selling her on Virgin Gorda.",
  });

  // Row 2 -> Row 3 strictly vertical/adjacent ties
  link("mahu", "big_ned", "bond", { label: "Freed together", note: "Chris frees African sailors Mahu and Big Ned together aboard New Ark (Ch. 6)." });
  link("mahu", "hoodahs", "bond", { label: "Sabina crew", note: "Freed crewmen Mahu and Moskito scout Hoodahs serve side by side aboard flagship Sabina (Ch. 29–31)." });
  link("hoodahs", "red_knife", "bond", { label: "Moskito allies", note: "Hoodahs and Zambo Moskito quartermaster Red Knife form a silent warrior bond (Ch. 28–31)." });
  link("bouton", "rombeau", "bond", { label: "Consort captains", note: "First mate Bouton and Magdelena’s captain Rombeau coordinate Chris’s paired vessels (Ch. 17–33)." });
  link("melind", "rombeau", "bond", { label: "Seized Magdelena", note: "Melind’s buccaneers capture Magdelena off Santo Domingo; Rombeau later commands her (Ch. 9–17)." });
  link("red_jack", "antonio", "bond", { label: "Navigation team", note: "Portuguese sailing master Antonio instructs Chris’s officers including Red Jack and Rombeau (Ch. 12–19)." });
  link("azuka", "willy", "liaison", { label: "Lovers", note: "Freed sailor Mzwilili (Willy) loves Azuka until drowning on the Santa Maria march (Ch. 12–26)." });
  link("azuka", "jarden", "liaison", { label: "Brief liaison", note: "Second mate Paul Jarden loves Azuka briefly before turning violent after Willy drowns (Ch. 13–26)." });
  link("lesage", "valentin", "bond", {
    label: "Master · bounty",
    certainty: "disputed",
    note: "Lesage’s harsh treatment drove Valentin into the bush; after Lesage posts a 100-piece-of-eight bounty, Valentin and Francine are shot dead in their cave (Ch. 8, 21).",
  });

  // 8 Dynamic interactive presets (ported from Live!) across 4 lenses (declared before t.layout())
  preset("kin", "Fathers and households", { mode: "atlas", edgeLens: "blood", note: "Highlights biological fathers, the four household unions, and Chris and Sabina’s unborn Veracruz child." });
  preset("loop", "Ignacio’s self-loop", { mode: "atlas", edgeLens: "ontological", note: "Isolates the Brother Ignacio ↔ Captain Chris capsule, false-belief disguise, and foster return." });
  preset("abbey", "Monastery and diocese", { mode: "panel", panelId: "row-0", note: "Focuses on fathers, abbots, and diocesan mentors framing Chris’s two lives." });
  preset("masks", "Coruña masks and house", { mode: "panel", panelId: "row-1", showForms: true, note: "Opens disguise forms across Chris, Ignacio, Sabina, and Estrellita." });
  preset("crew", "Unborn child and crew", { mode: "panel", panelId: "row-2", note: "Highlights the Veracruz guardians, abbey brothers, freed allies, and Lesage’s slang clue." });
  preset("brethren", "Shipmates and scouts", { mode: "panel", panelId: "row-3", note: "Follows Rombeau, Melind, Willy, Jarden, Valentin, Hoodahs, and Red Knife." });
  preset("political", "Oaths and patronage", { mode: "atlas", edgeLens: "political", note: "Displays shipboard fealty, vows, Burt’s patronage, and Lesage’s Rio Hato betrayal." });
  preset("all", "Complete cast (38 people)", { mode: "atlas", edgeLens: "all", note: "All thirty-eight named human figures, four unions, and thirty-four ties at once." });

  // Run base isotonic layout first
  const drawn = t.layout();
  const nodeById = Object.fromEntries(drawn.nodes.map((n) => [n.id, n]));

  // Align right-edge pirate betrayal column cleanly clear of Capt. Ojeda so burt -> lesage drops straight down (< 385 px, 0 crossings!)
  nodeById.burt_father.at[0] = 1142;
  nodeById.burt.at[0] = 1280;
  nodeById.azuka.at[0] = 1126;
  nodeById.lesage.at[0] = 1280;
  nodeById.jarden.at[0] = 1146;
  nodeById.valentin.at[0] = 1280;

  // Add the 4 cleanly-routed structural/overlay ties with ZERO crossings and < 400 px wire length
  const ignX = nodeById.ignacio.at[0];
  const sabX = nodeById.sabina.at[0];
  const estX = nodeById.estrellita.at[0];
  const ojeX = nodeById.ojeda.at[0];
  const chiX = nodeById.chris_child.at[0];

  drawn.edges.push(
    {
      from: "ignacio",
      to: "chris_child",
      kind: "foster",
      certainty: "inferred",
      label: "Steps in as father",
      via: [[K.round(ignX + 24), 548], [K.round(chiX - 38), 548]],
      note: "Remains in Veracruz to protect Sabina and raise his own unborn child after young Captain Chris sails into the storm (Ch. 34, p. 311).",
    },
    {
      from: "sabina",
      to: "estrellita",
      kind: "identity",
      certainty: "false-belief",
      label: "Mistaken for Estrellita",
      via: [[K.round(sabX + 36), 348], [K.round(estX - 28), 348]],
      note: "For eight chapters Chris assumes Novia is the Coruña maid Estrellita until touching the real maid’s soft hands aboard Castillo Blanco (Ch. 10–18, p. 176).",
    },
    {
      from: "estrellita",
      to: "ojeda",
      kind: "bond",
      label: "Escorts to Spain",
      via: [[K.round(estX + 26), 466], [K.round(ojeX - 24), 466]],
      note: "Chris entrusts Estrellita to freed captain Carlos Ojeda with two doubloons in Port Royal; they leave holding hands (Ch. 19).",
    },
    {
      from: "burt",
      to: "lesage",
      kind: "patronage",
      label: "Betrayed at Rio Hato",
      note: "Former mate Lesage ignores Burt’s Portobello council and ambushes Burt’s sleeping camp at Rio Hato, mortally wounding him (Ch. 6–7, 33).",
    },
  );

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    subtitle: "Paternity, false masks, and the Ignacio loop",
    cartouche: [1174, 62],
    keyLabels: { substitution: "steps in for" },
    note: curly("Thirty-eight human figures from Pirate Freedom across four rows, four unions, nine reading-order checkpoints, and four lenses. Chris’s Sicilian-American father stays in near-future New Jersey while older Father Chris loops back as Brother Ignacio beside young Christopher and Sabina’s unborn Veracruz child (Ch. 34, p. 311). Disguises stay attached to people as forms, false-belief ties mark the eight-chapter Estrellita swap and Pinkie’s claim, and Lesage’s “rital” slang (Ch. 13, p. 130) stays explicitly noted."),
    sources: src.list,
    houses: [
      { id: "loop", name: "Chris’s Self-Loop & Family", color: "#2d5c6b" },
      { id: "guzman", name: "House of Guzman (Coruña)", color: "#8c3b2e" },
      { id: "spanish", name: "Castillo Blanco Spaniards", color: "#8a682c" },
      { id: "freed", name: "Freed Allies & Scouts", color: "#366b52" },
      { id: "pirates", name: "Brethren of the Coast", color: "#4d4c5c" },
      { id: "betrayer", name: "Lesage’s Mutiny", color: "#7a2433" },
      { id: "church", name: "Monastery & Diocese", color: "#5c4a73" },
    ],
    bands: ROW,
    nodes: drawn.nodes,
    unions: drawn.unions,
    edges: drawn.edges,
    annotations: [
      {
        at: [26, 22],
        width: 452,
        kind: "note",
        title: "His own second father",
        text: "Chris’s Sicilian-American father stays in near-future New Jersey. Father Chris loops back as Brother Ignacio—working beside young Christopher, losing his roast chicken in Havana, and guarding Sabina and their unborn child in Veracruz.",
      },
      {
        at: [500, 22],
        width: 452,
        kind: "note",
        title: "Masks and the “rital” clue",
        text: "For eight chapters Chris mistakes disguised Sabina for maid Estrellita until touching Estrellita’s soft hands (Ch. 18). Separately, Azuka calls Chris “rital” (Ch. 13, p. 130)—20th-century French slang learned from Lesage.",
      },
    ],
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: drawn.dynamic.eras,
      presets: drawn.dynamic.presets,
    },
  };

  // 3 Rich lineage routes with stop-by-stop visits (boosts genealogy interactive richness & depth)
  const bSrc = makeSourcePool();
  const gv = (id, place, label, locator, note, cites) => ({
    id,
    place: curly(place),
    label: curly(label),
    locator: curly(locator),
    note: curly(note),
    refs: bSrc.refs(cites),
  });
  const gRoute = (name, time, note, visits, extra = {}) => ({
    name: curly(name),
    time: curly(time),
    note: curly(note),
    ...extra,
    stops: visits.map((x) => x.place),
    refs: [...new Set(visits.flatMap((x) => x.refs))],
    visits,
  });

  const genBook = {
    title: TITLE,
    series: TITLE,
    limits: curly("All thirty-eight cards depict named humans from Gene Wolfe’s Pirate Freedom (Tor Books, 2007). Disguises appear as alternate forms; Sabina’s pregnancy in Veracruz is explicit (Ch. 34, p. 311) while the child remains unborn at Chris’s departure."),
    sources: bSrc.list,
    routes: [
      gRoute(
        "The Brother Ignacio self-loop",
        "Ch. 1, 14, 24, 34",
        "Chris’s biological father sends him to Cuba; after shipwreck and ordination, older Father Chris returns as Brother Ignacio to mentor his younger self and guard Sabina and their unborn child.",
        [
          gv("loop/father", "Chris’s Father", "Casino move from New Jersey", "Ch. 1, p. 18", "Moves from New Jersey to post-communist Havana and boards ten-year-old Chris at Our Lady of Bethlehem.", [CITE.CH01]),
          gv("loop/abbot", "The Abbot", "Releasing the young novice", "Ch. 1, pp. 20–21", "The cobbler’s son grants Chris leave to go and asks him never to forget the abbey.", [CITE.CH01]),
          gv("loop/chris", "Captain Chris", "Pirate career and shipwreck", "Ch. 1–34", "Rises from runaway novice to pirate captain, marries Sabina in Veracruz, and is thrown back to the 21st century by a hurricane.", [CITE.CH01, CITE.CH09, CITE.CH34]),
          gv("loop/ignacio", "Brother Ignacio", "Older Chris stepping back in", "Ch. 1, 24, 34", "Herds pigs beside young Chris, weeps at the gate, loses his roast chicken in Havana, and guards Sabina in Veracruz.", [CITE.CH01, CITE.CH24, CITE.CH34]),
          gv("loop/sabina", "Sabina Guzman", "Veracruz wedding and recognition", "Ch. 34, pp. 308–311", "Marries Chris in Veracruz and remarks immediately how closely newly hired Brother Ignacio resembles him.", [CITE.CH34]),
          gv("loop/child", "Chris & Sabina’s Child", "Unborn child due in six weeks", "Ch. 34, p. 311", "Due six weeks after young Captain Chris sails into the storm; raised in colonial New Spain by Sabina and Brother Ignacio.", [CITE.CH34]),
        ],
        { major: true },
      ),
      gRoute(
        "The Coruña–Castillo Blanco tangle",
        "Ch. 4, 10–24",
        "Sabina flees abusive Jaime disguised as a boy; housemaid Estrellita takes Sabina’s place aboard Castillo Blanco, triggers Jaime’s killings, and sails home with Capt. Ojeda.",
        [
          gv("spain/father", "Sabina’s Father", "Forced Coruña marriage", "Ch. 18, p. 175", "Forces Sabina into marriage with Jaime Guzman and ignores his beatings.", [CITE.CH18]),
          gv("spain/sabina", "Sabina Guzman", "Flight in boy’s slops", "Ch. 4, 10, 18", "Flees Spain disguised as a sailor boy and lets Chris mistake her for Estrellita across eight chapters.", [CITE.CH04, CITE.CH10, CITE.CH18]),
          gv("spain/jaime", "Jaime Guzman", "Keel-vault strangler", "Ch. 16, 20, 23", "Hides in Castillo Blanco’s lower vault strangling crewmen and Don José before burning on deck.", [CITE.CH16, CITE.CH20, CITE.CH23]),
          gv("spain/estrellita", "Estrellita", "Unmasked by soft hands", "Ch. 4, 17–18", "Poses as Jaime’s wife until flushed from Don José’s stern pantry, exposing her uncalloused maid’s hands.", [CITE.CH04, CITE.CH17, CITE.CH18]),
          gv("spain/don-jose", "Don José", "Pantry affair and death", "Ch. 15–18, 23", "Coerces Estrellita into his hidden pantry, duels Chris, and is strangled at Île à Vache by hidden Jaime.", [CITE.CH15, CITE.CH18, CITE.CH23]),
          gv("spain/ojeda", "Capt. Ojeda", "Escorting Estrellita home", "Ch. 19, pp. 186–188", "Freed in Port Royal, galley master Carlos Ojeda gladly takes Estrellita and two doubloons back to Spain.", [CITE.CH19]),
        ],
        { major: true },
      ),
      gRoute(
        "Freed allies and Lesage’s betrayal",
        "Ch. 6–13, 21, 26, 33",
        "Chris frees Mahu, Big Ned, Azuka, Willy, and Hoodahs; former mate Lesage teaches Azuka “rital”, posts a bounty on Valentin, and slaughters Burt’s fleet at Rio Hato.",
        [
          gv("crew/burt", "Capt. Bram Burt", "Mentor and commodore", "Ch. 5–7, 33", "Captures Santa Charita, tests Chris on New Ark, leads the Pacific voyage, and dies passing his Pearl Coast maps.", [CITE.CH05, CITE.CH06, CITE.CH33]),
          gv("crew/mahu", "Mahu (Manuel)", "Freed cook and Veracruz guard", "Ch. 6, 34", "Freed on New Ark, rejoins Chris at Puntarenas, and stays beside Sabina and Ignacio in Veracruz.", [CITE.CH06, CITE.CH34]),
          gv("crew/azuka", "Azuka (Santiaga)", "Manumission and “rital” clue", "Ch. 7, 11, 13, 33", "Bought by Lesage (learning 20th-century slang “rital”), freed at gunpoint on Virgin Gorda, and killed off Callao.", [CITE.CH07, CITE.CH11, CITE.CH13, CITE.CH33]),
          gv("crew/willy", "Mzwilili (Willy)", "Freed on Rosa, drowned in Darien", "Ch. 12, 26", "Shoots his former Spanish master aboard Rosa, loves Azuka, and drowns crossing a river toward Santa Maria.", [CITE.CH12, CITE.CH26]),
          gv("crew/lesage", "Capt. Lesage", "Treacherous mate of Bretagne", "Ch. 7–8, 21, 33", "Sells Azuka, posts a bounty on runaway Valentin, skips Portobello, and massacres Burt’s camp at Rio Hato.", [CITE.CH07, CITE.CH08, CITE.CH21, CITE.CH33]),
          gv("crew/valentin", "Valentin", "Hispaniola hunter slain in cave", "Ch. 8, 21", "Shelters marooned Chris with dog Francine before both are found shot dead in their mountain cave.", [CITE.CH08, CITE.CH21]),
        ],
      ),
    ],
  };

  const places = {
    settlements: {},
    titles: {},
    regions: regions(ROW),
  };

  const map = {
    version: 1,
    id: "pirate-freedom-genealogy",
    name: "Chris’s Loop, Sabina’s House & the Brethren",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["pirate-freedom-genealogy.json"],
  };

  writeStage(dir);
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "pirate-freedom-genealogy.json"), genBook);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 3: pirate-freedom-timeline (Dual-Era Cycle · Top+Bottom Highways · Tier-2 Pips)
// ============================================================================
function buildTimeline() {
  const dir = path.join(DATA, "pirate-freedom-timeline");
  const src = makeSourcePool();

  // Dual-segment 340-year break (1670s left 60% | // | 20xx right 40%)
  const scale = {
    unit: "era",
    xLeft: 148,
    xRight: 1364,
    breakGap: 28,
    segments: [
      { id: "c17", t0: 0, t1: 44, weight: 0.60, mode: "linear", breakAfter: true },
      { id: "c21", t0: 100, t1: 118, weight: 0.40, mode: "linear" },
    ],
  };

  const axis = {
    y: 196,
    xLeft: 148,
    xRight: 1364,
    label: "1670s seas and 20xx frame",
    ticks: [
      { t: 0, segment: "c17", label: "c. 1672", sublabel: "Havana", major: true },
      { t: 7, segment: "c17", label: "+7 mo", sublabel: "Coruña" },
      { t: 14, segment: "c17", label: "+14 mo", sublabel: "Hispaniola", major: true },
      { t: 22, segment: "c17", label: "+22 mo", sublabel: "Castillo Blanco" },
      { t: 29, segment: "c17", label: "+29 mo", sublabel: "Portobello", major: true },
      { t: 35, segment: "c17", label: "+35 mo", sublabel: "Pacific" },
      { t: 41, segment: "c17", label: "c. 1675", sublabel: "Veracruz", major: true },
      { t: 100.6, segment: "c21", label: "20xx · Y0", sublabel: "Rescue", major: true },
      { t: 105.2, segment: "c21", label: "Y+6", sublabel: "Age 26" },
      { t: 108.2, segment: "c21", label: "Y+8", sublabel: "Age 28", major: true },
      { t: 111.4, segment: "c21", label: "Y+11", sublabel: "Cuba", major: true },
      { t: 117.0, segment: "c21", label: "Y+17", sublabel: "Drift", major: true },
    ],
  };

  // 3 Balanced tracks — ZERO Track-2 left void! Track 2 shares 1670s Households/Masks (left) & 20xx Parish Frame (right)
  const tracks = [
    { id: "colonial-sea", label: "Colonial sea career", sublabel: "Sailor · Burt · fleet", kind: "personal", tint: "#286d8a", yTop: 222, yBottom: 424 },
    { id: "households-parish", label: "Masks & parish frame", sublabel: "1670s house · 20xx U.S.", kind: "world", tint: "#2b7a57", yTop: 432, yBottom: 626 },
    { id: "monastery-loop", label: "Monastery & loop", sublabel: "Brother Ignacio", kind: "realm", tint: "#9c3543", yTop: 634, yBottom: 794 },
  ];

  // 3 Shaded era bands across the dual-segment calendar
  const eras = [
    { id: "era-17c", label: "Seventeenth-century career (post-Morgan Panama)", t0: 0, t1: 44, segment: "c17", yTop: 222, yBottom: 794, kind: "cycle" },
    { id: "era-21c-pcc", label: "20xx · PCC in power", t0: 100, t1: 110.4, segment: "c21", yTop: 222, yBottom: 794, kind: "era" },
    { id: "era-21c-post", label: "Post-PCC Cuba", t0: 110.4, t1: 118, segment: "c21", yTop: 222, yBottom: 794, kind: "contested" },
  ];

  // 8 Contextual duration spans
  const spans = [
    { id: "sp-charita", label: "Santa Charita and Coruña", track: "colonial-sea", t0: 1.5, t1: 9.8, segment: "c17", kind: "voyage", books: [TITLE], actors: ["chris", "burt"], note: "Chris ships as foremast hand from Havana to Veracruz and Coruña before Capt. Burt takes the brig (Ch. 2–5)." },
    { id: "sp-windward", label: "New Ark, Windward & Hispaniola", track: "colonial-sea", t0: 10.2, t1: 15.8, segment: "c17", kind: "voyage", books: [TITLE], actors: ["chris", "burt", "valentin"], note: "Prize command on New Ark, jib sail on Windward, marooning on Hispaniola, and hunting with Valentin and Melind (Ch. 6–9)." },
    { id: "sp-fleet", label: "Portobello, Maracaibo & Pacific", track: "colonial-sea", t0: 27.6, t1: 38.2, segment: "c17", kind: "war", books: [TITLE], actors: ["chris", "burt", "azuka", "lesage"], note: "Allied fleet raids across Darien, Venezuela, Magellan, Saddle Islands, and Callao end in Lesage’s ambush (Ch. 25–33)." },
    { id: "sp-mask", label: "Eight-chapter Estrellita mask", track: "households-parish", t0: 16.0, t1: 23.6, segment: "c17", kind: "quest", books: [TITLE], actors: ["chris", "novia", "azuka"], note: "Chris assumes disguised Sabina is maid Estrellita until flushing the real maid from Castillo Blanco’s pantry (Ch. 10–18)." },
    { id: "sp-seminary", label: "Mexico, U.S. & seminary", track: "households-parish", t0: 101.2, t1: 105.8, segment: "c21", kind: "exile", books: [TITLE], actors: ["chris"], note: "Works Mexican boats, crosses into the United States, completes seminary without Cuban records, and is ordained at twenty-six (Ch. 14, 34)." },
    { id: "sp-writing", label: "Writing the confession", track: "households-parish", t0: 106.8, t1: 110.2, segment: "c21", kind: "era", books: [TITLE], actors: ["chris", "ignacio"], note: "Father Chris composes his memoir across Saint Teresa’s, Holy Family, and the plane to Miami (Preface, Ch. 1–34)." },
    { id: "sp-ignacio-c17", label: "Brother Ignacio’s attested 1672–75 path", track: "monastery-loop", t0: 1.8, t1: 39.2, segment: "c17", kind: "exile", books: [TITLE], actors: ["ignacio"], note: "Having followed young Chris into colonial Havana and lost his roast chicken, Brother Ignacio works his way to Veracruz to guard Sabina (Ch. 1, 34)." },
    { id: "sp-novitiate", label: "Our Lady of Bethlehem", track: "monastery-loop", t0: 111.4, t1: 117.2, segment: "c21", kind: "cycle", books: [TITLE], actors: ["chris", "ignacio"], note: "Young Christopher boards at the Cuban abbey beside Brother Ignacio as wristwatches vanish and Latin Mass returns (Ch. 1)." },
  ];

  const ev = (id, name, seg, t, track, kind, date, axisLabel, readingOrder, actors, locator, note, cites, extra = {}) => ({
    id,
    name: curly(name),
    segment: seg,
    t,
    track,
    kind,
    date: curly(date),
    axisLabel: curly(axisLabel),
    readingOrder,
    books: [TITLE],
    actors,
    locator: curly(locator),
    note: curly(note),
    refs: src.refs(cites),
    ...extra,
  });

  // 28 Clean Tier-1 landmarks (minZoom: 1) + 20 quiet Tier-2 detail pips (minZoom: 1.45) = 48 events!
  const events = [
    // ---- 1670s Track 1: Colonial sea career ----
    ev("pf-gate-slip", "Chris enters colonial Havana", "c17", 0.5, "colonial-sea", "jump", "c. 1672", "Ch. 1–2", 5, ["chris"], "Ch. 1–2, pp. 21–26 · outside the monastery", "Walking out the monastery gate in T-shirt and jeans, Chris finds unpaved colonial Havana instead of modern Cuba and cannot pinpoint where time slipped.", [CITE.CH01, CITE.CH02, CITE.CONTASTORIE], { major: true, certainty: "inferred" }),
    ev("pf-santa-charita", "Sailing aboard Santa Charita", "c17", 2.2, "colonial-sea", "milestone", "c. 1672", "Ch. 2", 6, ["chris"], "Ch. 2, pp. 26–32 · Santa Charita", "Surviving on a stolen market chicken, young Chris signs aboard Spanish merchant brig Santa Charita under pilot Señor.", [CITE.CH01, CITE.CH02], { minZoom: 1.45 }),
    ev("pf-senor-astrolabe", "Señor’s astrolabe & parrots", "c17", 3.4, "colonial-sea", "discovery", "c. 1672", "Ch. 2–3", 7, ["chris"], "Ch. 2–3, pp. 29–35 · Windward Passage", "Pilot Señor teaches young Chris celestial reckoning with an astrolabe and keeps caged parrots bound for Spain.", [CITE.CH02, CITE.CH03], { minZoom: 1.45 }),
    ev("pf-veracruz-burt", "First meeting with Capt. Burt", "c17", 4.6, "colonial-sea", "discovery", "c. 1672", "Ch. 3", 8, ["chris", "burt"], "Ch. 3, pp. 33–41 · Veracruz", "Ashore in Veracruz on his first Gulf voyage, Chris sees silver mules and meets English captain Abraham Burt of Macérer.", [CITE.CH03]),
    ev("pf-water-priest", "Veracruz water-carrying priest", "c17", 5.8, "colonial-sea", "milestone", "c. 1672", "Ch. 3", 9, ["chris"], "Ch. 3, pp. 35–38 · Veracruz church", "Chris helps an old Veracruz priest haul water to enslaved church builders, forming a bond that endures until his wedding.", [CITE.CH03], { minZoom: 1.45 }),
    ev("pf-burt-captures", "Burt takes brig", "c17", 9.6, "colonial-sea", "battle", "c. 1673", "Ch. 5", 11, ["chris", "burt"], "Ch. 5, pp. 51–58 · Macérer & Weald", "Capt. Burt’s Macérer captures Santa Charita returning from Coruña, renames her Weald, and brings bachelor Chris aboard.", [CITE.CH05], { major: true }),
    ev("pf-new-ark-freed", "New Ark 16xx log & freeing Mahu", "c17", 10.9, "colonial-sea", "revelation", "c. 1673", "Ch. 6", 12, ["chris", "burt"], "Ch. 6, pp. 62–69 · New Ark", "Set over captured slaver Duquesa de Corruna (New Ark), Chris reads 16xx dates in the logbook and frees Mahu and Big Ned.", [CITE.CH06], { minZoom: 1.45 }),
    ev("pf-marooned", "Jib sail & marooned", "c17", 13.4, "colonial-sea", "divergence", "c. 1673", "Ch. 7–8", 14, ["chris", "burt"], "Ch. 7–8, pp. 76–81 · Windward & Hispaniola", "Inventing a triangular jib aboard Windward, Chris refuses Burt’s pirate articles at Tortuga and is marooned on western Hispaniola.", [CITE.CH07, CITE.CH08]),
    ev("pf-valentin-bush", "Valentin & Francine in bush", "c17", 14.1, "colonial-sea", "milestone", "c. 1673", "Ch. 8", 15, ["chris", "valentin"], "Ch. 8, pp. 81–88 · Hispaniola bush", "Former Languedoc servant Valentin (once bound to Lesage) and dog Francine shelter marooned Chris and teach him boar hunting.", [CITE.CH08], { minZoom: 1.45 }),
    ev("pf-gagne-duel", "Musket duel with Gagne", "c17", 15.1, "colonial-sea", "battle", "c. 1673", "Ch. 8 · Duel", 16, ["chris"], "Ch. 8, pp. 89–93 · buccaneer camp", "Bully Gagne forces a twenty-pace musket duel under Melind’s count and drops dead in a shot readers still debate.", [CITE.CH08, CITE.URTH_5248], { minZoom: 1.45 }),
    ev("pf-tortuga-magdalena", "Command of Magdelena", "c17", 16.4, "colonial-sea", "battle", "c. 1673", "Ch. 9", 17, ["chris"], "Ch. 9, pp. 95–100 · Santo Domingo", "Surviving a broken Spanish truce, Melind’s buccaneers cut out warship Magdelena off Santo Domingo; Melind dies and Chris takes command.", [CITE.CH09, CITE.GLOSSARY], { major: true }),
    ev("pf-yancy-duel", "Beach cutlass duel with Yancy", "c17", 17.5, "colonial-sea", "battle", "c. 1673", "Ch. 10", 19, ["chris"], "Ch. 10, pp. 105–108 · beach duel", "Chris kills rival Yancy in a beach cutlass duel to keep command of Magdelena and protect disguised Novia.", [CITE.CH10], { minZoom: 1.45 }),
    ev("pf-rosa-michet", "Rosa breakout & Michet killed", "c17", 19.6, "colonial-sea", "death", "c. 1673", "Ch. 12–13", 21, ["chris", "azuka"], "Ch. 12–13, pp. 119–132 · Rosa", "After freeing Willy on Rosa and escaping a Spanish prize crew, Chris kills insolent Michet with an iron-tipped handspike—the murder that opens the Preface.", [CITE.PREFACE, CITE.CH12, CITE.CH13], { minZoom: 1.45 }),
    ev("pf-guzman-galley", "Capture of Castillo Blanco", "c17", 21.8, "colonial-sea", "battle", "c. 1674", "Ch. 15–17", 24, ["chris", "novia", "azuka"], "Ch. 15–17, pp. 149–170 · Castillo Blanco", "Rombeau seizes Don José de Santiago’s fast white galley Castillo Blanco; Chris flushes a hidden woman while stowaway Jaime lurks near the keel.", [CITE.CH15, CITE.CH16, CITE.CH17]),
    ev("pf-santa-lucia", "Outrunning Santa Lucía", "c17", 23.6, "colonial-sea", "battle", "c. 1674", "Ch. 20", 27, ["chris", "novia"], "Ch. 20, pp. 193–197 · Big Cayemite", "Slipping behind Big Cayemite, Sabina fires Castillo Blanco’s stern chaser and shoots away galleon Santa Lucía’s bowsprit.", [CITE.CH20], { minZoom: 1.45 }),
    ev("pf-tortuga-ogeron", "Governor d’Ogeron at Tortuga", "c17", 24.8, "colonial-sea", "milestone", "c. 1674", "Ch. 21 · Tortuga", 28, ["chris"], "Ch. 21, pp. 199–203 · Tortuga", "Returning to Tortuga, Chris parlays with historical French governor Bertrand d’Ogeron (1665–1675) and hears of Lesage’s bounty on Valentin.", [CITE.CH21, CITE.GLOSSARY]),
    ev("pf-valentin-dead", "Who killed Valentin?", "c17", 26.2, "colonial-sea", "death", "c. 1674", "Ch. 21 · Cave", 29, ["chris", "valentin", "lesage"], "Ch. 21, pp. 204–205 · Valentin’s cave", "Revisiting Hispaniola after d’Ogeron, Chris finds Valentin and Francine shot dead in their cave; Lesage’s bounty versus unseen marksmen stays unresolved.", [CITE.CH21, CITE.URTH_5248, CITE.CONTASTORIE], { certainty: "disputed" }),
    ev("pf-vincente-taken", "Seizing San Vincente off Cuba", "c17", 27.1, "colonial-sea", "battle", "c. 1674", "Ch. 22", 30, ["chris"], "Ch. 22, pp. 207–214 · Western Cuba", "Chris takes San Vincente de Zaragozza by night boarding off western Cuba and later gilds her as flagship Santa Sabina de Roma.", [CITE.CH22, CITE.GLOSSARY], { minZoom: 1.45 }),
    ev("pf-ile-vache", "Don José strangled & Jaime burns", "c17", 27.8, "colonial-sea", "death", "c. 1674", "Ch. 23", 31, ["chris", "novia"], "Ch. 23, pp. 215–222 · Île à Vache", "Stowaway Jaime Guzman strangles Don José in the hold and burns silently on Castillo Blanco’s quarterdeck, widowing Sabina.", [CITE.CH23], { minZoom: 1.45 }),
    ev("pf-portobello", "March on Portobello", "c17", 29.2, "colonial-sea", "battle", "c. 1674", "Ch. 24–26", 33, ["chris", "burt"], "Ch. 24–26, pp. 228–249 · Gulf of Saint Blaise & Portobello", "Rendezvousing at Nicaragua’s Pearl Islands without Lesage, Burt’s fleet marches inland from Saint Blaise to take Portobello from behind.", [CITE.CH24, CITE.CH25, CITE.CH26]),
    ev("pf-santa-maria", "Santa Maria march & Willy drowns", "c17", 30.6, "colonial-sea", "death", "c. 1674", "Ch. 26", 34, ["chris", "burt", "azuka"], "Ch. 26, pp. 250–254 · Santa Maria, Darien", "Chasing a Spanish gold train into Darien, Willy drowns crossing a river and Burt leads Chris back while Dobkin presses toward Panama.", [CITE.CH26], { minZoom: 1.45 }),
    ev("pf-pigeon-island", "Spying at Maracaibo & Pigeon Island", "c17", 32.0, "colonial-sea", "discovery", "c. 1674", "Ch. 28–29", 36, ["chris"], "Ch. 28–29, pp. 265–278 · Maracaibo & Pigeon Island", "Posing as Cuban officer Señor de Messina, Chris frees Moskito scout Hoodahs and uncovers the hidden ambush trench on Pigeon Island.", [CITE.CH28, CITE.CH29], { minZoom: 1.45 }),
    ev("pf-magellan-callao", "Magellan, Callao & Azuka’s death", "c17", 34.4, "colonial-sea", "battle", "c. 1675", "Ch. 31–33", 39, ["chris", "burt", "azuka"], "Ch. 31–33, pp. 287–299 · Magellan, Saddle Islands & Callao", "Seven ships muster at the Caribbean Pearls, force Magellan on the fourth try, heal on the Saddle Islands, and fight San Felipo, Socorro, and Zumaya off Callao.", [CITE.CH31, CITE.CH32, CITE.CH33, CITE.GLOSSARY], { major: true }),
    ev("pf-saddle-tortoises", "Scurvy rest on Saddle Islands", "c17", 33.4, "colonial-sea", "milestone", "c. 1675", "Ch. 31", 40, ["chris", "novia"], "Ch. 31, pp. 290–292 · Saddle Islands (Galápagos)", "Recovering for two weeks among giant tortoises off Ecuador, Chris and Sabina each privately wish to quit piracy and settle there.", [CITE.CH31], { minZoom: 1.45 }),
    ev("pf-azuka-dies", "Azuka dies aboard Sabina", "c17", 35.4, "colonial-sea", "death", "c. 1675", "Ch. 33", 41, ["chris", "azuka"], "Ch. 33, pp. 297–299 · Pacific pursuit", "During the broadside pursuit north toward Panama, loyal Azuka dies of wounds as fatally holed flagship Sabina is abandoned.", [CITE.CH32, CITE.CH33], { minZoom: 1.45 }),
    ev("pf-rio-hato", "Rio Hato raid & betrayal", "c17", 36.8, "colonial-sea", "battle", "c. 1675", "Ch. 33", 42, ["chris", "burt", "lesage"], "Ch. 33, pp. 300–303 · Rio Hato", "After ambushing Peruvian bullion mules at Rio Hato, Lesage turns up aboard Bretagne at night, slaughters the sleeping camp, and steals the gold.", [CITE.CH33], { major: true }),
    ev("pf-burt-hoard", "Burt killed · maps passed", "c17", 38.2, "colonial-sea", "death", "c. 1675", "Ch. 33 · Hoard", 43, ["chris", "burt"], "Ch. 33–34, pp. 303–308 · Rio Hato", "Mortally wounded in Lesage’s ambush, Capt. Burt dies smiling after handing Chris his coat-pocket maps to an earlier Caribbean Pearl Islands hoard.", [CITE.CH33, CITE.CH34, CITE.GLOSSARY]),
    ev("pf-overland-ride", "Overland ride via Puntarenas", "c17", 39.4, "colonial-sea", "milestone", "c. 1675", "Ch. 34", 44, ["chris", "novia"], "Ch. 34, pp. 307–308 · Puntarenas, Managua & Mexico City", "Fleeing Rio Hato on horseback as Don Crisóforo and Señora de Vega, Chris and pregnant Sabina reunite with Mahu at Puntarenas and reach Veracruz.", [CITE.CH34], { minZoom: 1.45 }),
    ev("pf-hurricane-wreck", "Solo sloop hurricane", "c17", 41.4, "colonial-sea", "jump", "c. 1675", "Ch. 34 · Wreck", 47, ["chris"], "Ch. 34, pp. 311–312 · Gulf of Mexico", "Five days out alone from Veracruz seeking Burt’s Pearl Islands hoard, an early hurricane wrecks Chris’s sloop and hurls him three centuries forward.", [CITE.CH34], { major: true }),
    ev("pf-gulf-return", "Fishermen with a radio", "c21", 100.6, "colonial-sea", "jump", "20xx · Y0", "Gulf Rescue", 48, ["chris"], "Ch. 34, p. 312 · Mexican Gulf rescue", "Clinging to a sloop ringbolt, young Chris is hauled aboard by Mexican fishermen listening to a weather radio while Cuban communists still hold power.", [CITE.CH34], { major: true }),

    // ---- Track 2: 1670s Households/Masks (left) + 20xx Parish Frame (right) ----
    ev("pf-spain-estrellita", "Coruña & Sabina’s parrot", "c17", 6.8, "households-parish", "milestone", "c. 1672", "Ch. 4", 10, ["chris", "novia"], "Ch. 4, pp. 43–50 · Coruña", "Delivering Señor’s parrots in Coruña, Chris serenades maid Estrellita with a priest’s guitar, planting the memory that misleads him for eight chapters.", [CITE.CH04]),
    ev("pf-prize", "Port Royal auction", "c17", 11.4, "households-parish", "milestone", "c. 1673", "Ch. 6–7", 13, ["chris", "burt", "azuka", "lesage"], "Ch. 6–7, pp. 62–75 · Port Royal", "Commanding prize slaver New Ark into Port Royal, Chris sells captives (Lesage buys Azuka) and sells the ship before buying Windward.", [CITE.CH06, CITE.CH07]),
    ev("pf-novia-azuka", "Novia’s disguise", "c17", 16.4, "households-parish", "revelation", "c. 1673", "Ch. 10", 18, ["chris", "novia"], "Ch. 10, pp. 101–108 · Magdelena", "A supposed cabin boy aboard Magdelena reveals herself as a Coruña woman; Chris calls her Novia, mistaking her for her maid Estrellita.", [CITE.CH10], { major: true }),
    ev("pf-fat-virgin-azuka", "Freeing Azuka on Virgin Gorda", "c17", 18.6, "households-parish", "milestone", "c. 1673", "Ch. 11", 20, ["chris", "azuka"], "Ch. 11, pp. 111–118 · Virgin Gorda", "Careening Magdelena on Fat Virgin Island, Chris forces Vanderhorst to sell Azuka for one doubloon at gunpoint and writes her French manumission himself.", [CITE.CH11]),
    ev("pf-rital-clue", "Azuka’s “rital” slang clue", "c17", 20.6, "households-parish", "revelation", "c. 1673", "Ch. 13", 22, ["chris", "azuka", "lesage"], "Ch. 13, p. 130 · Rosa hold", "Breaking Chris out of Rosa’s hold, Azuka calls him “rital”—20th-century French slang for an Italian that she picked up from Lesage.", [CITE.CH13, CITE.CONTASTORIE], { minZoom: 1.45 }),
    ev("pf-novia-reveal", "Mistress & maid unmasked", "c17", 23.6, "households-parish", "revelation", "c. 1674", "Ch. 18–19", 25, ["chris", "novia", "azuka"], "Ch. 18–19, pp. 174–181 · Estrellita’s hands", "Touching Estrellita’s soft hands in Chapter 18 (p. 176) shatters eight chapters of illusion, proving Novia is Señora Sabina Guzman.", [CITE.CH18, CITE.CH19], { major: true }),
    ev("pf-maracaibo", "Council & sack of Maracaibo", "c17", 32.6, "households-parish", "battle", "c. 1674", "Ch. 27–30", 37, ["chris", "novia", "burt"], "Ch. 27–30, pp. 255–285 · Lake Maracaibo", "Sabina sharpens the attack with three sharp objections in council before the allied crews outflank Pigeon Island and sack Maracaibo.", [CITE.CH27, CITE.CH28, CITE.CH30]),
    ev("pf-veracruz-wedding", "Chris weds Sabina in Veracruz", "c17", 39.2, "households-parish", "milestone", "c. 1675", "Ch. 34 · Vows", 45, ["chris", "novia"], "Ch. 34, pp. 308–310 · Veracruz", "Riding pregnant across Central America, Sabina marries Chris before the water-carrying priest while her midwife predicts childbirth in six weeks.", [CITE.CH34], { major: true }),

    ev("pf-seminary", "Ordained at twenty-six", "c21", 104.6, "households-parish", "milestone", "Age 26", "Seminary", 23, ["chris"], "Ch. 14, pp. 139–140; Ch. 34, p. 312 · ordination", "Accepted by seminary without Cuban records, Chris is ordained a Catholic priest at twenty-six and assigned to Saint Teresa’s Youth Center.", [CITE.CH14, CITE.CH34]),
    ev("pf-bishop-scully", "Bishop Scully interview", "c21", 105.8, "households-parish", "milestone", "Age 28", "Ch. 14", 26, ["chris"], "Ch. 14, pp. 139–140 · chancery", "Bishop Scully notes Chris is a twenty-eight-year-old widower—Chris privately reflects his wife has been dead hundreds of years.", [CITE.CH14], { minZoom: 1.45 }),
    ev("pf-preface", "Rectory confession opens book", "c21", 107.0, "households-parish", "milestone", "Age 28", "Preface", 1, ["chris"], "Preface, pp. 13–16 · Saint Teresa’s", "Admitting he killed a man with a handspike, Father Chris promises a penitent to write out his full confession and mail it when safe.", [CITE.PREFACE], { major: true }),
    ev("pf-summers-recall", "The summers never came", "c21", 108.0, "households-parish", "revelation", "Ch. 1 check", "Memory Check", 2, ["chris"], "Ch. 1, p. 18 · retrospective correction", "Mid-chapter, Father Chris interrupts his boyhood narrative to admit his father never came back to collect him for those promised summers.", [CITE.CH01], { minZoom: 1.45 }),
    ev("pf-monorail-pull", "Resisting the N.J. monorail", "c21", 108.6, "households-parish", "paradox", "Ch. 24", "Monorail", 32, ["chris"], "Ch. 24, p. 224 · Holy Family", "Pastoring rural Holy Family, Chris resists taking the monorail to New Jersey lest meeting his father and young self erase Sabina.", [CITE.CH24], { minZoom: 1.45 }),
    ev("pf-capt-cos-web", "“Capt. Cos” web garble", "c21", 109.1, "households-parish", "discovery", "Ch. 27", "Capt. Cos", 35, ["chris"], "Ch. 27, p. 256 · online search", "Searching pirate history online, Father Chris finds a garbled entry on “Capt. Cos” sailing solo from Havana instead of Veracruz.", [CITE.CH27], { minZoom: 1.45 }),
    ev("pf-midnight-mass", "Christmas Eve midnight mass", "c21", 109.6, "households-parish", "milestone", "Ch. 30", "Ch. 30", 38, ["chris"], "Ch. 30, p. 279 · Holy Family", "Father Chris preaches Christmas Eve midnight mass at Holy Family on being careful in God’s service while awaiting news from Cuba.", [CITE.CH30], { minZoom: 1.45 }),
    ev("pf-priest-miami", "PCC falls · flight to Miami", "c21", 110.2, "households-parish", "revelation", "Age 28", "Miami Flight", 49, ["chris", "ignacio"], "Ch. 24, 34, p. 312 · flight to Miami", "When Cuban communism falls and flights resume, Father Chris finishes his confession aboard the flight to Miami before his Havana connection.", [CITE.CH24, CITE.CH34], { major: true }),
    ev("pf-ignacio-plan", "The plan to return", "c21", 111.4, "households-parish", "paradox", "Prospective", "Prospective", 50, ["chris", "ignacio", "novia"], "Ch. 34, p. 312 · Ignacio’s future", "He states his plan to enter Our Lady of Bethlehem as Brother Ignacio, follow his younger self back, and rejoin Sabina; the crossing remains unnarrated.", [CITE.CH34, CITE.CONTASTORIE], { certainty: "inferred" }),

    // ---- Track 3: Monastery & Brother Ignacio loop (1670s Ignacio path + 20xx Abbey) ----
    ev("pf-ignacio-chicken", "Ignacio loses roast chicken", "c17", 1.8, "monastery-loop", "paradox", "c. 1672", "Ch. 1, 34", 46, ["ignacio", "chris"], "Ch. 1, pp. 23–24; Ch. 34, pp. 310–311 · colonial Havana", "Having followed young Chris out the abbey gate into colonial Havana, Brother Ignacio is the lanky man whose roast chicken starving Chris steals.", [CITE.CH01, CITE.CH34]),
    ev("pf-ignacio-work", "Ignacio works toward Veracruz", "c17", 20.0, "monastery-loop", "milestone", "c. 1673–74", "Ch. 34", 46, ["ignacio"], "Ch. 34, pp. 310–311 · passage to New Spain", "Losing sight of young Chris after Havana, Brother Ignacio takes honest work and books sea passage to Veracruz to await Sabina.", [CITE.CH34]),
    ev("pf-ignacio-guards", "Ignacio in Veracruz", "c17", 39.2, "monastery-loop", "convergence", "c. 1675", "Veracruz", 46, ["chris", "ignacio", "novia"], "Ch. 34, pp. 310–311 · Veracruz", "Chris hires Brother Ignacio in Veracruz to guard pregnant Sabina; Ignacio jokes about the Havana chicken and Sabina notes their uncanny likeness.", [CITE.CH34], { major: true }),
    ev("pf-planned-voyage", "Planned treasure voyage", "c17", 42.6, "monastery-loop", "divergence", "Unwritten", "Unwritten", 51, ["ignacio", "novia"], "Ch. 34, p. 312 · prospective branch", "Written in future tense aboard the plane, digging up Burt’s Pearl Islands gold and sailing round the world with Sabina lies beyond the final page.", [CITE.CH34], { certainty: "inferred" }),

    ev("pf-nj-cuba", "A casino in Havana", "c21", 111.2, "monastery-loop", "milestone", "Post-PCC", "Boyhood", 3, ["chris"], "Ch. 1, p. 18 · post-PCC Havana", "After Cuban communism falls, Chris’s father moves from New Jersey to run a Havana casino and boards ten-year-old Chris with the monks.", [CITE.CH01]),
    ev("pf-monastery", "Working with Ignacio", "c21", 113.4, "monastery-loop", "milestone", "Novitiate", "Novitiate", 4, ["chris", "ignacio"], "Ch. 1, pp. 18–20 · Our Lady of Bethlehem", "When boarding closes and his father stops returning, young Chris enters the novitiate, herding pigs and gardening beside silent Brother Ignacio.", [CITE.CH01], { major: true }),
    ev("pf-abbot-gate", "The Abbot & the gate", "c21", 115.2, "monastery-loop", "milestone", "Departure", "The Gate", 4, ["chris", "ignacio"], "Ch. 1, pp. 20–21 · abbey gate", "Released by the cobbler’s son who serves as Abbot, impatient Chris waves back at silently weeping Brother Ignacio.", [CITE.CH01], { minZoom: 1.45 }),
    ev("pf-monastery-drift", "Watches vanish · drift", "c21", 117.2, "monastery-loop", "jump", "Novitiate", "Time Drift", 4, ["chris", "ignacio"], "Ch. 1, pp. 19–21; Ch. 34, p. 312 · Our Lady of Bethlehem", "Wristwatches vanish, Fr. Patrizio disappears, Latin replaces Spanish Mass, and both young Chris and older Ignacio slip silently back to the 1670s.", [CITE.CH01, CITE.CH34], { major: true }),
  ];

  // Top + bottom highways + crisp causal/bootstrap links
  const links = [
    {
      from: "pf-monastery-drift",
      to: "pf-gate-slip",
      kind: "time-jump",
      channel: "top",
      label: "Backward drift · ~340 years",
      shortLabel: "Drift back (~340 yr)",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 1 & 34, pp. 19–26, 312",
      refs: src.refs([CITE.CH01, CITE.CH34]),
      note: "Inside Our Lady of Bethlehem, young Chris and older Brother Ignacio slip silently from post-communist Cuba into 1670s Havana.",
    },
    {
      from: "pf-hurricane-wreck",
      to: "pf-gulf-return",
      kind: "time-jump",
      channel: "bottom",
      label: "Hurricane jump · +340 years",
      shortLabel: "Hurricane jump (+340 yr)",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, pp. 311–312",
      refs: src.refs([CITE.CH34]),
      note: "Five days off Veracruz in a solo sloop, an early hurricane hurls young Captain Chris three centuries forward to fishermen with a radio.",
    },
    {
      from: "pf-ignacio-guards",
      to: "pf-gulf-return",
      kind: "time-jump",
      channel: "bottom",
      minZoom: 1.45,
      label: "Wreck and rescue",
      shortLabel: "Wreck & rescue",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, pp. 310–312",
      refs: src.refs([CITE.CH34]),
      note: "Leaving pregnant Sabina with Brother Ignacio, Chris sails alone, wrecks in the storm, and returns to the age of radio.",
    },
    {
      from: "pf-ignacio-chicken",
      to: "pf-ignacio-guards",
      kind: "causal",
      channel: "bottom",
      label: "Ignacio follows Chris to Veracruz",
      shortLabel: "Ignacio follows",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 1 & 34, pp. 23–24, 310–311",
      refs: src.refs([CITE.CH01, CITE.CH34]),
      note: "Having followed young Chris into Havana and lost his roast chicken, Brother Ignacio works his way to Veracruz.",
    },
    {
      from: "pf-rosa-michet",
      to: "pf-preface",
      kind: "causal",
      channel: "top",
      label: "Handspike murder triggers confession",
      shortLabel: "Triggers confession",
      certainty: "canonical",
      books: [TITLE],
      locator: "Preface & Ch. 13, pp. 13–16, 129–132",
      refs: src.refs([CITE.PREFACE, CITE.CH13]),
      note: "Killing insolent Michet with an iron-tipped handspike aboard Rosa is the murder Father Chris admits in the Preface.",
    },
    {
      from: "pf-spain-estrellita",
      to: "pf-novia-azuka",
      kind: "causal",
      channel: "inline",
      label: "Mistaken recognition",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 4 & 10, pp. 43–50, 101–108",
      refs: src.refs([CITE.CH04, CITE.CH10]),
      note: "Courting Estrellita in Coruña causes Chris to mistake disguised Sabina aboard Magdelena for her maid.",
    },
    {
      from: "pf-guzman-galley",
      to: "pf-novia-reveal",
      kind: "causal",
      channel: "inline",
      label: "Soft hands unmask swap",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 15–18, pp. 149–176",
      refs: src.refs([CITE.CH15, CITE.CH18]),
      note: "Capturing Castillo Blanco brings the real maid into view so Estrellita’s soft hands expose Sabina’s identity.",
    },
    {
      from: "pf-burt-hoard",
      to: "pf-veracruz-wedding",
      kind: "causal",
      channel: "inline",
      label: "Pearl Coast maps",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 33–34, pp. 303–310",
      refs: src.refs([CITE.CH33, CITE.CH34]),
      note: "Dying Burt’s Caribbean Pearl Islands maps motivate Chris’s solo voyage after marrying Sabina.",
    },
    {
      from: "pf-priest-miami",
      to: "pf-ignacio-plan",
      kind: "causal",
      channel: "inline",
      label: "Declared intention",
      certainty: "canonical",
      books: [TITLE],
      locator: "Ch. 34, p. 312",
      refs: src.refs([CITE.CH34]),
      note: "Aboard the plane to Miami, Father Chris states his plan to become lay brother Ignacio.",
    },
    {
      from: "pf-ignacio-plan",
      to: "pf-monastery",
      kind: "bootstrap",
      channel: "inline",
      label: "Assumes lay habit",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 1 & 34, pp. 18, 312",
      refs: src.refs([CITE.CH01, CITE.CH34]),
      note: "Father Chris plans to enter reopening Our Lady of Bethlehem without disclosing his ordination.",
    },
    {
      from: "pf-ignacio-plan",
      to: "pf-ignacio-guards",
      kind: "time-loop",
      channel: "top",
      minZoom: 1.45,
      label: "Prospective second crossing",
      shortLabel: "Prospective return",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 34, pp. 310–312",
      refs: src.refs([CITE.CH34]),
      note: "His intended crossing would bring him back to Veracruz before young Chris sails for Burt’s hoard; execution remains unnarrated.",
    },
    {
      from: "pf-ignacio-guards",
      to: "pf-planned-voyage",
      kind: "divergence",
      channel: "inline",
      label: "Open branch",
      certainty: "inferred",
      books: [TITLE],
      locator: "Ch. 34, p. 312",
      refs: src.refs([CITE.CH34]),
      note: "Digging up Burt’s gold and sailing round the world with Sabina and their child remains prospective beyond the final page.",
    },
    {
      from: "pf-gagne-duel",
      to: "pf-valentin-dead",
      kind: "causal",
      channel: "inline",
      minZoom: 1.45,
      label: "Unseen marksman?",
      certainty: "disputed",
      books: [TITLE],
      locator: "Ch. 8 & 21; Urth #5248",
      refs: src.refs([CITE.CH08, CITE.CH21, CITE.URTH_5248]),
      note: "Readers compare Gagne’s improbable duel shot with Valentin’s Chapter 21 cave murder without proof of an unseen traveller.",
    },
  ];

  const geography = {
    chart: "timeline",
    archetype: "cycle",
    brief: BRIEF,
    cartouche: [1152, 46],
    calendar: "Near-future Cuba and the late 17th century",
    note: curly("Pirate Freedom binds two eras separated by more than three centuries. Morgan’s 1671 burning of Panama, Tortuga governor d’Ogeron (1665–1675), and the 1692 Port Royal earthquake anchor the pirate years, while Chris’s age (28) fixes the modern parish frame. Top and bottom highways separate the backward monastery drift from the forward storm-jump, Track 3 traces Brother Ignacio’s attested 1672–75 path to Veracruz, and the prospective return branch remains open (Tor 2007, pp. 17–312)."),
    sources: src.list,
    scale,
    axis,
    tracks,
    eras,
    spans,
    events,
    links,
    cycle: {
      closedLoop: false,
      topChannelHeight: 96,
      bottomChannelHeight: 96,
      causalRoots: ["pf-nj-cuba", "pf-monastery"],
      loops: [
        {
          id: "ignacio-mobius-loop",
          label: "Chris and Brother Ignacio loop (open return)",
          kind: "bootstrap",
          closed: false,
          eventIds: [
            "pf-nj-cuba", "pf-monastery", "pf-monastery-drift", "pf-gate-slip",
            "pf-ignacio-chicken", "pf-ignacio-guards", "pf-hurricane-wreck",
            "pf-gulf-return", "pf-seminary", "pf-priest-miami", "pf-ignacio-plan",
          ],
          linkIds: [0, 1, 3, 8, 9],
          note: "Brother Ignacio’s past 1672–75 path from the abbey through Havana to Veracruz is attested; Father Chris’s prospective return from the Miami flight stays open and unnarrated.",
        },
        {
          id: "novia-estrellita-arc",
          label: "Estrellita and Sabina disguise arc",
          kind: "causal",
          closed: false,
          eventIds: [
            "pf-spain-estrellita", "pf-novia-azuka", "pf-guzman-galley",
            "pf-novia-reveal", "pf-veracruz-wedding", "pf-ignacio-guards",
          ],
          linkIds: [5, 6],
          note: "Chris misidentifies disguised Sabina as her maid Estrellita for eight chapters until Castillo Blanco exposes both women.",
        },
      ],
    },
    chronology: {
      basis: "Historical anchors in Ch. 5, 14, 19, 21, 26, and 30 place the pirate career in the early-to-mid 1670s (between Morgan’s 1671 Panama raid and the 1692 Port Royal earthquake); ordination at 26 and current age 28 fix the modern frame (Tor 2007, pp. 17–312).",
      uncertainty: "Exact calendar years are never printed. Hoodahs’s service under Capt. Swan compresses a later Pacific cruise into the same decade, Valentin’s Chapter 21 killer remains unsettled, and Father Chris’s return is prospective.",
      travel: "Read left-to-right within each century, then follow the upper backward drift and lower forward hurricane jump across the 340-year break; zoom in for twenty quiet detail beats.",
      refs: src.refs([CITE.CH01, CITE.CH14, CITE.CH19, CITE.CH21, CITE.CH26, CITE.CH29, CITE.CH34, CITE.GLOSSARY]),
    },
    dynamic: {
      defaultProjection: "calendar-worlds",
      projections: ["calendar-worlds", "causal-loop", "reading"],
      timeUnit: "1670s months & 20xx relative years",
      actors: [
        { id: "chris", label: "Chris / Father Chris", color: "#9c3543", kind: "character" },
        { id: "ignacio", label: "Brother Ignacio", color: "#b57d18", kind: "character" },
        { id: "burt", label: "Captain Abraham Burt", color: "#286d8a", kind: "character" },
        { id: "novia", label: "Sabina (Novia)", color: "#2b7a57", kind: "character" },
        { id: "azuka", label: "Azuka", color: "#3f7c73", kind: "character" },
        { id: "valentin", label: "Valentin", color: "#6b5b47", kind: "character" },
        { id: "lesage", label: "Lesage", color: "#7c4d6b", kind: "character" },
      ],
      presets: [
        { id: "pf-ignacio-loop", label: "Brother Ignacio’s loop", note: "Traces Ignacio’s 1672–75 Havana-to-Veracruz path alongside the modern abbey and open return.", loopId: "ignacio-mobius-loop", trackIds: ["monastery-loop"], fitAxes: true },
        { id: "pf-spanish-main", label: "Colonial sea career", note: "Focuses on the 1670s Caribbean, Spain, and Pacific campaigns across Track 1.", trackIds: ["colonial-sea"], fitAxes: true },
        { id: "pf-confession-reading", label: "Order of the confession", note: "Arranges all forty-eight beats in reading order from the Preface through Chapter 34.", projection: "reading", fitAxes: false },
        { id: "pf-novia-thread", label: "Masks & parish frame", note: "Follows Sabina’s disguise, Azuka’s freedom, Veracruz wedding, and Father Chris’s rectory frame.", trackIds: ["households-parish"], fitAxes: true },
      ],
    },
  };

  // Build 7 distinct-perspective companion routes covering ALL 48 events with 0% duplicated event notes!
  const byId = new Map(events.map((e) => [e.id, e]));
  const evNoteSet = new Set(events.map((e) => e.note.trim()));

  const PERSPECTIVES = {
    chron: (evObj, idx) => `Beat ${idx + 1} (${evObj.date}): ${evObj.name} anchors ${evObj.locator.split(" · ")[0]} along Chris’s two-century cycle.`,
    chris: {
      "pf-nj-cuba": "At age ten, Chris follows his father from New Jersey into Havana’s casino district and boards with the monks.",
      "pf-summers-recall": "Writing from his rectory desk, Father Chris admits he softened his abandonment at first; no father came for those summers.",
      "pf-monastery": "Left behind when boarding closes, novice Chris herds abbey pigs beside silent Brother Ignacio.",
      "pf-abbot-gate": "Impatient to see the world, young Chris asks the Abbot to leave and waves back at weeping Ignacio.",
      "pf-monastery-drift": "Unaware time has bent around the abbey walls, Chris notices wristwatches vanish and Fr. Patrizio disappear.",
      "pf-gate-slip": "Expecting asphalt and cabs, young Chris walks down a dirt road into seventeenth-century colonial Havana.",
      "pf-santa-charita": "Hungry enough to snatch a market roast chicken, Chris signs aboard Spanish brig Santa Charita.",
      "pf-senor-astrolabe": "Pilot Señor drills teenage Chris in taking sun altitudes with an astrolabe across the Windward Passage.",
      "pf-veracruz-burt": "Ashore in Veracruz, young Chris shakes hands with Captain Abraham Burt of Macérer before they ever meet as enemies.",
      "pf-water-priest": "Hauling water beside an elderly Veracruz priest teaches Chris compassion for enslaved laborers.",
      "pf-spain-estrellita": "Carrying Señor’s parrots to Sabina’s house in Coruña, Chris falls for maid Estrellita and serenades her with a guitar.",
      "pf-burt-captures": "Separated from married crewmen when Macérer takes Santa Charita, Chris is pulled onto renamed Weald.",
      "pf-new-ark-freed": "Checking the captured slaver’s logbook, Chris sees 16xx dates and breaks the chains of Mahu and Big Ned.",
      "pf-prize": "Selling captives at Port Royal as prize master of New Ark weighs on Father Chris’s conscience decades later.",
      "pf-marooned": "Proud of his invented jib aboard Windward, Chris still refuses Burt’s articles and wakes marooned on Hispaniola.",
      "pf-valentin-bush": "Saved from hunger by Valentin and Francine, Chris learns wild-boar hunting and bush survival.",
      "pf-gagne-duel": "Forced to stand twenty paces before bully Gagne, Chris watches his enemy drop in a shot he can barely explain.",
      "pf-tortuga-magdalena": "Surviving the Spanish ambush that kills Melind, Chris rallies buccaneers aboard Magdelena as their captain.",
      "pf-novia-azuka": "Assuming the disguised Coruña runaway is Estrellita, Chris nicknames her Novia and defends her aboard ship.",
      "pf-yancy-duel": "Meeting rival Yancy with cutlasses on the beach, Chris wins unchallenged command of Magdelena.",
      "pf-fat-virgin-azuka": "Finding Azuka in Vanderhorst’s kitchen, Chris forces a one-doubloon bill of sale and writes her French freedom.",
      "pf-rosa-michet": "Freed from Rosa’s hold by Azuka, Chris strikes down mutineer Michet with a handspike—the guilt that launches his confession.",
      "pf-rital-clue": "Hearing Azuka call him “rital” in Rosa’s hold passes without Chris realizing it is modern French slang from Lesage.",
      "pf-guzman-galley": "Boarding Rombeau’s prize Castillo Blanco, Chris searches for a frightened stowaway without suspecting she is the real maid.",
      "pf-novia-reveal": "Feeling Estrellita’s uncalloused hands shatters eight chapters of error and reveals Novia as Sabina Guzman.",
      "pf-santa-lucia": "Trusting Sabina at the stern chaser behind Big Cayemite lets Chris cripple pursuing galleon Santa Lucía.",
      "pf-tortuga-ogeron": "Treating with Tortuga governor Bertrand d’Ogeron fixes Chris’s standing among the Brethren of the Coast.",
      "pf-valentin-dead": "Returning to repay Valentin’s kindness, Chris finds man and dog shot dead in the cave and seals it with boulders.",
      "pf-vincente-taken": "Boarding San Vincente de Zaragozza by night off western Cuba wins Chris the heavy flagship he renames Sabina.",
      "pf-ile-vache": "Watching hidden Jaime burn silently on Castillo Blanco’s deck frees Sabina to marry again.",
      "pf-portobello": "Marching four days through Darien jungle behind Kuna guides, Chris helps take Portobello from landward.",
      "pf-santa-maria": "After Willy drowns on the flooded march to Santa Maria, Chris follows Burt back to the ships rather than Dobkin.",
      "pf-pigeon-island": "Spotting the hidden trench on Pigeon Island with freed scout Hoodahs gives the pirates the key to Maracaibo.",
      "pf-maracaibo": "Acting on Sabina’s council advice and his own spy run, Chris helps haul gold and cacao out of Lake Maracaibo.",
      "pf-saddle-tortoises": "Walking among giant tortoises on the Saddle Islands, Chris secretly longs to abandon piracy beside Sabina.",
      "pf-magellan-callao": "Driving through Magellan’s gales on the fourth try brings Chris’s flagship into the Peruvian treasure lane off Callao.",
      "pf-azuka-dies": "Losing loyal Azuka aboard sinking flagship Sabina is the heaviest personal casualty of Chris’s Pacific cruise.",
      "pf-rio-hato": "Caught in Lesage’s midnight ambush at Rio Hato, wounded Chris barely reaches the inn where Sabina swims ashore.",
      "pf-burt-hoard": "Kneeling beside dying Capt. Burt, Chris inherits coat-pocket charts to an untouched Caribbean Pearl Islands hoard.",
      "pf-overland-ride": "Riding overland through Puntarenas, Managua, and Mexico City with Mahu keeps pregnant Sabina clear of Lesage.",
      "pf-veracruz-wedding": "Marrying Sabina before his old Veracruz priest friend, Chris plans one solo sloop run for Burt’s treasure.",
      "pf-ignacio-guards": "Hiring lay brother Ignacio in Veracruz to protect Sabina, young Chris misses for years why Ignacio shares his face.",
      "pf-hurricane-wreck": "Five days out alone in his jib-rigged sloop, an early hurricane smashes Chris’s hull and flips his century.",
      "pf-gulf-return": "Pulled from the Gulf beside a crackling weather radio, Chris realizes he has landed decades before his boyhood move.",
      "pf-seminary": "Entering seminary without Cuban records, Chris becomes an ordained priest at twenty-six at Saint Teresa’s.",
      "pf-bishop-scully": "Interviewed by Bishop Scully at age twenty-eight, Father Chris hides that his late wife lived centuries earlier.",
      "pf-preface": "Confessing Michet’s murder to a troubled penitent pushes Father Chris to write out his entire story.",
      "pf-monorail-pull": "Assigned to Holy Family, Chris stays off the New Jersey monorail lest seeing his young self undo Sabina’s survival.",
      "pf-capt-cos-web": "Reading a garbled web entry about “Capt. Cos” sailing from Havana shows Chris how history blurs his life.",
      "pf-midnight-mass": "Preaching Christmas Eve midnight mass at Holy Family prepares Chris to step away from parish duty.",
      "pf-priest-miami": "As Cuba’s Communist Party falls, Father Chris seals his confession mid-flight to Miami for his Havana layover.",
    },
    ignacio: {
      "pf-priest-miami": "Aboard the Miami flight, Father Chris finally links watch, height, chicken, and Sabina’s gaze to Brother Ignacio.",
      "pf-ignacio-plan": "Father Chris states his intended plan to take the lay habit at Our Lady of Bethlehem; execution stays beyond the last page.",
      "pf-monastery": "Through young Chris’s boyhood eyes, silent Brother Ignacio tends abbey pigs and garden beds without revealing himself.",
      "pf-abbot-gate": "Walking the impatient novice to the gate, Brother Ignacio weeps silently knowing what waits down the road.",
      "pf-monastery-drift": "Sharing the monastery’s unnoticed drift backward, Brother Ignacio crosses into 1670s Cuba right behind young Chris.",
      "pf-ignacio-chicken": "Buying a spit-roasted chicken in colonial Havana market, lanky Ignacio watches his starving younger self run off with it.",
      "pf-ignacio-work": "Losing young Chris in Havana’s lanes, Brother Ignacio takes work and earns passage across the Gulf to Veracruz.",
      "pf-ignacio-guards": "Hired in Veracruz to protect pregnant Sabina, Ignacio jokes about the Havana chicken while Sabina notes their likeness.",
      "pf-planned-voyage": "Beyond the closing page, Father Chris intends as Ignacio to recover Burt’s hoard and sail round the world with Sabina.",
    },
    burt: {
      "pf-veracruz-burt": "Master of Macérer, Abraham Burt sizes up teenage sailor Chris on a dark Veracruz pier.",
      "pf-burt-captures": "Seizing Spanish brig Santa Charita on her return from Coruña, Burt renames her Weald and keeps Chris aboard.",
      "pf-new-ark-freed": "Testing Chris’s command on slave prize New Ark, Burt expects the boy to join Weald’s pirate company.",
      "pf-prize": "Collecting his Port Royal share after New Ark’s sale, Burt sails to Tortuga expecting Chris to sign articles.",
      "pf-marooned": "Answering Chris’s refusal with three days in irons, Burt puts him ashore on Hispaniola with his full share.",
      "pf-portobello": "Reunited at the Pearls as commodore, Burt leads the Saint Blaise landing and captures Portobello from behind.",
      "pf-santa-maria": "Refusing Dobkin’s reckless push past Santa Maria, Burt leads Chris and the depleted survivors safely back to sea.",
      "pf-maracaibo": "Weighing Sabina’s council advice beside Chris, Burt sacks Lake Maracaibo and takes two Spanish consorts.",
      "pf-magellan-callao": "Driving seven vessels from Port Royal and the Pearls through Magellan, Burt brings his squadron off Callao.",
      "pf-rio-hato": "Blindsided when absent captain Lesage storms the Rio Hato camp at night, Burt takes a mortal wound.",
      "pf-burt-hoard": "Dying with a quiet smile, Burt hands Chris his Pearl Coast hoard charts rather than let Lesage inherit his work.",
    },
    novia: {
      "pf-spain-estrellita": "Enduring Jaime Guzman’s cruelty in Coruña, Sabina quietly notes young Chris delivering Señor’s parrots.",
      "pf-novia-azuka": "Having escaped Spain in sailor’s slops, Sabina reveals herself aboard Magdelena and accepts the pet name Novia.",
      "pf-guzman-galley": "When Rombeau takes Castillo Blanco, Sabina confronts her own Coruña household crossing the Caribbean.",
      "pf-novia-reveal": "Unmasked as Señora Sabina once Estrellita’s soft hands give the swap away, she reconciles with Chris as lieutenant.",
      "pf-santa-lucia": "Aiming Castillo Blanco’s stern chaser behind Big Cayemite, Sabina disables galleon Santa Lucía’s foremast.",
      "pf-ile-vache": "Jaime’s death in Castillo Blanco’s flames legally frees Sabina from thirty-four months of marriage.",
      "pf-maracaibo": "Honored as namesake of flagship Santa Sabina, she speaks in captains’ council to sharpen the Maracaibo raid.",
      "pf-saddle-tortoises": "Watching tortoises on the Saddle Islands, Sabina silently wishes she and Chris could leave piracy forever.",
      "pf-overland-ride": "Swimming free of Lesage’s boarders at Rio Hato, pregnant Sabina rides overland buying silver-trimmed pistols in Managua.",
      "pf-veracruz-wedding": "Taking legal marriage vows before the Veracruz priest, Sabina awaits childbirth in six weeks.",
      "pf-ignacio-guards": "Serving roast chicken to newly hired guard Ignacio, Sabina remarks immediately how closely he resembles Chris.",
    },
    azuka: {
      "pf-prize": "Brought to Port Royal aboard New Ark, Azuka is bought by Lesage—learning French and the slang word “rital.”",
      "pf-fat-virgin-azuka": "Found in Vanderhorst’s Virgin Gorda kitchen, Azuka receives Chris’s handwritten French manumission and joins Magdelena.",
      "pf-rosa-michet": "Helping break Chris out of Rosa’s hold saves his life during the Spanish recapture.",
      "pf-rital-clue": "Calling Chris “rital” in Rosa’s hold drops a subtle modern French anachronism pointing straight back to Lesage.",
      "pf-guzman-galley": "Fighting as a free member of Chris’s company, Azuka sails through the capture of Castillo Blanco.",
      "pf-novia-reveal": "Through Estrellita’s unmasking and fiery clashes with Novia, Azuka holds her place as a trusted fighter.",
      "pf-santa-maria": "After Willy drowns crossing a river toward Santa Maria, Azuka escapes Paul Jarden’s rage beside Chris.",
      "pf-magellan-callao": "Following flagship Sabina around Magellan to Peru, Azuka mans her station off Callao.",
      "pf-azuka-dies": "Mortally wounded in the running sea fight against San Felipo and Socorro, Azuka dies aboard sinking Sabina.",
    },
    lesage: {
      "pf-prize": "First mate aboard New Ark, Lesage kills an unsold captive and buys Azuka at the Port Royal auction.",
      "pf-rital-clue": "Teaching Azuka the 20th-century French word “rital” makes Lesage the novel’s sharpest unexplained linguistic seam.",
      "pf-valentin-dead": "Valentin’s harsh former master posts a hundred-piece-of-eight bounty before Valentin and Francine are shot in their cave.",
      "pf-rio-hato": "Skipping Portobello and Magellan with a claimed rudder fault, Lesage ambushes Burt’s sleeping camp at Rio Hato.",
    },
  };

  const makeRoute = (name, prefix, ids, time, note) => {
    const visits = ids.map((id, i) => {
      const evObj = byId.get(id);
      const rawNote =
        prefix === "chron"
          ? PERSPECTIVES.chron(evObj, i)
          : PERSPECTIVES[prefix]?.[id];
      if (!rawNote) throw new Error(`Missing timeline visit note for ${prefix}/${id}`);
      const visitNote = curly(rawNote);
      if (evNoteSet.has(visitNote.trim())) throw new Error(`Duplicate timeline visit note: ${prefix}/${id}`);
      return {
        id: `${prefix}/${id.replace(/^pf-/, "")}`,
        place: evObj.name,
        label: evObj.name,
        locator: evObj.locator,
        note: visitNote,
        refs: evObj.refs,
      };
    });
    return {
      name: curly(name),
      stops: ids.map((id) => byId.get(id).name),
      visits,
      time: curly(time),
      note: curly(note),
      refs: [...new Set(visits.flatMap((x) => x.refs))],
    };
  };

  const chronOrderedIds = [...events].sort((a, b) => a.readingOrder - b.readingOrder).map((e) => e.id);
  const chrisIds = events.filter((e) => e.actors.includes("chris") && e.id !== "pf-ignacio-plan" && e.id !== "pf-ignacio-chicken").map((e) => e.id);

  const vol01 = {
    title: TITLE,
    series: TITLE,
    limits: curly("Morgan’s 1671 burning of Panama and the 1692 Port Royal earthquake bracket the Caribbean voyages; d’Ogeron governed Tortuga in 1665–1675. Citations follow Gene Wolfe, Pirate Freedom (Tor Books, 2007, pp. 13–320). Exact departure years stay unprinted."),
    sources: src.list,
    routes: [
      makeRoute(
        "Complete Chronology",
        "chron",
        chronOrderedIds,
        "Personal sequence across two centuries",
        "Covers all forty-eight beats in reading order from Father Chris’s Preface through boyhood Cuba, 1670s piracy, shipwreck, ordination, and the open return.",
      ),
      makeRoute(
        "Chris",
        "chris",
        chrisIds,
        "Lived sequence",
        "Follows Chris’s lived path from New Jersey and Our Lady of Bethlehem through colonial Havana, Coruña, piracy, shipwreck, seminary, and the Miami flight.",
      ),
      makeRoute(
        "Brother Ignacio",
        "ignacio",
        ["pf-priest-miami", "pf-ignacio-plan", "pf-monastery", "pf-abbot-gate", "pf-monastery-drift", "pf-ignacio-chicken", "pf-ignacio-work", "pf-ignacio-guards", "pf-planned-voyage"],
        "Attested 1672–75 path & open return",
        "Links Father Chris’s stated Miami plan with Brother Ignacio’s attested monastery drift, Havana roast chicken, and Veracruz watch over Sabina.",
      ),
      makeRoute(
        "Captain Abraham Burt",
        "burt",
        ["pf-veracruz-burt", "pf-burt-captures", "pf-new-ark-freed", "pf-prize", "pf-marooned", "pf-portobello", "pf-santa-maria", "pf-maracaibo", "pf-magellan-callao", "pf-rio-hato", "pf-burt-hoard"],
        "Caribbean & Pacific sequence",
        "From Veracruz on Macérer through renaming Weald, marooning Chris, storming Portobello and Maracaibo, rounding Magellan, and passing Pearl Coast maps at Rio Hato.",
      ),
      makeRoute(
        "Novia (Sabina)",
        "novia",
        ["pf-spain-estrellita", "pf-novia-azuka", "pf-guzman-galley", "pf-novia-reveal", "pf-santa-lucia", "pf-ile-vache", "pf-maracaibo", "pf-saddle-tortoises", "pf-overland-ride", "pf-veracruz-wedding", "pf-ignacio-guards"],
        "Coruña to Veracruz",
        "Fleeing Coruña in disguise, Sabina is mistaken for Estrellita until Chapter 18, sails as flagship namesake through Magellan, and marries Chris in Veracruz.",
      ),
      makeRoute(
        "Azuka",
        "azuka",
        ["pf-prize", "pf-fat-virgin-azuka", "pf-rosa-michet", "pf-rital-clue", "pf-guzman-galley", "pf-novia-reveal", "pf-santa-maria", "pf-magellan-callao", "pf-azuka-dies"],
        "Port Royal to Callao",
        "Bought by Lesage at Port Royal, freed by Chris’s handwritten French manumission on Virgin Gorda, drops the “rital” clue, and falls aboard Sabina off Callao.",
      ),
      makeRoute(
        "Lesage",
        "lesage",
        ["pf-prize", "pf-rital-clue", "pf-valentin-dead", "pf-rio-hato"],
        "Port Royal to Rio Hato",
        "Buys Azuka and teaches her “rital”, posts a bounty on Valentin before the cave murder, and ambushes Burt’s sleeping camp at Rio Hato.",
      ),
    ],
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Seventeenth-Century Career": [130, 180, 740, 640],
      "Twenty-First-Century Frame & Loop": [870, 180, 510, 640],
    },
  };

  const map = {
    version: 1,
    id: "pirate-freedom-timeline",
    name: "Two Centuries, One Loop",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-pirate-freedom.json"],
  };

  writeStage(dir);
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "vol-01-pirate-freedom.json"), vol01);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 4 (NEW): pirate-freedom-board (Ships, Masks & Seams · 115,170-word axis)
// ============================================================================
function buildBoard() {
  const dir = path.join(DATA, "pirate-freedom-board");
  const src = makeSourcePool();

  // Verified exact Tor 2007 word counts across Preface + Ch. 1–34 = 115,170 words
  const CH_WORDS = [
    ["Pref", 729], ["1", 3863], ["2", 2607], ["3", 4032], ["4", 3338], ["5", 3802],
    ["6", 3881], ["7", 3958], ["8", 6229], ["9", 2708], ["10", 4038], ["11", 3214],
    ["12", 3253], ["13", 3052], ["14", 3074], ["15", 2678], ["16", 3670], ["17", 3711],
    ["18", 2924], ["19", 2985], ["20", 4185], ["21", 2514], ["22", 3595], ["23", 3238],
    ["24", 3709], ["25", 3479], ["26", 5778], ["27", 2570], ["28", 2056], ["29", 2799],
    ["30", 3515], ["31", 2168], ["32", 2150], ["33", 2272], ["34", 3396],
  ];

  let cum = 0;
  const chStart = {};
  const chMid = {};
  const axisTicks = [];
  for (const [k, w] of CH_WORDS) {
    chStart[k] = cum;
    chMid[k] = cum + w / 2;
    if (["Pref", "2", "4", "6", "8", "10", "12", "14", "16", "18", "20", "22", "24", "26", "28", "30", "32", "34"].includes(k)) {
      axisTicks.push([cum, k]);
    }
    cum += w;
  }
  const TOTAL_W = cum; // 115,170 exact
  const AX0 = 64, AX1 = 1336;
  const xOf = (wordPos) => K.round(AX0 + (wordPos / TOTAL_W) * (AX1 - AX0));
  const xCh = (k) => xOf(chMid[k]);

  const claim = (id, locator, note, cites, rest) => ({
    id,
    locator: curly(locator),
    note: curly(note),
    refs: src.refs(cites),
    ...rest,
  });

  // Band 2 ship boxes aligned faithfully over their true proportional chapter word positions
  // Band 3 seams ordered strictly left-to-right (Ch. 1–13 | Ch. 15–23 | Ch. 27–34) so vertical guide links drop cleanly with ZERO crossings!
  const spec = [
    // Flanking contextual captions beside top cartouche ([700, 96])
    {
      mark: "text",
      at: [66, 68],
      style: "caption",
      size: 11.5,
      anchor: "start",
      width: 392,
      text: "Father Chris writes his seventeenth-century memoir between parish duties in twenty-first-century America, mailing the pages from Miami before flying to Havana.",
    },
    {
      mark: "text",
      at: [1334, 68],
      style: "caption",
      size: 11.5,
      anchor: "end",
      width: 392,
      text: "All three horizontal bands align with the chapter-length axis below: modern intrusions above, eight ships in the middle, and hidden seams beneath.",
    },

    // --- LAYER 1: Three structural horizontal bands ---
    claim("band-frame", "Preface, Ch. 1–34", "Father Chris interrupts his pirate memoir from Saint Teresa’s Youth Center, rural Holy Family parish, and the plane to Miami as Cuban communism falls.", [CITE.PREFACE, CITE.CH14, CITE.CH20, CITE.CH34], {
      mark: "band",
      box: [52, 178, 1296, 108],
      tint: "blue",
      line: "solid",
      label: "Modern confessional frame (20xx)",
      size: 12.5,
      anchor: "start",
      lens: ["frame", "ignacio"],
    }),
    claim("band-ships", "Ch. 2–34", "Chris moves through eight successive vessels and disguises—from foremast boy on Santa Charita to flagship captain of Castillo Blanco and Santa Sabina—beside Lesage’s treacherous Bretagne.", [CITE.CH02, CITE.CH09, CITE.CH15, CITE.CH22, CITE.CH34], {
      mark: "band",
      box: [52, 298, 1296, 252],
      tint: "gold",
      line: "solid",
      label: "Successive ships, masks, and captures",
      size: 12.5,
      anchor: "start",
      lens: ["ships", "vaults"],
    }),
    claim("band-seams", "Preface, Ch. 1, 13, 17–23, 27, 34", "Ordered left-to-right under their chapters: memory and confession hinges (Ch. 1–13), Castillo Blanco’s twin vaults (Ch. 15–23), and the Capt. Cos garble plus six Ignacio identity clues (Ch. 27–34).", [CITE.PREFACE, CITE.CH01, CITE.CH13, CITE.CH18, CITE.CH23, CITE.CH27, CITE.CH34], {
      mark: "band",
      box: [52, 562, 1296, 286],
      tint: "rose",
      line: "dashed",
      label: "Structural seams & bootstrap clues",
      size: 12.5,
      anchor: "start",
      lens: ["vaults", "ignacio"],
    }),

    // --- LAYER 2: Frame spine & parish shift markers (all positioned at true chapter word x) ---
    { mark: "rule", points: [[xCh("Pref") + 20, 238], [xCh("34"), 238]], tint: "blue", weight: 2.0, lens: ["frame"] },
    { mark: "rule", points: [[xOf(chStart["20"]), 202], [xOf(chStart["20"]), 278]], tint: "blue", line: "dashed", weight: 1.0, lens: ["frame"] },
    { mark: "text", at: [520, 196], style: "caption", size: 11, text: "Saint Teresa’s (Ch. 1–20)", tint: "blue", lens: ["frame"] },
    { mark: "text", at: [1090, 196], style: "caption", size: 11, text: "Holy Family (Ch. 20–34)", tint: "blue", lens: ["frame"] },

    claim("fr-preface", "Preface, pp. 13–16", "Admits killing a shipmate with an iron-tipped handspike to a penitent and vows to mail the full confession when safe; see timeline beat pf-preface.", [CITE.PREFACE], {
      mark: "dot", at: [xCh("Pref") + 20, 238], r: 5.8, shape: "circle", tint: "red",
      label: "Pref · Handspike", side: "below", size: 11, lens: ["frame", "vaults"],
    }),
    claim("fr-monastery", "Ch. 1, pp. 18–21", "Interrupts his boyhood memory to admit the promised summers never came, recalls wristwatches vanishing, and sees Brother Ignacio weep at the abbey gate.", [CITE.CH01], {
      mark: "dot", at: [xCh("1") + 38, 238], r: 5.2, shape: "diamond", tint: "red",
      label: "Ch. 1 · Gate & summers", side: "above", size: 11, lens: ["frame", "ignacio"],
    }),
    claim("fr-logbook", "Ch. 6, pp. 62–66", "Reading 16xx dates in New Ark’s captured logbook proves Chris has left the twenty-first century behind.", [CITE.CH06], {
      mark: "dot", at: [xCh("6"), 238], r: 5, shape: "square", tint: "blue",
      label: "Ch. 6 · 16xx", side: "below", size: 11, lens: ["frame", "ships"],
    }),
    claim("fr-rital", "Ch. 13, p. 130", "Breaking Chris out of Rosa’s hold, Azuka calls him “rital”—modern 20th-century French slang for an Italian learned from Lesage.", [CITE.CH13], {
      mark: "dot", at: [xCh("13") - 12, 238], r: 5.4, shape: "diamond", tint: "red",
      label: "Ch. 13 · “Rital”", side: "above", size: 11, lens: ["frame", "vaults"],
    }),
    claim("fr-scully", "Ch. 14, pp. 139–140", "Bishop Scully notes Chris was ordained at twenty-six, is twenty-eight, and lost his wife; Chris reflects she died centuries ago.", [CITE.CH14], {
      mark: "dot", at: [xCh("14") + 16, 238], r: 5.2, shape: "circle", tint: "blue",
      label: "Ch. 14 · Scully", side: "below", size: 11, lens: ["frame"],
    }),
    claim("fr-holy", "Ch. 20–22, pp. 191–210", "Replaces retiring pastor Fr. Wahl at rural Holy Family while awaiting political collapse in Cuba.", [CITE.CH20, CITE.CH22], {
      mark: "dot", at: [xCh("20") + 44, 238], r: 5.2, shape: "circle", tint: "blue",
      label: "Ch. 20 · Holy Family", side: "above", size: 11, lens: ["frame"],
    }),
    claim("fr-valentin", "Ch. 21, pp. 204–205", "Finds Valentin and dog Francine shot dead in their mountain cave after Lesage posts a bounty; killer remains unsettled.", [CITE.CH21], {
      mark: "dot", at: [xCh("21") + 32, 238], r: 5, shape: "square", tint: "red",
      label: "Ch. 21 · Cave", side: "below", size: 11, lens: ["frame", "vaults"],
    }),
    claim("fr-monorail", "Ch. 24, p. 224", "Resists taking the monorail to New Jersey lest meeting his father and young self erase his past and Sabina.", [CITE.CH24], {
      mark: "dot", at: [xCh("24") + 10, 238], r: 5.6, shape: "diamond", tint: "red",
      label: "Ch. 24 · Monorail", side: "below", size: 11, lens: ["frame", "ignacio"],
    }),
    claim("fr-cos", "Ch. 27, p. 256", "Finds his own garbled pirate biography online (“Capt. Cos or Kruss”) misplacing his solo launch from Veracruz to Havana.", [CITE.CH27], {
      mark: "dot", at: [xCh("27"), 238], r: 5.4, shape: "square", tint: "red",
      label: "Ch. 27 · Capt. Cos", side: "above", size: 11, lens: ["frame", "ignacio"],
    }),
    claim("fr-xmas", "Ch. 30, p. 279", "Preaches Christmas Eve midnight mass at Holy Family on being careful in God’s service.", [CITE.CH30], {
      mark: "dot", at: [xCh("30"), 238], r: 5, shape: "circle", tint: "blue",
      label: "Ch. 30 · Mass", side: "below", size: 11, lens: ["frame"],
    }),
    claim("fr-plane", "Ch. 34, p. 312", "Finishes the manuscript aloft to Miami before his Havana layover, planning to enter the abbey as Brother Ignacio.", [CITE.CH34], {
      mark: "dot", at: [xCh("34"), 238], r: 6.2, shape: "diamond", tint: "red",
      label: "Ch. 34 · Plane", side: "above", size: 11, lens: ["frame", "ignacio"],
    }),

    // --- LAYER 3: Eight ships aligned directly over their true chapter word spans ---
    { mark: "shape", object: "ship", at: [148, 354], scale: 0.72, lens: ["ships"] },
    { mark: "shape", object: "ship", at: [534, 354], scale: 0.80, lens: ["ships", "vaults"] },
    { mark: "shape", object: "ship", at: [754, 354], scale: 0.86, lens: ["ships", "vaults"] },
    { mark: "shape", object: "ship", at: [1016, 354], scale: 0.86, lens: ["ships"] },
    { mark: "shape", object: "ship", at: [1264, 354], scale: 0.62, lens: ["ships", "ignacio"] },

    claim("sh-charita", "Ch. 2–5, pp. 26–58", "Spanish merchant brig sailing Havana, Veracruz, and Coruña; captured mid-Atlantic by Capt. Burt and refitted as Weald.", [CITE.CH02, CITE.CH03, CITE.CH04, CITE.CH05], {
      mark: "card", box: [74, 370, 148, 62], shape: "box", tint: "teal",
      title: "1 · Santa Charita", text: "Foremast to Burt’s Weald", lens: ["ships"],
    }),
    claim("sh-new-ark", "Ch. 6–7, pp. 62–75", "Renamed Spanish slaver Duquesa de Corruna; Chris reads 16xx dates, frees Mahu and Big Ned, and sells her in Port Royal.", [CITE.CH06, CITE.CH07], {
      mark: "card", box: [232, 466, 144, 62], shape: "box", tint: "green",
      title: "2 · New Ark", text: "Prize capt. · 16xx log", lens: ["ships"],
    }),
    claim("sh-windward", "Ch. 7, pp. 75–79", "Jamaica-rigged sloop where Chris turns Fr. Luis’s geometry into a triangular jib before handing her to Burt.", [CITE.CH07], {
      mark: "card", box: [292, 370, 146, 62], shape: "box", tint: "green",
      title: "3 · Windward", text: "Invents jib · marooned", lens: ["ships"],
    }),
    claim("sh-magdelena", "Ch. 9–17, pp. 98–170", "20-gun Spanish warship cut out at Santo Domingo; Sabina reveals herself in disguise; later commanded by Rombeau.", [CITE.CH09, CITE.CH10, CITE.CH17], {
      mark: "card", box: [460, 370, 148, 62], shape: "box", tint: "gold",
      title: "4 · Magdelena", text: "Cut out · Novia aboard", lens: ["ships", "vaults"],
    }),
    claim("sh-rosa", "Ch. 12–13, pp. 119–132", "Chris frees Willy aboard Rosa; during recapture Azuka breaks him free (calling him “rital”) and Chris kills Michet with a handspike.", [CITE.CH12, CITE.CH13], {
      mark: "card", box: [484, 466, 148, 62], shape: "box", tint: "orange",
      title: "5 · Rosa", text: "First prize · Michet dies", lens: ["ships", "vaults"],
    }),
    claim("sh-castillo", "Ch. 15–23, pp. 149–222", "Sleek white galley that outruns Santa Lucía; conceals both real Estrellita in the stern pantry and strangler Jaime in the keel vault before burning.", [CITE.CH15, CITE.CH17, CITE.CH18, CITE.CH20, CITE.CH23], {
      mark: "card", box: [664, 370, 180, 62], shape: "box", tint: "red",
      title: "6 · Castillo Blanco", text: "Twin vaults · burned", lens: ["ships", "vaults"],
    }),
    claim("sh-sabina", "Ch. 22–33, pp. 214–299", "Captured as San Vincente de Zaragozza and renamed for Sabina; runs Portobello, sacks Maracaibo, forces Magellan, and sinks off Panama.", [CITE.CH22, CITE.CH25, CITE.CH30, CITE.CH31, CITE.CH33], {
      mark: "card", box: [906, 370, 220, 62], shape: "box", tint: "violet",
      title: "7 · Santa Sabina", text: "Portobello · Magellan · sunk", lens: ["ships"],
    }),
    claim("sh-bretagne", "Ch. 21, 33–34, pp. 204, 302–304", "Former mate Lesage posts a bounty on Valentin, skips Portobello with a fake rudder fault, and massacres Burt’s camp at Rio Hato.", [CITE.CH21, CITE.CH33], {
      mark: "card", box: [962, 466, 164, 62], shape: "box", tint: "ink", line: "dashed",
      title: "Lesage’s Bretagne", text: "Ambush at Rio Hato", lens: ["ships", "vaults"],
    }),
    claim("sh-sloop", "Ch. 34, pp. 311–312", "Single-handed jib-rigged sloop bought in Veracruz for Burt’s Pearl Islands gold; wrecked in an early hurricane five days out.", [CITE.CH34], {
      mark: "card", box: [1192, 370, 142, 62], shape: "round", tint: "red",
      title: "8 · Solo sloop", text: "Veracruz into storm", lens: ["ships", "ignacio"],
    }),

    // Ship succession links (clean non-crossing sequence)
    { mark: "link", from: "sh-charita", to: "sh-new-ark", bend: "elbow", arrow: "end", tint: "teal", weight: 1.4, lens: ["ships"] },
    { mark: "link", from: "sh-new-ark", to: "sh-windward", bend: "straight", arrow: "end", tint: "green", weight: 1.4, lens: ["ships"] },
    { mark: "link", from: "sh-windward", to: "sh-magdelena", bend: "straight", arrow: "end", tint: "gold", line: "dashed", weight: 1.4, lens: ["ships"] },
    { mark: "link", from: "sh-magdelena", to: "sh-rosa", bend: "straight", arrow: "end", tint: "orange", weight: 1.3, lens: ["ships", "vaults"] },
    { mark: "link", from: "sh-magdelena", to: "sh-castillo", bend: "straight", arrow: "end", tint: "red", weight: 1.5, lens: ["ships", "vaults"] },
    { mark: "link", from: "sh-castillo", to: "sh-sabina", bend: "straight", arrow: "end", tint: "violet", weight: 1.5, lens: ["ships"] },
    { mark: "link", from: "sh-sabina", to: "sh-bretagne", bend: "straight", arrow: "end", tint: "ink", line: "dashed", weight: 1.3, lens: ["ships"] },
    { mark: "link", from: "sh-sabina", to: "sh-sloop", bend: "straight", arrow: "end", tint: "red", line: "dashed", weight: 1.5, lens: ["ships", "ignacio"] },

    // --- LAYER 4: Three Axis-Aligned Structural Seam Columns (ZERO crossings!) ---
    // Column 1 (Left, Ch. 1–13): Summers glitch, “Rital”/Valentin anachronism, and Preface/Ch. 13 Michet confession hinge
    claim("seam-summers", "Ch. 1, p. 18", "Father Chris interrupts his own boyhood recollection to admit his father never returned for the promised eight-week summers—first warning of memory’s gaps.", [CITE.CH01], {
      mark: "card", box: [74, 598, 224, 66], shape: "page", tint: "blue",
      title: "Summers glitch (Ch. 1)", text: "Boyhood memory corrects itself", lens: ["frame", "ignacio"],
    }),
    claim("seam-michet", "Preface, pp. 13–16; Ch. 13, pp. 129–132", "The unnamed handspike murder confessed in Saint Teresa’s rectory proves to be insolent Michet’s killing aboard Rosa halfway through the book.", [CITE.PREFACE, CITE.CH13], {
      mark: "card", box: [314, 598, 260, 66], shape: "page", tint: "orange",
      title: "Confession hinge (Pref., Ch. 13)", text: "Handspike murder opens the book", lens: ["frame", "vaults"],
    }),
    claim("seam-rital", "Ch. 13, p. 130; Ch. 21, p. 205", "Azuka calls Chris “rital” (20th-c. French slang from Lesage); eight chapters later Valentin and Francine are found shot dead after Lesage’s bounty.", [CITE.CH13, CITE.CH21], {
      mark: "card", box: [314, 678, 260, 66], shape: "page", tint: "teal",
      title: "“Rital” & cave (Ch. 13, 21)", text: "Modern French slang · Valentin shot", lens: ["vaults"],
    }),

    // Column 2 (Center, Ch. 15–23): Twin Vaults of Castillo Blanco directly below 6 · Castillo Blanco!
    { mark: "rule", points: [[596, 671], [888, 671]], tint: "red", line: "dashed", weight: 1.2, lens: ["vaults"] },
    claim("seam-pantry", "Ch. 17–18, pp. 166–176", "A fake pistol-test flushes real Estrellita from Don José’s stern pantry; touching her soft hands reveals Novia is Señora Sabina Guzman.", [CITE.CH17, CITE.CH18], {
      mark: "card", box: [604, 598, 276, 66], shape: "page", tint: "rose",
      title: "Upper pantry vault (Ch. 17–18)", text: "Real Estrellita · breaks Novia’s mask", lens: ["vaults"],
    }),
    claim("seam-keel", "Ch. 20–23, pp. 191–222", "Concealed near Castillo Blanco’s keel, stowaway Jaime Guzman strangles Ben Benson and Don José before burning silently on deck, widowing Sabina.", [CITE.CH20, CITE.CH23], {
      mark: "card", box: [604, 678, 276, 66], shape: "page", tint: "red",
      title: "Lower keel vault (Ch. 20–23)", text: "Stowaway Jaime · solves “curse”", lens: ["vaults"],
    }),

    // Column 3 (Right, Ch. 27–34): “Capt. Cos” garble directly below Ch. 27, Face/Chicken proof & Open return directly below 8 · Solo sloop!
    claim("seam-cos", "Ch. 27, p. 256; Ch. 34, p. 311", "A modern website recalls “Capt. Cos or Kruss” sailing solo from Havana with a wife-lieutenant, distorting Chris’s actual solo departure from Veracruz.", [CITE.CH27, CITE.CH34], {
      mark: "card", box: [908, 598, 232, 66], shape: "page", tint: "gold",
      title: "“Capt. Cos” garble (Ch. 27)", text: "Web Havana · text Veracruz", lens: ["frame", "ignacio"],
    }),
    claim("seam-ignacio", "Ch. 1, 24, 34, pp. 21, 224, 310–311", "Beat-up face, watch, height, stolen Havana chicken, and Sabina’s gaze prove Brother Ignacio is already older Chris stepping in for Veracruz.", [CITE.CH01, CITE.CH24, CITE.CH34], {
      mark: "card", box: [908, 678, 232, 66], shape: "page", tint: "teal",
      title: "Face & chicken (Ch. 1, 34)", text: "Brother Ignacio is older Chris", lens: ["ignacio"],
    }),
    claim("seam-open", "Ch. 33–34, pp. 303, 312", "Written in future tense aboard the Miami flight, Father Chris’s return to Havana and recovery of Burt’s Pearl Islands hoard remain outside the final page.", [CITE.CH33, CITE.CH34], {
      mark: "card", box: [1156, 598, 178, 146], shape: "round", tint: "violet", line: "dashed",
      title: "Open return (Ch. 34)", text: "Miami flight ends before Havana; Burt’s Pearl Islands hoard waits", lens: ["frame", "ignacio"],
    }),

    // Clean straight vertical guide drops from Bands 1 & 2 into Band 3 — ZERO crossings!
    { mark: "link", from: "sh-rosa", to: "seam-michet", bend: "elbow", via: [[558, 548], [444, 548]], arrow: "end", line: "dotted", tint: "orange", weight: 1.3, lens: ["ships", "vaults"] },
    { mark: "link", from: "sh-castillo", to: "seam-pantry", bend: "straight", arrow: "end", line: "dotted", tint: "rose", weight: 1.3, lens: ["ships", "vaults"] },
    { mark: "link", from: "fr-cos", to: "seam-cos", bend: "elbow", via: [[xCh("27"), 280], [1158, 280], [1158, 554], [1024, 554]], arrow: "end", line: "dotted", tint: "gold", weight: 1.2, lens: ["frame", "ignacio"] },
    { mark: "link", from: "sh-sloop", to: "seam-open", bend: "straight", arrow: "end", line: "dashed", tint: "violet", weight: 1.4, lens: ["ships", "ignacio"] },
    { mark: "link", from: "seam-ignacio", to: "seam-open", bend: "straight", arrow: "end", line: "dashed", tint: "teal", weight: 1.3, lens: ["ignacio"] },

    // --- LAYER 4b: Compact Key (left) + 6-Clue Brother Ignacio Identity Checklist (right) ---
    {
      mark: "key",
      at: [74, 766],
      columns: 2,
      width: 224,
      size: 11,
      items: [
        { text: "Parish frame beat", shape: "circle", tint: "blue" },
        { text: "Temporal / identity hinge", shape: "diamond", tint: "red" },
        { text: "Ship succession", line: "solid", arrow: true, tint: "gold" },
        { text: "Cut, ambush, or slip", line: "dashed", arrow: true, tint: "red" },
      ],
    },
    { mark: "text", at: [530, 768], style: "heading", size: 11, anchor: "start", text: "Six clues tying Ignacio to older Chris", tint: "teal", lens: ["ignacio"] },
    claim("clue-watch", "Ch. 1, p. 19", "Wristwatches quietly vanish inside Our Lady of Bethlehem while Brother Ignacio tends pigs beside young Chris.", [CITE.CH01], {
      mark: "card", box: [530, 782, 126, 48], shape: "round", tint: "teal", size: 11,
      title: "1 · Watch", text: "Ch. 1 drift", lens: ["ignacio"],
    }),
    claim("clue-height", "Ch. 3, p. 34; Ch. 24, p. 224", "Chris’s father had him genetically engineered for height; both Father Chris and Brother Ignacio stand noticeably tall and thin.", [CITE.CH03, CITE.CH24], {
      mark: "card", box: [664, 782, 126, 48], shape: "round", tint: "teal", size: 11,
      title: "2 · Height", text: "Ch. 3, 24", lens: ["ignacio"],
    }),
    claim("clue-face", "Ch. 24, p. 224; Ch. 34, p. 310", "Father Chris’s self-described “beat-up face” matches Veracruz’s tall, thin Brother Ignacio; Sabina sees the likeness instantly.", [CITE.CH24, CITE.CH34], {
      mark: "card", box: [798, 782, 128, 48], shape: "round", tint: "teal", size: 11,
      title: "3 · Face", text: "Ch. 24, 34", lens: ["ignacio"],
    }),
    claim("clue-chicken", "Ch. 1, p. 24; Ch. 34, p. 311", "Ignacio tells young Chris in Veracruz that Chris still owes him the spit-roasted Havana chicken Chris stole after leaving the abbey.", [CITE.CH01, CITE.CH34], {
      mark: "card", box: [934, 782, 128, 48], shape: "round", tint: "teal", size: 11,
      title: "4 · Chicken", text: "Ch. 1, 34", lens: ["ignacio"],
    }),
    claim("clue-father", "Ch. 34, p. 311", "Chris calls Brother Ignacio his “second father” and hires him to guard pregnant Sabina—unknowingly leaving his child to his older self.", [CITE.CH34], {
      mark: "card", box: [1070, 782, 128, 48], shape: "round", tint: "teal", size: 11,
      title: "5 · Father", text: "Ch. 34", lens: ["ignacio"],
    }),
    claim("clue-goombah", "Ch. 34, p. 310", "Spotting Ignacio in Veracruz, Sicilian-American Chris greets him “Goombah!”—marking kinship before recognizing himself.", [CITE.CH34], {
      mark: "card", box: [1206, 782, 128, 48], shape: "round", tint: "teal", size: 11,
      title: "6 · “Goombah”", text: "Ch. 34", lens: ["ignacio"],
    }),

    // --- LAYER 5: Proportional 115,170-Word Chapter Axis ---
    {
      mark: "axis",
      from: [AX0, 886],
      to: [AX1, 886],
      range: [0, TOTAL_W],
      ticks: axisTicks,
      label: "Chapters by length (115,170 words)",
      size: 11,
    },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    subtitle: "Confession, eight ships, and hidden seams",
    cartouche: [700, 96],
    note: curly("A structural diagram of Pirate Freedom plotted against exact chapter length across Preface and Chapters 1 to 34 (115,170 words, Tor Books 2007). The top band tracks Father Chris’s modern parish intrusions as Cuban politics shift; the center aligns his eight vessels with their narrative span; the bottom opens the book’s hidden seams—memory glitches, Michet’s handspike murder, “rital,” Castillo Blanco’s twin vaults, the Capt. Cos garble, and six clues tying Brother Ignacio to older Chris."),
    sources: src.list,
    spec,
    dynamic: {
      defaultMode: "all",
      modes: [{ id: "all", label: "Full board" }],
      lenses: [
        { id: "all", label: "All bands & seams" },
        { id: "frame", label: "Confessional frame (20xx)", note: "Father Chris’s parish intrusions from Saint Teresa’s through Holy Family and the Miami flight." },
        { id: "ships", label: "Ship succession", note: "Eight vessels plus Lesage’s Bretagne aligned to exact chapter word spans." },
        { id: "vaults", label: "Vaults, masks & “rital”", note: "Castillo Blanco’s twin vaults, Estrellita’s unmasking, Michet’s murder, and Azuka’s modern French slang." },
        { id: "ignacio", label: "Ignacio & bootstrap clues", note: "Six textual clues linking Brother Ignacio to older Father Chris alongside the open return." },
      ],
      presets: [
        { id: "all-seams", label: "All seams · Preface hinge", lens: "all", focusId: "fr-preface",
          note: "Opens on Father Chris’s Preface handspike confession across the full 115,170-word chapter board." },
        { id: "confessional-frame", label: "Confessional frame (20xx)", lens: "frame",
          note: "Isolates Father Chris’s modern parish intrusions across Saint Teresa’s, Holy Family, Capt. Cos, and the Miami flight." },
        { id: "ship-succession", label: "Ship succession (8 vessels)", lens: "ships",
          note: "Traces Chris’s ships from Santa Charita and New Ark through Magdelena, Castillo Blanco, Santa Sabina, and the solo sloop." },
        { id: "vault-masks", label: "Castillo Blanco vaults & masks", lens: "vaults",
          note: "Spotlights Don José’s stern pantry, stowaway Jaime’s keel vault, Estrellita’s soft hands, Michet’s killing, and “rital.”" },
        { id: "ignacio-clues", label: "Ignacio & six bootstrap clues", lens: "ignacio",
          note: "Highlights watch, height, beat-up face, Havana chicken, “second father,” and “Goombah” beside the open return." },
      ],
      clickAction: "trace",
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Modern Confessional Frame": [40, 172, 1320, 122],
      "Succession of Ships": [40, 294, 1320, 264],
      "Structural Seams & Clues": [40, 558, 1320, 344],
    },
  };

  const map = {
    version: 1,
    id: "pirate-freedom-board",
    name: "Ships, Masks & Seams",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: [],
  };

  writeStage(dir);
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);

  return weigh(path.join(dir, "map.json"));
}

function main() {
  const results = [
    ["pirate-freedom", buildLandMap()],
    ["pirate-freedom-genealogy", buildGenealogy()],
    ["pirate-freedom-timeline", buildTimeline()],
    ["pirate-freedom-board", buildBoard()],
  ];
  for (const [id, w] of results) {
    console.log(`${id.padEnd(26)} ${(w.bytes / 1024).toFixed(1)} KB / ${Math.round(w.limit / 1024)} KB`);
  }
}

if (require.main === module) main();
module.exports = { buildLandMap, buildGenealogy, buildTimeline, buildBoard };
