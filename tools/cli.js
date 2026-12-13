const { parseArgs } = require("node:util");
function cli(name, run) {
  const extra =
    name === "export"
      ? { hash: { type: "boolean" }, plan: { type: "boolean" } }
      : name === "build"
        ? { out: { type: "string" }, site: { type: "string" } }
        : {};
  const usage =
    "Mythograph · " + name + "\n\nnode tools/" +
    name +
    ".js " +
    (name === "export" ? "[DIRECTORY | --plan | --hash] " : name === "build" ? "[--out FILE | --site DIR] " : "") +
    "[--spec FILE] [--engine DIR] [MAP_ID ...]";
  try {
    const { values, positionals } = parseArgs({
      options: { ...extra, spec: { type: "string" }, engine: { type: "string" }, help: { type: "boolean" } },
      allowPositionals: true,
    });
    if (values.help) return console.log(usage);
    if (values.plan && values.hash) throw Error("--plan and --hash are mutually exclusive");
    const out =
      name === "export" && !values.plan && !values.hash ? positionals.shift() || "sheets" : values.out;
    run({ ...values, ids: positionals, out });
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
module.exports = { cli };
