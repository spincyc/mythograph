// The two houses at Purfleet in the night of 1 October, put together from the back to the front.
"use strict";

const K = require("../../kit/shapes");
const N = require("./dossier-night");
const A = require("./dossier-asylum");
const X = require("./dossier-carfax");
const C = require("./cast");
const { toursOnly, SASH, NIGHT, PAPERS, BOXES } = require("./dossier-tours");
const { line, many } = require("./castle-stone");
const { circle } = require("../../kit/paths");

// "He raised his hands" (Ch. 21). The moon is behind the trees, and he throws no shadow on the mist.
const count = () => C.person("count", { state: "october", x: 792, y: 842, scale: 1.49, flip: true, light: "moon", from: [-0.6, -1], hands: [[30, -104], [-31, -94]] });

// From the words under the study up to the safe and to the typed papers.
const leads = () => K.group([[[1237, 712], [1237, 690]], [[1364, 744], [1364, 658]]].map((l) => line(l, 1, "#fff0d0", [1, 1])), many([circle(1237, 690, 2.2, 8), circle(1364, 658, 2.2, 8)], "#fff0d0"));

// What a tour tells of keeps its colour while the rest of the night turns grey.
function scene() {
  const carfax = X.shell(), night = (...parts) => K.belongs(NIGHT, ...parts), sash = (...parts) => K.belongs([NIGHT, "dr-house-renfield/ev-renfield-lets-him-in"], ...parts), lampmen = (...parts) => K.belongs([NIGHT, "dr-house-boxes/thing-breast-lamps"], ...parts), counting = (...parts) => K.belongs([NIGHT, BOXES], ...parts);
  return K.group(toursOnly(), N.sky(), X.grounds(), X.behind(), X.keep(), X.passage(), carfax.base, X.chapel(), counting(X.beams()), night(X.pile()), counting(X.vermin()), lampmen(X.men()), counting(X.lamps()), night(X.dogs()), carfax.stones,
    N.lawn(), N.wall(), N.trees(), N.yew(), A.shell(), night(A.bedroom(), A.pillar()), A.stairs(), A.cell(), K.belongs(SASH, A.renfield()), A.study(), A.doors(), A.slot(650, 742, 6), A.slot(408, 500, 0), sash(N.mist(), N.rats()), night(A.stream()), sash(count()), K.belongs(PAPERS, leads()));
}

module.exports = { scene };
