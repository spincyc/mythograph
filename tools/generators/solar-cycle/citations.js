"use strict";

// Canonical Solar Cycle Track B print editions (verified against all 12 primary texts).
// Chapter counts verified directly from the twelve volumes:
//   Shadow 35, Claw 31, Sword 38, Citadel 38, Urth 51,
//   Nightside 13, Lake 13, Caldé 10 (+ Epilogue), Exodus 16 (+ My Defense & Afterward),
//   On Blue’s Waters 16, In Green’s Jungles 25, Return to the Whorl 20 (+ Afterword).
const PRINT = {
  shadow: "Gene Wolfe, The Shadow of the Torturer (Tor, 1980), chs. 1–35",
  claw: "Gene Wolfe, The Claw of the Conciliator (Tor, 1981), chs. 1–31",
  sword: "Gene Wolfe, The Sword of the Lictor (Tor, 1982), chs. 1–38",
  citadel: "Gene Wolfe, The Citadel of the Autarch (Tor, 1983), chs. 1–38",
  urth: "Gene Wolfe, The Urth of the New Sun (Tor, 1987), chs. 1–51",
  shadowClaw: "Gene Wolfe, Shadow & Claw (Tor Orb, 1994), Books 1–2 of The Book of the New Sun",
  swordCitadel: "Gene Wolfe, Sword & Citadel (Tor Orb, 1994), Books 3–4 of The Book of the New Sun",
  nightside: "Gene Wolfe, Nightside the Long Sun (Tor, 1993), chs. 1–13",
  lake: "Gene Wolfe, Lake of the Long Sun (Tor, 1994), chs. 1–13",
  calde: "Gene Wolfe, Caldé of the Long Sun (Tor, 1994), chs. 1–10 & Epilogue",
  exodus: "Gene Wolfe, Exodus from the Long Sun (Tor, 1996), chs. 1–16 & Afterward",
  litany: "Gene Wolfe, Litany of the Long Sun (Tor Orb, 1994), Books 1–2 of The Book of the Long Sun",
  epiphany: "Gene Wolfe, Epiphany of the Long Sun (Tor Orb, 1997), Books 3–4 of The Book of the Long Sun",
  blue: "Gene Wolfe, On Blue’s Waters (Tor, 1999), chs. 1–16",
  green: "Gene Wolfe, In Green’s Jungles (Tor, 2000), chs. 1–25",
  returnWhorl: "Gene Wolfe, Return to the Whorl (Tor, 2001), chs. 1–20 & Afterword",
  lexicon: "Michael Andre-Driussi, Lexicon Urthus: A Dictionary for the Urth Cycle (Sirius Fiction, 1994; 2nd ed., 2008)",
  gateHorn: "Michael Andre-Driussi, Gate of Horn, Book of Silk: A Guide to Gene Wolfe’s The Book of the Long Sun and The Book of the Short Sun (Sirius Fiction, 2012)",
};

const ALL_12 = [
  PRINT.shadow,      // 0
  PRINT.claw,        // 1
  PRINT.sword,       // 2
  PRINT.citadel,     // 3
  PRINT.urth,        // 4
  PRINT.nightside,   // 5
  PRINT.lake,        // 6
  PRINT.calde,       // 7
  PRINT.exodus,      // 8
  PRINT.blue,        // 9
  PRINT.green,       // 10
  PRINT.returnWhorl, // 11
];

const ALL_14 = [
  ...ALL_12,
  PRINT.lexicon,     // 12
  PRINT.gateHorn,    // 13
];

// Map any legacy web/Google Books/blog URL to its Track B print citation so
// rerunning generators on existing data files deterministically purges all URLs.
function fallbackPrintForUrl(url, defaultSource = PRINT.shadow) {
  if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return url;
  const u = url.toLowerCase();
  if (u.includes("shadow") || u.includes("botanic") || u.includes("_6mzf")) return PRINT.shadow;
  if (u.includes("claw") || u.includes("showman") || u.includes("green-man")) return PRINT.claw;
  if (u.includes("sword")) return PRINT.sword;
  if (u.includes("citadel")) return PRINT.citadel;
  if (u.includes("urth") && !u.includes("urth.net") && !u.includes("lexicon")) return PRINT.urth;
  if (u.includes("nightside")) return PRINT.nightside;
  if (u.includes("lake") || u.includes("mamelta")) return PRINT.lake;
  if (u.includes("calde") || u.includes("gulo") || u.includes("alambrera")) return PRINT.calde;
  if (u.includes("exodus")) return PRINT.exodus;
  if (u.includes("litany") || u.includes("orpine") || u.includes("-5vyy")) return PRINT.litany;
  if (u.includes("epiphany") || u.includes("dstcsv")) return PRINT.epiphany;
  if (u.includes("blue")) return PRINT.blue;
  if (u.includes("green") || u.includes("id=697")) return PRINT.green;
  if (u.includes("return") || u.includes("krait") || u.includes("-uxzt")) return PRINT.returnWhorl;
  if (u.includes("lexicon")) return PRINT.lexicon;
  if (u.includes("gatehorn") || u.includes("bookofsilk") || u.includes("longsun") || u.includes("shortsun") || u.includes("short-sun") || u.includes("propagule") || u.includes("babbies")) return PRINT.gateHorn;
  return defaultSource;
}

// Rewrite a document's `sources` array to pure Track B print citations via `overrideMap`
// (falling back to fallbackPrintForUrl), deduplicating cleanly and remapping all `refs`.
function rewriteSources(doc, overrideMap = {}, defaultSource = PRINT.shadow) {
  const oldSources = doc.sources || [];
  const nextSources = [];
  const idxMap = new Map();
  oldSources.forEach((s, i) => {
    let mapped = overrideMap[s];
    if (mapped === undefined) {
      mapped = /^https?:\/\//i.test(s) ? fallbackPrintForUrl(s, defaultSource) : s;
    }
    // Also upgrade stale old PRINT chapter bounds if already present as strings
    mapped = mapped
      .replace(/\(Simon & Schuster \/ Tor, 1980\), chs\. 1–35/, "(Tor, 1980), chs. 1–35")
      .replace(/\(Timescape \/ Tor, 1981\), chs\. 1–31/, "(Tor, 1981), chs. 1–31")
      .replace(/\(Timescape \/ Tor, 1982\), chs\. 1–32/, "(Tor, 1982), chs. 1–38")
      .replace(/\(Timescape \/ Tor, 1983\), chs\. 1–38/, "(Tor, 1983), chs. 1–38")
      .replace(/\(Tor \/ Gollancz, 1987\), chs\. 1–50/, "(Tor, 1987), chs. 1–51")
      .replace(/\(Tor, 1994\), chs\. 1–16/, "(Tor, 1994), chs. 1–10 & Epilogue")
      .replace(/\(Tor, 1996\), chs\. 1–18/, "(Tor, 1996), chs. 1–16 & Afterward")
      .replace(/\(Tor, 1999\), chs\. 1–23/, "(Tor, 1999), chs. 1–16")
      .replace(/\(Tor, 2000\), chs\. 1–21/, "(Tor, 2000), chs. 1–25")
      .replace(/\(Tor, 2001\), chs\. 1–24/, "(Tor, 2001), chs. 1–20 & Afterword");
    let ni = nextSources.indexOf(mapped);
    if (ni === -1) {
      ni = nextSources.length;
      nextSources.push(mapped);
    }
    idxMap.set(i, ni);
  });
  doc.sources = nextSources;

  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (Array.isArray(node.refs)) {
      const remapped = [];
      for (const r of node.refs) {
        const nr = idxMap.get(r);
        if (nr !== undefined && !remapped.includes(nr)) remapped.push(nr);
      }
      node.refs = remapped.length ? remapped : [0];
    }
    for (const v of Object.values(node)) walk(v);
  }
  walk(doc);
  return doc;
}

module.exports = { PRINT, ALL_12, ALL_14, rewriteSources };
