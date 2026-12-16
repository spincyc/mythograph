const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const exportSource = fs.readFileSync(require.resolve("../atlas/reader/export"), "utf8");

// Hold relief between the click and the actual render. Exercise both SVG
// output and Safari's tiled PNG path without depending on a real download.
for (const format of ["svg", "4800"]) test("delayed relief preserves the " + format + " reading", async () => {
  const elements = { format: { value: format }, framing: { value: "region" }, scope: { value: "part" } };
  const $ = key => elements[key] ||= {};
  const routes = [{ name: "Pages", stops: ["Hall", "Nest", "Hall"], visits: [{}, {}, { label: "Return" }] }];
  const calls = [];
  const mr = {
    $, shared: {}, clamp: v => v, dom: {}, frame: [1, 2, 300, 400], drawerInsetLeft: () => 0,
    atlasData: { title: "Atlas" }, data: { name: "House", id: "house", geography: {},
      styles: { relief: { usesRelief: true } }, _reliefHdUrl: "hd" },
    sizes: [8400], style: "relief", displayOpts: { terrain: true, settlements: true },
    current: 2, activeRoute: 0, routes, visibleRoutes(full) { assert.equal(full, false); return routes; },
    world: [0, 0, 1400, 960], map: {
      stylesFor: () => ({ relief: "Relief" }),
      plate(data, style, opts) { return { data, style, opts }; },
    },
    trips: {
      keys: () => [], bounds: () => mr.frame,
      sheet(data, plate, box, title, routes) { calls.push({ ...plate, title, box, routes }); return "svg"; },
    },
    renderer: { async exportTiledPNG(data, style, opts) {
      calls.push({ data, style, opts, ...opts });
      return "blob:test";
    } },
    urlFor: () => "blob:test",
  };
  const relief = Promise.withResolvers();
  const output = { click() {} };
  vm.runInNewContext(exportSource, {
    _MR: mr, navigator: { userAgent: "Macintosh AppleWebKit/605 Safari/605" }, document: { querySelectorAll: () => [], createElement: () => output },
    fetch: () => relief.promise, setTimeout() {}, console, structuredClone,
    FileReader: class { readAsDataURL() { this.result = "data:image/webp;base64,Foo"; this.onload(); } },
    Image: class { async decode() {} },
  });
  mr.bindExportEvents();
  const saving = $("saveFile").onclick();
  mr.style = "ink";
  mr.displayOpts.settlements = false;
  mr.frame[0] = 54;
  mr.current = 0;
  routes[0].stops.pop();
  mr.data = { id: "another" };
  relief.resolve({ ok: true, blob: async () => ({}) });
  await saving;
  assert.equal(calls.length, 1);
  const shot = calls[0];
  assert.equal(shot.style, "relief");
  assert.equal(shot.data.id, "house");
  assert.equal(shot.opts.displayOpts.settlements, true);
  assert.deepEqual(Array.from(shot.box), [1, 2, 300, 400]);
  assert.deepEqual(Array.from(shot.routes[0].stops), ["Hall", "Nest", "Hall"]);
  assert.match(shot.title, /Stop 3 · Return/);
  assert.match(output.download, /relief\.(svg|png)$/);
});
