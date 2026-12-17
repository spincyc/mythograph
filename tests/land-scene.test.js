const assert = require("node:assert/strict");
const test = require("node:test");
const { plate } = require("../atlas/cartography");
const { geometry } = require("../engine/geography");
const styles = require("../engine/styles").loadStyles().land;

const bridge = {
  structures: [{ points: [[10, 40], [140, 40], [140, 55], [10, 55]], kind: "roof", hatch: "brick", tint: "#dd3344" }],
  lines: [{ points: [[13, 44], [130, 44]], kind: "deck", minZoom: 2 }],
};

function map(scene) {
  const coast = [[[0, 0], [80, 0], [80, 110], [0, 110]]];
  return {
    ...geometry({ geography: { chart: "land", survey: true, ...scene }, land: { coast }, places: {} }, "bridge"),
    id: "bridge", name: "Bridge", title: "Bridge", author: "Test", assets: {}, styles,
  };
}

test("land illustrations opt into the same geometry checks as cutaways", () => {
  assert.deepEqual(map(bridge).geography.structures, bridge.structures);
  assert.throws(() => map({ structures: [{ ...bridge.structures[0], tint: "url(#other)" }] }), /hex color/);
  assert.throws(() => map({ lines: [{ ...bridge.lines[0], minZoom: 0 }] }), /minZoom/);
  assert.throws(() => map({ lines: [{ ...bridge.lines[0], kind: "sea" }] }), /invalid line kind/);
});

test("a drawn bridge spans the bank, takes the map style and hides with terrain", () => {
  const data = map(bridge);
  const drawing = plate(data, "parchment");
  const deck = /M13[ ,]44L130[ ,]44/;
  assert.match(drawing.ground, /fill="#dd3344"/);
  assert.match(drawing.ground, /fill="url\(#hatchBrick\)"/);
  assert.doesNotMatch(drawing.ground, deck);
  assert.match(drawing.terrainAt([0, 0, 400, 300], 3), deck);
  assert.doesNotMatch(plate(data, "ink").ground, /#dd3344/);
  assert.doesNotMatch(plate(data, "parchment", { terrain: false }).terrainAt([0, 0, 400, 300], 3), /#dd3344|hatchBrick/);
  assert.doesNotMatch(plate(map({}), "parchment").ground, /hatchBrick/);
  const custom = { ...styles.parchment, landMiddle: "#133573" };
  const pier = map({ structures: [{ points: bridge.structures[0].points }] });
  const svg = plate({ ...pier, styles: { custom } }, "custom").ground;
  assert.match(svg, /fill="#133573"/);
  assert.doesNotMatch(svg, /undefined|NaN/);
});

test("land illustrations in the library show the span and omit the zoomed detail", () => {
  const { renderThumbSVG, plateLimit } = require("../tools/build");
  const svg = renderThumbSVG(map(bridge));
  assert.match(svg, /fill:#dd3344}/);
  assert.doesNotMatch(svg, /M13[ ,]44|url\(#hatchBrick\)|undefined|NaN/);
  assert.equal(plateLimit(map({})), 48 * 1024);
  assert.equal(plateLimit(map(bridge)), 128 * 1024);
  assert.ok(Buffer.byteLength(svg) < plateLimit(map(bridge)));
});

test("loading the diagram painter does not replace the land illustration painter", () => {
  const vm = require("node:vm");
  const fs = require("node:fs");
  const elevationMod = require("../atlas/render/elevation");
  const canvas = {
    elevationMod, ensurePath2DCache() {}, tracePoly() {}, boxIntersectsView: () => true,
  };
  for (const script of ["elevation", "diagram"]) {
    vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/" + script), "utf8"),
      { _AtlasCanvasInternals: canvas });
  }
  assert.equal(typeof canvas.drawDiagramScene, "function");
  const colors = [];
  const ctx = new Proxy({ fill() { colors.push(this.fillStyle); } }, { get: (obj, key) => obj[key] ?? (() => {}) });
  canvas.drawElevationScene(ctx, elevationMod.landPalette(styles.parchment), bridge, [0, 0, 400, 300],
    { showHatch: false, showNetworks: false, strokeScale: 1 });
  assert.deepEqual(colors, ["#dd3344"]);
});
