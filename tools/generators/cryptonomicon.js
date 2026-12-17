// node tools/generators/cryptonomicon.js [data/cryptonomicon[-VIEW]]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("../data");
const { renderThumbSVG, plateLimit } = require("../build");
const { writeSheet, writeJSON } = require("../kit/write");
const K = require("../kit/shapes");
const M = require("../kit/map");
const F = require("../kit/figures");
const B = require("../kit/buildings");
const { group, shape, line, place, box, ring, times } = K;

const id = "cryptonomicon", title = "Cryptonomicon";
const sources = [
  "https://www.everand.com/book/163599595/Cryptonomicon",
  "https://openlibrary.org/books/OL31320M/Cryptonomicon",
  "https://www.nealstephenson.com/cryptonomicon.html",
  "https://books.google.com/books?id=FUha9wJrSXMC",
  "https://www.wired.com/1999/06/cryptic-adventures/",
  "https://www.kirkusreviews.com/book-reviews/neal-stephenson/cryptonomicon/"
];
const [opening, novel, author, reprint, wired, kirkus] = sources.map((_,i)=>i);
const evidence = "Neal Stephenson, Cryptonomicon (Avon, 1999). Chapter titles locate the scenes across editions. The opening is in the publisher’s preview. Later passages were checked in an unofficial English transcription, left unlinked. The library record identifies the edition.";
const common = {title,author:"Neal Stephenson",category:"Science fiction",companion:id,preview:[0,0,1400,960]};
const books = (limits, routes, refs=sources) => [{title,sources:refs,limits:evidence+" "+limits,routes}];
const refs = (...rows) => [...new Set(rows.flatMap(row => row.refs))];
const gold = "#e3a536", paper = "#fff6d9", rust = "#a93a29", marine = "#204955", blue = "#73a9b8";

// Both diners record the seconds of both coordinates. The symbols stand for
// the match, without purporting to locate the site on a real-world grid.
function slip(x, turn) {
  const edge = [[-116,-82],[89,-82],[116,-55],[116,75],[-116,75]];
  return place(group(
    place(shape(edge,"foundation","#ad9164","diagonal"),5,8),
    shape(edge,"interior",paper),
    shape([[89,-82],[89,-55],[116,-55]],"masonry","#e2cc94"),
    shape(ring(0,0,48,48,40),"roof",rust),
    shape(ring(0,0,38,38,40),"interior",paper),
    times(4,i=>place(shape(box(-3,19,6,43),"metal",marine),0,0,{turn:i*90})),
    shape(ring(0,0,12,12,20),"roof",rust),
    [-94,94].map(px=>line([[px,-23],[px,30]],1,"guide",1.5))
  ),x,227,{turn});
}

function laptop() {
  const feet = [[-77,-32],[77,-32],[106,7],[-106,7]];
  return group(
    shape(box(-118,-166,236,171),"interior","#d2cdad","diagonal"),
    times(7,i=>shape(box(-109+i*35,-166,8,172),"metal",marine)),
    shape(box(-78,-120,156,94),"metal",marine),shape(box(-70,-112,140,76),"glass","#537e82"),
    shape(feet,"metal","#817e71"),shape(box(-106,7,212,6),"metal",marine),
    times(3,i=>line([[-66-5*i,-25+7*i],[66+5*i,-25+7*i]],3,"deck")),
    line([[-36,-3],[30,-3]],2,"deck"),shape(ring(84,0,4),"glass",gold),
    times(4,i=>place(line([[9,0],[18,0]],1.2),84,0,{turn:-32-36*i}))
  );
}

function bar(x,y,scale=1) {
  return place(group(
    shape([[-32,0],[-29,-16],[18,-16],[23,0]],"metal",gold),
    shape([[-29,-16],[-20,-23],[28,-23],[18,-16]],"interior","#ffe192"),
    shape([[18,-16],[28,-23],[32,-8],[23,0]],"metal","#a96615"),
    line([[-23,-13],[2,-13]],1,"deck",1.4)
  ),x,y,{scale});
}
function dinner() {
  return group(
    shape(box(-136,-164,272,155),"glass","#c2d2c0"),
    K.skyline(-135,-56,270,{high:86,low:19,depth:44,tint:"#698987",step:[17,33]}),
    [-86,86].map(x=>shape(box(x,-165,5,151),"metal",marine)),
    shape(ring(0,-22,152,43,52),"interior",paper),
    [-95,95].map(x=>group(shape(ring(x,-24,28,14,23),"masonry","#eadcb5"),
      shape(ring(x,-24,20,9,22),"interior",paper))),
    bar(0,-7,1.5)
  );
}

function wreck() {
  return place(group(
    shape([[-122,-15],[-87,-8],[-50,-19],[90,-20],[122,-14],[128,-1],[114,14],
      [-10,17],[-80,7],[-121,19],[-111,1]],"metal",marine),
    shape([[-30,-20],[-24,-39],[0,-39],[8,-20]],"metal",marine),
    line([[-13,-39],[-13,-54],[-8,-54]],1.8),
    line([[-89,-5],[87,-7],[118,-6]],1.2,"deck"),
    times(10,i=>shape(ring(-70+15*i,-12,2.5),"glass","#bad5c6"))
  ),190,787,{turn:-4});
}

// Simplified extracts, Natural Earth v5.1.2 ne_50m_land and ne_50m_lakes.
// kit/map.trace, bounds below. Degree tolerances .62, .28, .48 and .096.
// Discard islets below 3, 1.7, 2, .06 deg² and contours under five vertices.
// Keep the Great Lakes, adding Laguna de Bay separately from ne_10m_lakes.
const sheets = {
  america: {box:[0,0,426,241],bounds:[-131,22,-66,53],
    coast:[
      [[-82.28,53],[-80.85,51.13],[-79.35,50.76],[-78.87,53],[-66,53],[-66,50.27],[-69.67,48.2],
      [-71.02,48.46],[-69.99,47.74],[-74.71,45],[-66,49.22],[-66.7,48.02],[-66,47.94],[-66,43.78],
      [-66.03,45.42],[-68.76,44.57],[-71.05,42.33],[-69.95,41.68],[-73.97,41.25],[-74.92,38.94],[-75.46,39.78],
      [-75.04,38.43],[-75.93,37.15],[-75.87,39.51],[-76.34,38.09],[-77.26,38.6],[-76.25,37.43],[-77.25,37.33],
      [-75.53,35.82],[-75.95,36.66],[-76.73,36.23],[-75.76,35.84],[-77.04,35.53],[-76.44,34.84],[-80.8,32.45],
      [-81.46,31.13],[-80.05,26.81],[-80.48,25.23],[-84.04,30.1],[-88.01,30.69],[-90.18,30.03],[-89.16,29.02],
      [-93.84,29.98],[-96.64,28.71],[-97.77,27.46],[-97.7,22],[-105.65,22],[-112.16,29.02],[-113.05,31.18],
      [-114.93,31.9],[-114.55,30.02],[-109.42,23.48],[-110.01,22.89],[-112.38,26.21],[-114.99,27.74],[-114.05,28.43],
      [-117.47,33.3],[-120.64,34.58],[-122.5,37.54],[-121.53,38.06],[-123.7,38.91],[-124.54,42.81],[-123.99,46.22],
      [-123.22,46.15],[-124.07,46.28],[-124.71,48.38],[-122.78,48.14],[-123.03,47.14],[-122.24,48.01],[-124.86,50.87],
      [-127.71,51.15],[-126.69,51.7],[-127.85,51.67],[-126.71,52.06],[-126.95,52.75],[-128.1,51.79],[-128.49,53]]
    ],lakes:[[[-84.76,45.79],[-86.26,44.7],[-86.69,41.85],[-87.51,41.72],[-87.82,42.85],[-87.34,44.78],[-88.03,44.62],[-87.01,45.9]],[[-84.43,46.52],[-91.99,46.7],[-88.92,48.36],[-86.43,48.76],[-84.85,47.95]],[[-84.34,46.53],[-80.82,45.95],[-79.68,44.77],[-81.32,45.19],[-82.42,43.02],[-82.88,44.05],[-83.94,43.74],[-83.28,45.05],[-84.76,45.79],[-83.9,45.98]]]},
  europe: {box:[0,241,426,369],bounds:[-15,48,28,68],
    coast:[
      [[-3.11,58.52],[-4.13,57.58],[-1.78,57.47],[-3.31,56.36],[-2.67,56.25],[-3.79,56.1],[-2.15,55.9],
      [-1.23,54.7],[-0.08,54.12],[0.12,53.61],[-0.66,53.72],[0.27,53.34],[0.05,52.91],[1.27,52.92],
      [1.75,52.47],[0.42,51.47],[1.4,51.18],[0.3,50.78],[-3,50.72],[-3.68,50.24],[-5.62,50.05],
      [-4.19,51.19],[-3.14,51.21],[-2.43,51.74],[-3.89,51.59],[-5.26,51.88],[-4.15,52.33],[-4.1,52.92],
      [-4.68,52.81],[-4.27,53.14],[-2.75,53.31],[-3.06,53.51],[-2.87,54.18],[-3.59,54.56],[-3.04,54.95],
      [-4.91,54.69],[-5.17,54.99],[-4.58,55.94],[-5.23,55.89],[-5.08,56.2],[-5.73,55.33],[-5.19,56.76],
      [-6.13,56.72],[-5.02,58.57]],
      [[-7.18,55.06],[-6.13,55.22],[-5.47,54.5],[-6.35,53.99],[-6.03,52.93],[-6.32,52.25],[-9.74,51.47],
      [-10.12,51.6],[-9.6,51.87],[-10.38,51.87],[-9.77,52.25],[-8.78,52.68],[-9.92,52.57],[-8.93,53.21],
      [-10.09,53.41],[-9.58,53.81],[-10.06,54.26],[-8.55,54.24],[-8.13,54.64],[-8.76,54.68],[-8.27,55.15],
      [-7.66,54.97],[-7.31,55.37]],
      [[17.98,59.33],[18.56,59.39],[18.29,59.11],[16.21,58.64],[16.92,58.49],[16,56.22],[14.71,56.13],
      [14.17,55.4],[12.89,55.41],[12.47,56.29],[12.88,56.62],[11.25,58.37],[11.39,59.07],[10.6,59.76],
      [10.18,59.01],[9.56,59.11],[8.17,58.15],[6.73,58.07],[5.59,58.62],[5.61,59.01],[6.36,59],
      [5.89,59.1],[6.42,59.55],[5.17,59.16],[5.24,59.56],[7,60.51],[5.15,59.64],[5.21,60.09],
      [5.69,60.12],[5.14,60.45],[5.65,60.69],[5.12,60.64],[5.01,61.04],[7.6,61.21],[5.11,61.19],
      [5.34,61.49],[4.93,61.88],[6.73,61.87],[5.14,62.16],[8.1,62.73],[6.73,62.72],[7.57,63.1],
      [8.62,62.85],[8.16,63.16],[8.58,63.6],[10.02,63.39],[11.37,63.8],[10.06,63.51],[9.61,63.79],
      [12.92,65.34],[12.12,65.36],[13.03,65.96],[12.78,66.1],[14.03,66.3],[13.12,66.23],[13.21,66.64],
      [13.96,66.79],[13.65,66.91],[15.42,67.2],[14.44,67.27],[15.59,67.35],[14.78,67.67],[15.05,67.96],
      [28,68],[28,48],[-4.54,48],[-4.24,48.3],[-4.72,48.36],[-4.53,48.62],[-1.38,48.65],
      [-1.86,49.68],[0.42,49.45],[0.19,49.7],[1.59,50.25],[1.67,50.89],[4.24,51.5],[3.95,51.81],
      [4.71,52.87],[5.53,53.27],[7.2,53.28],[7.63,53.7],[8.5,53.39],[8.62,53.88],[9.78,53.55],
      [8.64,54.29],[8.96,54.54],[8.13,55.6],[8.16,56.61],[9.2,56.7],[9.25,57.01],[8.47,56.66],
      [8.43,56.98],[10.53,57.74],[10.28,56.62],[10.89,56.36],[9.9,55.84],[9.45,55.04],[9.87,54.47],
      [11.01,54.38],[10.85,54.01],[12.58,54.47],[14.58,53.64],[13.83,54.13],[14.38,53.92],[18.09,54.84],
      [19.41,54.39],[21.11,55.62],[20.59,54.98],[21.19,54.94],[21.03,56.64],[21.73,57.57],[22.55,57.72],
      [23.65,56.97],[24.38,57.25],[24.53,58.35],[23.77,58.36],[23.49,59.2],[25.51,59.64],[28,59.47],
      [28,60.55],[23.02,59.82],[22.91,60.21],[22.46,60.03],[22.58,60.38],[21.41,60.64],[21.61,61.59],
      [21.14,62.74],[25.29,64.86],[25.35,65.48],[24.63,65.86],[22.4,65.86],[21.41,65.32],[21.14,64.81],
      [21.52,64.46],[20.76,63.87],[17.41,62.51],[17.25,60.7],[18.99,59.83]]
    ],lakes:[]},
  ocean: {box:[426,0,505,610],bounds:[105,-34,168,43],
    coast:[
      [[143.18,-11.95],[143.76,-14.35],[145.29,-14.94],[146.38,-18.98],[148.76,-20.29],[149.7,-22.44],[150.62,-22.37],
      [153.16,-25.96],[153.6,-28.85],[152.79,-31.79],[151.24,-33.99],[137.58,-34],[137.78,-32.58],[137.13,-33.7],
      [135.23,-34],[133.79,-32.27],[131.14,-31.5],[125.92,-32.3],[123.21,-33.99],[114.97,-34],[115.7,-31.69],
      [113.18,-26.18],[113.84,-26.5],[113.45,-25.6],[114.22,-26.29],[113.42,-24.44],[113.96,-21.94],[114.14,-22.48],
      [116.71,-20.65],[121,-19.6],[122.43,-16.97],[122.97,-16.44],[123.56,-17.52],[123.61,-16.22],[124.77,-16.4],
      [124.44,-15.49],[126.9,-13.74],[128.07,-15.33],[128.58,-14.77],[129.63,-15.14],[129.38,-14.39],[130.62,-12.43],
      [132.71,-12.12],[131.96,-11.18],[135.03,-12.19],[135.92,-11.83],[136.08,-12.42],[136.54,-11.96],[136.95,-12.35],
      [135.45,-14.92],[140.21,-17.7],[141.41,-16.07],[142.17,-10.95]],
      [[151.92,-4.3],[152.08,-5.46],[150.47,-6.26],[148.34,-5.67],[150.09,-5.01],[150.9,-5.45]],
      [[126.01,9.32],[126.58,7.25],[126.19,6.31],[125.69,7.26],[125.46,5.66],[124.21,6.23],[124.21,7.4],[123.48,7.76],[122.03,6.93],[122.34,8.03],[123.43,8.7],[124.16,8.2],[125.5,9.01],[125.47,9.76]],
      [[121.1,18.62],[122.27,18.46],[122.52,17.12],[121.39,15.32],[121.77,14.17],[123.82,13.84],[123.74,12.9],[122.54,13.93],[122.6,13.19],[120.64,13.8],[120.94,14.65],[120.08,14.85],[119.77,16.26],[120.37,16.11]],
      [[133.47,-0.73],[134.11,-0.85],[135.04,-3.33],[137.91,-1.48],[145.33,-4.39],[145.75,-5.4],[147.8,-6.32],
      [146.96,-6.93],[148.58,-9.05],[150.85,-10.24],[147.77,-10.07],[146.03,-8.08],[143.65,-7.46],[143.78,-8.03],
      [142.21,-8.2],[143.38,-8.76],[142.65,-9.33],[141.13,-9.22],[140.12,-7.92],[138.89,-8.24],[139.18,-7.19],
      [137.28,-4.95],[133.97,-3.82],[133.84,-3.05],[132.91,-4.06],[131.97,-2.79],[133.92,-2.1],[132.31,-2.24],
      [131,-1.38],[132.39,-0.36]],
      [[124.89,1],[123.75,0.31],[120.31,0.41],[120.67,-1.37],[123.43,-0.78],[121.36,-1.88],[122.87,-4.39],[121.65,-4.79],[120.91,-3.56],[120.99,-2.67],[120.26,-2.95],[120.43,-5.59],[119.72,-5.69],[119.49,-3.55],[118.81,-3.16],[120.27,0.97],[123.93,0.85],[124.99,1.7]],
      [[107.37,-6.01],[108.68,-6.79],[112.54,-6.93],[114.41,-7.79],[114.28,-8.61],[106.46,-7.37],[105.27,-6.73],[106.08,-5.91]],
      [[105,-2.36],[106.04,-3.11],[105.83,-4.16],[105.75,-5.82],[105,-5.72]],
      [[116.81,6.69],[119.26,5.37],[117.06,3.62],[118.98,0.98],[117.91,1.1],[117.56,-0.77],[116.74,-1.04],[116.26,-3.13],[115.26,-3.91],[113.03,-2.93],[111.91,-3.55],[111.69,-2.89],[110.26,-2.97],[108.92,0.91],[109.63,2.03],[111.22,1.4],[111.51,2.74],[115.43,4.97]],
      [[144.91,43],[143.24,42],[141.85,42.58],[140.48,42.56],[140.68,42.12],[141.15,41.81],[140.01,41.52],[140.46,43]],
      [[141.23,41.37],[141.98,39.43],[140.96,38.15],[140.35,35.18],[139.84,34.91],[139.83,35.66],[138.84,34.62],[136.8,35.05],[135.7,33.49],[135.36,34.65],[133.97,34.53],[132.15,33.84],[130.95,34.35],[132.92,35.51],[135.8,35.55],[136.84,37.38],[137.25,36.75],[138.32,37.22],[139.8,38.88],[139.97,40.67]],
      [[131.17,33.6],[132.01,32.92],[131.34,31.4],[130.69,31.02],[130.2,31.95],[130.64,32.62],[130.24,33.18],[129.77,32.57],[129.61,33.34]],
      [[121.01,22.62],[120.74,21.96],[120.07,23.15],[120.84,24.72],[121.93,24.97]],
      [[105,43],[134.09,43],[130.71,42.66],[129.71,40.86],[127.57,39.78],[129.57,36.05],[129.21,35.18],
      [127.32,34.46],[126.26,34.67],[126.63,37.78],[124.69,38.13],[125.55,38.69],[125.36,39.53],[123.65,39.88],
      [121.16,38.73],[122.26,40.5],[121.83,40.97],[117.78,39.13],[117.66,38.42],[118.94,38.04],[119.29,37.14],
      [120.75,37.83],[122.67,37.4],[120.18,36.2],[119.17,34.85],[121.86,31.82],[120.04,31.94],[121.88,30.92],
      [120.19,30.24],[121.68,29.98],[121.61,28.29],[119.14,26.12],[119.62,25.39],[116.47,22.95],[114.27,22.3],
      [113.52,23.1],[113.55,22.22],[110.41,21.34],[110.34,20.29],[109.93,21.48],[108.59,21.9],[106.68,21],
      [105.62,18.97],[108.82,15.38],[109.44,12.6],[108.99,11.34],[106.61,10.46],[106.6,9.86],[106.14,10.22],
      [106.57,9.64],[105.83,10],[106.17,9.4],[105,8.61]]
    ],lakes:[]},
  islands: {box:[931,0,469,610],bounds:[115,4.2,125.3,17.7],
    coast:[
      [[117.31,8.44],[117.35,8.71],[119.22,10.48],[119.5,11.35],[119.53,11.1],[119.69,10.5],[119.19,10.06],[118.78,9.92],[118.43,9.26]],
      [[122.5,11.62],[122.84,11.6],[122.89,11.44],[123.16,11.54],[123.12,11.29],[122.77,10.82],[122.05,10.51],[121.93,10.49],[122.1,11.68],[121.92,11.85]],
      [[123.13,9.06],[122.41,9.69],[122.47,9.96],[122.86,10.09],[122.82,10.5],[122.97,10.84],[123.26,10.99],[123.57,10.78],[123.16,9.86],[123.32,9.27]],
      [[124.57,11.34],[124.93,11.37],[125.03,11.21],[125.01,10.79],[125.27,10.31],[125.14,10.19],[124.99,10.37],[125.02,10.12],[124.78,10.17],[124.74,10.88],[124.45,10.92],[124.31,11.49]],
      [[125.24,12.53],[125.3,11.14],[125.03,11.34],[124.92,11.56],[125,11.76],[124.82,11.85],[124.45,12.15],[124.29,12.57]],
      [[120.7,13.48],[121.2,13.43],[121.54,13.09],[121.39,12.3],[121.16,12.24],[120.68,13.13],[120.34,13.41]],
      [[125.3,5.63],[125.23,6.07],[124.93,5.88],[124.08,6.4],[123.99,6.99],[124.21,7.4],[123.67,7.82],
      [123.49,7.81],[123.39,7.41],[123.1,7.7],[122.84,7.53],[122.79,7.72],[122.62,7.76],[122.14,6.95],
      [121.96,6.97],[121.92,7.2],[122.34,8.03],[122.91,8.16],[123.43,8.7],[123.85,8.43],[123.8,8.05],
      [124.2,8.23],[124.4,8.6],[124.73,8.56],[124.87,8.97],[125.14,8.87],[125.3,9.01]],
      [[122.15,17.7],[122.5,17.06],[122.14,16.18],[121.6,15.93],[121.4,15.27],[121.91,14.02],[122.21,13.93],
      [122.2,14.15],[122.63,14.32],[122.93,14.19],[123.1,13.75],[123.3,13.84],[123.32,14.06],[123.86,13.8],
      [123.55,13.65],[123.79,13.11],[124.14,13.04],[124.06,12.57],[123.88,12.69],[123.92,12.94],[123.31,13.04],
      [123.16,13.44],[122.54,13.93],[122.6,13.19],[121.78,13.94],[121.34,13.65],[120.84,13.88],[120.64,13.8],
      [120.62,14.19],[120.94,14.65],[120.58,14.88],[120.59,14.48],[120.44,14.45],[120.08,14.85],[119.77,16.01],
      [119.83,16.33],[120.16,16.05],[120.39,16.16],[120.38,17.7]],
      [[116.81,6.69],[117.23,6.94],[117.29,6.68],[117.69,6.35],[117.5,5.88],[118,6.05],[118.12,5.86],
      [117.97,5.71],[118.3,5.82],[119.22,5.41],[119.22,5.16],[118.67,4.96],[118.26,4.99],[118.19,4.83],
      [118.59,4.41],[118.01,4.25],[117.7,4.34],[117.6,4.2],[115,4.2],[115,5.02],[115.14,4.9],
      [115.52,5.05],[115.58,5.19],[115.42,5.41],[115.6,5.6],[115.88,5.61],[116.75,6.98]],
      [[120.1,12.17],[120.23,12.22],[120.31,12.01],[119.96,12.07],[119.9,12.31]],
      [[123.37,9.45],[123.39,9.97],[124.04,11.27],[124,10.4],[123.7,10.13]],
      [[124.59,9.79],[124.36,9.63],[123.94,9.62],[123.82,9.82],[123.91,9.92],[124.34,10.16],[124.58,10.03]],
      [[123.72,12.29],[124.04,11.97],[124.05,11.75],[123.47,12.22],[123.16,11.93],[123.24,12.58]]
    ],lakes:[]}
};
sheets.islands.lakes.push([[121.47,14.37],[121.31,14.19],[121.21,14.18],[121.08,14.36],[121.07,14.48],
  [121.13,14.52],[121.22,14.42],[121.26,14.51],[121.34,14.46],[121.32,14.31]]);

function profile() {
  const maps = Object.values(sheets).map(({box,bounds})=>M.flat(box,bounds));
  const [us,eu,sea,ph] = maps.map(m=>m.at);
  const land = {coast:[],lakes:[],roads:[],ridges:[],rivers:[],hills:[],forests:[]};
  Object.values(sheets).forEach(({coast,lakes},i)=>{
    land.coast.push(...M.shores(maps[i],coast));
    land.lakes.push(...M.shores(maps[i],lakes));
  });
  // Fictional islands, plus two very small settings below the coastal filter.
  land.coast.push(
    [[61,355],[70,350],[82,360],[79,377],[69,378],[60,367]],

    [[959,418],[971,399],[990,410],[985,430],[996,460],[970,471],[951,465],[945,440]],
    [[871,410],[880,408],[889,416],[885,421],[875,418]],
    [[1157,147],[1161,145],[1167,146],[1164,149],[1159,151]]
  );
  // New Guinea's high spine (Afloat, The General), the volcanic country
  // below the lake (Glory, Goto-Sama) and Kinakuta's mountains (Crypt).
  land.ridges.push([[651,367],[690,372],[731,387],[755,397],[774,409]],
    [[1199,154],[1207,161],[1217,159],[1225,164]],[[955,455],[961,439],[970,423]]);
  // Bundok and Rock supply the relation of the rivers and divide. This is
  // the drawing on the bedsheet at a third scale, independent of Luzon.
  land.coast.push([[914,583],[1084,563],[1251,589],[1418,570],[1421,775],[1430,982],[1272,978],[1111,990],[906,979]]);
  land.ridges.push([[1050,686],[1106,677],[1169,686],[1224,674],[1264,685]],
    [[1166,708],[1154,736],[1143,768],[1159,801],[1146,855]]);
  land.hills.push([[988,824],[1023,850],[1051,882]],[[1239,856],[1279,871],[1360,855]]);
  land.rivers.push(
    [[1077,682],[1028,666],[996,644],[999,610]],[[1245,679],[1307,670],[1339,640],[1366,610]],
    [[1117,685],[1096,733],[1076,750],[1074,798],[1045,838],[1065,883],[1043,960]],
    [[1173,698],[1202,732],[1211,755],[1218,778]],[[1232,688],[1262,721],[1260,756],[1218,778]],
    [[1218,778],[1208,792],[1209,821],[1188,864],[1212,897],[1201,960]]
  );
  land.lakes.push([[1074,727],[1091,738],[1102,762],[1081,796],[1073,820],[1059,812],[1052,788],[1064,761]]);
  land.forests.push([[955,695],[1003,693],[1038,715],[1045,764],[1002,803],[976,779]],
    [[1282,704],[1371,688],[1365,761],[1303,789],[1286,757]],
    [[1098,871],[1145,878],[1163,947],[1089,947]]);
  const anchors={},settlements={}, names={};
  function spot(key,name,at,dx=9,dy=5,kind="landmark",minZoom=1) {
    names[key]=name;
    anchors[key]=at;
    settlements[name]={at,kind,offset:[dx,dy],minZoom,major:minZoom===1};
  }
  spot("west","West Point",us(-76.802,37.552),-10,10);
  spot("moor","Moorhead",us(-96.742,46.87),-9,-4,"city");
  spot("iowa","Iowa State",us(-93.65,42.03),-10,5);
  spot("princ","Princeton",us(-74.66,40.35),-9,-9);
  spot("sf","San Francisco",us(-122.40,37.78),10,5,"port");
  spot("seat","Seattle",us(-122.33,47.61),10,3,"city");
  spot("la","Los Altos",us(-122.11,37.39),9,22,"city",2);
  spot("london","London",eu(-.12,51.51),8,15,"capital");
  spot("park","Bletchley Park",eu(-.74,51.99),8,-6);
  spot("outer","Outer Qwghlm",[70,364],10,6,"fortress");
  spot("caesar","Caesar’s Reef",[68,333],10,-1,"ruin");
  spot("nor","Norwegian coast",eu(11.6,64.8),-9,1,"camp");
  spot("norr","Norrsbruck",eu(18.5,61.4),-9,-4,"temple");
  spot("stock","Stockholm",eu(18.07,59.33),-10,12,"city");
  spot("sh","Shanghai",sea(121.48,31.24),-10,6,"port");
  spot("airport","Tokyo airport",sea(140.38,35.77),10,-8,"city");
  spot("dinner","Dinner in Tokyo",sea(139.75,35.69),10,16,"city",1.5);
  spot("pearl","Pearl Harbor",[840,113],-8,4,"port");
  spot("gc","Guadalcanal",[878,415],-9,22,"battlefield");
  spot("bris","Brisbane",sea(153.03,-27.47),10,5,"city");
  spot("nou","Nouméa",sea(166.45,-22.27),-9,-6,"port");
  spot("holl","Hollandia",sea(140.72,-2.54),-9,-2,"camp");
  spot("bism","Bismarck Sea",sea(148.21,-5.6),10,-9,"battlefield");
  spot("coral","Coral reef",[753,391],10,8,"landmark",2);
  spot("sand","Sandbar",[749,392],-10,11,"landmark",2);
  spot("village","Forest village",[741,395],-9,3,"camp",2.5);
  spot("pan","Panning stream",[737,389],-8,-12,"landmark",2.5);
  spot("bay","Manila Bay",[1171,135],-9,-3,"port");
  spot("man","Manila",ph(120.98,14.59),10,-5,"capital");
  spot("san","San Agustin",[1201,139],10,-4,"temple",2.6);
  spot("hotel","Manila Hotel",[1193,144],-8,2,"city",3);
  spot("off","Intramuros",[1196,134],-9,-5,"city",2.5);
  spot("airportM","Manila airport",[1199,149],11,13,"city",2);
  spot("cell","Randy’s cell",[1206,131],9,-11,"fortress",2);
  spot("cem","Makati cemetery",[1207,143],12,5,"landmark",3);
  spot("corr","Corregidor",[1163,147],-11,16,"fortress");
  spot("lag","Laguna de Bay",[1215,154],11,9);
  spot("site","Bundok",[1222,173],11,15,"camp");
  spot("tower","Village church",[1182,179],-8,10,"temple");
  spot("mind","Mindoro",ph(121.46,12.75),10,7,"port");
  spot("pal1","South Palawan",ph(117.98,9.18),10,12,"port");
  spot("pal2","North Palawan",ph(119.42,10.83),12,2,"port");
  spot("wreck","Palawan wreck",ph(117.71,8.87),-10,-5,"ruin");
  spot("kin","Kinakuta",[983,417],10,0,"city");
  spot("crypt","Crypt",[985,437],12,-1,"landmark");
  spot("beach","Beach compound",[990,461],11,18,"illustrated");
  spot("boat","The return boat",[1024,449],11,7,"port");
  spot("camp","Work camp",[1212,897],10,17,"camp");
  spot("gorge","The riverbed",[1209,821],9,-6,"landmark");
  spot("gol","Golgotha",[1159,801],-10,0,"cross");
  spot("ridge","Basalt ridge",[1144,745],-10,-10,"pass");
  spot("lake","Lake Yamamoto",[1067,790],-9,-4);
  spot("church","Church compound",[1340,903],-9,20,"temple");
  const titles={
    "Waterhouse":[211,200,0,24,"plain"],"North Sea":[181,452,-70,19,"sea"],
    "Detachment 2702":[315,581,0,22,"plain"],"Pacific Ocean":[713,319,0,24,"sea"],
    "New Guinea":[696,421,12,20,"plain"],"Australia":[637,540,0,24,"plain"],
    "Hawaii inset":[815,92,0,15,"sea"],"Luzon":[1207,72,0,22,"plain"],
    "Sulu Sea":[1213,401,-24,26,"sea"],"Four days by sea":[1228,542,0,22,"warning"],
    "From cell to dinner":[214,663,0,26,"plain"],"Randy":[119,701,0,20,"plain"],
    "Goto Dengo":[309,701,0,20,"plain"],"The seconds agree":[213,916,0,23,"warning"],
    "Kinakuta · the first cargo":[676,660,0,24,"plain"],"Submarine salvage":[539,916,0,19,"plain"],
    "Tom’s railway":[814,913,0,19,"plain"],"Bundok · the buried cargo":[1169,648,0,22,"plain"],
    "Yamamoto":[1004,879,-32,15,"river"],"Tojo":[1241,856,-55,16,"river"],
    "Calvary":[1169,709,0,20,"plain"]
  };
  // Tom's narrow-gauge incline (Return) and Leon's thatched pamboat. The
  // silhouette below compares the wreck with the salvage, at another scale.
  const slope = K.rough([[696,883],[722,831],[749,803],[823,731],[900,729],[922,683]],{closed:false,amp:3,seed:813});
  const scene=group(
    line([[0,241],[426,241]],1.5),line([[426,0],[426,960]],1.4),line([[931,0],[931,960]],1.4),
    line([[0,610],[1400,610]],1.7),line([[744,71],[879,71],[879,130],[744,130],[744,71]],1),
    shape([[830,106],[841,110],[847,107],[853,112],[844,119],[832,118]],"foundation","#c1bb92"),
    shape(box(20,623,395,315),"interior","#eee2bf"),
    place(laptop(),116,823,{scale:.54}),place(dinner(),310,823,{scale:.54}),
    place(slip(0,-4),115,732,{scale:.51}),place(slip(0,4),310,732,{scale:.51}),
    [-6,6].map(y=>shape(box(196,852+y-3,33,6),"roof",rust)),
    line([[108,880],[108,886],[199,886],[212,893],[225,886],[312,886],[312,880]],1.2),
    K.water(452,793,286,101,{tint:"#92baba",waves:5}),place(wreck(),438,330,{scale:.66}),
    shape([[470,761],[552,771],[690,756],[665,793],[494,793]],"roof",rust),
    shape([[504,734],[650,734],[650,767],[504,767]],"interior",paper),
    line([[517,740],[517,769],[642,766],[642,742]],2),
    shape([[488,736],[518,710],[625,710],[666,736]],"masonry","#ad9164","diagonal"),
    times(4,i=>bar(524+i*34,773,.5)),line([[501,776],[482,800],[664,800],[647,776]],2),
    K.ground(slope,894,{tint:"#d5b177"}), K.hachures(slope,{length:16,gap:9}),
    F.tree(890,732,{kind:"palm",h:64}),B.house(843,733,{w:52,scale:1.5,floors:1,roofs:"hip",roofTint:rust}),
    times(10,i=>line([[703+11*i,826-10*i],[712+11*i,836-10*i]],3)),
    [0,8].map(i=>line([[704,828+i],[811,731+i]],2)),
    bar(702,834,.51),bar(735,814,.5),bar(751,795,.48),
    B.house(978,463,{w:27,scale:.76,floors:1,roofs:"hip",roofTint:rust})
  );
  const regions={
    "American departures":[0,0,426,241],"Detachment 2702":[0,241,426,369],"Across the Pacific":[426,0,505,610],
    "The Philippine crossings":[931,0,469,610],"The test":[0,610,426,350],"The two lots":[426,610,974,350],
    "The bedsheet map":[931,610,469,350]
  };
  spot("channel","English Channel",eu(-3.1,49.8),-9,-3,"port",1.5);
  spot("dover","Dover Strait",eu(1.48,51.02),12,11,"landmark",1.8);
  spot("northsea","North Sea crossing",eu(2.5,53.6),12,3,"port",1.6);
  spot("cove2","The rendezvous",[1204,188],15,-2,"camp",2.4);
  spot("strait","Mindoro Strait",ph(120.24,12.06),-10,-3,"battlefield");
  spot("course","Palawan Passage",ph(118.05,11.14),-10,-3,"port");
  spot("fort","Concrete fort",[1169,151],-8,15,"fortress",2.2);
  spot("cove","West Luzon",[1157,97],-10,-4,"camp",1.6);
  spot("conce","Concepcion",[1181,104],7,-8,"city",1.6);
  spot("pass","Northern pass",[1191,57],-8,14,"pass",1.8);
  spot("hoard","Jungle hoard",[1207,42],10,4,"cross");
  spot("tunnel","The Bubble",[1116,807],-9,17,"landmark",1.8);
  land.ridges.push([[1159,69],[1166,84],[1169,105]],[[1189,45],[1195,58],[1198,80]]);
  land.forests.push([[1205,43],[1213,26],[1243,41],[1241,66],[1220,58]]);

  const timeline = (event,label)=>({hash:"#cryptonomicon-timeline?event="+event,label});
  const routes=[],passages=[];
  // A narrative cut or a change of scale interrupts a line. Some close
  // sites on the real coasts are spread slightly at the scale of a town.
  function route(prefix,name,note,rows) {
    const visits=rows.map(([key,slug,label,locator,note,refs=[novel],links=[]])=>
      ({id:prefix+"/"+slug,place:names[key],label,locator,note,refs,links}));
    routes.push({name,major:true,note,refs:refs(...visits),visits,stops:visits.map(v=>v.place)});
    for(let i=1;i<rows.length;i++) {
      const key=rows[i][0],prev=rows[i-1][0],from=names[prev],to=names[key];
      if(passages.some(p=>p.from===from && p.to===to)) continue;
      const course=paths[prev+" "+key];
      assert(course,prev+" "+key);
      if(typeof course==="string") passages.push({from,to,directed:true,break:course});
      else {
        const [mode,...via]=course;
        passages.push({from,to,directed:true,mode,via});
      }
    }
  }
  const air=(...points)=>["air",...points], ship=(...points)=>["sea",...points], trail=(...points)=>["land",...points];
  const paths={
    "cell dinner":"Akihabara follows the expulsion from Manila. A hotel and a meeting with Avi intervene before Goto-Sama.",
    "dinner beach":"Return jumps from the promise mailed in Tokyo to a boat already beached in Kinakuta.",
    "beach boat":ship([1006,459]),"boat pal1":ship([1051,443],[1075,429],[1084,402]),
    "pal1 pal2":ship([1108,379],[1126,350],[1147,321]),"pal2 mind":ship([1161,303],[1183,279],[1210,257]),
    "mind tower":ship([1233,206],[1216,191],[1196,188]),
    "tower church":"Return. Matthew drives Randy from the village church to the mission while Randy sleeps. The inset changes scale.",
    "church gorge":trail([1312,885],[1263,880],[1191,863],[1203,840]),
    "gorge church":"Liquidity cuts to the evacuation. No precise path for carrying Amy back to the compound is given.",
    "church gol":trail([1301,894],[1257,887],[1190,860],[1171,829]),
    "west moor":trail([293,102],[255,72]),"moor iowa":trail([220,66]),
    "iowa princ":trail([254,97],[306,98]),"princ pearl":"Barrens moves from study to naval service. Pearl Harbor is a separate inset.",
    "pearl london":"Indigo gives the order for London. Londinium picks up in England.",
    "london park":trail([148,541]),"park london":trail([145,542]),
    "london outer": "Qwghlm House is a London address. The Castle opens the island story after the voyage north.",
    "outer caesar":ship([60,347]),
    "caesar bris":"Santa Monica and Brisbane change theatres, with California between the two assignments.",
    "bris man":"The Basement picks up Waterhouse’s work in Manila. No flight path is drawn between maps.",
    "man corr":ship([1181,144],[1170,149]),"corr cem":"Cribs resumes the Manila story at the funeral in Makati.",
    "sh corr":"Seaweed recalls the departure from China. The approach past Bataan is enlarged on the Philippine sheet.",
    "corr bay":ship([1164,142]),"bay man":ship([1180,135]),"man san":trail([1199,137]),
    "san bay":trail([1195,142],[1188,144]),"bay gc":"Burn ends in evacuation. Guadalcanal finds Bobby fighting on another island.",
    "nor caesar":"Spearhead resumes after the Norway mission, with the surviving force recalled on its way to Qwghlm.",
    "caesar outer":ship([79,346]),"outer channel":"Shinola recalls the weeks on Qwghlm. Seeky finds Bobby and Root aboard U-691, far to the south.",
    "channel dover":ship([134,566],[145,561]),
    "dover northsea":ship([165,542],[171,529]),
    "northsea norr":"Seeky supplies a proposal to seek refuge in Sweden. D confirms the arrival without giving a sailing track through the Danish straits.",
    "san fort":"Fall finds Bobby airborne after the street fighting in Manila. The fort stands in the water off Corregidor.",
    "cove2 strait":"Landfall gives a tropical cove. Black Chamber offers a broad search area. Passage begins with the boat already under attack.",
    "strait course":ship([1144,268],[1120,274],[1086,283]),
    "course wreck":ship([1042,321],[1039,360],[1048,382]),
    "norr stock":"The General reconstructs the steps of Bobby’s departure from Sweden beginning at Stockholm.",
    "stock sf":"A chain of helpers carries Bobby west. The General resumes his account at San Francisco Bay.",
    "sf nou":"The General attributes the passage to fellow Marines. The two harbours sit on separate maps.",
    "nou bris":air([864,519],[838,534]),"bris holl":air([833,495],[804,439],[766,386]),
    "holl cove":"The General sets Bobby’s assignment. Glory finds him operating in Luzon, reached by an uncharted transfer.",
    "cove conce":trail([1165,91],[1172,101]),"conce lag":trail([1191,119],[1181,154],[1202,161]),
    "lag man":"The Battle of Manila resumes beside the burning city after the encounter with Glory.",
    "bism coral":ship([759,386]),"coral sand":ship([752,393]),"sand village":trail([747,394]),
    "village pan":trail([739,390]),"pan village":trail([737,393]),
    "site camp":"The bedsheet in Bundok changes the scale from an unnamed volcanic district to the works.",
    "camp gorge":trail([1191,863],[1202,843]),"gorge gol":trail([1192,816],[1173,810]),
    "gol ridge":trail([1156,780],[1148,759]),"ridge lake":trail([1115,757],[1097,773]),
    "lake gorge":"Christmas 1944 skips forward from inspection to the unloading of the convoy.",
    "gol tunnel":trail([1136,806]),"tunnel lake":trail([1098,802],[1086,793]),
    "sf airport":"The San Francisco leg crosses the edge of the Pacific chart. Midway appears on the display alone.",
    "airport airportM":"The Manila flight in Novus Ordo Seclorum changes map scale. The gate and the landing are different scenes.",
    "airportM hotel":trail([1195,147]),"hotel off":trail([1191,140]),
    "off bay":"Corregidor opens aboard Glory IV. The walk down to the boat is omitted.",
    "bay corr":ship([1169,143]),"corr airportM":"Kinakuta recalls a departure from Manila after the cable reconnaissance.",
    "airportM kin":air([1086,202],[992,355]),"kin crypt":trail([977,418],[981,428]),
    "crypt wreck":"Wreck puts Randy near Palawan. His work underground and aboard Glory IV takes place on different trips.",
    "wreck man":"Crunch takes up the inquiry ashore. A return sailing track is unknown.",
    "man pass":trail([1188,110],[1194,87]),"pass hoard":trail([1193,47],[1200,48]),
    "hoard seat":"Origin and Seattle move the search to family effects. The California episodes intervene.",
    "seat la":"The Most Cigarettes and Pontifex place Randy back in California, with the raid at Ordo.",
    "la kin":"The Primary opens another Kinakuta visit after Randy’s escape from Los Altos.",
    "kin airportM":air([1010,375],[1089,253],[1167,182]),
    "airportM cell":"Bust stops at customs. Captivity resumes under detention and the private cell comes later."
  };

  route("randy","Randy Waterhouse","The last voyage. Unload in Kinakuta, sail the length of Palawan, then change vehicles twice before the climb on foot.",[
    ["cell","result","Already in hand","Arethusa · last paragraphs before The Basement",
      "In Manila custody Randy learns the real location while a watcher sees fictitious sites. By the time he is expelled to Tokyo, he has something to compare with the builder’s memory.",[novel,kirkus],
      [{hash:"#cryptonomicon-itinerary?item=week",label:"A week in the cell"}]],
    ["dinner","slips","The two slips","Goto-Sama · exchange of cards after the main course",
      "Avi has shown a bar. Goto Dengo and Randy each write the seconds of latitude and longitude to one decimal place. The numbers match. Anyone finding a card would still lack the degrees and minutes.",[novel],[timeline("slips","When the papers agree")]],
    ["beach","unloading","One cargo ashore","Return · crates at Tom Howard’s house",
      "At sunset Leon unloads bars onto Kinakuta sand. Tom’s narrow railway climbs the steep slope. One plastic box cracks, revealing perforated gold leaves under coral. The buried stock is still on Luzon.",[novel],[timeline("cargo","Bobby’s report")]],
    ["boat","return","Sailing after the toast","Return · Doug wishes them smooth sailing",
      "Leon takes on supplies after the unloading. Randy spends the next four days on the deck of the pamboat while goods travel below his feet. He has shaved off his goatee in preparation for the return."],
    ["pal1","palawan-one","First Palawan call","Return · first of two Palawan calls",
      "Leon follows shallow water around the Sulu Sea. The chapter counts two Palawan stops but names neither port. The southern mark records the first in a northbound sequence."],
    ["pal2","palawan-two","Second Palawan call","Return · Palawan before Mindoro",
      "The second call puts Randy on a coast he saw earlier from an airliner. Fuel and barter explain the calls collectively. The text gives no division of the transactions between them."],
    ["mind","mindoro","Last island call","Return · one stop on Mindoro",
      "The crew makes one more stop on Mindoro. The island marks the end of the named supply calls, leaving the landing village unnamed. The drawn coastwise course is approximate."],
    ["tower","bells","A waiting car","Return · bell tower in volcanic stone",
      "Randy says goodbye to Leon, walks up from the landing and clears the location from his GPS. Matthew waits outside the old Spanish church with a conspicuous vehicle, a priest and a policeman."],
    ["church","trek","A second church","Return · Sunday morning and Root’s chapel",
      "After the drive Randy wakes at a recently built compound. A Sunday service ends. Root comes out of the chapel. By Randy’s estimate just four and a half kilometres separate him from the target."],
    ["gorge","danger","A wound by the river","Return · waterfall / Cayuse · arrow",
      "The party reaches water where a lahar opened the forest. At a waterfall Randy gets a reading close to zero distance. A blast sounds overhead. Farther into the confrontation, an arrow strikes Amy."],
    ["church","retreat","Back with Amy","Liquidity · doctor and blockade",
      "The party carries Amy back to the mission. A doctor treats her leg, which becomes infected. Wing blocks them in for a week. Even with a position in hand they cannot immediately recover the treasure.",[novel],[timeline("bank","The broken crate")]],
    ["gol","recovery","A return to the site","Liquidity · equipment train and ceremony",
      "Randy stays close to the imaging crew as equipment moves through the forest. Doug recalls the staircase at San Agustin before the last operation. Gold finally reaches the river.",[novel],[timeline("melt","The final flow")]]
  ]);
  route("lawrence","Lawrence Waterhouse","Family moves and naval orders. A church organ and a wartime office each give Lawrence a chance to see behind a performance.",[
    ["west","organ","The chapel machinery","Barrens · organ repair in Virginia",
      "At the college where his father teaches, Lawrence helps with repairs. The sounds he knows by ear come apart into individual actions. The town stands for the fictional college.",[opening]],
    ["moor","move","After the resignation","Barrens · Godfrey returns north",
      "Godfrey brings his son to Moorhead near Bunyan and Blanche after Alice’s illness. The move accounts for father and son. It leaves Alice’s itinerary open.",[opening]],
    ["iowa","band","An engineer in the band","Barrens · ROTC",
      "Music earns Lawrence a place in the band while he studies engineering at Iowa State. The next move depends on Blanche’s intervention.",[opening]],
    ["princ","hall","Al in Fine Hall","Barrens · scholarship and conversations with Alan",
      "Blanche helps secure the scholarship. At Princeton Lawrence meets Alan Turing. As the friends talk about machinery, the organ of his childhood becomes an example he can explain.",[opening]],
    ["pearl","indigo","From hospital to Hypo","Indigo · aftermath of the attack",
      "A short hospital stay follows the attack. Lawrence’s musical naval service gives way to work at Station Hypo. An urgent order arrives sending him to England.",[novel,kirkus]],
    ["london","blackout","Navigating the blackout","Londinium · walk to the meeting",
      "Lawrence tries to read the shape of London from the light and dark of its streets. The briefing asks what visible actions might betray a source of secret information.",[novel,author]],
    ["park","train","The special train","Tube · Bletchley Depot",
      "Lawrence watches a special train depart, travels to the depot and follows the stream of workers into the woods. Chattan calls the park their nominal headquarters.",[novel,reprint]],
    ["london","house","A London office","Qwghlm House · audience with the Duke",
      "The mannequin and the grey wool announce a Qwghlmian institution. The Duke discusses a castle. Lawrence has yet to see the island."],
    ["outer","castle","The weather station","The Castle · arrival / Huffduff · antenna",
      "Lawrence first glimpses Outer Qwghlm through a scupper. From the island he can measure how conspicuous an installation will be to the local population."],
    ["caesar","reef","An exposed boat","Spearhead · ten miles north of Qwghlm",
      "Chattan and Shaftoe join Waterhouse at the stranded U-553. The sea rocks a vessel that the reef has already opened. This wreck belongs to the northern theatre."],
    ["bris","mary","The second organ","Brisbane · waiting for orders / Organ · Inner Qwghlm service",
      "After weeks of waiting in Brisbane, Lawrence finds another piece of Qwghlm in the expatriate congregation. He follows Mary to church and hears the trouble with its organ."],
    ["man","basement","Ruins and records","The Basement · Mr Gu and headquarters",
      "Waterhouse seeks Mr Gu in the ruins and works through the night. The surviving records in Manila concern people dispersed across occupied Asia."],
    ["corr","cable","A voice from London","Project X · conversation with Alan",
      "Lawrence is on Corregidor in Manila Bay. Alan speaks from London. The line connects the old Princeton friends without putting them in the same room."],
    ["cem","cribs","An appointment","Cribs · US military cemetery, Makati",
      "A funeral announcement and a reply from a submarine give Lawrence a meeting place. He watches the gathering disperse and follows a lead south of the city."]
  ]);
  route("bobby","Bobby Shaftoe","The last peacetime hours. A sighting at the mouth of the bay leads to a lesson in carrying weight at San Agustin.",[
    ["sh","turn","Boxes in the road","Prologue · Kiukiang Road, 16:45",
      "Wiley turns toward the Bund on 28 November 1941. Bobby balances on the moving truck and estimates the blocks still to go. The church and the seawall belong to a later shore.",[opening]],
    ["corr","pass","Round Bataan","Seaweed · ship passes Corregidor",
      "The regiment prepares for arrival. Bobby sees the island as the ship passes it. The marker records passage offshore, without a landing."],
    ["bay","water","A change of swell","Seaweed · coming into the bay",
      "The swell subsides inside the mouth of the bay. Colour and smell come first. The city and Bobby’s memory of Glory come into focus together."],
    ["man","visit","A formal call","Seaweed · the Pascual residence",
      "On Sunday 7 December Bobby goes up to the reception room. The studied formality of tea and a farewell from the balcony precede a second, much less public departure."],
    ["san","stairs","Granite ballast","Seaweed · Glory’s lesson on the stairs",
      "Glory has Bobby carry her up and down the staircase. The stone treads made a much longer journey as ballast. Doug will remember his father carrying him on these same stairs."],
    ["bay","wall","The seawall","Seaweed · end of the night / Burn · the alarm",
      "The lovers are together on the seawall when the war overtakes them. Bobby gets Glory back to her family. His expectation that he can check on her the next day will prove costly."],
    ["gc","island","A different shore","Burn · night departure / Guadalcanal · the isolated Marine",
      "Bobby leaves Manila by night. The narrative returns to him short of supplies on Guadalcanal. Aloft later revisits the rescue that brings Enoch Root into his life."]
  ]);
  route("detachment","Shaftoe in northern waters","Follow the cover operation to the actual stranded U-boat, then Bobby’s report about the markings on the bars.",[
    ["nor","ram","An intentional wreck","Ram · orders and impact",
      "The instruction drawn up in Huffduff becomes a physical collision. The men have to get themselves off the grounded ship and head for Sweden. The latitude is conjectural.",[novel,author]],
    ["caesar","board","The split in the hull","Spearhead · U-553 at Caesar’s Reef / Seeky · recollection",
      "Bobby accompanies Chattan and Waterhouse to the reef when most of the unit goes ashore. His later description of gold concerns this boat, well away from Palawan."],
    ["outer","quarters","Weeks together","Shinola · Bobby remembers Qwghlm",
      "While trying to follow an argument on a ship, Bobby thinks back to the weeks he spent with the men on Qwghlm. The stop is retrospective."],
    ["channel","channel","A storm in the Channel","Seeky · Bischoff checks the weather",
      "Now aboard U-691, Shaftoe has been questioned about the gold he saw on U-553. Bischoff turns his boat into the English Channel. Heavy weather determines what he can risk on the surface."],
    ["dover","dover","Noon in the strait","Seeky · U-691 in the storm",
      "The boat runs through the Strait of Dover around noon the following day. The weather makes a difference between being seen on a screen and being vulnerable to aircraft."],
    ["northsea","charts","A request for charts","Seeky · Bobby in the control room",
      "In the North Sea, Bobby comes to talk to Bischoff with Root. He asks for charts of Sweden. His knowledge of the depths in one small bay makes his proposed refuge practical."],
    ["norr","sweden","A church basement","D · mail for the crew / Conspiracy · message from Norrsbruck",
      "Bischoff has brought the men of U-691 to Sweden. Root and Bobby’s presence in Norrsbruck becomes known through a message. The map offers a regional setting for the fictional town."],
    ["stock","leave","The first handoff","The General · recollection of the embassy contact",
      "A British Embassy contact routes Bobby through a Stockholm café, a car and a waiting floatplane. His next objective is the Pacific."],
    ["sf","docks","A way west","The General · the naval waterfront",
      "At the piers on San Francisco Bay, Bobby turns to the Marines for help. Their ability to get him to New Caledonia has limits once he reaches the boundary between commands."]
  ]);
  route("orders","Bobby’s return to Luzon","Help from fellow Marines takes Bobby to the frontier between commands. Family news then changes his course on Luzon.",[
    ["sf","bay","Naval piers","The General · seeking transport",
      "With his tattoos covered and his hair grown out, Bobby still knows how to make himself known to the men guarding the waterfront."],
    ["nou","noumea","The command boundary","The General · New Caledonia",
      "Ships and mineral dumps crowd the harbour at Nouméa. The distance to Brisbane looks short beside the difficulty of moving from one command’s territory to the next."],
    ["bris","flight","Tail gunner’s view","The General · Tipsy Tootsie",
      "Aboard the Liberator, Bobby sees the runway come disconcertingly close to his seat. In Brisbane he learns that the General has moved again."],
    ["holl","brief","A new assignment","The General · headquarters in New Guinea",
      "Bobby reaches the General at Hollandia. His son’s name pleases the General. The work ahead will ask more than the combat skills that got Bobby this far."],
    ["cove","zambales","A concealed landing","Glory · cove below Mount Pinatubo",
      "The resistance uses a tiny cove on the west coast north of Subic Bay. The crossing inland leads through high country into rice paddies. The cove symbol is approximate."],
    ["conce","birth","A name on file","Glory · Mr Calagua in the lowlands",
      "Near Concepcion, a conversation supplies news of Glory and her son. Mr Calagua points to a birth certificate. Bobby learns the name of his child."],
    ["lag","glory","Across the shallows","Glory · the sandbar at dawn",
      "Bobby works around Manila to the plain between the bay and the lake. Despite pressure to go directly to the fighting, he goes out on the water to see Glory."],
    ["man","will","The burning city","The Battle of Manila · will and waterfront",
      "Bobby names Douglas MacArthur Shaftoe in his will. The river and the walls of Intramuros divide the city into obstacles between him and his family."],
    ["san","doug","A father on the stairs","Glamor · inside San Agustin",
      "Once inside the church Bobby recognises Glory in a little boy’s face. He picks him up and takes him through the wreckage to the granite staircase.",[novel],[timeline("doug","The second ascent")]],
    ["fort","fall","Near Corregidor","Fall · the last descent",
      "Bobby sees Corregidor below and a different structure in the water beside it. His landing amid the antennas on the concrete fort is his last assignment. The boy stays in his thoughts."]
  ]);
  route("bischoff","Bischoff and the V-Million","The Philippine end of the submarine story. The cove is conjectural and the final position follows Randy’s approximate location in Wreck.",[
    ["cove2","meeting","Two vessels meet","Landfall · the Gertrude runs aground / Black Chamber · the coastal circle",
      "Rudy and Otto come in from the Pacific aboard a sailing ship. Bischoff’s crew watch them ground on coral and row the last distance to the V-Million. The coast indicated later by a circle on a map supplies only a broad setting."],
    ["strait","attack","Clear water","Passage · beneath the hunting aircraft",
      "A sailor used to the Baltic finds the transparency of Mindoro Strait disturbing. Bischoff can feel the turbines working through a bulkhead even when the blast has left him nearly deaf."],
    ["course","night","Nightfall in the passage","Passage · the run after sunset",
      "By sunset the boat has covered several hours of the Palawan Passage. Bischoff hopes the search is concentrated far behind him. His confidence in the distance he has put between himself and the aircraft will fail."],
    ["wreck","stern","A reef gives way","Passage · impact / Lavender Rose · the briefcase",
      "A direct hit tears open the stern. The hull settles against coral. Rudy stays with the papers as Bischoff heads for the hatch. The later divers’ catalogue gives the reader another way to enter the same compartment.",[novel],[timeline("passage","The loss of the V-Million")]]
  ]);
  route("goto","Goto Dengo","From a wrecked transport to a freshwater stream. Zoom in for the reef and village, which have no secure geographical fixes.",[
    ["bism","skip","A transport goes down","Skipping · low bombers over the Bismarck Sea",
      "The men on deck are travelling to New Guinea. The sinking leaves Goto Dengo in a current that threatens to scatter the swimmers between New Britain and New Guinea."],
    ["coral","coral","The hard edge","Afloat · the coral head",
      "After the sharks at night, the next blow has a different source. The rising white mass ahead is coral. Breaking waves throw the men across it into a lagoon."],
    ["sand","sand","A strip of grass","Afloat · the Tokyo boy’s fall",
      "A snake catches the boy’s forearm in the surf. He reaches the sand and dies. Goto Dengo finds that the narrow strip behind them has brackish water on its far side."],
    ["village","food","Smoke and food","Afloat · clearing beyond the water",
      "Searching for fresh water, Goto Dengo follows the lagoon and loses his bearings. A steaming pot in a clearing draws him toward people he fears."],
    ["pan","river","A useful skill","Cannibals · the wok in the river",
      "A stream of cold water cuts through the marsh country. Goto Dengo uses a cooking vessel to demonstrate how to extract gold flakes from the bed."],
    ["village","soldiers","An interrogation","Cannibals · return from panning",
      "He brings back a small quantity of gold dust and finds soldiers attacking the villagers. The lieutenant questions the survivor as though his dependence on his hosts were a crime."]
  ]);
  route("works","Goto Dengo at Bundok","Read the topography first as a plan on linen, then through an inspection and a swimmer’s escape. The two rivers flank the same basalt divide.",[
    ["site","plan","Crosses on linen","Bundok · Mori pins up the bedsheet",
      "Goto Dengo first reads churches into the pencil crosses. They mark summits. Five streams run from the three heights. Two combine to form the Tojo and a neighbouring valley will hold Lake Yamamoto."],
    ["camp","camp","A road in the stream","Golgotha · barracks / Rock · inspection",
      "The lower banks of the Tojo carry the camp. During the dry season the workers have made a road in the channel itself. An inspecting general can travel up it by car."],
    ["gorge","road","End of the drive","Rock · turn below the waterfall",
      "The walls rise above the car. As the river widens below the falls, the road turns into the rock. Everyone gets out. The abrupt end of the visible road is part of the design."],
    ["gol","basalt","Inside the spur","Rock · inspection of the main drift",
      "Goto Dengo puts the party between the rivers, deep below the surface of a basalt ridge. A passage in the rock connects two watersheds that look separate from above."],
    ["ridge","over","Across the divide","Rock · the hike after the inspection",
      "The party goes up and over the ridge to examine the new lake. The surface walk gives a second measure of the ground just described underground."],
    ["lake","inspection","The impounded water","Rock · Lake Yamamoto",
      "Dense forest surrounds the reservoir. On the map in Bundok the swollen channel had distinguished this valley from the narrower Tojo. The lake becomes the outlet for the survivors."],
    ["gorge","stamp","A broken crate","Christmas 1944 · truck at the entrance",
      "Goto Dengo rides upstream after the shooting. Filipino workers lie dead at the entrance. He takes an ingot from the bloody water and sees the Bank of Singapore stamp.",[novel],[timeline("bank","An ingot in the river")]],
    ["gol","sealed","The last convoy","Buddha · damp crates / Deluge · retreat",
      "Other bank names, European cities and diamonds complicate the earlier evidence. Goto Dengo returns underground with his companions before water fills the workings."],
    ["tunnel","air","Breaths below ground","Deluge · the Bubble and the shafts",
      "Air trapped in the workings gives the swimmers places to rest. Rodolfo fails to return to the others. The route traces survival through the flooded divide."],
    ["lake","surface","Back in open water","Deluge · the last swim",
      "Following repeated stops for air, the passage opens into Lake Yamamoto. Goto Dengo surfaces at night. He treads water while Bong kneels on the shore."]
  ]);
  route("survey","Randy’s cable survey","First the display in an aircraft, then a walk and a boat trip to test what a cable proposal looks like on the ground.",[
    ["sf","depart","Across the Pacific","Novus Ordo Seclorum · the earlier leg",
      "Randy gives Avi the endpoints of his flight. The onboard display includes Midway, whose place on a graphic establishes no landing.",[opening]],
    ["airport","gate","The gate at Tokyo","Novus Ordo Seclorum · call to Avi",
      "A Manila departure gate and a large television are still in Japan. A different aircraft will take Randy on the next leg.",[opening]],
    ["airportM","arrival","The algal bloom","Novus Ordo Seclorum · banking over the bay",
      "A change from fluorescent drink to the red streaks below the plane marks the descent. Randy takes out his passport. Now he really is in Manila."],
    ["hotel","forays","The hotel lobby","Forays · room at the Manila Hotel",
      "Avi’s distant reservation has turned into a base of operations. Randy contrasts this cavernous public interior with the work he has left behind in California."],
    ["off","walk","Checking the sightlines","Pedestrian · top floor in Intramuros",
      "Randy walks the city with a receiver, then climbs to the rented office between the cathedral and Fort Santiago. Clear air lets him see the island that features in the company presentation."],
    ["bay","glory","On Glory IV","Corregidor · out among the anchored ships",
      "The horizon disappears into the humid air. Amy moves between the divers while Randy tries to connect the photographs aboard with the survey he hired the company to do."],
    ["corr","bridge","The island in profile","Corregidor · Amy calls Randy to the bridge",
      "The foreshortened island looks very different from the outline on a map. Randy sees its profile from the boat. This stop marks an approach."],
    ["airportM","flight","A delayed departure","Kinakuta · Randy remembers the gate at Ninoy Aquino",
      "Randy has time to study the other passengers in Manila. Only when he can see the walled garden at their destination does he understand why so many have made the journey."],
    ["kin","garden","A city reoriented","Kinakuta · the map in a veteran’s memoir",
      "The old palace provides a point of comparison in a transformed capital. Beside it a Japanese garden covers a mass grave. The flight has brought mourners as well as business travellers.",[novel,wired]],
    ["crypt","visit","Under the mountains","Crypt · Tom, Randy and Steve in the passage",
      "The slopes that hem in the city make the drive surprisingly short. Here a passage leads to a proposed place for keeping records safe, a different excavation from the repository in Luzon.",[novel,wired]]
  ]);
  route("archive","Randy and the family archive","A wreck, a separate find north of Manila and a set of family photographs send Randy back to Asia. Doug and Amy accompany different parts of the investigation.",[
    ["crypt","past","A copied memoir","Crypt · reading McGee",
      "Randy sorts through McGee’s account for its short Kinakuta episode. The veteran’s route through New Guinea and the Philippines survives in that account."],
    ["wreck","lavender","The Palawan papers","Wreck · position in a message / Lavender Rose · the cataloguing table",
      "Randy gives his position near Palawan. Doug studies enlarged photographs and the divers catalogue their finds. A note recovered from this wreck brings the Waterhouse name into the expedition."],
    ["man","doug","A question over dinner","Crunch · Doug asks about Lawrence / Hoard · the radio link",
      "Doug asks about Randy’s grandfather. The later expedition separates the Shaftoes. Amy stays behind in Manila to keep in touch by radio."],
    ["pass","pass","Terraces and checkpoints","Hoard · report on the northbound jeepney trip",
      "Randy and Doug work their way out of Manila in a jeepney. A pass looks over rice terraces. Mud and the state of the roads make progress hard to measure by distance."],
    ["hoard","other","A stack in the jungle","Hoard · counting with Doug",
      "Guides lead the men on foot to a stack of bars. Randy records serial numbers and a Bank of Singapore mark here too. This find north of Manila is separate from Golgotha south of the lake."],
    ["seat","photo","Grandmother’s photographs","Origin · wrapped effects / Seattle · sorting the photographs",
      "At the family gathering a box of photographs comes out. Amy identifies Lavender Rose as the wedding china and dates the wedding to September 1945, four months after the submarine went down."],
    ["la","raid","A drive salvaged","Pontifex · Ordo raid / Bust · the recovered drive",
      "Randy’s memories of leaving Los Altos are patchy. The physical drive he got out survives the journey. Its contents can travel further than the original device."],
    ["kin","spare","A night at Tom’s","The Primary · arrivals / Bust · the previous night",
      "Doug meets Randy in Kinakuta. After a night at Tom’s, Randy buys a replacement laptop and copies the data before flying back to Manila."],
    ["airportM","customs","Stopped before Amy","Bust · baggage inspection",
      "He sees Amy waiting beyond customs. An inspector holds up a small plastic bag and points to a pocket in Randy’s luggage. The two never complete the expected greeting."],
    ["cell","root","A neighbour","Captivity · private cell / Wisdom · next door",
      "The private cell changes the conditions of Randy’s confinement. Enoch Root’s presence next door gives him someone with whom to debate the destination of the treasure.",[novel,kirkus]]
  ]);

  for(const [name,kind,points] of [
    ["London to Bletchley","rail",[anchors.london,[148,541],anchors.park]],
    ["The north road","highway",[anchors.man,[1188,110],[1194,87],anchors.pass]],
    ["Return · the Sulu Sea","sealane",[anchors.boat,[1051,443],[1075,429],[1084,402],anchors.pal1,
      [1108,379],[1126,350],[1147,321],anchors.pal2,[1161,303],[1183,279],[1210,257],anchors.mind,[1233,206],[1216,191],[1196,188],anchors.tower]],
    ["Rock · the Tojo road","road",[anchors.camp,[1191,863],[1202,843],anchors.gorge,[1192,816],anchors.gol]],
    ["Return · the forest path","track",[anchors.church,[1312,885],[1263,880],[1191,863]]]
  ]) land.roads.push({name,kind,points,minZoom:1});
  return {
    name:"Two slips of paper",anchors,scene,land,passages,
    sources:[...sources,"https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/",
      "https://www.naturalearthdata.com/downloads/50m-physical-vectors/",
      "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_lakes.geojson",
      "https://volcano.si.edu/volcano.cfm?vn=273060"],
    note:"Read each frame at its own scale. Natural Earth shorelines locate the real coasts. The volcanic field below Laguna de Bay gives a regional setting only. Kinakuta, Qwghlm and Bundok are fictional. The lower right redraws the five headwaters and divide of the linen plan in Bundok and the inspection in Rock. The upper branches, mission and return trail are schematic. The lower left and centre compare a test of knowledge with the cargo already recovered.",
    geography:{chart:"land",allEstimated:true,climate:"none",symbolScale:.63,panels:{x:[426,931],y:[610]},cartouche:[688,160]},
    places:{settlements,titles,regions},
    books:books("Journeys connect episodes. Regional marks stand for encounters offshore, unnamed calls, fictional towns and close city addresses. The wreck at Caesar’s Reef, the Palawan salvage and the northern find have separate histories. No stamp proves ownership of a particular bar.",routes)
  };
}

// The URL of an edition is useful for identification. Keep the evidence for
// later scenes with the passage itself, including in the packed volume index.
// The kit takes web references at the top level and the full bibliography in
// geography and the book. Both lists use the same indexes for literary marks.
function indexChapters({sources:urls,geography:g,books:[book]}) {
  const chapters = [
    "Novus Ordo Seclorum|Forays|Pedestrian|Galleon|Corregidor",
    "Seaweed|Burn|Guadalcanal|Aloft",
    "Indigo|Londinium|Tube|Ultra|Qwghlm House|The Castle",
    "The Spawn of Onan|Non-Disclosure|Kinakuta|Crypt",
    "Huffduff|Ram|Spearhead|Shinola|Seeky",
    "Skipping|Yamamoto|Afloat|Cannibals",
    "D|Conspiracy|Rocket",
    "Wreck|Lavender Rose|Crunch|Hoard",
    "Brisbane|Courting|Organ|Pages|Computer|Slaves",
    "California|Origin|Seattle",
    "The General|Glory|The Battle of Manila|Glamor|Fall",
    "Bundok|Golgotha|Rock|Christmas 1944|Buddha|Deluge",
    "Pontifex|The Primary|Bust|Captivity|Wisdom|Metis",
    "Arethusa|Akihabara|Goto-Sama",
    "The Basement|Project X|R.I.P.|Cribs|Black Chamber",
    "Landfall|Passage",
    "Return|Cayuse|Liquidity"
  ].map(s=>s.split("|"));
  const marks = g.events || g.spec?.samples || book.routes.flatMap(r=>r.visits);
  const byTitle = mark => mark.locator.split(" / ").map(p=>p.split(" · ")[0]);
  const cited = new Set(marks.filter(m=>!m.refs.includes(opening)).flatMap(byTitle));
  const index = new Map();
  const bibliography = [...sources];
  for (const group of chapters) {
    const selected=group.filter(ch=>cited.has(ch));
    if (!selected.length) continue;
    const n=bibliography.length;
    bibliography.push("Neal Stephenson, Cryptonomicon (Avon, 1999), "+selected.join(", ")+
      ". Checked against an unofficial English transcription.");
    for(const ch of selected) index.set(ch,n);
  }
  for(const mark of marks) {
    if (mark.refs.includes(opening)) continue;
    const extra=byTitle(mark).map(ch=>{
      assert(index.has(ch),ch);
      return index.get(ch);
    });
    mark.refs=[...new Set([...mark.refs,...extra])];
  }
  g.sources=[...bibliography,...urls.slice(sources.length)];
  book.sources=bibliography;
  if(g.events) {
    const byId=new Map(g.events.map(e=>[e.id,e]));
    const byName=new Map(g.events.map(e=>[e.name,e]));
    for(const link of g.links) link.refs=refs(byId.get(link.from),byId.get(link.to));
    for(const route of book.routes) route.refs=refs(...route.stops.map(name=>byName.get(name)));
    g.chronology.refs=refs(...g.events);
  } else {
    for(const route of book.routes) route.refs=refs(...route.visits);
  }
}

function write(suffix, make) {
  const key = id + suffix, target = process.argv[2];
  if (target && path.basename(target) !== key) return;
  const {anchors,...view} = make();
  indexChapters(view);
  const {dir,spec} = writeSheet(target || path.join(__dirname,"../../data",key),{id:key,...common,...view});
  if (anchors) {
    // The kit checks distances numerically. Restore the shared names for editing.
    const names = new Map(Object.entries(anchors).map(([k,p])=>[p,k]));
    writeJSON(spec,{...JSON.parse(fs.readFileSync(spec,"utf8")),anchors});
    for (const spot of Object.values(view.places.settlements)) spot.at = names.get(spot.at);
    for (const road of view.land.roads) road.points = road.points.map(p => names.get(p) ?? p);
    for (const k of ["places","land"]) writeJSON(path.join(dir,k+".json"),view[k]);
  }
  const [world] = compile({spec}).worlds;
  const bytes = Buffer.byteLength(renderThumbSVG(world)), limit = plateLimit(world);
  assert(bytes < limit, key);
  console.log(key,bytes,"bytes of",limit);
}
write("",profile);

// Horizontal positions count disclosures, even when a character remembers a
// previous journey. Vertical position follows the teller or the object.
function chronicle() {
  const tracks = [
    ["journey","Bobby","And Glory","#276044"],
    ["reading","Intelligence","Lawrence and Alan","#27516d"],
    ["build","Goto Dengo","And the site","#814736"],
    ["metal","Cargo","Ships and bars","#915419"],
    ["paper","Records","Avi and Doug","#853759"],
    ["modern","Randy","And Amy","#2c605e"]
  ].map(([id,label,sublabel,tint])=>({id,label,sublabel,tint,kind:"thread"}));
  const segments=[],eras=[],events=[],ticks=[];
  function part(id,label,rows,breakAfter=true) {
    const t0=events.length+segments.length,t1=t0+rows.length+1;
    segments.push({id,t0,t1,weight:rows.length+1,mode:"linear",breakAfter});
    eras.push({id,segment:id,t0,t1,label});
    rows.forEach(([key,lane,name,locator,note,tick,refs=[novel]],i)=>{
      const t=t0+i+1;
      events.push({id:key,t,segment:id,era:id,track:tracks[lane].id,name,kind:"milestone",major:true,
        readingOrder:events.length+1,date:locator.split(" · ")[0],locator,note,refs,books:[title]});
      if(tick) ticks.push({t,segment:id,label:tick,major:true});
    });
  }
  part("preview","Signals across water",[
    ["turn",0,"Bobby turns","Prologue · 28 November 1941, 16:45",
      "Wiley turns the truck into Kiukiang Road. Bobby Shaftoe estimates two blocks to the Bund in Shanghai, with a vessel waiting. The quarter hour matters because the street ahead fills with people on another deadline.","Prologue",[opening]],
    ["notes",3,"Notes for silver","Prologue · the last minutes of business",
      "The porters’ boxes lead into an account of how banks present a rival’s notes for silver just before closing time. The ship and the teller’s window give two different meanings to being late.",null,[opening]],
    ["alpha",0,"Station Alpha","Prologue · antenna and final haiku",
      "Bobby recalls the station personnel and an earlier poem about an antenna. His ability to get the equipment through the streets exceeds his knowledge of what the equipment can tell its operators.",null,[opening]],
    ["organ",1,"Inside the organ","Barrens · chapel in West Point, Virginia",
      "The narrative turns back to Lawrence Waterhouse’s childhood. At five he can work out a fugue. At twelve a repair job lets him see how the instrument produces the sounds that he knows.",null,[opening]],
    ["alan",1,"Al at Princeton","Barrens · Fine Hall and the Delaware Water Gap",
      "After his father moves to Moorhead and Blanche helps him win a scholarship from Iowa State to Princeton, Lawrence finds a friend in Alan Turing. He can use the chapel organ to explain a machine to Alan.",null,[opening]],
    ["display",5,"Tokyo gate","Novus Ordo Seclorum · phone call to Avi",
      "Lawrence’s grandson Randy reports the curious prominence of Midway on his flight display. The name Manila on the departure gate still belongs to a scene in Tokyo. The next leg remains ahead.","The call",[opening,author]],
    ["landing",5,"The red bay","Novus Ordo Seclorum · descent and passport",
      "Later in the chapter a view through the window takes the place of the little map. Red streaks cross Manila Bay as the plane banks. Randy gets out his passport on arrival."],
    ["swell",0,"Past the island","Seaweed · 7 December 1941 in Manila",
      "Another approach to Manila, now by ship. As the regiment passes Corregidor, the swell drops. Bobby puts words to the smell of the city before he can get ashore to visit Glory."],
    ["granite",0,"Granite steps","Seaweed · Glory’s story on the staircase",
      "Glory tells Bobby where the stone came from and makes him carry her both up and down the stairs. A cargo once used for ballast has turned into architecture, heavy enough to remember in his muscles."],
    ["hypo",1,"Station Hypo","Indigo · Pearl Harbor, hospital and orders",
      "Lawrence has come through the attack with injuries minor by the standards of the day. Music gives way to a naval posting in a basement. An order for immediate travel sends him on to London.",null,[novel,kirkus]],
    ["games",4,"Avi’s games","The Spawn of Onan · Randy awake in the Manila Hotel",
      "Business in Manila pauses for a history of the friendship behind it. Playing games together and making games into a business turn out to require different kinds of trust."],
    ["burn",0,"Cavite burns","Burn · farewell in darkness",
      "Bobby’s confidence that he can look in on Glory tomorrow evaporates as the Marines prepare to leave. He watches the base burn across the water and then the city recede in the night.","Burn"],
    ["walk",5,"The survey","Pedestrian · from the Manila Hotel to Intramuros",
      "Randy has spent his first weeks taking positions on foot. From the office high above Intramuros he checks the lines of sight. For once the air is clear enough to see Corregidor."],
    ["canal",0,"Cut off","Guadalcanal · supplies drifting to shore",
      "The story finds Bobby on another island with too little food or equipment. Here the sea determines what can reach men on shore, a reversal of the organised departure that took him from Glory."],
    ["galleon",4,"Two beacons","Galleon · the Epiphyte presentation",
      "The promotional film replaces the historic lookout fire on Corregidor with a communications installation. Epiphyte sells a plan for the future through the old problem of announcing a ship’s arrival."],
    ["cover",1,"The briefing","Londinium · London meeting on intelligence",
      "A naval briefing poses the central difficulty of Detachment 2702. Visible action might reveal what the Allies have learned. A second, plausible explanation for each success will have to be visible too.","London",[novel,author,reprint]],
    ["glory",5,"Glory IV","Corregidor · Amy opens the cabin door",
      "Aboard Glory IV, Amy calls Randy to the bridge to look at the island. The foreshortened silhouette seen from the deck differs from the familiar outline he has studied on maps."],
    ["train",1,"The depot","Tube · Bletchley station and the walk through the woods",
      "Two trains, a crowd of workers and a path through trees make up Lawrence’s introduction to Bletchley Park. Chattan identifies it as nominal headquarters while warning him how little time the unit will spend there."],
    ["evac",0,"Root’s account","Aloft · conversation about the Guadalcanal rescue",
      "Bobby hears the rescue story again from another participant. Root can describe the report he sent from his cabin and his own evacuation to Brisbane. The two men know different stretches of the same journey."],
    ["state",4,"A sultanate","Non-Disclosure · Avi on the status of Kinakuta",
      "Avi insists that Kinakuta has the standing of an independent country. The business case relies on who can make rules there as much as on the connections the partners can build.",null,[novel,wired]]
  ]);
  part("war","Two stranded boats",[
    ["mill",1,"The park at night","Ultra · view above the blast walls",
      "A walk through the working park gives Lawrence a new model of machinery on the scale of an institution. He sees material going in and out without being able to follow every intermediate operation.","Ultra"],
    ["garden",5,"Garden from above","Kinakuta · the palace in a wartime memoir",
      "Turning the old city plan until the palace lines up, Randy sees a walled garden over a mass grave. The delay at Manila airport returns to mind. Now the passengers around him make sense."],
    ["duke",1,"Wool in London","Qwghlm House · audience with the Duke",
      "The shop window, woollen clothing and paintings make a London address look like a small embassy. Waterhouse has read about the island whose castle the Duke is discussing. He has yet to set foot there."],
    ["crypt",5,"The Crypt","Crypt · the short drive and underground passage",
      "Tom Howard and Randy enter the proposed haven with their guide Steve. The drive has been short because the mountains rise just behind the city. The enterprise needs space in rock as well as a favourable government.",null,[novel,wired]],
    ["castle",1,"A scupper","The Castle · arrival at Outer Qwghlm",
      "A hole in the side of a vessel gives the first restricted view of the island itself. The definite articles of the encyclopedia start making sense when Lawrence sees how few buildings require distinguishing."],
    ["order",1,"An order north","Huffduff · the instructions to Chattan",
      "Lawrence composes an order while Margaret waits. A codebook aboard a convoy ship will provide the Germans with a material explanation of a loss. The operation will have to leave evidence on the coast."],
    ["books",4,"Drying pages","Pages · Ascot Racetrack, Brisbane",
      "A former racetrack has become a place to dry out captured papers. The river water still in the pages carries the smell of New Guinea to the Australians reading them."],
    ["ram",0,"Norway","Ram · Monkberg and the abandoned ship",
      "The order to create a wreck now has human passengers. After the collision Bobby gets the instruction to take the unit to Sweden. Landing on occupied ground is only the start of their escape.","Ram"],
    ["u553",3,"Caesar’s Reef","Spearhead · the grounded U-553",
      "The returning detachment divides. Most go on to Qwghlm while Chattan and Shaftoe join Waterhouse at the stranded submarine. This wreck on a reef north of the island is separate from the later discovery off Palawan."],
    ["skip",2,"The transport","Skipping · the Bismarck Sea attack",
      "Goto Dengo is bound for New Guinea with men he has trained beside. The ship disappears under him. What the military record might call a successful attack becomes a swimmer’s problem of staying above water.","Skipping"],
    ["yamamoto",1,"An itinerary","Yamamoto · departure from Rabaul and the flight",
      "A departure from Rabaul puts a commander’s movements within reach of an enemy who knows when to expect him. The chapter returns to the danger of acting on information too accurately."],
    ["reef",2,"Across the reef","Afloat · breakers and the sandbar",
      "After the night attacks by sharks, the next hard blow comes from coral. A wave throws the swimmers into a lagoon. A boy from Tokyo, still wading, is bitten by a snake and reaches dry sand only to die."],
    ["cargo",3,"Chinese characters","Seeky · Bobby’s account to Bischoff and Beck",
      "Bobby tells the story of U-553 several times. His report of characters on the bars provokes a strong reaction in both listeners. It describes the earlier northern wreck. It supplies no inventory of the Palawan salvage.","Seeky",[novel,kirkus]],
    ["pan",2,"A wok of sand","Cannibals · freshwater river and village",
      "Goto Dengo recovers enough strength to demonstrate panning to people who have kept him alive. When he returns from the water carrying gold dust, he finds Japanese soldiers attacking his hosts."],
    ["position",5,"Off Palawan","Wreck · the position appended to Randy’s message",
      "Randy gives a position near Palawan. Doug puts their vessel on the side of a seamount. These are observations from above the wreck, with a precision that later hotel and jungle addresses will rarely have."],
    ["brief",4,"A briefcase","Lavender Rose · Doug’s improvised catalogue",
      "Paper in the submerged briefcase has largely disintegrated. A few better sheets, a pen, spectacles and an envelope give Doug and Randy a way to ask whether Rudolf von Hacklheber knew Lawrence."],
    ["bris",1,"Awaiting orders","Brisbane · the hotel and the posting",
      "Lawrence has reported to the officer named in his orders and waited four weeks. Moving urgently between theatres proves perfectly compatible with having nothing to do on arrival."],
    ["norr",3,"Letters in Sweden","D · mail for Bischoff in Norrsbruck",
      "News from men who came to Sweden aboard U-691 reaches Bischoff. The mail makes a dispersed crew visible again. He presses Bobby on what he actually saw aboard the other submarine."],
    ["question",5,"At the dance","Crunch · questions at the table",
      "Doug asks Randy what his grandfather did. Randy brings up material that he saw in Kinakuta. The evidence comes from two expeditions and two families, now sharing a table."],
    ["radio",4,"Amy on radio","Hoard · mission report, division of labour",
      "Amy remains in Manila to maintain radio contact while the men go north. The report distinguishes her work at a distance from the observations Randy and Doug can make beside the stack."],
    ["north",3,"A third find","Hoard · Randy’s expedition report",
      "Doug and Randy follow a lead some 250 kilometres north of Manila. One bar bears a Bank of Singapore mark, and Randy copies serial numbers. The name will recur far to the south, limiting its value as a unique identifier.","Hoard"],
    ["otto",0,"The harbour horn","Rocket · mail and departures from Norrsbruck",
      "A ship’s horn and an envelope at the post office make the Swedish town a clearing house for news. Bobby wants to get back to the Philippines. The others have unfinished business in the harbour."]
  ]);
  part("burial","What survives",[
    ["mary",1,"Mary at the dance","Courting · the Qwghlmian conversation",
      "Across a Brisbane dance floor Lawrence recognises Mary. The pronunciation of her name and Rod’s reveals a connection with the islands where he once served. Local knowledge has travelled with the family.","Courting"],
    ["salvage",4,"A name on paper","California · the note in the briefcase",
      "The words joining the Waterhouse surname with Lavender Rose surface again in a California conversation. A family name can account for the expedition’s interest in Randy without establishing what Lawrence did."],
    ["organ2",1,"Another keyboard","Organ · Inner Qwghlm church in Brisbane",
      "Listening to the music of Mary’s congregation, Lawrence thinks about how to fix the instrument. The problem brings him back to the tools and sounds of the Virginia chapel in Barrens."],
    ["plan",2,"Five streams","Bundok · the map on a bedsheet",
      "Three crosses first suggest Calvary to Goto Dengo. Looking again, he sees summits, streams, reservoirs and excavation marks. The crossings of ink on linen supply the name he gives the works.","Bundok"],
    ["chalk",1,"The chalk map","Computer · briefing for Comstock",
      "Waterhouse sketches a network of cities including Tokyo, Manila and Rabaul. In his presentation, the travel of specialists can become legible to someone far from the project. His chalk lines are an argument."],
    ["flight",0,"Via Nouméa","The General · Bobby reconstructs his passage",
      "The story follows a chain of helpers from Stockholm through San Francisco and New Caledonia. A flight finally gets Bobby to Brisbane, where he discovers that headquarters has already moved to Hollandia."],
    ["box",4,"Under the blanket","Origin · family effects wrapped in Qwghlm wool",
      "A piece of Qwghlm in the family’s possession comes out with the boxes. An ordinary textile links the inheritance to a part of Lawrence’s life whose work remains hard to explain."],
    ["survey",2,"River gauges","Golgotha · survey of the watershed",
      "Goto Dengo works out how the rivers run and where the labour force must live. He and Mori confront a practical difficulty left out of the drawing. A camp on a floodplain may vanish with the next rain."],
    ["photos",5,"The wedding date","Seattle · photographs on the table",
      "Randy’s grandmother explains why Lawrence appears in two uniforms. Amy supplies the September 1945 wedding date and the name of the china pattern. Lavender Rose links a domestic purchase with papers in a submarine lost four months earlier.","Seattle"],
    ["rock",2,"Into the ridge","Rock · inspection by car and on foot",
      "An inspecting general rides along a single-lane track in the riverbed. A sharp turn by a waterfall takes the party underground. Walking over to Lake Yamamoto later gives the men a view from above."],
    ["bank",3,"Bank of Singapore","Christmas 1944 · the truck at the mouth of Golgotha",
      "A burst crate spills bars among the remains of Filipino workers. Goto Dengo lifts an ingot out of the river and reads the stamp. The narrator has already shown the same bank name in a report from northern Luzon.","Christmas"],
    ["convoy",3,"Damp crates","Buddha · the final convoy",
      "Goto Dengo sees crates bearing German emblems, ingots from European cities and boxes of diamonds. He infers a sea delivery from the smell and damp. One earlier bank inscription cannot characterise the contents of the entire site."],
    ["wing",2,"The view below","Buddha · from the ridge above the Tojo",
      "From the top of the ventilation shaft Goto Dengo looks back down into the valley and remembers a drawing on linen. The site laid out in ink now has people in it, with very unequal prospects of getting out."],
    ["phone",5,"The caller","Pontifex · conversation on the aircraft",
      "An unexpected call on a flight after the Los Altos crisis puts Randy in touch with someone who knows far more about Lawrence’s service than Randy had expected. Soon Doug is trying to reach him too."],
    ["son",0,"A birth record","Glory · the Calaguas’ house",
      "Mr Calagua identifies 13 September 1942 as a date when Glory was there. He can point Bobby to documentary evidence of the birth of Douglas MacArthur Shaftoe. The child himself is elsewhere.","Glory"],
    ["sand",0,"At first light","Glory · sandbar on the lake",
      "Bobby has gone around the outskirts of Manila despite pressure to go to the city. A boat brings him within sight of Glory walking along the sandbar at dawn. The encounter is painfully short."],
    ["kin",5,"A familiar face","The Primary · arrivals in Kinakuta",
      "Randy encounters Doug again in the sultanate. The next leg of the investigation will take Randy back over Palawan, this time with a new laptop holding the data saved from California."],
    ["seal",2,"Dengo gets out","Deluge · swim to the lake",
      "The flood drives air through the workings. The men depend on pockets where they can breathe. Rodolfo is lost during the ascent. Goto Dengo, Bong and Wing emerge at Lake Yamamoto in darkness.","Deluge"],
    ["bust",5,"Beyond customs","Bust · the luggage pocket",
      "Palawan runs alongside the aircraft window. At the airport in Manila Amy is visible beyond the inspection lane. An inspector displays a bag of white material. Randy does not make it across to her."],
    ["will",0,"The will","The Battle of Manila · Bobby names his beneficiary",
      "Bobby makes a will in favour of his son. Before he can reach the boy he has to get through a city on fire. The bay, the walls and the Pasig decide which family members can still reach one another."],
    ["lawyer",4,"An offer","Captivity · Attorney Alejandro and the private cell",
      "The lawyer calls what happened at customs a message. Randy wants to know why his correspondents could not simply send mail. The negotiation over a quieter cell will change what work he can undertake."],
    ["doug",0,"Doug’s steps","Glamor · the church of San Agustin",
      "Bobby recognises Glory in his son’s face and carries Doug through the wreckage to the stairs. The oral history of the stones first given by Glory will outlast Bobby in the child’s memory."]
  ]);
  part("test","The cards and the river",[
    ["root",5,"The next cell","Wisdom · greeting and invitation to play",
      "Randy finds Enoch Root next door in the jail in Manila. The man who knows about the family papers now has a face. The cards at this encounter are for a game. A different pair will appear in Tokyo.","Wisdom",[novel,kirkus]],
    ["fall",0,"The fortress","Fall · roof near Corregidor",
      "Bobby lands on the fortified structure outside Corregidor. Amid the wreckage of antennas he knows he cannot get down by the planned route. His last thoughts on the roof keep returning to his son."],
    ["terms",5,"What would you do?","Metis / Arethusa · exchanges with Root",
      "In adjoining cells, Root and Randy debate what they would do with the gold. Their arguments about institutions and the people who might benefit come before any proof that Randy can find it."],
    ["work",1,"A paper promise","Slaves · wartime wealth and notes",
      "The wartime discussion of money returns to the need to convince someone that a paper promise can be honoured. On a much larger scale, the problem recalls the banks and boxes of the Prologue."],
    ["week",4,"The disc","Arethusa · the week of waiting and Chester’s delivery",
      "For a week Randy lacks a mathematical reference he needs. He can prepare for the work, but has to wait for the missing material. A disc arriving among the music gives him a way forward."],
    ["result",5,"Randy decrypts","Arethusa · real and invented positions",
      "Still in custody, Randy recovers the real position of Golgotha. The places offered to anyone watching his screen include a hotel he surveyed long ago. He carries the genuine result out of prison.","Arethusa",[novel,wired]],
    ["gu",1,"Mr Gu","The Basement · working in ruined Manila",
      "Lawrence finds someone in the city whose business the war has destroyed. The work left by the men discussed in Slaves changes what he thinks he knows about the Japanese records."],
    ["hotel",5,"Akihabara","Akihabara · lobby and doughnut shop",
      "Expelled from the Philippines, Randy works in the lobby of his Tokyo hotel. Avi joins him in Akihabara. They know a location, but they will need help to reach anything buried in hard rock."],
    ["telephone",1,"Alan calls","Project X · the London to Corregidor connection",
      "Lawrence hears Alan from a command bunker in London. He himself is on the island at the entrance to Manila Bay. The two friends can discuss an ocean of shipping without sharing a room."],
    ["foil",3,"Perforated foil","Landfall · the arrival of Gertrude",
      "After a long Pacific crossing Rudy and Otto meet Bischoff. Sheets made from gold can carry information through conditions that destroy ordinary paper. The holes in the sheets will arrest Randy’s attention on the beach."],
    ["offer",3,"Avi’s bar","Goto-Sama · opening the briefcase",
      "Avi holds a heavy bar up in the restaurant to demonstrate that the partners have resources. The gesture changes the negotiation, but it cannot tell Goto Dengo how precisely they know his site.","Dinner"],
    ["slips",4,"The slips agree","Goto-Sama · the cards exchanged face down",
      "Both men write the seconds of both latitude and longitude to tenths, leaving off degrees and minutes. Randy and Goto Dengo exchange cards and sit stunned. Their figures agree. Neither card alone can locate the site."],
    ["coffee",2,"Gold in the cup","Goto-Sama · after the test",
      "The Gotos invite the visitors to taste coffee with gold dust. Randy’s verdict on this old fashion gives Goto Dengo his opening. Why should anybody want more of the stuff?"],
    ["claim",4,"A family claim","Goto-Sama · Warsaw, 1937",
      "Avi hands over a family photograph. He identifies his great-uncle and accuses Goto Dengo of burying even the gold from his teeth. The matching cards cannot decide the origin of a particular piece of metal."],
    ["funeral",2,"Bobby’s funeral","R.I.P. · cemetery conversation with Root",
      "The story cuts back to wartime Manila. Walking away from Bobby’s grave, Root raises the possibility of moving the dead and recovering the treasure. Goto Dengo insists on a purpose for any recovery."],
    ["email",5,"A promise to Amy","Return · Randy’s first message from Tokyo",
      "Randy has promised Amy that he will return. The next view of him is on the beach at Tom Howard’s in the Sultanate of Kinakuta. The return to the Philippines is still ahead.","Return"],
    ["beach",3,"Salvage ashore","Return · sunset at Tom’s incline",
      "The crew unloads the final lot of submarine gold in Kinakuta. A broken plastic box reveals leaves of gold under coral. Golgotha still lies underground when the company drinks to smooth sailing."],
    ["islands",5,"Four days","Return · the Sulu Sea and Matthew’s car",
      "Randy spends four days on Leon’s pamboat, with two stops on Palawan and one on Mindoro. Leaving the village church by car, he sleeps through the drive to a newer mission compound."],
    ["inland",2,"Past the church","Return · a reading at the waterfall",
      "Root and the others reach the river through a break in the forest. The distance on the receiver dwindles almost to zero in the gorge. An explosion interrupts Randy’s announcement."],
    ["cribs",1,"An invitation","Cribs · Makati and the clearing south of Manila",
      "The narrative returns to Bobby’s funeral from Lawrence’s point of view. Messages about the service help him recognise the gathering. In a clearing Rudy describes how the proceeds could go to victims of the war."],
    ["arrow",5,"Amy is hit","Cayuse · in the river",
      "Randy notices something in the water that moves with Amy. An arrow has struck her leg. Now he must get across a few feet of dangerous riverbed to help her, whatever his instruments say about the treasure."],
    ["circle",1,"A pencil circle","Black Chamber · map of southern Luzon",
      "The hunt for a submarine narrows to the coast facing Mindoro. A vigorous circle on a map makes a large uncertainty look small. The conversation about a future organisation takes place on the outskirts of a ruined city."],
    ["passage",3,"Mindoro Strait","Passage · the V-Million under attack",
      "A wartime absence finally takes physical shape. Catalinas hunt Bischoff’s boat in transparent water. Rudy stays behind with his papers as Bischoff makes for the open hatch and the light.","Passage"],
    ["mission",5,"Blockade","Liquidity · the return to the mission",
      "The group brings Amy back to the compound. Wing keeps them there for a week while infection threatens her leg. After this delay equipment must still be brought through the jungle."],
    ["prayers",4,"Doug remembers","Liquidity · speakers at the ceremony",
      "Religious leaders take turns before the work begins. Doug speaks last. The story he gives the assembly is the story of his father carrying him on the stairs in Manila."],
    ["melt",3,"Gold in the river","Liquidity · final paragraph",
      "After Doug acts, the ground shakes and the flow reaches the river, raising steam. Metal that the first party could only locate has finally moved. Its appearance leaves Avi’s family claim unresolved."]
  ],false);
  const event = key => events.find(e=>e.id===key);
  function join(from,to,label,note,kind="causal") {
    const a=event(from),b=event(to);
    return {from,to,kind,label,shortLabel:label,note,locator:a.locator+" / "+b.locator,refs:refs(a,b),books:[title]};
  }
  const links=[
    join("display","landing","Two legs","The first flight gets Randy to the gate from which he boards the second one.","convergence"),
    join("order","ram","The orders","The wreck Lawrence requests from the island is the collision Bobby has to survive."),
    join("skip","reef","To the reef","The loss of the transport puts Goto Dengo in the water between New Britain and New Guinea."),
    join("plan","rock","The divide","The diagram on the bedsheet determines where the road disappears into the ridge."),
    join("rock","bank","The entrance","The river road used for the inspection becomes the way the convoy delivers its cargo to the workers."),
    join("bust","lawyer","Detention","The customs search places Randy in the hands of Attorney Alejandro."),
    join("result","slips","An answer in hand","Armed with a result from Manila, Randy can compare independent figures with the builder.","convergence"),
    join("slips","claim","Whose wealth?","Avi’s photograph raises a question that the numerical test leaves open.","divergence"),
    join("email","beach","Return","Randy’s promise to Amy leads him to a shore in Kinakuta before he can sail for the Philippines.","convergence"),
    join("arrow","mission","Evacuation","The wound sends the party back to the doctor at the compound.")
  ];
  function tour(name,note,keys) {
    const stops=keys.split(" ").map(event);
    return {name,note,stops:stops.map(e=>e.name),refs:refs(...stops)};
  }
  const routes=[
    tour("From notes to ingots","Read from the Shanghai banks through the names attached to different bars. Try the geographical test at dinner, then ask what a successful test can establish about a lost family.",
      "notes u553 cargo brief north bank convoy offer slips coffee claim beach prayers melt"),
    tour("Bobby and Glory","Follow the story of the granite steps through three tellings. The movement repeated by Bobby in Glamor carries the memory of Glory’s lesson into Doug’s speech in Liquidity.",
      "turn alpha swell granite burn canal evac ram u553 norr otto flight son sand will doug fall funeral prayers"),
    tour("Lawrence’s machines","The chapel, the park and the Brisbane church ask Lawrence to reason backwards from sound or movement to a structure he cannot see. In Manila he has to do the same with a group of people.",
      "organ alan hypo cover train mill duke castle order bris mary organ2 chalk work gu telephone cribs circle"),
    tour("Goto Dengo’s crossings","The swimmer learns what water can do before he has to design a place that will flood. His meeting with the men from Epiphyte gives him an opportunity to say what he wants done with that place.",
      "skip reef pan plan survey rock bank convoy wing seal slips coffee claim funeral"),
    tour("Reading the wreck","Compare the northern boat Bobby boarded with the Pacific wreck Doug’s team searches. Follow the briefcase evidence forward, and wait until Passage for the point of view of the crew.",
      "u553 cargo position brief norr question salvage photos foil beach cribs circle passage"),
    tour("Randy and Amy","The first flight ends with Randy seeing the bay. On the later flight he sees Amy without being able to reach her. The boat finally brings him back along the coast that he watched from the air.",
      "display landing walk galleon glory state garden crypt position brief question radio photos phone kin bust lawyer root terms week result hotel slips email beach islands inland arrow mission melt")
  ];
  const chronology={
    basis:"Stephenson describes the book’s alternation between the 1940s and a relative present. Follow chapter titles in the order printed, starting with the dated turn into Kiukiang Road. Each mark is a disclosure. Some chapters have several.",
    uncertainty:"There is no assigned calendar year for Randy. The route taken by a message or an object can be disclosed long after it travelled. In particular, Lavender Rose shows readers the contents of a briefcase before Passage shows the loss of the boat.",
    travel:"The alarm at customs interrupts one return from Kinakuta. The next attempt follows the Sulu Sea. Move from Return through Cayuse to Liquidity to distinguish the approach to the falls from the later operation that brings metal to the surface.",
    refs:refs(...events)
  };
  return {
    name:"What the slips settle",sources,
    note:"Read from left to right in chapter order. The last section brings the dinner and two recoveries close together on the page. Follow the change of speakers at Bobby’s funeral to find the promise behind the argument in Tokyo.",
    geography:{chart:"timeline",archetype:"chronicle",calendar:"Scenes in reading order",cartouche:[700,45],chronology,
      annotations:[
        {at:[194,451],width:214,title:"Before the swimmer",
          text:"Bobby comes to the Philippines by ship. Randy comes by air. Watch how the loss of Goto Dengo’s transport in Skipping changes what a safe arrival would mean."},
        {at:[258,551],width:148,title:"Two kinds of payment",
          text:"The Prologue asks whether a bank will pay out silver. Seaweed puts another heavy cargo under Bobby’s feet in the church."},
        {at:[1111,183],width:218,title:"The voice that survives",
          text:"Bobby’s last action comes in Fall. Wait for Liquidity to hear Doug describe his father climbing the steps at San Agustin."}
      ],
      tracks,eras,scale:{unit:"scene",segments,xLeft:154,xRight:1360,breakGap:12},axis:{ticks},events,links},
    places:{regions:{"The opening":[130,73,290,835],"Wartime":[420,73,284,835],"Building and burial":[704,73,301,835],"The dinner and return":[1005,73,373,835]}},
    books:books("Equal steps do not indicate equal durations. Each tour selects scenes in the order the novel gives them. The family links and the references to the distinct wrecks are part of the fiction.",routes)
  };
}
write("-timeline",chronicle);

function itinerary() {
  const stations=[
    ["sf","San Francisco","Pacific flight","The only feature Randy finds worth describing between California and Tokyo is Midway on the flight display. The departure belongs to the leg he recalls on the telephone."],
    ["gate","Tokyo airport","First arrival","The first Japanese address is a point of transfer. Randy is already looking at a device in the terminal and thinking about where it was made when he reaches the Manila gate."],
    ["city","Manila","Hotel and office","Randy’s first days in the city yield an unusual collection of measurements. One hotel position surfaces again when his screen in prison has to tell an untrue story."],
    ["bay","Manila Bay","Off Corregidor","A lookout for a galleon, a cable landing and the object of a boat journey all use the same island. Here Randy’s view of it comes from the deck of Glory IV."],
    ["kin","Kinakuta","The data haven","The first visit introduces the capital, the garden and the Crypt. Much later, a night at Tom’s house and the purchase of a new computer precede an unsuccessful return to Manila."],
    ["sea","Palawan waters","Wreck survey","Randy works above the wreck in Wreck and Lavender Rose. In Bust he sees the island from the air. He can recognise the coast without setting foot on it on either occasion."],
    ["home","Seattle","Family effects","Randy shows his grandmother two photographs of Lawrence. Amy provides a wedding date and the name of the china pattern, giving the expedition a domestic explanation for the words on the paper."],
    ["manila","Manila airport","Inspection","Randy has used this airport before. On the flight from Kinakuta he is expecting to meet Amy on the public side of customs. He can see her from the lane."],
    ["cell","Randy’s cell","Waiting for a book","The first week of waiting for information falls inside a longer detention. His work continues after he gets the missing reference. The graph measures one interval within it."],
    ["narita","Narita","Forced return","The first call names Tokyo’s airport. Akihabara specifically names Narita. This separate row records the second arrival and the explicit name, leaving the first airport’s identity open."],
    ["tokyo","Tokyo","Second arrival","After deportation Randy wakes in a hotel and meets Avi in Akihabara. The second arrival in Japan gives him time for the dinner with Goto Dengo and his son."],
    ["beach","Tom’s beach","Kinakuta","On the beach beneath the concrete house, the workers use a railway installed during construction. The slope leaves no road to the water. The gold changes hands before Randy sets sail."],
    ["boat","Aboard","Leon’s pamboat","A hull cut from a single tree supports a thatch roof and a deck of loose planks. It is a place to live for the next four days as well as a way back to the Philippines."],
    ["pal","Palawan","Two fuel calls","The account groups the stops for diesel and trade. It neither names the ports nor tells us how much of the voyage had elapsed at either one. Both share one row."],
    ["mind","Mindoro","Last supply call","After the second stop on Palawan comes a single call on Mindoro. The crew still has to get Randy to a village where he can change to a car."],
    ["village","Village church","The waiting car","An old bell tower makes the landing legible from the water. Randy walks here on his own after leaving Leon. Matthew handles an impromptu meeting with a priest and a policeman."],
    ["church","Mission","Root’s chapel","New building materials distinguish the surveyed compound from the coastal church. This is the base for the expedition on foot and later the place where Amy’s leg is treated."],
    ["river","Riverbed","The falls","A break in the forest brings the group to the water. Satellite reception is poor down in the gorge. The waterfall is a useful landmark even when the receiver supplies few clues."],
    ["site","Golgotha","The recovery","Measurements from above and below ground have different uses. A distance reading first brings Randy to the right stretch of river. Later imaging work guides the recovery."]
  ].map(([id,name,sublabel,note],i)=>({id,row:i+1,name,sublabel,note}));
  const panels=[
    ["airport","The call","step"],["survey","Survey","step"],["bust","Arrest","step"],
    ["study","Custody","week"],["test","Japan","step"],["return","Sailing","step"],
    ["inland","Inland","step"],["block","Blockade","week"],["dig","Recovery","step"]
  ].map(([id,label,unit])=>({id,label,unit}));
  const samples=[];
  function add(p,stationId,id,label,kind,position,locator,note,extra={}) {
    const {name:place,row} = stations.find(s=>s.id===stationId);
    const {id:panelId,label:clock,unit} = panels[p];
    samples.push({id,travelerId:"randy",stationId,place,row,panelId,clock,unit,kind,label,
      order:samples.length+1,position,locator,note,evidence:"primary",refs:[novel],books:[title],...extra});
  }
  const gap=breakLabel=>({breakBefore:true,breakLabel});
  add(0,"sf","depart","Departure","departure",1,"Novus Ordo Seclorum · opening call to Avi",
    "Randy reports a flight from San Francisco to Tokyo. The story reaches the departure retrospectively through the call in Japan. Nothing in this recollection fixes the aircraft’s precise track.",{refs:[opening,author]});
  add(0,"gate","midway","Midway on screen","arrival",2,"Novus Ordo Seclorum · on-board map",
    "The plane has reached Tokyo. Randy remembers a representation of Midway aboard the aircraft. His description gives us a point on a map without a visit to the island.",{refs:[opening]});
  add(0,"gate","gate","Manila gate","stop",3,"Novus Ordo Seclorum · television at the gate",
    "Randy reaches the departure gate for Manila, still talking to Avi. A television in the terminal catches his attention. The city printed on a gate tells him where the next plane is going.",{refs:[opening]});
  add(0,"city","touchdown","Arrival","arrival",4,"Novus Ordo Seclorum · red streaks on the bay",
    "Aboard another plane, Randy watches the descent over Manila Bay. Taking out his passport supplies another small piece of evidence that the location has changed since the terminal conversation.");
  add(1,"city","walk","On foot","stop",1,"Forays · Manila Hotel / Pedestrian · weeks of walking",
    "The room Avi reserved gives Randy a starting point for measuring the city on foot. In Intramuros he climbs to the top floor to inspect what the office windows reveal of the surrounding districts.");
  add(1,"bay","view","Corregidor","sighting",2,"Pedestrian · clear day at the office",
    "From his office Randy can at last pick out Corregidor. The sightline across the bay helps him understand the cable proposal. No one has left the office in this observation.");
  add(1,"bay","deck","Glory IV","stop",3,"Corregidor · Amy calls him to the bridge",
    "Now the observer moves. The island acquires a different shape from Glory IV, where the crew of Semper Marine are at work. Amy invites Randy up for a closer view.");
  add(1,"kin","garden","The garden","arrival",4,"Kinakuta · old plan and palace on final approach",
    "A copied wartime map proves useful during descent. Once Randy aligns the palace with the view below, he can recognise the garden over the mass grave and make sense of the people on the flight.",{refs:[novel,reprint,wired]});
  add(1,"kin","cave","The Crypt","stop",5,"Crypt · the drive from the city",
    "The visit takes Randy into a mountain remarkably close to the capital. The ease of getting to the planned data haven contrasts with the long road journey that a later visit to a jungle cache will require.",{refs:[novel,wired]});
  add(1,"sea","wreck","The wreck","stop",6,"Wreck · message signed with a position / Lavender Rose · catalogue",
    "In a communication from aboard the survey vessel Randy gives a position near Palawan. Doug shows him objects from a briefcase. A wet envelope and surviving pieces of paper turn the inquiry toward Lawrence.");
  add(1,"home","family","Family papers","stop",7,"Origin · the boxes / Seattle · grandmother’s photographs",
    "At the sorting of family possessions Randy can ask his grandmother who is in the photographs. Amy dates the wedding to September 1945. That gives Randy four months between the loss of the boat off Palawan and the wedding.");
  add(2,"kin","kinakuta","Departure","departure",1,"The Primary · arrivals / Bust · previous night and new laptop",
    "Randy has stayed at Tom Howard’s. He buys a new laptop in Kinakuta and transfers material from the drive saved in Los Altos. This flight to Manila begins in the sultanate. It is distinct from the flight out of Tokyo.",gap("Later flight"));
  add(2,"sea","window","Palawan below","sighting",2,"Bust · Palawan from the aircraft",
    "The coast runs almost parallel to the aircraft. Randy can compare different rivers by the sediment they carry to sea. The line of beaches gives him an imagined route to Manila without supplying a landing.");
  add(2,"manila","customs","Customs","arrival",3,"Bust · the bag and the inspection lane",
    "Amy is close enough to recognise beyond the lane. Randy unlocks his bag. The inspector produces a small package. The passengers behind Randy give way to armed men, cutting him off from Amy.");
  add(2,"cell","private","A private cell","arrival",4,"Captivity · negotiations with Attorney Alejandro",
    "The discussion turns from the meaning of the accusation to the conditions under which Randy will wait. A quieter room and access to his computer are consequential concessions. The transfer route is unrecorded.");
  add(2,"cell","root","Next door","stop",5,"Wisdom · the handshake and deck of cards",
    "Enoch Root is in the next cell. He can finally greet Randy in person. The prospect of a game introduces a long exchange between men who are close enough to talk while the authorities control their movements.",{refs:[novel,kirkus]});
  add(3,"cell","week","Waiting","dwell",0,"Arethusa · the opening week without a reference",
    "Randy lacks information he needs and spends a week on preparatory work. More weeks pass during his detention. The bar marks the one interval specified at the beginning of the chapter.",{end:1});
  add(4,"cell","disc","The disc","stop",1,"Arethusa · music and Chester’s delivery",
    "Randy returns to his cell after an interview, looks through the discs that have reached him and recognises a master by its colour. Chester has got the necessary information into the jail.");
  add(4,"cell","result","Result","stop",2,"Arethusa · the positions at the end of the chapter",
    "Randy learns where Golgotha is while still confined. A list of invented locations for an observer includes a hotel he surveyed when he was free to walk Manila. The distinction will matter at dinner.");
  add(4,"narita","expulsion","Expelled","arrival",3,"Akihabara · arrival in Japan",
    "An abrupt sequence brings Randy before a judge and then to the airport. At Narita, considering how to get into Tokyo, he remembers the value of the information he is carrying in his head.");
  add(4,"tokyo","hotel","The lobby","stop",4,"Akihabara · working downstairs",
    "He checks in to a large hotel and takes his laptop down to its enormous lobby. Writing to Avi in this conspicuously public room is a new way of working after the privacy of a cell.");
  add(4,"tokyo","donut","Akihabara","stop",5,"Akihabara · meeting at Mr. Donut",
    "Avi calls from an airport and joins Randy in the electronics district. Randy explains the practical difficulty of reaching a repository excavated in hard rock. Knowing where to dig is only a start.");
  add(4,"tokyo","dinner","Two slips","stop",6,"Goto-Sama · dinner with the Gotos",
    "Each man writes down the seconds of both coordinates to tenths. Goto Dengo’s card matches Randy’s. The test deliberately excludes the degrees and minutes that would turn an isolated card into a usable address.");
  add(5,"beach","land","Unload","stop",1,"Return · crates below Tom Howard’s house",
    "The return promised in the message from Tokyo is still ahead. The boat is drawn up on a beach in Kinakuta and Leon is unloading gold. A broken box exposes metal that coral has grown around.",gap("Kinakuta"));
  add(5,"boat","boat","Sail","departure",2,"Return · the toast to smooth sailing",
    "Only when the salvage is ashore does Leon complete his preparations. Doug offers the toast. Randy now travels with the people whose vessel has just delivered the final load.");
  add(5,"pal","palawan-one","First call","stop",3,"Return · the shallow rim of the Sulu Sea",
    "The vessel follows coastal water night and day. The first of two calls on Palawan is the first point at which Randy’s passage by water requires a stop on this long island.");
  add(5,"pal","palawan-two","Second call","stop",4,"Return · the two Palawan stops",
    "The account groups the two stops into a single statement. The two marks reflect that count without inferring that the elapsed time between them equalled that of the next leg.");
  add(5,"mind","mindoro","One call","stop",5,"Return · one stop on Mindoro",
    "The crew stops once on Mindoro. Fuel and barter account for the calls together. The four-day sailing time includes them, so there is no basis for adding three full days ashore.");
  add(5,"village","shore","Bell tower","arrival",6,"Return · four days aboard, then the walk to the bell tower",
    "A tower above coconut palms gives the landing a visible destination. Randy gets water and leaves Leon’s family. The whole sea crossing has taken four days. The remaining distance to cover inland looks deceptively short.");
  add(6,"village","matthew","Matthew","departure",1,"Return · car in front of the old church",
    "A priest and a police officer watch the conspicuous car. Matthew talks the group out of the gathering and into the vehicle. The journey continues after dark while Randy sleeps.");
  add(6,"church","out","Sunday","arrival",2,"Return · waking at the mission",
    "Bright light and a knock wake Randy. The modern compound has its own chapel, and worship is ending. Root emerges. The distance remaining to Golgotha is about four and a half kilometres by Randy’s reckoning.");
  add(6,"river","falls","The falls","arrival",3,"Return · the lahar and waterfall",
    "A break in the vegetation lets the party through to the riverbed. In the gorge the receiver struggles to get a fix. Below the falls it finally puts them nearly on top of the target.");
  add(6,"river","wound","Wound","stop",4,"Cayuse · an arrow in the current",
    "Amy is wounded. Randy has to cross the water with exquisite care to reach her. The distance left on the receiver has ceased to describe the difficulty of the journey.");
  add(6,"church","back","Retreat","arrival",5,"Liquidity · the group carries Amy back",
    "Amy reaches the doctor in the missionary compound. The text confirms the return and leaves the exact route out of the riverbed open. Wing’s blockade begins here.");
  add(7,"church","blockade","Blockade","dwell",0,"Liquidity · the week of confinement by Wing",
    "The party is blockaded for a week and Amy’s leg becomes infected. This interval at the mission has its own start. It belongs far later than the measured week in Randy’s cell.",{end:1});
  add(8,"site","equipment","Equipment","arrival",1,"Liquidity · another week bringing in equipment",
    "Outside attention to the site complicates delivery. A separate week goes into moving material through the jungle. Randy spends much of his time around the crew making images of the ground.",gap("Work resumes"));
  add(8,"site","memory","Doug speaks","stop",2,"Liquidity · the last speaker before the operation",
    "At the ceremony Doug remembers being carried by his father on the stone staircase of San Agustin. A memory of a different church enters this scene without anyone travelling to Manila.");
  add(8,"river","flow","Outflow","report",3,"Liquidity · the final sentence",
    "The account follows the metal to the river and the steam rising from it. The last mark records that observation. It implies no further descent by Randy into the riverbed.");
  const name="Two arrivals in Tokyo";
  return {
    name,sources,
    note:"Randy’s first Tokyo stop is a connection. His second brings a test of his knowledge. Between them he sees Palawan from the sea and the air. After dinner, follow him back to the island by boat. Each panel has its own clock.",
    geography:{chart:"diagram",archetype:"itinerary",kicker:"Neal Stephenson · Cryptonomicon",
      subtitle:"Flights and the four-day voyage to Luzon",edition:"1999 · Novus Ordo Seclorum to Liquidity",
      spec:{title:name,work:title,edition:"1999",ordinate:"stop-sequence",stations,panels,samples,
        legs:[["deck","garden"],["cave","wreck"],["wreck","family"],["customs","private"],["result","expulsion"]]
          .map(([from,to])=>({from,to,uncertain:true})),
        colophon:"Two measured weeks, one in jail and one at the mission. Each has a separate clock.",
        notes:["Novus Ordo Seclorum continues past the Manila gate to a landing.","Return places the unloading before four days of sailing.","In Liquidity the flow into the river describes the metal’s movement."],
        travelers:[{id:"randy",name:"Randy Waterhouse",note:"Follow Randy’s changes of vehicle and his enforced stops. The sightlines and final outflow stay separate from his own path."}]}},
    books:books("Steps count selected scenes. The two local weeks have separate origins. Other flights, childhood recollections and intervening road journeys are omitted. The last observation follows the gold.",[])
  };
}
write("-itinerary",itinerary);
