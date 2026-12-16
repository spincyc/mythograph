// Generate either a standalone offline reader (--out FILE) or a lazy-loaded
// multi-asset static site (--site DIR) for fast web deployment (e.g. GitHub Pages).
// No current time, absolute paths, or filesystem discovery enters generated outputs.
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("./data");
const { shelfCounts } = require("./inventory");
const { bibleIndex, renderBible, travelIndex } = require("./bible");
const { renderStudies } = require("./studies");
const STUDY_CATALOG = [
  ["names", "Names in shadow", "Malazan", "Which names belong to one person, and who shares a body?"],
  ["loops", "Who wrote the book?", "Dark", "Can the words in a book travel further than the paper?"],
  ["letters", "One letter out of place", "The Sorcerer’s House", "Whose version reaches us through the letters?"],
  ["water", "The weight of water", "Dune", "Who inherits the water of the dead?"],
  ["voices", "A score for six voices", "Ulysses", "Where does Joyce let a sentence pause?"],
  ["jade", "Jade in pairs", "The Green Bone Saga", "How do two jade disciplines work together?"],
  ["whale", "The unpainted whale", "Moby-Dick", "What can an observer really know of a whale?"],
  ["psalms", "An alphabet of prayer", "The Psalms", "Which words recur across the 22 stanzas of Psalm 118?"],
];
const COMPARISONS_PATH = path.join(__dirname, "../data/comparisons.json");
function readComparisonsData() {
  if (!fs.existsSync(COMPARISONS_PATH)) return null;
  return JSON.parse(fs.readFileSync(COMPARISONS_PATH, "utf8"));
}
function hasComparisons(data) {
  if (data?.comparisons === false) return false;
  const enabled = data?.comparisons === true || Boolean(data?.studies || data?.bible);
  return enabled && fs.existsSync(COMPARISONS_PATH);
}
const companions = (data) => ({
  ...(data.bible ? { travels: travelIndex(), bible: bibleIndex() } : {}),
  ...(data.studies ? { studies: STUDY_CATALOG.map((row) => row.slice()) } : {}),
  ...(hasComparisons(data) ? { comparisons: true } : {}),
});
const { cli } = require("./cli");
const { esc } = require("../atlas/render/base");
const { otherNames } = require("../atlas/render/genealogy");
const { getReliefAsset } = require("../engine/relief");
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
  "work-figure.js",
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
function compactThumbSVG(svg, chart) {
  const bytes = Buffer.byteLength(svg);
  if (bytes < 10000) return svg;
  let packed = svg.replace(/ d="(M[MLQHVZ0-9 ,-]+)"/g, (_, d) => ` d="${compactThumbPath(d)}"`);
  if (chart === "land") {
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
    packed = packed.replace('<path id="c" ', '<path id="c" stroke-linejoin="round" ')
      .replace(/(<use href="#c" [^>]+) stroke-linejoin="round"/g, "$1");
  }
  if (chart === "stars") {
    // Isolated <img> documents. Only literal colours and numbers enter CSS.
    const stroke = packed.match(/ stroke="(#[\da-f]{6})" stroke-width="([\d.]+)" opacity="\.95"/i);
    if (stroke) {
      const css = `.b{stroke:${stroke[1]};stroke-width:${stroke[2]};opacity:.95}.d{fill:#040b14;opacity:.4}.h{fill:#fff;opacity:.24}`;
      packed = packed.replace("<defs>", `<defs><style>${css}</style>`)
        .replaceAll(stroke[0], ' class="b"')
        .replaceAll(' fill="#040b14" opacity=".4"', ' class="d"')
        .replaceAll(' fill="#fff" opacity=".24"', ' class="h"');
    }
  }
  if (chart === "genealogy") {
    // Keep the rectangles in place, sharing their dimensions through local styles.
    const cards = new Map();
    packed = packed.replace(/ width="([\d.]+)" height="([\d.]+)" rx="([\d.]+)"/g, (_, w, h, rx) => {
      const size = `width:${w}px;height:${h}px;rx:${rx}px`;
      if (!cards.has(size)) cards.set(size, "r" + cards.size);
      return ` class="${cards.get(size)}"`;
    });
    const css = Array.from(cards, ([size, id]) => `.${id}{${size}}`).join("");
    if (css) packed = packed.replace(">", `><style>${css}</style>`);
  }
  return Buffer.byteLength(packed) < bytes ? packed : svg;
}

function renderThumbSVG(world) {
  const [vx, vy, vw, vh] = world.preview || [0, 0, 1400, 960];
  const chart = world.geography?.chart || "land";
  const styleList = world.styles ? Object.values(world.styles) : [];
  const preferDark = chart === "diagram" && Boolean(world.geography?.preferDark);
  const c = (preferDark && world.styles?.relief) || styleList[0] || {};
  const pad = Math.max(vw, vh) * 0.08;
  const bx0 = vx - pad,
    by0 = vy - pad,
    bx1 = vx + vw + pad,
    by1 = vy + vh + pad;
  const eps = Math.max(2.4, vw / 170);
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

  if (chart === "stars") {
    const bg0 = c.paper || "#102338";
    const bg1 = c.sky || "#050d18";
    const core = world.geography?.core || [vx + vw * 0.5, vy + vh * 0.5];
    const bodies = world.geography?.bodies || [];
    const hasStarBody = bodies.some((b) => b.kind === "star");
    defs +=
      `<radialGradient id="bg" cx="50%" cy="50%" r="76%"><stop offset="0%" stop-color="${esc(bg0)}"/><stop offset="65%" stop-color="${esc(bg1)}"/><stop offset="100%" stop-color="#030912"/></radialGradient>` +
      `<radialGradient id="cg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff8e0" stop-opacity=".82"/><stop offset="32%" stop-color="${esc(c.core || "#f7cf86")}" stop-opacity=".46"/><stop offset="66%" stop-color="${esc(c.cloud || "#6bb4bc")}" stop-opacity=".12"/><stop offset="100%" stop-color="${esc(bg1)}" stop-opacity="0"/></radialGradient>`;
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="url(#bg)"/>`;
    if (!hasStarBody) {
      const gr = Math.min(vw, vh) * 0.44;
      body += `<circle cx="${r(core[0])}" cy="${r(core[1])}" r="${r(gr)}" fill="url(#cg)"/>`;
    }
    // Two-tier astronomical starfield (faint dust + bright warm stars)
    let dust = "", bright = "";
    for (let i = 0; i < 48; i++) {
      const sx = vx + rand() * vw;
      const sy = vy + rand() * vh;
      const sr = sw(0.3 + rand() * 0.48);
      if (i < 38) dust += `<circle cx="${r(sx)}" cy="${r(sy)}" r="${sr}"/>`;
      else bright += `<circle cx="${r(sx)}" cy="${r(sy)}" r="${sw(0.6 + rand() * 0.55)}"/>`;
    }
    body +=
      `<g fill="${esc(c.dust || "#d2e6ff")}" opacity=".34">${dust}</g>` +
      `<g fill="${esc(c.core || "#fff0c8")}" opacity=".74">${bright}</g>`;

    // Layered glowing spiral arms (defined once & reused via <use>)
    const arms = (world.geography?.arms || []).filter((a) => ptsInBox(a, bx0, by0, bx1, by1));
    if (arms.length) {
      const ad = arms.map((a) => smoothPath(simplifyLine(a, eps * 1.5), false)).join("");
      defs += `<path id="am" d="${ad}"/>`;
      body +=
        `<use href="#am" fill="none" stroke="${esc(c.cloud || "#6bb4bc")}" stroke-width="${r(vw * 0.06)}" stroke-linecap="round" opacity=".11"/>` +
        `<use href="#am" fill="none" stroke="${esc(c.cloud || "#8fd0dc")}" stroke-width="${r(vw * 0.022)}" stroke-linecap="round" opacity=".2"/>`;
    }
    // Asteroid / dust belts (translucent dust ring + scattered seeded micro-particles)
    let beltDots = "";
    for (const b of world.geography?.belts || []) {
      const rm = (b.inner + b.outer) * 0.5;
      const asp = b.aspect ?? 1;
      const thick = Math.max(sw(2.5), b.outer - b.inner);
      const ang = ((b.angle || 0) * Math.PI) / 180;
      const cosA = Math.cos(ang), sinA = Math.sin(ang);
      const tf = b.angle ? ` transform="rotate(${r(b.angle)} ${r(b.center[0])} ${r(b.center[1])})"` : "";
      body +=
        `<ellipse cx="${r(b.center[0])}" cy="${r(b.center[1])}" rx="${r(rm)}" ry="${r(rm * asp)}" fill="none" stroke="${esc(c.cloud || "#6bb4bc")}" stroke-width="${r(thick)}" opacity=".13"${tf}/>` +
        `<ellipse cx="${r(b.center[0])}" cy="${r(b.center[1])}" rx="${r(rm)}" ry="${r(rm * asp)}" fill="none" stroke="${esc(c.dust || "#d2e6ff")}" stroke-width="${sw(0.65)}" stroke-dasharray="${sw(2.5)} ${sw(3.5)}" opacity=".28"${tf}/>`;
      for (let i = 0; i < 34; i++) {
        const theta = (i / 34) * Math.PI * 2 + (rand() - 0.5) * 0.16;
        const rr = b.inner + rand() * Math.max(1, b.outer - b.inner);
        const lx = Math.cos(theta) * rr;
        const ly = Math.sin(theta) * rr * asp;
        const px = b.center[0] + lx * cosA - ly * sinA;
        const py = b.center[1] + lx * sinA + ly * cosA;
        if (px < bx0 || px > bx1 || py < by0 || py > by1) continue;
        beltDots += `<circle cx="${r(px)}" cy="${r(py)}" r="${sw(0.55 + rand() * 0.55)}"/>`;
      }
    }
    if (beltDots) body += `<g fill="${esc(c.dust || "#d2e6ff")}" opacity=".56">${beltDots}</g>`;
    // Orbits (distinguish planetary solid vs zone dashed vs moon dotted)
    let orbSolid = "", orbDash = "";
    for (const o of (world.geography?.orbits || []).slice(0, 48)) {
      if ((o.minZoom ?? 1) > 2.2) continue;
      const tf = o.angle ? ` transform="rotate(${r(o.angle)} ${r(o.center[0])} ${r(o.center[1])})"` : "";
      const tag = `<ellipse cx="${r(o.center[0])}" cy="${r(o.center[1])}" rx="${r(o.rx)}" ry="${r(o.ry)}"${tf}/>`;
      if (o.kind === "zone") orbDash += tag;
      else orbSolid += tag;
    }
    if (orbSolid) body += `<g fill="none" stroke="${esc(c.dust || "#9ec8dc")}" stroke-width="${sw(0.7)}" opacity=".34">${orbSolid}</g>`;
    if (orbDash) body += `<g fill="none" stroke="${esc(c.trim || "#e7c178")}" stroke-width="${sw(0.85)}" stroke-dasharray="${sw(4)} ${sw(3)}" opacity=".46">${orbDash}</g>`;
    // Hyperlanes / transit corridors
    const lanes = (world.geography?.lanes || [])
      .filter((l) => ptsInBox(l.points, bx0, by0, bx1, by1))
      .slice(0, 64);
    if (lanes.length) {
      const ld = lanes.map((l) => smoothPath(simplifyLine(l.points, eps * 1.2), false)).join("");
      body += `<path d="${ld}" fill="none" stroke="${esc(c.trim || "#e7c178")}" stroke-width="${sw(0.85)}" stroke-dasharray="${sw(3.2)} ${sw(2.2)}" opacity=".42"/>`;
    }
    // Shaded celestial bodies (smooth solar corona, planet crescent terminator, gas bands & rings)
    for (const b of bodies.slice(0, 32)) {
      const [bx, by] = b.at;
      const rad = Math.max(sw(2.2), b.r);
      if (bx + rad * 3 < bx0 || bx - rad * 3 > bx1 || by + rad * 3 < by0 || by - rad * 3 > by1) continue;
      const fill = b.tint || (b.kind === "star" ? c.core || "#f7cf86" : c.water || "#8fd0dc");
      if (b.kind === "star") {
        body += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(rad * 3.1)}" fill="url(#cg)"/>`;
      }
      const ring = b.rings || (b.kind === "ringed" ? { rx: rad * 2.1, ry: rad * 0.6, angle: -18 } : null);
      if (ring) {
        const tf = ring.angle ? ` transform="rotate(${r(ring.angle)} ${r(bx)} ${r(by)})"` : "";
        body += `<path d="M${r(bx - ring.rx)},${r(by)}A${r(ring.rx)},${r(ring.ry)} 0 0 0 ${r(bx + ring.rx)},${r(by)}" fill="none" stroke="${esc(c.trim || "#e7c178")}" stroke-width="${sw(1.2)}" opacity=".62"${tf}/>`;
      }
      body += `<circle cx="${r(bx)}" cy="${r(by)}" r="${r(rad)}" fill="${esc(fill)}" stroke="${esc(c.pen || "#f6e8c8")}" stroke-width="${sw(0.55)}" opacity=".95"/>`;
      if (b.kind !== "star") {
        // Crescent night-side terminator + sunlit specular highlight
        body +=
          `<path d="M${r(bx + rad * 0.18)},${r(by - rad * 0.98)}A${r(rad)},${r(rad)} 0 0 1 ${r(bx - rad * 0.82)},${r(by + rad * 0.57)}A${r(rad * 0.85)},${r(rad * 0.96)} 0 0 0 ${r(bx + rad * 0.18)},${r(by - rad * 0.98)}Z" fill="#040b14" opacity=".4"/>` +
          `<circle cx="${r(bx - rad * 0.28)}" cy="${r(by - rad * 0.28)}" r="${r(rad * 0.26)}" fill="#fff" opacity=".24"/>`;
      } else {
        body += `<circle cx="${r(bx - rad * 0.2)}" cy="${r(by - rad * 0.2)}" r="${r(rad * 0.45)}" fill="#fffce8" opacity=".62"/>`;
      }
      if (ring) {
        const tf = ring.angle ? ` transform="rotate(${r(ring.angle)} ${r(bx)} ${r(by)})"` : "";
        body += `<path d="M${r(bx - ring.rx)},${r(by)}A${r(ring.rx)},${r(ring.ry)} 0 0 1 ${r(bx + ring.rx)},${r(by)}" fill="none" stroke="${esc(c.trim || "#e7c178")}" stroke-width="${sw(1.2)}" opacity=".78"${tf}/>`;
      }
    }
    // Major stations/systems not already represented by a rendered body sphere
    const stars = Object.values(world.places?.settlements || []).filter(
      (s) =>
        s[0] >= vx &&
        s[0] <= vx + vw &&
        s[1] >= vy &&
        s[1] <= vy + vh &&
        !bodies.some((b) => Math.hypot(b.at[0] - s[0], b.at[1] - s[1]) <= b.r + 3),
    );
    const majors = stars.filter((s) => s[4] === 1);
    const picked = (majors.length ? majors : stars).slice(0, 32);
    if (picked.length) {
      const pts = picked.map((s) => `<circle cx="${r(s[0])}" cy="${r(s[1])}" r="${sw(s[4] === 1 ? 2.1 : 1.3)}"/>`).join("");
      body += `<g fill="${esc(c.core || "#f7cf86")}" opacity=".88">${pts}</g>`;
    }
  } else if (chart === "elevation") {
    const horizon = world.geography?.horizon ?? 860;
    const skyTop = c.skyTop || "#d2dfe2";
    const skyBot = c.skyBottom || "#f5e9cd";
    const ground = c.ground || "#d8c096";
    const groundBot = c.stoneShade || "#bfa277";
    defs +=
      `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${esc(skyTop)}"/><stop offset="100%" stop-color="${esc(skyBot)}"/></linearGradient>` +
      `<linearGradient id="grd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${esc(ground)}"/><stop offset="100%" stop-color="${esc(groundBot)}"/></linearGradient>`;
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="url(#sky)"/>`;
    if (horizon < vy + vh) {
      const gy = Math.max(vy, horizon);
      body += `<rect x="${r(vx)}" y="${r(gy)}" width="${r(vw)}" height="${r(vy + vh - gy)}" fill="url(#grd)"/>`;
    }
    // Strata
    for (const s of (world.geography?.strata || []).slice(0, 32)) {
      if (s.bottom < vy || s.top > vy + vh) continue;
      const sx = s.left ?? vx;
      const sr = s.right ?? vx + vw;
      const fill = s.tint || (s.kind === "cloud" ? c.cloud || "#fcf7ea" : s.kind === "subterranean" ? c.stoneShade || "#c2a57a" : c.paper || "#f6ead0");
      const op = s.tint ? 0.24 : s.kind === "cloud" ? 0.35 : 0.14;
      body += `<rect x="${r(sx)}" y="${r(s.top)}" width="${r(Math.max(1, sr - sx))}" height="${r(s.bottom - s.top)}" fill="${esc(fill)}" opacity="${op}"/>`;
      body += `<line x1="${r(sx)}" y1="${r(s.top)}" x2="${r(sr)}" y2="${r(s.top)}" stroke="${esc(c.grid || "#9d8462")}" stroke-width="${sw(0.5)}" stroke-dasharray="${sw(3)} ${sw(3)}" opacity=".36"/>`;
    }
    // Soft sculpted cloud silhouettes
    let bgClouds = "";
    for (const cl of (world.geography?.clouds || []).slice(0, 20)) {
      if (cl[3]) continue;
      const [cx, cy, cs = 1] = cl;
      if (cx < bx0 || cx > bx1 || cy < by0 || cy > by1) continue;
      bgClouds +=
        `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(34 * cs)}" ry="${r(10 * cs)}"/>` +
        `<ellipse cx="${r(cx - 10 * cs)}" cy="${r(cy - 6 * cs)}" rx="${r(16 * cs)}" ry="${r(8 * cs)}"/>` +
        `<ellipse cx="${r(cx + 10 * cs)}" cy="${r(cy - 5 * cs)}" rx="${r(14 * cs)}" ry="${r(7 * cs)}"/>`;
    }
    if (bgClouds) body += `<g fill="${esc(c.cloud || "#fcf7ea")}" opacity=".68">${bgClouds}</g>`;
    // Architectural structures (preserve draw order & honor optional `curve` celestial arches!)
    const structFills = {
      foundation: c.stoneShade || "#c2a57a",
      masonry: c.stone || "#e6d2aa",
      cutaway: c.cutaway || "#f8f0dc",
      interior: c.interior || "#ece0c3",
      roof: c.trim || "#5e3814",
      metal: c.stoneShade || "#a69276",
      water: c.sea || "#8cb8bd",
      glass: c.skyTop || "#c7dfe3",
      scaffold: c.stoneShade || "#b9a17e",
    };
    const structPathCurved = (s) => {
      const pts = s.curve ? s.points : simplifyPoly(s.points, eps * 0.85);
      if (!s.curve) return pathFrom(pts, true);
      let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          d += `Q${r((a[0] + b[0]) * 0.5)},${r((a[1] + b[1]) * 0.5 - 2 * s.curve)} ${r(b[0])},${r(b[1])}`;
        } else {
          d += `L${r(b[0])},${r(b[1])}`;
        }
      }
      return d + "Z";
    };
    const minStructArea = vw * vh * 0.00004;
    const visStructs = (world.geography?.structures || []).filter(
      (s) => ptsInBox(s.points, bx0, by0, bx1, by1) && polyArea(s.points) >= minStructArea,
    );
    const structStep = visStructs.length > 96 ? Math.ceil(visStructs.length / 96) : 1;
    let structMarkup = "";
    for (let i = 0; i < visStructs.length; i += structStep) {
      const s = visStructs[i];
      const fill = s.tint || structFills[s.kind] || c.stone || "#e6d2aa";
      const op = s.kind === "water" ? ' opacity=".74"' : s.kind === "glass" ? ' opacity=".72"' : "";
      structMarkup += `<path d="${structPathCurved(s)}" fill="${esc(fill)}"${op}/>`;
    }
    if (structMarkup) {
      body += `<g stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.8)}" stroke-linejoin="round">${structMarkup}</g>`;
    }
    // Primary structural lines
    const visLines = (world.geography?.lines || [])
      .filter((l) => (l.minZoom ?? 1) <= 1.5 && ptsInBox(l.points, bx0, by0, bx1, by1))
      .slice(0, 80);
    if (visLines.length) {
      const ld = visLines.map((l) => pathFrom(simplifyLine(l.points, eps), false)).join("");
      body += `<path d="${ld}" fill="none" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.75)}" opacity=".62"/>`;
    }
    // Architectural tier silhouettes for grounded objects (domes, towers, palaces, rigs)
    let objSil = "";
    for (const o of (world.geography?.objects || []).slice(0, 48)) {
      if ((o.minZoom ?? 1) > 1.5 || !o.at) continue;
      const [ox, oy] = o.at;
      if (ox < bx0 || ox > bx1 || oy < by0 || oy > by1) continue;
      const s = (o.scale ?? 1) * 0.85;
      if (o.kind === "cathedral" || o.kind === "lighthouse" || o.kind === "watchtower" || o.kind === "rig") {
        objSil += `M${r(ox - 10 * s)},${r(oy)}V${r(oy - 24 * s)}L${r(ox)},${r(oy - 38 * s)}L${r(ox + 10 * s)},${r(oy - 24 * s)}V${r(oy)}Z`;
      } else if (o.kind === "rotunda" || o.kind === "observatory" || o.kind === "bathhouse" || o.kind === "conservatory") {
        objSil += `M${r(ox - 16 * s)},${r(oy)}V${r(oy - 14 * s)}Q${r(ox)},${r(oy - 34 * s)} ${r(ox + 16 * s)},${r(oy - 14 * s)}V${r(oy)}Z`;
      } else {
        objSil += `M${r(ox - 16 * s)},${r(oy)}V${r(oy - 18 * s)}L${r(ox)},${r(oy - 26 * s)}L${r(ox + 16 * s)},${r(oy - 18 * s)}V${r(oy)}Z`;
      }
    }
    if (objSil) {
      body += `<path d="${objSil}" fill="${esc(c.trim || "#5e3814")}" fill-opacity=".36" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.65)}"/>`;
    }
    // Vessels (dirigibles, ships, cutters, submersibles)
    let vMarkup = "";
    for (const v of (world.geography?.vessels || []).slice(0, 16)) {
      const pt = Array.isArray(v) ? [v[0], v[1]] : v.at;
      const sc = Array.isArray(v) ? (v[2] ?? 1) : (v.scale ?? 1);
      if (!pt || pt[0] < bx0 || pt[0] > bx1 || pt[1] < by0 || pt[1] > by1) continue;
      vMarkup += `<ellipse cx="${r(pt[0])}" cy="${r(pt[1])}" rx="${r(18 * sc)}" ry="${r(6.5 * sc)}"/>`;
    }
    if (vMarkup) {
      body += `<g fill="${esc(c.paper || "#f6ead0")}" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(0.75)}">${vMarkup}</g>`;
    }
    // Horizon line
    if (horizon >= vy && horizon <= vy + vh) {
      body += `<line x1="${r(vx)}" y1="${r(horizon)}" x2="${r(vx + vw)}" y2="${r(horizon)}" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(1.25)}" opacity=".68"/>`;
    }
  } else if (chart === "genealogy") {
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${esc(c.paper || "#f6ead0")}"/>`;
    for (let i = 0; i < (world.geography?.bands || []).length; i++) {
      const b = world.geography.bands[i];
      const bw = b.right - b.left, bh = b.bottom - b.top;
      const col = b.tint || (i % 2 ? c.bandAlt : c.band) || "#ebd9b4";
      body +=
        `<rect x="${r(b.left)}" y="${r(b.top)}" width="${r(bw)}" height="${r(bh)}" rx="${sw(4)}" fill="${esc(col)}" opacity=".34" stroke="${esc(c.cardBorder || "#846846")}" stroke-width="${sw(0.55)}" stroke-opacity=".42"/>` +
        `<rect x="${r(b.left)}" y="${r(b.top)}" width="${r(bw)}" height="${r(Math.min(20, bh * 0.14))}" rx="${sw(3)}" fill="${esc(col)}" opacity=".52"/>`;
    }
    const nodePos = new Map((world.geography?.nodes || []).map((n) => [n.id, n.at]));
    let ePath = "", loopPath = "";
    for (const u of world.geography?.unions || []) {
      for (const pid of u.partners) {
        const p = nodePos.get(pid);
        if (p) ePath += `M${r(p[0])},${r(p[1])}V${r(u.at[1])}H${r(u.at[0])}`;
      }
      for (const cid of u.children || []) {
        const p = nodePos.get(cid);
        if (p) {
          const my = (u.at[1] + p[1]) * 0.5;
          ePath += `M${r(u.at[0])},${r(u.at[1])}V${r(my)}H${r(p[0])}V${r(p[1])}`;
        }
      }
    }
    for (const e of world.geography?.edges || []) {
      const a = nodePos.get(e.from), b = nodePos.get(e.to);
      if (!a || !b) continue;
      if (e.kind === "time-loop" || e.kind === "bootstrap" || e.kind === "world-split") {
        const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5 - 32;
        loopPath += `M${r(a[0])},${r(a[1])}Q${r(mx)},${r(my)} ${r(b[0])},${r(b[1])}`;
      } else {
        const my = (a[1] + b[1]) * 0.5;
        ePath += `M${r(a[0])},${r(a[1])}V${r(my)}H${r(b[0])}V${r(b[1])}`;
      }
    }
    if (ePath) body += `<path d="${ePath}" fill="none" stroke="${esc(c.blood || c.pen || "#473322")}" stroke-width="${sw(1.1)}" opacity=".62"/>`;
    if (loopPath) body += `<path d="${loopPath}" fill="none" stroke="${esc(c.loop || "#b52332")}" stroke-width="${sw(1.5)}" stroke-dasharray="${sw(3.5)} ${sw(2)}" opacity=".88"/>`;
    const houseCol = new Map((world.geography?.houses || []).map((h) => [h.id, h.color]));
    const crx = sw(3), srx = sw(1.5);
    let cardBase = "", cardStripes = "", cardLines = "";
    for (const n of (world.geography?.nodes || []).slice(0, 72)) {
      const nw = n.w ?? 96, nh = n.h ?? 26;
      const nx = n.at[0] - nw / 2, ny = n.at[1] - nh / 2;
      const col = esc((n.house && houseCol.get(n.house)) || c.trim || "#5e3814");
      cardBase += `<rect x="${r(nx)}" y="${r(ny)}" width="${r(nw)}" height="${r(nh)}" rx="${crx}" stroke="${col}"/>`;
      cardStripes += `<rect x="${r(nx)}" y="${r(ny)}" width="${r(Math.max(4, nw * 0.06))}" height="${r(nh)}" rx="${srx}" fill="${col}"/>`;
      cardLines += `M${r(nx + nw * 0.14)},${r(ny + nh * 0.42)}H${r(nx + nw * 0.78)}M${r(nx + nw * 0.14)},${r(ny + nh * 0.68)}H${r(nx + nw * 0.56)}`;
    }
    if (cardBase) {
      body +=
        `<g fill="${esc(c.card || "#fbf4e2")}" stroke-width="${sw(1.0)}">${cardBase}</g>` +
        `<g opacity=".85">${cardStripes}</g>` +
        `<path d="${cardLines}" fill="none" stroke="${esc(c.pen || "#2d2014")}" stroke-width="${sw(1.1)}" opacity=".32" stroke-linecap="round"/>`;
    }
  } else if (chart === "timeline") {
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${esc(c.paper || "#f6ead0")}"/>`;
    for (let i = 0; i < (world.geography?.eras || []).length; i++) {
      const era = world.geography.eras[i];
      const top = era.yTop ?? 86, bot = era.yBottom ?? 918;
      const col = era.tint || (i % 2 ? c.bandAlt : c.band) || "#eddcb9";
      body +=
        `<rect x="${r(era.xLeft)}" y="${r(top)}" width="${r(era.xRight - era.xLeft)}" height="${r(bot - top)}" fill="${esc(col)}" opacity=".38"/>` +
        `<rect x="${r(era.xLeft)}" y="${r(top)}" width="${r(era.xRight - era.xLeft)}" height="${r(Math.min(22, (bot - top) * 0.08))}" fill="${esc(col)}" opacity=".62"/>`;
    }
    for (const tr of world.geography?.tracks || []) {
      const xL = tr.xLeft ?? 24, xR = tr.xRight ?? 1376;
      body += `<rect x="${r(xL)}" y="${r(tr.yTop)}" width="${r(xR - xL)}" height="${r(tr.yBottom - tr.yTop)}" rx="${sw(3)}" fill="${esc(tr.tint || c.track || "#fbf4e2")}" stroke="${esc(c.trackBorder || "#a0845c")}" stroke-width="${sw(0.75)}" opacity=".55"/>`;
    }
    // Timeline span bars
    let spanMarkup = "";
    for (const sp of (world.geography?.spans || []).slice(0, 36)) {
      if (sp.xLeft == null || sp.xRight == null || sp.y == null) continue;
      spanMarkup += `<rect x="${r(sp.xLeft)}" y="${r(sp.y - 5)}" width="${r(Math.max(6, sp.xRight - sp.xLeft))}" height="10" rx="4" fill="${esc(sp.tint || c.scenePill || "#e7d4ab")}" stroke="${esc(c.trim || "#5e3814")}" stroke-width="${sw(0.6)}" opacity=".72"/>`;
    }
    if (spanMarkup) body += spanMarkup;
    const ax = world.geography?.axis;
    if (ax) {
      body += `<line x1="${r(ax.xLeft)}" y1="${r(ax.y)}" x2="${r(ax.xRight)}" y2="${r(ax.y)}" stroke="${esc(c.axis || c.pen || "#3b2919")}" stroke-width="${sw(2.0)}"/>`;
    }
    const evPos = new Map((world.geography?.events || []).map((ev) => [ev.id, ev.at]));
    let lPath = "", loopPath = "";
    for (const l of world.geography?.links || []) {
      const a = evPos.get(l.from), b = evPos.get(l.to);
      if (!a || !b) continue;
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2 + (b[0] < a[0] ? -55 : 35);
      const seg = `M${r(a[0])},${r(a[1])}Q${r(mx)},${r(my)} ${r(b[0])},${r(b[1])}`;
      if (l.kind === "time-loop" || l.kind === "bootstrap" || l.kind === "retrograde") loopPath += seg;
      else lPath += seg;
    }
    if (lPath) body += `<path d="${lPath}" fill="none" stroke="${esc(c.jump || c.accent || "#185a9d")}" stroke-width="${sw(1.3)}" opacity=".72"/>`;
    if (loopPath) body += `<path d="${loopPath}" fill="none" stroke="${esc(c.loop || "#b52332")}" stroke-width="${sw(1.4)}" stroke-dasharray="${sw(3.5)} ${sw(2.2)}" opacity=".82"/>`;
    let evDots = "", evHot = "";
    for (const ev of (world.geography?.events || []).slice(0, 64)) {
      if (!ev.at) continue;
      const tag = `<circle cx="${r(ev.at[0])}" cy="${r(ev.at[1])}" r="${sw(ev.major ? 4.4 : 2.9)}"/>`;
      if (ev.kind === "apocalypse" || ev.kind === "paradox" || ev.kind === "catastrophe") evHot += tag;
      else evDots += tag;
    }
    if (evDots) body += `<g fill="${esc(c.pen || "#2d2014")}" stroke="${esc(c.paper || "#f6ead0")}" stroke-width="${sw(0.8)}">${evDots}</g>`;
    if (evHot) body += `<g fill="${esc(c.loop || "#b52332")}" stroke="${esc(c.paper || "#f6ead0")}" stroke-width="${sw(0.8)}">${evHot}</g>`;
  } else if (chart === "diagram") {
    const arch = world.geography?.archetype || "matrix";
    const bg = c.paper || "#f6efe0";
    const pan = c.panel || "#fbf6ea";
    const pan2 = c.panelAlt || "#efe5cf";
    const bdr = c.border || "#bda986";
    const pen = c.pen || "#261b11";
    const trim = c.trim || "#6b4319";
    const a1 = c.accent || "#9c2f24";
    const a2 = c.accent2 || "#1f5a7a";
    const a3 = c.accent3 || "#2b6144";
    const a4 = c.accent4 || "#6a3a7a";
    const hi = c.highlight || "#c68924";
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="${esc(bg)}"/>`;
    // Masthead bar silhouette
    body += `<line x1="${r(vx + vw * 0.04)}" y1="${r(vy + vh * 0.14)}" x2="${r(vx + vw * 0.96)}" y2="${r(vy + vh * 0.14)}" stroke="${esc(bdr)}" stroke-width="${sw(0.9)}" opacity=".75"/>`;
    body += `<rect x="${r(vx + vw * 0.04)}" y="${r(vy + vh * 0.05)}" width="${r(vw * 0.36)}" height="${r(vh * 0.035)}" rx="${sw(2)}" fill="${esc(pen)}" opacity=".7"/>`;
    body += `<rect x="${r(vx + vw * 0.04)}" y="${r(vy + vh * 0.095)}" width="${r(vw * 0.24)}" height="${r(vh * 0.02)}" rx="${sw(1)}" fill="${esc(trim)}" opacity=".45"/>`;
    if (arch === "matrix") {
      const cols = 12, rows = 6;
      const gx = vx + vw * 0.11, gy = vy + vh * 0.19, gw = vw * 0.85, gh = vh * 0.72;
      const cw = gw / cols, rh = gh / rows;
      const tints = [a1, a2, a3, a4, hi, trim];
      for (let rr = 0; rr < rows; rr++) {
        body += `<rect x="${r(vx + vw * 0.04)}" y="${r(gy + rr * rh + 2)}" width="${r(vw * 0.06)}" height="${r(rh - 4)}" rx="${sw(1.5)}" fill="${esc(pan2)}" stroke="${esc(bdr)}" stroke-width="${sw(0.5)}"/>`;
        for (let cc = 0; cc < cols; cc++) {
          const fill = (cc + rr) % 3 === 0 ? tints[(cc + rr) % tints.length] : pan;
          const op = (cc + rr) % 3 === 0 ? ".28" : ".85";
          body += `<rect x="${r(gx + cc * cw + 1.5)}" y="${r(gy + rr * rh + 1.5)}" width="${r(cw - 3)}" height="${r(rh - 3)}" rx="${sw(1.5)}" fill="${esc(fill)}" fill-opacity="${op}" stroke="${esc(bdr)}" stroke-width="${sw(0.45)}"/>`;
        }
      }
    } else if (arch === "flow") {
      const x0 = vx + vw * 0.06, x1 = vx + vw * 0.94, ym = vy + vh * 0.44;
      body +=
        `<path d="M${r(x0)},${r(ym - vh * 0.14)} C${r(vx + vw * 0.35)},${r(ym - vh * 0.12)} ${r(vx + vw * 0.65)},${r(ym - vh * 0.04)} ${r(x1)},${r(ym - vh * 0.015)} L${r(x1)},${r(ym + vh * 0.015)} C${r(vx + vw * 0.65)},${r(ym + vh * 0.04)} ${r(vx + vw * 0.35)},${r(ym + vh * 0.12)} ${r(x0)},${r(ym + vh * 0.14)} Z" fill="${esc(a1)}" fill-opacity=".35" stroke="${esc(a1)}" stroke-width="${sw(1.3)}"/>` +
        `<path d="M${r(x0)},${r(vy + vh * 0.72)} L${r(vx + vw * 0.3)},${r(vy + vh * 0.78)} L${r(vx + vw * 0.62)},${r(vy + vh * 0.69)} L${r(x1)},${r(vy + vh * 0.82)}" fill="none" stroke="${esc(a2)}" stroke-width="${sw(1.5)}" stroke-dasharray="${sw(3)} ${sw(2)}"/>`;
    } else if (arch === "cosmology") {
      const cx = vx + vw * 0.34, cy = vy + vh * 0.56, mr = Math.min(vw, vh) * 0.34;
      for (const f of [1, 0.74, 0.48, 0.24]) {
        body += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(mr * f)}" fill="${f === 0.24 ? esc(hi) : esc(pan)}" fill-opacity="${f === 0.24 ? ".35" : ".32"}" stroke="${esc(f === 1 ? trim : bdr)}" stroke-width="${sw(f === 1 ? 1.3 : 0.8)}"/>`;
      }
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        body += `<line x1="${r(cx + Math.cos(ang) * mr * 0.24)}" y1="${r(cy + Math.sin(ang) * mr * 0.24)}" x2="${r(cx + Math.cos(ang) * mr)}" y2="${r(cy + Math.sin(ang) * mr)}" stroke="${esc(trim)}" stroke-width="${sw(0.7)}" opacity=".6"/>`;
      }
      const gx = vx + vw * 0.64, gy = vy + vh * 0.22, gw = vw * 0.31, gh = vh * 0.66;
      for (let rr = 0; rr < 5; rr++) {
        body += `<rect x="${r(gx)}" y="${r(gy + rr * (gh / 5))}" width="${r(gw)}" height="${r(gh / 5 - 4)}" rx="${sw(2)}" fill="${esc(pan2)}" stroke="${esc(bdr)}" stroke-width="${sw(0.6)}"/>`;
      }
    } else if (arch === "epistemic") {
      const cx = vx + vw * 0.38, cy = vy + vh * 0.55;
      const rings = [
        [vw * 0.24, vh * 0.31, a2],
        [vw * 0.17, vh * 0.22, a4],
        [vw * 0.11, vh * 0.14, hi],
        [vw * 0.05, vh * 0.065, a1],
      ];
      for (const [rx, ry, col] of rings) {
        body += `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(rx)}" ry="${r(ry)}" fill="${esc(col)}" fill-opacity=".16" stroke="${esc(col)}" stroke-width="${sw(1.1)}"/>`;
      }
      const lx = vx + vw * 0.67, lw = vw * 0.28;
      for (let i = 0; i < 4; i++) {
        body += `<rect x="${r(lx)}" y="${r(vy + vh * (0.21 + i * 0.17))}" width="${r(lw)}" height="${r(vh * 0.13)}" rx="${sw(2.5)}" fill="${esc(pan)}" stroke="${esc(bdr)}" stroke-width="${sw(0.7)}"/>`;
      }
    } else if (arch === "faction-board") {
      const cx = vx + vw * 0.5, cy = vy + vh * 0.53;
      const pts = [
        [vx + vw * 0.2, vy + vh * 0.32, a1],
        [vx + vw * 0.8, vy + vh * 0.32, a2],
        [vx + vw * 0.22, vy + vh * 0.78, a3],
        [vx + vw * 0.78, vy + vh * 0.78, a4],
        [vx + vw * 0.5, vy + vh * 0.82, hi],
      ];
      for (const [px, py, col] of pts) {
        body += `<line x1="${r(cx)}" y1="${r(cy)}" x2="${r(px)}" y2="${r(py)}" stroke="${esc(col)}" stroke-width="${sw(1.2)}" opacity=".65"/>`;
        body += `<rect x="${r(px - vw * 0.09)}" y="${r(py - vh * 0.06)}" width="${r(vw * 0.18)}" height="${r(vh * 0.12)}" rx="${sw(2.5)}" fill="${esc(pan)}" stroke="${esc(col)}" stroke-width="${sw(1.0)}"/>`;
      }
      body += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(Math.min(vw, vh) * 0.12)}" fill="${esc(pan2)}" stroke="${esc(a1)}" stroke-width="${sw(1.5)}"/>`;
    } else if (arch === "phase-space") {
      const gx = vx + vw * 0.1, gy = vy + vh * 0.2, gw = vw * 0.58, gh = vh * 0.66;
      body +=
        `<rect x="${r(gx)}" y="${r(gy)}" width="${r(gw)}" height="${r(gh)}" fill="${esc(pan)}" stroke="${esc(bdr)}" stroke-width="${sw(0.9)}"/>` +
        `<line x1="${r(gx + gw * 0.5)}" y1="${r(gy)}" x2="${r(gx + gw * 0.5)}" y2="${r(gy + gh)}" stroke="${esc(bdr)}" stroke-width="${sw(0.8)}" stroke-dasharray="${sw(3)} ${sw(3)}"/>` +
        `<line x1="${r(gx)}" y1="${r(gy + gh * 0.5)}" x2="${r(gx + gw)}" y2="${r(gy + gh * 0.5)}" stroke="${esc(bdr)}" stroke-width="${sw(0.8)}" stroke-dasharray="${sw(3)} ${sw(3)}"/>`;
      const dots = [
        [0.2, 0.25, a2], [0.78, 0.22, a1], [0.74, 0.76, hi], [0.28, 0.72, a3], [0.56, 0.44, a4],
      ];
      for (const [fx, fy, col] of dots) {
        body += `<circle cx="${r(gx + gw * fx)}" cy="${r(gy + gh * fy)}" r="${sw(4.2)}" fill="${esc(col)}" stroke="${esc(bg)}" stroke-width="${sw(0.8)}"/>`;
      }
      body += `<rect x="${r(gx + gw + vw * 0.04)}" y="${r(gy)}" width="${r(vw * 0.23)}" height="${r(gh)}" rx="${sw(2.5)}" fill="${esc(pan2)}" stroke="${esc(bdr)}" stroke-width="${sw(0.75)}"/>`;
    } else if (arch === "mandala") {
      const cx = vx + vw * 0.45, cy = vy + vh * 0.55, mr = Math.min(vw, vh) * 0.35;
      const cols = [a1, a2, a3, a4, hi];
      for (let i = 0; i < 4; i++) {
        body += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(mr * (1 - i * 0.2))}" fill="none" stroke="${esc(cols[i % cols.length])}" stroke-width="${sw(1.6)}" opacity=".65"/>`;
      }
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6;
        body += `<line x1="${r(cx + Math.cos(ang) * mr * 0.25)}" y1="${r(cy + Math.sin(ang) * mr * 0.25)}" x2="${r(cx + Math.cos(ang) * mr)}" y2="${r(cy + Math.sin(ang) * mr)}" stroke="${esc(bdr)}" stroke-width="${sw(0.6)}" opacity=".55"/>`;
      }
      body += `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(mr * 0.18)}" fill="${esc(pan2)}" stroke="${esc(trim)}" stroke-width="${sw(1.2)}"/>`;
    } else if (arch === "itinerary") {
      // Marey space-time oblique transit lines & dwell bars
      const x0 = vx + vw * 0.14, x1 = vx + vw * 0.88, y0 = vy + vh * 0.22, y1 = vy + vh * 0.84;
      for (let i = 0; i < 6; i++) {
        const y = y0 + (i / 5) * (y1 - y0);
        body += `<line x1="${r(x0)}" y1="${r(y)}" x2="${r(x1)}" y2="${r(y)}" stroke="${esc(bdr)}" stroke-width="${sw(0.6)}" opacity=".5"/>`;
      }
      body += `<path d="M${r(x0)},${r(y0)}L${r(x0 + (x1 - x0) * 0.24)},${r(y0 + (y1 - y0) * 0.4)}H${r(x0 + (x1 - x0) * 0.42)}L${r(x0 + (x1 - x0) * 0.72)},${r(y1)}H${r(x1)}" fill="none" stroke="${esc(a1)}" stroke-width="${sw(2.0)}"/>`;
      body += `<path d="M${r(x0)},${r(y1)}L${r(x0 + (x1 - x0) * 0.48)},${r(y0 + (y1 - y0) * 0.2)}H${r(x0 + (x1 - x0) * 0.66)}L${r(x1)},${r(y0 + (y1 - y0) * 0.6)}" fill="none" stroke="${esc(a3)}" stroke-width="${sw(1.6)}" stroke-dasharray="5 3"/>`;
    } else if (arch === "ledger") {
      // Account swimlanes + double-entry transfer risers
      const x0 = vx + vw * 0.12, x1 = vx + vw * 0.72, y0 = vy + vh * 0.22, y1 = vy + vh * 0.84;
      for (let i = 0; i < 4; i++) {
        const y = y0 + (i / 3) * (y1 - y0);
        body += `<line x1="${r(x0)}" y1="${r(y)}" x2="${r(x1)}" y2="${r(y)}" stroke="${esc(bdr)}" stroke-width="${sw(0.9)}" opacity=".7"/>`;
      }
      const cols = [a1, a2, a3, hi];
      for (let i = 0; i < 5; i++) {
        const x = x0 + (i + 0.5) * ((x1 - x0) / 5);
        const ya = y0 + ((i % 3) / 3) * (y1 - y0);
        const yb = y0 + (((i + 1) % 4) / 3) * (y1 - y0);
        body += `<line x1="${r(x)}" y1="${r(ya)}" x2="${r(x)}" y2="${r(yb)}" stroke="${esc(cols[i % 4])}" stroke-width="${sw(1.8)}"/>`;
        body += `<circle cx="${r(x)}" cy="${r(ya)}" r="${sw(2.8)}" fill="${esc(pan)}" stroke="${esc(cols[i % 4])}" stroke-width="${sw(1.1)}"/>`;
        body += `<circle cx="${r(x)}" cy="${r(yb)}" r="${sw(2.8)}" fill="${esc(cols[i % 4])}"/>`;
      }
      body += `<rect x="${r(vx + vw * 0.75)}" y="${r(y0)}" width="${r(vw * 0.18)}" height="${r(y1 - y0)}" rx="${sw(2.5)}" fill="${esc(pan2)}" stroke="${esc(bdr)}" stroke-width="${sw(0.75)}"/>`;
    } else if (arch === "testimony") {
      // Layered witness & document transmission graph
      const rows = [0.26, 0.46, 0.66, 0.82];
      const cols = [hi, a1, a3, a2];
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const ry = vy + vh * rows[rIdx];
        for (let k = 0; k < 4; k++) {
          const rx = vx + vw * (0.14 + k * 0.21);
          body += `<rect x="${r(rx)}" y="${r(ry - vh * 0.045)}" width="${r(vw * 0.15)}" height="${r(vh * 0.09)}" rx="${sw(2.5)}" fill="${esc(pan)}" stroke="${esc(cols[rIdx])}" stroke-width="${sw(1.0)}"/>`;
        }
      }
      body += `<path d="M${r(vx + vw * 0.22)},${r(vy + vh * 0.305)}L${r(vx + vw * 0.43)},${r(vy + vh * 0.415)}M${r(vx + vw * 0.43)},${r(vy + vh * 0.505)}L${r(vx + vw * 0.64)},${r(vy + vh * 0.615)}" stroke="${esc(a1)}" stroke-width="${sw(1.4)}" fill="none"/>`;
    } else if (arch === "forks") {
      // Branching condition-gate counterfactual tree
      const x0 = vx + vw * 0.14, xm = vx + vw * 0.46, x1 = vx + vw * 0.82, yc = vy + vh * 0.54;
      body += `<path d="M${r(x0)},${r(yc)}L${r(xm)},${r(yc)}L${r(x1)},${r(yc - vh * 0.22)}" fill="none" stroke="${esc(a1)}" stroke-width="${sw(2.0)}"/>`;
      body += `<path d="M${r(xm)},${r(yc)}L${r(x1)},${r(yc + vh * 0.22)}" fill="none" stroke="${esc(a4)}" stroke-width="${sw(1.6)}" stroke-dasharray="5 3"/>`;
      body += `<polygon points="${r(xm)},${r(yc - vh * 0.06)} ${r(xm + vw * 0.045)},${r(yc)} ${r(xm)},${r(yc + vh * 0.06)} ${r(xm - vw * 0.045)},${r(yc)}" fill="${esc(pan)}" stroke="${esc(hi)}" stroke-width="${sw(1.4)}"/>`;
      body += `<circle cx="${r(x1)}" cy="${r(yc - vh * 0.22)}" r="${sw(4.5)}" fill="${esc(a1)}"/>`;
      body += `<circle cx="${r(x1)}" cy="${r(yc + vh * 0.22)}" r="${sw(4.5)}" fill="${esc(pan)}" stroke="${esc(a4)}" stroke-width="${sw(1.4)}"/>`;
    } else if (arch === "score") {
      // Multi-stave performance & acoustic cue score
      const x0 = vx + vw * 0.12, x1 = vx + vw * 0.90;
      const staves = [0.28, 0.48, 0.68];
      for (const sf of staves) {
        const sy = vy + vh * sf;
        for (let l = -1; l <= 1; l++) {
          body += `<line x1="${r(x0)}" y1="${r(sy + l * vh * 0.025)}" x2="${r(x1)}" y2="${r(sy + l * vh * 0.025)}" stroke="${esc(bdr)}" stroke-width="${sw(0.65)}" opacity=".65"/>`;
        }
      }
      body += `<circle cx="${r(x0 + (x1 - x0) * 0.22)}" cy="${r(vy + vh * 0.28)}" r="${sw(4)}" fill="${esc(a1)}"/>`;
      body += `<rect x="${r(x0 + (x1 - x0) * 0.35)}" y="${r(vy + vh * 0.455)}" width="${r((x1 - x0) * 0.24)}" height="${r(vh * 0.05)}" rx="${sw(2)}" fill="${esc(a3)}" fill-opacity=".45" stroke="${esc(a3)}" stroke-width="${sw(1.0)}"/>`;
      body += `<path d="M${r(x0 + (x1 - x0) * 0.22)},${r(vy + vh * 0.28)}Q${r(x0 + (x1 - x0) * 0.48)},${r(vy + vh * 0.78)} ${r(x0 + (x1 - x0) * 0.72)},${r(vy + vh * 0.68)}" fill="none" stroke="${esc(hi)}" stroke-width="${sw(1.3)}" stroke-dasharray="4 2"/>`;
    } else if (arch === "concordance" && world.geography.spec.units?.every(u => u.unavailable)) {
      // Scene strip and optional inset. No invented cell intensities for unmeasured text.
      const { units, inset } = world.geography.spec;
      const strip = (x, width, rows, color) => {
        const pitch = vh * 0.72 / rows;
        for (let i = 0; i < rows; i++) {
          const y = vy + vh * 0.19 + pitch * i;
          body += `<rect x="${r(x)}" y="${r(y)}" width="${r(width)}" height="${r(pitch * 0.88)}" rx="${sw(2)}" fill="${esc(pan)}" stroke="${esc(bdr)}" stroke-width="${sw(0.8)}"/>`;
          body += `<path d="M${r(x + width * 0.04)},${r(y + pitch * 0.35)}h${r(width * 0.45)}" stroke="${esc(color)}" stroke-width="${sw(2)}"/>`;
        }
      };
      strip(vx + vw * 0.04, vw * (inset ? 0.54 : 0.92), units.length, a2);
      if (inset) strip(vx + vw * 0.61, vw * 0.35, inset.events.length + 1, a1);
    } else if (arch === "concordance") {
      // Motif & lexical concordance grid with marginal histograms
      const gx = vx + vw * 0.14, gy = vy + vh * 0.28, gw = vw * 0.62, gh = vh * 0.54;
      const cw = gw / 8, ch = gh / 5;
      const cols = [a1, a3, hi, a2, a4];
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 8; col++) {
          const op = ((row * 3 + col * 5) % 7) / 9 + 0.14;
          body += `<rect x="${r(gx + col * cw + 1.5)}" y="${r(gy + row * ch + 1.5)}" width="${r(cw - 3)}" height="${r(ch - 3)}" rx="${sw(1.5)}" fill="${esc(cols[row])}" fill-opacity="${op.toFixed(2)}"/>`;
        }
        body += `<rect x="${r(gx + gw + vw * 0.025)}" y="${r(gy + row * ch + 2)}" width="${r(vw * (0.06 + ((row * 3) % 5) * 0.025))}" height="${r(ch - 4)}" rx="${sw(1.5)}" fill="${esc(cols[row])}" opacity=".7"/>`;
      }
    } else {
      // cast-hierarchy pyramid
      const cx = vx + vw * 0.38, topY = vy + vh * 0.21, botY = vy + vh * 0.87;
      const tiers = 7;
      const th = (botY - topY) / tiers;
      const cols = [hi, a2, a4, a3, trim, a1, pen];
      for (let i = 0; i < tiers; i++) {
        const f = 0.14 + (i / (tiers - 1)) * 0.48;
        const tw = vw * f;
        body += `<rect x="${r(cx - tw * 0.5)}" y="${r(topY + i * th + 1.5)}" width="${r(tw)}" height="${r(th - 3)}" rx="${sw(2)}" fill="${esc(cols[i % cols.length])}" fill-opacity=".28" stroke="${esc(cols[i % cols.length])}" stroke-width="${sw(0.9)}"/>`;
      }
      body += `<rect x="${r(vx + vw * 0.71)}" y="${r(topY)}" width="${r(vw * 0.24)}" height="${r(botY - topY)}" rx="${sw(2.5)}" fill="${esc(pan2)}" stroke="${esc(bdr)}" stroke-width="${sw(0.75)}"/>`;
    }
  } else {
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
      if (coastPath.length > 5600) coastPath = buildCoast(eps * 1.5, !survey);
      if (coastPath.length > 5600) coastPath = buildCoast(eps * 2.2, !survey);
      if (coastPath.length > 5600) coastPath = buildCoast(eps * 3.0, false);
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
      if (fd.length > 2600) fd = forests.map((p) => pathFrom(simplifyPoly(p, eps * 2.2), true)).join("");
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

    // Warm parchment vignette polish
    body += `<rect x="${r(vx)}" y="${r(vy)}" width="${r(vw)}" height="${r(vh)}" fill="url(#vig)"/>`;

    // Two-tier settlements (ringed major capitals + crisp minor pins)
    const allTowns = Object.values(world.places?.settlements || {}).filter(
      (s) => (s[5] ?? 1) <= 1.5 && s[0] >= vx && s[0] <= vx + vw && s[1] >= vy && s[1] <= vy + vh,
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

  // Subtle archival inner neatline framing on every plate card
  const inset = Math.max(2, vw * 0.012);
  body += `<rect x="${r(vx + inset)}" y="${r(vy + inset)}" width="${r(vw - inset * 2)}" height="${r(vh - inset * 2)}" fill="none" stroke="${esc(c.pen || "#312212")}" stroke-width="${sw(0.65)}" opacity=".34"/>`;

  const defTag = defs ? `<defs>${defs}</defs>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200" viewBox="${r(vx)} ${r(vy)} ${r(vw)} ${r(vh)}" preserveAspectRatio="xMidYMid slice">${defTag}${body}</svg>`;
  return compactThumbSVG(svg, chart);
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
  if (data.corpus) hash.update(JSON.stringify(data.corpus));
  if (data.tours) hash.update(JSON.stringify(require("../data/tours.json")));
  if (data.taxonomy) hash.update(JSON.stringify(require("../data/taxonomy.json")));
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
    if (!styles[chart]) styles[chart] = w.styles;
    const { styles: _s, layout: wLayout, journeys: wJourneys, ...rest } = w;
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
    ...readerCitations(data, comparisons),
    ...companions(data),
    shelfCounts: shelfCounts(data.worlds, data.reviewed === true),
    shared: { grain: data.shared.grain },
    worlds,
  };
}

// Compact v3 search index: string table, entity rows, grouped visits and optional person aliases.
// p: [worldIdx, nodeNameIdx, ...otherNameIndices]
// entityRows: [worldIdx, labelIdx, typeCode, bookIdx?]
//   typeCode: 0=Map, 1=Collection, 2=Region, 3=Book (bookTitle=label),
//             4=Traveler (routeName=label), 5=Group (routeName=label), 7=Landmark, 8=Detail,
//             9=Figure, 10=Event, 11=Diagram Stop
// groupedVisits: [worldIdx, bookIdx, routeIdx, stopIdx1, stopIdx2, ...]
// c: [atlas id, title, index into d (domains), question]. No witnesses in the search payload.
function buildCompactSearch(worlds, comparisons) {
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
        if (uniqueStops.length) {
          const gRow = [wi, bIdx, rIdx];
          for (const stop of uniqueStops) {
            gRow.push(intern(stop));
            visited.add(stop);
          }
          rawG.push(gRow);
        }
      }
    }
    const itemChart = item.geography?.chart || "land";
    const settleType =
      itemChart === "genealogy" ? 9 : itemChart === "timeline" ? 10 : itemChart === "diagram" ? 11 : 7;
    for (const name of Object.keys(item.places.settlements)) {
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
  // Frequency-sort string table deterministically so frequent references use 1-2 digit indices.
  const sorted = [...entries].sort((a, b) => b.count - a.count || a.order - b.order);
  const remap = new Int32Array(entries.length);
  const t = new Array(sorted.length);
  for (let i = 0; i < sorted.length; i++) {
    t[i] = sorted[i].s;
    remap[sorted[i].order] = i;
  }
  const r = rawR.map((row) =>
    row.length === 4 ? [row[0], remap[row[1]], row[2], remap[row[3]]] : [row[0], remap[row[1]], row[2]],
  );
  const g = rawG.map((row) => {
    const out = [row[0], remap[row[1]], remap[row[2]]];
    for (let i = 3; i < row.length; i++) out.push(remap[row[i]]);
    return out;
  });
  const p = people.map(([wi, ...idx]) => [wi, ...idx.map((i) => remap[i])]);
  const a = aliasesByRoute.map(([wi, ...idx]) => [wi, ...idx.map((i) => remap[i])]);
  const index = { v: 3, t, r, g, ...(p.length ? { p } : {}), ...(a.length ? { a } : {}) };
  if (comparisons?.atlases.length) {
    index.d = comparisons.domains;
    index.c = comparisons.atlases.map(({ id, title, domain, question }) =>
      [id, title, index.d.indexOf(domain), question]);
  }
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
  return [read("reader.css").replace("/* HEADER */", read("header.css").trimEnd()),
    read("tours.css"), read("taxonomy.css"), read("works.css"), read("volume.css")].join("\n");
}

function renderHTML(data, options = {}) {
  const shouldMinify = options.minify !== false;
  const rawScripts = loadScripts();
  const rawCss = readerCSS();
  const cmpData = hasComparisons(data) ? readComparisonsData() : null;
  const compact = deduplicateModel(data, cmpData);
  const embed = (id, html) =>
    '<script type="application/json" id="' + id + '-data">' +
    JSON.stringify(html).replaceAll("<", "\\u003c") + "</script>";
  const embedded =
    (data.corpus ? embed("works", data.corpus) : "") +
    (data.bible ? embed("bible", renderBible(undefined, data.shared.font)) : "") +
    (data.studies ? embed("studies", renderStudies(data.shared.font)) : "") +
    (data.taxonomy ? embed("taxonomy", require("../data/taxonomy.json")) : "") +
    (data.tours ? embed("tours", require("../data/tours.json")) : "") +
    (cmpData ? embed("comparisons", cmpData) : "");
  const json = JSON.stringify(compact).replaceAll("<", "\\u003c");
  const parts = {
    SYMBOLS: read("symbols.svg").trimEnd() + (data.corpus ? read("work-vignettes.svg") : ""),
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(read("icon.svg").trim()),
    FONTS: data.shared.font,
    LENSES: cmpData?.atlases.length ?? 0,
    STYLES: shouldMinify ? minifyCSS(rawCss) : rawCss,
    DATA_TAG: `<script type="application/json" id="atlas-data">${json}</script>${embedded}`,
    LOGIC: shouldMinify ? minifyJS(rawScripts) : rawScripts,
  };
  // One pass prevents template-like text inside a map from being interpreted.
  return read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC|SYMBOLS|LENSES) \*\//g,
    (_, k) => parts[k],
  );
}

function buildSite(data, dir, options = {}) {
  const shouldMinify = options.minify !== false;
  const vectorOnly = Boolean(options.vectorOnly || options.reliefTier === "none");
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  fs.mkdirSync(path.join(dir, "thumbs"), { recursive: true });
  fs.mkdirSync(path.join(dir, "fonts"), { recursive: true });

  const styles = {};
  const defLayout = pickMostCommon(data.worlds.map((w) => w.layout));
  const defJourneys = pickMostCommon(data.worlds.map((w) => w.journeys));
  const manifestWorlds = [];
  let totalEntries = 0;

  const counts = shelfCounts(data.worlds, data.reviewed === true);
  const shelfBookCounts = new Map(Object.entries(counts).map(([title, units]) =>
    [title, Object.values(units).reduce((a, b) => a + b, 0)]));
  const totalUniqueBooks = [...shelfBookCounts.values()].reduce((a, b) => a + b, 0);
  const seenShelfTitles = new Set();

  for (const w of data.worlds) {
    const chart = w.geography?.chart || "land";
    if (!styles[chart]) styles[chart] = w.styles;
    const customLayout = w.layout && JSON.stringify(w.layout) !== defLayout.json;
    const customJourneys = w.journeys && JSON.stringify(w.journeys) !== defJourneys.json;

    const bookCount = w.books.length;
    const entryCount = w.books.reduce((n, b) => n + b.routes.length, 0);
    totalEntries += entryCount;
    const isFirstInShelf = !seenShelfTitles.has(w.title);
    if (isFirstInShelf) seenShelfTitles.add(w.title);

    // Emit pure-Node SVG cover thumbnail (crisp at all DPRs).
    const thumbFile = `thumbs/${w.id}.svg`;
    fs.writeFileSync(path.join(dir, thumbFile), renderThumbSVG(w));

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
          } catch {
            hdAsset = null;
          }
          if (hdAsset && hdAsset.ext === "webp") {
            const hdFile = `relief-hd/${w.id}.webp`;
            fs.mkdirSync(path.join(dir, "relief-hd"), { recursive: true });
            fs.writeFileSync(path.join(dir, hdFile), hdAsset.bytes);
            reliefHdUrl = hdFile;
          }
        }
      }
    }

    // Per-world lazy payload holds geometry, places, passages, and books.
    const worldPayload = {
      id: w.id,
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
    fs.writeFileSync(path.join(dir, "data", w.id + ".json"), JSON.stringify(worldPayload));

    const regionNames = Object.keys(w.places.regions);
    manifestWorlds.push({
      id: w.id,
      name: w.name,
      title: w.title,
      author: w.author,
      category: w.category,
      preview: w.preview,
      chart,
      ...(w.geography?.archetype ? { archetype: w.geography.archetype } : {}),
      ...(w.geography?.preferDark ? { preferDark: true } : {}),
      survey: Boolean(w.geography?.survey),
      ...(w.geography?.orbits?.length ? { orbital: true } : {}),
      hasLevels: Boolean(w.geography?.levels?.levels?.length),
      allLevels: Boolean(w.geography?.allLevels),
      ...(w.geography?.note ? { note: w.geography.note } : {}),
      regions: regionNames,
      _bookCount: bookCount,
      ...(isFirstInShelf ? { _shelfBooks: shelfBookCounts.get(w.title) || 0 } : {}),
      _entryCount: entryCount,
      _regionCount: regionNames.length,
      _series: [...new Set(w.books.map((b) => b.series))],
      _thumbUrl: thumbFile,
      _url: `data/${w.id}.json`,
      ...(reliefUrl ? { _reliefUrl: reliefUrl } : {}),
      ...(reliefHdUrl ? { _reliefHdUrl: reliefHdUrl } : {}),
    });
  }

  const cmpData = hasComparisons(data) ? readComparisonsData() : null;
  if (cmpData) {
    fs.writeFileSync(path.join(dir, "data", "comparisons.json"), JSON.stringify(cmpData));
  }
  // Load only the work index for the library. Each subject carries its own
  // records and source tables. Larger companion readings are optional.
  const workAssets = [];
  if (data.corpus) {
    fs.mkdirSync(path.join(dir, "data/works"), { recursive: true });
    const put = (file, content) => {
      fs.writeFileSync(path.join(dir, file), content);
      workAssets.push(file);
    };
    if (data.corpus.land) put("data/work-land.json", JSON.stringify(data.corpus.land));
    fs.writeFileSync(path.join(dir, "data/works.json"), JSON.stringify(data.corpus.index));
    fs.writeFileSync(path.join(dir, "work-vignettes.svg"), read("work-vignettes.svg"));
    for (const [id, body] of Object.entries(data.corpus.sections))
      put("data/works/" + id + ".json", JSON.stringify(body));
    for (const [id, html] of Object.entries(data.corpus.studies))
      put("data/works/" + id + ".html", html);
  }
  if (data.taxonomy) {
    fs.copyFileSync(path.join(__dirname, "../data/taxonomy.json"), path.join(dir, "data", "taxonomy.json"));
  }
  if (data.tours) {
    fs.copyFileSync(path.join(__dirname, "../data/tours.json"), path.join(dir, "data", "tours.json"));
  }
  fs.writeFileSync(path.join(dir, "data", "search.json"), JSON.stringify(buildCompactSearch(data.worlds, cmpData)));
  fs.writeFileSync(
    path.join(dir, "data", "manifest.json"),
    JSON.stringify({
      title: data.title,
      subtitle: data.subtitle,
      sizes: data.sizes,
      styles,
      ...(defLayout.obj ? { layout: defLayout.obj } : {}),
      ...(defJourneys.obj ? { journeys: defJourneys.obj } : {}),
      ...readerCitations(data, cmpData),
      ...companions(data),
      shelfCounts: counts,
      stats: { books: totalUniqueBooks, sheets: data.worlds.length, entries: totalEntries },
      _searchUrl: "data/search.json",
      ...(data.corpus ? { _worksUrl: "data/works.json", workCount: data.corpus.index.entries.length } : {}),
      ...(data.tours ? { _toursUrl: "data/tours.json" } : {}),
      ...(data.taxonomy ? { _taxonomyUrl: "data/taxonomy.json" } : {}),
      ...(cmpData ? { _comparisonsUrl: "data/comparisons.json" } : {}),
      _pwa: true,
      worlds: manifestWorlds,
    }),
  );

  // External cacheable fonts (fonts/Bold.woff2, SemiBoldItalic.woff2, OFL.txt, fonts.css).
  for (const f of fontFiles()) {
    fs.writeFileSync(path.join(dir, "fonts", f.name), f.bytes);
  }
  // URLs inside fonts/fonts.css resolve relative to fonts/, so baseUrl is "".
  fs.writeFileSync(path.join(dir, "fonts", "fonts.css"), fontsCSS({ baseUrl: "" }));

  const rawCss = readerCSS();
  const rawJs = loadScripts();
  fs.writeFileSync(path.join(dir, "app.css"), shouldMinify ? minifyCSS(rawCss) : rawCss);
  fs.writeFileSync(path.join(dir, "app.js"), shouldMinify ? minifyJS(rawJs) : rawJs);

  // PWA icon & web app manifest.
  const iconSvg = read("icon.svg").trim();
  fs.writeFileSync(path.join(dir, "icon.svg"), iconSvg + "\n");
  fs.writeFileSync(
    path.join(dir, "manifest.webmanifest"),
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
          {
            src: "icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      null,
      2,
    ) + "\n",
  );

  const parts = {
    SYMBOLS: read("symbols.svg").trimEnd(),
    TITLE: esc(data.title),
    SUBTITLE: esc(data.subtitle),
    ICON: encodeURIComponent(iconSvg),
    FONTS: "",
    LENSES: cmpData?.atlases.length ?? 0,
    STYLES: "",
    DATA_TAG: "",
    LOGIC: "",
  };
  let html = read("index.html").replace(
    /\/\* (TITLE|SUBTITLE|ICON|FONTS|STYLES|DATA_TAG|LOGIC|SYMBOLS|LENSES) \*\//g,
    (_, k) => parts[k],
  );
  html = html
    .replace(
      '<style id="atlas-fonts"></style>',
      '<link rel="manifest" href="manifest.webmanifest">\n<link rel="stylesheet" href="fonts/fonts.css">',
    )
    .replace("<style></style>", '<link rel="stylesheet" href="app.css">')
    .replace("<script></script>", '<script defer src="app.js"></script>');
  fs.writeFileSync(path.join(dir, "index.html"), html);

  if (data.bible) fs.writeFileSync(path.join(dir, "bible.html"), renderBible(undefined, data.shared.font));
  if (data.studies) fs.writeFileSync(path.join(dir, "studies.html"), renderStudies(data.shared.font));

  // Keep lazy payloads and positional indexes in the same generation. Only
  // shell files install eagerly. Explicit atlas saves include all reading
  // assets, with print-resolution relief reserved for individual sheet saves.
  const shell = [
    "app.css",
    "app.js",
    "data/manifest.json",
    "fonts/Bold.woff2",
    "fonts/SemiBoldItalic.woff2",
    "fonts/fonts.css",
    "icon.svg",
    "index.html",
    "manifest.webmanifest",
  ];
  if (cmpData) shell.push("data/comparisons.json");
  if (data.corpus) shell.push("data/works.json", "work-vignettes.svg");
  const files = [...shell, "data/search.json", ...workAssets];
  if (data.taxonomy) files.push("data/taxonomy.json");
  if (data.tours) files.push("data/tours.json");
  if (data.bible) files.push("bible.html");
  if (data.studies) files.push("studies.html");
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
  readerCitations,
  companions,
  renderHTML,
  buildSite,
  build,
  renderThumbSVG,
  buildCompactSearch,
  minifyCSS,
  minifyJS,
  loadScripts,
};
