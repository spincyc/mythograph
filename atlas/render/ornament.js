const AtlasOrnament = ((base) => {
  const { circle, group, move, path, rect, repeat, text } = base;

  function compass(c, [cx, cy]) {
    const star = repeat(16, (i) => {
      const n = i % 4 === 0 ? 62 : i % 2 === 0 ? 43 : 28,
        a = i % 2 === 0 ? 7 : 3;
      return group(
        `transform="rotate(${22.5 * i})" stroke-width=".75"`,
        path(`M0,-${n}L${a},-9L0,0L-${a},-9Z`, `fill="${c.paper}"`) +
          path(`M0,-${n}L${a},-9L0,0Z`, `fill="${i % 4 === 0 ? c.pen : c.trim}"`),
      );
    });
    const rose =
      group(
        `stroke="${c.pen}" fill="none"`,
        circle(0, 0, 48, 'stroke-width=".65"') +
          circle(0, 0, 44, `fill="${c.paper}" stroke-width="1.5"`) +
          circle(0, 0, 37, 'stroke-width=".55"') +
          repeat(64, (i) =>
            path(
              `M0,-${i % 4 ? 42 : 44}V-37`,
              `transform="rotate(${(i * 360) / 64})" stroke-width="${i % 4 ? ".55" : "1.2"}"`,
            ),
          ) +
          star +
          circle(0, 0, 9, `fill="${c.paper}"`) +
          circle(0, 0, 5, `fill="${c.trim}"`),
      ) +
      text("N", 0, -66, 18) +
      text("S", 0, 78, 16) +
      text("W", -73, 5, 16) +
      text("E", 73, 5, 16);
    if (c.modern)
      return group(
        move(cx, cy),
        path("M-10,32L0,-29L10,32L0,24Z") + path("M0,-24V22L8,29Z", 'fill="white"') + text("N", 0, -34, 13),
      );
    return group(move(cx, cy), rose);
  }
  function cartouche(c, data) {
    const { compass: rose, cartouche: xy } = data.geography;
    const ink = `stroke="${c.pen}" fill="none"`,
      gold = `stroke="${c.trim}" fill="none"`;
    const frame =
      rect(7, 7, 1386, 946, `stroke-width="2" ${ink}`) + rect(12, 12, 1376, 936, `stroke-width=".8" ${ink}`);
    const corners = repeat(4, (i) =>
      group(
        `transform="translate(${i % 2 ? 1388 : 12} ${i < 2 ? 12 : 948}) scale(${i % 2 ? -1 : 1} ${i < 2 ? 1 : -1})"`,
        path("M0 46Q0 20 24 24Q20 0 46 0M0 24L24 0M0 12L12 0", gold) +
          path("M5 5L16 10L10 16Z", `fill="${c.trim}"`) +
          circle(23, 23, 3),
      ),
    );
    const ornament =
      path("M-131 0H-15L0 -6L15 0H131M-55 0Q-21 0 -18 6Q-13 12 0 0Q13 12 18 6Q21 0 55 0", ink) +
      circle(0, 0, 3) +
      circle(-131, 0, 2) +
      circle(131, 0, 2);
    const name = data.name.replace(/^The /, "");
    const block =
      c.layers.cartouche && xy
        ? group(
            move(...xy),
            text(data.name.startsWith("The ") ? "T H E" : "", 0, -24, 14) +
              text(
                c.modern ? name.toUpperCase() : name,
                0,
                25,
                Math.min(c.modern ? 32 : 49, Math.round((c.modern ? 510 : 710) / name.length)),
              ) +
              group(move(0, 49), ornament) +
              text(data.title.toUpperCase(), 0, 82, 12, 'letter-spacing="2.2"') +
              text(data.author, 0, 105, 16, 'font-style="italic"'),
          )
        : "";
    return (
      (c.layers.compass && rose ? compass(c, rose) : "") + block + (c.layers.frame ? frame + corners : "")
    );
  }

  return cartouche;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasOrnament;
