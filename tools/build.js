// Generate either a standalone offline reader (--out FILE) or a lazy-loaded
// multi-asset static site (--site DIR) for fast web deployment (e.g. GitHub Pages).
// No current time, absolute paths, or filesystem discovery enters generated outputs.
const { execFileSync } = require("node:child_process");
const { createHash, randomUUID } = require("node:crypto");
const fs = require("node:fs");
const { gzipSync } = require("node:zlib");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("./data");
const { deriveTaxonomy, deriveTours } = require("./library");
const figures = require("../atlas/reader/volume-figure");
const { bibleIndex, renderBible, travelIndex } = require("./bible");
const SITE_ORIGIN = "https://spincyc.github.io/mythograph/";
const companions = (data) => ({
  ...(data.offered?.catalogue ? { catalogue: data.offered.catalogue } : {}),
  ...(data.bible ? { travels: travelIndex(), bible: bibleIndex() } : {}),
});
const { cli } = require("./cli");
const { esc } = require("../atlas/render/base");
const map = require("../atlas/cartography");
const elevation = require("../atlas/render/elevation");
const { otherNames } = require("../atlas/render/genealogy");
const { getReliefAsset } = require("../engine/relief");
const { isPainted, styleKey: styleKeyOf } = require("../engine/styles");
const { fontFiles, fontsCSS } = require("../engine/assets");

const root = path.join(__dirname, "../atlas");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8").replaceAll("\r\n", "\n");

const CANVAS_MODULES = [
  "core.js",
  "sprites.js",
  "ornament.js",
  "land.js",
  "sky.js",
  "elevation.js",
  "genealogy.js",
  "timeline.js",
  "diagram.js",
  "labels.js",
  "journeys.js",
  "hit.js",
];

const READER_MODULES = [
  "state.js",
  "a11y.js",
  "compositor.js",
  "catalogue.js",
  "source-figure.js",
  "volume-figure.js",
  "volume.js",
  "works.js",
  "explorer.js",
  "journeys-ui.js",
  "visits.js",
  "progress.js",
  "tours.js",
  "taxonomy.js",
  "dynamic-ui.js",
  "crosslink.js",
  "split.js",
  "compare.js",
  "search.js",
  "cite.js",
  "export.js",
  "main.js",
];

function resolveGroup(subdir, order, fallback) {
  const dir = path.join(root, subdir);
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
    const present = order.filter((f) => fs.existsSync(path.join(dir, f)));
    if (present.length === order.length || !fs.existsSync(path.join(root, fallback))) {
      return present.map((f) => `${subdir}/${f}`);
    }
  }
  return [fallback];
}

function loadScripts() {
  const layers = fs
    .readdirSync(path.join(root, "render"))
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => "render/" + f);
  const canvasFiles = resolveGroup("canvas", CANVAS_MODULES, "canvas.js");
  const readerFiles = resolveGroup("reader", READER_MODULES, "reader.js");
  return [...layers, "cartography.js", "journeys.js", ...canvasFiles, ...readerFiles].map(read).join("\n");
}

// Lexer-aware CSS comment & safe whitespace minifier.
// Preserves strings, url(...) payloads, calc() arithmetic spaces, and media-query spacing.
function minifyCSS(css) {
  let out = "";
  const n = css.length;
  let i = 0;
  let pendingSpace = false;

  const flushSpace = (nextCh) => {
    if (!pendingSpace) return;
    pendingSpace = false;
    if (!out.length) return;
    const prev = out[out.length - 1];
    if (
      prev === "{" ||
      prev === "}" ||
      prev === ";" ||
      prev === "," ||
      prev === ":" ||
      prev === "(" ||
      prev === "[" ||
      nextCh === "{" ||
      nextCh === "}" ||
      nextCh === ";" ||
      nextCh === "," ||
      nextCh === ")" ||
      nextCh === "]"
    ) {
      return;
    }
    out += " ";
  };

  while (i < n) {
    const ch = css[i];
    // Comment
    if (ch === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    // Quoted string
    if (ch === '"' || ch === "'") {
      flushSpace(ch);
      const q = ch;
      out += ch;
      i++;
      while (i < n) {
        const c = css[i];
        out += c;
        i++;
        if (c === "\\" && i < n) {
          out += css[i];
          i++;
        } else if (c === q) {
          break;
        }
      }
      continue;
    }
    // Unquoted or quoted url(...)
    if (
      (ch === "u" || ch === "U") &&
      css.slice(i, i + 4).toLowerCase() === "url(" &&
      (i === 0 || !/[A-Za-z0-9_-]/.test(css[i - 1]))
    ) {
      flushSpace(ch);
      out += "url(";
      i += 4;
      while (i < n && /\s/.test(css[i])) i++;
      if (css[i] === '"' || css[i] === "'") {
        const q = css[i];
        out += q;
        i++;
        while (i < n) {
          const c = css[i];
          out += c;
          i++;
          if (c === "\\" && i < n) {
            out += css[i];
            i++;
          } else if (c === q) {
            break;
          }
        }
        while (i < n && /\s/.test(css[i])) i++;
        if (css[i] === ")") {
          out += ")";
          i++;
        }
      } else {
        let start = i;
        while (i < n && css[i] !== ")") i++;
        out += css.slice(start, i).trim();
        if (css[i] === ")") {
          out += ")";
          i++;
        }
      }
      continue;
    }
    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f") {
      pendingSpace = true;
      i++;
      continue;
    }
    // Drop redundant semicolon immediately before }
    if (ch === "}" && out.endsWith(";")) {
      out = out.slice(0, -1);
    }
    flushSpace(ch);
    out += ch;
    i++;
  }
  return out;
}

const REGEX_KEYWORDS = new Set([
  "return",
  "case",
  "throw",
  "in",
  "instanceof",
  "typeof",
  "void",
  "delete",
  "new",
  "do",
  "else",
  "of",
  "yield",
  "await",
]);
const CTRL_KEYWORDS = new Set(["if", "while", "for", "with"]);

// Lexer-aware JS comment & indentation/blank-line stripper.
// Preserves strings, template literals (verbatim), regex literals, and line breaks for 100% ASI safety.
function minifyJS(code) {
  const n = code.length;
  const lines = [];
  let cur = "";
  let i = 0;
  let state = "code"; // "code" | "template"
  const templateStack = [];
  const parenStack = [];
  let prevTok = "start"; // "start" | "val" | "op" | "open" | "close" | "ctrl_kw" | "ctrl_close" | "kw_regex" | "block_close"

  const pushLine = () => {
    const trimmed = cur.replace(/[ \t]+$/, "");
    if (trimmed.length > 0) lines.push(trimmed);
    cur = "";
  };

  const canStartRegex = () =>
    prevTok === "start" ||
    prevTok === "op" ||
    prevTok === "open" ||
    prevTok === "ctrl_close" ||
    prevTok === "kw_regex" ||
    prevTok === "block_close";

  while (i < n) {
    if (state === "template") {
      const ch = code[i];
      if (ch === "\\") {
        cur += code.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (ch === "`") {
        cur += "`";
        i++;
        templateStack.pop();
        state = "code";
        prevTok = "val";
        continue;
      }
      if (ch === "$" && code[i + 1] === "{") {
        cur += "${";
        i += 2;
        state = "code";
        prevTok = "open";
        continue;
      }
      if (ch === "\n") {
        lines.push(cur);
        cur = "";
        i++;
        continue;
      }
      cur += ch;
      i++;
      continue;
    }

    const ch = code[i];
    // Leading horizontal whitespace at line start
    if (cur.length === 0 && (ch === " " || ch === "\t")) {
      i++;
      continue;
    }
    if (ch === "\n") {
      pushLine();
      i++;
      continue;
    }
    if (ch === "\r") {
      i++;
      continue;
    }
    // Single-line comment
    if (ch === "/" && code[i + 1] === "/") {
      i += 2;
      while (i < n && code[i] !== "\n") i++;
      continue;
    }
    // Block comment
    if (ch === "/" && code[i + 1] === "*") {
      let hasNewline = false;
      i += 2;
      while (i < n && !(code[i] === "*" && code[i + 1] === "/")) {
        if (code[i] === "\n") hasNewline = true;
        i++;
      }
      i = Math.min(n, i + 2);
      if (hasNewline) {
        pushLine();
      } else if (cur.length > 0 && cur[cur.length - 1] !== " " && cur[cur.length - 1] !== "\t") {
        cur += " ";
      }
      continue;
    }
    // Quoted strings
    if (ch === "'" || ch === '"') {
      const q = ch;
      let start = i;
      i++;
      while (i < n) {
        const c = code[i];
        if (c === "\\") {
          i += 2;
          continue;
        }
        i++;
        if (c === q) break;
      }
      cur += code.slice(start, i);
      prevTok = "val";
      continue;
    }
    // Template literal start
    if (ch === "`") {
      cur += "`";
      i++;
      templateStack.push({ braceDepth: 0 });
      state = "template";
      continue;
    }
    // Regex literal vs division operator
    if (ch === "/" && canStartRegex()) {
      let start = i;
      i++;
      let inClass = false;
      while (i < n) {
        const c = code[i];
        if (c === "\\") {
          i += 2;
          continue;
        }
        if (c === "[" && !inClass) {
          inClass = true;
          i++;
          continue;
        }
        if (c === "]" && inClass) {
          inClass = false;
          i++;
          continue;
        }
        i++;
        if (c === "/" && !inClass) break;
      }
      while (i < n && /[a-zA-Z]/.test(code[i])) i++;
      cur += code.slice(start, i);
      prevTok = "val";
      continue;
    }
    // Identifier / keyword
    if (/[A-Za-z_$]/.test(ch)) {
      let start = i;
      i++;
      while (i < n && /[A-Za-z0-9_$]/.test(code[i])) i++;
      const word = code.slice(start, i);
      cur += word;
      if (REGEX_KEYWORDS.has(word)) prevTok = "kw_regex";
      else if (CTRL_KEYWORDS.has(word)) prevTok = "ctrl_kw";
      else prevTok = "val";
      continue;
    }
    // Number literal
    if (/[0-9]/.test(ch)) {
      let start = i;
      i++;
      while (i < n && /[0-9a-zA-Z._]/.test(code[i])) {
        if ((code[i] === "e" || code[i] === "E") && (code[i + 1] === "+" || code[i + 1] === "-")) {
          i += 2;
          continue;
        }
        i++;
      }
      cur += code.slice(start, i);
      prevTok = "val";
      continue;
    }
    // Horizontal space inside line
    if (ch === " " || ch === "\t") {
      cur += ch;
      i++;
      continue;
    }
    // ++ / -- distinguish postfix from prefix for regex-vs-division
    if ((ch === "+" && code[i + 1] === "+") || (ch === "-" && code[i + 1] === "-")) {
      cur += ch + ch;
      i += 2;
      prevTok = prevTok === "val" || prevTok === "close" ? "val" : "op";
      continue;
    }
    // Parens / braces / brackets
    if (ch === "(") {
      parenStack.push(prevTok === "ctrl_kw");
      cur += ch;
      i++;
      prevTok = "open";
      continue;
    }
    if (ch === ")") {
      const wasCtrl = parenStack.pop() || false;
      cur += ch;
      i++;
      prevTok = wasCtrl ? "ctrl_close" : "close";
      continue;
    }
    if (ch === "[") {
      cur += ch;
      i++;
      prevTok = "open";
      continue;
    }
    if (ch === "]") {
      cur += ch;
      i++;
      prevTok = "close";
      continue;
    }
    if (ch === "{") {
      if (templateStack.length > 0) templateStack[templateStack.length - 1].braceDepth++;
      cur += ch;
      i++;
      prevTok = "open";
      continue;
    }
    if (ch === "}") {
      cur += ch;
      i++;
      if (templateStack.length > 0) {
        const top = templateStack[templateStack.length - 1];
        if (top.braceDepth === 0) {
          state = "template";
          continue;
        }
        top.braceDepth--;
      }
      prevTok = "block_close";
      continue;
    }
    // Punctuator / operator
    cur += ch;
    i++;
    prevTok = "op";
  }
  pushLine();
  const result = lines.join("\n");
  // Compile-check minified output so syntax regressions are impossible.
  new vm.Script(result);
  return result;
}

// ─────────────── Pure-Node SVG Thumbnail Generator (thumbs/<id>.svg) ───────────────
function distSqToSegment(p, a, b) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 1e-9) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  const px = a[0] + t * dx,
    py = a[1] + t * dy;
  return (p[0] - px) ** 2 + (p[1] - py) ** 2;
}

function simplifyLine(pts, tol) {
  if (!pts || pts.length <= 2) return pts || [];
  const tolSq = tol * tol;
  const keep = new Uint8Array(pts.length);
  keep[0] = 1;
  keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [lo, hi] = stack.pop();
    if (hi - lo <= 1) continue;
    let maxD = -1,
      idx = -1;
    const a = pts[lo],
      b = pts[hi];
    for (let i = lo + 1; i < hi; i++) {
      const d = distSqToSegment(pts[i], a, b);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD > tolSq && idx > lo) {
      keep[idx] = 1;
      stack.push([lo, idx], [idx, hi]);
    }
  }
  const out = [];
  for (let i = 0; i < pts.length; i++) if (keep[i]) out.push(pts[i]);
  return out;
}

function simplifyPoly(pts, tol) {
  if (!pts || pts.length < 3) return [];
  // Find vertex farthest from pts[0] to split the ring into two open chains.
  let far = 1,
    maxD = -1;
  const p0 = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const d = (pts[i][0] - p0[0]) ** 2 + (pts[i][1] - p0[1]) ** 2;
    if (d > maxD) {
      maxD = d;
      far = i;
    }
  }
  const first = simplifyLine(pts.slice(0, far + 1), tol);
  const second = simplifyLine([...pts.slice(far), pts[0]], tol);
  const ring = [...first.slice(0, -1), ...second.slice(0, -1)];
  return ring.length >= 3 ? ring : pts.slice(0, 3);
}

function polyArea(pts) {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    a += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  }
  return Math.abs(a) * 0.5;
}

function ptsInBox(pts, x0, y0, x1, y1) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const px = pts[i][0],
      py = pts[i][1];
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
  }
  return maxX >= x0 && minX <= x1 && maxY >= y0 && minY <= y1;
}

// Encode only the integer segments generated below. Leave decimals, arcs and
// other commands alone so no second rounding can affect a thumbnail.
function compactThumbPath(d) {
  let x = 0, y = 0, mx = 0, my = 0, control = null, prev = "", out = "";
  for (const segment of d.match(/[MLQHVZ][^MLQHVZ]*/g)) {
    const cmd = segment[0];
    if (cmd === "Z") {
      x = mx;
      y = my;
      control = null;
      prev = "Z";
      out += "Z";
      continue;
    }
    const args = segment.slice(1).split(/[ ,]/).map(Number);
    if (args.length !== ({ M: 2, L: 2, Q: 4, H: 1, V: 1 })[cmd] || !args.every(Number.isSafeInteger)) return d;
    const u = cmd === "V" ? x : cmd === "H" ? args[0] : args.at(-2);
    const v = cmd === "H" ? y : args.at(-1);
    let best = segment;
    const consider = (letter, ...coords) => {
      const candidate = letter + coords.join(" ").replaceAll(" -", "-");
      if (candidate.length < best.length) best = candidate;
    };
    if (cmd === "L" && u === x) {
      consider("V", v);
      consider("v", v - y);
    }
    if (cmd === "L" && v === y) {
      consider("H", u);
      consider("h", u - x);
    }
    // T infers its control by reflecting the previous one through the joint.
    if (cmd === "Q" && control && 2 * x - control[0] === args[0] && 2 * y - control[1] === args[1]) {
      consider("T", u, v);
      consider("t", u - x, v - y);
    }
    consider(cmd.toLowerCase(), ...args.map((a, i) => a - (cmd === "V" || i % 2 ? y : x)));
    // A minus already separates values, so the repeated command is optional.
    out += best[0] === prev && best[1] === "-" ? best.slice(1) : best;
    prev = best[0] === "M" ? "L" : best[0] === "m" ? "l" : best[0];
    control = cmd === "Q" ? args : null;
    x = u;
    y = v;
    if (cmd === "M") {
      mx = x;
      my = y;
    }
  }
  return out;
}

// Apply only after choosing map detail, which depends on original path lengths.
function compactLand(svg) {
  let packed = svg.replace(/ d="(M[MLQHVZ0-9 ,-]+)"/g, (_, d) => ` d="${compactThumbPath(d)}"`);
  // Omit the repeated radius only in uniform settlement layers.
  let layer = 0;
  packed = packed.replace(/<g (fill="[^>]+)>((?:<circle [^>]+\/>)+)<\/g>/g, (group, paint, pins) => {
    const radii = [...pins.matchAll(/ r="([\d.]+)"/g)];
    if (!radii.length || radii.some(r => r[1] !== radii[0][1])) return group;
    const id = "t" + layer++;
    const rule = `<style>.${id} circle{r:${radii[0][1]}px}</style>`;
    const compact = `${rule}<g class="${id}" ${paint}>${pins.replaceAll(radii[0][0], "")}</g>`;
    return compact.length < group.length ? compact : group;
  });
  // Every stroked coast uses the same join. Put it on the source path.
  return packed.replace('<path id="c" ', '<path id="c" stroke-linejoin="round" ')
    .replace(/(<use href="#c" [^>]+) stroke-linejoin="round"/g, "$1");
}

// A cutaway can repeat the same paint on thousands of small marks. Share
// the paint declarations in the thumbnail only. Leave lengths that need
// units in CSS (such as font-size) and all geometry in SVG. The land
// renderer already compacts its own layers, some with their own CSS.
function compactPaint(svg) {
  const marks = /<(?:circle|ellipse|path|rect|polyline|polygon|line|text|g) [^>]*>/g;
  const paint = / (fill(?:-opacity|-rule)?|opacity|stroke(?:-opacity|-width|-linejoin|-linecap|-dasharray)?|text-anchor)="([a-zA-Z0-9, .#-]+)"/g;
  const attributes = tag => / (?:class|style)=/.test(tag) ? "" : tag.match(paint)?.join("");
  const counts = new Map();
  for (const [tag] of svg.matchAll(marks)) {
    const attrs = attributes(tag);
    if (attrs) counts.set(attrs, (counts.get(attrs) || 0) + 1);
  }
  const classes = new Map();
  let css = "";
  for (const [attrs, n] of counts) {
    if (n < 2) continue;
    const name = "paint" + classes.size.toString(36);
    const rule = "." + name + "{" + attrs.replace(paint, "$1:$2;") + "}";
    const ref = ' class="' + name + '"';
    if (n * (attrs.length - ref.length) <= rule.length) continue;
    classes.set(attrs, ref);
    css += rule;
  }
  if (!css) return svg;
  return svg.replace(marks, tag => {
    const ref = classes.get(attributes(tag));
    return ref ? tag.replace(paint, "").replace(/^<[a-z]+/, "$&" + ref) : tag;
  }).replace("</style>", css + "</style>");
}

// Library plates share one shape. Grow the published crop to fit it, and trim
// only where the sheet itself runs out.
function previewBox(world) {
  const [W, H] = [1400, 960];
  const [x, y, w, h] = world.preview || [0, 0, W, H];
  const ratio = W / H;
  let width = Math.max(w, h * ratio), height = width / ratio;
  if (width > W) [width, height] = [W, H];
  const within = (at, size, limit) => Math.round(Math.max(0, Math.min(limit - size, at)));
  return [within(x + (w - width) / 2, width, W), within(y + (h - height) / 2, height, H), Math.round(width), Math.round(height)];
}

// The most a library plate may weigh, in KiB. Cutaways and star charts carry
// the most line work. The library loads plates only as they come into view.
const plateBudget = { land: 48, genealogy: 96, timeline: 96, diagram: 224, stars: 224, elevation: 320 };

// An illustrated map includes the cutaway drawing layer as well as terrain.
function plateLimit(world) {
  const { chart = "land", structures, lines, standard, survey } = world.geography || {};
  const illustrated = chart === "land" && (structures?.length || lines?.length);
  // The same measured line work can be read in plan and in section. In
  // either projection the rest plate must fit the cutaway budget.
  if (standard === 4 && world.geography.engraving) return plateBudget.elevation * 1024;
  if (isPainted(world.geography)) return plateBudget.elevation * 1024;
  // An engraved city plan draws every block, about twice the outlines of a map.
  if (illustrated && standard >= 3 && survey) return plateBudget.diagram * 1024;
  return (illustrated ? 128 : plateBudget[chart]) * 1024;
}

// The style a sheet opens in.
const plateStyle = (world) => world.geography?.preferDark && world.styles.relief ? "relief" : Object.keys(world.styles)[0];

// Charts keep the reader's own drawing, so a plate shows the sheet it opens.
// Coastlines are simplified, then lettered with the reader's label layout.
function renderThumbSVG(world) {
  const chart = world.geography?.chart || "land";
  const box = previewBox(world);
  const plate = map.plate({ ...world, assets: { grain: "", font: "" } }, plateStyle(world));
  // Letter maps for a plate about 300 pixels wide. The charts that set their
  // own type are drawn at full size.
  const illustrated = chart === "land" && Object.values(world.places?.settlements || {}).some(s => s[6] === "illustrated");
  const scale = chart === "land" && !illustrated ? box[2] / 660 : chart === "stars" || chart === "elevation" ? box[2] / 900 : 1;
  let labels = plate.labelsAt(box, scale);
  // A measured map has its own lettered contours and slope strokes. The
  // symbolic thumbnail painter cannot reconstruct these from the coastline.
  const simplifyLand = chart === "land" && !(world.geography.standard === 4 && world.geography.engraving);
  const body = simplifyLand ? renderLand(world, box) : plate.ground;
  // The simplified land marks its own sites.
  if (simplifyLand) labels = labels.replace(/<use [^>]*\/>/g, "");
  // Images cannot reach the page's font. Match its x-height in whatever serif
  // the system has, or its wider letters would overrun the frames.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" preserveAspectRatio="xMidYMid slice">` +
    `<style>text{font-size-adjust:.4}</style>${body}${labels}</svg>`;
  return simplifyLand ? svg : compactPaint(svg);
}

// Figures are drawn from their data like the sheets. Studies and the Bible
// reader draw themselves in a browser, so their plates are captured by
// tools/capture.py and kept in assets/plates.
function entryPlate(entry, offered, at = 0) {
  if (entry.kind === "figure") {
    const { view, work, data } = figures.plates(offered.figures[entry.id], entry.works[0][0]).find(p => p.view === entry.views[at].view);
    const svg = figures.figure(work, data, view, figures.opening(work.aid, view, data[view]));
    const width = Number(svg.match(/ width="(\d+)"/)[1]);
    // Start below the running title, which the caption repeats.
    const box = [0, 40, width, Math.round(width * 960 / 1400)];
    return { type: "image/svg+xml", ext: "svg", bytes: Buffer.from(svg.replace(/<svg [^>]*>/,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" preserveAspectRatio="xMidYMin slice">`)) };
  }
  const file = path.join(__dirname, "../assets/plates", entry.id + ".webp");
  if (!fs.existsSync(file)) throw new Error("Missing assets/plates/" + entry.id + ".webp. Make it with tools/capture.py");
  return { type: "image/webp", ext: "webp", bytes: fs.readFileSync(file) };
}

// Every figure of a work has its own plate. The first stands for the entry.
function withPlates(entry, offered, save) {
  const img = save(entryPlate(entry, offered), "");
  if (!entry.views) return { ...entry, img };
  return { ...entry, img, views: entry.views.map((v, i) => i ? { ...v, img: save(entryPlate(entry, offered, i), "-" + v.view) } : v) };
}

function renderLand(world, [vx, vy, vw, vh]) {
  const c = Object.values(world.styles)[0];
  const pad = Math.max(vw, vh) * 0.08;
  const bx0 = vx - pad,
    by0 = vy - pad,
    bx1 = vx + vw + pad,
    by1 = vy + vh + pad;
  const eps = Math.max(1.4, vw / 320);
  const fine = vw < 320;
  const r = (v) => (fine ? Math.round(v * 10) / 10 : Math.round(v));
  const pathFrom = (pts, closed) => {
    if (!pts.length) return "";
    let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) d += `L${r(pts[i][0])},${r(pts[i][1])}`;
    return closed ? d + "Z" : d;
  };
  // Smooth midpoint quadratic spline path (gives organic hand-drawn map curves at ~same byte size as polylines).
  const smoothPath = (pts, closed) => {
    const n = pts.length;
    if (n < 3) return pathFrom(pts, closed);
    if (closed) {
      const mx0 = (pts[n - 1][0] + pts[0][0]) * 0.5;
      const my0 = (pts[n - 1][1] + pts[0][1]) * 0.5;
      let d = `M${r(mx0)},${r(my0)}`;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        d += `Q${r(p[0])},${r(p[1])} ${r((p[0] + q[0]) * 0.5)},${r((p[1] + q[1]) * 0.5)}`;
      }
      return d + "Z";
    }
    let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
    for (let i = 1; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      d += `Q${r(p[0])},${r(p[1])} ${r((p[0] + q[0]) * 0.5)},${r((p[1] + q[1]) * 0.5)}`;
    }
    return d + `L${r(pts[n - 1][0])},${r(pts[n - 1][1])}`;
  };
  const sw = (k) => Math.round(Math.max(0.75, (vw / 360) * k) * 100) / 100;
  // Deterministic PRNG seeded by world.id for consistent mountain/star micro-variation.
  let seed = 0x811c9dc5;
  for (let i = 0; i < (world.id || "m").length; i++) seed = Math.imul(seed ^ world.id.charCodeAt(i), 0x01000193) >>> 0;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

  let defs = "";
  let body = "";
  // Land & Urban Survey — refined storybook / ordnance survey cartographic thumbnail
  const land = world.land || {};
  const survey = Boolean(world.geography?.survey);
  const hasCoast = (land.coast || []).length > 0;
  const oc0 = c.oceanCenter || c.sea || "#c4d7ce";
  const oc1 = c.oceanEdge || c.sea || "#7fa6a8";
  const lc0 = c.landCenter || c.paper || "#fbf0cc";
  const lc1 = c.landMiddle || "#ecd7a6";
  const lc2 = c.landEdge || c.paper || "#dac08d";
  const patStep = Math.max(8, r(vw / 38));
  defs +=
    `<radialGradient id="sea" cx="48%" cy="45%" r="74%"><stop offset="0%" stop-color="${esc(oc0)}"/><stop offset="100%" stop-color="${esc(oc1)}"/></radialGradient>` +
    `<radialGradient id="lnd" cx="50%" cy="48%" r="68%"><stop offset="0%" stop-color="${esc(lc0)}"/><stop offset="72%" stop-color="${esc(lc1)}"/><stop offset="100%" stop-color="${esc(lc2)}"/></radialGradient>` +
    `<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset="65%" stop-color="${esc(c.fade || "#6a4726")}" stop-opacity="0"/><stop offset="100%" stop-color="${esc(c.fade || "#6a4726")}" stop-opacity=".22"/></radialGradient>`;
  if ((land.forests || []).length) {
    defs +=
      `<pattern id="fp" width="${patStep}" height="${r(patStep * 0.85)}" patternUnits="userSpaceOnUse">` +
      `<ellipse cx="${r(patStep * 0.24)}" cy="${r(patStep * 0.30)}" rx="${r(patStep * 0.20)}" ry="${r(patStep * 0.14)}" fill="${esc(c.green || "#21402a")}" opacity=".09"/>` +
      `<ellipse cx="${r(patStep * 0.74)}" cy="${r(patStep * 0.62)}" rx="${r(patStep * 0.22)}" ry="${r(patStep * 0.15)}" fill="${esc(c.green || "#21402a")}" opacity=".08"/>` +
      `<ellipse cx="${r(patStep * 0.50)}" cy="${r(patStep * 0.16)}" rx="${r(patStep * 0.15)}" ry="${r(patStep * 0.11)}" fill="${esc(c.forest || "#6d8c52")}" opacity=".10"/></pattern>`;
  }
  if (survey && (land.blocks || []).length) {
    const bStep = Math.max(5, r(vw / 56));
    defs += `<pattern id="bh" width="${bStep}" height="${bStep}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 ${r(bStep / 2)}H${bStep}" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.42)}" opacity=".22"/></pattern>`;
  }

  body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${hasCoast ? "url(#sea)" : "url(#lnd)"}"/>`;

  let coastPath = "";
  if (hasCoast) {
    let visCoasts = land.coast.filter((p) => ptsInBox(p, bx0, by0, bx1, by1));
    const minIsletArea = vw * vh * 0.0001;
    if (visCoasts.length > 24) {
      visCoasts = visCoasts
        .map((p) => ({ p, area: polyArea(p) }))
        .filter((x) => x.area >= minIsletArea)
        .sort((a, b) => b.area - a.area)
        .slice(0, 72)
        .map((x) => x.p);
    }
    const buildCoast = (tol, useSmooth) =>
      visCoasts
        .map((p) => (useSmooth ? smoothPath(simplifyPoly(p, tol), true) : pathFrom(simplifyPoly(p, tol), true)))
        .join("");
    coastPath = buildCoast(eps, !survey);
    for (const k of [1.5, 2.2, 3]) if (coastPath.length > 16000) coastPath = buildCoast(eps * k, !survey);
    if (coastPath) {
      defs += `<path id="c" d="${coastPath}"/><clipPath id="cl"><use href="#c"/></clipPath>`;
      // Layered coastal bathymetry glow & water contour ring (reusing single #c path!)
      body +=
        `<use href="#c" fill="none" stroke="${esc(c.shore || c.foam || "#fff6da")}" stroke-width="${sw(11)}" stroke-linejoin="round" opacity=".2"/>` +
        `<use href="#c" fill="none" stroke="${esc(c.shore || c.foam || "#fff6da")}" stroke-width="${sw(5.2)}" stroke-linejoin="round" opacity=".38"/>` +
        `<use href="#c" fill="none" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(3.6)}" stroke-linejoin="round" opacity=".16"/>` +
        `<use href="#c" fill="url(#lnd)"/>`;
    }
  }

  let inland = "";
  if (hasCoast && coastPath && !survey) {
    // Soft interior parchment coastal wash
    inland += `<use href="#c" fill="none" stroke="${esc(c.wash || "#b28446")}" stroke-width="${sw(7.5)}" stroke-linejoin="round" opacity=".18"/>`;
  }

  // Biomes: deserts, marshes, lush layered forests (define once & reuse via <use>!)
  const deserts = (land.deserts || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 24);
  if (deserts.length) {
    const dd = deserts.map((p) => pathFrom(simplifyPoly(p, eps * 1.5), true)).join("");
    defs += `<path id="dd" d="${dd}"/>`;
    inland +=
      `<use href="#dd" fill="#dfb87a" opacity=".36"/>` +
      `<use href="#dd" fill="none" stroke="#dfb87a" stroke-width="${sw(6)}" stroke-linejoin="round" opacity=".18"/>`;
  }
  const marshes = (land.marshes || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 24);
  if (marshes.length) {
    const md = marshes.map((p) => pathFrom(simplifyPoly(p, eps * 1.5), true)).join("");
    inland += `<path d="${md}" fill="#7f9c7f" opacity=".36"/>`;
  }
  const forests = (land.forests || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 40);
  if (forests.length) {
    let fd = forests.map((p) => (survey ? pathFrom(simplifyPoly(p, eps * 1.4), true) : smoothPath(simplifyPoly(p, eps * 1.5), true))).join("");
    if (fd.length > 6000) fd = forests.map((p) => pathFrom(simplifyPoly(p, eps * 3), true)).join("");
    defs += `<path id="fd" d="${fd}"/>`;
    inland +=
      `<use href="#fd" fill="${esc(c.forest || c.green || "#8d9c63")}" opacity="${survey ? ".36" : ".44"}"/>` +
      `<use href="#fd" fill="url(#fp)"/>` +
      `<use href="#fd" fill="none" stroke="${esc(survey ? c.green || "#21402a" : c.forest || "#8d9c63")}" stroke-width="${sw(survey ? 0.85 : 4.2)}" stroke-linejoin="round" opacity="${survey ? ".55" : ".22"}"/>`;
  }

  // Urban survey city blocks (differentiated hatched districts & darker framed civic footprints!)
  if ((land.blocks || []).length) {
    const visBlocks = land.blocks
      .filter((b) => (b.minZoom ?? 1) <= 2.4 && ptsInBox(b.points, bx0, by0, bx1, by1))
      .map((b) => ({ pts: b.points, kind: b.kind || "district", area: polyArea(b.points) }))
      .sort((a, b) => b.area - a.area)
      .slice(0, 72);
    const distD = visBlocks.filter((b) => b.kind !== "civic").map((b) => pathFrom(simplifyPoly(b.pts, eps * 0.9), true)).join("");
    const civicD = visBlocks.filter((b) => b.kind === "civic").map((b) => pathFrom(simplifyPoly(b.pts, eps * 0.9), true)).join("");
    if (distD) {
      if (survey) {
        defs += `<path id="bd" d="${distD}"/>`;
        inland +=
          `<use href="#bd" fill="${esc(c.wash || c.landEdge || "#dec18c")}" fill-opacity=".3" stroke="${esc(c.trim || "#5e3814")}" stroke-width="${sw(0.55)}" stroke-opacity=".5"/>` +
          `<use href="#bd" fill="url(#bh)"/>`;
      } else {
        inland += `<path d="${distD}" fill="${esc(c.wash || c.landEdge || "#dec18c")}" fill-opacity=".3" stroke="${esc(c.trim || "#5e3814")}" stroke-width="${sw(0.55)}" stroke-opacity=".5"/>`;
      }
    }
    if (civicD) {
      inland += `<path d="${civicD}" fill="${esc(c.shadow || c.trim || "#a9815d")}" fill-opacity=".52" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.75)}" stroke-opacity=".75"/>`;
    }
  }

  // Primary roads / cased urban avenues / streets / rails / canals / walls
  const visRoads = (land.roads || []).filter(
    (rd) => (rd.minZoom ?? 1) <= (survey ? 2.2 : 1.5) && rd.kind !== "sealane" && ptsInBox(rd.points, bx0, by0, bx1, by1),
  );
  if (visRoads.length) {
    const avD = visRoads.filter((rd) => rd.kind === "avenue").slice(0, 28).map((rd) => pathFrom(simplifyLine(rd.points, eps), false)).join("");
    const stD = visRoads.filter((rd) => rd.kind === "street").slice(0, 48).map((rd) => pathFrom(simplifyLine(rd.points, eps), false)).join("");
    const cnD = visRoads.filter((rd) => rd.kind === "canal").slice(0, 16).map((rd) => pathFrom(simplifyLine(rd.points, eps), false)).join("");
    const rlD = visRoads.filter((rd) => rd.kind === "rail" || rd.kind === "tram").slice(0, 20).map((rd) => pathFrom(simplifyLine(rd.points, eps), false)).join("");
    const wlD = visRoads.filter((rd) => rd.kind === "wall").slice(0, 16).map((rd) => pathFrom(simplifyLine(rd.points, eps), false)).join("");
    const otD = visRoads
      .filter((rd) => !["avenue", "street", "canal", "rail", "tram", "wall", "lane"].includes(rd.kind))
      .slice(0, 40)
      .map((rd) => pathFrom(simplifyLine(rd.points, eps * 1.2), false))
      .join("");
    if (cnD) inland += `<path d="${cnD}" fill="none" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(1.8)}" opacity=".75"/>`;
    if (avD) {
      defs += `<path id="ad" d="${avD}"/>`;
      inland +=
        `<use href="#ad" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.9)}" opacity=".6"/>` +
        `<use href="#ad" fill="none" stroke="${esc(c.paper || "#f7e9c4")}" stroke-width="${sw(0.95)}" opacity=".92"/>`;
    }
    if (stD) inland += `<path d="${stD}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.7)}" opacity=".38"/>`;
    if (rlD) inland += `<path d="${rlD}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.95)}" stroke-dasharray="${sw(2.4)} ${sw(2.0)}" opacity=".62"/>`;
    if (wlD) inland += `<path d="${wlD}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.5)}" stroke-dasharray="${sw(1.4)} ${sw(2.2)}" opacity=".78"/>`;
    if (otD) inland += `<path d="${otD}" fill="none" stroke="${esc(c.trim || "#5e3814")}" stroke-width="${sw(0.85)}" stroke-dasharray="${sw(3.5)} ${sw(2.2)}" opacity=".46"/>`;
  }

  // Smooth curved rivers with subtle paper halo (defined once & reused via <use>)
  const rivers = (land.rivers || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 64);
  if (rivers.length) {
    let rd = rivers.map((p) => (survey ? pathFrom(simplifyLine(p, eps * 1.1), false) : smoothPath(simplifyLine(p, eps * 1.3), false))).join("");
    if (rd.length > 2200) rd = rivers.map((p) => pathFrom(simplifyLine(p, eps * 1.8), false)).join("");
    defs += `<path id="rd" d="${rd}"/>`;
    inland +=
      `<use href="#rd" fill="none" stroke="${esc(c.paper || "#f7e9c4")}" stroke-width="${sw(2.1)}" stroke-linecap="round" opacity=".48"/>` +
      `<use href="#rd" fill="none" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(1.2)}" stroke-linecap="round" opacity=".82"/>`;
  }

  // Smooth organic lakes with shoreline highlight (defined once & reused via <use>)
  const lakes = (land.lakes || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 36);
  if (lakes.length) {
    const ld = lakes.map((p) => pathFrom(simplifyPoly(p, eps * 1.2), true)).join("");
    defs += `<path id="ld" d="${ld}"/>`;
    inland +=
      `<use href="#ld" fill="${esc(oc0)}" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(0.85)}"/>` +
      `<use href="#ld" fill="none" stroke="${esc(c.shore || "#fff6da")}" stroke-width="${sw(2.2)}" opacity=".34"/>`;
  }

  // Soft rolling hills (miniature curved domes batched into 1 path!)
  const hills = (land.hills || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 32);
  if (hills.length && !survey) {
    const hStep = Math.max(18, vw * 0.048);
    const hW = Math.max(7, vw * 0.017);
    const hH = hW * 0.52;
    let hillD = "";
    let hCnt = 0;
    for (const hline of hills) {
      if (hCnt >= 36) break;
      const pts = simplifyLine(hline, eps * 1.5);
      for (let i = 1; i < pts.length && hCnt < 36; i++) {
        const a = pts[i - 1], b = pts[i];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const n = Math.max(1, Math.floor(len / hStep));
        for (let k = 0; k < n && hCnt < 36; k++) {
          const t = (k + 0.5) / n;
          const hx = a[0] + (b[0] - a[0]) * t;
          const hy = a[1] + (b[1] - a[1]) * t;
          if (hx < bx0 || hx > bx1 || hy < by0 || hy > by1) continue;
          hillD += `M${r(hx - hW)},${r(hy)}Q${r(hx)},${r(hy - hH * 2)} ${r(hx + hW)},${r(hy)}`;
          hCnt++;
        }
      }
    }
    if (hillD) {
      inland += `<path d="${hillD}" fill="${esc(c.shadow || "#a9815d")}" fill-opacity=".24" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.6)}" stroke-opacity=".46" stroke-linecap="round"/>`;
    }
  }

  // Stylized two-tone shaded copperplate mountain peak chains (compact open-base silhouette + east shade!)
  const ridges = (land.ridges || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 64);
  if (ridges.length) {
    if (survey) {
      const md = ridges.map((p) => pathFrom(simplifyLine(p, eps * 1.3), false)).join("");
      inland += `<path d="${md}" fill="none" stroke="${esc(c.shadow || "#a9815d")}" stroke-width="${sw(3.2)}" stroke-linecap="round" opacity=".32"/>`;
    } else {
      const pStep = Math.max(15, vw * 0.036);
      const baseW = Math.max(7, vw * 0.018);
      const baseH = baseW * 1.18;
      const peaks = [];
      for (const ridge of ridges) {
        if (peaks.length >= 60) break;
        const pts = simplifyLine(ridge, eps * 1.3);
        for (let i = 1; i < pts.length && peaks.length < 60; i++) {
          const a = pts[i - 1], b = pts[i];
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const n = Math.max(1, Math.round(len / pStep));
          for (let k = 0; k < n && peaks.length < 60; k++) {
            const t = (k + 0.35 + rand() * 0.3) / n;
            const px = a[0] + (b[0] - a[0]) * t + (rand() - 0.5) * baseW * 0.45;
            const py = a[1] + (b[1] - a[1]) * t + (rand() - 0.5) * baseW * 0.35;
            if (px < bx0 || px > bx1 || py < by0 || py > by1) continue;
            const sc = 0.78 + rand() * 0.48;
            peaks.push([px, py, baseW * sc, baseH * sc]);
          }
        }
      }
      peaks.sort((a, b) => a[1] - b[1]);
      let mLit = "", mShade = "";
      for (const [px, py, pw, ph] of peaks) {
        const xL = r(px - pw), xR = r(px + pw), xC = r(px);
        const yB = r(py + ph * 0.12), yT = r(py - ph);
        // Open bottom edge fills triangle while stroking ONLY the two angled mountain slopes!
        mLit += `M${xL},${yB}L${xC},${yT}L${xR},${yB}`;
        mShade += `M${xC},${yT}L${xR},${yB}L${r(px + pw * 0.06)},${yB}Z`;
      }
      if (mLit) {
        inland +=
          `<path d="${mLit}" fill="${esc(c.peak || "#f6e7be")}" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.65)}" stroke-linecap="round" stroke-linejoin="round"/>` +
          `<path d="${mShade}" fill="${esc(c.shadow || "#a9815d")}" opacity=".76"/>`;
      }
    }
  }

  // Boundaries
  const bounds = (world.geography?.boundaries || []).filter((p) => ptsInBox(p, bx0, by0, bx1, by1)).slice(0, 24);
  if (bounds.length) {
    const bnd = bounds.map((p) => pathFrom(simplifyLine(p, eps * 1.3), false)).join("");
    inland += `<path d="${bnd}" fill="none" stroke="${esc(c.boundary || "#653d54")}" stroke-width="${sw(1.0)}" stroke-dasharray="${sw(3.5)} ${sw(2.2)}" opacity=".52"/>`;
  }

  if (inland) {
    body += hasCoast && coastPath ? `<g clip-path="url(#cl)">${inland}</g>` : inland;
  }
  if (coastPath) {
    body += `<use href="#c" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.25)}" stroke-linejoin="round" opacity=".88"/>`;
  }

  // Sea lanes (outside land clip)
  const seaLanes = (land.roads || [])
    .filter((rd) => rd.kind === "sealane" && ptsInBox(rd.points, bx0, by0, bx1, by1))
    .slice(0, 24);
  if (seaLanes.length) {
    const sld = seaLanes.map((rd) => smoothPath(simplifyLine(rd.points, eps * 1.3), false)).join("");
    body += `<path d="${sld}" fill="none" stroke="${esc(c.water || "#224a59")}" stroke-width="${sw(0.8)}" stroke-dasharray="${sw(2.5)} ${sw(3)}" opacity=".44"/>`;
  }

  // Keep the illustration’s outlines, including narrow streets and ribbons.
  const scene = world.geography;
  if (scene?.structures?.length || scene?.lines?.length) {
    const palette = elevation.landPalette(c);
    const visible = s => (s.minZoom ?? 1) <= 1.35 && ptsInBox(s.points, bx0, by0, bx1, by1);
    // A town can contain a thousand shapes in just a few colours and
    // pen widths. Share styles without combining overlapping filled paths.
    const paints = new Map();
    const paintClass = (color, width, fill, fillOp) => {
      const rule = `stroke:${esc(color)};stroke-width:${width}` + (fill ? `;fill:${esc(fill)}` : "") + (fillOp ? `;fill-opacity:${fillOp}` : "");
      if (!paints.has(rule)) paints.set(rule, "p" + paints.size);
      return paints.get(rule);
    };
    for (const s of scene.structures || []) {
      if (!visible(s)) continue;
      const style = elevation.structureStyle(palette, s.kind, s.tint);
      const d = pathFrom(s.points, true);
      // Light and shadow lie over what they fall on. Solid, they would hide it.
      const sheer = s.kind === "glow" || s.kind === "shade" ? style.fillOp : 0;
      body += `<path d="${d}" class="${paintClass(style.stroke, style.width, style.fill, sheer)}"/>`;
    }
    // Many adjacent pen strokes share the same ink and width.
    let last, paths = "", lines = "";
    for (const l of scene.lines || []) {
      if (!visible(l)) continue;
      const d = pathFrom(l.points, false);
      const color = l.kind === "canal" ? palette.water : palette.pen;
      const dash = l.kind === "guide" || l.kind === "cable" ? ' stroke-dasharray="4 3"' : "";
      const paint = `class="${paintClass(color, l.weight ?? 1.2)}"${dash}`;
      if (last && last !== paint) {
        lines += `<path d="${paths}" ${last}/>`;
        paths = "";
      }
      paths += d;
      last = paint;
    }
    if (paths) lines += `<path d="${paths}" ${last}/>`;
    if (lines) body += `<g fill="none">${lines}</g>`;
    if (paints.size) defs += `<style>${[...paints].map(([rule, id]) => `.${id}{${rule}}`).join("")}</style>`;
  }

  // Warm parchment vignette polish
  body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="url(#vig)"/>`;

  // Two-tier settlements (ringed major capitals + crisp minor pins)
  const allTowns = Object.values(world.places?.settlements || {}).filter(
    (s) => s[6] !== "illustrated" && (s[5] ?? 1) <= 1.5 && s[0] >= vx && s[0] <= vx + vw && s[1] >= vy && s[1] <= vy + vh,
  );
  const majorTowns = allTowns.filter((s) => s[4] === 1).slice(0, 18);
  const minorTowns = (majorTowns.length ? allTowns.filter((s) => s[4] !== 1) : allTowns).slice(0, 14);
  if (minorTowns.length) {
    body += `<g fill="${esc(c.pen || "#312212")}" stroke="${esc(c.paper || "#f7e9c4")}" stroke-width="${sw(0.75)}">${minorTowns
      .map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(1.45)}"/>`)
      .join("")}</g>`;
  }
  if (majorTowns.length) {
    body += `<g fill="${esc(c.paper || "#f7e9c4")}" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.0)}">${majorTowns
      .map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(2.55)}"/>`)
      .join("")}</g><g fill="${esc(c.trim || "#5e3814")}">${majorTowns
      .map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(1.15)}"/>`)
      .join("")}</g>`;
  }

  // Optional panel dividers
  const panels = world.geography?.panels;
  if (panels) {
    let pd = "";
    for (const px of panels.x || []) if (px > vx && px < vx + vw) pd += `M${r(px)},${r(vy)}V${r(vy + vh)}`;
    for (const py of panels.y || []) if (py > vy && py < vy + vh) pd += `M${r(vx)},${r(py)}H${r(vx + vw)}`;
    if (pd) {
      body += `<path d="${pd}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(1.3)}" opacity=".6"/>`;
    }
  }

  return compactLand((defs ? `<defs>${defs}</defs>` : "") + body);
}

// ─────────────── Model Deduplication & Compact Search v2 ───────────────
function pickMostCommon(items) {
  const counts = new Map();
  let bestObj = null,
    bestJson = null,
    bestCount = 0;
  for (const obj of items) {
    if (!obj) continue;
    const key = JSON.stringify(obj);
    const next = (counts.get(key) || 0) + 1;
    counts.set(key, next);
    if (next > bestCount) {
      bestCount = next;
      bestObj = obj;
      bestJson = key;
    }
  }
  return { obj: bestObj, json: bestJson };
}

// Pin citations to the same content in offline and site builds, independent of
// raster tier, local paths or Git availability in a source archive.
function readerCitations(data, comparisons) {
  const hash = createHash("sha256");
  for (const { relief, ...sheet } of data.worlds) hash.update(JSON.stringify(sheet));
  hash.update(JSON.stringify(comparisons));
  if (data.offered) hash.update(JSON.stringify(data.offered));
  if (data.tours) hash.update(JSON.stringify(deriveTours(data.worlds)));
  if (data.taxonomy) hash.update(JSON.stringify(deriveTaxonomy(data.worlds)));
  const urls = new Set();
  for (const w of data.worlds) {
    for (const src of w.geography.sources || []) urls.add(src);
    for (const b of w.books) for (const src of b.sources) urls.add(src);
  }
  const citations = Object.fromEntries(Object.entries(data.citations || {}).filter(([url]) => urls.has(url)));
  hash.update(JSON.stringify(citations));
  const revision = hash.digest("hex").slice(0, 40);
  return { revision, publicLinks: data.reviewed === true, ...(data.citations ? { citations } : {}) };
}

function deduplicateModel(data, comparisons) {
  const styles = {};
  const defLayout = pickMostCommon(data.worlds.map((w) => w.layout));
  const defJourneys = pickMostCommon(data.worlds.map((w) => w.journeys));

  const worlds = data.worlds.map((w) => {
    const chart = w.geography?.chart || "land";
    const styleKey = styleKeyOf(w.geography);
    if (!styles[styleKey]) styles[styleKey] = w.styles;
    const { styles: _s, layout: wLayout, journeys: wJourneys, ...rest } = w;
    if (styleKey !== chart) rest._styleKey = styleKey;
    rest.preview = previewBox(w);
    if (wLayout && JSON.stringify(wLayout) !== defLayout.json) rest.layout = wLayout;
    if (wJourneys && JSON.stringify(wJourneys) !== defJourneys.json) rest.journeys = wJourneys;
    return rest;
  });

  return {
    title: data.title,
    subtitle: data.subtitle,
    sizes: data.sizes,
    styles,
    ...(defLayout.obj ? { layout: defLayout.obj } : {}),
    ...(defJourneys.obj ? { journeys: defJourneys.obj } : {}),
    ...(data.aliases && Object.keys(data.aliases).length ? { aliases: data.aliases } : {}),
    ...readerCitations(data, comparisons),
    ...companions(data),
    ...(data.offered ? { library: data.offered.entries.map((entry) => withPlates(entry, data.offered,
      ({ type, bytes }) => "data:" + type + ";base64," + bytes.toString("base64"))) } : {}),
    shared: { grain: data.shared.grain },
    worlds,
  };
}

// A run of consecutive table references is common in a tour. In v5,
// numeric lists can use space-separated base-36 IDs with an optional
// ":additional" count. Keep mixed lists literal, including digit-only names.
function searchRun(refs) {
  if (refs.length < 2 || !refs.every(Number.isInteger)) return null;
  const words = [];
  for (let i = 0; i < refs.length; i++) {
    const start = refs[i];
    while (refs[i + 1] === refs[i] + 1) i++;
    const extra = refs[i] - start;
    words.push(start.toString(36) + (extra ? ":" + extra.toString(36) : ""));
  }
  return words.join(" ");
}

// Compact v5 search index: string table, entity rows, grouped visits and optional person aliases.
// p: [worldIdx, nodeNameIdx, ...otherNameIndices]
// entityRows: [worldIdx, label or consecutive labels (list or {ids}), typeCode, bookIdx?]
// A label or stop is a table index, or a literal string when it occurs once.
//   typeCode: 0=Map, 1=Collection, 2=Region, 3=Book (bookTitle=label),
//             4=Traveler (routeName=label), 5=Group (routeName=label), 7=Landmark, 8=Detail,
//             9=Figure, 10=Event, 11=Diagram Stop
// groupedVisits: one stop list or encoded run per route, including empty routes.
// c: [atlas id, title, index into d (domains), question]. No witnesses in the search payload.
function buildCompactSearch(worlds, comparisons, tours) {
  const entries = [];
  const map = new Map();
  const intern = (s) => {
    let rec = map.get(s);
    if (rec === undefined) {
      rec = { s, count: 0, order: entries.length };
      map.set(s, rec);
      entries.push(rec);
    }
    rec.count++;
    return rec.order;
  };
  const rawR = [];
  const rawG = [];
  const people = [];
  const aliasesByRoute = [];
  for (let wi = 0; wi < worlds.length; wi++) {
    const item = worlds[wi];
    rawR.push([wi, intern(item.name), 0]);
    if (item.title !== item.name) rawR.push([wi, intern(item.title), 1]);
    for (const area of Object.keys(item.places.regions)) rawR.push([wi, intern(area), 2]);
    const visited = new Set();
    for (const b of item.books) {
      const bIdx = intern(b.title);
      rawR.push([wi, bIdx, 3]);
      for (const route of b.routes) {
        const rIdx = intern(route.name);
        rawR.push([wi, rIdx, route.members ? 5 : 4, bIdx]);
        if (route.aliases?.length) aliasesByRoute.push([wi, bIdx, rIdx, ...route.aliases.map(intern)]);
        const uniqueStops = [...new Set(route.stops)];
        rawG.push(uniqueStops.map(intern));
        for (const stop of uniqueStops) visited.add(stop);
      }
    }
    const itemChart = item.geography?.chart || "land";
    const settleType =
      itemChart === "genealogy" ? 9 : itemChart === "timeline" ? 10 : itemChart === "diagram" ? 11 : 7;
    const tlEvents = itemChart === "timeline" ? (item.geography.events || []) : null;
    const keepTimeline = tlEvents ? new Set(tlEvents.filter(e => (e.lod ?? 0) < 2).map(e => e.label || e.name)) : null;
    const skipDeepTimeline = tlEvents ? new Set(tlEvents.filter(e => (e.lod ?? 0) >= 2).map(e => e.label || e.name)) : null;
    for (const name of Object.keys(item.places.settlements)) {
      if (skipDeepTimeline && skipDeepTimeline.has(name) && !keepTimeline.has(name) && !visited.has(name)) continue;
      if (settleType >= 9 || !visited.has(name)) rawR.push([wi, intern(name), settleType]);
    }
    for (const node of item.geography.nodes || []) {
      const aliases = otherNames(node);
      if (aliases.length) people.push([wi, intern(node.name), ...aliases.map(intern)]);
    }
    for (const name of Object.keys(item.places.details || {})) {
      if (!visited.has(name) && !Object.hasOwn(item.places.settlements, name)) {
        rawR.push([wi, intern(name), 8]);
      }
    }
  }
  // A one-use name costs more in the table than in its row. Keep book
  // and alias references numeric, since other rows look them up by ID.
  const referenced = new Set();
  for (const [, , , book] of rawR) if (book !== undefined) referenced.add(book);
  for (const [, ...names] of [...people, ...aliasesByRoute]) {
    for (const name of names) referenced.add(name);
  }
  const remap = entries.map(e => e.s);
  // Allocate adjacent IDs in first-visit order. Entity order still
  // determines ranking and does not depend on the string table.
  const order = new Set(rawG.flat());
  for (const [, label] of rawR) order.add(label);
  for (const name of referenced) order.add(name);
  const t = [];
  for (const id of order) {
    const entry = entries[id];
    if (entry.count === 1 && !referenced.has(entry.order)) continue;
    remap[entry.order] = t.length;
    t.push(entry.s);
  }
  // Keep the ranking tie-break (encounter order) while sharing the sheet,
  // kind and book across consecutive labels. A route already carries every
  // reference its stops need, so the stop lists need no repeated header.
  const r = [];
  for (const [wi, label, type, book] of rawR) {
    const last = r.at(-1);
    const owner = book === undefined ? undefined : remap[book];
    if (last && last[0] === wi && last[2] === type && last[3] === owner) {
      if (!Array.isArray(last[1])) last[1] = [last[1]];
      last[1].push(remap[label]);
    } else {
      const row = [wi, remap[label], type];
      if (owner !== undefined) row.push(owner);
      r.push(row);
    }
  }
  for (const row of r) {
    // A single string here is a literal label, so tag encoded groups.
    if (!Array.isArray(row[1])) continue;
    const ids = searchRun(row[1]);
    if (ids && ids.length + 10 < JSON.stringify(row[1]).length) row[1] = { ids };
  }
  const g = rawG.map(stops => {
    const refs = stops.map(i => remap[i]);
    return searchRun(refs) ?? refs;
  });
  const p = people.map(([wi, ...idx]) => [wi, ...idx.map((i) => remap[i])]);
  const a = aliasesByRoute.map(([wi, ...idx]) => [wi, ...idx.map((i) => remap[i])]);
  const index = { v: 5, t, r, g, ...(p.length ? { p } : {}), ...(a.length ? { a } : {}) };
  if (comparisons?.atlases.length) {
    index.d = comparisons.domains;
    index.c = comparisons.atlases.map(({ id, title, domain, question }) =>
      [id, title, index.d.indexOf(domain), question]);
  }
  if (tours) index.tours = tours.map(({ id, title, theme }) => [id, title, theme]);
  return index;
}

// Serialized into sw.js. The registration scope distinguishes installations on
// the same origin, even when the two sites have byte-identical files.
function offlineWorker(assets, shell, revision) {
  const scope = self.registration.scope;
  const prefix = "mythograph:" + encodeURIComponent(scope) + ":";
  const name = prefix + revision;
  const library = (files) => Object.keys(files).filter((file) => !file.startsWith("relief-hd/"));
  const urlOf = (file) => new URL(file, scope).href;
  const fileOf = (url) => {
    if (!url.startsWith(scope)) return null;
    const file = url.slice(scope.length).split(/[?#]/)[0] || "index.html";
    return Object.hasOwn(assets, file) ? file : null;
  };
  const download = (file) => fetch(urlOf(file), { integrity: assets[file], cache: "no-store" });

  async function migrate(cache) {
    const required = new Set(shell);
    const copies = new Map();
    const previousKeys = [];
    for (const key of await caches.keys()) {
      if (!key.startsWith(prefix) || key === name) continue;
      previousKeys.push(key);
      const old = await caches.open(key);
      const metadata = await old.match(urlOf(".offline-assets"));
      if (!metadata) continue;
      const previous = await metadata.json();
      const saved = new Set((await old.keys()).map((request) => request.url));
      if (library(previous).every((file) => saved.has(urlOf(file)))) {
        for (const file of library(assets)) required.add(file);
      }
      for (const file of Object.keys(assets)) {
        if (!saved.has(urlOf(file))) continue;
        required.add(file);
        if (assets[file] === previous[file]) copies.set(file, old);
      }
    }
    for (const request of await cache.keys()) required.delete(fileOf(request.url));
    await fill(cache, [...required], copies);
    return previousKeys;
  }

  // A failed download or cache write must leave the active generation usable.
  // A successful update waits until older tabs close or a reader asks for it.
  async function install() {
    const cache = await caches.open(name);
    try {
      await migrate(cache);
      await cache.put(urlOf(".offline-assets"), new Response(JSON.stringify(assets)));
    } catch (error) {
      await caches.delete(name);
      throw error;
    }
  }

  self.addEventListener("install", (event) => event.waitUntil(install()));
  self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
      // Carry over saves made while this worker was waiting. Keep the
      // previous caches if any of these late additions cannot be migrated.
      const old = await migrate(await caches.open(name)).catch(() => []);
      for (const key of old) await caches.delete(key);
      await self.clients.claim();
    })());
  });

  self.addEventListener("fetch", (event) => {
    const file = fileOf(event.request.url);
    // Let sibling sites and nested installations handle their own requests.
    if (event.request.method !== "GET" || !file) return;
    event.respondWith((async () => {
      const url = urlOf(file);
      const cache = await caches.open(name).catch(() => null);
      const hit = await cache?.match(url).catch(() => null);
      if (hit) return hit;
      // A digest from this edition rejects bytes from the next one. Let the
      // page look for that edition before it blames the connection.
      const response = await download(file).catch(async (error) => {
        (await self.clients.get(event.clientId))?.postMessage({ type: "ASSET_UNAVAILABLE", file });
        throw error;
      });
      if (cache && response.ok) await cache.put(url, response.clone()).catch(() => {});
      return response;
    })());
  });

  // Recheck cache membership on every retry. A previously saved file may
  // have been evicted. Only missing files should cost another download.
  async function fill(cache, files, copies, report) {
    let cursor = 0;
    let error;
    async function run() {
      while (!error && cursor < files.length) {
        const file = files[cursor++];
        try {
          if (!Object.hasOwn(assets, file)) throw new Error("Unknown offline asset");
          const url = urlOf(file);
          if (!(await cache.match(url))) {
            const response = (await copies?.get(file)?.match(url)) || (await download(file));
            if (!response.ok) throw new Error("HTTP " + response.status);
            await cache.put(url, response);
          }
          report?.(file, true);
        } catch (cause) {
          if (report) report(file, false);
          else error = cause;
        }
      }
    }
    await Promise.all(Array.from({ length: 4 }, run));
    if (error) throw error;
  }

  // The installing worker may already have inventoried our cache. Ask it
  // to reconcile late saves using its own digests before promising offline
  // access. Never substitute a stale payload in the replacement cache.
  function mirrorSave(worker) {
    return new Promise((resolve) => {
      const { port1, port2 } = new MessageChannel();
      function finish(ok) {
        clearTimeout(timer);
        port1.close();
        resolve(ok);
      }
      const timer = setTimeout(() => finish(false), 30000);
      port1.onmessage = event => finish(event.data === true);
      try {
        worker.postMessage({ type: "MIRROR_SAVES" }, [port2]);
      } catch {
        finish(false);
      }
    });
  }

  self.addEventListener("message", (event) => {
    const msg = event.data;
    if (msg?.type === "MIRROR_SAVES" && event.ports[0]) {
      event.waitUntil(caches.open(name).then(migrate).then(
        () => event.ports[0].postMessage(true),
        () => event.ports[0].postMessage(false),
      ));
      return;
    }
    // Every tab moves together. At startup a page asks only if it is alone.
    if (msg?.type === "ACTIVATE") {
      event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((tabs) =>
        msg.alone && tabs.filter((tab) => tab.url.startsWith(scope)).length > 1 ? null : self.skipWaiting()));
      return;
    }
    if (!["CACHE_URLS", "CACHE_ALL", "CACHE_WORLD"].includes(msg?.type)) return;
    const urls = msg.type === "CACHE_ALL" && !msg.urls ? library(assets) : msg.urls;
    if (!Array.isArray(urls)) return;
    const files = [...new Set(urls.map((url) => {
      try {
        return fileOf(new URL(url, scope).href) || url;
      } catch {
        return url;
      }
    }))];
    const missing = [];
    let done = 0;
    const reply = (type, extra = {}) => {
      const target = event.ports[0] || event.source;
      target?.postMessage({
        type, requestId: msg.requestId, scope: msg.type, worldId: msg.worldId,
        done, cached: done, failed: missing.length, total: files.length, ...extra,
      });
    };
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(name);
        // A saved sheet must also boot after a partial eviction. Include
        // missing prerequisites, without counting an intact shell as new
        // successes when every sheet asset fails.
        if (msg.type === "CACHE_WORLD" && msg.worldId) {
          const present = new Set((await cache.keys()).map(request => request.url));
          for (const file of shell) {
            if (!present.has(urlOf(file)) && !files.includes(file)) files.push(file);
          }
        }
        await fill(cache, files, null, (file, saved) => {
          if (saved) done++;
          else missing.push(file);
          if (!event.ports[0]) reply("CACHE_PROGRESS");
        });
      } catch {
        missing.push(...files);
      }
      const successor = self.registration.installing || self.registration.waiting;
      if (done && !missing.length && successor && (msg.worldId || msg.type === "CACHE_ALL")) {
        if (!await mirrorSave(successor)) {
          reply("CACHE_PARTIAL", {
            missing, updatePending: true,
            message: "Saved for this edition only. Retry to include the pending update.",
          });
          return;
        }
      }
      const subject = msg.type === "CACHE_WORLD" ? "Sheet" : msg.type === "CACHE_ALL" ? "Atlas" : "Selection";
      if (!done) {
        reply("CACHE_ERROR", { missing, message: subject + " save failed. Check your connection and storage." });
      } else if (missing.length) {
        reply("CACHE_PARTIAL", { missing, message: subject + " partially saved (" + done + "/" + files.length + "). Retry to save missing files." });
      } else {
        reply("CACHE_DONE", { missing, message: subject + " saved offline." });
      }
    })());
  });
}

function decodeReliefDataUri(uri) {
  if (!uri || typeof uri !== "string") return null;
  const idx = uri.indexOf(";base64,");
  if (idx < 0) return null;
  const mime = uri.slice(5, idx);
  const ext = mime === "image/webp" ? "webp" : "jpg";
  return { mime, ext, bytes: Buffer.from(uri.slice(idx + 8), "base64") };
}

function readerCSS() {
  return ["reader/tokens.css", "header.css", "reader/chrome.css", "reader/drawer.css", "reader/dock.css",
    "reader/split.css", "reader/dialogs.css", "reader/print.css", "library.css", "works.css", "tours.css", "taxonomy.css"].map(read).join("\n");
}

function renderHTML(data, options = {}) {
  const shouldMinify = options.minify !== false;

  const compact = deduplicateModel(data, null);
  const embed = (id, html) =>
    '<script type="application/json" id="' + id + '-data">' +
    JSON.stringify(html).replaceAll("<", "\\u003c") + "</script>";
  const embedded =
    (data.offered ? embed("works", { links: data.offered.links }) : "") +
    (data.bible ? embed("bible", renderBible(undefined, data.shared.font)) : "") +
    (data.taxonomy ? embed("taxonomy", deriveTaxonomy(data.worlds)) : "") +
    (data.tours ? embed("tours", deriveTours(data.worlds)) : "");
  const json = JSON.stringify(compact).replaceAll("<", "\\u003c");
  const parts = {
    SYMBOLS: read("symbols.svg").trimEnd(),
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(read("icon.svg").trim()),
    FONTS: data.shared.font,
    STYLES: options.assets?.css ?? (shouldMinify ? minifyCSS(readerCSS()) : readerCSS()),
    DATA_TAG: `<script type="application/json" id="atlas-data">${json}</script>${embedded}`,
    LOGIC: options.assets?.js ?? (shouldMinify ? minifyJS(loadScripts()) : loadScripts()),
  };
  // One pass prevents template-like text inside a map from being interpreted.
  return read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC|SYMBOLS) \*\//g,
    (_, k) => parts[k],
  );
}

// Pages has a fixed size allowance and no per-file Content-Encoding
// configuration. Keep addressing metadata readable and losslessly pack
// the bulky fields. Ordinary CLI builds retain their plain JSON format.
function siteJSON(record, options, fields) {
  if (!options.pack) return JSON.stringify(record);
  const publicFields = { ...record }, packed = {};
  for (const key of fields) {
    packed[key] = publicFields[key];
    delete publicFields[key];
  }
  publicFields._gzip = gzipSync(JSON.stringify(packed)).toString("base64");
  return JSON.stringify(publicFields);
}

// Pages serves static files without per-resource encoding headers. Use the
// same lossless envelope as the sheet data, independently for each preview.
const thumbUrl = (id, options) => `thumbs/${id}.svg${options.pack ? ".json" : ""}`;
function siteThumb(world, options) {
  const svg = renderThumbSVG(world);
  return options.pack ? siteJSON({ svg }, options, ["svg"]) : svg;
}

function writeCacheFile(file, bytes) {
  // Parallel sheet jobs can share a master. Publish only complete files.
  const tmp = file + "." + randomUUID() + ".tmp";
  try {
    fs.writeFileSync(tmp, bytes);
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

let encoderBytes;
function packedRelief(source, options) {
  const script = path.join(__dirname, "site-relief.py");
  encoderBytes ??= fs.readFileSync(script);
  const key = createHash("sha256").update(source).update(encoderBytes).digest("hex");
  const cache = options.siteReliefCacheDir ?? path.join(__dirname, "../.scratch/site-relief-cache");
  const file = path.join(cache, key + ".webp");
  const digest = bytes => createHash("sha256").update(bytes).digest("hex");
  try {
    const bytes = fs.readFileSync(file);
    if (digest(bytes) === fs.readFileSync(file + ".sha256", "utf8").trim()) return bytes;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  // Always encode from the verified print master. The encoder returns the
  // original bytes when re-encoding would save no space.
  const packed = execFileSync(options.python || process.env.PYTHON || "python3", [script],
    { input: source, maxBuffer: 32 * 1024 * 1024 });
  fs.mkdirSync(cache, { recursive: true });
  writeCacheFile(file, packed);
  writeCacheFile(file + ".sha256", digest(packed) + "\n");
  return packed;
}

function writeSheet(w, dir, defaults, options = {}) {
  const vectorOnly = Boolean(options.vectorOnly || options.reliefTier === "none");
  const customLayout = w.layout && JSON.stringify(w.layout) !== defaults.layout;
  const customJourneys = w.journeys && JSON.stringify(w.journeys) !== defaults.journeys;

  // Draw the library plate for each sheet.
  if (!options.skipThumb) fs.writeFileSync(path.join(dir, thumbUrl(w.id, options)), siteThumb(w, options));

  // Dual-tier WebP relief emission via strict content-addressed engine/relief.js.
  let reliefUrl = null;
  let reliefHdUrl = null;
  if (!vectorOnly) {
    let webAsset = getReliefAsset(w, { ...options, tier: "web" });
    if (!webAsset && w.relief) webAsset = decodeReliefDataUri(w.relief);
    if (webAsset) {
      const relFile = `relief/${w.id}.${webAsset.ext}`;
      fs.mkdirSync(path.join(dir, "relief"), { recursive: true });
      fs.writeFileSync(path.join(dir, relFile), webAsset.bytes);
      reliefUrl = relFile;
      if (options.reliefFormat !== "jpg") {
        let hdAsset = null;
        try {
          hdAsset = getReliefAsset(w, { ...options, tier: "print", reliefFormat: "webp" });
        } catch (error) {
          if (options.requireHD) throw error;
          hdAsset = null;
        }
        if (hdAsset && hdAsset.ext === "webp") {
          const hdFile = `relief-hd/${w.id}.webp`;
          fs.mkdirSync(path.join(dir, "relief-hd"), { recursive: true });
          const hdBytes = options.pack ? packedRelief(hdAsset.bytes, options) : hdAsset.bytes;
          fs.writeFileSync(path.join(dir, hdFile), hdBytes);
          reliefHdUrl = hdFile;
        }
      }
    }
  }

  // Per-world lazy payload holds geometry, places, passages, and books.
  const worldPayload = {
    id: w.id,
    ...(w.companion ? { companion: w.companion } : {}),
    ...(w.tier ? { tier: w.tier } : {}),
    ...(w.former ? { former: w.former } : {}),
    geography: w.geography,
    land: w.land,
    places: w.places,
    passages: w.passages,
    books: w.books,
    ...(customLayout ? { layout: w.layout } : {}),
    ...(customJourneys ? { journeys: w.journeys } : {}),
    ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
    ...(reliefHdUrl ? { _reliefHdUrl: reliefHdUrl } : {}),
  };
  fs.writeFileSync(path.join(dir, "data", w.id + ".json"), siteJSON(worldPayload, options,
    ["geography", "land", "places", "passages", "books"]));

  return { _reliefUrl: reliefUrl, _reliefHdUrl: reliefHdUrl };
}

function buildSite(data, dir, options = {}) {
  const state = writeIndexes(data, dir, options);
  writeFonts(dir);
  writeShell(dir, state, options);
}

function writeIndexes(data, dir, options = {}) {
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  fs.mkdirSync(path.join(dir, "thumbs"), { recursive: true });
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });

  const styles = {};
  const defLayout = pickMostCommon(data.worlds.map((w) => w.layout));
  const defJourneys = pickMostCommon(data.worlds.map((w) => w.journeys));
  const manifestWorlds = [];

  for (const w of data.worlds) {
    const chart = w.geography?.chart || "land";
    const styleKey = styleKeyOf(w.geography);
    if (!styles[styleKey]) styles[styleKey] = w.styles;
    const { _reliefUrl: reliefUrl, _reliefHdUrl: reliefHdUrl } = options.prepared
      ? JSON.parse(fs.readFileSync(path.join(dir, "data", w.id + ".json"), "utf8"))
      : writeSheet(w, dir, { layout: defLayout.json, journeys: defJourneys.json }, options);

    // The library needs only what it shows and filters by. The rest of a
    // sheet arrives when it is opened.
    manifestWorlds.push({
      id: w.id,
      name: w.name,
      title: w.title,
      author: w.author,
      category: w.category,
      ...(w.kind ? { kind: w.kind } : {}),
      ...(w.tier ? { tier: w.tier } : {}),
      chart,
      ...(w.geography?.archetype ? { archetype: w.geography.archetype } : {}),
      ...(styleKey !== chart ? { _styleKey: styleKey } : {}),
      ...(w.geography?.preferDark ? { preferDark: true } : {}),
      survey: Boolean(w.geography?.survey),
      ...(w.geography?.orbits?.length ? { orbital: true } : {}),
      regions: Object.keys(w.places.regions),
      _bookCount: w.books.length,
      _series: [...new Set(w.books.map((b) => b.series))],
      _titles: w.books.map((b) => b.title),
      _thumbUrl: thumbUrl(w.id, options),
      _url: `data/${w.id}.json`,
      ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
      ...(reliefHdUrl ? { _reliefHdUrl: reliefHdUrl } : {}),
    });
  }

  // Remove retired pages/assets and any sheets no longer in this build stage.
  for (const stale of ["bible.html", "studies.html", "data/taxonomy.json", "data/tours.json", "data/comparisons.json", "data/figures", "data/studies"]) {
    fs.rmSync(path.join(dir, stale), { recursive: true, force: true });
  }
  const keepData = new Set([
    "manifest.json", "search.json", "links.json",
    ...manifestWorlds.map((w) => w.id + ".json"),
  ]);
  for (const file of fs.readdirSync(path.join(dir, "data"))) {
    if (file.endsWith(".json") && !keepData.has(file)) fs.rmSync(path.join(dir, "data", file), { force: true });
  }
  const keepThumbs = new Set(manifestWorlds.map((w) => path.basename(w._thumbUrl)));
  for (const file of fs.readdirSync(path.join(dir, "thumbs"))) {
    if (!keepThumbs.has(file)) fs.rmSync(path.join(dir, "thumbs", file), { force: true });
  }
  const keepRelief = new Set(manifestWorlds.map((w) => w._reliefUrl && path.basename(w._reliefUrl)).filter(Boolean));
  if (fs.existsSync(path.join(dir, "relief"))) {
    for (const file of fs.readdirSync(path.join(dir, "relief"))) {
      if (!keepRelief.has(file)) fs.rmSync(path.join(dir, "relief", file), { force: true });
    }
  }
  const keepReliefHd = new Set(manifestWorlds.map((w) => w._reliefHdUrl && path.basename(w._reliefHdUrl)).filter(Boolean));
  if (fs.existsSync(path.join(dir, "relief-hd"))) {
    for (const file of fs.readdirSync(path.join(dir, "relief-hd"))) {
      if (!keepReliefHd.has(file)) fs.rmSync(path.join(dir, "relief-hd", file), { force: true });
    }
  }
  // Companion plates and work register addresses load on demand.
  const extras = [];
  const put = (file, content) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
    extras.push(file);
    return file;
  };
  const entries = data.offered?.entries.map((entry) => withPlates(entry, data.offered,
    ({ ext, bytes }, view) => put(`thumbs/${entry.kind}-${entry.id}${view}.${ext}`, bytes)));
  if (data.offered) {
    put("data/links.json", JSON.stringify(data.offered.links));
  }
  const derivedTaxonomy = data.taxonomy ? deriveTaxonomy(data.worlds) : null;
  const derivedTours = data.tours ? deriveTours(data.worlds) : null;
  if (derivedTaxonomy) put("data/taxonomy.json", JSON.stringify(derivedTaxonomy, null, 2) + "\n");
  if (derivedTours) put("data/tours.json", JSON.stringify(derivedTours, null, 2) + "\n");
  const search = buildCompactSearch(data.worlds, null, derivedTours?.tours);
  fs.writeFileSync(path.join(dir, "data", "search.json"), siteJSON(search, options, ["t", "r", "g", "p", "a"]));
  fs.writeFileSync(
    path.join(dir, "data", "manifest.json"),
    siteJSON({
      title: data.title,
      subtitle: data.subtitle,
      sizes: data.sizes,
      styles,
      ...(defLayout.obj ? { layout: defLayout.obj } : {}),
      ...(defJourneys.obj ? { journeys: defJourneys.obj } : {}),
      ...(data.aliases && Object.keys(data.aliases).length ? { aliases: data.aliases } : {}),
      ...readerCitations(data, null),
      ...companions(data),
      _searchUrl: "data/search.json",
      ...(entries ? { library: entries } : {}),
      ...(data.tours ? { _toursUrl: "data/tours.json" } : {}),
      ...(data.taxonomy ? { _taxonomyUrl: "data/taxonomy.json" } : {}),
      _pwa: true,
      worlds: manifestWorlds,
    }, options, ["worlds", "citations", "styles", "travels", "catalogue"]),
  );

  if (data.bible) put("bible.html", renderBible(undefined, data.shared.font, corpus => siteJSON(corpus, options, Object.keys(corpus))));
  return { title: data.title, subtitle: data.subtitle, extras, manifestWorlds };
}

function writeFonts(dir) {
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });
  // External cacheable fonts (fonts/Bold.woff2, SemiBoldItalic.woff2, OFL.txt, fonts.css).
  for (const f of fontFiles()) {
    fs.writeFileSync(path.join(dir, "fonts", f.name), f.bytes);
  }
  // URLs inside fonts/fonts.css resolve relative to fonts/, so baseUrl is "".
  fs.writeFileSync(path.join(dir, "fonts", "fonts.css"), fontsCSS({ baseUrl: "" }));

}

const WEB_ARTIFACT_FILES = [
  "favicon.ico",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "og-image.png",
];

function writeWebArtifacts(dir, title, subtitle, options = {}) {
  const script = path.join(__dirname, "web-artifacts.py");
  const key = createHash("sha256")
    .update(fs.readFileSync(script))
    .update("\0" + title + "\0" + subtitle)
    .digest("hex")
    .slice(0, 16);
  const cacheDir = options.webArtifactsCacheDir ?? path.join(__dirname, "../.scratch/web-artifacts-cache", key);
  const cached = WEB_ARTIFACT_FILES.every((f) => fs.existsSync(path.join(cacheDir, f)));
  if (!cached) {
    fs.mkdirSync(cacheDir, { recursive: true });
    execFileSync(
      options.python || process.env.PYTHON || "python3",
      [script, "--out", cacheDir, "--title", title, "--subtitle", subtitle],
      { stdio: "pipe" },
    );
  }
  for (const f of WEB_ARTIFACT_FILES) {
    fs.copyFileSync(path.join(cacheDir, f), path.join(dir, f));
  }
}

function writeShell(dir, data, options = {}) {
  const { extras, manifestWorlds } = data;
  const shouldMinify = options.minify !== false;
  fs.writeFileSync(path.join(dir, "app.css"), options.assets?.css ?? (shouldMinify ? minifyCSS(readerCSS()) : readerCSS()));
  fs.writeFileSync(path.join(dir, "app.js"), options.assets?.js ?? (shouldMinify ? minifyJS(loadScripts()) : loadScripts()));

  // Icons, Open Graph preview card, and web app manifest.
  const iconSvg = read("icon.svg").trim();
  fs.writeFileSync(path.join(dir, "icon.svg"), iconSvg + "\n");
  fs.writeFileSync(path.join(dir, "favicon.svg"), iconSvg + "\n");
  writeWebArtifacts(dir, data.title, data.subtitle, options);

  const webmanifest =
    JSON.stringify(
      {
        name: data.title,
        short_name: data.title,
        description: data.subtitle,
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#0f2324",
        theme_color: "#0f2324",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
          { src: "favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" },
        ],
      },
      null,
      2,
    ) + "\n";
  fs.writeFileSync(path.join(dir, "site.webmanifest"), webmanifest);
  fs.writeFileSync(path.join(dir, "manifest.webmanifest"), webmanifest);

  const titleEsc = esc(data.title);
  const subEsc = esc(data.subtitle);
  const fullTitleEsc = esc(data.title + " — " + data.subtitle);
  const descEsc = esc(
    data.subtitle +
      ". Explore literary worlds through interactive maps, family trees, timelines, and diagrams.",
  );
  const canonical = SITE_ORIGIN;
  const ogImage = SITE_ORIGIN + "og-image.png";
  const socialHead = [
    `<link rel="canonical" href="${canonical}">`,
    '<link rel="icon" href="favicon.ico" sizes="32x32">',
    '<link rel="icon" href="favicon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    '<link rel="manifest" href="site.webmanifest">',
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${titleEsc}">`,
    `<meta property="og:title" content="${fullTitleEsc}">`,
    `<meta property="og:description" content="${descEsc}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${ogImage}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${fullTitleEsc}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${fullTitleEsc}">`,
    `<meta name="twitter:description" content="${descEsc}">`,
    `<meta name="twitter:image" content="${ogImage}">`,
    `<meta name="twitter:image:alt" content="${fullTitleEsc}">`,
    '<link rel="stylesheet" href="fonts/fonts.css">',
  ].join("\n");

  const parts = {
    SYMBOLS: read("symbols.svg").trimEnd(),
    TITLE: titleEsc,
    SUBTITLE: subEsc,
    ICON: encodeURIComponent(iconSvg),
    FONTS: "",
    STYLES: "",
    DATA_TAG: "",
    LOGIC: "",
  };
  let html = read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC|SYMBOLS) \*\//g,
    (_, k) => parts[k],
  );
  html = html
    .replace(`<title>${titleEsc}</title>`, `<title>${fullTitleEsc}</title>`)
    .replace(
      /<link rel="icon" type="image\/svg\+xml" href="data:image\/svg\+xml,[^"]*">\n<style id="atlas-fonts"><\/style>/,
      socialHead,
    )
    .replace("<style></style>", '<link rel="stylesheet" href="app.css">')
    .replace("<script></script>", '<script defer src="app.js"></script>')
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^[ \t]+/gm, "")
    .replace(/\n{2,}/g, "\n");
  fs.writeFileSync(path.join(dir, "index.html"), html);

  // Keep lazy payloads and positional indexes in the same generation. Only
  // shell files install eagerly. Explicit atlas saves include all reading
  // assets, with print-resolution relief reserved for individual sheet saves.
  const shell = [
    "app.css",
    "app.js",
    "apple-touch-icon.png",
    "data/manifest.json",
    "favicon.ico",
    "favicon.svg",
    "fonts/Bold.woff2",
    "fonts/SemiBoldItalic.woff2",
    "fonts/fonts.css",
    "icon-192.png",
    "icon-512.png",
    "icon.svg",
    "index.html",
    "manifest.webmanifest",
    "site.webmanifest",
  ];
  const files = [...shell, "og-image.png", "data/search.json", ...extras];
  for (const world of manifestWorlds) {
    files.push(world._url, world._thumbUrl);
    if (world._reliefUrl) files.push(world._reliefUrl);
    if (world._reliefHdUrl) files.push(world._reliefHdUrl);
  }
  const assets = {};
  for (const file of files) {
    const bytes = fs.readFileSync(path.join(dir, file));
    assets[file] = "sha256-" + createHash("sha256").update(bytes).digest("base64");
  }
  const source = offlineWorker.toString().replaceAll("\r\n", "\n");
  const worker = `(${source})(${JSON.stringify(assets)}, ${JSON.stringify(shell)}`;
  const revision = createHash("sha256").update(worker).digest("hex");
  fs.writeFileSync(path.join(dir, "sw.js"), `${worker}, "${revision}");\n`);
}

function build(options = {}) {
  const vectorOnly = Boolean(options.vectorOnly);
  if (options.site) {
    const model = library({ ...options, reliefTier: "none" });
    buildSite(model, options.site, { ...options, vectorOnly });
    return;
  }
  const reliefTier = vectorOnly ? "none" : (options.reliefTier ?? "web");
  const model = library({ ...options, reliefTier });
  const html = renderHTML(model, options);
  const out = options.out ?? "mythograph.html";
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

if (require.main === module) cli("build", build);
module.exports = {
  readerCSS, writeSheet, writeIndexes, writeFonts, writeShell,
  readerCitations,
  companions,
  renderHTML,
  siteJSON,
  siteThumb,
  buildSite,
  build,
  renderThumbSVG,
  plateBudget,
  plateLimit,
  plateStyle,
  buildCompactSearch,
  minifyCSS,
  minifyJS,
  loadScripts,
};
