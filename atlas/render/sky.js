const AtlasSky = ((base) => {
  const { circle, group, path, random, rect, repeat, use, world } = base;

  // The chart uses a projected galactic grid. Neither its grid nor its arms
  // supply distances or travel times. All styles share the same system centres.
  function galaxy(c, geo) {
    const [x, y] = geo.core,
      rand = random(4272);
    const { cloud, dark, dust, layers, sky } = c;
    const stops = (id, color) =>
      `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity=".7"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
    const defs =
      "<defs>" +
      stops("cloud", cloud) +
      stops("core", c.core) +
      circle(0, 0, 36, 'id="haze" fill="url(#cloud)"') +
      circle(0, 0, 0.72, `id="dust" fill="${dust}"`) +
      "</defs>";
    const grid = group(
      `stroke="${dust}" stroke-width=".55" opacity=".26" fill="none"`,
      repeat(15, (i) => circle(x, y, 65 * (i + 1), 'stroke-dasharray="1.5 4"')) +
        repeat(24, (i) => path(`M${x} ${y}v1700`, `transform="rotate(${i * 15} ${x} ${y})"`)),
    );
    // Consume the same sequence before the arms, even when scatter is hidden.
    const scattered = group(
      `opacity="${dark ? 0.7 : 0.4}"`,
      repeat(2200, () => use("dust", rand() * 1400, rand() * 960, 0.12 + rand() ** 3 * 1.08)),
    );
    const normal = () => rand() + rand() + rand() + rand() - 2;
    let shine = "",
      field = "";
    for (const arm of geo.arms) {
      for (let i = 1; i < arm.length; i++) {
        const [a, b] = arm[i - 1],
          [u, v] = arm[i],
          len = Math.hypot(u - a, v - b);
        for (let j = 0; j < len; j += 12) {
          shine += use(
            "haze",
            a + (j / len) * (u - a) + normal() * 11,
            b + (j / len) * (v - b) + normal() * 11,
            0.88 + rand() * 1.35,
          );
        }
        for (let j = 0; j < len; j += 0.72) {
          const spread = 11 + rand() * 47;
          field += use(
            "dust",
            a + (j / len) * (u - a) + normal() * spread,
            b + (j / len) * (v - b) + normal() * spread,
            0.13 + rand() ** 2 * 1.18,
          );
        }
      }
    }
    const disk =
      circle(x, y, 164, 'fill="url(#core)"') +
      circle(x, y, 43, 'fill="url(#core)"') +
      circle(x, y, 17, `stroke="${c.pen}" fill="none" stroke-width=".7"`) +
      circle(x, y, 9, `fill="${sky}"`);
    return (
      defs +
      rect(...world, `fill="${sky}"`) +
      (layers.grid ? grid : "") +
      (layers.scatter ? scattered : "") +
      (layers.clouds ? group(`opacity="${dark ? 0.11 : 0.13}"`, shine) : "") +
      (layers.arms ? group(`opacity="${c.ink ? 0.32 : 0.57}"`, field) : "") +
      (layers.core ? disk : "") +
      (layers.frame
        ? rect(11, 11, 1378, 938, `stroke="${c.pen}" stroke-width=".8" opacity=".65" fill="none"`)
        : "")
    );
  }

  return galaxy;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasSky;
