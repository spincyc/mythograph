const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const map = require("../atlas/cartography");
const { loadStyles, slug } = require("../engine/styles");

const defaults = path.join(__dirname, "../engine/styles");
const styles = loadStyles();
const [first] = Object.keys(styles.land);

function overrides(t) {
  const root = path.join(__dirname, "../.scratch/layers");
  fs.mkdirSync(root, { recursive: true });
  const dir = fs.mkdtempSync(path.join(root, "styles-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return {
    write: (file, spec) => fs.writeFileSync(path.join(dir, file + ".json"), JSON.stringify(spec)),
    load: () => loadStyles(dir, defaults),
  };
}

function render(styles, id) {
  const data = {
    name: "The Test",
    title: "Test",
    author: "Author",
    assets: { font: "", grain: "" },
    relief: null,
    styles,
    geography: styles[id].star
      ? {
          core: [300, 500],
          arms: [
            [
              [55, 60],
              [70, 80],
            ],
          ],
        }
      : { panels: { x: [123, 456], y: [789] }, ships: [[60, 45]] },
    land: {
      coast: [
        [
          [0, 0],
          [100, 0],
          [0, 100],
        ],
      ],
      rivers: [],
      lakes: [],
      ridges: [],
      forests: [],
    },
    places: { titles: { Sea: [300, 500, 0, 12, "sea"] }, settlements: { Port: [30, 45, 6, 4] } },
  };
  return map.plate(data, id);
}

test("chart variants merge by id, retaining file order even for forward references", (t) => {
  const { write, load } = overrides(t);
  write("b", { id: "base", extends: first, land: { label: "New Base", layers: { waves: false } } });
  write("a", {
    id: "dusk",
    extends: "base",
    land: {
      label: "New Dusk",
      palette: { pen: "#abf" },
      font: { weight: 400 },
      weights: { coast: 2.3 },
      layers: { names: false, ships: false },
    },
  });
  const loaded = load();
  assert.deepEqual(Object.keys(loaded.land), [...Object.keys(styles.land), "dusk", "base"]);
  assert.deepEqual(loaded.stars, styles.stars);
  assert.equal(slug(map.stylesFor({ styles: loaded.land }).dusk), "new-dusk");
  const p = render(loaded.land, "dusk");
  assert.equal(p.c, loaded.land.dusk);
  assert.match(p.ground, /stroke="#abf" stroke-width="2.3"/);
  assert.match(p.ground, /M123 12V948M456 12V948M12 789H1388/);
  assert.doesNotMatch(p.ground, /href="#(wave|ship)"/);
  assert.match(p.labels, /font-weight="400"/);
  assert.match(p.labels, />Sea</);
  assert.doesNotMatch(p.labels, />Port</);
  assert.ok(loaded.land[first].layers.waves);
  const grass = (svg) => svg.match(/<path d="[^"]+" fill="none" stroke="[^"]+" stroke-width="\.55" opacity="\.46"\/>/g);
  const original = grass(render(styles.land, first).terrainLayer);
  assert.ok(original && original.length);
  assert.deepEqual(grass(p.terrainLayer), original);
  assert.equal(render(load().land, "dusk").ground, p.ground);
});

test("sky layers preserve the positions of the remaining stars", (t) => {
  const { write, load } = overrides(t);
  write("night", {
    id: "night",
    extends: first,
    stars: { label: "Night", layers: { grid: false, scatter: false, clouds: false } },
  });
  const p = render(load().stars, "night");
  assert.ok(p.c.star && !p.c.usesRelief);
  assert.doesNotMatch(p.ground, /stroke-dasharray="2 5"|stroke-width="96"/);
  const starPaths = (svg) => svg.match(/d="(?:M[0-9.-]+,[0-9.-]+h\.01)+"/g) || [];
  const arm = starPaths(p.ground);
  const all = starPaths(render(styles.stars, first).ground);
  assert.ok(arm.length >= 2 && arm.length < all.length);
  assert.deepEqual(arm, all.slice(-arm.length));
});

test("elevation styles inherit cleanly and respect layer toggles", (t) => {
  const { write, load } = overrides(t);
  write("sepia", {
    id: "sepia",
    extends: first,
    elevation: {
      label: "Sepia Draft",
      palette: { stone: "#e0c898" },
      layers: { clouds: false, vessels: false, grid: false },
    },
  });
  const loaded = load();
  assert.equal(loaded.elevation.sepia.elevation, true);
  assert.equal(loaded.elevation.sepia.stone, "#e0c898");
  assert.equal(loaded.elevation.sepia.layers.clouds, false);
  assert.equal(loaded.elevation.sepia.layers.structures, true);
});

test("genealogy and timeline styles inherit cleanly across all stock themes", (t) => {
  assert.equal(styles.genealogy.parchment.label, "Pedigree");
  assert.equal(styles.genealogy.relief.label, "Obsidian");
  assert.equal(styles.genealogy.relief.dark, true);
  assert.equal(styles.genealogy.ink.label, "Ink");
  assert.equal(styles.timeline.parchment.label, "Chronicle");
  assert.equal(styles.timeline.relief.label, "Blueprint");
  assert.equal(styles.timeline.relief.dark, true);
  assert.equal(styles.timeline.ink.label, "Ink");
  for (const theme of ["parchment", "relief", "ink"]) {
    const tl = styles.timeline[theme];
    assert.ok(tl.channel && tl.scenePill && tl.synchrony && tl.veil, `timeline.${theme} must define v2 palette tokens`);
  }

  const { write, load } = overrides(t);
  write("vellum", {
    id: "vellum",
    extends: first,
    genealogy: { label: "Vellum Tree", palette: { loop: "#a0182a" }, layers: { grid: false } },
    timeline: {
      label: "Vellum Epoch",
      palette: { jump: "#19678a", channel: "#ece2cc", synchrony: "#b8501c" },
      layers: { spans: false },
    },
  });
  const loaded = load();
  assert.equal(loaded.genealogy.vellum.genealogy, true);
  assert.equal(loaded.genealogy.vellum.loop, "#a0182a");
  assert.equal(loaded.genealogy.vellum.layers.grid, false);
  assert.equal(loaded.timeline.vellum.timeline, true);
  assert.equal(loaded.timeline.vellum.jump, "#19678a");
  assert.equal(loaded.timeline.vellum.channel, "#ece2cc");
  assert.equal(loaded.timeline.vellum.synchrony, "#b8501c");
  assert.equal(loaded.timeline.vellum.scenePill, styles.timeline[first].scenePill);
  assert.equal(loaded.timeline.vellum.layers.spans, false);
});

test("diagram v3 styles expose Folio, Obsidian, and Ink themes and inherit cleanly", (t) => {
  assert.equal(styles.diagram.parchment.label, "Folio");
  assert.equal(styles.diagram.parchment.diagram, true);
  assert.equal(styles.diagram.parchment.dark, false);
  assert.equal(styles.diagram.relief.label, "Obsidian");
  assert.equal(styles.diagram.relief.dark, true);
  assert.equal(styles.diagram.ink.label, "Ink");
  assert.equal(styles.diagram.ink.ink, true);
  for (const theme of ["parchment", "relief", "ink"]) {
    const dg = styles.diagram[theme];
    assert.ok(dg.panel && dg.panelAlt && dg.border && dg.accent && dg.highlight, `diagram.${theme} defines palette tokens`);
  }

  const { write, load } = overrides(t);
  write("slate", {
    id: "slate",
    extends: first,
    diagram: { label: "Slate Folio", palette: { accent: "#225577" }, layers: { grid: false } },
  });
  const loaded = load();
  assert.equal(loaded.diagram.slate.diagram, true);
  assert.equal(loaded.diagram.slate.accent, "#225577");
  assert.equal(loaded.diagram.slate.layers.grid, false);
  assert.equal(loaded.diagram.slate.layers.nodes, true);
});

test("raster styles use paper for flat terrain", () => {
  const id = Object.keys(styles.land).find((k) => styles.land[k].usesRelief);
  const p = render(styles.land, id);
  assert.ok(p.terrainLayer.includes(`width="1400" height="960" fill="${p.c.paper}"`));
  assert.doesNotMatch(p.terrainLayer, /href="(null|undefined)"/);
});

test("invalid values, ambiguous outputs and inheritance errors fail during loading", (t) => {
  const { write, load } = overrides(t);
  const spec = { id: "new", extends: first, land: { label: "New" } };
  for (const [key, value] of [
    ["palette", { pen: 'red" onload="run()' }],
    ["font", { face: "<script>" }],
    ["weights", { river: -2 }],
    ["layers", { waves: 1 }],
    ["layers", { typo: true }],
    ["routes", ["#abc"]],
    ["format", "svg"],
    ["label", styles.land[first].label],
  ]) {
    write("case", { ...spec, land: { label: "New", [key]: value } });
    assert.throws(load, new RegExp(key === "label" ? "duplicate" : key));
  }
  write("case", { ...spec, id: first });
  assert.throws(load, /duplicate style id/);
  write("case", { ...spec, extends: "missing" });
  assert.throws(load, /Unknown parent/);
  write("case", { ...spec, extends: spec.id });
  assert.throws(load, /Cyclic/);
});

function luminance(hex) {
  assert.match(hex, /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);
  const rgb = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const [r, g, b] = rgb.match(/../g).map((byte) => {
    const c = parseInt(byte, 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function checkContrast(context, foreground, background, threshold) {
  const fg = luminance(foreground);
  const bg = luminance(background);
  const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  assert.ok(ratio >= threshold, `${context} has contrast ${ratio}, requires ${threshold}`);
}

test("ordinary text and essential marks meet WCAG AA on all 39 solid chart surfaces", () => {
  // Check the installed opaque tokens before rounding, independent of texture and transparency.
  const charts = {
    genealogy: {
      surfaces: ["paper", "card", "band", "bandAlt"],
      labels: ["blood", "union", "special", "loop", "divine"],
      border: "cardBorder",
    },
    timeline: {
      surfaces: ["paper", "band", "bandAlt", "track", "channel", "scenePill"],
      labels: ["axis", "jump", "loop", "worldHop", "retrograde", "synchrony"],
      border: "trackBorder",
    },
    diagram: {
      surfaces: ["paper", "panel", "panelAlt"],
      labels: ["accent2", "accent3", "accent4", "muted", "highlight"],
      border: "border",
    },
  };
  for (const [chart, { surfaces, labels, border }] of Object.entries(charts)) {
    for (const [id, style] of Object.entries(styles[chart])) {
      for (const surface of surfaces) {
        function check(name, color, threshold) {
          checkContrast(`${chart}/${id} ${name} on ${surface}`, color, style[surface], threshold);
        }
        for (const key of ["pen", "trim", "accent", "water", "green", ...labels]) check(key, style[key], 4.5);
        style.routes.forEach((color, i) => check("route " + i, color, 4.5));
        for (const key of ["grid", border]) check(key, style[key], 3);
      }
    }
  }
});

test("the 14 diagram archetypes in the original theme proof meet WCAG 2.2 AA for opaque base tokens in Folio, Obsidian and Ink", () => {
  const { compile } = require("../engine/spec");
  const diagram = require("../atlas/render/diagram");
  const { AtlasScene } = require("../atlas/render/diagram-00-scene");
  const { sheets, thresholds, profiles } = require("../research/craft-v2/theme-proofing-20.json");
  // The proof also describes six proposed diagrams; coldfire-phase, dracula-testimony, and malazan-cosmology later upgraded to boards,
  // and malazan-chain-flow retired in Malazan Stage 7 (boards came after this proof and tests/board.test.js checks their own palette and washes).
  const { worlds } = compile({ ids: Object.keys(sheets).filter(id => !["coldfire-phase", "dracula-testimony", "malazan-chain-flow", "malazan-cosmology"].includes(id)) });
  const archetypes = new Set(worlds.map(w => w.geography.archetype));
  assert.equal(worlds.length, 57);
  assert.equal(archetypes.size, 14);
  assert.deepEqual([...archetypes].sort(), diagram.registry.list().filter(a => a !== "board"));
  assert.equal(thresholds.text, 4.5);
  assert.equal(thresholds.graphic, 3);

  // Some builders also use accents and highlight for text, so retain the stronger text minimum.
  const labels = ["pen", "trim", "muted", "accent", "accent2", "accent3", "accent4", "highlight"];
  const marks = ["border", "grid"];
  for (const world of worlds) {
    const { archetype } = world.geography;
    assert.equal(archetype, sheets[world.id].grammar, world.id);
    for (const id of ["parchment", "relief", "ink"]) {
      const scene = diagram.buildScene(world.styles[id], world.geography, null, world);
      assert.equal(scene.c.label, styles.diagram[id].label, `${archetype}/${id}`);
      const theme = AtlasScene.theme(scene.c);
      const context = `${world.id}/${scene.c.label}`;
      const profile = profiles[scene.c.label];
      assert.deepEqual(Object.keys(profile.roles).sort(), [...labels, ...marks].sort(), context);
      assert.deepEqual(Object.keys(profile.surfaces).sort(), ["panel", "panelAlt", "paper"], context);
      for (const surface of Object.keys(profile.surfaces)) {
        for (const key of labels) checkContrast(`${context} ${key} on ${surface}`, theme[key], theme[surface], thresholds.text);
        for (const key of marks) checkContrast(`${context} ${key} on ${surface}`, theme[key], theme[surface], thresholds.graphic);
      }

      // Require a real label and stroke from the palette in the builder's foreground.
      const commands = scene.cmds.filter(
        cmd => !["bg", "ornaments", "titles"].includes(cmd.layer) && (cmd.opacity ?? 1) === 1,
      );
      const strokes = new Set([...labels, ...marks].map((key) => theme[key]));
      assert.ok(commands.some((cmd) => cmd.op === "text" && cmd.text && cmd.fill === theme.pen), `${context} label`);
      assert.ok(
        commands.some((cmd) =>
          cmd.op !== "text" && strokes.has(cmd.stroke) && (cmd.sw ?? cmd.width ?? 1) > 0 && (cmd.strokeOp ?? 1) === 1
        ),
        `${context} stroke`,
      );
    }
  }
});

test("genealogy and timeline relations retain distinct glyph and dash pairs without color", () => {
  const { EDGE_META } = require("../atlas/render/genealogy");
  const { LINK_META } = require("../atlas/render/timeline");
  for (const family of [EDGE_META, LINK_META]) {
    const seen = new Map();
    for (const [kind, { glyph, dash }] of Object.entries(family)) {
      const key = JSON.stringify([glyph, dash]);
      assert.ok(!seen.has(key), `${kind} duplicates the cue for ${seen.get(key)}`);
      seen.set(key, kind);
    }
  }
});
