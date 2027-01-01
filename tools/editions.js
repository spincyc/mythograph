// A book being revised can keep its last reviewed edition on the public shelf.
// Read data and decisions from the same immutable commit. Run today's compiler
// and verdict checks on those bytes. Never execute an older checkout's code.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { isDeepStrictEqual } = require("node:util");
const { readStage } = require("../engine/spec");
const root = path.resolve(__dirname, "..");
const json = file => JSON.parse(fs.readFileSync(file, "utf8"));

function editionOf(group, commit, ids, visit, { sources = false } = {}) {
  if (!/^[a-z][a-z0-9-]*$/.test(group) || !/^[a-f0-9]{40}$/.test(commit) || !ids.length || ids.some(id => !/^[a-z][a-z0-9-]*$/.test(id)))
    throw Error("Invalid edition for " + group);
  const git = (...args) => execFileSync("git", args, { cwd: root, maxBuffer: 8 << 20 });
  const parts = ["data/site.json", "sources/registry.json", "verdicts/rounds.jsonl",
    ...ids.flatMap(id => ["data/" + id, "verdicts/" + id + ".json"])];
  if (sources) parts.push("sources/" + group);
  let files;
  try {
    if (git("cat-file", "-t", commit).toString().trim() !== "commit")
      throw Error("Expected a commit");
    git("merge-base", "--is-ancestor", commit, "HEAD");
    files = git("ls-tree", "-r", commit, "--", ...parts).toString().trim().split("\n");
  } catch (e) {
    throw Error(`Cannot read the ${group} edition at ${commit}. Use a commit in this branch’s history and fetch the history before building the site.`, { cause: e });
  }
  if (files.some(line => !line.startsWith("100644 blob "))) throw Error("Unexpected file type in " + group);
  const temp = path.join(root, ".scratch");
  fs.mkdirSync(temp, { recursive: true });
  const dir = fs.mkdtempSync(path.join(temp, "edition-"));
  try {
    // A large book can have more than 100 MB of source records.
    const archive = path.join(dir, "edition.tar");
    git("archive", "--format=tar", "--output=" + archive, commit, "--", ...parts);
    execFileSync("tar", ["-xf", archive, "-C", dir]);
    fs.unlinkSync(archive);
    const book = json(path.join(dir, "data/site.json")).books.find(b => b.group === group);
    const original = json(path.join(dir, "sources/registry.json")).groups[group]?.sheets;
    if (!book || book.edition || !isDeepStrictEqual(original?.toSorted(), ids.toSorted()))
      throw Error(`${group} does not have this set of published sheets at ${commit}`);
    const dataDir = path.join(dir, "data"), verdicts = path.join(dir, "verdicts");
    const { check, rejects } = require("./check-verdicts");
    for (const id of ids) {
      if (readStage(path.join(dataDir, id)) !== "live") throw Error(id + " was not live at " + commit);
      const result = check(id, { dataDir, dir: verdicts });
      if (result.state !== "accepted") throw Error(`${id} at ${commit}: ${result.problems.join(", ")}`);
      const old = json(path.join(verdicts, id + ".json")).rounds;
      const now = json(path.join(root, "verdicts", id + ".json")).rounds;
      if (!isDeepStrictEqual(now.slice(0, old.length), old)) throw Error(id + " has lost its accepted history");
      // A later rejection of this very impression retracts it, even on a pin.
      const last = old.at(-1);
      if (now.slice(old.length).some(r => rejects(r, last)))
        throw Error(id + " was subsequently returned");
      const sourcesDir = path.join(dir, "sources");
      if (sources && !fs.existsSync(path.join(sourcesDir, group, "sheets", id + ".json")))
        throw Error(id + " has no source view at " + commit);
      visit(id, path.join(dataDir, id, "map.json"), { ...result, edition: commit }, sourcesDir);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function editions(shown, visit, options) {
  for (const [group, { commit, sheets }] of Object.entries(shown?.editions || {}))
    editionOf(group, commit, sheets, visit, options);
}

module.exports = { editions, editionOf };
