// node tools/generators/moll-flanders.js [data/moll-flanders[-timeline|-itinerary]]
// The two tellings of the payment occupy a separate margin beside the bay.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { writeSheet, writeJSON, weigh } = require("../kit/write");
const { plateLimit } = require("../build");
const { fitProjection } = require("../fit-projection");
const { flat, shores, streams } = require("../kit/map");
const { shape, line, group, ring, box, times, ribbon } = require("../kit/shapes");
const { person, table } = require("../kit/figures");
const companion = "moll-flanders", title = "Moll Flanders";
const plate = require("../../data/plates/travel.json")[companion];
const pg = plate.sources[0][1];
const red = "#9e382a", blue = "#225978", green = "#23614b", brown = "#814810";
const book = (limits, routes = [], sources = [pg]) => [{ title, limits, routes, sources }];

// Source zero is the full text, including its original line breaks.
const evidence = (loc, note, refs = [0]) => ({ locator: "Lines " + loc, note, refs });
const trust = "His grandmother’s will gives Humphrey the income until Moll is found. The bequest to her includes the people who work on the York River plantation. Humphrey manages it through a steward.";
const silver = "Humphrey undertakes to make up the yield to £100 a year. With the crop still in the ground he pays in pieces of eight, asking for a receipt through Christmas. The purse of gold is a separate gift.";
const account = "Moll shows James £100 in silver. He hears that her cousin manages the estate.";
const son = "Once her brother is dead, Moll tells James her “cousin” is her son. James blames her brother for urging secrecy.";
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

// An itinerary keyed to the text, separate from the projected shoreline.
// The right leaf has its own order in each register. Nothing in it supplies
// coordinates for the withheld Virginia landing or for Brickhill.
function excursions() {
  const stations = {
    Liverpool: [799, 84, 0, -12], Warrington: [794, 141, 13, 4], "Black Rock": [926, 84, 0, -12],
    Chester: [940, 130, -12, 5], Stone: [1155, 82, 0, -12], "Stony-Stratford": [1086, 136, 0, -12],
    Brickhill: [1081, 188, 12, 5], Dunstable: [1074, 248, 12, 5],
    Cambridge: [1234, 81, 0, -12], Newmarket: [1323, 81, 0, -12], "Bury Fair": [1351, 133, -12, 5],
    Ipswich: [1321, 191, -13, 5], Harwich: [1358, 245, 0, 21], Colchester: [1242, 276, 0, 22],
    Northampton: [955, 225, 0, -13], Oxford: [930, 269, -12, 5],
    Gloucester: [796, 226, 0, -12], Bristol: [870, 317, 11, -6], Bath: [823, 362, 13, 3],
    Shepton: [808, 405, 0, 22], Reading: [946, 388, 0, 22], Hammersmith: [1047, 388, 0, 22],
    London: [1082, 329, 11, 6], "The Mint": [1179, 381, 0, 22], Redriff: [1305, 381, 0, 22],
    "Holborn Bridge": [813, 520, 0, -13], "Field Lane": [913, 545, 0, 22], "Chick Lane": [1001, 520, 0, -13],
    Smithfield: [1085, 545, 7, 21], "St John Street": [1179, 508, 0, -13], "Charterhouse Lane": [1309, 508, 0, -13],
    "Aldersgate Street": [1310, 598, 0, 22], "Bartholomew Close": [1207, 572, 0, 22],
    "Little Britain": [1070, 621, 7, 20], "Bluecoat Hospital": [951, 621, 0, -12],
    "Newgate Street": [819, 621, 0, -12], Knightsbridge: [859, 569, 0, 21], Strand: [778, 565, 0, -12],
    "Leadenhall Street": [1127, 674, 0, -12], "Fenchurch Street?": [1239, 696, 0, 22], "Thames Street": [1341, 667, 0, -12],
    Cheapside: [1021, 677, 0, 22], "Newgate Prison": [916, 686, 0, -12], "Old Bailey": [800, 684, 0, 22],
    Kinsdale: [862, 782, 0, 22], "Milford Haven": [998, 782, 0, 22],
    "Bugby’s Hole": [795, 849, 0, 22], Gravesend: [922, 849, 0, 22], "The Downs": [1058, 849, 0, 22],
    "Irish bay": [1193, 849, 0, 22], "Virginia coast": [1328, 849, 0, 22],
    "Virginia landing": [795, 919, 0, -12], "Humphrey’s home": [969, 919, 0, -12],
    Maryland: [1166, 919, 0, -12], England: [1328, 919, 0, -12],
  };
  const settlements = Object.fromEntries(Object.entries(stations).map(([key, [x, y, dx, dy]]) =>
    [key, { at: [x, y], offset: [dx, dy], major: true, kind: "illustrated" }]));
  const passages = [], roads = [], ways = [], junctions = new Map();
  // Keep a single, reversible way between shared stations unless the
  // journey itself changes, as with the return by wherry from Harwich.
  function way(from, to, bends, tint, mode = "land", directed = false) {
    const via = typeof bends[0] === "number" ? [bends] : bends;
    const points = [settlements[from].at, ...via, settlements[to].at];
    passages.push({ from, to, via, mode, ...(directed && { directed }) });
    if (mode === "land" && points[0][1] < 725) {
      roads.push({ name: from + " – " + to, points, kind: points[0][1] < 445 ? "road" : "street", minZoom: 1 });
    }
    ways.push(shape(ribbon(points, 1.6), "interior", tint));
    for (const key of [from, to]) {
      if (junctions.has(key) && junctions.get(key) !== tint) junctions.set(key, "#382b1b");
      else junctions.set(key, tint);
    }
  }
  function gap(from, to, loc, reason) {
    passages.push({ from, to, directed: true, break: "Lines " + loc + ". " + reason });
  }
  gap("Newgate Prison", "York River", "259–272, 3109–3144", "The mother tells how she reached Virginia, without naming her route.");
  gap("Newgate Prison", "Colchester", "274–305", "Moll cannot reconstruct her movements as an infant.");
  way("Colchester", "London", [1160, 289], green);
  way("London", "Oxford", [965, 299], brown);
  way("Oxford", "Northampton", [915, 237], brown);
  way("Northampton", "London", [1012, 263], brown);
  way("London", "The Mint", [1134, 381], brown);
  way("The Mint", "Redriff", [1245, 367], brown);
  gap("Redriff", "York River", "2727–2734, 2925–2936, 3034–3049", "A country visit and a new address intervene before the wedding. Neither spouse kept a log. The departure port and pirate encounter cannot be placed.");
  gap("York River", "Kinsdale", "3730–3738", "The ship reaches the English coast before a storm sends it to Ireland.");
  way("Kinsdale", "Milford Haven", [928, 776], blue, "sea");
  gap("Milford Haven", "London", "3740–3754", "Moll leaves the ship in Wales. She gives no intermediate stops before London.");
  way("London", "Bristol", [[985, 337], [906, 324]], red);
  way("Bristol", "Bath", [828, 342], red);
  way("Bath", "Shepton", [833, 389], red);
  way("Bristol", "Gloucester", [848, 267], red);
  way("Gloucester", "Bath", [772, 290], red);
  way("Bath", "Reading", [880, 390], red);
  way("Reading", "Hammersmith", [995, 378], red);
  way("Hammersmith", "London", [1078, 373], red);
  way("London", "Warrington", [[1036, 238], [973, 171], [812, 177]], blue);
  way("Warrington", "Liverpool", [781, 122], blue);
  gap("Liverpool", "Black Rock", "5031–5038, 5072–5076, 5108–5111, 5131–5137", "An unnamed estate, village and wedding intervene before the pinnace. Holyhead is only a plan.");
  way("Black Rock", "Chester", [956, 103], blue);
  way("Chester", "Dunstable", [[1007, 132], [1048, 183]], blue);
  way("Dunstable", "London", [1068, 292], blue);
  way("London", "Stone", [[1176, 231], [1174, 156]], blue);
  way("Stone", "Stony-Stratford", [1139, 141], blue);
  way("Stony-Stratford", "Brickhill", [1080, 162], blue);
  way("Brickhill", "Dunstable", [1087, 210], blue);
  way("London", "Cambridge", [[1201, 237], [1237, 132]], green);
  way("Cambridge", "Newmarket", [1286, 97], green);
  way("Newmarket", "Bury Fair", [1349, 94], green);
  way("Bury Fair", "Ipswich", [1348, 175], green);
  way("Ipswich", "Harwich", [1352, 206], green, "land", true);
  way("Harwich", "Ipswich", [1318, 232], blue, "river", true);
  way("Ipswich", "Colchester", [1252, 236], green);

  way("Leadenhall Street", "Fenchurch Street?", [1183, 693], brown);
  gap("Fenchurch Street?", "Thames Street", "6837–6846", "Moll has lost her bearings. She recovers them near Billingsgate.");
  way("Aldersgate Street", "Bartholomew Close", [1270, 579], red);
  way("Bartholomew Close", "St John Street", [1182, 545], red);
  way("St John Street", "Smithfield", [1124, 517], red);
  way("Smithfield", "Chick Lane", [1045, 541], red);
  way("Chick Lane", "Field Lane", [957, 523], red);
  way("Field Lane", "Holborn Bridge", [852, 529], red);
  way("Smithfield", "Knightsbridge", [[1030, 577], [931, 578]], brown);
  way("Knightsbridge", "Strand", [804, 574], brown);
  way("St John Street", "Charterhouse Lane", [1258, 521], green);
  way("Charterhouse Lane", "Bartholomew Close", [1265, 551], green);
  way("Bartholomew Close", "Little Britain", [1137, 582], green);
  way("Little Britain", "Bluecoat Hospital", [1007, 634], green);
  way("Bluecoat Hospital", "Newgate Street", [888, 637], green);
  way("Cheapside", "Newgate Prison", [979, 678], blue);
  way("Newgate Prison", "Old Bailey", [851, 697], blue);
  gap("Newgate Prison", "Bugby’s Hole", "10426–10442, 11048–11057, 11245–11248", "The two accounts of boarding meet on one ship. No street route is given.");
  way("Bugby’s Hole", "Gravesend", [859, 841], blue, "river");
  way("Gravesend", "The Downs", [990, 841], blue, "sea");
  way("The Downs", "Irish bay", [1125, 841], blue, "sea");
  way("Irish bay", "Virginia coast", [1260, 841], blue, "sea");
  gap("Virginia coast", "Potomac River", "11289–11325", "The coastal arrival ends the day count. Moll withholds the settlement.");
  gap("Maryland", "Virginia landing", "12024–12027", "A year after coming home she crosses again. She names neither port nor river.");
  way("Virginia landing", "Humphrey’s home", [877, 930], green);
  way("Humphrey’s home", "Maryland", [1066, 930], green, "sea");
  way("Maryland", "England", [1248, 930], blue, "sea");

  const markers = Object.entries(stations).map(([key, [x, y]]) => {
    const tint = junctions.get(key) || brown;
    const hollow = ["Fenchurch Street?", "Stone", "Irish bay", "Virginia landing"].includes(key);
    return group(shape(ring(x, y, 5, 5), "interior", tint),
      hollow && shape(ring(x, y, 3, 3), "interior", "#fbf3d9"));
  });
  const scene = group(
    shape(box(741, 13, 646, 934), "interior", "#f8edd4"),
    shape(box(741, 444, 646, 284), "interior", "#f5e5c8"),
    ways, markers, line([[755, 827], [1374, 827]], 0.8, "rail"),
    line([[755, 886], [1374, 886]], 0.8, "rail"),
  );
  const titles = {
    "From one household to the next": [1064, 40, 0, 22, "chamber"],
    "London · Flight and pursuit": [1064, 472, 0, 21, "chamber"],
    "Sea passages · In order of telling": [1064, 756, 0, 20, "chamber"],
    "Moll lands in Wales": [1142, 786, 0, 17, "chamber"],
    "Her ship goes on to Bristol": [1204, 810, 0, 16, "warning"],
    "Routes at right are schematic": [1246, 431, 0, 15, "warning"],
  };
  return { settlements, scene, titles, passages, roads };
}

// Each visit points into the continuous memoir, not to an editorial chapter.
// The event at the other end of a link can give the later consequence of a stop.
function journeys() {
  function route(key, name, tint, note, rows) {
    const visits = rows.map(([id, place, label, loc, detail, event]) => ({
      id: key + "/" + id, place, label, ...evidence(loc, detail),
      ...(event && { links: [{ label: "In the telling", hash: "#moll-flanders-timeline?event=" + event }] }),
    }));
    return { name, tint, stops: visits.map(v => v.place), visits, time: "Lines " +
      rows[0][3].split("–")[0] + "–" + rows.at(-1)[3].split("–").at(-1), note, refs: [0] };
  }
  return [
    route("matron", "Her mother’s account", blue,
      "Two women tell this story. The infant learns its beginning second-hand. On the York she hears the ending from her mother without yet acknowledging her.", [
        ["linen", "Cheapside", "Three pieces of holland", "259–264", "Moll gives her mother’s offence as taking linen from a draper. She has heard incompatible versions and cannot certify the circumstances.", "origin"],
        ["birth", "Newgate Prison", "A child left behind", "266–280, 9684–9688", "Pregnancy wins a respite. Her mother gives birth here and goes to the plantations while Moll is still an infant. The account of a relative acting as nurse is hearsay.", "origin"],
        ["estate", "York River", "The widow improves the land", "3046–3053, 3109–3145", "The woman who welcomes Moll says her master married her after his wife died. They had a son and daughter. She credits much of the estate to her own work after his death.", "shared"],
      ]),
    route("names", "Betty, the countess and Mrs Flanders", brown,
      "Follow the change from a parish child to a tradesman’s wife playing at being a countess. After the creditors close in, the widow’s dress serves a different purpose.", [
        ["birth", "Newgate Prison", "No parish of her own", "274–287, 9684–9688", "Moll has no memory of who kept her alive. She can say neither how she joined the travelling company nor how she parted from it.", "alias"],
        ["betty", "Colchester", "The two sons", "289–305, 619–625, 1018–1023, 2053–2060, 2071–2085", "The town provides for her. In the household that later educates her, the younger son Robin proposes. She marries him without telling him about his brother.", "robin"],
        ["invitation", "London", "An invitation refused", "2101–2114", "Already living in London before Robin dies, Moll pleads illness to avoid his brother’s wedding. Her next lodging is in a draper’s house.", "widow"],
        ["carriage", "Oxford", "Servants announce a lord", "2168–2191", "The draper takes his wife out with footmen, a page and a mounted attendant. They sound out college fellows about tutoring an imaginary lord’s nephew.", "coach"],
        ["bill", "Northampton", "The last turn of the ramble", "2190–2193", "Leaving the scholars to hope for patronage, the pair go on to Northampton. Moll reckons about twelve days for the outing and £93 for the bill.", "coach"],
        ["arrest", "London", "Credit runs out", "2192–2225", "Back home the show proves unsustainable. When the draper is arrested he calls her to the bailiff’s house and urges her to carry off what she can before the creditors seize it.", "draper"],
        ["widow", "The Mint", "A widow in hiding", "2245–2272", "Although she hears from France, Moll dresses in mourning and takes the name Mrs Flanders. Discovery might bring an examination about the goods she saved.", "mint"],
        ["captain", "Redriff", "A coach in narrow streets", "2495–2504, 2699–2721, 3794–3798", "Moll helps her friend pass off a married relation in a chariot as a rich suitor. The captain’s wife later proposes that Moll profit by a similar deception.", "captain"],
        ["cargo", "York River", "Furniture and provisions", "3026–3049", "Her third husband loads the ship with household goods and cargo for sale. After two storms and a pirate boarding, the couple reach the plantation of his mother.", "third"],
      ]),
    route("wreck", "The homeward cargo", blue,
      "The ship and its passenger reach different destinations. Moll needs a correspondent in Bristol and cheap lodging while she waits for help from Virginia.", [
        ["leave", "York River", "An August departure", "3659–3665, 3715–3732", "The man she married has heard from Moll herself that they share a mother. They agree he may claim to hear of her death once she is home. She reckons eight years in Virginia as she leaves.", "pact"],
        ["ireland", "Kinsdale", "Driven off course", "3734–3739", "Thirty-two days bring the ship to the coast of England. Storms drive it back out. At this Irish port, in Moll’s spelling, the passengers spend about thirteen days.", "storm"],
        ["wales", "Milford Haven", "Her papers go ashore", "3739–3748", "With a sprung mainmast and more weather to fear, Moll takes her bills of loading, cash and clothes ashore. She leaves the ship to find its way to Bristol.", "storm"],
        ["news", "London", "Loss by sea", "3750–3766", "The journey takes her some three weeks. News that much of her cargo has spoiled leaves her with two or three hundred pounds. Her friend and the captain are both reported dead.", "storm"],
        ["goods", "Bristol", "Business at the port", "3746–3748, 3768–3774", "She goes after her goods in the port where her brother’s chief correspondent lives. A pleasure trip becomes possible during the wait."],
        ["season", "Bath", "A poor marriage market", "3769–3774, 3794–3799", "Moll arrives hoping to repair her fortunes. The visitors she meets seem more interested in finding a mistress than a wife."],
        ["sale", "Bristol", "Selling her effects", "3822–3825", "After the visitors disperse she still makes trips to Bristol. The sale of what she owns brings her ready money."],
        ["lodgings", "Bath", "A winter bargain", "3824–3842", "Cheap winter lodging keeps her here. She writes to her mother and explains to her landlady why the Bristol ships are her best hope of a return from the York.", "letter"],
      ]),
    route("lover", "The gentleman at Bath", red,
      "Two illnesses frame the affair. On the first occasion he sends for her. On the second his wife’s relations keep them apart.", [
        ["plan", "Bath", "An invitation to London", "4009–4016", "He asks Moll to leave with him as the season ends. She hesitates over what her position in London would be. A message from Somerset interrupts their plans."],
        ["fever", "Shepton", "A coach for Moll", "4013–4022", "His servant brings word that he is too ill to travel. Moll locks up the valuables he entrusted to her and goes to persuade him to return by litter."],
        ["nurse", "Bath", "Five weeks by his bed", "4024–4031", "Back in Bath she nurses the fever herself, sleeping on a pallet at the foot of his bed when he insists that she stop sitting up.", "fever"],
        ["business", "Bristol", "A shared carriage", "4066–4069", "Her own business takes her to the port again. This time he hires her coach and goes with her."],
        ["inn", "Gloucester", "One room, two beds", "4069–4079", "A pleasure excursion brings them to an inn with just one room available. Their host draws a curtain between the beds. The gentleman pleads kinship.", "beds"],
        ["cleve", "Bath", "Sir Walter’s supposed wife", "4105–4127, 4167–4178, 4193–4203", "Back in Bath the relationship changes. For the birth of a son the landlady invents a husband called Sir Walter Cleve and satisfies the parish officers.", "cleve"],
        ["meeting", "Reading", "A change of carriage", "4201–4207", "She travels with a maid, a wet nurse and the child. He takes Moll into his chariot and leaves the child in the hired coach."],
        ["apartments", "Hammersmith", "Three children in six years", "4205–4209, 4277–4286", "He brings her to furnished rooms. After two moves she is back at these lodgings when he writes about his illness. Only the first of the three children has survived.", "hammersmith"],
        ["separation", "London", "An answer at last", "4292–4300, 4355–4373, 4404–4411", "She tracks his household to Bloomsbury. A copy of her letter reaches him at a coffee-house. He sends a bill, promises care for their child and ends the affair.", "remorse"],
      ]),
    route("north", "The supposed brother and sister", blue,
      "Her northern friend vouches for an Irish estate. Follow the hired conveyances that make it look plausible and the separate arrangements for coming home.", [
        ["trust", "London", "Someone to mind the bills", "4598–4605, 4628–4652, 5024–5030", "The promise of good company in Lancashire raises a question about her money. She asks a clerk at the bank for advice before setting off with the woman she calls her friend.", "adviser"],
        ["reception", "Warrington", "A gentleman’s coach", "5024–5031", "Her companion covers the costs except coach hire. The man introduced as the woman’s brother meets them with a coach impressive enough to satisfy Moll.", "warrington"],
        ["merchant", "Liverpool", "The host left unnamed", "5030–5041, 5072–5082", "She spends three or four days with a merchant. After a stay at an unidentified house, her companion brings her to a village said to be six miles from Liverpool.", "warrington"],
        ["boat", "Black Rock", "A pinnace with six oars", "5108–5111, 5131–5138", "After their private marriage the pair take a boat to the place Moll describes as opposite Liverpool. Servants, horses and baggage cross separately on the ferry.", "james"],
        ["inn", "Chester", "No departure for Ireland", "5140–5155, 5257–5260, 5445–5464", "At an inn near the cathedral the accounts come apart. The letter he leaves is signed with initials. When she calls him back she gives his name as James, familiarly Jemmy.", "fraud"],
        ["part", "Dunstable", "Horse and stagecoach", "5539–5554, 10756–10763", "James rides alongside her coach from Chester. He says he cannot go farther with her toward London. Only in prison does she think she understands his reasons.", "parting"],
        ["pregnancy", "London", "A private lodging", "5678–5686, 6069–6079", "Moll takes rooms near Clerkenwell after the seven-month journey. She learns she is pregnant. A later letter dated at Liverpool travels by messenger.", "dateline"],
      ]),
    route("clerk", "The bank clerk’s rendezvous", blue,
      "Moll manufactures an arrival from the north. The inn where she stops to meet the clerk brings a second husband into view.", [
        ["departure", "London", "A journey for appearances", "6340–6358", "Her departure persuades the governess that Moll’s suitor lives in Lancashire. Even the maid who takes the place in the coach is left behind.", "stone"],
        ["coach", "Stone", "An empty errand", "6356–6364", "Moll is unsure of the county. She has neither business nor acquaintance in the town and waits two or three days to find a coach running back toward London.", "stone"],
        ["missed", "Stony-Stratford", "Too little notice", "6362–6376", "She writes ahead naming the coachman’s intended lodging. Even with a Sunday delay the clerk cannot get there in time to join her that night."],
        ["window", "Brickhill", "The other inn", "6373–6389, 6548–6553, 6582–6603, 6614–6621", "He meets her next morning and they marry here. She later sees James across the way, then hears him speak. His party rides west. She records no recognition in return.", "window"],
        ["escort", "Dunstable", "The landlord rides out", "6672–6678", "On the fifth day the landlord follows the coach with his son and three armed men. Her husband pays for refreshments after they see the couple safely into town."],
        ["house", "London", "A bride with somewhere to go", "6680–6688, 6735–6752", "Now married, Moll goes home with him without explaining why she has no acquaintance to receive her. A fellow clerk’s default will undo the security she finds here.", "loss"],
      ]),
    route("bundle", "The apothecary’s bundle", brown,
      "The shop is vivid in memory. The first street after it is tentative, and the intervening turns cannot be recovered.", [
        ["counter", "Leadenhall Street", "Two backs turned", "6816–6832", "A maid and a young man are both looking away. Moll pretends to make room for a passing cart and reaches behind her for the white bundle beside the counter.", "bundle"],
        ["turn", "Fenchurch Street?", "The first turning", "6834–6839", "Moll barely dares quicken her pace at first. She thinks the side street led into Fenchurch Street, then loses all sense of her route."],
        ["bench", "Thames Street", "A bench by a doorway", "6838–6856", "Exhaustion brings her to a seat near Billingsgate. She recognises where she is. Only after reaching her lodging does she discover the childbed linen and silver."],
      ]),
    route("beads", "The child’s necklace", red,
      "The child knows the alley is wrong. Once Moll sends the child back toward home, the remaining turns belong to the thief alone.", [
        ["child", "Aldersgate Street", "A child from dancing school", "6901–6905", "The child is walking alone. Moll takes her hand and talks as they go, leading her toward a paved alley.", "necklace"],
        ["alley", "Bartholomew Close", "The child protests", "6905–6916", "In the alley leading here Moll pretends to mend a loose clog, unfastens the gold beads and turns the child back. She goes on through the Close alone.", "necklace"],
        ["passage", "St John Street", "The second passage", "6915–6917", "Moll changes direction through a passage leading to this street. Her account now gives a connected sequence of names, unlike the flight with the first bundle."],
        ["cross", "Smithfield", "Across to the market", "6916–6918", "She crosses into Smithfield on her way out of the maze of passages. She will come back for a different purpose during the fair.", "fair"],
        ["chick", "Chick Lane", "Down the lane", "6917–6919", "Moll puts the market behind her and takes Chick Lane. She still needs the cover of a crowd to feel safe."],
        ["field", "Field Lane", "The approach to the bridge", "6917–6919", "She turns into Field Lane on the last part of the escape. She gives no account of anyone following her."],
        ["crowd", "Holborn Bridge", "Lost in the crowd", "6918–6925", "The passing crowd makes discovery seem impossible. Looking back, Moll says the new theft has driven out her reflections on the first."],
      ]),
    route("raffle", "A gentleman at the fair", brown,
      "The governess can later tell the gentleman precisely where he went. Her retelling supplies the street withheld when Moll first describes the house.", [
        ["cloister", "Smithfield", "An offer at the raffle", "7962–7983, 8233–8236", "In the cloister at Bartholomew Fair he pays for Moll to enter a raffle, gives her the prize and asks her to come out with him in a coach.", "fair"],
        ["garden", "Knightsbridge", "The Spring Garden", "7984–7991", "At the gardens he drinks freely while she declines. They leave in the same coach. She still professes uncertainty about his intentions."],
        ["house", "Strand", "An address half supplied", "7992–7999, 8230–8243", "He has the driver stop at a house familiar to him. When the governess recites the route to him she names the Strand, while the house itself remains blank.", "strand"],
      ]),
    route("parcel", "The carriers’ parcel", green,
      "The apparent porter’s wife changes the look of both parcel and carrier before the maid comes back. Two of the streets also figured in the escape with the necklace.", [
        ["gate", "St John Street", "The Three Cups", "8452–8466, 8491–8494", "Moll chooses the gate where parcels change hands for the evening coaches. In a straw hat and blue apron she looks the part. A maid leaves a bundle with her.", "cups"],
        ["alehouse", "Charterhouse Lane", "No handover", "8495–8501", "She passes toward the alehouse where the porter’s wife has gone. She could still explain that she was carrying the parcel to her. Instead she turns into the lane."],
        ["cross", "Bartholomew Close", "A different exit", "6915–6918, 8499–8501", "Moll crosses into the Close from Charterhouse Lane. In the necklace episode she left by a passage toward St John Street. Now she heads for Little Britain."],
        ["apron", "Little Britain", "A conspicuous wrapping", "8499–8508", "This is the last named stage before the hospital. By the encounter there she has hidden the distinctive painted calico under her apron and wrapped up her hat too."],
        ["maid", "Bluecoat Hospital", "She meets the maid", "8503–8510", "The same young woman comes hurrying through with her mistress toward the Barnet coaches. The bundle is on Moll’s head. The women pass each other.", "apron"],
        ["escape", "Newgate Street", "Damask and lace", "8500–8517", "The street is the last named point on her way back to the governess. The prize proves to be clothing, Flanders lace and linen, without money or jewels."],
      ]),
    route("east", "The fairground gang and the trunk", green,
      "The gang means to make money at country fairs. The richest opportunity comes at an inn. Compare the London boat the landlady hears about with the one Moll takes.", [
        ["departure", "London", "Late in the season", "9307–9318", "With the city thin of customers she joins a gang accustomed to visiting Stourbridge and Bury fairs. She finds fewer opportunities than she expected.", "fairs"],
        ["linen", "Cambridge", "An apprentice at the door", "9323–9337", "In the town itself she orders linen to an inn. A companion posing as her maid says the buyer is asleep. They leave before the apprentice returns for payment.", "fairs"],
        ["horse", "Newmarket", "A horse before a coach", "9337–9340", "That evening Moll hires a horse and a man to ride ahead. Here she finds a place on a coach for St Edmund’s Bury."],
        ["watch", "Bury Fair", "A watch at the opera", "9317–9321, 9339–9344, 11894–11900", "She credits the fair with just one prize, a watch taken at a small opera-house. The watch she will give Humphrey comes from a different theft in London.", "watch"],
        ["out", "Ipswich", "Away with the watch", "9341–9348", "The watch goes with her through Ipswich toward the packet traffic at Harwich. On her return here she will need a story for the customs officers."],
        ["inn", "Harwich", "Two different boats", "9345–9349, 9365–9371, 9389–9398", "Posing as a traveller from Holland, Moll gets a man to carry a stranger’s trunk onto the Ipswich boat. Her landlady believes she has taken the London wherry.", "wherry"],
        ["customs", "Ipswich", "A missing key", "9396–9408, 9427–9438", "She tells the officers that her absent husband has the key. They insist on opening the trunk. Later she finds the London road by asking an elderly woman for directions.", "wherry"],
        ["friends", "Colchester", "An old household dispersed", "9473–9497", "She avoids the Harwich coaches, stays incognito, learns that Robin’s elder brother is dead and that his sons have gone to London. She leaves by wagon.", "revisit"],
        ["report", "London", "An approving listener", "9499–9509", "Moll tells the governess about Harwich. Her listener praises vigilance, but Moll has had enough of travelling the country in pursuit of theft.", "revisit"],
      ]),
    route("passage", "The prisoners and the governess", blue,
      "A death sentence turns into transportation. The governess sees the pair as far as the Downs. An Irish delay divides the time aboard from the measured ocean passage.", [
        ["threshold", "Newgate Prison", "A disputed step", "9640–9656, 9679–9688", "Two pieces of brocade and a servant’s account of stopping her on the threshold bring Moll back to her birthplace as a prisoner.", "prison"],
        ["verdict", "Old Bailey", "Two charges", "9958–9962, 10050–10057, 10095–10100", "At the sessions the jury acquits her of burglary. The felony conviction alone is enough for a death sentence.", "verdict"],
        ["hood", "Newgate Prison", "An interview in the press-yard", "10261–10266, 10373–10376, 10462–10491", "After a reprieve and the order to transport her, Moll lets a rumour spread that she can identify a highwayman. Alone with James she reveals her face.", "hood"],
        ["thames", "Bugby’s Hole", "Three weeks on board", "10426–10442, 11048–11057, 11245–11248", "Moll waits aboard before three keepers bring James, still untried. The ship sails from this Thames anchorage. Her earlier announcement describes the same voyage.", "boarding"],
        ["pledge", "Gravesend", "Eighty guineas", "11245–11260, 11266–11271", "Moll gives James a purse to pledge to the captain for shore leave. They sleep ashore, replenish supplies and return as promised next morning.", "pledge"],
        ["leave", "The Downs", "The last farewell", "11272–11278", "Her governess turns back with the captain’s wife. Moll compares this parting with the one from her mother. They sail on 10 April.", "downs"],
        ["weather", "Irish bay", "An unnamed river", "11278–11291", "In a gale they anchor near a river said to come from Limerick. James is seasick. The captain takes them ashore and lays in provisions before setting sail again.", "ocean"],
        ["coast", "Virginia coast", "A formal sale", "11289–11318", "Forty-two days from the renewed sailing bring them to the coast. At the landing a planter buys them as servants, then supplies a discharge. The captain takes tobacco and a gift.", "sale"],
        ["village", "Potomac River", "A new household", "11321–11337", "They hire lodgings and a warehouse. Inquiries reveal the death of Moll’s mother and the presence nearby of her brother, now living with a son.", "owen"],
      ]),
    route("return", "Humphrey’s second payment", green,
      "After summarising eight years Moll goes back to a particular trip. Moll lets her son and her husband draw different conclusions about the goods from England.", [
        ["year", "Maryland", "A year at home", "12018–12026", "Moll interrupts the summary of eight years on the plantation to recall a crossing made a year after her first collection of silver.", "yield"],
        ["news", "Virginia landing", "A death reported", "12024–12029", "At the landing she learns that her brother has been buried for less than a fortnight. She supplies no name for the landing on this occasion.", "death"],
        ["visit", "Humphrey’s home", "A different reception", "11805–11818, 12027–12036", "This time she can visit her son under his own roof. She speaks of possibly marrying a planter. Humphrey pays the next £100 and sends her home with gifts.", "death"],
        ["cargo", "Maryland", "Two accounts of the cargo", "11995–12005, 12038–12048", "When Humphrey visits, she lets him suppose the incoming goods belong to James. James hears that she had kept money in England. After her brother’s death he also learns who Humphrey is.", "son"],
        ["home", "England", "James follows later", "12057–12067", ending + " The closing date belongs to the writing. Neither return port is given.", "return"],
      ]),
  ];
}

function paymentScenes() {
  const scale = 6.5;
  function pair(x, y, inVirginia) {
    const moll = person(x + (inVirginia ? 75 : -75), y, {
      pose: "reach", tint: red, dress: "gown", hat: "bonnet", flip: inVirginia, scale,
    });
    const man = person(x + (inVirginia ? -75 : 75), y, {
      pose: inVirginia ? "reach" : "cheer", tint: inVirginia ? green : blue, hat: "long", flip: !inVirginia, scale,
    });
    const coins = [0, -21, 21].map((dx, i) => times(4 - i, j =>
      shape(ring(x + dx, y - scale * 9.2 - 3 - j * 2.8, 10, 3.4), "metal", "#c7d2d1")));
    return group(line([[x - 112, y], [x + 112, y]], 1.7), moll, man, table(x, y, { w: 15, scale }), coins);
  }
  return group(
    shape(box(13, 759, 725, 188), "interior", "#f8edd4"),
    pair(167, 908, true), pair(571, 908, false),
    shape(ring(369, 849, 66, 56, 36), "metal", "#a7babd"),
    shape(ring(369, 849, 59, 49, 36), "interior", "#f8f0dc"),
    shape(ring(369, 849, 55, 45, 36), "interior", "#f8f0dc"),
  );
}

function bay() {
  const key = excursions();
  const p = flat([0, 0, 736, 758], bounds);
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
    id: "bay/" + id, place, label, ...evidence(loc, note, [0, source]),
    links: [{ label: "In the telling", hash: "#moll-flanders-timeline?event=" + event }],
  }));
  const passages = [
    { from: york, to: potomac, directed: true, break: "Lines 3730–3754 and 11245–11325. Moll returns to England. A second Atlantic voyage brings her back with James." },
    { from: potomac, to: crossing, mode: "sea", via: [[387, 410]] },
    { from: crossing, to: creek, directed: true, break: "Lines 11639–11686 and 11702–11708. The sloop enters unnamed waters. Moll settles in Maryland and later crosses back without James." },
    { from: creek, to: crossing, directed: true, mode: "sea", via: [[393, 524], [401, 491], [399, 444]] },
  ];
  Object.assign(settlements, key.settlements);
  const captions = [
    [568, 198, crossing, "Moll and James buy two people", "An English woman and a Black man"],
    [582, 268, crossing, "Nearly fifty acres cleared", "Only a little tobacco"],
    [90, 289, potomac, "A first glimpse", "Her son walks past"],
    [124, 451, creek, "A second approach", "The letter reaches him"],
    [139, 565, york, "The inheritance", "His grandmother’s will"],
  ];
  const rules = captions.map(([x, y, water]) => group(
    mark(x, y + 12, water),
    [-1, 1].map(side => line([[x + side * 12, y + 12], [x + side * 62, y + 12]], 1)),
  ));
  const [shoreX, shoreY] = p.at(-75.9167, 38.8);
  const titles = {
    "Maryland": [shoreX + 52, shoreY + 12, 0, 22, "region"],
    "Virginia": [88, 381, 0, 21, "region"],
    "Atlantic Ocean": [651, 495, -59, 21, "sea"],
    ...Object.fromEntries(captions.flatMap(([x, y, water, heading, detail]) => [
      [heading, [x, y, 0, water === crossing ? 17 : 19, "chamber"]],
      [detail, [x, y + 33, 0, 15, "warning"]],
    ])),
    "Humphrey pays his mother": [167, 787, 0, 20, "chamber"],
    "£100": [369, 862, 0, 37, "chamber"],
    "First year’s silver": [369, 928, 0, 17, "chamber"],
    "James hears of a cousin": [571, 787, 0, 20, "warning"],
    "His gift of gold is separate": [167, 933, 0, 16, "warning"],
    "She names her son later": [571, 933, 0, 16, "chamber"],
    ...key.titles,
  };
  const limits = "Only the Chesapeake map has a distance scale. Named waters stand for the journeys. The modern mouths locate neither a house nor a landing. Moll’s two hundred miles are her estimate (lines 11630–11644). The right-hand diagrams connect named stages in the text. Gaps indicate a change of chart or a missing connection, including the unnamed stops before the Black Rock crossing. Open circles mark doubtful names or unnamed places.";
  return {
    name: "Silver across the bay", sources: geoSources, anchors,
    note: "In Virginia Humphrey pays his mother. In Maryland James sees the silver and hears of a cousin. The two scenes imagine their gestures, clothes and tables (lines 11910–11953). The sum is the first year’s payment. The will includes the people working on the estate (11835–11843). The Maryland captions summarise lines 11668–11684. Read the three sea routes separately from left to right. The red necklace trail and green parcel trail share the Close and St John Street. The Virginia landing and Humphrey’s home refer to the second payment (12024–12036). The Maryland and England markers name regions only. The lines at sea are schematic. Natural Earth supplies the modern shore and rivers. GeoNames (CC BY 4.0) locates the river mouths, bay and Maryland’s Eastern Shore. Caption symbols match the water marks.",
    geography: {
      chart: "land", climate: "none", survey: true, compass: [640, 655], cartouche: [192, 106], panels: { x: [740] },
      scale: { ...fit.scale, width: +fit.scale.width.toFixed(1), label: "20 miles at 38° N" },
    },
    scene: group(channels, rules, paymentScenes(), key.scene),
    land: { coast: shores(p, shore), rivers: streams(p, rivers), roads: key.roads },
    places: { settlements, titles, regions: { "Chesapeake Bay": [0, 0, 740, 759], "The silver": [0, 759, 740, 201],
      "English journeys": [740, 0, 660, 444], "London streets": [740, 444, 660, 284], "Sea passages": [740, 728, 660, 232] } },
    passages: [...passages, ...key.passages],
    books: book(limits, [{
      name: "Moll", major: true, stops: visits.map(v => v.place), visits,
      time: "Lines 3046–11953", note: "Two visits to Virginia bring Moll first to her mother and then to her son. Return with her across the bay to see what she tells James.", refs: geoSources.map((_, i) => i),
    }, ...journeys()], geoSources),
  };
}

// The memoir has no numbered chapters. These ranges refer to the raw
// lines (including the header) of the same PG 370 revision as the plate.
function readingsFor(ranges) {
  const sources = [pg, ...ranges.map(([start, end, subject]) =>
    "Daniel Defoe, Moll Flanders, Gutenberg 370, lines " + start + "–" + end + " · " + subject)];
  function refs(loc) {
    const parts = loc.split(", ").map(pair => pair.split("–").map(Number));
    return [0, ...ranges.flatMap(([start, end], i) =>
      parts.some(([a, b]) => a <= end && b >= start) ? [i + 1] : [])];
  }
  return { sources, refs };
}

function timeline() {
  const tracks = [
    ["match", "Five marriages", "And their terms", blue],
    ["moll", "Moll", "What she knows", red],
    ["family", "Other voices", "What they hear", green],
    ["purse", "The reckoning", "Money and goods", brown],
    ["law", "Judgement", "Evidence and custody", "#654073"],
  ].map(([id, label, sublabel, tint]) => ({ id, label, sublabel, tint, kind: "thread" }));
  // One step per selected passage. Neither the prison flash-forward nor
  // the survey of eight years at the end advances a historical calendar.
  const { sources, refs } = readingsFor([
    [30, 222, "Title reckoning and the editor’s account of the manuscript"],
    [223, 618, "The Cheapside charge, the infant and the Colchester school"],
    [619, 2100, "Lessons with the daughters, two brothers and the £500 bonds"],
    [2101, 2924, "The draper’s creditors, the Mint and the captain’s wife"],
    [2925, 3729, "The York household and the three stages of recognition"],
    [3730, 4515, "Spoiled cargo, the gentleman at Bath and his last letter"],
    [4516, 5677, "The clerk’s advice, the Lancashire wedding and the Chester reckoning"],
    [5678, 6734, "The May child, a staged arrival and two inns at Brickhill"],
    [6735, 7938, "Widowhood, theft, the pawnbroker and a new name"],
    [7939, 9113, "Fire, the gentleman at the fair and two contested identifications"],
    [9114, 9520, "The Mall, the eastern fairs and a return to Colchester"],
    [9521, 10372, "Foster Lane, the disputed threshold, the verdict and the reprieve"],
    [10373, 11052, "A return to the press-yard, the highwayman’s account and the conditions of passage"],
    [11053, 11320, "Boarding, the pledge at Gravesend, sailing from Ireland and the certificate"],
    [11321, 11701, "The encounter with Mrs Owen, the missed ship and the Maryland purchases"],
    [11702, 11953, "The intercepted letter, the will, the watch and the first payment"],
    [11954, 12067, "The English consignment, a later crossing and the dateline"],
  ]);
  const readings = [
    ["cover", "family", "A penitent death", "33–37", "The title promises a penitent death. It counts five marriages and eight years as a transported felon.", "revelation"],
    ["editor", "family", "Another pen", "58–65", "The prefatory writer says the earlier text sounded as if its author were still in prison. The language of penitence has passed through an editor’s hands."],
    ["limit", "moll", "Who can finish?", "196–213", "The preface calls the highwayman a voluntary transport and appeals to a third person’s account for the couple’s return. Even there, it says, Moll’s first ardour in repentance cooled."],
    ["alias", "moll", "A name withheld", "226–238", "Moll fears the records of Newgate and the Old Bailey could betray her. She offers an alias."],
    ["origin", "law", "A pregnancy plea", "259–272", "Accounts of the stolen linen disagree. On one thing they agree, Moll says. Her pregnant mother gets a respite, gives birth and is transported while her child is about six months old.", "birth"],
    ["parish", "family", "Left or hiding?", "282–305", "Moll cannot tell whether her companions left her in Colchester or she hid to avoid going on. Unable to find them, the town takes charge of a child no older than three."],
    ["gentlewoman", "moll", "A gentlewoman", "326–333, 452–466", "At eight she fears being put out to service. Asked what a gentlewoman does, she says what she can avoid doing. The money she earns goes to her nurse."],
    ["nurse", "purse", "The school closes", "560–575", "Her nurse dies. The daughter takes away the goods and the churchwardens remove the parish children. Moll recalls the twenty-two shillings she had left in her nurse’s hands.", "death"],
    ["lessons", "moll", "Borrowed lessons", "619–632", "A lady employs masters for her daughters. Moll learns French, song and dancing beside them. The family’s instruments are hers to practise on only when the daughters leave them free."],
    ["purse", "purse", "A silk purse", "985–1002", "The elder son answers the possibility of a child with a hundred guineas and the promise of another purse every year until marriage. Moll remembers both the money and his assurances."],
    ["garden", "match", "A proposal", "1016–1030", "The younger brother finds her in the garden. His offer of marriage puts her in a predicament he cannot see. She objects that the family has already been too generous to her."],
    ["bond", "family", "A future sister", "1959–1969, 2077–2081", "Robin’s brother proposes to become simply a brother to her after she marries. He offers £500 in compensation. The bonds remain part of the fortune she counts as a widow."],
    ["robin", "match", "1 · Robin", "2053–2060", "Robin marries Moll. She keeps her history with his elder brother to herself."],
    ["widow", "purse", "About £1,200", "2071–2085", "After five years Robin dies. His parents take both children. Moll counts what she has left."],
    ["draper", "match", "2 · Draper", "2150–2166", "She chooses a husband who trades in cloth. His taste for living like a gentleman outruns their means."],
    ["coach", "moll", "A countess", "2171–2193", "For about twelve days the draper and his wife travel as people of rank. College fellows at Oxford hear about a nephew in need of tutors. Moll prices the performance at about £93."],
    ["arrest", "law", "Out by the roof", "2195–2215, 2222–2243", "An arrest puts the draper in a bailiff’s house. He tells Moll to remove the valuables. She reports his escape by a neighbouring roof, though she never saw him again."],
    ["abroad", "purse", "Pawned linen", "2245–2262", "A letter from France lets her recover linen her husband pawned. Their child has died. With her husband abroad, she doubts her freedom to remarry."],
    ["mint", "moll", "Mrs Flanders", "2263–2274", "Fear of a sworn examination drives her into the Mint. Her widow’s clothes and assumed name let her make acquaintances without declaring what became of the shop’s stock."],
    ["captain", "family", "The captain’s wife", "2495–2504, 2699–2721", "Moll helped circulate a story about a rich suitor arriving by carriage. Her grateful friend now proposes to turn men’s exaggerated fortunes to Moll’s advantage."],
    ["kinship", "match", "Posing as cousins", "2727–2745", "Moll and the captain’s wife call each other cousin. After a visit in the country, the captain and his wife invite Moll to town. He presents her as a widow worth at least £1,500. He has only his wife’s word for it."],
    ["calculation", "purse", "Under £500", "2914–2923", "Moll sets the sum she actually has against the £1,500 she thinks the suitor expects. He will acknowledge the shortfall without accusing her of making him a promise."],
    ["third", "match", "3 · Planter", "2925–2936, 3046–3053", "Each expects a richer spouse. After a fortnight Moll raises the question of her fortune. They go to Virginia and live with his mother."],
    ["brand", "law", "A hand ungloved", "3070–3097", "The planter’s mother describes transported workers, credit against future crops and magistrates who bear a brand. She takes off her glove and shows the mark in her own palm.", "revelation"],
    ["kin", "family", "A name escapes", "3106–3116, 3127–3145", "The older woman remembers carrying food into Newgate for a relative. She mentions her own name and tells how she married her master and bore him a son and a daughter. Moll reacts before she speaks."],
    ["shared", "moll", "My own brother", "3146–3151", "Her mother-in-law’s story reveals that the couple share a mother. Moll has borne two children and is expecting another.", "discovery"],
    ["daughter", "family", "A daughter", "3390–3411", "Moll tells her mother who she is. The older woman recognises the girl she bore in Newgate and counts three children of the marriage, two alive.", "revelation"],
    ["sister", "match", "She tells him", "3523–3533, 3644–3665", "Moll resolves to speak for herself. Once her husband has signed the assurance she asks for, she tells him that the woman living with them bore them both.", "revelation"],
    ["pact", "family", "A death to report", "3715–3728", "The siblings agree that after she reaches England he may claim to have heard of her death and marry again. He promises to write to her as a sister. Moll records the plan without establishing that he carried it out."],
    ["storm", "purse", "Damaged goods", "3730–3754", "Moll leaves Virginia after eight years. She is in London when she hears that much of her cargo has been spoiled."],
    ["letter", "family", "A letter to Virginia", "3822–3842", "To her Bath landlady Moll acknowledges a mother and a brother in Virginia. She writes for help and waits near the port of Bristol, where her brother conducts his trade."],
    ["fever", "moll", "The litter", "4013–4031", "Summoned to Shepton, Moll persuades the sick gentleman to be carried back to Bath. She nurses him for five weeks, measuring her care against what a wife would have done."],
    ["beds", "match", "Two beds", "4066–4079, 4105–4127", "At Gloucester the innkeeper offers to separate the beds with a curtain. The gentleman pleads close kinship. Moll locates the change in their intimacy later, after their return to Bath."],
    ["cleve", "family", "Lady Cleve", "4167–4178, 4193–4203", "A fictitious husband satisfies the parish officers. Three or four local wives attend the birth. The child’s actual father writes to arrange lodgings at Hammersmith.", "birth"],
    ["hammersmith", "moll", "One child lives", "4205–4208, 4277–4286", "Moll reports three children in six years with the Bath gentleman, of whom only the first lives. Back at her original lodgings she learns that he is ill and she cannot nurse him."],
    ["remorse", "match", "A last letter", "4364–4373, 4399–4411", "The gentleman says his conscience requires him to end the affair. He offers £50 to clear expenses and take her back to Bath, and promises care for the boy."],
    ["release", "purse", "An unsigned release", "4504–4522", "With her mother’s help she gets a second consignment from her brother. She takes delivery before signing away further claims and keeps putting off the signature. A goldsmith’s failure costs her £70."],
    ["adviser", "family", "A careful clerk", "4635–4652", "A bank clerk once gave her the balance when she counted out too little. Now she asks him for advice. He offers to stand behind the judgement of a man he recommends."],
    ["warrington", "moll", "A waiting coach", "5024–5038, 5072–5082", "The supposed brother provides a coach at Warrington. By the time he courts her near Liverpool, the woman who introduced them is valuing his land at £1,500 a year."],
    ["james", "match", "4 · James", "5108–5111", "They go farther into the country for a private wedding. This is the Lancashire husband who will see the silver."],
    ["broker", "family", "He denies the tie", "5221–5252", "James says the woman is a former lover who expected £500 for the match. She says others told her of the money in the bank. They disagree over responsibility for the story.", "revelation"],
    ["fraud", "purse", "Double fraud", "5257–5260", "He has no estate. She has no fortune of the size he expected. Moll calls the deception mutual."],
    ["jemmy", "moll", "Jemmy", "5445–5464", "She finds ten guineas, two rings and a watch after the farewell signed J.E. When she cries out for him she gives her husband’s name as James and calls him Jemmy."],
    ["parting", "match", "Dunstable", "5539–5554", "He accompanies the stagecoach on horseback and declines to go all the way to London. She persuades the coach to make an unscheduled stop at an inn."],
    ["dateline", "moll", "Dated Liverpool", "5678–5686, 6060–6079", "Moll has discovered her pregnancy while lodging near Clerkenwell. She dates a reply to the bank clerk at Liverpool and has it delivered by messenger. The date line cannot establish a return north."],
    ["may", "family", "A May child", "6081–6091", "The governess delivers a son about the middle of May. Moll likens the midwife’s care to a mother’s. This is the child whose nursing she must arrange before her next marriage.", "birth"],
    ["divorce", "law", "News of divorce", "6093–6102", "About twenty-two days after the birth, by Moll’s reckoning, the clerk writes that he has obtained and served a final sentence of divorce. His letter supplies the news."],
    ["care", "purse", "A nurse paid £10", "6280–6288, 6299–6322", "The proposed arrangement would keep the mother anonymous. Moll’s concern gives her away at once. She pays £10 through the governess and distinguishes a further promise from a binding annual charge."],
    ["stone", "moll", "A false arrival", "6340–6364", "She lets her governess suppose that her lover is in Lancashire. A coach takes her to Stone. After a short stay without any business there, she secures a place on the return journey."],
    ["bank", "match", "5 · Bank clerk", "6548–6553", "The innkeeper plays several parts at the wedding to her friend from the bank."],
    ["window", "moll", "The second rider", "6582–6603", "At Brickhill her new husband is downstairs. Through the window she recognises James by his clothes, horse and face. Then she hears him. She records no answering recognition.", "discovery"],
    ["loss", "purse", "A clerk defaults", "6735–6752", "Her husband sinks into melancholy and dies after a fellow clerk loses his money. Moll counts two children of this marriage and gives her own age as forty-eight."],
    ["bundle", "law", "The first bundle", "6816–6832, 6843–6856", "At the apothecary’s counter Moll remembers a prompting voice behind her shoulder. She takes a white bundle and recognises her surroundings again only when she stops near Billingsgate."],
    ["necklace", "moll", "The wrong way", "6901–6925", "A child knows that the paved alley does not lead home. Moll reassures her, takes her gold beads while apparently fixing a clog, sends her back and reaches the crowd at Holborn Bridge."],
    ["tankard", "purse", "Silver by weight", "7110–7136, 7143–7151", "Moll confides in her former midwife about a stolen tankard. Now a pawnbroker, the governess offers to melt it. She pays Moll its full weight in silver, a favour other customers do not enjoy."],
    ["tutor", "law", "A prison visitor", "7248–7263", "A draper’s assistant catches two women with cambric. Moll visits her former instructor in Newgate until memories of her own birth and her mother’s troubles keep her away."],
    ["nickname", "family", "The trade names her", "7604–7625", "After more than five years of escapes, Moll says, other thieves give her the name by which Newgate knows her. She cannot explain why they hit on the name she once used in the Mint."],
    ["search", "moll", "A cousin at work", "7694–7711", "The governess opens the house to a constable and calls out for her cousin. The searchers find a woman in a morning gown surrounded by enough work to account for the day."],
    ["fire", "law", "A falling bed", "7939–7960", "Moll arrives too late to profit from a fire. A feather bed thrown out of a window knocks her down. Someone clearing it away finally helps her up."],
    ["fair", "match", "A raffle prize", "7962–7997", "A stranger pays for Moll’s chance at a raffle. She thinks the prize was a feather muff. A coach takes them from the cloisters to the Spring Garden and on to an unnamed house."],
    ["strand", "family", "A route retold", "8230–8243, 8380–8391", "The governess surprises the gentleman by reciting the day’s itinerary, down to the Strand. When he meets Moll again she claims nearly eight years of fidelity to a dead husband."],
    ["cups", "moll", "The Three Cups", "8452–8465, 8491–8501", "At the carriers’ inn she passes for someone entitled to receive parcels. Once the maid is gone she heads toward the porter’s wife, ready with an explanation if challenged."],
    ["apron", "purse", "The blue apron", "8503–8517", "She wraps the parcel in her apron and conceals her straw hat. The maid passes her at the hospital without reclaiming the damask, lace and linen."],
    ["warehouse", "family", "A paper cousin", "8527–8549", "A real delivery letter gives her names, marks and contents. She writes another in the voice of a Newcastle sender addressing a cousin in London. The relationship belongs to her counterfeit letter."],
    ["mercer", "law", "Wrong widow", "8563–8574, 8661–8675", "A mercer’s journeyman swears the woman in mourning is the thief. His master immediately doubts him. Moll goes from demanding her liberty to demanding redress for her treatment."],
    ["mall", "moll", "Lady Betty", "9114–9137, 9140–9161", "A footman gives away enough family detail for Moll to greet the girl as an intimate. Helping the children see the royal procession gives her an opportunity to steal a watch."],
    ["fairs", "purse", "The country fairs", "9307–9324, 9337–9346", "Moll’s disappointing tally distinguishes a parcel of linen in Cambridge from a watch at Bury. She carries the watch away to Ipswich before making for Harwich."],
    ["wherry", "law", "Two destinations", "9389–9408", "The Harwich landlady thinks her visitor has gone to London. Instead Moll brings a stranger’s trunk to Ipswich, where customs officers insist on opening it despite the story of an absent husband."],
    ["revisit", "family", "Colchester again", "9481–9504", "Keeping her identity to herself, she learns that her early benefactors and her first lover are dead. His two sons have gone to London. She follows by wagon."],
    ["plate", "moll", "Six spoons", "9528–9551, 9636–9646", "Surprised at a silversmith’s in Foster Lane, she claims to be buying spoons. She escapes. The brocade case that follows begins three days later at a different house."],
    ["prison", "moll", "Newgate", "9680–9688, 9914–9919", "She returns to her birthplace a prisoner. She sees the same man she recognised through the window at Brickhill."],
    ["blame", "match", "He walks past", "9921–9936, 9945–9954", "Moll says James fails to recognise her in Newgate. Remembering his debts at Chester, she blames herself for letting him believe in her fortune. She dates a change of heart to her grief for him."],
    ["verdict", "law", "The threshold", "10050–10080, 10095–10100", "The two servants insist she carried the silk clear of the door. Moll disputes that last step. She is acquitted of breaking in and convicted of felony, enough to bring a death sentence."],
    ["penitent", "family", "The governess", "10123–10135", "Moll and the minister agree her governess repents. Only a report tells Moll that the change lasted until death."],
    ["stay", "law", "A reprieve", "10236–10241, 10261–10266, 10343–10353, 10142–10147", "Her name appears on the death warrant. The minister sent by the governess brings a reprieve. He warns her that the decision still leaves the outcome open."],
    ["advance", "moll", "Already aboard?", "10373–10376, 10426–10442", "After the order to transport her she jumps ahead about fifteen weeks to a ship in the Thames. Then she doubles back to something about her Lancashire husband that she cannot omit.", "jump"],
    ["hood", "match", "The hood falls", "10480–10491", "Moll changes her voice. After the keeper leaves, she drops her hood. Now it is James’s turn to recognise a spouse.", "revelation"],
    ["letters", "family", "Letters unanswered", "10596–10610, 10756–10763", "James tells of robbing coaches near Lichfield and then five graziers. His letters reached her while she was with her last husband. She let him suppose they had gone astray."],
    ["terms", "match", "Bound for life", "10986–10995", "Moll reports five years for herself. Still untried, James must give security never to return to England."],
    ["reserve", "purse", "A hidden drawer", "11028–11046", "Two watches are among the stolen things she takes abroad. Valuable goods travel in boxes consigned under her real name, which she still withholds from us. Cash travels separately."],
    ["boarding", "law", "Three keepers", "11048–11061", "After three weeks waiting aboard she sees James brought to the ship under guard. His anger turns on the contrast between this public treatment and his untried status."],
    ["pledge", "purse", "Eighty guineas", "11245–11260, 11266–11270", "The captain permits the pair to go ashore on their word. James hands him a purse from Moll as security. They sleep in Gravesend and come back next morning."],
    ["downs", "family", "A last parting", "11272–11278", "The governess stays with Moll as far as the Downs, then leaves with the captain’s wife. Moll compares this farewell with parting from her own mother and says she never saw her friend again."],
    ["ocean", "match", "Forty-two days", "11278–11292", "The captain takes the seasick James ashore in Ireland. After no more than five days they sail again. Moll measures the crossing to the Virginia coast from this second departure."],
    ["sale", "law", "A discharge", "11302–11318", "A planter goes through a formal purchase and provides a certificate of service. By morning James and Moll can leave him. The captain collects tobacco for the freighter and a present for himself."],
    ["owen", "moll", "Humphrey", "11345–11374", "Mrs Owen knows the son’s first name and guesses his father’s. Moll recognises her own son beside her brother and lets them pass without speaking.", "discovery"],
    ["plan", "match", "Proposed Carolina", "11600–11628", "Moll tells James enough of her Virginia relations to explain why they must get away before pressing her claim. The chance of passage to Carolina draws them across the bay."],
    ["quaker", "family", "An invitation", "11649–11666", "The ship left three days earlier. Moll tentatively calls the place Philip’s Point. A Quaker recommends another location and accompanies them there."],
    ["purchases", "purse", "Two people bought", "11668–11684", field],
    ["mother", "family", "He calls her mother", "11730–11736, 11752–11762, 11789–11795", "Humphrey opens the letter to his father. He calls her mother when they meet. Further particulars remove his doubts.", "revelation"],
    ["aunt", "moll", "An aunt in public", "11811–11818", "Moll hears Humphrey call her his aunt before his tenants. She stays near him to avoid living under the same roof as his father."],
    ["will", "purse", "The will", "11835–11848", trust],
    ["gift", "law", "One child, she says", "11874–11885", "Moll tells Humphrey she has no other child in the world and proposes to settle the inheritance on him after her death. Her account has left other children in other people’s care."],
    ["watch", "moll", "A stolen watch", "11894–11900", "Moll gives Humphrey one of her two gold watches. She tells the reader, leaving her son in ignorance, that she stole this one in a London meeting-house."],
    ["silver", "purse", "£100 in silver", "11910–11922, 11829–11835", silver],
    ["cousin", "family", "A cousin", "11924–11953", account, "revelation"],
    ["shipment", "family", "An order fulfilled", "11964–11993", "The governess sends goods against £250 left in England. Tools and servants’ clothing accompany the finery ordered for James. Three women selected for the plantation arrive aboard the ship."],
    ["count", "purse", "On his fingers", "11995–12016", "The cargo from England prompts a second reckoning. James counts £100 a year from the York. Moll has yet to tell the reader when she explained the relationship."],
    ["yield", "moll", "Eight years", "12018–12026", "Moll estimates the new plantation’s annual yield after eight years at £300 or more in English value. In the next paragraph she takes us back to her second collection of silver.", "jump"],
    ["death", "moll", "News at landing", "12024–12036", "Moll goes to collect another year’s income. On landing she hears that her brother has died. Humphrey pays her another £100.", "death"],
    ["arrival", "match", "A guest arrives", "12038–12043", "James joins in inviting Humphrey to visit. The young man happens to be there when the cargo from England arrives. Moll lets him attribute the whole consignment to her husband’s property."],
    ["son", "family", "Her son", "12045–12053", son, "revelation"],
    ["return", "match", "Both in England", "12057–12067", ending + " The date 1683 closes the written account."],
  ];
  const events = readings.map(([id, track, name, loc, note, kind = "milestone"], i) => ({
    id, name, track, kind, major: true, books: [title], readingOrder: i + 1, t: i + 1, segment: "memoir",
    date: "Line " + loc.split("–")[0], ...evidence(loc, note, refs(loc)),
  }));
  function join(from, to, label, kind, note) {
    const ends = [from, to].map(id => readings.find(r => r[0] === id)[3]);
    return { from, to, label, kind, books: [title], ...evidence(ends.join(", "), note, refs(ends.join(", "))) };
  }
  const links = [
    join("bond", "widow", "Compensation saved", "causal", "The elder brother’s offer becomes an asset of his brother’s widow. Moll counts his bonds in the sum left after five years."),
    join("shared", "daughter", "One mother", "convergence", "What Moll has understood in private, her mother now acknowledges aloud."),
    join("fraud", "count", "A fortune after all", "divergence", "With the goods before him James revises his judgement of the Lancashire marriage."),
    join("window", "hood", "Recognition", "foreshadow", "At the inn she sees him. In prison she lets him see her."),
    join("nickname", "search", "Unknown by sight", "divergence", "The name current in Newgate would betray Moll. In the search of the house, the governess introduces her as a cousin."),
    join("mother", "aunt", "Before the tenants", "divergence", "He knows who she is when he presents her to the tenants as his aunt."),
    join("silver", "cousin", "Same silver", "convergence", "The pieces of eight come home with Moll. She changes the relationship she claims to the payer."),
    join("cousin", "son", "One steward", "divergence", "The supposed cousin and the son are Humphrey. Moll explicitly makes her brother’s death the condition of disclosure."),
  ];
  const limits = "The numbers count marriages as Moll reports them. Their legal force remains open. The memoir dates the disclosure to after her brother’s death. Its position in the telling cannot date it against James’s later inventory.";
  const stops = events.map(e => e.name);
  const byId = new Map(events.map(e => [e.id, e]));
  function trail(name, ids, note) {
    const chosen = ids.split(" ").map(id => byId.get(id));
    return {
      name, stops: chosen.map(e => e.name), refs: [...new Set(chosen.flatMap(e => e.refs))],
      time: "Lines " + chosen[0].locator.slice(6).split("–")[0] + "–" + chosen.at(-1).locator.split("–").at(-1), note,
    };
  }
  const routes = [
    { name: "Moll’s account", stops, refs: sources.map((_, i) => i), note: "Read the changes of name and fortune in the order Moll tells them, from lines 33 to 12067." },
    trail("A mother recognised twice", "origin parish brand kin shared daughter sister pact letter owen mother aunt will gift death son",
      "The name in an older woman’s story identifies a mother. A letter intended for an older man later identifies another mother. At each encounter distinguish the person who recognises the tie from those allowed to hear it."),
    trail("The promises behind five weddings", "purse garden bond robin widow draper abroad calculation third sister adviser james broker fraud parting divorce bank window loss hood terms return",
      "The man who gives her the silk purse becomes her brother-in-law. The next four matches turn on an absent husband, a shared mother, two imagined fortunes and a long correspondence with a clerk. The last reunion takes place in prison."),
    trail("Who gives the name?", "alias gentlewoman coach mint kinship cleve dateline nickname search warehouse mall revisit owen aunt cousin son",
      "The guests in Colchester ask a child to define her ambition. In the Mint she names herself. Other thieves name her again, unaware of that disguise. Compare the captain’s cousin with the one who answers a knock at the door."),
    trail("The governess and her clients", "may care tankard tutor search fire strand apron penitent stay downs shipment",
      "The woman entrusted with the May child becomes a buyer of plate, a go-between and a visitor to Newgate. Her last contribution travels farther than she does. Compare the final farewell with the arrival of her consignment."),
    trail("The gift of a watch", "fairs wherry reserve watch silver cousin count",
      "The Bury watch, two watches packed for transportation and the one given to Humphrey cannot simply be added together. Moll specifies a London meeting-house for her gift. James later counts two watches among their assets."),
    trail("The two faces of James", "warrington james broker jemmy parting window prison blame hood letters terms boarding pledge ocean count arrival son return",
      "The gentleman whose servants and baggage travel separately is later brought aboard by keepers. Set the private conversation in the press-yard beside the first time James and Humphrey can meet."),
    trail("The cost of leaving Newgate", "cover limit origin brand prison verdict penitent stay advance terms reserve boarding pledge downs ocean sale purchases yield return",
      "Compare the mother’s account of work after transportation with the pair’s release certificate. The purchases on the far shore and the later crop belong in the same reckoning as the five-year term and the cover’s eight years."),
    trail("The family accounts", "third storm letter release plan quaker purchases mother will gift watch silver cousin shipment count yield death arrival son",
      "Moll puts off signing the release her brother demands. For Humphrey she signs a gift. Follow what he receives, what he promises to remit and what James is able to count before the family story is complete."),
  ];
  return {
    name: "A son called a cousin",
    note: "Humphrey calls Moll his mother in private and his aunt before the tenants. She brings him into her own account as a cousin. Follow the silver to the later identification of her son.",
    geography: {
      chart: "timeline", archetype: "chronicle", sources, calendar: "Order of telling", cartouche: [700, 43],
      tracks, events, links,
      annotations: [
        { at: [32, 25], width: 247, title: "Who knows first?", text: "At line 3146 Moll recognises her brother. At 3390 she explains their kinship to their mother." },
        { at: [1112, 25], width: 251, title: "A change of name", text: "At 11936 James hears of a cousin. At 12045 Moll tells us when she called the same man her son.", kind: "warning" },
        { at: [304, 25], width: 249, title: "A proof of penitence", text: "At 10133 Moll has to rely on a report to say that her governess repented to the end." },
        { at: [840, 25], width: 247, title: "The price of a marriage", text: "At 5257 Moll calls their match a double fraud. By 12015 James thinks he married a fortune." },
      ],
      chronology: {
        basis: "The steps follow selected passages from the title page to the resolution in England. Line numbers count from the header of Gutenberg 370, revised 3 September 2026.",
        travel: "Moll announces boarding in lines 10426–10442 before returning to the prison. The ship at 11053–11057 belongs to the same voyage.",
        uncertainty: "James sees the first £100 before the disclosure. The later inventory follows the arrival of a cargo. Lines 12024–12053 look back, leaving the exact order of the inventory and disclosure open.",
        refs: refs("33–37, 10426–10442, 11053–11057, 11936–11953, 11995–12053"),
      },
      scale: { unit: "passage", xLeft: 161, xRight: 1362, segments: [{ id: "memoir", t0: 0, t1: events.length + 1, mode: "linear", weight: 1 }] },
      axis: { ticks: events.filter((_, i) => i % 6 === 0).map(e => ({ t: e.t, label: e.date, segment: "memoir", major: true })) },
      dynamic: {
        defaultProjection: "reading", projections: ["reading"], timeUnit: "Passage", bookOrder: [title],
        presets: [
          { id: "all", label: "The whole account", projection: "reading" },
          { id: "names", label: "Known and spoken", projection: "reading", trackIds: ["moll", "family"] },
          { id: "custody", label: "Accusation and judgement", projection: "reading", trackIds: ["family", "law"] },
          { id: "money", label: "Husbands and money", projection: "reading", trackIds: ["match", "purse"] },
        ],
      },
    },
    books: book(limits, routes, sources),
  };
}

function itinerary() {
  const name = "Eight years on either side";
  const { sources, refs } = readingsFor([
    [259, 305, "Moll’s account of the separation and the parish officers"],
    [2053, 2745, "The Colchester marriage, London and the captain’s cousin"],
    [2914, 3732, "A third wedding, the pirate boarding and the eight years in Virginia"],
    [3734, 3774, "Kinsdale, the landing in Wales and the Bristol cargo"],
    [5108, 6752, "The Lancashire and Brickhill marriages and the bank clerk’s death"],
    [6816, 10353, "The first bundle, a return to Newgate and the reprieve"],
    [10426, 11061, "The two tellings of boarding and the unequal conditions of transportation"],
    [11245, 11292, "Gravesend, 10 April in the Downs and the second sailing from Ireland"],
    [11293, 11374, "The planter’s certificate and Mrs Owen’s identifications"],
    [11621, 11684, "The sloop, Philip’s Point and the Quaker’s directions"],
    [11702, 11953, "The creek, the will, the first silver and Humphrey’s sloop"],
    [12018, 12067, "The Maryland retrospective, the second visit to the son and the separate returns"],
  ]);
  const panels = [
    { id: "before", label: "Origins", unit: "step" },
    { id: "first", label: "Virginia", unit: "year" },
    { id: "east", label: "Homeward", unit: "step" },
    { id: "west", label: "Transport", unit: "step" },
    { id: "water", label: "The bay", unit: "step" },
    { id: "last", label: "Maryland", unit: "year" },
    { id: "close", label: "Return", unit: "step" },
  ];
  const stations = [
    ["prison", "Newgate", "Her mother leaves"],
    ["town", "Colchester", "Parish care"],
    ["redriff", "Redriff", "The captain’s wife"],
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
    ["landing", "Virginia landing", "Port unnamed"],
    ["england", "England", "James comes later"],
  ].map(([key, name, sublabel], i) => ({ id: "at-" + key, name, sublabel, row: i + 1 }));
  const passages = {
    parish: "Moll cannot trace the route between a relative’s care and the company she left at Colchester.",
    match: "By the time of the elder brother’s wedding Moll and Robin have moved to London. The other marriage, to the draper, and a flight into the Mint intervene before Redriff.",
    virginia: "The husband who expected £1,500 takes household furniture and trading stock aboard. Neither spouse can supply a dated itinerary.",
    kinsdale: "The August departure starts the homeward voyage. Thirty-two days measure only the first reach to England.",
    ashore: "With the passengers refreshed, the ship sails again. Damage to the mast helps explain why Moll will go no farther by sea.",
    report: "The passenger takes her papers to London and learns there how much worse the goods fared on the way to Bristol.",
    goods: "Moll doubles back to the west to attend to the cargo. Her journey from London follows the report of the ship’s arrival.",
    pleasure: "The need to visit Bristol gives her an opportunity to try a change of scene.",
    transport: "Two later marriages, widowhood, theft and a reprieve separate the pleasure trip from the ship in the Thames.",
    shore: "Leaving Bugby’s Hole starts the river passage after a wait for James aboard ship.",
    farewell: "The governess shares this last part of the voyage with them. She returns in the company of the captain’s wife.",
    restart: "The ship sails in an easterly wind from the Downs. A subsequent gale drives it to shelter in Ireland.",
    crossing: "Provisioning in Ireland precedes the renewed departure. The Atlantic count ends on reaching the coast.",
    potomac: "Moll supplies the destination of the ship but withholds the settlement. No extra duration attaches to the move upriver.",
    late: "Their sloop carries all their belongings down the Potomac and across the Chesapeake. Moll leaves the last stretches unnamed.",
    land: "Without shelter for their goods at the landing, the pair accept the Quaker’s offer to go on with them.",
    payment: "On this crossing Moll approaches the family by a different river and a navigable creek behind the plantation.",
    home: "Moll declines Humphrey’s company but accepts the use of his sloop for the return to the Quaker’s.",
    maryland: "The eight-year estimate looks back across the previous steps. The repeated row denotes a change of scale.",
    news: "The narrative returns to a point inside those eight years. A landing brings fresh news of the family.",
    consignment: "Humphrey sends Moll home with gifts. The next traveller across the bay is her son, at the couple’s invitation.",
    finish: "Moll leaves first, intending to return. James settles their affairs and asks her to remain in England.",
  };
  const samples = [], legs = [];
  function visit(panelId, place, id, label, kind, loc, note, extra = {}) {
    const { label: clock, unit } = panels.find(p => p.id === panelId);
    const at = stations.find(s => s.id === "at-" + place);
    const position = samples.filter(s => s.panelId === panelId).length + 1;
    const mark = {
      id, stationId: at.id, place: at.name, row: at.row, kind, label, panelId, unit, clock,
      travelerId: "moll", order: samples.length + 1, position, evidence: "primary", books: [title],
      ...evidence(loc, note, refs(loc)), ...extra,
    };
    at.note ||= mark.locator + " · " + at.sublabel;
    const prev = samples.at(-1);
    if (prev) {
      // The years skipped between Bath and transportation include two
      // marriages, widowhood, theft, trial and reprieve.
      const between = id === "transport" ? "5108–5111, 6548–6553, 6735–6752, 6816–6832, 10095–10100, 10261–10266" : "";
      const locator = [prev.locator, between && "Lines " + between, mark.locator].filter(Boolean).join(" · ");
      const cited = [...new Set([...prev.refs, ...(between ? refs(between) : []), ...mark.refs])];
      legs.push({ from: prev.id, to: id, locator, refs: cited, note: passages[id],
        ...(mark.breakBefore && { uncertain: true }) });
    }
    samples.push(mark);
  }
  visit("before", "prison", "birth", "Separated", "stop", "259–280, 9684–9688",
    "Moll recalls Newgate as her birthplace. Her mother’s transportation leaves her in England, dependent on others whose movements she cannot reconstruct.");
  visit("before", "town", "parish", "In Essex", "stop", "289–305, 2053–2060",
    "Colchester takes responsibility for the child. She remembers a parting from her travelling companions, but who left whom remains uncertain. Here she grows up and marries Robin.", { uncertain: true });
  visit("before", "redriff", "match", "A new cousin", "stop", "2101–2114, 2269–2272, 2495–2504, 2727–2745, 2914–2936",
    "Moll helps a friend secure a husband at Redriff. Later the two women pose as cousins elsewhere. The captain repeats his wife’s claims about Moll’s wealth. She names no port for her first voyage.");
  visit("first", "york", "virginia", "Eight years", "dwell", "3034–3053, 3730–3732",
    "Two storms and a pirate boarding interrupt a passage for which neither spouse kept a journal. Moll arrives with her third husband. When she leaves him in August she says she has spent eight years in Virginia.", { position: 0, end: 8 });
  visit("east", "ireland", "kinsdale", "Storms intervene", "arrival", "3734–3741",
    "They reach the English coast in thirty-two days but a storm drives them to Ireland. Moll gives the port as Kinsdale and the stay as about thirteen days.");
  visit("east", "haven", "ashore", "Moll gets off", "arrival", "3740–3748",
    "The ship puts in at Milford Haven. Moll takes her clothes, papers and money ashore. The damaged vessel is bound for Bristol.");
  visit("east", "london", "report", "Spoiled cargo", "arrival", "3750–3754",
    "It takes her about three weeks to reach London. Here she hears that the ship has made Bristol with much of the cargo spoiled.");
  visit("east", "bristol", "goods", "After her goods", "stop", "3768–3770",
    "The damaged goods bring Moll to Bristol by a different route from the ship.");
  visit("east", "bath", "pleasure", "A side trip", "stop", "3769–3774",
    "Moll takes a diversion to Bath while tending to her business in Bristol.");
  visit("west", "thames", "transport", "With James", "departure", "10426–10442, 10986–10995, 11048–11057, 11245–11248",
    "Moll waits aboard three weeks before James arrives under guard. Her earlier boarding story anticipates this voyage. Moll names a five-year term for herself and a lifetime ban on return for James.", { breakBefore: true, breakLabel: "Years later" });
  visit("west", "gravesend", "shore", "A night ashore", "stop", "11245–11252, 11266–11270",
    "The ship lies here for about ten more days. The couple spend one night ashore and return in the morning.");
  visit("west", "downs", "farewell", "They sail", "departure", "11272–11281",
    "They part from the governess in the Downs and sail on 10 April. The gale interrupts the Atlantic passage.");
  visit("west", "bay", "restart", "Sail again", "departure", "11278–11292",
    "The ship anchors near a river whose name Moll cannot remember. They stay no more than five days. The count of forty-two days begins when they sail again.");
  visit("west", "coast", "crossing", "After 42 days", "arrival", "11289–11313",
    "Moll ends the count at the Virginia coast. A planter buys the pair in a formal sale and gives them papers releasing them from his service.");
  visit("west", "potomac", "potomac", "No settlement", "stop", "11321–11337, 11345–11374",
    "They change their minds about settling here. Moll sees Humphrey and his father near the landing and lets them pass without identifying herself.");
  visit("water", "point", "late", "Five days’ sail", "arrival", "11621–11628, 11639–11652",
    "They cross to Maryland by sloop in five days. The Carolina ship left three days earlier. Moll is unsure of the name Philip’s Point.");
  visit("water", "farm", "land", "The land", "stop", "11659–11684",
    field, { visit: 1 });
  visit("water", "creek", "payment", "£100 · son", "stop", "11702–11708, 11835–11843, 11910–11926",
    "She comes up the Rappahannock and a creek to reach the family. During a stay of about five weeks Humphrey pays her £100 from the York River estate.");
  visit("water", "farm", "home", "£100 · cousin", "arrival", "11924–11953",
    "She returns in two days. " + account, { visit: 2 });
  visit("last", "farm", "maryland", "Eight years", "dwell", "12018–12022",
    "Moll looks back over eight years on the new plantation. This includes the crossings just described. The account then returns to an earlier visit for another year’s income (lines 12024–12036).", { position: 0, end: 8, breakLabel: "Whole stay" });
  visit("close", "landing", "news", "A death", "arrival", "12024–12028",
    "A year after her earlier return to Maryland, Moll crosses to collect the next payment. At the landing she hears of her brother’s death. She gives no river for this approach.", { breakBefore: true, breakLabel: "Looking back" });
  visit("close", "farm", "consignment", "A guest", "arrival", "12027–12043",
    "Humphrey receives her in his own house and sends her home with another £100. He accepts an invitation to visit and is there when the shipment from England arrives. She lets him think the goods belong to James.", { visit: 3 });
  visit("close", "england", "finish", "Moll first", "arrival", "12057–12067",
    ending + " She once meant to go back to him. She dates the writing to 1683.");
  const limits = "Each bar starts at its own arrival. The Maryland bar looks back across the bay journeys. Steps give order alone. The final panel goes back within the second stay before following Moll to England. The cover’s eight years of transportation and Moll’s five-year term are separate claims (lines 33–37 and 10986–10995).";
  return {
    name, note: "Moll spends eight years in Virginia and another eight in Maryland. Her first stay ends with a damaged cargo. In the second she brings back £100 and calls her son a cousin when she accounts for the money to James. " + limits,
    geography: {
      chart: "diagram", archetype: "itinerary", sources, kicker: "Daniel Defoe · Moll Flanders",
      subtitle: "Two stays and the journeys around them", edition: "Gutenberg 370 · lines 259–12067",
      spec: {
        title: name, work: title, ordinate: "stop-sequence", stations, panels, samples, legs,
        travelers: [{ id: "moll", name: "Moll", color: blue, note: "Moll sails with different husbands on her two outward voyages." }],
        colophon: "Read the steps in order. Each eight-year bar measures a separate stay.",
        notes: ["Lines 11289–11292 · The 42 days start off Ireland.", "Lines 11924–12067 · The silver returns in two days. P6 covers eight years in Maryland. P7 looks back to a second payment, then follows Moll to England."],
      },
    },
    books: book(limits, [], sources),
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
    for (const key of Object.keys(anchors)) sheet.places.settlements[key].at = key;
    writeJSON(path.join(dir, "places.json"), sheet.places);
  }
  const { bytes } = weigh(spec), limit = plateLimit({ geography: { ...sheet.geography, ...sheet.scene } });
  assert.ok(bytes < limit);
  console.log(id, bytes, "of", limit);
}
