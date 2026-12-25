// Castle Dracula cut open, put together from the back to the front.
"use strict";

const K = require("../../kit/shapes");
const T = require("./castle-setting");
const R = require("./castle-rooms");
const B = require("./castle-below");
const C = require("./cast");
const { flat } = require("./castle-stone");

// The one man on the outside of the house. He is the first thing to be seen from across the room.
const CLIMBER = { x: 1142, y: 500, scale: 0.8, turn: -12 };

function scene() {
  const body = T.body(), wall = T.southWall(), rock = T.rock();
  return K.group(
    T.sky(), T.mountains(), T.valley(), T.behind(), rock.base,
    body.base, B.chapel(), rock.shards, B.roofHole(), R.bedroom(), R.octagon(), R.dining(), R.library(), R.ladiesWing(), R.hall(), R.yard(), B.stair(), body.stones, B.slits(), R.doors(), B.vault(), B.tunnel(), R.doorway(),
    wall.base, flat(T.COUNT_HOLE, "#0c121b"), R.countRoom(), wall.stones, R.passage(), T.cliff(), T.foot(),
    T.tower(), R.ledge(), R.lookout(), R.countWindow(), C.lizard(CLIMBER),
  );
}

module.exports = { scene, CLIMBER };
