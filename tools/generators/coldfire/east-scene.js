// Clean museum-print coastal elevation & bathymetric cutaway scene composer for coldfire-east.
// Strictly reference-only: ZERO K.belongs() route ownership (sOf = 0), ZERO cartoon figures.
"use strict";

const K = require("../../kit/shapes");
const { tidy, lean } = require("../../kit/write");
const W = require("./east-water");
const N = require("./east-north");
const M = require("./east-middle");
const S = require("./east-south");

function scene() {
  const raw = K.group(
    W.drawWaterBandAndBedrock(),
    N.drawInlandSeaAndGate(),
    N.drawMerciaAndPenitencia(),
    M.drawProtectoratesAndKierstaad(),
    M.drawTerataValley(),
    M.drawEsperanova(),
    S.drawSeaOfDreams(),
    S.drawHellsportAndWasting(),
    S.drawBlackLandsAndCrystalPalace(),
    W.drawTitlePlaque(),
  );
  const out = tidy(lean(raw, { off: 0.22, under: 42 }));
  if (out.structures.some((s) => s.of) || out.lines.some((l) => l.of)) {
    throw new Error("coldfire-east: reference cutaway must keep sOf = 0");
  }
  return out;
}

module.exports = { scene };
