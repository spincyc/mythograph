// Shared by the compiler and the reader. Frame the figures that source-figure
// draws, and give each entry an address that survives edits around it.
(() => {
  "use strict";
  const special = typeof module !== "undefined" && module.exports ? require("./source-figure") : _MR.sourceFigure;
  const titles = { power: "Who holds power", lives: "War and home", feud: "Killings and silver", war: "Eighteen days", house: "House of Kuru" };
  const names = Object.fromEntries(Object.keys(special.rows).map(v =>
    [v, titles[v] || v[0].toUpperCase() + v.slice(1).replaceAll("-", " ")]));

  // Inserting an unrelated row or editing its note leaves links intact.
  function address(rows) {
    const used = new Set();
    for (const row of rows) {
      let hash = 2166136261;
      const value = row.event || (row.sheet
        ? JSON.stringify([row.sheet, row.meta, row.label]) : JSON.stringify([row.meta, row.label]));
      for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
      const key = (hash >>> 0).toString(36);
      let i = 0;
      row.key = key;
      while (used.has(row.key)) row.key = key + "-" + (++i);
      used.add(row.key);
    }
    return rows;
  }
  const tables = aid => Object.fromEntries(Object.keys(special.rows).filter(view => aid[view])
    .map(view => [view, address(special.rows[view](aid[view]))]));

  const pine = "#163f3b", teal = "#206b62", copper = "#a24226", rule = "#bdcabb", light = "#f9f6ed";
  const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
  const path = (d, ink = rule, width = 1, more = "") =>
    `<path d="${d}" stroke="${ink}" stroke-width="${width}" fill="none" ${more}/>`;
  const rect = (x, y, w, h, fill, stroke = "none", r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" rx="${r}"/>`;
  const dot = (x, y, r, fill, stroke = "none") =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  function text(x, y, value, size = 14, color = pine, width = 500, align = "start", bold = false, serif = false) {
    const weight = bold ? 700 : 400;
    let s = "", length = 0;
    for (const ch of String(value)) {
      length += size * (/[.,!ilt :’·]/.test(ch) ? .34 : /[MW@]|[^\x00-\u036f]/.test(ch) ? .96 : .66);
      if (length > width - size) { s += "…"; break; }
      s += ch;
    }
    return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${align}" font-family="${serif ? "Georgia,serif" : "system-ui,sans-serif"}">${esc(s)}</text>`;
  }
  const mid = (x, y, value, size, ink, w, bold) => text(x, y, value, size, ink, w, "middle", bold);
  function hit(view, rows, i, content, selected) {
    const { meta, label } = rows[i];
    const desc = esc(meta + " · " + label);
    return `<g data-view="${view}" data-point="${i}" role="button" tabindex="${selected ? 0 : -1}" aria-label="${desc}" aria-pressed="${selected}"><title>${desc}</title>${content}</g>`;
  }
  const kit = { path, rect, dot, text, mid, hit, esc, ink: { pine, teal, copper, rule, light } };

  function figure(work, data, view, i, { small = false } = {}) {
    const w = small ? 358 : 730, rows = data[view];
    const { h, ink, legend } = special.draw[view](kit, { view, rows, i, w, small, aid: work.aid });
    const title = work.title + " · " + names[view];
    const desc = [rows[i].meta, rows[i].label, rows[i].detail, work.aid.limit,
      ...rows[i].refs.map(n => work.aid.sources[n - 1].join(" · "))].join(" — ");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + 80}" viewBox="0 0 ${w} ${h + 80}" role="group" aria-label="${esc(title)}">` +
      `<title>${esc(title)}</title><desc>${esc(desc)}</desc>` + rect(0, 0, w, h + 80, light) +
      // A phone has room for one name. The page already gives the title.
      text(15, 25, small && title.length > 23 ? names[view] : title, 16, pine, w - 111, "start", true, true) +
      text(w - 15, 25, (i + 1) + " / " + rows.length, 12, copper, 98, "end", true) +
      `<svg x="0" y="40" width="${w}" height="${h}" overflow="hidden">${ink}</svg>` +
      path(`M15 ${h + 42}H${w - 15}`, rule) + mid(w / 2, h + 66, legend, small ? 11 : 13, teal, w - 15, true) + "</svg>";
  }
  // Begin where the figure says most: for power, the season's hardest fall,
  // with a death before an arrest.
  function opening(aid, view, rows) {
    if (view !== "power") return 0;
    const fall = how => rows.findIndex(r => r.until === aid.power.part && r.how === how);
    return Math.max(0, fall("killed") < 0 ? fall("jailed") : fall("killed"));
  }
  // Consecutive alternative names (A/B/C) must not look like a file path
  // to the citation guard. Keep separators typographic in the public note.
  const locator = (view, row) => (names[view] + " · " + row.meta + " · " + row.label).replaceAll("/", "∕");
  // Every figure of one work, ready to draw, from the record of its entry.
  const plates = ({ figures, works }, id) => figures.map(({ view, parts, aid }) => {
    const work = { id, ...works[id], aid: { ...aid, [view]: { ...aid[view], part: parts[id] } } };
    return { view, work, data: tables(work.aid) };
  });
  const volume = { tables, address, names, figure, opening, locator, plates };
  if (typeof _MR !== "undefined") _MR.volume = volume;
  if (typeof module !== "undefined" && module.exports) module.exports = volume;
})();
