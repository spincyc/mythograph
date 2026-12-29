// Assemble one volume at a time. Keep every source index local to its work,
// including the shelf chronology, whose references are originally zero-based.
const { validateSubject } = require("../engine/plates");
const { validateFigure } = require("../engine/figures");
const fs = require("node:fs");
const path = require("node:path");
const trips = require("../atlas/journeys");
const { expect, record, list, number, string, readJSON } = require("../engine/validation");
const loadData = file => readJSON(path.join(__dirname, "../data", file + ".json"));
const locations = loadData("volume-locations");
const counts = require("../research/volume-review/concordances.json");

// Views drawn for one work, or for the parts of one series.
const figures = new Map();
for (const file of fs.readdirSync(path.join(__dirname, "../data/figures")).sort()) {
  if (!file.endsWith(".json")) continue;
  const record = { ...validateFigure(loadData("figures/" + file.slice(0, -5)), "figures/" + file), file };
  for (const id of Object.keys(record.works)) {
    if (!figures.has(id)) figures.set(id, []);
    expect(figures.get(id).every(f => f.view !== record.view), "figures/" + file, "second " + record.view + " figure for " + id);
    figures.get(id).push(record);
  }
}

// Number the figure's sources after the plate's, reusing any it already cites.
function addFigure(aid, id, { view, works, sources, file, ...data }) {
  const numbers = sources.map(row => {
    const i = aid.sources.findIndex(([, url]) => url === row[1]);
    return i < 0 ? aid.sources.push(row) : i + 1;
  });
  aid[view] = { ...data, part: works[id] };
  if (view === "power") aid.power.terms = data.terms.map(row => [...row.slice(0, 7), row[7].map(n => numbers[n - 1])]);
  else if (data.volumes) aid[view].volumes = Object.fromEntries(Object.entries(data.volumes).map(([book, n]) => [book, numbers[n - 1]]));
  else aid[view].source = numbers[0];
}

function addLocations(aid, id) {
  const sites = locations[id];
  if (!sites) return;
  const at = "volume-locations." + id;
  record(sites, at, aid.places.map(p => p[0]));
  aid.locationRefs = {};
  aid.places = aid.places.map(row => {
    const name = row[0];
    if (!Object.hasOwn(sites, name)) return row;
    const pos = at + "." + name;
    expect(row.length === 4, pos, "already located");
    const [lon, lat, label, url] = list(sites[name], pos, 4, 4);
    number(lon, pos, -180, 180);
    number(lat, pos, -90, 90);
    string(label, pos);
    expect(/^https?:\/\//.test(url) && URL.canParse(url), pos, "invalid location source");
    aid.locationRefs[name] = aid.sources.push([label, url]);
    return [...row, lon, lat];
  });
}

function volumePlates(worlds) {
  const subjects = new Map();
  function load(subject) {
    if (subject === "scripture") return require("./scripture-plates").scripturePlates();
    return validateSubject(loadData("plates/" + subject),
      require("../data/works/" + subject + ".json"), subject);
  }

  return work => {
    if (!worlds && work.aid) return work.aid;
    const { subject, bible, id, book } = work, atlas = work.atlas || work.sheet;
    if (!subjects.has(subject)) subjects.set(subject, load(subject));
    const plate = subjects.get(subject)[bible || id];
    expect(plate, id, "missing volume data");
    const aid = { ...plate, sources: [...plate.sources] };
    addLocations(aid, id);
    for (const figure of figures.get(id) || []) addFigure(aid, id, figure);
    if (counts[id]) {
      aid.frequency = counts[id];
      expect(aid.sources[0][1] === counts[id].url, id, "wrong concordance edition");
    }
    // A source or figure can open on its own. Build the map index only
    // when the caller supplies the compiled sheets.
    if (atlas && worlds) {
      const root = worlds.find(w => w.id === atlas);
      const companions = worlds.filter(w => w.title === root.title);
      aid.sheets = companions.map(w => [w.id, w.name]);
      const timeline = companions.find(w => w.geography.events);
      // The last cell is the address, or the citation of an unlinked source.
      function reference(url, label, n) {
        expect(url, id, "missing sheet source " + n);
        const i = aid.sources.findIndex(row => row.at(-1) === url);
        if (i >= 0) return i + 1;
        if (!/^https?:\/\//.test(url)) return aid.sources.push([url]);
        return aid.sources.push([label + " · " + new URL(url).hostname + " №" + (n + 1), url]);
      }
      // Only a companion sheet can come without a timeline.
      expect(timeline || root.companion, id, "missing timeline");
      if (timeline) {
        const events = timeline.geography.events.filter(e => !book || e.books?.includes(book));
        expect(events.length, id, "empty chronology");
        aid.timeline = timeline.id;
        aid.chronology = events.slice().sort((a, b) => a.t - b.t).map(e =>
          [e.date, e.name, e.note, e.refs.map(n => reference(timeline.geography.sources[n], timeline.name, n)),
            e.id, e.locator, e.certainty, e.track]);
      }

      // Index all mapped stops without copying rendered geometry into each
      // subject. Jump back by sheet, book and route, even for repeated names.
      aid.paths = [];
      const maps = companions.filter(w => ["land", "stars", "elevation"].includes(w.geography.chart) && w.tier !== "speculative");
      for (const chart of maps) {
        chart.books.forEach((b, bi) => {
          if (book && b.title !== book) return;
          b.routes.forEach((r, ri) => {
            const breaks = {};
            for (let i = 1; i < r.stops.length; i++) {
              const reason = trips.breakBefore(chart, r, i);
              if (reason) breaks[i] = reason;
            }
            const refs = r.refs.map(n => reference(b.sources[n], b.title, n));
            aid.paths.push([chart.id, bi, ri, b.title, r.name, r.time, r.note, refs, r.stops, breaks]);
          });
        });
      }
      // A companion can be a family tree, a timeline or a diagram alone.
      expect(aid.paths.length || (root.companion && !maps.length), id, "empty map index");
      // The work page has to say what the map leaves out or only estimates.
      if (root.companion) {
        const limits = companions.flatMap(w => w.books).filter(b => !book || b.title === book)
          .map(b => b.limits).filter(Boolean);
        if (limits.length) aid.limit += " " + [...new Set(limits)].join(" ");
      }
    }
    return aid;
  };
}

module.exports = { volumePlates, locations, figures };
