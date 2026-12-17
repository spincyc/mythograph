// One job per research group. Derive sheet ownership from the register, never
// from file prefixes (Urth, for instance, belongs to the Solar Cycle).
const fs = require("node:fs");
const path = require("node:path");
const { compile } = require("./data");
const { research } = require("./inventory");
const { destination, category } = require("./library");
const { review } = require("./review");
const { audit } = require("./depth");
const { locations } = require("./volume-plates");

const severe = new Set(["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"]);
const blocking = f => f.level === "must" || severe.has(f.kind) ||
  f.kind === "Line through a card" || f.kind === "Crossing lines";

// These are commissions, subject to the evidence gate on individual works.
const forms = [
  ["land timeline itinerary", "golden-ass martin-fierro roland sundiata anabasis herodotus thucydides gallic-war tacitus marco-polo mandeville ibn-battuta argonautica lusiads os-sertoes don-quixote eighty-days gulliver heart-of-darkness moll-flanders robinson-crusoe simplicissimus tom-jones war-worlds termination-shock reamde-and-fall cryptonomicon"],
  ["stars timeline diagram", "space-trilogy culture locked-tomb seveneves children-of-time final-architecture elder-race"],
  ["land timeline genealogy diagram", "a-brightness-long-ago all-the-seas-of-the-world children-of-earth-and-sky written-on-the-dark anathem low-town ramayana three-kingdoms malory faerie-queene fionavar sarantine-mosaic tigana under-heaven river-of-stars the-lions-of-al-rassan a-song-for-arbonne the-last-light-of-the-sun sprawl pilgrims-progress orlando-furioso kalevala water-margin mabinogion ysabel terra-ignota hierarchy broken-empire library-trilogy dandelion-dynasty empty-throne stormlight baroque-cycle shadows-of-the-apt echoes-of-the-fall tyrant-philosophers"],
  ["land timeline diagram", "bomb-light early-novels paradise-lost snow-crash"],
  ["board land timeline", "canterbury-tales gatsby-shandy kebra-nagast metamorphoses winesburg"],
  ["board timeline", "decameron diamond-age dogs-of-war expert-system home-world liaisons thousand-nights"],
  ["board land", "chickamauga conference-of-the-birds kojiki made-things pillow-book"],
  ["elevation testimony", "pedro-paramo owl-creek hindoo-tales house-of-leaves udolpho open-window story-of-an-hour signal-man"],
  ["board genealogy land", "pan-tadeusz genji red-chamber rizal parallel-lives theban-plays oresteia hundred-years laxdaela things-fall-apart"],
];
function packets({ worlds, works }, findings, depth = audit({ worlds, works })) {
  const taxonomy = new Map(require("../data/taxonomy.json").collections.map(c => [c.id, c]));
  const { groups } = research(taxonomy);
  const index = require("../research/INDEX.json").dossiers;
  const bySheet = Object.groupBy(findings, f => f.sheet);
  const byGroup = Object.groupBy([...depth.sheets.filter(s => s.status !== "pass"), ...depth.plates], row => row.group);
  return Object.entries(Object.groupBy(works.entries, w => w.group)).map(([group, rows]) => {
    const { subject } = rows[0];
    if (rows.some(w => w.subject !== subject)) throw Error("Mixed subjects for " + group);
    const sheets = worlds.filter(w => w.companion === group || w.title === taxonomy.get(group)?.title);
    const ids = sheets.map(w => w.id);
    const targets = new Set([group, ...ids, ...rows.map(w => w.id)]);
    const plate = subject === "scripture" ? null : "data/plates/" + subject + ".json";
    const plates = plate ? require("../" + plate) : {};
    const details = rows.map(w => {
      const p = plates[w.id];
      const sourced = (p?.events || []).filter(e => p.sources?.[e[3] - 1]).length;
      return { ...w, ...(locations[w.id] ? { locations: locations[w.id] } : {}),
        basis: w.basis || "direct", sourced, research_required: !w.bible && (!!w.basis || sourced < 5) };
    });
    const issues = ids.flatMap(id => bySheet[id] || []);
    const missing = rows.filter(w => !destination(w) || destination(w) === "study" && !w.sheet);
    const jobs = missing.filter(w => !w.basis);
    const repair = issues.some(blocking);
    const deferred = rows.some(w => w.basis);
    const pending = (byGroup[group] || []).sort(rank);
    const researchPaths = [groups.get(group).target, ...index.filter(d => d.targets?.some(id => targets.has(id)))
      .flatMap(d => [d.path, d.brief])].filter(f => f?.startsWith("research/") && fs.existsSync(path.resolve(__dirname, "..", f)));
    if (deferred || pending.some(item => item.deficits.some(d => d.startsWith("reading access:"))))
      researchPaths.push("research/volume-review/reading-access.md");
    return {
      group, subject, category: category[subject], works: details, existing_sheets: ids, review_findings: issues,
      plate_data_path: plate, research_paths: [...new Set(researchPaths)].sort(),
      readings: "docs/readings/" + subject + ".md",
      waves: [...(repair ? [1] : []), ...(jobs.length ? [2] : []), ...(deferred ? [3] : []), ...(pending.length ? ["depth"] : [])],
      depth: pending,
      assigned_visual_complement: [...sheets.map(w => ({ id: w.id, form: w.geography.archetype || w.geography.chart })),
        ...(jobs.length ? (forms.find(([, names]) => names.split(" ").includes(group))?.[0] || "board").split(" ")
          .map(form => ({ form, works: jobs.map(w => w.id) })) : [])],
    };
  });
}

function rank(a, b) {
  return a.priority.localeCompare(b.priority) || (a.depthScore ?? 1) - (b.depthScore ?? 1) ||
    (a.sheet || a.work).localeCompare(b.sheet || b.work, "en");
}

if (require.main === module) {
  const model = compile();
  const jobs = packets(model, model.worlds.flatMap(review));
  const dir = path.resolve(__dirname, "../.build/tasks");
  fs.mkdirSync(dir, { recursive: true });
  for (const job of jobs) fs.writeFileSync(path.join(dir, job.group + ".json"), JSON.stringify(job, null, 2) + "\n");
  console.log(jobs.length, "groups,", model.worlds.length, "sheets");
  for (const wave of [1, 2, 3]) console.log("Wave", wave, jobs.filter(j => j.waves.includes(wave)).map(j => j.group).join(" "));
  const queue = jobs.filter(j => j.depth.length).sort((a, b) => rank(a.depth[0], b.depth[0]));
  console.log("Depth Wave", queue.length, "groups", queue.map(j => j.group).join(" "));
}
module.exports = { packets, blocking };
