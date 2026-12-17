// node tools/generators/moll-flanders.js [data/moll-flanders[-timeline|-itinerary]]
// The two tellings of the payment occupy a separate margin beside the bay.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { shape, line, group, ring, box, times } = require("../kit/shapes");
const { person, table } = require("../kit/figures");
const companion = "moll-flanders", title = "Moll Flanders";
const plate = require("../../data/plates/travel.json")[companion];
const pg = plate.sources[0][1];
const red = "#9e382a", blue = "#225978", green = "#23614b", brown = "#814810";
const book = (limits, routes = [], sources = [pg]) => [{ title, limits, routes, sources }];

// Use the plate's line numbers as stable keys. The additional passages, e.g.
// the actual silver payment, use the same 3 September 2026 text of PG 370.
const lines = new Map(plate.events.map(([loc, , , source]) => [loc.slice(6), source - 1]));
const evidence = (loc, note) => ({
  locator: "Lines " + loc, note, refs: [...new Set(loc.split(", ").map(k => lines.get(k) ?? 0))],
});
const trust = "His grandmother’s will gives Humphrey the income until Moll is found. The bequest to her includes the people who work on the York River plantation. Humphrey manages it through a steward.";
const silver = "Humphrey undertakes to make up the yield to £100 a year. With the crop still in the ground he pays in pieces of eight, asking for a receipt through Christmas. The purse of gold is a separate gift.";
const account = "Moll shows James £100 in silver. He hears that her cousin manages the estate.";
const son = "Once her brother is dead, Moll tells James her “cousin” is her son. He blames her brother for urging secrecy.";
const field = "They buy an English woman and a Black man. Neither is named. The Quaker directs the clearing of nearly fifty acres that year, partly enclosed. Little goes to tobacco. Corn and garden produce help feed the workers.";
const ending = "Moll returns to England first. James follows despite the lifetime restriction she reported. The memoir gives no explanation. Both are alive when they resolve to live penitently.";

// Regional controls from GeoNames US, CC BY 4.0. Each pin refers to the named
// water itself. The Maryland label is a regional heading, never an address.
const waters = [
  ["York River", -76.38245, 37.24764, "4794950/york-river", [-20, 8]],
  ["Potomac River", -76.25278, 37.93889, "4366037/potomac-river", [-20, 6]],
  ["Chesapeake Bay", -76.17834, 37.96186, "4351177/chesapeake-bay", [22, 6]],
  ["Rappahannock River", -76.28911, 37.58763, "4781051/rappahannock-river", [-20, 6]],
];
const geoSources = [
  pg, "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
  ...waters.map(([, , , url]) => "https://www.geonames.org/" + url + ".html"),
  "https://www.geonames.org/12217082/eastern-shore.html",
  "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/",
];

// Natural Earth v5.1.2, ne_10m_land and ne_10m_rivers_lake_centerlines,
// public domain. As in kit/map.trace: clip rings, cut lines, simplify at
// 0.003°, keep islands above 0.001152 square degrees. Retain three decimal
// places to keep narrow channels open. Store degrees for offline use.
const bounds = [-77.58, 36.98, -74.99, 39.08];
const shore = [
  [
    [-77.58,36.98], [-77.58,39.08], [-75.401,39.08], [-75.394,39.056], [-75.343,39.02], [-75.315,38.984],
    [-75.31,38.928], [-75.195,38.815], [-75.166,38.794], [-75.13,38.783], [-75.1,38.788], [-75.096,38.798],
    [-75.099,38.805], [-75.092,38.808], [-75.084,38.796], [-75.066,38.678], [-75.065,38.633], [-75.072,38.638],
    [-75.078,38.686], [-75.086,38.693], [-75.121,38.684], [-75.139,38.688], [-75.12,38.659], [-75.139,38.662],
    [-75.153,38.659], [-75.13,38.643], [-75.099,38.638], [-75.121,38.621], [-75.19,38.607], [-75.208,38.59],
    [-75.187,38.59], [-75.208,38.57], [-75.192,38.567], [-75.152,38.588], [-75.126,38.59], [-75.103,38.566],
    [-75.096,38.566], [-75.07,38.594], [-75.065,38.615], [-75.06,38.613], [-75.058,38.553], [-75.044,38.454],
    [-75.051,38.388], [-75.079,38.337], [-75.076,38.366], [-75.059,38.423], [-75.058,38.453], [-75.069,38.46],
    [-75.085,38.461], [-75.083,38.447], [-75.09,38.432], [-75.102,38.439], [-75.118,38.437], [-75.098,38.408],
    [-75.104,38.395], [-75.165,38.417], [-75.18,38.408], [-75.132,38.394], [-75.133,38.378], [-75.126,38.378],
    [-75.126,38.372], [-75.14,38.364], [-75.125,38.36], [-75.101,38.362], [-75.092,38.351], [-75.094,38.335],
    [-75.104,38.316], [-75.13,38.286], [-75.154,38.241], [-75.164,38.234], [-75.197,38.233], [-75.201,38.24],
    [-75.187,38.262], [-75.233,38.239], [-75.243,38.227], [-75.257,38.168], [-75.272,38.152], [-75.29,38.111],
    [-75.316,38.117], [-75.334,38.112], [-75.356,38.09], [-75.351,38.082], [-75.378,38.012], [-75.421,37.988],
    [-75.434,37.962], [-75.432,37.952], [-75.419,37.943], [-75.425,37.936], [-75.435,37.934], [-75.435,37.926],
    [-75.42,37.92], [-75.448,37.894], [-75.443,37.889], [-75.426,37.893], [-75.417,37.886], [-75.425,37.875],
    [-75.447,37.867], [-75.492,37.831], [-75.531,37.788], [-75.561,37.744], [-75.627,37.674], [-75.706,37.58],
    [-75.733,37.536], [-75.771,37.49], [-75.819,37.454], [-75.81,37.443], [-75.824,37.428], [-75.822,37.419],
    [-75.806,37.415], [-75.796,37.406], [-75.82,37.392], [-75.855,37.397], [-75.887,37.357], [-75.923,37.244],
    [-75.936,37.135], [-75.949,37.125], [-75.966,37.135], [-75.976,37.162], [-76.001,37.194], [-75.996,37.24],
    [-76.017,37.258], [-76.015,37.282], [-76,37.304], [-75.983,37.316], [-75.996,37.32], [-76.011,37.316],
    [-75.985,37.372], [-75.99,37.385], [-75.974,37.392], [-75.956,37.416], [-75.955,37.426], [-75.976,37.418],
    [-75.966,37.453], [-75.954,37.467], [-75.926,37.478], [-75.925,37.489], [-75.934,37.495], [-75.955,37.487],
    [-75.952,37.516], [-75.938,37.537], [-75.894,37.563], [-75.935,37.576], [-75.911,37.595], [-75.909,37.603],
    [-75.922,37.611], [-75.871,37.63], [-75.886,37.645], [-75.876,37.661], [-75.861,37.669], [-75.819,37.673],
    [-75.824,37.697], [-75.789,37.727], [-75.791,37.733], [-75.812,37.733], [-75.812,37.741], [-75.777,37.766],
    [-75.778,37.78], [-75.798,37.796], [-75.787,37.809], [-75.753,37.796], [-75.695,37.802], [-75.708,37.822],
    [-75.702,37.843], [-75.661,37.843], [-75.674,37.861], [-75.674,37.87], [-75.668,37.878], [-75.671,37.893],
    [-75.689,37.904], [-75.718,37.909], [-75.743,37.906], [-75.743,37.912], [-75.695,37.94], [-75.646,37.95],
    [-75.633,37.96], [-75.673,37.972], [-75.763,37.978], [-75.786,37.976], [-75.858,37.931], [-75.867,37.936],
    [-75.875,37.951], [-75.873,37.96], [-75.85,37.981], [-75.845,37.994], [-75.863,37.991], [-75.873,37.98],
    [-75.88,37.98], [-75.88,37.985], [-75.886,37.988], [-75.857,38.021], [-75.853,38.032], [-75.846,38.04],
    [-75.812,38.046], [-75.757,38.093], [-75.743,38.111], [-75.758,38.113], [-75.78,38.095], [-75.795,38.09],
    [-75.833,38.089], [-75.845,38.083], [-75.853,38.09], [-75.853,38.098], [-75.824,38.116], [-75.819,38.124],
    [-75.825,38.131], [-75.784,38.139], [-75.776,38.145], [-75.78,38.155], [-75.794,38.159], [-75.825,38.159],
    [-75.848,38.152], [-75.893,38.156], [-75.914,38.152], [-75.923,38.128], [-75.931,38.124], [-75.941,38.135],
    [-75.942,38.155], [-75.928,38.194], [-75.896,38.211], [-75.819,38.234], [-75.835,38.24], [-75.879,38.243],
    [-75.897,38.251], [-75.907,38.271], [-75.902,38.294], [-75.891,38.315], [-75.849,38.374], [-75.841,38.401],
    [-75.843,38.404], [-75.863,38.402], [-75.873,38.372], [-75.931,38.317], [-75.963,38.248], [-75.968,38.254],
    [-75.968,38.282], [-75.992,38.304], [-75.996,38.313], [-75.99,38.326], [-75.962,38.336], [-75.955,38.351],
    [-75.965,38.373], [-75.99,38.362], [-76.019,38.335], [-76.037,38.309], [-76.019,38.294], [-76.017,38.268],
    [-76.029,38.242], [-76.038,38.232], [-76.049,38.239], [-76.081,38.284], [-76.091,38.292], [-76.118,38.298],
    [-76.133,38.323], [-76.193,38.383], [-76.21,38.392], [-76.221,38.384], [-76.207,38.339], [-76.21,38.317],
    [-76.216,38.317], [-76.221,38.344], [-76.282,38.422], [-76.295,38.456], [-76.319,38.474], [-76.32,38.495],
    [-76.305,38.503], [-76.286,38.5], [-76.277,38.491], [-76.273,38.467], [-76.264,38.466], [-76.254,38.48],
    [-76.242,38.521], [-76.182,38.543], [-76.187,38.553], [-76.172,38.566], [-76.179,38.581], [-76.199,38.584],
    [-76.211,38.583], [-76.219,38.566], [-76.23,38.56], [-76.274,38.556], [-76.286,38.563], [-76.278,38.577],
    [-76.256,38.597], [-76.256,38.604], [-76.277,38.625], [-76.216,38.618], [-76.161,38.631], [-76.182,38.618],
    [-76.161,38.604], [-76.143,38.607], [-76.115,38.588], [-76.092,38.594], [-76.054,38.568], [-76.012,38.566],
    [-75.983,38.59], [-75.97,38.607], [-75.965,38.637], [-75.955,38.653], [-75.968,38.659], [-76,38.603],
    [-76.024,38.593], [-76.105,38.625], [-76.092,38.659], [-76.135,38.646], [-76.154,38.653], [-76.154,38.659],
    [-76.145,38.665], [-76.106,38.679], [-76.106,38.686], [-76.166,38.681], [-76.175,38.694], [-76.165,38.708],
    [-76.168,38.728], [-76.199,38.675], [-76.236,38.715], [-76.228,38.736], [-76.202,38.732], [-76.234,38.757],
    [-76.254,38.749], [-76.274,38.715], [-76.292,38.721], [-76.297,38.751], [-76.288,38.776], [-76.31,38.761],
    [-76.311,38.735], [-76.327,38.718], [-76.327,38.699], [-76.322,38.689], [-76.326,38.678], [-76.341,38.673],
    [-76.346,38.69], [-76.34,38.728], [-76.305,38.823], [-76.26,38.858], [-76.253,38.855], [-76.26,38.839],
    [-76.212,38.808], [-76.212,38.788], [-76.173,38.757], [-76.131,38.773], [-76.118,38.785], [-76.109,38.801],
    [-76.113,38.817], [-76.126,38.801], [-76.147,38.79], [-76.177,38.786], [-76.194,38.814], [-76.188,38.847],
    [-76.157,38.86], [-76.127,38.866], [-76.106,38.878], [-76.154,38.895], [-76.148,38.925], [-76.161,38.926],
    [-76.172,38.897], [-76.198,38.878], [-76.193,38.928], [-76.208,38.944], [-76.23,38.952], [-76.247,38.951],
    [-76.264,38.933], [-76.274,38.928], [-76.311,38.925], [-76.329,38.916], [-76.332,38.895], [-76.327,38.881],
    [-76.328,38.865], [-76.375,38.842], [-76.356,38.949], [-76.322,39.006], [-76.315,39.029], [-76.295,39.028],
    [-76.293,39.009], [-76.285,38.989], [-76.216,38.974], [-76.198,38.979], [-76.151,39.009], [-76.147,39.029],
    [-76.161,39.04], [-76.168,39.057], [-76.133,39.063], [-76.141,39.07], [-76.132,39.08], [-76.204,39.08],
    [-76.212,39.052], [-76.204,39.015], [-76.217,39.013], [-76.243,39.033], [-76.231,39.058], [-76.234,39.08],
    [-76.423,39.08], [-76.433,39.067], [-76.443,39.08], [-76.518,39.08], [-76.516,39.076], [-76.5,39.068],
    [-76.476,39.064], [-76.41,39.038], [-76.394,39.025], [-76.399,39.014], [-76.446,39.005], [-76.456,38.989],
    [-76.473,38.995], [-76.512,39.022], [-76.525,39.045], [-76.552,39.077], [-76.564,39.074], [-76.569,39.066],
    [-76.571,39.039], [-76.543,39.032], [-76.486,38.987], [-76.476,38.975], [-76.47,38.954], [-76.452,38.944],
    [-76.465,38.933], [-76.46,38.912], [-76.501,38.927], [-76.525,38.951], [-76.557,38.959], [-76.569,38.953],
    [-76.535,38.938], [-76.493,38.899], [-76.496,38.88], [-76.507,38.879], [-76.537,38.892], [-76.524,38.87],
    [-76.527,38.862], [-76.539,38.857], [-76.532,38.839], [-76.493,38.844], [-76.494,38.826], [-76.504,38.808],
    [-76.531,38.783], [-76.552,38.776], [-76.55,38.755], [-76.539,38.738], [-76.522,38.725], [-76.53,38.676],
    [-76.509,38.628], [-76.512,38.528], [-76.496,38.496], [-76.436,38.438], [-76.396,38.391], [-76.382,38.385],
    [-76.393,38.354], [-76.419,38.322], [-76.454,38.324], [-76.471,38.336], [-76.469,38.364], [-76.477,38.385],
    [-76.511,38.404], [-76.543,38.41], [-76.562,38.424], [-76.602,38.444], [-76.636,38.474], [-76.648,38.506],
    [-76.672,38.654], [-76.681,38.679], [-76.684,38.653], [-76.675,38.558], [-76.674,38.486], [-76.657,38.45],
    [-76.586,38.399], [-76.511,38.368], [-76.506,38.35], [-76.494,38.33], [-76.451,38.293], [-76.432,38.294],
    [-76.406,38.308], [-76.386,38.306], [-76.373,38.299], [-76.396,38.267], [-76.393,38.246], [-76.387,38.227],
    [-76.334,38.163], [-76.321,38.139], [-76.34,38.121], [-76.324,38.044], [-76.336,38.053], [-76.351,38.057],
    [-76.396,38.103], [-76.415,38.108], [-76.434,38.132], [-76.427,38.159], [-76.434,38.19], [-76.456,38.207],
    [-76.449,38.176], [-76.469,38.139], [-76.504,38.166], [-76.51,38.14], [-76.517,38.132], [-76.531,38.139],
    [-76.548,38.184], [-76.563,38.199], [-76.617,38.223], [-76.644,38.225], [-76.697,38.238], [-76.755,38.228],
    [-76.804,38.254], [-76.801,38.276], [-76.812,38.299], [-76.816,38.336], [-76.828,38.363], [-76.849,38.383],
    [-76.881,38.399], [-76.846,38.331], [-76.839,38.303], [-76.839,38.257], [-76.866,38.272], [-76.922,38.292],
    [-76.924,38.315], [-76.973,38.344], [-77.032,38.481], [-77.039,38.454], [-77.06,38.429], [-77.095,38.409],
    [-77.105,38.411], [-77.105,38.445], [-77.1,38.461], [-77.107,38.468], [-77.134,38.453], [-77.113,38.433],
    [-77.134,38.399], [-77.145,38.389], [-77.204,38.364], [-77.232,38.374], [-77.255,38.394], [-77.262,38.425],
    [-77.258,38.451], [-77.266,38.473], [-77.267,38.494], [-77.228,38.557], [-77.186,38.557], [-77.168,38.577],
    [-77.176,38.578], [-77.189,38.569], [-77.206,38.566], [-77.204,38.575], [-77.184,38.605], [-77.158,38.617],
    [-77.126,38.618], [-77.106,38.657], [-77.102,38.674], [-77.089,38.689], [-77.046,38.701], [-77.037,38.696],
    [-77.012,38.697], [-77.035,38.708], [-77.025,38.741], [-77.011,38.744], [-77.024,38.755], [-77.028,38.765],
    [-77.018,38.791], [-77.027,38.82], [-77.016,38.854], [-77.026,38.873], [-77.068,38.902], [-77.064,38.891],
    [-77.039,38.868], [-77.033,38.854], [-77.033,38.845], [-77.044,38.839], [-77.038,38.815], [-77.038,38.796],
    [-77.053,38.784], [-77.048,38.776], [-77.043,38.729], [-77.048,38.716], [-77.117,38.706], [-77.131,38.677],
    [-77.142,38.677], [-77.158,38.692], [-77.168,38.689], [-77.169,38.679], [-77.138,38.65], [-77.135,38.636],
    [-77.163,38.632], [-77.187,38.621], [-77.201,38.624], [-77.209,38.631], [-77.195,38.656], [-77.202,38.665],
    [-77.216,38.665], [-77.23,38.657], [-77.247,38.609], [-77.272,38.584], [-77.258,38.57], [-77.285,38.556],
    [-77.287,38.53], [-77.305,38.502], [-77.327,38.451], [-77.314,38.406], [-77.335,38.417], [-77.352,38.433],
    [-77.359,38.429], [-77.35,38.41], [-77.297,38.369], [-77.291,38.354], [-77.343,38.349], [-77.339,38.343],
    [-77.292,38.341], [-77.249,38.33], [-77.167,38.348], [-77.134,38.367], [-77.086,38.368], [-77.058,38.394],
    [-77.041,38.396], [-77.02,38.385], [-77.015,38.372], [-77.014,38.331], [-77.023,38.32], [-77.052,38.323],
    [-77.053,38.317], [-77.03,38.308], [-77,38.277], [-76.965,38.267], [-76.955,38.247], [-76.961,38.218],
    [-76.954,38.21], [-76.913,38.199], [-76.882,38.177], [-76.83,38.165], [-76.797,38.169], [-76.756,38.161],
    [-76.739,38.137], [-76.715,38.142], [-76.681,38.159], [-76.647,38.145], [-76.615,38.15], [-76.601,38.133],
    [-76.607,38.113], [-76.534,38.075], [-76.521,38.053], [-76.533,38.043], [-76.531,38.025], [-76.485,38.022],
    [-76.463,38.015], [-76.454,38.006], [-76.469,38.001], [-76.408,37.97], [-76.373,37.961], [-76.262,37.914],
    [-76.248,37.903], [-76.236,37.86], [-76.24,37.836], [-76.25,37.823], [-76.268,37.824], [-76.299,37.851],
    [-76.315,37.858], [-76.325,37.849], [-76.294,37.781], [-76.305,37.748], [-76.322,37.748], [-76.325,37.744],
    [-76.317,37.732], [-76.286,37.711], [-76.284,37.699], [-76.304,37.694], [-76.325,37.699], [-76.32,37.685],
    [-76.339,37.669], [-76.318,37.637], [-76.305,37.638], [-76.321,37.624], [-76.405,37.645], [-76.43,37.667],
    [-76.439,37.663], [-76.469,37.709], [-76.479,37.695], [-76.49,37.658], [-76.505,37.657], [-76.517,37.669],
    [-76.524,37.699], [-76.536,37.716], [-76.571,37.751], [-76.583,37.777], [-76.613,37.796], [-76.622,37.814],
    [-76.629,37.818], [-76.64,37.809], [-76.658,37.819], [-76.663,37.829], [-76.662,37.843], [-76.674,37.833],
    [-76.688,37.832], [-76.701,37.837], [-76.77,37.914], [-76.832,37.943], [-76.85,37.982], [-76.88,37.991],
    [-76.896,38.007], [-76.915,38.07], [-76.935,38.094], [-76.963,38.111], [-77.017,38.117], [-77.048,38.16],
    [-77.063,38.166], [-77.126,38.176], [-77.134,38.166], [-77.127,38.155], [-77.109,38.149], [-77.076,38.145],
    [-77.055,38.15], [-77.047,38.119], [-77.032,38.104], [-76.961,38.09], [-76.926,38.059], [-76.922,38.053],
    [-76.926,37.997], [-76.923,37.981], [-76.88,37.97], [-76.877,37.956], [-76.866,37.942], [-76.795,37.892],
    [-76.753,37.823], [-76.716,37.788], [-76.675,37.789], [-76.676,37.772], [-76.669,37.756], [-76.632,37.75],
    [-76.613,37.74], [-76.602,37.72], [-76.58,37.698], [-76.571,37.653], [-76.552,37.627], [-76.522,37.615],
    [-76.443,37.619], [-76.428,37.624], [-76.404,37.594], [-76.284,37.57], [-76.319,37.553], [-76.393,37.542],
    [-76.393,37.533], [-76.357,37.522], [-76.323,37.501], [-76.301,37.494], [-76.292,37.504], [-76.29,37.519],
    [-76.27,37.517], [-76.263,37.503], [-76.264,37.487], [-76.277,37.47], [-76.277,37.46], [-76.267,37.453],
    [-76.245,37.45], [-76.249,37.363], [-76.258,37.336], [-76.281,37.321], [-76.298,37.335], [-76.319,37.371],
    [-76.322,37.386], [-76.348,37.38], [-76.366,37.385], [-76.397,37.43], [-76.415,37.443], [-76.428,37.418],
    [-76.409,37.408], [-76.401,37.391], [-76.433,37.397], [-76.442,37.391], [-76.448,37.38], [-76.443,37.372],
    [-76.403,37.35], [-76.401,37.34], [-76.435,37.329], [-76.435,37.323], [-76.394,37.323], [-76.372,37.288],
    [-76.379,37.272], [-76.457,37.261], [-76.496,37.249], [-76.509,37.27], [-76.555,37.308], [-76.562,37.323],
    [-76.582,37.33], [-76.642,37.409], [-76.681,37.427], [-76.73,37.494], [-76.781,37.535], [-76.795,37.526],
    [-76.798,37.504], [-76.794,37.498], [-76.765,37.487], [-76.722,37.427], [-76.691,37.411], [-76.606,37.296],
    [-76.534,37.256], [-76.504,37.232], [-76.468,37.214], [-76.403,37.234], [-76.386,37.232], [-76.374,37.22],
    [-76.38,37.195], [-76.373,37.176], [-76.351,37.164], [-76.346,37.175], [-76.317,37.159], [-76.298,37.145],
    [-76.292,37.13], [-76.326,37.114], [-76.339,37.102], [-76.322,37.096], [-76.282,37.104], [-76.27,37.098],
    [-76.27,37.069], [-76.283,37.028], [-76.296,37.014], [-76.357,37.005], [-76.397,36.98], [-76.43,36.98],
    [-76.44,37.016], [-76.453,37.03], [-76.524,37.058], [-76.546,37.089], [-76.563,37.086], [-76.611,37.119],
    [-76.619,37.131], [-76.62,37.144], [-76.611,37.173], [-76.617,37.199], [-76.634,37.221], [-76.655,37.234],
    [-76.669,37.227], [-76.73,37.22], [-76.744,37.197], [-76.754,37.203], [-76.767,37.23], [-76.843,37.254],
    [-76.856,37.262], [-76.86,37.323], [-76.87,37.315], [-76.874,37.305], [-76.873,37.278], [-76.878,37.269],
    [-76.908,37.247], [-76.931,37.245], [-76.944,37.256], [-76.991,37.32], [-77.004,37.323], [-77.015,37.319],
    [-77.055,37.287], [-77.072,37.316], [-77.091,37.328], [-77.144,37.316], [-77.178,37.329], [-77.22,37.329],
    [-77.235,37.334], [-77.251,37.35], [-77.278,37.329], [-77.274,37.316], [-77.265,37.311], [-77.251,37.306],
    [-77.24,37.309], [-77.175,37.288], [-77.089,37.288], [-77.067,37.267], [-77.017,37.295], [-76.995,37.288],
    [-76.982,37.249], [-76.973,37.24], [-76.951,37.235], [-76.914,37.213], [-76.894,37.206], [-76.802,37.206],
    [-76.788,37.2], [-76.763,37.164], [-76.718,37.15], [-76.689,37.189], [-76.67,37.185], [-76.666,37.147],
    [-76.655,37.105], [-76.673,37.067], [-76.66,37.043], [-76.572,37.028], [-76.572,37.021], [-76.584,37.014],
    [-76.586,37.008], [-76.558,37], [-76.53,36.98]
  ],
  [
    [-75.904,37.129], [-75.893,37.141], [-75.894,37.161], [-75.906,37.195], [-75.905,37.234], [-75.896,37.253],
    [-75.889,37.28], [-75.874,37.29], [-75.859,37.283], [-75.852,37.271], [-75.854,37.261], [-75.867,37.254],
    [-75.877,37.241], [-75.883,37.219], [-75.877,37.206], [-75.858,37.194], [-75.823,37.196], [-75.812,37.209],
    [-75.816,37.186], [-75.85,37.164], [-75.887,37.123], [-75.915,37.112], [-75.929,37.112], [-75.926,37.118],
    [-75.915,37.119]
  ],
  [
    [-75.153,38.207], [-75.114,38.28], [-75.099,38.303], [-75.092,38.303], [-75.103,38.273], [-75.139,38.219],
    [-75.171,38.148], [-75.19,38.09], [-75.229,38.048], [-75.314,37.919], [-75.326,37.892], [-75.352,37.868],
    [-75.379,37.856], [-75.4,37.874], [-75.389,37.878], [-75.369,37.869], [-75.358,37.874], [-75.35,37.889],
    [-75.374,37.898], [-75.368,37.909], [-75.33,37.922], [-75.298,37.985], [-75.254,38.031], [-75.23,38.07],
    [-75.2,38.104], [-75.179,38.168]
  ],
  [[-75.656,37.462], [-75.66,37.443], [-75.719,37.368], [-75.725,37.374], [-75.708,37.399], [-75.67,37.463]],
  [
    [-75.622,37.571], [-75.613,37.578], [-75.6,37.575], [-75.602,37.562], [-75.66,37.483], [-75.671,37.477],
    [-75.674,37.486], [-75.634,37.558]
  ],
  [
    [-76.005,38.027], [-75.987,38.019], [-75.981,37.993], [-75.996,37.945], [-76.005,37.95], [-76.01,37.961],
    [-76.021,37.961], [-76.017,37.95], [-76.017,37.929], [-76.023,37.928], [-76.026,37.914], [-76.032,37.93],
    [-76.027,37.951], [-76.033,37.955], [-76.044,37.949], [-76.045,37.98], [-76.051,37.994], [-76.046,37.999],
    [-76.031,38], [-76.014,37.992], [-76.003,38.001], [-76.014,38.01], [-76.039,38.021], [-76.04,38.029],
    [-76.017,38.039]
  ],
  [
    [-76.033,38.149], [-76.063,38.159], [-76.084,38.161], [-76.079,38.183], [-76.049,38.2], [-76.024,38.178],
    [-76.03,38.166], [-76.026,38.153]
  ],
  [
    [-75.352,37.954], [-75.341,37.956], [-75.346,37.928], [-75.349,37.923], [-75.371,37.922], [-75.385,37.915],
    [-75.385,37.908], [-75.411,37.904], [-75.384,37.932], [-75.363,37.942]
  ],
  [
    [-76.045,38.111], [-76.019,38.13], [-76.018,38.105], [-76.006,38.076], [-76.015,38.072], [-76.025,38.082],
    [-76.039,38.08], [-76.057,38.093], [-76.035,38.093]
  ]
];
const rivers = [
  [
    [-77.435,39.08], [-77.422,39.074], [-77.334,39.067], [-77.272,39.048], [-77.251,39.029], [-77.234,38.987],
    [-77.147,38.965], [-77.097,38.908], [-77.068,38.902]
  ],
  [
    [-77.58,37.557], [-77.524,37.553], [-77.433,37.526], [-77.418,37.511], [-77.411,37.49], [-77.411,37.436],
    [-77.406,37.423], [-77.391,37.418], [-77.346,37.381], [-77.27,37.36], [-77.251,37.35]
  ]
];

function paymentScenes(x) {
  const scale = 9.5;
  function pair(y, inVirginia) {
    const moll = person(x + (inVirginia ? 109 : -109), y, {
      pose: "reach", tint: red, dress: "gown", hat: "bonnet", flip: inVirginia, scale,
    });
    const man = person(x + (inVirginia ? -109 : 109), y, {
      pose: inVirginia ? "reach" : "cheer", tint: inVirginia ? green : blue, hat: "long", flip: !inVirginia, scale,
    });
    const coins = [0, -21, 21].map((dx, i) => times(4 - i, j =>
      shape(ring(x + dx, y - scale * 9.2 - 3 - j * 2.8, 10, 3.4), "metal", "#c7d2d1")));
    return group(line([[x - 175, y], [x + 175, y]], 1.7), moll, man, table(x, y, { w: 15, scale }), coins);
  }
  return group(
    shape(box(931, 13, 457, 934), "interior", "#f8edd4"),
    pair(289, true), pair(757, false),
    [376, 448, 520].map(y => [-1, 1].map(side =>
      line([[x + side * 182, y], [x + side * (y === 448 ? 112 : 76), y]], 1.2, "rail"))),
    shape(ring(x, 448, 101, 91, 50), "metal", "#a7babd"),
    shape(ring(x, 448, 92, 82, 50), "interior", "#f8f0dc"),
    shape(ring(x, 448, 86, 76, 50), "interior", "#f8f0dc"),
    line([[x - 175, 830], [x + 175, 830]], 1.4),
  );
}

function bay() {
  const p = flat([0, 0, 930, 960], bounds);
  const controls = waters.map(([id, lon, lat]) => ({ id, lon, lat, at: p.at(lon, lat) }));
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 38, scale: { distance: 20, units: "mi" } });
  assert.ok(fit.maxResidual < 0.1 && fit.inversions.length === 0);
  const anchors = Object.fromEntries(controls.map(c => [c.id, c.at]));
  const settlements = Object.fromEntries(waters.map(([id, , , , offset]) => [id, { at: anchors[id], offset, major: true, kind: "illustrated" }]));
  const [york, potomac, crossing, creek] = waters.map(w => w[0]);
  // Use the same symbol on the water and between the lines of its caption.
  // Distinct silhouettes keep the key legible in the ink edition.
  function mark(x, y, water) {
    if (water === york) return shape(ring(x, y, 7, 7, 4), "interior", brown);
    if (water === potomac) return shape(box(x - 5, y - 5, 10, 10), "interior", blue);
    if (water === creek) return shape([[x, y - 7], [x + 6, y + 5], [x - 6, y + 5]], "interior", green);
    return shape(ring(x, y, 5.5, 5.5, 16), "interior", red);
  }
  const channels = Object.entries(anchors).map(([water, [x, y]]) => group(
    shape(ring(x, y, 10, 10, 20), "interior", "#fbf2d7"),
    mark(x, y, water),
  ));
  const visits = [
    ["mother", york, "His mother and hers", "3046–3053, 3146–3151, 3390–3411",
      "Moll comes up the York with her third husband. His mother’s story reveals that the couple share a mother. Moll knows first. Only later does the older woman recognise her daughter.", 2, "shared"],
    ["sighting", potomac, "She lets them pass", "11321–11337, 11345–11374",
      "Transported with James, Moll lands near her brother’s new home. Mrs Owen knows the son’s name, Humphrey, and only guesses the father’s. Moll recognises both men. She lets them pass in silence.", 3, "owen"],
    ["sloop", crossing, "A ship already gone", "11621–11652, 11668–11684",
      "A five-day passage brings them to Maryland too late for the Carolina ship. Moll only thinks the landing is called Philip’s Point. She never names the waters beyond the bay. " +
      "They buy an English woman and a Black man.", 4, "purchases"],
    ["letter", creek, "A letter to his father", "11702–11708, 11730–11736, 11789–11795, 11835–11846, 11910–11922",
      "Returning without James, Moll takes a creek behind her brother’s land. Humphrey opens the letter addressed to his father. Satisfied that she is his mother, he reads the will, then pays her £100. The property lies elsewhere, on the York.", 5, "silver"],
    ["cousin", crossing, "What crosses the bay", "11924–11953, 12045–12053",
      "Humphrey stays behind. His sloop takes Moll back in two days. " + account + " James learns the relationship after her brother dies.", 4, "cousin"],
  ].map(([id, place, label, loc, note, source, event]) => ({
    id: "bay/" + id, place, label, ...evidence(loc, note), refs: [0, source],
    links: [{ label: "In the telling", hash: "#moll-flanders-timeline?event=" + event }],
  }));
  const passages = [
    { from: york, to: potomac, directed: true, break: "Lines 3730–3754 and 11245–11325. Moll returns to England. A second Atlantic voyage brings her back with James." },
    { from: potomac, to: crossing, mode: "sea", via: [[490, 520]] },
    { from: crossing, to: creek, directed: true, break: "Lines 11639–11686 and 11702–11708. The sloop enters unnamed waters. Moll settles in Maryland and later crosses back without James." },
    { from: creek, to: crossing, directed: true, mode: "sea", via: [[496, 663], [507, 621], [504, 562]] },
  ];
  const centre = 1160;
  const captions = [
    [717, 209, crossing, "Moll and James buy two people", "An English woman and a Black man"],
    [742, 324, crossing, "Nearly fifty acres cleared", "Only a little tobacco"],
    [106, 371, potomac, "A first glimpse", "Her son walks past"],
    [150, 571, creek, "A second approach", "The letter reaches him"],
    [185, 717, york, "The inheritance", "His grandmother’s will"],
  ];
  const rules = captions.map(([x, y, water]) => group(
    mark(x, y + 12, water),
    [-1, 1].map(side => line([[x + side * 12, y + 12], [x + side * 62, y + 12]], 1)),
  ));
  const [shoreX, shoreY] = p.at(-75.9167, 38.8);
  const titles = {
    "Maryland": [shoreX + 66, shoreY, 0, 24, "region"],
    "Virginia": [108, 476, 0, 23, "region"],
    "Atlantic Ocean": [798, 648, -59, 24, "sea"],
    ...Object.fromEntries(captions.flatMap(([x, y, water, heading, detail]) => [
      [heading, [x, y, 0, water === crossing ? 19 : 22, "chamber"]],
      [detail, [x, y + 37, 0, 17, "warning"]],
    ])),
    "Humphrey pays Moll": [centre, 64, 0, 24, "chamber"],
    "Her son": [centre, 335, 0, 29, "warning"],
    "£100": [centre, 465, 0, 49, "chamber"],
    "First year’s silver": [centre, 567, 0, 23, "chamber"],
    "James hears of a cousin": [centre, 802, 0, 26, "warning"],
    "Only after her brother dies": [centre, 873, 0, 19, "chamber"],
    "does she name him as her son.": [centre, 902, 0, 19, "chamber"],
  };
  const limits = "Named waters stand for the journeys. The modern river mouths locate neither a house nor a landing. The map stops at the bay where Moll leaves her course unnamed. Her two hundred miles are her estimate (lines 11630–11644).";
  return {
    name: "Silver across the bay", sources: geoSources, anchors,
    note: "In Virginia Humphrey pays his mother. In Maryland James sees the silver and hears of a cousin. The two scenes imagine their gestures, clothes and tables (lines 11910–11953). The sum is the first year’s payment. The will includes the people working on the estate (11835–11843). The Maryland captions summarise lines 11668–11684. The lines at sea are schematic. Natural Earth supplies the modern shore and rivers. GeoNames (CC BY 4.0) locates the river mouths, bay and Maryland’s Eastern Shore. The symbols beneath the captions match the marks on the water.",
    geography: {
      chart: "land", climate: "none", survey: true, compass: [803, 830], cartouche: [200, 127], panels: { x: [930] },
      scale: { ...fit.scale, width: +fit.scale.width.toFixed(1), label: "20 miles at 38° N" },
    },
    scene: group(channels, rules, paymentScenes(centre)),
    land: { coast: shores(p, shore), rivers: streams(p, rivers) },
    places: { settlements, titles, regions: { "Chesapeake Bay": [0, 0, 930, 960], "The silver": [930, 0, 470, 960] } },
    passages,
    books: book(limits, [{
      name: "Moll", major: true, stops: visits.map(v => v.place), visits,
      time: "Lines 3046–11953", note: "Two visits to Virginia bring Moll first to her mother and then to her son. Return with her across the bay to see what she tells James.", refs: geoSources.map((_, i) => i),
    }], geoSources),
  };
}

function timeline() {
  const tracks = [
    ["match", "Five marriages", "And their terms", blue],
    ["moll", "Moll", "What she knows", red],
    ["family", "Other voices", "What they hear", green],
    ["purse", "The reckoning", "Money and goods", brown],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  // One step per selected passage. Neither the prison flash-forward nor
  // the survey of eight years at the end advances a historical calendar.
  const readings = [
    ["cover", "family", "A penitent death", "33–37", "The title promises a penitent death. It counts five marriages and eight years as a transported felon.", "revelation"],
    ["alias", "moll", "A name withheld", "226–238", "Moll fears the records of Newgate and the Old Bailey could betray her. She offers an alias."],
    ["robin", "match", "1 · Robin", "2053–2060", "Robin marries Moll. She keeps her history with his elder brother to herself."],
    ["widow", "purse", "About £1,200", "2071–2085", "After five years Robin dies. His parents take both children. Moll counts what she has left."],
    ["draper", "match", "2 · Draper", "2150–2166", "She chooses a husband who trades in cloth. His taste for living like a gentleman outruns their means."],
    ["abroad", "purse", "Pawned linen", "2245–2262", "A letter from France lets her recover the linen her husband pawned. With him abroad, she doubts her freedom to remarry."],
    ["third", "match", "3 · Planter", "2925–2936, 3046–3053", "Each expects a richer spouse. After a fortnight Moll raises the question of her fortune. They go to Virginia and live with his mother."],
    ["shared", "moll", "My own brother", "3146–3151", "Her mother-in-law’s story reveals that the couple share a mother. Moll has borne two children and is expecting another.", "discovery"],
    ["daughter", "family", "A daughter", "3390–3411", "Moll tells her mother who she is. The older woman recognises the girl she bore in Newgate and counts three children of the marriage, two alive.", "revelation"],
    ["storm", "purse", "Damaged goods", "3730–3754", "Moll leaves Virginia after eight years. She is in London when she hears that much of her cargo has been spoiled."],
    ["james", "match", "4 · James", "5108–5111", "They go farther into the country for a private wedding. This is the Lancashire husband who will see the silver."],
    ["fraud", "purse", "Double fraud", "5257–5260", "He has no estate. She has no fortune of the size he expected. Moll calls the deception mutual."],
    ["bank", "match", "5 · Bank clerk", "6548–6553", "The innkeeper plays several parts at the wedding to her friend from the bank."],
    ["window", "moll", "The second rider", "6582–6603", "At Brickhill her new husband is downstairs. Through the window she recognises James by his clothes, horse and face. Then she hears him. She records no answering recognition.", "discovery"],
    ["loss", "purse", "A clerk defaults", "6735–6752", "Her husband sinks into melancholy and dies after a fellow clerk loses his money. Moll is forty-eight."],
    ["prison", "moll", "Newgate", "9680–9688, 9914–9919", "She returns to her birthplace a prisoner. She sees the same man she recognised through the window at Brickhill."],
    ["penitent", "family", "The governess", "10123–10135", "Moll and the minister agree her governess repents. Only a report tells Moll that the change lasted until death."],
    ["hood", "match", "The hood falls", "10480–10491", "Moll changes her voice. After the keeper leaves, she drops her hood. Now it is James’s turn to recognise a spouse.", "revelation"],
    ["terms", "match", "Bound for life", "10986–10995", "Moll reports five years for herself. Still untried, James must give security never to return to England."],
    ["owen", "moll", "Humphrey", "11345–11374", "Mrs Owen knows the son’s first name and guesses his father’s. Moll recognises her own son beside her brother and lets them pass without speaking.", "discovery"],
    ["purchases", "purse", "Two people bought", "11668–11684", field],
    ["mother", "family", "He calls her mother", "11730–11736, 11752–11762, 11789–11795", "Humphrey opens the letter to his father. He calls her mother when they meet. Further particulars remove his doubts.", "revelation"],
    ["aunt", "moll", "An aunt in public", "11811–11818", "Moll hears Humphrey call her his aunt before his tenants. She stays near him to avoid living under the same roof as his father."],
    ["will", "purse", "The will", "11835–11848", trust],
    ["watch", "moll", "A stolen watch", "11894–11900", "Moll gives Humphrey a gold watch and leaves out the story of how she stole it in London."],
    ["silver", "purse", "£100 in silver", "11910–11922, 11829–11835", silver],
    ["cousin", "family", "A cousin", "11924–11953", account, "revelation"],
    ["count", "purse", "On his fingers", "11995–12016", "The cargo from England prompts a second reckoning. James counts £100 a year from the York. Moll has yet to tell the reader when she explained the relationship."],
    ["death", "moll", "News at landing", "12024–12036", "Moll goes to collect another year’s income. On landing she hears that her brother has died. Humphrey pays her another £100.", "death"],
    ["son", "family", "Her son", "12045–12053", son, "revelation"],
    ["return", "match", "Both in England", "12057–12067", ending],
  ];
  const events = readings.map(([id, track, name, loc, note, kind = "milestone"], i) => ({
    id, name, track, kind, major: true, books: [title], readingOrder: i + 1, t: i + 1, segment: "memoir",
    date: "Line " + loc.split("–")[0], ...evidence(loc, note),
  }));
  function join(from, to, label, kind, note) {
    const ends = [from, to].map(id => readings.find(r => r[0] === id)[3]);
    return { from, to, label, kind, books: [title], ...evidence(ends.join(", "), note) };
  }
  const links = [
    join("shared", "daughter", "One mother", "convergence", "What Moll has understood in private, her mother now acknowledges aloud."),
    join("fraud", "count", "A fortune after all", "divergence", "With the goods before him James revises his judgement of the Lancashire marriage."),
    join("window", "hood", "Recognition", "foreshadow", "At the inn she sees him. In prison she lets him see her."),
    join("mother", "aunt", "Before the tenants", "divergence", "He knows who she is when he presents her to the tenants as his aunt."),
    join("silver", "cousin", "Same silver", "convergence", "The pieces of eight come home with Moll. She changes the relationship she claims to the payer."),
    join("cousin", "son", "One steward", "divergence", "The supposed cousin and the son are Humphrey. Moll explicitly makes her brother’s death the condition of disclosure."),
  ];
  const limits = "The numbers count marriages as Moll reports them. Their legal force remains open. The memoir dates the disclosure to after her brother’s death. Its position in the telling cannot date it against James’s later inventory.";
  const stops = events.map(e => e.name);
  return {
    name: "A son called a cousin",
    note: "Humphrey calls Moll his mother in private and his aunt before the tenants. She brings him into her own account as a cousin. Follow the silver to the later identification of her son.",
    geography: {
      chart: "timeline", archetype: "chronicle", calendar: "Order of telling", cartouche: [700, 43],
      tracks, events, links,
      annotations: [
        { at: [285, 188], width: 352, title: "Who knows first?", text: "At line 3146 Moll recognises her brother. At 3390 she explains their kinship to their mother." },
        { at: [1024, 188], width: 275, title: "A change of name", text: "At 11936 James hears of a cousin. At 12045 Moll tells us when she called the same man her son.", kind: "warning" },
        { at: [649, 565], width: 291, title: "A proof of penitence", text: "At 10133 Moll has to rely on a report to say that her governess repented to the end." },
        { at: [760, 742], width: 299, title: "The price of a marriage", text: "At 5257 Moll calls their match a double fraud. By 12015 James thinks he married a fortune." },
      ],
      chronology: {
        basis: "The steps follow selected passages from the title page to the resolution in England. Line numbers count from the header of Gutenberg 370, revised 3 September 2026.",
        travel: "Moll announces boarding in lines 10426–10442 before returning to the prison. The ship at 11053–11057 belongs to the same voyage.",
        uncertainty: "James sees the first £100 before the disclosure. The later inventory follows the arrival of a cargo. Lines 12024–12053 look back, leaving the exact order of the inventory and disclosure open.",
        refs: [0],
      },
      scale: { unit: "passage", xLeft: 161, xRight: 1362, segments: [{ id: "memoir", t0: 0, t1: events.length + 1, mode: "linear", weight: 1 }] },
      axis: { ticks: events.filter((_, i) => i % 3 === 0).map(e => ({ t: e.t, label: e.date, segment: "memoir", major: true })) },
      dynamic: {
        defaultProjection: "reading", projections: ["reading"], timeUnit: "Passage", bookOrder: [title],
        presets: [
          { id: "all", label: "The whole account", projection: "reading" },
          { id: "names", label: "Known and spoken", projection: "reading", trackIds: ["moll", "family"] },
          { id: "money", label: "Husbands and money", projection: "reading", trackIds: ["match", "purse"] },
        ],
      },
    },
    books: book(limits, [{ name: "Moll’s account", stops, refs: [0], note: "Read the changes of name and fortune in the order Moll tells them, from lines 33 to 12067." }]),
  };
}

function itinerary() {
  const name = "Eight years on either side";
  const panels = [
    { id: "first", label: "Virginia", unit: "year" },
    { id: "east", label: "Homeward", unit: "step" },
    { id: "west", label: "Transport", unit: "step" },
    { id: "water", label: "The bay", unit: "step" },
    { id: "last", label: "Maryland", unit: "year" },
  ];
  const stations = [
    ["york", "York River", "Her third husband"],
    ["ireland", "Kinsdale", "About thirteen days"],
    ["haven", "Milford Haven", "The ship goes on"],
    ["london", "London", "News of the cargo"],
    ["bristol", "Bristol", "The ship’s port"],
    ["bath", "Bath", "A diversion"],
    ["thames", "The Thames", "Bugby’s Hole"],
    ["gravesend", "Gravesend", "About ten days"],
    ["downs", "The Downs", "10 April"],
    ["bay", "An Irish bay", "At most five days"],
    ["coast", "Virginia coast", "42 days from Ireland"],
    ["potomac", "Potomac", "The first plan"],
    ["point", "Philip’s Point?", "Carolina ship gone"],
    ["farm", "Maryland", "With the Quaker"],
    ["creek", "Rappahannock", "By an unnamed creek"],
  ].map(([key, name, sublabel], i) => ({ id: "at-" + key, name, sublabel, row: i + 1 }));
  const samples = [], legs = [];
  function visit(panel, place, id, label, kind, loc, note, extra = {}) {
    const { id: panelId, label: clock, unit } = panels[panel];
    const at = stations.find(s => s.id === "at-" + place);
    const position = samples.filter(s => s.panelId === panelId).length + 1;
    const mark = {
      id, stationId: at.id, place: at.name, row: at.row, kind, label, panelId, unit, clock,
      travelerId: "moll", order: samples.length + 1, position, evidence: "primary", books: [title],
      ...evidence(loc, note), ...extra,
    };
    at.note ||= mark.locator + " · " + note;
    const prev = samples.at(-1);
    if (prev) legs.push({ from: prev.id, to: id, locator: prev.locator + " · " + mark.locator, refs: [0], note,
      ...(mark.breakBefore && { uncertain: true }) });
    samples.push(mark);
  }
  visit(0, "york", "virginia", "Eight years", "dwell", "3046–3053, 3730–3732",
    "Moll arrives with her third husband. When she leaves him in August she says she has spent eight years in Virginia.", { position: 0, end: 8 });
  visit(1, "ireland", "kinsdale", "Storms intervene", "arrival", "3734–3741",
    "They reach the English coast in thirty-two days but a storm drives them to Ireland. Moll gives the port as Kinsdale and the stay as about thirteen days.");
  visit(1, "haven", "ashore", "Moll gets off", "arrival", "3740–3748",
    "The ship puts in at Milford Haven. Moll takes her clothes, papers and money ashore. The damaged vessel is bound for Bristol.");
  visit(1, "london", "report", "Spoiled cargo", "arrival", "3750–3754",
    "It takes her about three weeks to reach London. Here she hears that the ship has made Bristol with much of the cargo spoiled.");
  visit(1, "bristol", "goods", "After her goods", "stop", "3768–3770",
    "The damaged goods bring Moll to Bristol by a different route from the ship.");
  visit(1, "bath", "pleasure", "A side trip", "stop", "3769–3774",
    "Moll takes a diversion to Bath while tending to her business in Bristol.");
  visit(2, "thames", "transport", "With James", "departure", "10426–10442, 10986–10995, 11048–11057, 11245–11248",
    "Years later, James goes aboard under guard. Moll waits three weeks aboard. Her earlier boarding story anticipates this voyage. Moll names a five-year term for herself and a lifetime ban on return for James.", { breakBefore: true, breakLabel: "Years later" });
  visit(2, "gravesend", "shore", "A night ashore", "stop", "11245–11252, 11266–11270",
    "The ship lies here for about ten more days. The couple spend one night ashore and return in the morning.");
  visit(2, "downs", "farewell", "They sail", "departure", "11272–11281",
    "They part from the governess in the Downs and sail on 10 April. The gale interrupts the Atlantic passage.");
  visit(2, "bay", "restart", "Sail again", "departure", "11278–11292",
    "The ship anchors near a river whose name Moll cannot remember. They stay no more than five days. The count of forty-two days begins when they sail again.");
  visit(2, "coast", "crossing", "After 42 days", "arrival", "11289–11313",
    "Moll ends the count at the Virginia coast. A planter buys the pair in a formal sale and gives them papers releasing them from his service.");
  visit(2, "potomac", "potomac", "No settlement", "stop", "11321–11337, 11345–11374",
    "They change their minds about settling here. Moll sees Humphrey and his father near the landing and lets them pass without identifying herself.");
  visit(3, "point", "late", "Five days’ sail", "arrival", "11621–11628, 11639–11652",
    "They cross to Maryland by sloop in five days. The Carolina ship left three days earlier. Moll is unsure of the name Philip’s Point.");
  visit(3, "farm", "land", "The land", "stop", "11659–11684",
    field, { visit: 1 });
  visit(3, "creek", "payment", "£100 · son", "stop", "11702–11708, 11835–11843, 11910–11926",
    "She comes up the Rappahannock and a creek to reach the family. During a stay of about five weeks Humphrey pays her £100 from the York River estate.");
  visit(3, "farm", "home", "£100 · cousin", "arrival", "11924–11953",
    "She returns in two days. " + account, { visit: 2 });
  visit(4, "farm", "maryland", "Eight years", "dwell", "12018–12022",
    "Moll looks back over eight years on the new plantation. This includes the crossings just described. The account then returns to an earlier visit for another year’s income (lines 12024–12036).", { position: 0, end: 8, breakLabel: "Whole stay" });
  const limits = "Each bar starts at its own arrival. The Maryland bar looks back across the bay journeys. Steps in between give order alone. The cover’s eight years of transportation and Moll’s five-year term are separate claims (lines 33–37 and 10986–10995).";
  return {
    name, note: "Moll spends eight years in Virginia and another eight in Maryland. Her first stay ends with a damaged cargo. In the second she brings back £100 and lets James thank a cousin for her son’s care. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", kicker: "Daniel Defoe · Moll Flanders",
      subtitle: "Two stays and the journeys between", edition: "Gutenberg 370 · lines 3046–12022",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", stations, panels, samples, legs,
        travelers: [{ id: "moll", name: "Moll", color: blue, note: "Moll sails with different husbands on her two outward voyages." }],
        colophon: "Read the steps in order. Each eight-year bar measures a separate stay.",
        notes: ["Lines 11289–11292 · The 42 days start off Ireland.", "Lines 11924–11953 · The silver returns in two days."],
      },
    },
    books: book(limits),
  };
}

for (const [id, build] of [[companion, bay], [companion + "-timeline", timeline], [companion + "-itinerary", itinerary]]) {
  if (process.argv[2] && path.basename(process.argv[2]) !== id) continue;
  const dir = path.resolve(process.argv[2] || path.join("data", id));
  const { anchors, ...sheet } = build();
  const { spec } = writeSheet(dir, { id, title, author: "Daniel Defoe", category: "Literary & historical",
    companion, preview: [0, 0, 1400, 960], sources: [pg], ...sheet });
  if (anchors) {
    // Bind names after the kit has checked the raw point spacing.
    writeJSON(spec, { ...JSON.parse(fs.readFileSync(spec, "utf8")), anchors });
    for (const [key, pin] of Object.entries(sheet.places.settlements)) pin.at = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec), limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
