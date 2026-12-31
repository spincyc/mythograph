// The point at which a traveller stops can be much smaller than the name set
// beside it. Keep one position per source id even if plan and elevation name it twice.
function engravedPlaces(group, sheet, { positions, rows }, nameOf = (id) => group.byId.places.get(id).name) {
  const places = { settlements: {}, estimates: {}, details: {}, titles: {}, within: {}, regions: {}, ids: {} };
  const shown = new Set(sheet.scope.place_ids.filter((id) => positions[id]));
  const depth = new Map();
  for (const { place, text, minZoom = 1 } of rows) {
    if (!place || !text) continue;
    if (!shown.has(place)) throw Error(sheet.sheet_id + ": name without a position in scope: " + place);
    depth.set(place, Math.min(minZoom, depth.get(place) ?? Infinity));
  }
  for (const id of shown) {
    const record = group.byId.places.get(id), name = nameOf(id), minZoom = depth.get(id);
    if (Object.hasOwn(places.ids, name)) throw Error(sheet.sheet_id + ": ambiguous place " + name);
    const at = positions[id].map((x) => Math.round(100 * x) / 100);
    places.ids[name] = id;
    if (minZoom !== undefined) places.settlements[name] = { at, kind: "illustrated", minZoom };
    else places.estimates[name] = at;
    if (shown.has(record.within_id)) places.within[name] = nameOf(record.within_id);
  }
  return places;
}
module.exports = { engravedPlaces };
