// Sheets poured into one mould look like one form filled in many times. This compares
// the frame of a tree or a board, the bands or the title and key, over the whole library.
const fs = require("node:fs");
const path = require("node:path");
const { defaultSpec, discoverMaps } = require("../../engine/spec");

const MANY = 3;
const near = (v, step) => Math.round(v / step) * step;

// The frame in a few words, or null when the sheet has a shape of its own.
function frame(g) {
  if (g.chart === "genealogy" && g.bands?.length > 1) {
    const bands = [...g.bands].sort((a, b) => a.top - b.top), [left, right] = [bands[0].left ?? 20, bands[0].right ?? 1380];
    if (bands.some(b => Math.abs((b.left ?? 20) - left) > 8 || Math.abs((b.right ?? 1380) - right) > 8)) return null;
    return `full-width bands from ${near(left, 20)} to ${near(right, 20)}, ${near(bands[0].top, 20)} down to ${near(bands.at(-1).bottom, 20)}`;
  }
  if (g.archetype === "board" && Array.isArray(g.spec) && g.cartouche) {
    const keys = g.spec.filter(m => m.mark === "key" && m.at[1] < 160).map(m => near(m.at[0], 60)).sort((a, b) => a - b);
    return keys.length ? `the title at ${near(g.cartouche[0], 60)} and a key in the top row at ${keys.join(" and ")}` : null;
  }
  return null;
}

function frames(dir = path.dirname(defaultSpec)) {
  return discoverMaps().map(ref => {
    const at = path.join(dir, ref), spec = JSON.parse(fs.readFileSync(at, "utf8"));
    const g = typeof spec.geography === "string" ? JSON.parse(fs.readFileSync(path.join(path.dirname(at), spec.geography), "utf8")) : spec.geography || {};
    return { id: path.dirname(ref), title: spec.title, frame: frame(g) };
  }).filter(s => s.frame);
}

// Sheets of one collection may match on purpose, so they are left out.
function sameMould(one, all) {
  const same = one.frame ? all.filter(o => o.id !== one.id && o.title !== one.title && o.frame === one.frame) : [];
  return same.length >= MANY ? same.map(o => o.id) : [];
}

module.exports = { frame, frames, sameMould };
