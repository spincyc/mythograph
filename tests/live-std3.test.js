"use strict";
// The picture that is judged is the plate, an SVG. The picture that is read is drawn on a
// canvas by other code. This holds the two together for every kind of sheet at standard 3,
// and holds the two gates every sheet passes on its way there: the board's reader of
// colours, and the writer of sheet folders.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const engine = require("../engine/board");
const { writeSheet, weigh } = require("../tools/kit/write");
const { timelineSheet, writeTimeline } = require("../tools/kit/sheets/timeline");
const { fan } = require("../tools/kit/tree");
const { compile, library } = require("../tools/data");
const { renderHTML, plateLimit } = require("../tools/build");
const map = require("../atlas/cartography");

const root = path.resolve(__dirname, "..");
const python = process.env.PYTHON || "python3";
const run = (args) => spawnSync(python, ["-B", ...args], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
const browser = run(["-c", "import sys; sys.path.insert(0, 'tools'); import shots; from world import find_chromium; find_chromium()"]).status === 0;
const needsBrowser = { skip: !browser && "Needs Pillow and Chromium", timeout: 600000 };

function scratch(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "live-std3-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// ── A small tree of invented people ─────────────────────────────────────────
function tree(dir, more = {}) {
  const people = ["Odo", "Ada", "Bela", "Carl", "Dora", "Erik"].map((name) => ({ id: name.toLowerCase(), name, epithet: "Of the house of Holm" }));
  const laid = fan({
    people, hub: "bela", effort: 0.3, runs: 1, seed: 1,
    unions: [{ id: "u1", partners: ["odo", "ada"], children: ["bela", "carl"], kind: "marriage" }],
    links: [{ id: "l1", from: "bela", to: "dora", kind: "clone" }, { id: "l2", from: "erik", to: "bela", kind: "divine" }, { id: "l3", from: "carl", to: "erik", kind: "adoptive", certainty: "disputed" }],
  });
  return writeSheet(dir, {
    id: "holm", name: "The House of Holm", title: "The House of Holm", standard: 3, note: "An invented house.", sources: ["A. Writer, The House of Holm"],
    geography: { chart: "genealogy", houses: [{ id: "holm", name: "Holm", color: "#6b3f2a" }], form: laid.form, nodes: laid.nodes.map((n) => ({ ...n, house: "holm" })), unions: laid.unions.map(({ id, ...u }) => u), edges: laid.edges.map(({ id, ...e }) => e), bands: [] },
    ...more,
  });
}

test("a sheet keeps its standard on the way to the disk, and is weighed by its own limit", (t) => {
  const dir = scratch(t), done = tree(path.join(dir, "holm")), written = JSON.parse(fs.readFileSync(done.spec));
  assert.equal(written.standard, 3);
  const [world] = compile({ spec: done.spec }).worlds;
  assert.equal(world.geography.standard, 3);
  assert.equal(done.limit, plateLimit(world), "the library and the writer hold a sheet to one limit");
  assert.deepEqual(weigh(done.spec), { bytes: done.bytes, limit: done.limit });
  const old = tree(path.join(dir, "old"), { standard: undefined });
  assert.ok(!("standard" in JSON.parse(fs.readFileSync(old.spec))), "a sheet that names no standard is given none");
});

test("a board says what a colour means, and the engine holds it to the key", () => {
  const key = (...items) => ({ mark: "key", at: [60, 60], items }), fire = key({ text: "Fire or wreck", means: "fire", tint: "red" });
  const card = (more) => ({ mark: "card", box: [100, 200, 200, 60], title: "The burning ship", ...more });
  const read = (...marks) => engine.read(marks, "board", 1).marks;
  const got = read(fire, card({ means: "fire" }));
  assert.equal(got.find((m) => m.mark === "card").tint, "red");
  assert.ok(!JSON.stringify(got).includes('"means"'), "the drawn board needs the colour and not the word");
  assert.throws(() => read(fire, card({ means: "fire" }), card({ means: "flood" })), /flood/);
  assert.throws(() => read(fire, card({ means: "fire", tint: "blue" })), /blue/);
  assert.throws(() => read(fire, card({})), /fire/i);
  assert.throws(() => read(fire, card({ means: "fire" }), card({ tint: "red" })), /red/);
  // A board without meanings is read as it always was.
  assert.equal(read(card({ tint: "red" }))[0].tint, "red");
});

// ── Plate and reader ────────────────────────────────────────────────────────
// A published sheet, drawn to standard 3 for the length of this test.
function lifted(id, dir) {
  fs.cpSync(path.join(root, "data", id), dir, { recursive: true });
  const spec = path.join(dir, "map.json"), doc = JSON.parse(fs.readFileSync(spec));
  fs.writeFileSync(spec, JSON.stringify({ ...doc, standard: doc.standard ?? 3 }));
}

const COMPARE = String.raw`
import base64, io, json, sys
from pathlib import Path
sys.path.insert(0, "tools")
import shots
from PIL import Image, ImageChops, ImageStat
out = Path(sys.argv[1])
DRAW = """(async () => { await %s;
  const w = atlasData.worlds.find((x) => x.id === ID), chart = w.geography?.chart || "land";
  const data = { ...w, styles: w.styles || atlasData.styles[chart], layout: w.layout || atlasData.layout, journeys: w.journeys || atlasData.journeys };
  if (FORGET) data.geography = { ...w.geography, standard: undefined };
  const p = CanvasRenderingContext2D.prototype, fill = p.fillText, words = [];
  p.fillText = function (s, ...rest) { words.push(s); return fill.call(this, s, ...rest); };
  let done, reliefImg = null;
  const src = STYLE === "relief" && w.relief && (w.relief.image || w.relief.src || w.relief.url || w.relief);
  if (typeof src === "string") { reliefImg = new Image(); reliefImg.src = src; await reliefImg.decode(); }
  try { done = await AtlasCanvas.exportTiledPNG(data, STYLE, { width: 1400, height: 960, labelScale: 1, reliefImg }); } finally { p.fillText = fill; }
  const png = await new Promise((yes) => { const f = new FileReader(); f.onload = () => yes(f.result); f.readAsDataURL(done.blob); });
  return { png, words };
})()""" %% shots.FONTS
WORDS = "[...document.querySelectorAll('text')].flatMap((t) => t.querySelector('tspan') ? [...t.querySelectorAll('tspan')].map((s) => s.textContent) : [t.textContent])"
letters = lambda words: "".join(sorted("".join("".join(words).split())))
def apart(a, b):
    gap = ImageChops.difference(a, b).convert("L")
    tiles = gap.resize((35, 24), Image.BOX)
    return {"mean": round(ImageStat.Stat(gap).mean[0], 2), "worst": tiles.getextrema()[1]}
said, plates = [], {}
with shots.Browser() as cdp:
    cam = shots.Camera(cdp)
    cam.size({"width": 1400, "height": 960, "deviceScaleFactor": 1, "mobile": False})
    for sheet, style in json.loads((out / "list.json").read_text()):
        cam.visit((out / f"{sheet}-{style}.html").as_uri()); cam.evaluate(shots.FONTS)
        shot = out / f"{sheet}-{style}.png"; cam.shoot(shot)
        plates[sheet, style] = Image.open(shot).convert("RGB"), letters(cam.evaluate(WORDS))
    cam.visit((out / "reader.html").as_uri()); cam.evaluate(shots.READY.replace("WAIT", "300"))
    for (sheet, style), (plate, words) in plates.items():
        for forget in [False, True]:
            # The library may be drawing its own small pictures meanwhile, and their words
            # are counted too. A real difference is still there the third time.
            for again in range(3):
                got = cam.evaluate(DRAW.replace("ID", json.dumps(sheet)).replace("STYLE", json.dumps(style)).replace("FORGET", json.dumps(forget)))
                if forget or letters(got["words"]) == words: break
            image = Image.open(io.BytesIO(base64.b64decode(got["png"].split(",", 1)[1]))).convert("RGB")
            said.append({"sheet": sheet, "style": style, "forget": forget, "words": letters(got["words"]) == words, **apart(plate, image)})
print(json.dumps(said))
`.replaceAll("%%", "%");

test("the reader draws the plate that was judged, on every kind of sheet and in every style", needsBrowser, (t) => {
  const dir = scratch(t), sheets = path.join(dir, "sheets");
  tree(path.join(sheets, "holm"));
  writeTimeline(path.join(sheets, "time"), timelineSheet("coldfire", "coldfire-timeline"), { draft: true });
  lifted("rifters-abyss", path.join(sheets, "cutaway"));
  lifted("treasure-island", path.join(sheets, "land"));
  const spec = path.join(dir, "collection.json");
  fs.writeFileSync(spec, JSON.stringify({ version: 1, maps: ["holm", "time", "cutaway", "land"].map((n) => `sheets/${n}/map.json`) }));
  const lib = library({ spec, reliefTier: "web" }), list = [];
  fs.writeFileSync(path.join(dir, "reader.html"), renderHTML(lib, { minify: false }));
  for (const w of lib.worlds) for (const style of ["parchment", "relief", "ink"]) {
    assert.ok(w.styles[style], `${w.id} has the style ${style}`);
    const plate = map.plate({ ...w, assets: lib.shared }, style);
    fs.writeFileSync(path.join(dir, `${w.id}-${style}.html`), `<!doctype html><meta charset="utf-8"><style>html,body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 960" width="1400" height="960"><style>${lib.shared.font}text{font-family:Cartographer,Georgia,serif}</style>${plate.ground}${plate.labels}</svg>`);
    list.push([w.id, style]);
  }
  fs.writeFileSync(path.join(dir, "list.json"), JSON.stringify(list));
  const done = run(["-c", COMPARE, dir]);
  assert.equal(done.status, 0, done.stderr);
  const said = JSON.parse(done.stdout);
  if (process.env.LIVE_REPORT) console.log(said.map((s) => JSON.stringify(s)).join("\n"));
  assert.equal(said.length, list.length * 2);
  // Levels of 255, over the sheet and in the worst of its 40-unit squares. Letters fall
  // a part of a pixel apart in the two painters, so the gap is never quite nothing.
  const close = (s) => s.words && s.mean < 2.5 && s.worst < 20;
  for (const s of said) {
    if (!s.forget) assert.ok(close(s), `${s.sheet} in ${s.style}: the reader draws another picture, ${JSON.stringify(s)}`);
    // The defect this was written for: a reader that does not know the standard.
    else assert.ok(!close(s) && (s.mean >= 2.5 || s.worst >= 20), `${s.sheet} in ${s.style}: a reader without the sheet standard must be found out, ${JSON.stringify(s)}`);
  }
});

test("words take their tone from the walls of a cutaway, and not from the houses of a city", () => {
  const { prepare } = require("../atlas/render/elevation");
  const geo = { standard: 3, structures: [{ kind: "wall3", points: [[100, 100], [300, 100], [300, 300], [100, 300]], tint: "#554433" }], lines: [] };
  assert.equal(typeof prepare({ ...geo, chart: "elevation" }).lineGeoms._letter, "function");
  // A city by night is a land map in dark colours that have no stone, and it crashed here.
  assert.equal(prepare({ ...geo, chart: "land", night: true }).lineGeoms._letter, undefined);
});
