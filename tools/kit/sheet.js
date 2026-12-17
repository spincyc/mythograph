// The contact sheet: every part of the kit drawn once, with the name of the call
// or option that drew it, on two plates.
//
//   node tools/kit/sheet.js [folder]          writes kit-1.svg and kit-2.svg
//   node tools/kit/sheet.js docs/kit.jpg      also photographs them into one picture
//
// The picture needs Python with Playwright and Pillow, as tools/capture.py does;
// set PYTHON to choose the interpreter and BROWSER the Chromium.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const K = require("./shapes");
const F = require("./figures");
const B = require("./buildings");
const { writeSheet, picture } = require("./write");

const TINTS = ["#a5583f", "#6f8796", "#8a7d4c", "#7d5f7e", "#5f7f54", "#b0603f"];
const DRESS = ["coat", "gown", "robe", "cloak"];
const cell = (label, width, draw) => [label, width, draw];

// A row is a run of groups along one ground line. Each group has a heading and its
// items, each [label, width, draw(x, y)]: x is the middle of the cell, y the ground.
// A cell grows to fit its drawing; rows are spaced to fill the plate.
const PLATES = [[
  { groups: [{ title: "person(x, y, { pose })", items: Object.keys(F.POSES).map((pose, i) => cell(pose, 73, (x, y) => F.person(x, y, { pose, scale: 3, dress: DRESS[i % 4], tint: TINTS[i % 6], hat: ["hair", "long", "brim", "bun"][i % 4] }))) }] },
  { groups: [
    { title: "{ hat }", items: Object.keys(F.HATS).map((hat, i) => cell(hat, 41, (x, y) => F.person(x, y, { hat, scale: 2.7, dress: DRESS[i % 4], tint: TINTS[i % 6] }))) },
    { title: "{ hold }", items: Object.keys(F.HELD).map((hold, i) => cell(hold, 46, (x, y) => F.person(x, y, { hold, pose: "hold", scale: 2.7, dress: DRESS[(i + 1) % 4], tint: TINTS[(i + 2) % 6] }))) },
  ] },
  { groups: [
    { title: "{ dress, mask, plain }", items: [...DRESS.map((dress, i) => cell(dress, 44, (x, y) => F.person(x, y, { dress, scale: 2.7, tint: TINTS[i] }))), cell("mask", 44, (x, y) => F.person(x, y, { mask: true, scale: 2.7, hat: "plume" })), cell("plain", 44, (x, y) => F.person(x, y, { scale: 1.5, pose: "walk" }))] },
    { title: "crowd()", items: [cell("crowd", 92, (x, y) => F.crowd(x, y, { scale: 1.6, w: 50, rows: 3 })), cell("pikes", 92, (x, y) => F.crowd(x, y, { rows: 4, pikes: true, scale: 1.4, w: 56 }))] },
    { title: "horse(x, y, { gait }), rider, ox, dog", items: [
      ...["stand", "walk", "gallop"].map((gait, i) => cell(gait, 72, (x, y) => F.horse(x, y, { gait, scale: 2, tint: ["#5c4330", "#a98a5e", "#d9cdb4"][i] }))),
      cell("rider", 72, (x, y) => F.rider(x, y, { scale: 2, gait: "gallop", dress: "cloak", hold: "sword", hat: "helmet" })),
      cell("ox", 72, (x, y) => F.ox(x, y, { scale: 2 })), cell("dog", 52, (x, y) => F.dog(x, y, { scale: 2.2, gait: "walk" })),
    ] },
    { title: "bird, flock, fish", items: [cell("bird", 46, (x, y) => F.bird(x, y - 18, { scale: 2.4 })), cell("flock", 56, (x, y) => F.flock(x, y - 20)), cell("fish", 56, (x, y) => F.fish(x, y - 10, { scale: 1.8 }))] },
  ] },
  { groups: [
    { title: "wheel, cart({ load, draw }), carriage({ horses }), boat({ crew })", items: [
      cell("wheel", 40, (x, y) => F.wheel(x, y - 12, 12)), cell("cart hay", 128, (x, y) => F.cart(x, y, { scale: 2, load: "hay", draw: "ox" })), cell("cart barrels", 84, (x, y) => F.cart(x, y, { scale: 2, load: "barrels" })),
      cell("carriage", 150, (x, y) => F.carriage(x, y, { scale: 1.7, horses: 2 })), cell("boat", 96, (x, y) => F.boat(x, y, { scale: 2, crew: 3 })),
    ] },
    { title: "ship({ sails }), steamer, train({ cars }), balloon", items: [
      cell("ship", 150, (x, y) => F.ship(x, y, { scale: 1.1 })), cell("no sails", 108, (x, y) => F.ship(x, y, { scale: 0.85, sails: false })), cell("steamer", 156, (x, y) => F.steamer(x, y, { scale: 1 })),
      cell("train", 190, (x, y) => F.train(x, y, { scale: 1, cars: 2 })), cell("balloon", 60, (x, y) => F.balloon(x, y - 6, { scale: 0.9 })),
    ] },
  ] },
  { groups: [
    { title: "table, chair, throne, bed, fire, hearth", items: [
      cell("table", 74, (x, y) => F.table(x, y, { scale: 2.2, laid: "meal", cloth: "#efe3c8" })), cell("papers", 74, (x, y) => F.table(x, y, { scale: 2.2, laid: "papers" })), cell("chair", 36, (x, y) => F.chair(x, y, { scale: 2.6 })), cell("throne", 64, (x, y) => F.throne(x, y, { scale: 2.2 })),
      cell("bed", 82, (x, y) => F.bed(x, y, { scale: 2.2, canopy: true, sleeper: true })), cell("fire", 40, (x, y) => F.fire(x, y, { scale: 3 })), cell("hearth", 58, (x, y) => F.hearth(x, y, { scale: 2.4 })),
    ] },
    { title: "shelf({ of })", items: ["books", "jars", "bottles", "skulls"].map((of) => cell(of, 66, (x, y) => F.shelf(x, y, { scale: 2.2, of }))) },
    { title: "chest, barrel, crate, sack, coffin, altar", items: [
      cell("chest", 46, (x, y) => F.chest(x, y, { scale: 2.4, open: true })), cell("barrel", 34, (x, y) => F.barrel(x, y, { scale: 2.6 })), cell("crate", 34, (x, y) => F.crate(x, y, { scale: 2.6 })), cell("sack", 34, (x, y) => F.sack(x, y, { scale: 2.6 })),
      cell("coffin", 72, (x, y) => F.coffin(x, y, { scale: 2.1, lid: "off" })), cell("aside", 72, (x, y) => F.coffin(x, y, { scale: 2.1, lid: "aside", stone: true })), cell("altar", 60, (x, y) => F.altar(x, y, { scale: 2.4 })),
    ] },
  ] },
  { groups: [
    { title: "candle, brazier, chandelier, clock, curtains", items: [
      cell("candle", 34, (x, y) => F.candle(x, y, { scale: 3 })), cell("brazier", 40, (x, y) => F.brazier(x, y, { scale: 2.8 })), cell("chandelier", 64, (x, y) => F.chandelier(x, y - 70, { scale: 2.6 })),
      cell("clock", 40, (x, y) => F.clock(x, y, { scale: 2.6, hour: 12 })), cell("curtains", 110, (x, y) => F.curtains(x, y - 96, { w: 96, h: 92, tint: "#8d3b32" })),
    ] },
    { title: "tree({ kind }), rock, grave, well", items: [
      ...["oak", "pine", "poplar", "palm", "bare", "bush"].map((kind) => cell(kind, kind === "bush" ? 44 : 58, (x, y) => F.tree(x, y, { kind, scale: kind === "bush" ? 2 : 1.6 }))),
      cell("rock", 46, (x, y) => F.rock(x, y, { scale: 2.2 })), cell("grave", 34, (x, y) => F.grave(x, y, { scale: 2.6 })), cell("cross", 34, (x, y) => F.grave(x, y, { scale: 2.6, kind: "cross" })), cell("well", 50, (x, y) => F.well(x, y, { scale: 2.4 })),
    ] },
    { title: "barrow, cave", items: [cell("barrow", 120, (x, y) => F.barrow(x, y, { w: 110, h: 60 })), cell("cave", 132, (x, y) => F.cave(x, y, { w: 122, h: 54 }))] },
  ] },
], [
  { groups: [
    { title: "house({ floors, roofs, stuff })", items: [
      cell("gable", 70, (x, y) => B.house(x, y, { scale: 2 })), cell("timber", 88, (x, y) => B.house(x, y, { scale: 2, floors: 2, stuff: "timber", w: 34 })), cell("hip, brick", 84, (x, y) => B.house(x, y, { scale: 2, roofs: "hip", stuff: "brick", w: 34 })),
      cell("snow", 70, (x, y) => B.house(x, y, { scale: 2, snow: true })), cell("hut", 64, (x, y) => B.hut(x, y, { scale: 2 })), cell("tent", 70, (x, y) => B.tent(x, y, { scale: 2, flag: "#a5483a", stripe: "#a5483a" })),
    ] },
    { title: "tower({ top })", items: ["battlement", "cone", "dome", "ruin", "flat"].map((top) => cell(top, 58, (x, y) => B.tower(x, y, { top, scale: 1.2, h: 100 }))) },
    { title: "church, castle, gatehouse", items: [cell("church", 156, (x, y) => B.church(x, y, { scale: 1.4 })), cell("castle", 166, (x, y) => B.castle(x, y, { scale: 1 })), cell("gatehouse", 76, (x, y) => B.gatehouse(x, y, { scale: 1.3 }))] },
  ] },
  { groups: [
    { title: "bridge({ arches }), jetty", items: [cell("bridge", 190, (x, y) => B.bridge(x, y, { w: 170, arches: 3 })), cell("jetty", 110, (x, y) => B.jetty(x, y - 22, { w: 96 }))] },
    { title: "wall(x, y, w, h, { stuff })", items: ["brick", "stone", "timber", "plain"].map((stuff) => cell(stuff, 66, (x, y) => K.wall(x - 28, y - 64, 56, 64, { stuff }))) },
    { title: "battlement, stairs, column, ladder", items: [cell("battlement", 70, (x, y) => [K.wall(x - 30, y - 40, 60, 40, { stuff: "plain" }), K.battlement(x - 32, y - 40, 64, { h: 8 })]), cell("stairs", 70, (x, y) => K.stairs(x - 30, y, 60, 56, 9)), cell("column", 40, (x, y) => K.column(x, y - 66, 8, 66)), cell("ladder", 40, (x, y) => [K.line([[x - 6, y], [x - 6, y - 64]], 0.9, "shaft"), K.line([[x + 6, y], [x + 6, y - 64]], 0.9, "shaft"), K.times(8, (i) => K.line([[x - 6, y - 6 - i * 8], [x + 6, y - 6 - i * 8]], 0.7, "shaft"))])] },
  ] },
  { groups: [
    { title: "opening(…, style), window, door, arcade", items: [
      ...["round", "pointed", "vault", "flat"].map((style) => cell(style, 46, (x, y) => [K.shape(K.box(x - 20, y - 66, 40, 66), "masonry", "#cfc3ab"), K.arch(x - 12, y - 52, 24, 52, { style })])),
      cell("window", 40, (x, y) => [K.shape(K.box(x - 16, y - 66, 32, 66), "masonry", "#cfc3ab"), K.window(x - 9, y - 58, 18, 44)]), cell("door", 46, (x, y) => [K.shape(K.box(x - 20, y - 66, 40, 66), "masonry", "#cfc3ab"), K.door(x - 12, y - 44, 24, 44)]),
      cell("arcade", 140, (x, y) => K.arcade(x - 64, y - 56, 128, 56, 5)),
    ] },
    { title: "roof(x, y, w, h, { style })", items: ["gable", "hip", "lean", "cone", "dome"].map((style) => cell(style, 70, (x, y) => [K.shape(K.box(x - 24, y - 26, 48, 26), "masonry", "#cfc3ab"), K.roof(x - 24, y - 26, 48, 34, { style })])) },
    { title: "sun, moon(phase), cloud", items: [cell("sun", 50, (x, y) => K.sun(x, y - 30, 14)), cell("moon", 44, (x, y) => K.moon(x, y - 30, 14)), cell("0.3", 40, (x, y) => K.moon(x, y - 30, 14, 0.3)), cell("cloud", 106, (x, y) => K.cloud(x - 48, y - 20, 96, 12, "#efe7d4"))] },
  ] },
  { groups: [
    { title: "ground, strata, hachures, rough", items: [
      cell("ground", 120, (x, y) => K.ground(K.smooth([[x - 56, y - 36], [x - 20, y - 56], [x + 20, y - 40], [x + 56, y - 50]], 8), y)),
      cell("strata", 120, (x, y) => [K.ground([[x - 56, y - 56], [x + 56, y - 56]], y, { hatch: null }), K.strata([[x - 56, y - 56], [x + 56, y - 56]], y, [12, 26, 40])]),
      cell("hachures", 120, (x, y) => [K.ground(K.smooth([[x - 56, y - 10], [x - 10, y - 60], [x + 30, y - 20], [x + 56, y - 14]], 8), y, { hatch: null, tint: "#d9c69c" }), K.hachures(K.smooth([[x - 56, y - 10], [x - 10, y - 60], [x + 30, y - 20], [x + 56, y - 14]], 8))]),
      cell("rough", 100, (x, y) => K.shape(K.rough(K.box(x - 40, y - 56, 80, 56), { amp: 6 }), "masonry", "#a59678")),
    ] },
    { title: "water, skyline", items: [cell("water", 130, (x, y) => K.water(x - 60, y - 40, 120, 40)), cell("skyline", 150, (x, y) => K.skyline(x - 70, y - 20, 140))] },
    { title: "arrow, ribbon, spiral, smooth", items: [
      cell("arrow", 120, (x, y) => K.shape(K.arrow([[x - 54, y - 10], [x - 10, y - 50], [x + 54, y - 40]]), "interior", "#a5483a")),
      cell("ribbon", 110, (x, y) => K.shape(K.ribbon(K.smooth([[x - 50, y - 10], [x, y - 50], [x + 50, y - 30]], 6), 2, 14), "water")),
      cell("spiral", 70, (x, y) => K.spiral(x, y - 32, 30).map((p) => K.line(p, 1.2))),
      cell("smooth", 90, (x, y) => [K.line([[x - 40, y - 10], [x - 20, y - 56], [x + 10, y - 16], [x + 40, y - 50]], 0.4, "wall"), K.line(K.smooth([[x - 40, y - 10], [x - 20, y - 56], [x + 10, y - 16], [x + 40, y - 50]], 6), 1.2)]),
    ] },
  ] },
  { groups: [
    { title: "cutaway({ floors, cellar, attic }) and its rooms", items: [cell("cutaway", 200, (x, y) => rooms(B.cutaway(x, y, { scale: 1.2, w: 140, floors: [[0.4, 0.6], [1], [0.5, 0.5]], cellar: true, attic: true })))] },
    { title: "hull({ sails }) and its rooms", items: [cell("hull", 300, (x, y) => rooms(B.hull(x, y, { scale: 0.8 })))] },
    { title: "shape(points, kind, tint, hatch), line(points, weight, kind), place(part, x, y, …)", items: [cell("", 520, swatches)] },
  ] },
]];

// What each kind of shape, hatch and line looks like with the plate's own colours, and
// what place() does to a part. One item, with its names as words.
function swatches(x, y) {
  const out = [], name = (text, a, b) => WORDS.push({ at: [a, b], text, size: 7.8 });
  const kinds = ["masonry", "cutaway", "interior", "roof", "foundation", "water", "glass", "metal", "scaffold"];
  kinds.forEach((kind, i) => { out.push(K.shape(K.box(x + i * 56, y - 236, 44, 30), kind)); name(kind, x + i * 56 + 22, y - 194); });
  ["brick", "diagonal", "cross", "horizontal", "wave"].forEach((hatch, i) => { out.push(K.shape(K.box(x + i * 56, y - 170, 44, 30), "masonry", "#d8cbab", hatch)); name("hatch " + hatch, x + i * 56 + 22, y - 128); });
  out.push(K.shape(K.box(x + 290, y - 170, 44, 30), "masonry", "#a5483a"), K.shape(K.box(x + 346, y - 170, 44, 30), "interior", "#6f8796"), K.shape(K.box(x + 402, y - 170, 44, 30), "roof"));
  name("tint", x + 340, y - 128);
  out.at(-1).structures[0].curve = 9;
  name("curve", x + 424, y - 128);
  ["wall", "shaft", "deck", "cable", "rail", "canal", "guide"].forEach((kind, i) => { out.push(K.line([[x + i * 70, y - 82], [x + i * 70 + 24, y - 96], [x + i * 70 + 52, y - 92]], kind === "wall" ? 1.5 : undefined, kind)); name(kind, x + i * 70 + 26, y - 66); });
  const who = K.group(F.person(0, 0, { scale: 2.4, pose: "point", tint: "#6f8796", hat: "brim" }));
  [["place", {}], ["flip", { flip: true }], ["turn: 30", { turn: 30 }], ["scale: 0.6", { scale: 0.6 }]].forEach(([label, o], i) => { out.push(K.place(who, x + 30 + i * 120, y - 14, o)); name(label, x + 30 + i * 120, y + 2); });
  return out;
}

// Room names go on the contact sheet as words, in the middle of each room.
let WORDS = [];
const rooms = (part) => { WORDS.push(...part.rooms.map((r) => ({ at: [r.x, r.y - r.h / 2 + 3], text: r.name, size: 7.2 }))); return part; };

const bounds = (part) => {
  const pts = [...part.structures, ...part.lines].flatMap((t) => t.points), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
// Lays out one plate: each drawing is centred in its cell and stands on its row's ground.
function lay(rows) {
  const parts = [], words = [];
  const drawn = rows.map(({ groups }) => groups.map(({ title, items }) => ({ title, items: items.map(([label, w, draw]) => {
    WORDS = [];
    const part = K.group(draw(0, 0)), [a, top, b, bottom] = bounds(part);
    return { label, part, rooms: WORDS, a, b, top, bottom, w: Math.max(w, b - a + 14) };
  }) })));
  const tall = drawn.map((row) => { const all = row.flatMap((g) => g.items); return [Math.min(...all.map((i) => i.top)), Math.max(...all.map((i) => i.bottom))]; });
  const spare = (930 - 24 - tall.reduce((sum, [t, b]) => sum + b - t + 40, 0)) / rows.length;
  if (spare < 0) console.error(`The plate is ${Math.round(-spare * rows.length)} units too tall.`);
  let y = 24;
  drawn.forEach((row, r) => {
    const [top, bottom] = tall[r], base = y + spare / 2 + 22 - top;
    let x = 34;
    for (const { title, items } of row) {
      words.push({ at: [x + 2, base + top - 10], text: title, head: true });
      for (const it of items) {
        const dx = x + it.w / 2 - (it.a + it.b) / 2;
        parts.push(K.place(it.part, dx, base));
        for (const word of it.rooms) words.push({ ...word, at: [word.at[0] + dx, word.at[1] + base] });
        if (it.label) words.push({ at: [x + it.w / 2, base + bottom + 12], text: it.label, size: 8.4 });
        x += it.w;
      }
      x += 26;
    }
    if (x > 1392) console.error(`Row ${r + 1} is ${Math.round(x - 1392)} units too wide.`);
    y += bottom - top + 40 + spare;
  });
  return { parts: K.group(parts), words };
}

function draw(folder) {
  return PLATES.map((rows, i) => {
    const { parts, words } = lay(rows), id = `kit-${i + 1}`;
    const { spec } = writeSheet(path.join(folder, id), { id, name: "The drawing kit", note: "Every part of tools/kit, drawn once.", sources: ["https://example.org/"], geography: { chart: "elevation", horizon: 958 }, scene: parts });
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const text = words.map((t) => `<text x="${K.round(t.at[0])}" y="${K.round(t.at[1])}"${t.head ? ' class="head"' : ` font-size="${t.size}"`}>${esc(t.text)}</text>`).join("");
    const style = "<style>.kit text{fill:#3b2f25;text-anchor:middle}.kit .head{text-anchor:start;font-size:10.5px;letter-spacing:.5px;fill:#6b4a32}</style>";
    const file = path.join(folder, id + ".svg");
    fs.writeFileSync(file, picture(spec, `${style}<g class="kit">${text}</g>`));
    return file;
  });
}

// Photographs the plates in a browser and stacks them into one JPEG.
const SHOOT = `
import sys
from io import BytesIO
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
out, browser, width, *svgs = sys.argv[1:]
width = int(width)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=browser)
    page = b.new_page(viewport={"width": width, "height": round(width * 960 / 1400)})
    shots = []
    for svg in svgs:
        text = Path(svg).read_text(encoding="utf8")
        page.set_content("<style>body{margin:0}svg{width:100vw;height:auto;display:block}</style>" + text)
        page.wait_for_timeout(400)
        shots.append(Image.open(BytesIO(page.screenshot())).convert("RGB"))
    b.close()
whole = Image.new("RGB", (width, sum(s.height for s in shots)))
y = 0
for s in shots:
    whole.paste(s, (0, y))
    y += s.height
whole.save(out, quality=80, optimize=True, progressive=True)
`;

if (require.main === module) {
  const target = process.argv[2] || ".scratch/kit/sheet";
  const jpg = target.endsWith(".jpg");
  const svgs = draw(jpg ? ".scratch/kit/sheet" : target);
  console.log(svgs.join("\n"));
  if (jpg) {
    const run = spawnSync(process.env.PYTHON || "python3", ["-c", SHOOT, target, process.env.BROWSER || "/usr/bin/chromium", "2000", ...svgs], { stdio: "inherit" });
    if (run.status) process.exit(run.status);
    console.log(`${target}: ${Math.round(fs.statSync(target).size / 1024)} KB`);
  }
}
module.exports = { PLATES, lay, draw };
