// Public Node entry points. compile() only reads JSON. library() also prepares
// the reusable assets needed for the browser and print renderers.
const { compile } = require("../engine/spec");
const { sharedAssets, attachRelief } = require("../engine/assets");

function library(options = {}) {
  const model = compile(options);
  return { ...model, shared: sharedAssets(), worlds: model.worlds.map((w) => attachRelief(w, options)) };
}
module.exports = { compile, library };
