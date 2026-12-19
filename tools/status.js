// Summarize per-source development stages under data/*/STAGE.
const { listStages, STAGES } = require("../engine/spec");

function main() {
  const groups = listStages();
  const counts = STAGES.map((stage) => `${stage}: ${groups[stage].length}`);
  if (groups.unstaged.length) counts.push(`unstaged: ${groups.unstaged.length}`);
  console.log("Stages -> " + counts.join(" · "));
  for (const stage of ["beta", "wip", "note", "off", "unstaged"]) {
    if (!groups[stage].length) continue;
    console.log(`\n[${stage}] (${groups[stage].length})`);
    for (const id of groups[stage]) console.log("  " + id);
  }
}

if (require.main === module) main();
module.exports = { main };
