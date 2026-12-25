"use strict";
const K = require("../../kit/shapes");
const S = require("./timeline-sky"), E = require("./timeline-east"), W = require("./timeline-sea"), L = require("./timeline-west"), G = require("./timeline-ground"), F = require("./timeline-folk"), D = require("./timeline-days"), N = require("./timeline-snow");
const { group } = K;
const scene = (show = (id, ...p) => group(...p)) => group(S.night(), S.dusk(show), E.pass(),
  S.sea(), show("ev-czarina-escape", D.czarina()), show("ev-orient-varna", D.express()), show("ev-galatz-bypass", D.galatz()), N.slope(), N.fog(), E.mountain([[1130, 630, 1300, 790], [1200, 366, 1312, 410]]), E.castle(), show("ev-three-sisters", E.sisters()), show("ev-borgo-caleche", E.lit()), show("ev-munich-depart", D.munich()),
  L.land(), show(["ev-sweep-49", "ev-carfax-29"], L.london()), show("ev-carfax-29", D.carfax(L.CARFAX)), L.gap(), L.whitby(), show("ev-demeter-wreck", L.beam()), show("ev-lucy-cliff", L.seat()), F.churchyard(), F.tombMen(show), F.undead(show), show("ev-lucy-staked", F.tomb()),
  F.hillingham(), show("ev-wolf-mrs-westenra", F.wolfWindow()), F.last(show), show("ev-lucy-dies", F.sickbed()), F.donors(show), show("ev-lucy-dies", F.blood()), F.asylum(), show("ev-fire-and-blood", F.night()), show("ev-manifold-reunion", F.table()), F.vault(show),
  G.start(), G.road(), G.wake(show), G.rails(), G.street(), G.track(),
  show("ev-borgo-caleche", D.caleche()), show("ev-three-proposals", D.suitors()), show("ev-boxes-arrive-castle", D.wagons()), show("ev-shovel-escape", D.load()), show("ev-boxes-rail-london", D.goodsTrain()), show("ev-harker-wedding", D.wedding()), show("ev-piccadilly-sighting", D.piccadilly()), show("ev-czarina-escape", D.wharf()),
  N.ring(show), show("ev-closing-note", N.after()), show("ev-szgany-dawn", D.dash()), show("ev-borgo-sunset", D.sunset()),
  show(["ev-demeter-sails", "ev-demeter-wreck"], W.demeter()), D.deckhands(show, W.SHIP), show("ev-demeter-wreck", D.hound()));
module.exports = { scene };
