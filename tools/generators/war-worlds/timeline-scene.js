// Three Weeks under One Moon: the picture, from the back to the front. When a tour is chosen the plate steps back, and what the tour
// tells of keeps its colour.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const A = require("./timeline-air");
const L = require("./timeline-land");
const H = require("./timeline-house");
const B = require("./timeline-acts");

const NIGHTS = "Night after night", BROTHER = "The brother, in the same days", UNDER = "Under the ground";
const TINT = { [NIGHTS]: "#e3cf8e", [BROTHER]: "#8fb6c9", [UNDER]: "#c98a72" };
const { FALLS: F } = A;

function scene() {
  const seen = (...p) => K.belongs(NIGHTS, ...p), his = (...p) => K.belongs(BROTHER, ...p), both = (...p) => K.belongs([NIGHTS, BROTHER], ...p), low = (...p) => K.belongs(UNDER, ...p), deep = (...p) => K.belongs([NIGHTS, UNDER], ...p);
  const far = L.far(), land = L.country(), light = H.lights(), pit = B.pit(), flag = B.flag(), pool = B.pool(), under = B.under(), ship = B.ship(), village = B.shepperton(), storm = A.storm();
  const sun = K.group(P.glow(K.ring(1336, 552, 60, 60, 32), "#fff3cc"), P.facet(K.ring(1336, 552, 30, 30, 32), "#fffbe8", false));
  const smoke = S.plume([[30, 600, 14], [50, 540, 26], [90, 470, 44], [150, 400, 56], [240, 340, 60]], { ...L.SMOKE, seed: 4 });
  const flames = L.fire([[20, 640, 60, 70, 14], [60, 644, 50, 50, 10], [110, 640, 50, 66, 14], [190, 650, 40, 44, 8]], 5);
  const pinesBack = L.black([[232, 654, 58, 21], [250, 650, 54, 22], [268, 656, 60, 23]].flatMap(([x, f, h, s]) => L.pine(x, f, h, s)), "#150f18");
  const pines = L.black([...K.times(7, (i) => L.pine(18 + i * 31, 690 - (i % 3) * 6, 86 + ((i * 37) % 30), i + 3)), ...[[224, 672, 66, 24], [264, 670, 62, 25]].map(([x, f, h, s]) => L.pine(x, f, h, s))].flat(), "#150f18");
  return K.group(
    A.sky(), A.stars(), seen(A.mars(), A.moons(), A.slender(), A.late()), deep(A.great()), storm.upper, seen(sun),
    L.sea(), far.land, far.cold, his(far.city, B.flight()), seen(L.ruins()), far.haze, seen(A.lightning(), storm.lower),
    both(A.fall(F.wimbledon), A.struck(F.wimbledon), A.fall(F.primrose), A.struck(F.primrose)), his(B.steamer(), B.flyer()), both(ship.back, ship.front), seen(B.smokers()), land.hills, his(B.chaise()),
    seen(smoke, flames, pinesBack, A.fall(F.pines), A.struck(F.pines), A.fall(F.bushey)), seen(B.vapour()), seen(pines), land.heath, seen(L.lane(), L.river(), village.steam, village.church, village.machine),
    seen(flag.men, flag.flag, pit.sand, A.fall(F.horsell), pit.puffs, A.fall(F.pyrford), A.struck(F.pyrford)),
    seen(B.lane(), B.storming(), B.rain(), pool.water, B.crouching(), pool.furze), seen(B.witness()),
    deep(B.watching()), seen(B.howler(), B.putney()), L.down(), seen(B.dead(), B.birds(), B.summit()), B.mist(), seen(B.home()),
    H.ruin(), H.earth(), B.road(), deep(A.fall(F.sheen), A.struck(F.sheen)), H.room(), low(light.green, light.red), deep(light.moon), low(light.hole), low(B.feeler(), under.peep), deep(under.listen), low(under.ninth, B.coal(), B.climbing()),
    H.weed([[940, 646, 16], [965, 650, 22], [990, 656, 20], [1012, 660, 26], [1036, 664, 28], [1060, 672, 34], [1084, 680, 34], [1102, 690, 26]], H.CRIMSON, 3), H.weed([[1144, 706, 26], [1162, 690, 26], [1180, 672, 22], [1196, 652, 16]], H.WHITE, 8),
  );
}

module.exports = { scene, TINT, NIGHTS, BROTHER, UNDER };
