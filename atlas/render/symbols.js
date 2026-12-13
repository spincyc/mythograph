const AtlasSymbols = ((base) => {
  const { circle, group, path, repeat, round } = base;

  function longship(c) {
    const hull = path(
      "M-58 -14Q-57 -28 -64 -26Q-64 -32 -58 -33Q-47 -35 -50 -16Q-40 -2 0 -3Q38 -3 55 -21Q55 -32 61 -25Q61 -22 58 -23Q57 0 34 11L-34 11Q-50 7 -58 -14Z",
      `fill="${c.trim}"`,
    );
    const sail =
      path("M-31 -67Q4 -60 23 -65Q40 -39 27 -18Q5 -9 -34 -17Q-17 -41 -31 -67Z", `fill="${c.paper}"`) +
      path(
        "M-23 -65Q-10 -38 -26 -16L-18 -15Q-3 -33 -15 -64ZM-6 -64Q6 -34 -9 -14H0Q13 -32 2 -64ZM12 -64Q24 -37 9 -14L17 -16Q32 -38 19 -64Z",
        `fill="${c.trim}" stroke="none"`,
      );
    return group(
      `stroke="${c.pen}" fill="none" stroke-width="1.1" stroke-linejoin="round"`,
      path("M-52 -14L0 -72L50 -16M0 -76V0M-35 -68L28 -65M-33 -17L-52 -10M28 -18L46 -10") +
        path("M0 -76Q15 -84 24 -74L34 -73Q24 -68 14 -71L0 -69Z", `fill="${c.trim}"`) +
        sail +
        hull +
        path("M-50 -9Q-43 9 32 6L47 -4", `stroke="${c.paper}" stroke-width=".65"`) +
        repeat(
          11,
          (i) =>
            circle(i * 7 - 35, round(-1 - Math.abs(5 - i) * 0.8), 3.2, `fill="${i % 2 ? c.paper : c.trim}"`) +
            circle(i * 7 - 35, round(-1 - Math.abs(5 - i) * 0.8), 0.6),
        ) +
        path(
          "M-70 14q8 -6 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0M-41 19q8 -5 16 0t16 0t16 0t16 0t16 0M-18 24h31",
          'stroke-width=".75"',
        ),
    );
  }

  function symbols(c) {
    const mountains = repeat(5, (i) => {
      const top = (i % 3) - 1,
        h = -18 - i * 1.5;
      const ridge = `M-20,1L-14,-4L-10,-10L-8,-10L${top},${h}L5,-15L9,-12L11,-8L18,-2L23,1`;
      return group(
        `id="peak${i}" stroke="${c.pen}" stroke-linejoin="round"`,
        path(ridge, `fill="${c.peak}" stroke-width=".76"`) +
          path(
            `M${top},${h}L5,-15L9,-12L11,-8L18,-2L23,1L8,-1L0,0L2,-5L-2,-7L2,-12Z`,
            `fill="${c.shadow}" stroke="none"`,
          ) +
          path(
            `M${top},${h}L2,-12L-2,-7L2,-5L0,0M-10,-10L-8,-8L-16,-2M-8,-8L-2,-15L-5,-8L-9,-3M-3,-5L-6,-1`,
            'fill="none" stroke-width=".48"',
          ) +
          path(
            "M2,-15l5,5M3,-12l8,8M2,-10l10,9M1,-9l8,8M1,-7l6,6M3,-3l2,2M9,-10l6,8M13,-5l4,4M-12,-2l4,-4M-8,-1l3,-4",
            'stroke-width=".42"',
          ) +
          path(`M${top},${h + 0.75}L4,-15L5,-12L2,-14L1,-11L-1,-14L-4,-13Z`, 'fill="white" stroke="none"'),
      );
    });
    const trees = repeat(6, (i) => {
      const pine = i % 3 !== 0,
        fill = c.foliage[i % c.foliage.length];
      return group(
        `id="tree${i}" stroke="${c.bark}" stroke-width=".56" stroke-linejoin="round"`,
        path("M0 1V-3M-2 1L2 1", 'stroke-width=".8"') +
          path(
            pine
              ? "M0 -14L-2.6 -8L-1.5 -8L-4 -4L-2.2 -4L-5 -1Q0 1 5 -1L2.2 -4L4 -4L1.5 -8L2.6 -8Z"
              : "M-3 -1Q-7 -2 -5 -6Q-6 -9 -3 -10Q-1 -14 2 -12Q6 -11 5 -8Q8 -4 5 -3Q4 1 -3 -1Z",
            `fill="${fill}"`,
          ) +
          path(
            pine
              ? "M0 -11L.4 -1M0 -7L1.9 -6M0 -5L3 -3M0 -3L3 -1M-1 -2L-2 -1"
              : "M-3 -4Q0 -1 2 -5M4 -8L1 -6M4 -5L1 -2M4 -4L3 -2M0 0V-3",
            'fill="none" stroke-width=".6"',
          ),
      );
    });
    const keep = group(
      `id="keep" stroke="${c.pen}" stroke-width=".85" fill="${c.paper}"`,
      path("M-4 1V-9L0 -13L4 -9V1ZM-7 -6H7V1H-7Z") +
        path(
          "M-3 -10L0 -15L3 -10ZM-8 -8H-4V1H-8ZM4 -8H8V1H4ZM-9 -8L-6 -12L-3 -8ZM3 -8L6 -12L9 -8ZM-2 1V-2Q0 -5 2 -2V1Z",
          `fill="${c.trim}"`,
        ) +
        path("M0 -10V-7M-6 -6V-4M6 -6V-4", 'stroke-width="1.4"'),
    );
    return (
      mountains +
      trees +
      keep +
      group('id="ship"', longship(c)) +
      path(
        "M-9 0q3 -3 6 0t6 0t6 0M-5 3q2 -2 5 0t5 0",
        `id="wave" fill="none" stroke="${c.water}" stroke-width=".7"`,
      ) +
      path("M-3 0l-2 -3M0 0l-1 -5M2 0l1 -3M-6 1h12", `id="grass" stroke="${c.green}" stroke-width=".6"`)
    );
  }

  return symbols;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasSymbols;
