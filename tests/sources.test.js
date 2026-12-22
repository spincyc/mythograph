const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const {
  FORBIDDEN_VISUAL_KEYS,
  FORBIDDEN_VISUAL_KEY_CATEGORIES,
  findVisualViolations,
  validateNonVisualTree,
  loadRegistry,
  loadSourceGroup,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
} = require("../tools/kit/source");
const { checkSources } = require("../tools/check-sources");

const REPO_ROOT = path.resolve(__dirname, "..");

function makeRichSourceFixtures() {
  const manifest = {
    version: 1,
    group: "sample-cycle",
    subject: "memory",
    title: "The Sample Cycle",
    author: "A. Author",
    category: "Fantasy",
    brief: "sample-cycle",
    provenance: "cold-room-primary",
    volumes: [
      {
        work_id: "sample-book",
        title: "Sample Book",
        edition: "Press House, 2001",
        unit_count: 2,
        locator_mode: "page_and_paragraph",
      },
    ],
    sheets: [
      { sheet_id: "sample-map", chart: "land", name: "The Coast", file: "sheets/sample-map.json" },
      { sheet_id: "sample-tree", chart: "genealogy", name: "The Houses", file: "sheets/sample-tree.json" },
      { sheet_id: "sample-timeline", chart: "timeline", name: "Two Ages", file: "sheets/sample-timeline.json" },
      { sheet_id: "sample-board", chart: "diagram", archetype: "board", name: "Oaths & Relics", file: "sheets/sample-board.json" },
    ],
    revisions: [
      { date: "2026-12-22", summary: "Initial cold-room non-visual extraction." },
    ],
  };

  const citations = {
    version: 1,
    sources: {
      "sc-ch01": "A. Author, Sample Book (Press House, 2001), Ch. 1, pp. 1-20",
      "sc-ch02": "A. Author, Sample Book (Press House, 2001), Ch. 2, pp. 21-40",
    },
    unit_coverage: {
      "u01-ch01": {
        volume: "sample-book",
        title: "Chapter 1",
        place_ids: ["old-port", "watch-rock"],
        visit_ids: ["mira/departure", "mira/rock"],
        entity_ids: ["mira", "warden"],
        event_ids: ["ev-departure"],
        structure_ids: ["item-compass"],
        covered: true,
      },
      "u02-ch02": {
        volume: "sample-book",
        title: "Chapter 2",
        place_ids: ["watch-rock"],
        visit_ids: ["mira/rock"],
        entity_ids: ["warden"],
        event_ids: ["ev-oath"],
        structure_ids: ["item-oath"],
        covered: true,
      },
    },
  };

  const entities = {
    version: 1,
    houses: [
      {
        id: "house-tide",
        name: "House of the Tide",
        kind: "house",
        world: "hearth-world",
        era: "first-age",
        note: "Harbor wardens guarding the lighthouse beacon.",
        locator: "Ch. 1",
        refs: ["sc-ch01"],
      },
    ],
    entities: [
      {
        id: "mira",
        name: "Mira of Old Port",
        kind: "person",
        aliases: ["Captain Mira"],
        route_names: ["Mira"],
        forms: [
          { name: "Apprentice Mira", kind: "title", context: "Early chapters", era: "first-age", certainty: "canonical", refs: ["sc-ch01"] },
        ],
        house: "house-tide",
        world: "hearth-world",
        era: "first-age",
        dates: "Years 1-30",
        epithet: "Navigator",
        role_summary: "Sails from Old Port to Watch Rock to deliver the sealed lantern.",
        physical_and_visual_motifs: "Oilskin cloak, brass astrolabe, salt-bleached hair.",
        dp_vs_narrative: "both",
        status: "canonical",
        major: true,
        note: "Carries the sworn lantern across the shoals.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01", "sc-ch02"],
      },
      {
        id: "warden",
        name: "The Harbor Warden",
        kind: "person",
        aliases: [],
        forms: [],
        house: "house-tide",
        world: "hearth-world",
        era: "first-age",
        dates: "Unknown",
        epithet: "Keeper of the Rock",
        role_summary: "Receives the lantern and swears the second oath.",
        physical_and_visual_motifs: "Grey wool coat and iron key ring.",
        dp_vs_narrative: "narrative_only",
        status: "canonical",
        major: false,
        note: "Keeps the bell tower at Watch Rock.",
        locator: "Ch. 2",
        refs: ["sc-ch02"],
      },
    ],
    unions: [
      {
        id: "u-mira-warden",
        partners: ["mira", "warden"],
        kind: "oath",
        label: "sworn compact",
        children: [],
        certainty: "canonical",
        note: "Sworn alliance over the lighthouse signal.",
        locator: "Ch. 2",
        refs: ["sc-ch02"],
      },
    ],
    relationships: [
      {
        id: "rel-mira-warden",
        from: "mira",
        to: "warden",
        kind: "oath",
        layer: "structural",
        label: "lantern oath",
        certainty: "canonical",
        note: "Mira delivers the sealed flame to the Warden.",
        locator: "Ch. 2",
        refs: ["sc-ch02"],
      },
    ],
    tours: [
      {
        name: "House of the Tide Lineage",
        major: true,
        note: "Follows the oath linking Mira and the Harbor Warden.",
        refs: ["sc-ch01", "sc-ch02"],
        visits: [
          { id: "tree/mira", place: "Mira of Old Port", label: "Mira departs", locator: "Ch. 1", note: "Mira takes the lantern.", refs: ["sc-ch01"] },
        ],
      },
    ],
  };

  const geography = {
    version: 1,
    theaters: [
      {
        id: "outer-sound",
        name: "The Outer Sound",
        climate: "temperate",
        scale_clues: "One day of coastal sail from Old Port to Watch Rock.",
        elevation_layers: [
          { id: "tidal-shore", name: "Tidal shore", relative_position: "lower", description: "Basalt jetties and kelp shoals." },
          { id: "beacon-cliff", name: "Beacon cliff", relative_position: "upper", description: "Granite tower overlooking the straits." },
        ],
        lighting_and_atmosphere: "Cold sea fog broken by amber oil-lamp beams.",
        architectural_and_natural_motifs: "Dry-stone sea walls, slate roofs, timber slips.",
        note: "Real-coast analog theater with one estimated shoal rock.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01"],
      },
    ],
    places: [
      {
        id: "old-port",
        name: "Old Port",
        aliases: ["The Old Quay"],
        theater: "outer-sound",
        kind: "port",
        estimated: false,
        visited_in_text: true,
        within: null,
        major: true,
        real_geo: { lat: 43.6591, lon: -70.2568, basis: "Historical harbor anchor" },
        spatial_clues: "Sheltered western harbor mouth.",
        material_and_architectural_description: "Granite quays, brick chandleries, bell gable.",
        note: "Mira sets sail from Old Port at dawn.",
        locator: "Ch. 1",
        refs: ["sc-ch01"],
      },
      {
        id: "watch-rock",
        name: "Watch Rock",
        aliases: [],
        theater: "outer-sound",
        kind: "landmark",
        estimated: true,
        visited_in_text: true,
        within: null,
        major: false,
        spatial_clues: "Half a day east-northeast across the shoals.",
        material_and_architectural_description: "Single round tower on a split sea stack.",
        note: "The Harbor Warden keeps the beacon lit here.",
        locator: "Ch. 2",
        refs: ["sc-ch02"],
      },
    ],
    connections: [
      {
        id: "conn-port-rock",
        from: "Old Port",
        to: "Watch Rock",
        mode: "sea",
        directed: false,
        duration_or_distance: "Half a day under jib",
        note: "Coastal sound passage through fog banks.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    regions_of_interest: [
      {
        id: "reg-sound",
        name: "Outer Sound Approaches",
        theater: "outer-sound",
        place_ids: ["old-port", "watch-rock"],
        description: "Harbor quay and outer beacon stack.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01"],
      },
    ],
  };

  const itineraries = {
    version: 1,
    books: [
      {
        id: "bk-sample",
        work_id: "sample-book",
        title: "Sample Book",
        unit: "book",
        series: "The Sample Cycle",
        limits: "Chapters 1 and 2.",
        routes: [
          {
            name: "Mira",
            traveler_id: "mira",
            role: "protagonist",
            major: true,
            aliases: ["Captain Mira"],
            members: [],
            time: "Autumn equinox",
            note: "Single continuous voyage from Old Port to Watch Rock.",
            refs: ["sc-ch01", "sc-ch02"],
            visits: [
              {
                id: "mira/departure",
                place: "Old Port",
                label: "Dawn sailing",
                locator: "Ch. 1, pp. 4-9",
                note: "Mira unmoors the cutter before the customs watch wakes.",
                refs: ["sc-ch01"],
                cross_links: [
                  { label: "Departure event", hash: "#sample-timeline?event=ev-departure" },
                ],
              },
              {
                id: "mira/rock",
                place: "Watch Rock",
                label: "Lantern delivery",
                locator: "Ch. 2, pp. 24-31",
                note: "Mira climbs the sea stair and hands over the brass lantern.",
                refs: ["sc-ch02"],
              },
            ],
          },
        ],
      },
    ],
  };

  const chronology = {
    version: 1,
    calendar_basis: "Two-day coastal voyage measured by tides.",
    uncertainty_note: "Exact year is left unnamed in the text.",
    travel_note: "Follow reading order alongside tidal hours.",
    refs: ["sc-ch01", "sc-ch02"],
    calendar_seams: [
      {
        id: "seam-tide-bell",
        title: "Mismatched bell count",
        description: "Ch. 2 recalls dawn bells earlier than Ch. 1 logs departure.",
        certainty: "canonical",
        locator: "Ch. 1; Ch. 2",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    eras: [
      { id: "first-age", label: "Equinox Voyage", dates: "Two days", kind: "era", t0: 0, t1: 48 },
    ],
    tracks: [
      { id: "tr-mira", label: "Mira’s Voyage", kind: "personal" },
    ],
    spans: [
      {
        id: "sp-sail",
        label: "Channel crossing",
        track: "tr-mira",
        t0: 4,
        t1: 28,
        kind: "voyage",
        books: ["Sample Book"],
        note: "Under sail from Old Port to Watch Rock.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    events: [
      {
        id: "ev-departure",
        name: "Cutter leaves Old Port",
        reading_order: 1,
        story_order: 1,
        calendar_date: "Day 1, dawn",
        t: 6,
        era: "first-age",
        track: "tr-mira",
        kind: "milestone",
        certainty: "canonical",
        books: ["Sample Book"],
        major: true,
        note: "Mira casts off under fog before sunrise.",
        locator: "Ch. 1, p. 5",
        refs: ["sc-ch01"],
      },
      {
        id: "ev-oath",
        name: "Lantern oath on Watch Rock",
        reading_order: 2,
        story_order: 2,
        calendar_date: "Day 2, dusk",
        t: 30,
        era: "first-age",
        track: "tr-mira",
        kind: "revelation",
        certainty: "canonical",
        books: ["Sample Book"],
        major: true,
        note: "The Harbor Warden accepts the sealed flame and swears the pact.",
        locator: "Ch. 2, p. 30",
        refs: ["sc-ch02"],
      },
    ],
    frame_interruptions: [],
    links: [
      {
        id: "lnk-sail-oath",
        from: "ev-departure",
        to: "ev-oath",
        kind: "causal",
        label: "voyage delivers flame",
        certainty: "canonical",
        books: ["Sample Book"],
        note: "The dawn escape enables the dusk oath.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    tours: [
      {
        name: "Complete Reading Order",
        major: true,
        note: "Steps through both voyage milestones in chapter order.",
        refs: [],
        visits: [
          { id: "tl/departure", event_id: "ev-departure", label: "Dawn sail", locator: "Ch. 1", note: "Mira leaves port.", refs: ["sc-ch01"] },
          { id: "tl/oath", event_id: "ev-oath", label: "Dusk pact", locator: "Ch. 2", note: "Warden takes flame.", refs: ["sc-ch02"] },
        ],
      },
    ],
  };

  const structures = {
    version: 1,
    custody_chains: [
      {
        id: "cust-lantern",
        item_name: "Brass Storm Lantern",
        category: "clue_object",
        origin_locator: "Ch. 1",
        transitions: [
          { from_holder: "Mira", to_holder: "The Harbor Warden", event: "transferred", locator: "Ch. 2", note: "Handed over on the sea stair.", refs: ["sc-ch02"] },
        ],
        final_state: "Burning in Watch Rock beacon",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    epistemic_threads: [
      {
        id: "ep-bell-count",
        title: "Who rang the harbor bell",
        kind: "narrator_omission",
        tier: "disputed",
        planted_locator: "Ch. 1",
        payoff_locator: "Ch. 2",
        surface_claim: "Mira says the quay stayed silent.",
        textual_evidence: "The Warden heard three bells across the fog.",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    hypotheses: [
      {
        id: "hyp-silent-quay",
        label: "Silent departure",
        default: true,
        note: "Treats Mira’s account of an unobserved departure as accurate.",
        locator: "Ch. 1",
        refs: ["sc-ch01"],
      },
    ],
    systems_and_motifs: [
      {
        id: "motif-beacon",
        name: "Beacon flame and harbor seal",
        category: "material_emblem",
        textual_mechanics: "Only a sealed harbor wick survives the outer shoal wind.",
        material_and_emblem_description: "Octagonal brass storm lantern with wax-stamped shutter.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    items: [
      {
        id: "item-compass",
        name: "Brass Storm Lantern",
        title: "The Sealed Lantern",
        text: "Carried from Old Port across the sound",
        category: "relic",
        books: ["Sample Book"],
        hypothesis_ids: ["hyp-silent-quay"],
        note: "Mira guards the shuttered flame throughout the crossing.",
        locator: "Ch. 1",
        refs: ["sc-ch01"],
      },
      {
        id: "item-oath",
        name: "Warden’s Oath",
        title: "The Beacon Pact",
        text: "Sworn atop Watch Rock",
        category: "oath",
        books: ["Sample Book"],
        note: "Binds Old Port and Watch Rock through winter storms.",
        locator: "Ch. 2",
        refs: ["sc-ch02"],
      },
    ],
    links: [
      {
        id: "slnk-lantern-oath",
        from: "item-compass",
        to: "item-oath",
        kind: "custody",
        label: "seals pact",
        certainty: "canonical",
        note: "Delivery of the lantern completes the oath.",
        locator: "Ch. 2",
        refs: ["sc-ch02"],
      },
    ],
    presets: [
      {
        id: "preset-default",
        label: "Lantern Trail",
        highlight_ids: ["item-compass", "item-oath"],
        note: "Highlights the lantern custody trail.",
        locator: "Ch. 1-2",
        refs: ["sc-ch01", "sc-ch02"],
      },
    ],
    tours: [
      {
        name: "Lantern Custody Tour",
        major: true,
        note: "Follows the brass lantern from quay to cliff.",
        refs: ["sc-ch01", "sc-ch02"],
        visits: [
          { id: "board/lantern", item_id: "item-compass", label: "Sealed flame", locator: "Ch. 1", note: "Lantern leaves quay.", refs: ["sc-ch01"] },
          { id: "board/oath", item_id: "item-oath", label: "Sworn pact", locator: "Ch. 2", note: "Warden takes oath.", refs: ["sc-ch02"] },
        ],
      },
    ],
  };

  const sheets = {
    "sample-map": {
      version: 1,
      sheet_id: "sample-map",
      group: "sample-cycle",
      title: "The Sample Cycle",
      name: "The Coast",
      subtitle: "Outer Sound crossing",
      kicker: "A. Author",
      author: "A. Author",
      category: "Fantasy",
      brief: "sample-cycle",
      reader_question: "How does Mira cross from Old Port to Watch Rock?",
      recommended_form: "land",
      note: "Old Port sits on real coastal coordinates while Watch Rock is estimated from sail duration.",
      sources: ["sc-ch01", "sc-ch02"],
      scope: {
        theater_ids: ["outer-sound"],
        place_ids: ["old-port", "watch-rock"],
        connection_ids: ["conn-port-rock"],
        region_ids: ["reg-sound"],
      },
    },
    "sample-tree": {
      version: 1,
      sheet_id: "sample-tree",
      group: "sample-cycle",
      title: "The Sample Cycle",
      name: "The Houses",
      author: "A. Author",
      category: "Fantasy",
      reader_question: "Who binds Old Port to Watch Rock?",
      recommended_form: "genealogy",
      note: "Shows House of the Tide and the lantern oath.",
      sources: ["sc-ch01", "sc-ch02"],
      scope: {
        house_ids: ["house-tide"],
        entity_ids: ["mira", "warden"],
        union_ids: ["u-mira-warden"],
        relationship_ids: ["rel-mira-warden"],
      },
    },
    "sample-timeline": {
      version: 1,
      sheet_id: "sample-timeline",
      group: "sample-cycle",
      title: "The Sample Cycle",
      name: "Two Ages",
      author: "A. Author",
      category: "Fantasy",
      reader_question: "How do departure and bell count align across two days?",
      recommended_form: "timeline:chronicle",
      note: "Orders the two voyage milestones and preserves the bell-count seam.",
      sources: ["sc-ch01", "sc-ch02"],
      scope: {
        era_ids: ["first-age"],
        track_ids: ["tr-mira"],
        span_ids: ["sp-sail"],
        event_ids: ["ev-departure", "ev-oath"],
      },
    },
    "sample-board": {
      version: 1,
      sheet_id: "sample-board",
      group: "sample-cycle",
      title: "The Sample Cycle",
      name: "Oaths & Relics",
      author: "A. Author",
      category: "Fantasy",
      reader_question: "How does lantern custody anchor the warden’s oath?",
      recommended_form: "diagram:board",
      note: "Tracks the brass storm lantern and competing departure hypotheses.",
      sources: ["sc-ch01", "sc-ch02"],
      scope: {
        custody_chain_ids: ["cust-lantern"],
        epistemic_thread_ids: ["ep-bell-count"],
        hypothesis_ids: ["hyp-silent-quay"],
        system_ids: ["motif-beacon"],
        item_ids: ["item-compass", "item-oath"],
        preset_ids: ["preset-default"],
      },
    },
  };

  return { manifest, citations, entities, geography, itineraries, chronology, structures, sheets };
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}

function makeWorkspaceFixture(t, mutate = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mytho-sources-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const sourcesDir = path.join(dir, "sources");
  const dataDir = path.join(dir, "data");
  const generatorsDir = path.join(dir, "tools", "generators");

  const fx = makeRichSourceFixtures();
  const registry = {
    version: 1,
    groups: {
      "sample-cycle": {
        status: "separated",
        subject: "memory",
        title: "The Sample Cycle",
        author: "A. Author",
        sheets: ["sample-map", "sample-tree", "sample-timeline", "sample-board"],
      },
      "pending-book": {
        status: "pending",
        subject: "memory",
        title: "Pending Book",
        author: "B. Author",
        sheets: ["pending-book"],
      },
    },
    planned_groups: ["future-epic"],
  };

  const rendered = {
    "sample-map": {
      "map.json": {
        version: 1,
        id: "sample-map",
        name: "The Coast",
        geography: "geography.json",
        places: "places.json",
        books: ["book-01.json"],
      },
      "geography.json": { chart: "land", sources: [fx.citations.sources["sc-ch01"]] },
      "places.json": {
        settlements: { "Old Port": [200, 300] },
        estimates: { "Watch Rock": [900, 260] },
      },
      "book-01.json": {
        title: "Sample Book",
        sources: [fx.citations.sources["sc-ch01"], fx.citations.sources["sc-ch02"]],
        routes: [
          {
            name: "Mira",
            stops: ["Old Port", "Watch Rock"],
            refs: [0, 1],
            visits: [
              { id: "mira/departure", place: "Old Port", label: "Dawn", locator: "Ch. 1", note: "Sails out.", refs: [0] },
              { id: "mira/rock", place: "Watch Rock", label: "Arrival", locator: "Ch. 2", note: "Hands over lantern.", refs: [1] },
            ],
          },
        ],
      },
    },
    "sample-tree": {
      "map.json": {
        version: 1,
        id: "sample-tree",
        name: "The Houses",
        geography: "geography.json",
        places: "places.json",
        books: ["book-01.json"],
      },
      "geography.json": {
        chart: "genealogy",
        nodes: [
          { id: "mira", name: "Mira of Old Port", at: [300, 300] },
          { id: "warden", name: "The Harbor Warden", at: [700, 300] },
        ],
      },
      "places.json": { settlements: {}, estimates: {} },
      "book-01.json": {
        title: "Sample Book",
        routes: [
          {
            name: "House of the Tide Lineage",
            stops: ["Mira of Old Port"],
            visits: [{ id: "tree/mira", place: "Mira of Old Port", label: "Mira", locator: "Ch. 1", note: "Starts.", refs: [0] }],
          },
        ],
      },
    },
    "sample-timeline": {
      "map.json": {
        version: 1,
        id: "sample-timeline",
        name: "Two Ages",
        geography: "geography.json",
        places: "places.json",
        books: ["vol-01.json"],
      },
      "geography.json": {
        chart: "timeline",
        archetype: "chronicle",
        events: [
          { id: "ev-departure", name: "Cutter leaves Old Port" },
          { id: "ev-oath", name: "Lantern oath on Watch Rock" },
        ],
      },
      "places.json": { settlements: {}, estimates: {} },
      "vol-01.json": {
        title: "Sample Book",
        routes: [
          {
            name: "Complete Reading Order",
            stops: ["Cutter leaves Old Port", "Lantern oath on Watch Rock"],
            visits: [
              { id: "tl/departure", place: "Cutter leaves Old Port", label: "Dawn", locator: "Ch. 1", note: "Leaves.", refs: [0] },
              { id: "tl/oath", place: "Lantern oath on Watch Rock", label: "Dusk", locator: "Ch. 2", note: "Oath.", refs: [1] },
            ],
          },
        ],
      },
    },
    "sample-board": {
      "map.json": {
        version: 1,
        id: "sample-board",
        name: "Oaths & Relics",
        geography: "geography.json",
        places: "places.json",
        books: ["book-01.json"],
      },
      "geography.json": {
        chart: "diagram",
        archetype: "board",
        spec: [
          { mark: "card", id: "item-compass", box: [100, 200, 220, 80], title: "Lantern", note: "Mira guards the flame." },
          { mark: "shape", id: "motif-beacon", path: "M 10 10 L 40 10 L 25 40 Z", fill: "gold", note: "Octagonal storm lantern." },
          { mark: "card", id: "item-oath", box: [500, 200, 220, 80], title: "Oath", note: "Sworn atop Watch Rock." },
          { mark: "text", at: [300, 100], text: "Decorative heading without id" },
        ],
      },
      "places.json": { settlements: {}, estimates: {} },
      "book-01.json": {
        title: "Sample Book",
        routes: [
          {
            name: "Lantern Custody Tour",
            stops: ["Lantern", "Oath"],
            visits: [
              { id: "board/lantern", place: "Lantern", label: "Flame", locator: "Ch. 1", note: "Leaves quay.", refs: [0] },
              { id: "board/oath", place: "Oath", label: "Pact", locator: "Ch. 2", note: "Sworn.", refs: [1] },
            ],
          },
        ],
      },
    },
  };

  let generatorCode = `const { loadSheetSource, buildSourceIndex } = require("../kit/source");\nmodule.exports = { loadSheetSource, buildSourceIndex };\n`;

  const state = { registry, fx, rendered, generatorCode, skipSheetFile: null };
  mutate(state);

  writeJson(path.join(sourcesDir, "registry.json"), state.registry);
  const gDir = path.join(sourcesDir, "sample-cycle");
  for (const name of ["manifest", "citations", "entities", "geography", "itineraries", "chronology", "structures"]) {
    writeJson(path.join(gDir, `${name}.json`), state.fx[name]);
  }
  for (const [sid, sdoc] of Object.entries(state.fx.sheets)) {
    if (sid === state.skipSheetFile) continue;
    writeJson(path.join(gDir, "sheets", `${sid}.json`), sdoc);
  }
  for (const [sid, files] of Object.entries(state.rendered)) {
    for (const [fname, content] of Object.entries(files)) {
      writeJson(path.join(dataDir, sid, fname), content);
    }
  }
  if (state.generatorCode !== null) {
    fs.mkdirSync(generatorsDir, { recursive: true });
    fs.writeFileSync(path.join(generatorsDir, "sample-cycle.js"), state.generatorCode);
  }

  return { dir, sourcesDir, dataDir, generatorsDir };
}

test("validateNonVisualTree accepts complete rich semantic source definitions", () => {
  const fx = makeRichSourceFixtures();
  assert.doesNotThrow(() => validateNonVisualTree(fx.manifest, "manifest.json"));
  assert.doesNotThrow(() => validateNonVisualTree(fx.citations, "citations.json"));
  assert.doesNotThrow(() => validateNonVisualTree(fx.entities, "entities.json"));
  assert.doesNotThrow(() => validateNonVisualTree(fx.geography, "geography.json"));
  assert.doesNotThrow(() => validateNonVisualTree(fx.itineraries, "itineraries.json"));
  assert.doesNotThrow(() => validateNonVisualTree(fx.chronology, "chronology.json"));
  assert.doesNotThrow(() => validateNonVisualTree(fx.structures, "structures.json"));
  for (const [sid, doc] of Object.entries(fx.sheets)) {
    assert.doesNotThrow(() => validateNonVisualTree(doc, `sheets/${sid}.json`));
  }
  // Normal prose mentioning initials or semantic link hashes must pass.
  assert.doesNotThrow(() => validateNonVisualTree({
    note: "M. Dupont sailed 10 leagues past M 42 on the coastal chart.",
    cross_links: [{ label: "Timeline jump", hash: "#pirate-freedom-timeline?event=pf-01" }],
    real_geo: { lat: 23.1367, lon: -82.3589, basis: "Havana harbor" },
  }, "prose.json"));
});

test("validateNonVisualTree rejects every forbidden visual key across all categories", () => {
  const mustReject = [
    "at", "box", "x", "y", "xLeft", "xRight", "yTop", "yBottom", "w", "h",
    "via", "points", "offset", "angle", "size", "curve", "busY", "horizon",
    "viewBox", "d", "path", "coast", "lakes", "forests", "deserts", "marshes",
    "rivers", "ridges", "hills", "roads", "blocks", "structures", "lines",
    "clouds", "vessels", "objects", "strata", "ships", "vignettes", "panels",
    "cartouche", "compass", "preview", "layout", "styles", "color", "tint",
    "fill", "stroke", "weight", "dash", "solid", "minZoom", "symbolScale",
    "preferDark", "shape", "badge", "mark", "arrow", "side", "ticks", "axis",
    "allLevels", "levels", "night", "survey", "polar", "bridge", "crossRow",
    "dotted", "pinLabel", "channel", "shortLabel", "orderSegment", "segment",
    "breakGap", "topChannelHeight", "bottomChannelHeight", "width", "height",
    "left", "right", "top", "bottom", "radius", "scale",
  ];

  for (const key of mustReject) {
    assert.ok(FORBIDDEN_VISUAL_KEYS.has(key), `FORBIDDEN_VISUAL_KEYS should include "${key}"`);
    assert.throws(
      () => validateNonVisualTree({ nested: [{ [key]: 1 }] }, "bad.json"),
      new RegExp(`forbidden visual key "${key}"`),
      `Expected key "${key}" to be rejected`,
    );
  }

  // Every category exported in FORBIDDEN_VISUAL_KEY_CATEGORIES is enforced.
  for (const [category, keys] of Object.entries(FORBIDDEN_VISUAL_KEY_CATEGORIES)) {
    assert.ok(keys.length > 0, category);
    for (const k of keys) {
      const violations = findVisualViolations({ [k]: true }, category);
      assert.ok(violations.length >= 1, `Category ${category} key ${k} must fail`);
    }
  }
});

test("validateNonVisualTree rejects inline SVG path strings, SVG tags, CSS colors, and fake real_geo", () => {
  for (const badPath of [
    "M 10 20 L 30 40",
    "M 10 20 L 30 40 Z",
    "M10,20Q30,40 50,60Z",
    "M 0 0 C 10 20, 30 40, 50 60 H 80 V 90 Z",
    "m 5 5 l 10 15 z",
  ]) {
    assert.throws(
      () => validateNonVisualTree({ motif: badPath }, "svg-path.json"),
      /inline SVG path string/,
      `Expected SVG path ${badPath} to be rejected`,
    );
  }

  assert.throws(
    () => validateNonVisualTree({ description: "<svg viewBox='0 0 10 10'></svg>" }, "svg-tag.json"),
    /inline SVG markup/,
  );
  assert.throws(
    () => validateNonVisualTree({ palette_note: "#a5583f" }, "hex-color.json"),
    /literal hex color/,
  );
  assert.throws(
    () => validateNonVisualTree({ palette_note: "rgba(12, 34, 56, 0.5)" }, "css-color.json"),
    /literal CSS color/,
  );
  assert.throws(
    () => validateNonVisualTree({ real_geo: { lat: 450, lon: 720 } }, "pixel-geo.json"),
    /Earth latitude/,
  );
  assert.throws(
    () => validateNonVisualTree({ real_geo: { lat: 23.1, lon: -82.3, x: 100 } }, "mixed-geo.json"),
    /forbidden visual key "x"/,
  );
});

test("loadSourceGroup, loadSheetSource, resolveCitations, buildSourceIndex, and scopeFilter work together", (t) => {
  const { sourcesDir } = makeWorkspaceFixture(t);
  const group = loadSourceGroup("sample-cycle", { sourcesDir });
  assert.equal(group.group, "sample-cycle");
  assert.equal(group.byId.places.get("old-port").name, "Old Port");
  assert.equal(group.placeByName.get("The Old Quay").id, "old-port");
  assert.equal(group.entityByName.get("Captain Mira").id, "mira");

  const loaded = loadSheetSource(group, "sample-map");
  assert.equal(loaded.sheet.sheet_id, "sample-map");

  const resolved = resolveCitations(group, ["sc-ch02", "sc-ch01", "sc-ch02"]);
  assert.equal(resolved.length, 2);
  assert.match(resolved[0], /Ch\. 2/);

  // Strict pre-seeded index
  const strictIdx = buildSourceIndex(group, ["sc-ch01", "sc-ch02"]);
  assert.equal(strictIdx.list.length, 2);
  assert.deepEqual(strictIdx.refs(["sc-ch02", "sc-ch01", "sc-ch02"]), [1, 0]);
  assert.throws(() => strictIdx.refs(["sc-missing"]), /not registered/);

  // Auto-expanding index
  const autoIdx = buildSourceIndex(group);
  assert.deepEqual(autoIdx.refs("sc-ch02"), [0]);
  assert.deepEqual(autoIdx.refs(["sc-ch01", "sc-ch02"]), [1, 0]);
  assert.equal(autoIdx.list.length, 2);
  assert.throws(() => autoIdx.refs(["sc-unknown"]), /Unknown citation ID/);

  const scopedPlaces = scopeFilter(group.geography.places, loaded.sheet.scope.place_ids);
  assert.deepEqual(scopedPlaces.map((p) => p.id), ["old-port", "watch-rock"]);
  assert.throws(() => scopeFilter(group.geography.places, ["nonexistent"]), /could not find/);
});

test("repository sources/registry.json is valid and check-sources.js exits 0", () => {
  const reg = loadRegistry();
  assert.equal(reg.version, 1);
  assert.deepEqual(Object.keys(reg.groups).sort(), [
    "coldfire",
    "dracula",
    "pirate-freedom",
    "solar-cycle",
    "sorcerers-house",
    "war-worlds",
    "wizard-knight",
    "wuthering-heights",
  ]);
  assert.deepEqual(reg.planned_groups, ["malazan"]);

  const report = checkSources();
  assert.equal(report.ok, true, report.errors.join("\n"));

  const stdout = execFileSync(process.execPath, [path.join(REPO_ROOT, "tools/check-sources.js")], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  assert.match(stdout, /^PASS · check-sources:/);
});

test("check-sources passes on a complete synthetic separated group with rendered sheets", (t) => {
  const { sourcesDir, dataDir, generatorsDir } = makeWorkspaceFixture(t);
  const report = checkSources({ sourcesDir, dataDir, generatorsDir });
  assert.equal(report.ok, true, report.errors.join("\n"));
  assert.deepEqual(report.separated, ["sample-cycle"]);
  assert.deepEqual(report.pending, ["pending-book"]);
  assert.equal(report.results.find((r) => r.group === "sample-cycle").sheetsChecked, 4);

  const out = execFileSync(
    process.execPath,
    [
      path.join(REPO_ROOT, "tools/check-sources.js"),
      "--sources-dir", sourcesDir,
      "--data-dir", dataDir,
      "--generators-dir", generatorsDir,
    ],
    { encoding: "utf8" },
  );
  assert.match(out, /PASS · check-sources: 1 separated, 1 pending/);
});

test("check-sources fails cleanly on visual leaks, missing sheets, untraced rendered items, and non-pure renderers", (t) => {
  const cases = [
    [
      "visual key leak in geography.json",
      (s) => { s.fx.geography.places[0].at = [200, 300]; },
      /forbidden visual key "at"/,
    ],
    [
      "inline SVG path leak in structures.json",
      (s) => { s.fx.structures.systems_and_motifs[0].material_and_emblem_description = "M 10 20 L 40 50 Z"; },
      /inline SVG path string/,
    ],
    [
      "missing sheet source JSON",
      (s) => { s.skipSheetFile = "sample-board"; },
      /sheets\/sample-board\.json: missing required file/,
    ],
    [
      "numeric ref index instead of symbolic cite_id",
      (s) => { s.fx.entities.entities[0].refs = [0]; },
      /must be a symbolic cite_id string/,
    ],
    [
      "untraced rendered settlement in data/<sheet>/places.json",
      (s) => { s.rendered["sample-map"]["places.json"].settlements["Phantom Cove"] = [400, 400]; },
      /Phantom Cove.*not defined in sources\/sample-cycle\/geography\.json/,
    ],
    [
      "untraced rendered genealogy node in data/<sheet>/geography.json",
      (s) => { s.rendered["sample-tree"]["geography.json"].nodes.push({ id: "ghost-cousin", name: "Ghost", at: [500, 500] }); },
      /genealogy node "ghost-cousin".*not defined/,
    ],
    [
      "untraced rendered timeline event in data/<sheet>/geography.json",
      (s) => { s.rendered["sample-timeline"]["geography.json"].events.push({ id: "ev-phantom", name: "Phantom" }); },
      /timeline event "ev-phantom".*not defined/,
    ],
    [
      "untraced rendered clickable board card in data/<sheet>/geography.json",
      (s) => { s.rendered["sample-board"]["geography.json"].spec.push({ mark: "card", id: "rogue-card", box: [50, 50, 100, 50], title: "Rogue", note: "Invented in renderer." }); },
      /clickable card "rogue-card".*not defined/,
    ],
    [
      "untraced rendered route name and visit id",
      (s) => {
        s.rendered["sample-map"]["book-01.json"].routes.push({
          name: "Invented Sailor",
          stops: ["Old Port"],
          visits: [{ id: "invented/stop", place: "Old Port", label: "Stop", locator: "Ch. 1", note: "Wait.", refs: [0] }],
        });
      },
      /route "Invented Sailor".*not defined/,
    ],
    [
      "renderer not importing kit/source",
      (s) => { s.generatorCode = "// hardcoded renderer\nmodule.exports = {};\n"; },
      /does not import tools\/kit\/source\.js/,
    ],
    [
      "unit coverage below 95% floor",
      (s) => { s.fx.citations.unit_coverage["u02-ch02"].covered = false; },
      /below the 95\.0% floor/,
    ],
    [
      "private path and ebook filename hygiene violation",
      (s) => {
        const fakePath = ["/", "home", "/", "reader", "/private/", "book", ".epub"].join("");
        s.fx.geography.places[0].note = `Seen in ${fakePath}`;
      },
      /leaks a local filesystem path/,
    ],
    [
      "raw SHA-256 hash hygiene violation",
      (s) => { s.fx.entities.entities[0].note = `Hash ${"a".repeat(64)} leaked.`; },
      /leaks an internal SHA-256 hash/,
    ],
  ];

  for (const [label, mutate, expectedPattern] of cases) {
    const { sourcesDir, dataDir, generatorsDir } = makeWorkspaceFixture(t, mutate);
    const report = checkSources({ sourcesDir, dataDir, generatorsDir });
    assert.equal(report.ok, false, `Expected failure for: ${label}`);
    assert.match(report.errors.join("\n"), expectedPattern, `Wrong diagnostic for: ${label}`);
  }
});

test("targeting --group on a pending group validates sources/<group>/ on disk without touching registry.json", (t) => {
  const { sourcesDir, dataDir, generatorsDir } = makeWorkspaceFixture(t, (s) => {
    s.registry.groups["sample-cycle"].status = "pending";
    s.fx.geography.places[0].color = "#ff0000";
  });

  // Unscoped run skips pending group cleanly.
  const unscoped = checkSources({ sourcesDir, dataDir, generatorsDir });
  assert.equal(unscoped.ok, true);
  assert.deepEqual(unscoped.pending, ["sample-cycle", "pending-book"]);

  // Explicit --group validates sources/sample-cycle/ on disk and catches the visual key leak!
  const targeted = checkSources({ sourcesDir, dataDir, generatorsDir, group: "sample-cycle" });
  assert.equal(targeted.ok, false);
  assert.match(targeted.errors.join("\n"), /forbidden visual key "color"/);

  // Explicit --group with --strict fails when a pending group has no sources/ directory yet.
  const missingStrict = checkSources({ sourcesDir, dataDir, generatorsDir, group: "pending-book", strict: true });
  assert.equal(missingStrict.ok, false);
  assert.match(missingStrict.errors.join("\n"), /missing source group directory/);
});
