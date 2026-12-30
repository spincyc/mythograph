// Clean museum-print architectural & botanical cutaway scene composer for coldfire-forest.
// Strictly reference-only: ZERO K.belongs() route ownership (sOf = 0), ZERO cartoon figures.
"use strict";

const K = require("../../kit/shapes");
const { tidy, lean } = require("../../kit/write");
const W = require("./forest-wood");
const C = require("./forest-keep");

function scene() {
  const raw = K.group(
    W.drawDistantRidges(),
    W.drawUnderCanopyDepth(),
    W.drawBedrockAndRoots(),
    C.drawSubterraneanVaults(),
    C.drawKeepSpiresAndObservatory(),
    W.drawForegroundTrunks(),
    W.drawForestCanopyRoof(),
    C.drawKeepBodyAndChambers(),
    W.drawTitlePlaque(),
  );
  const out = tidy(lean(raw, { off: 0.22, under: 42 }));
  if (out.structures.some((s) => s.of) || out.lines.some((l) => l.of)) {
    throw new Error("coldfire-forest: reference cutaway must keep sOf = 0");
  }
  return out;
}

module.exports = { scene };
