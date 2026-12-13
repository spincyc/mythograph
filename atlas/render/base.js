const AtlasBase = (() => {
  const world = [0, 0, 1400, 960];
  const esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const round = (v) => Math.round(v * 10) / 10;
  const coords = (p) => p.map(round).join(",");
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
  const group = (attrs, content) => `<g ${attrs}>${content}</g>`;
  const move = (x, y) => `transform="translate(${round(x)} ${round(y)})"`;
  const use = (id, x = 0, y = 0, s = 1, attrs = "") =>
    `<use href="#${id}" transform="translate(${round(x)} ${round(y)}) scale(${s.toFixed(2)})" ${attrs}/>`;
  const circle = (x, y, r, attrs = "") => `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
  const text = (t, x, y, size, attrs = "") =>
    `<text x="${round(x)}" y="${round(y)}" font-size="${size}" ${attrs}>${esc(t)}</text>`;
  const rect = (x, y, w, h, attrs = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  function random(seed) {
    return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  }
  function svg(body, box, font, size = 8400, title = "") {
    const [, , w, h] = box,
      scale = size / Math.max(w, h);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(w * scale))}" height="${Math.max(1, Math.round(h * scale))}" viewBox="${box.join(" ")}">
      <title>${esc(title)}</title><style>${esc(font)}</style>${body}</svg>`;
  }

  return { world, esc, round, coords, repeat, path, group, move, use, circle, text, rect, random, svg };
})();
if (typeof module !== "undefined") module.exports = AtlasBase;
