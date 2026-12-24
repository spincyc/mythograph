// The settlers of "A Ring of Lamps". Leo Case and Ian Casca come from the cast. The books say little of how the others
// look, so they wear plain clothes. Lise Perez is pale, with thick yellow hair and a dark jacket, Tia Reyes has skin like
// dark honey, Angie Carmelo wears jeans, and Jeff Hodges is ashen.
"use strict";

const C = require("./cast");

const plain = (over) => ({ s: 0.96, w: [21, 15.6, 15], skin: ["#d9ac86", "#8f6a50"], hair: "#3a2a22", sheen: "#6d5140", style: "straight", face: "soft", top: "#6d7a6a", hose: "#46423f", boot: "#2a2523", tail: 0.14, belt: "#2a2523", stands: {}, ...over });
const WOMAN = { woman: true, s: 0.9, w: [18, 12.6, 15.4], arm: 0.86, thigh: 0.9 };
const LOOKS = {
  tia: plain({ ...WOMAN, skin: ["#b57e50", "#7a4f33"], hair: "#1f1615", sheen: "#5d4239", style: "waves", top: "#9a7488", hose: "#4a4452", tail: 0.2 }),
  jeff: plain({ skin: ["#c9c0b4", "#8b857f"], hair: "#6b5236", sheen: "#94744e", style: "rumpled", top: "#5e7388", hose: "#4b4a50" }),
  sally: plain({ ...WOMAN, hair: "#17141b", sheen: "#4a4558", style: "straight", top: "#a9b6c4", hose: "#7f8a99" }),
  lise: plain({ ...WOMAN, skin: ["#f3e4d2", "#b79c86"], hair: "#d2a548", sheen: "#f3d98c", style: "waves", top: "#39434f", hose: "#2f343c", tail: 0.2 }),
  angie: plain({ ...WOMAN, hair: "#4a2a20", sheen: "#83523c", style: "knot", top: "#a8643f", hose: "#44587a" }),
  dani: plain({ ...WOMAN, hair: "#15131a", sheen: "#454055", style: "cropped", top: "#c9c0ae", hose: "#5a554f" }),
  tom: plain({ hair: "#8a5a30", sheen: "#bd8850", style: "rumpled", top: "#8f7a4e", hose: "#4c463c" }),
  man: plain({}), woman: plain({ ...WOMAN, style: "knot", top: "#7a6258" }),
};
// A person of this sheet: small, so it does without fine lines unless told otherwise.
const one = (who, options) => C.person(LOOKS[who] || who, { fine: false, light: "lamp", ...options });

module.exports = { LOOKS, plain, WOMAN, one };
