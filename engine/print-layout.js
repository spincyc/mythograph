// Landscape compositions from research/craft/print-editions and craft-v2/print-export-spec.
// Width, height, outer margin, gutter, title height, footer height, legend width (mm).
const formats = {
  A3: [420, 297, 12, 5, 20, 20, 59],
  A2: [594, 420, 16, 6, 26, 24, 80],
  A1: [841, 594, 22, 8, 34, 30, 112],
  "24x36": [914.4, 609.6, 23, 9, 36, 32, 128],
};

function formatId(format) {
  const id = typeof format === "string" && format.trim().toUpperCase().replace(/^24\s*[X×]\s*36["″]?$/, "24x36");
  if (!Object.hasOwn(formats, id)) throw new RangeError("Unknown print format " + format);
  return id;
}

const points = mm => mm * 72 / 25.4;

// Coordinates are trim-relative mm, y down. Only PDF boxes use lower-left media points.
function pressGeometry(width, height, bleedMm) {
  const allowance = 10, offset = 5, end = offset + 4;
  if (!Number.isFinite(bleedMm) || bleedMm < 0 || bleedMm >= offset) {
    throw new RangeError("Bleed must be nonnegative and clear of the crop marks");
  }
  const box = extra => [
    allowance - extra, allowance - extra, allowance + width + extra, allowance + height + extra,
  ].map(points);
  const marksMm = [];
  for (const [x, dx] of [[0, -1], [width, 1]]) {
    for (const [y, dy] of [[0, -1], [height, 1]]) {
      marksMm.push([x + dx * offset, y, x + dx * end, y], [x, y + dy * offset, x, y + dy * end]);
    }
  }
  return {
    bleedMm, markStrokeMm: 0.18, marksMm,
    svgMedia: [-allowance, -allowance, width + 2 * allowance, height + 2 * allowance],
    pdfPressPt: { MediaBox: box(allowance), CropBox: box(allowance), TrimBox: box(0), BleedBox: box(bleedMm) },
    pdfReaderPt: [0, 0, points(width), points(height)],
  };
}

// Scene and layout rectangles are [x, y, width, height]. Multiply scene coordinates
// by mmPerSceneUnit then add translateMm, including for a nonzero crop origin.
function printLayout(format, { scene = [0, 0, 1400, 960], bleedMm = 3 } = {}) {
  const id = formatId(format);
  const [width, height, margin, gap, title, footer, legend] = formats[id];
  const [x, y, w, h] = scene;
  if (scene.length !== 4 || ![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) {
    throw new RangeError("Expected a finite scene rectangle with positive dimensions");
  }
  const inner = width - 2 * margin;
  const top = margin + title + gap;
  const plotWidth = inner - legend - gap;
  const plotHeight = height - 2 * margin - title - footer - 2 * gap;
  const scale = Math.min(plotWidth / w, plotHeight / h);
  if (![scale, x * scale, y * scale].every(Number.isFinite)) throw new RangeError("Invalid scene transform");
  const left = margin + (plotWidth - w * scale) / 2;
  const artTop = top + (plotHeight - h * scale) / 2;
  const pointsPerSceneUnit = points(scale);
  return {
    id, trimMm: [width, height], marginMm: margin, gapMm: gap,
    layoutMm: {
      title: [margin, margin, inner, title],
      plot: [margin, top, plotWidth, plotHeight],
      legend: [margin + plotWidth + gap, top, legend, plotHeight],
      footer: [margin, height - margin - footer, inner, footer],
      art: [left, artTop, w * scale, h * scale],
    },
    mmPerSceneUnit: scale, translateMm: [left - x * scale, artTop - y * scale],
    pointsPerSceneUnit, minimum12ptSceneUnits: 12 / pointsPerSceneUnit,
    ...pressGeometry(width, height, bleedMm),
  };
}

// Keep the exact threshold for comparisons. Round up only when recommending a size.
function checkTypeSize({ pointsPerSceneUnit }, sceneUnits, minimumPt = 12) {
  if (![pointsPerSceneUnit, sceneUnits, minimumPt].every(n => Number.isFinite(n) && n > 0)) {
    throw new RangeError("Expected positive type size, scale and minimum");
  }
  const minimumSceneUnits = minimumPt / pointsPerSceneUnit;
  return { sizePt: sceneUnits * pointsPerSceneUnit, minimumSceneUnits, belowMinimum: sceneUnits < minimumSceneUnits };
}

// Split the trim-only master. Crops share a strip, retained rectangles meet at
// its midpoint. Derive each cut from the master to avoid accumulating rounding.
function posterTiles(format, paper = "A3", overlap = 12) {
  const [width, height] = formats[formatId(format)];
  const stock = paper === "A3" ? formats.A3.slice(0, 2) : paper === "Letter" ? [279.4, 215.9] : null;
  if (!stock) throw new RangeError("Expected A3 or Letter tile paper");
  const marginAtLeast = 12;
  if (!Number.isFinite(overlap) || overlap <= 0 || overlap >= (stock[1] - 2 * marginAtLeast) / 2) {
    throw new RangeError("Overlap must be positive and less than half the usable paper span");
  }
  function axis(span, sheet) {
    const count = Math.ceil((span - overlap) / (sheet - 2 * marginAtLeast - overlap));
    const step = (span - overlap) / count;
    const cut = i => i === 0 ? 0 : i === count ? span : i * step + overlap / 2;
    return { count, step, crop: step + overlap, cut };
  }
  const x = axis(width, stock[0]), y = axis(height, stock[1]);
  const number = i => String(i + 1).padStart(2, "0");
  const id = (r, c) => "R" + number(r) + "C" + number(c);
  const tiles = [];
  for (let r = 0; r < y.count; r++) {
    for (let c = 0; c < x.count; c++) {
      const neighbors = {};
      if (r > 0) neighbors.N = id(r - 1, c);
      if (r + 1 < y.count) neighbors.S = id(r + 1, c);
      if (c > 0) neighbors.W = id(r, c - 1);
      if (c + 1 < x.count) neighbors.E = id(r, c + 1);
      tiles.push({
        id: id(r, c), neighbors,
        crop: [c * x.step, r * y.step, x.crop, y.crop],
        retain: [x.cut(c), y.cut(r), x.cut(c + 1) - x.cut(c), y.cut(r + 1) - y.cut(r)],
      });
    }
  }
  return {
    paper: stock, grid: [x.count, y.count], count: tiles.length, marginAtLeast, overlap,
    placeCropAt: [(stock[0] - x.crop) / 2, (stock[1] - y.crop) / 2], tiles,
  };
}

// The smallest name at rest is 11 units. At zoom z that name may be
// redrawn at 11 / z. Choose a whole level of the planned drawing, keeping
// the entire scene on the sheet. The glass is for the reader.
function printDepth(page, depth) {
  const ceiling = checkTypeSize(page, 11, 6).sizePt / 6;
  return Math.max(1, ...depth.map(row => row.from).filter(z => z <= ceiling));
}

module.exports = { printLayout, posterTiles, checkTypeSize, printDepth };
