function drawBibleMap(box, terrain, places, route, focus, esc) {
  // Local equirectangular projection. Inland water and shorelines are modern
  // geographical context, with no ancient borders or historic shoreline claims.
  const width = Math.max(310, box.clientWidth);
  const height = Math.round(width / (window.innerWidth <= 800 ? 1.12 : 1.5));
  const project = ([x, y]) => [x * 0.834, -y];
  const point = (p) => project(p.at);
  const frame = route?.length ? route.filter(Boolean) : places.filter((p) => p.at);
  if (focus?.at) frame.push(focus);
  const points = frame.map(point);
  if (!points.length) points.push(project([25, 25]), project([48, 40]));
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const fitted = Math.min(
    (width * 0.71) / Math.max(0.8, Math.max(...xs) - Math.min(...xs)),
    (height * 0.74) / Math.max(0.8, Math.max(...ys) - Math.min(...ys)),
  );
  let x = cx,
    y = cy,
    scale = fitted;
  const path = (lines, close) => lines.map((line) => "M" + line.join(" ") + close).join("");
  terrain.ink ??= `<path fill="#efe6cc" stroke="#76958c" stroke-width=".85" vector-effect="non-scaling-stroke" d="${path(terrain.land, "Z")}"/>
    <path fill="#cae3e0" stroke="#91b7b2" stroke-width=".6" vector-effect="non-scaling-stroke" d="${path(terrain.lakes, "Z")}"/>
    <path fill="none" stroke="#86b6b3" stroke-width="1" vector-effect="non-scaling-stroke" d="${path(terrain.rivers, "")}"/>`;
  box.innerHTML = `<svg role="img" aria-label="Map of places. Use the controls and list below to explore." viewBox="0 0 ${width} ${height}">
    <g class="earth">${terrain.ink}</g><g class="marks"></g></svg>
    <div class="tools"><button class="tool" data-zoom="1.75" title="Zoom in">+</button><button class="tool" data-zoom=".57" title="Zoom out">−</button><button class="tool" data-zoom="0">Fit</button></div>`;
  const svg = box.querySelector("svg");
  const earth = svg.querySelector(".earth");
  const marks = svg.querySelector(".marks");
  const seen = new Set();
  const sorted = [focus, ...(route || []), ...places].filter((p) => {
    if (!p?.at || seen.has(p)) return false;
    seen.add(p);
    return true;
  });
  function redraw() {
    const left = width / 2 - x * scale,
      top = height / 2 - y * scale;
    const pos = (p) => {
      const [a, b] = point(p);
      return [left + a * scale, top + b * scale];
    };
    earth.setAttribute("transform", `translate(${left} ${top}) scale(${scale * 0.834} ${-scale})`);
    let ink = "";
    const drawn = new Set();
    for (let i = 1; i < (route?.length || 0); i++) {
      if (!route[i - 1] || !route[i]) continue;
      const [a, b] = pos(route[i - 1]),
        [c, d] = pos(route[i]);
      if (a === c && b === d) continue;
      const pair = [a, b, c, d].join(",");
      if (drawn.has(pair)) continue;
      drawn.add(pair);
      const reverse = route.some((p, j) => p === route[i] && route[j + 1] === route[i - 1]);
      if (reverse) drawn.add([c, d, a, b].join(","));
      ink += `<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="#984526" stroke-width="2" stroke-dasharray="5 3"/>`;
      if (Math.hypot(a - c, b - d) > 32) {
        const arrow = (t, angle) =>
          `<path transform="translate(${a + (c - a) * t} ${b + (d - b) * t}) rotate(${angle + (Math.atan2(d - b, c - a) * 180) / Math.PI})" d="M-5-4L4 0L-5 4Z" fill="#984526"/>`;
        ink += reverse ? arrow(0.32, 180) + arrow(0.68, 0) : arrow(0.5, 0);
      }
    }
    const boxes = [
      [0, 0, 142, 48],
      [0, height - 22, 95, height],
    ];
    const meets = (a, b, c, d) => boxes.some(([e, f, g, h]) => c > e && a < g && b < h && d > f);
    const pins = [];
    for (const p of sorted) {
      const [a, b] = pos(p);
      if (a < 0 || b < 0 || a > width || b > height) continue;
      const selected = p === focus;
      const current = selected || route?.includes(p);
      const rad = selected ? 6 : current ? 4.3 : 3;
      if (!current && meets(a - rad, b - rad, a + rad, b + rad)) continue;
      boxes.push([a - rad - 2, b - rad - 2, a + rad + 2, b + rad + 2]);
      pins.push({ p, a, b, selected, current, rad });
    }
    let labels = "";
    const context = document.createElement("canvas").getContext("2d");
    context.font = "600 12px system-ui";
    for (const { p, a, b, current, selected } of pins) {
      if (route?.length && !current) continue;

      const name =
        p.key === "Antioch@Act.13.14-2Ti"
          ? "Antioch, Pisidia"
          : p.key === "Antioch@Act.6.5-Gal"
            ? "Antioch, Syria"
            : p.name;
      const w = context.measureText(name).width;
      const options = [
        [a + 13, b + 4],
        [a - 13 - w, b + 4],
        [a - w / 2, b - 15],
        [a - w / 2, b + 24],
      ];
      const centered = Math.max(8, Math.min(width - 8 - w, a - w / 2));
      options.push(
        [centered, b - 16],
        [centered, b + 26],
        [a + 12, b - 11],
        [a - 12 - w, b - 11],
        [a + 12, b + 20],
        [a - 12 - w, b + 20],
      );
      const valid = ([u, v]) =>
        u >= 4 && v > 12 && u + w < width - 4 && v < height - 3 && !meets(u - 3, v - 13, u + w + 3, v + 5);
      let slot = options.find(valid);
      if (!slot && current) {
        slot = [38, -30, 55, -49].map((d) => [centered, b + d]).find(valid);
        if (slot)
          ink += `<path stroke="#80573d" stroke-width="1" d="M${a} ${b}L${Math.max(slot[0], Math.min(a, slot[0] + w))} ${slot[1] - 4}"/>`;
      }
      if (!slot) continue;
      const [u, v] = slot;
      boxes.push([u - 3, v - 13, u + w + 3, v + 5]);
      labels += `<text x="${u}" y="${v}" font-size="12" font-weight="600" stroke="#fff9e9" stroke-width="3" stroke-linejoin="round" paint-order="stroke" fill="${selected ? "#862c19" : "#163a3b"}" data-place="${p.id}" style="cursor:pointer">${esc(name)}</text>`;
    }
    for (const { p, a, b, selected, current, rad } of pins.reverse()) {
      ink += `<g data-place="${p.id}"><title>${esc(p.name)}</title><circle cx="${a}" cy="${b}" r="10" fill="transparent"/>
        <circle cx="${a}" cy="${b}" r="${rad}" stroke="#fff9ed" stroke-width="1.2" fill="${selected ? "#8d2618" : current ? "#af6630" : "#255f61"}"/></g>`;
    }
    const km = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2000].filter((n) => (n * scale) / 111 <= 72).at(-1);
    if (km)
      ink += `<g transform="translate(13 ${height - 9})"><path d="M0 -4V0H${(km * scale) / 111}V-4" stroke="#335353" fill="none"/><text font-size="10" y="-6" fill="#153b3c" stroke="#fff8" stroke-width="2" paint-order="stroke">≈ ${km} km</text></g>`;
    marks.innerHTML = ink + labels;
  }
  box.querySelector(".tools").onclick = (e) => {
    if (e.target.dataset.zoom == null) return;
    const k = +e.target.dataset.zoom;
    if (k) scale = Math.min(3000, Math.max(2, scale * k));
    else {
      x = cx;
      y = cy;
      scale = fitted;
    }
    redraw();
  };
  let start = null;
  let moved = false;
  svg.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    moved = false;
    start = [e.clientX, e.clientY, x, y];
  };
  svg.onpointermove = (e) => {
    if (!start || !e.isPrimary || !e.buttons) return;
    const dx = e.clientX - start[0],
      dy = e.clientY - start[1];
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    svg.setPointerCapture(e.pointerId);
    x = start[2] - dx / scale;
    y = start[3] - dy / scale;
    redraw();
  };
  svg.onpointerup = svg.onpointercancel = () => {
    start = null;
  };
  svg.onclick = (e) => {
    if (moved) e.stopPropagation();
  };
  redraw();
}
