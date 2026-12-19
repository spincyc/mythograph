const { parseArgs } = require("node:util");
function cli(name, run) {
  const extra =
    name === "export"
      ? {
          hash: { type: "boolean" },
          plan: { type: "boolean" },
          "world-only": { type: "boolean" },
          "all-levels": { type: "boolean" },
        }
      : name === "build"
        ? {
            out: { type: "string" },
            site: { type: "string" },
            "all-levels": { type: "boolean" },
            "vector-only": { type: "boolean" },
            "no-relief": { type: "boolean" },
            collection: { type: "string" },
            work: { type: "string", multiple: true },
            minify: { type: "boolean" },
            "no-minify": { type: "boolean" },
          }
        : name === "check"
          ? { "all-levels": { type: "boolean" }, id: { type: "string", multiple: true } }
          : {};
  const usage =
    "Mythograph · " +
    name +
    "\n\nnode tools/" +
    name +
    ".js " +
    (name === "export"
      ? "[DIRECTORY | --plan | --hash] [--world-only] [--all-levels] "
      : name === "build"
        ? "[--out FILE | --site DIR] [--vector-only] [--collection TITLE | --work ID] [--all-levels] [--no-minify] "
        : name === "check"
          ? "[--all-levels] "
          : "") +
    "[--spec FILE] [--engine DIR] [--stage STAGE] [MAP_ID ...]";
  try {
    const { values, positionals } = parseArgs({
      options: { ...extra, spec: { type: "string" }, engine: { type: "string" }, stage: { type: "string" }, help: { type: "boolean" } },
      allowPositionals: true,
    });
    if (values.help) return console.log(usage);
    if (values.work) {
      if (values.work.length !== 1 || !values.work[0].trim()) throw Error("--work requires one work ID");
      values.work = values.work[0];
    }
    if (values.plan && values.hash) throw Error("--plan and --hash are mutually exclusive");
    if (values.minify && values["no-minify"]) throw Error("--minify and --no-minify are mutually exclusive");
    const out =
      name === "export" && !values.plan && !values.hash ? positionals.shift() || "sheets" : values.out;
    const options = { ...values, ids: [...positionals, ...(values.id || [])], out };
    if (values["all-levels"] !== undefined) options.allLevels = values["all-levels"];
    if (values["world-only"] !== undefined) options.worldOnly = values["world-only"];
    if (values["vector-only"] || values["no-relief"]) options.vectorOnly = true;
    if (values["no-minify"]) options.minify = false;
    else if (values.minify) options.minify = true;
    run(options);
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
module.exports = { cli };
