"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const python = process.env.PYTHON || "python3";
const run = (args, options = {}) => spawnSync(python, ["-B", ...args], { cwd: root, encoding: "utf8", ...options });
const ready = run(["-c", "import sys; sys.path.insert(0, 'tools'); import shots"]).status === 0;
const browser = ready && run(["-c", "import sys; sys.path.insert(0, 'tools'); from world import find_chromium; find_chromium()"]).status === 0;
const needsPillow = { skip: !ready && "shots.py needs Pillow" };
const needsBrowser = { skip: !browser && "Needs Pillow and Chromium", timeout: 300000 };

// Runs a few lines beside shots.py and reads the JSON they print.
function beside(lines, dir = root) {
  const done = run(["-c", `import sys, json\nsys.path.insert(0, 'tools')\nimport shots\nfrom pathlib import Path\nfrom PIL import Image\nout = Path(sys.argv[1])\n${lines}`, dir]);
  assert.equal(done.status, 0, done.stderr);
  return JSON.parse(done.stdout);
}

function scratch(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shots-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("an unknown style beside a valid ID names the problem and available styles", needsPillow, () => {
  const result = run(["-c", `import sys
sys.path.insert(0, "tools")
import shots
shots.node(shots.DRAW, {"ids": ["urth"], "styles": ["parchment", "chronicle"]})`]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Unknown style chronicle on urth\. Choose from .*parchment/);
});

test("a wrong selection is answered with the ones that come nearest", needsPillow, () => {
  const near = beside(`
picks = [["journey=Damien Vryce", "Damien Vryce"], ["node=gerald_tarrant", "Gerald Tarrant"], ["place=kale", "Kale"]]
print(json.dumps([shots.near(p, picks) for p in ["journey=damien", "node=Gerald Tarrant", "place=kael", "node=zzzzzz"]]))`);
  assert.equal(near[0][0], "journey=Damien Vryce");
  assert.equal(near[1][0], "node=gerald_tarrant");
  assert.equal(near[2][0], "place=kale");
  assert.deepEqual(near[3], []);
});

test("a selection must open, move its traveller and change the page", needsPillow, t => {
  const said = beside(`
page = Image.new("RGB", (200, 100), "white"); page.save(out / "rest.png"); page.save(out / "same.png")
page.putpixel((5, 5), (0, 0, 0)); page.save(out / "speck.png")
page.paste((200, 0, 0), (20, 20, 80, 60)); page.save(out / "moved.png")
rest = {"file": "rest.png", "ok": True, "errors": []}
def shot(file, **more): return {**rest, "file": file, "select": "journey=Chris", "opened": True, "traveller": "Chris", **more}
print(json.dumps([shots.judge(s, rest, out) for s in [
    rest, shot("moved.png"), shot("same.png"), shot("speck.png"), shot("moved.png", traveller=None),
    shot("moved.png", opened=False), shot("moved.png", errors=["boom"]), {**rest, "ok": False}]]))`, scratch(t));
  assert.deepEqual(said.slice(0, 2), [null, null]);
  assert.match(said[2], /changed nothing/);
  assert.match(said[3], /changed nothing/);
  assert.match(said[4], /no traveller is on the road/);
  assert.match(said[5], /has no journey=Chris/);
  assert.match(said[6], /boom/);
  assert.match(said[7], /did not open the sheet/);
});

test("a selection names one stop of a tour, or a run of them", needsPillow, t => {
  assert.deepEqual(beside('print(json.dumps([shots.stops(p) for p in ["journey=Chris#3-5", "journey=Chris#3", "journey=Chris", "place=A#1-2", "journey=Chris#1,5-6"]]))', scratch(t)),
    [["journey=Chris#3", "journey=Chris#4", "journey=Chris#5"], ["journey=Chris#3"], ["journey=Chris"], ["place=A#1-2"], ["journey=Chris#1", "journey=Chris#5", "journey=Chris#6"]]);
});

test("split selections require the requested companion, even if the reader chose a fallback", needsPillow, () => {
  const result = beside(`
shot = {"select": "event=exile&with=urth", "opened": True, "ok": True, "errors": [], "partner": "solar-nessus"}
print(json.dumps([shots.companion(shot["select"]), shots.companion("journey=Silk&with=Horn"), shots.judge(shot, {}, out)]))`);
  assert.deepEqual(result.slice(0, 2), ["urth", null]);
  assert.match(result[2], /expected urth .*got solar-nessus/);
});

test("the stops of one tour share a page", needsPillow, t => {
  assert.deepEqual(beside('print(json.dumps(shots.pages(["journey=A#1", "journey=A#2", "journey=B", "visit=x", "visit=y"])))', scratch(t)),
    [["journey=A#1", "journey=A#2"], ["journey=B"], ["visit=x"], ["visit=y"]]);
});

test("a pack waits until one of the others is done", needsPillow, t => {
  const waited = beside(`
import threading, time
shots.gettempdir = lambda: str(out)
def hold(seconds):
    with shots.turn(2): time.sleep(seconds)
others = [threading.Thread(target=hold, args=(s,)) for s in (0.6, 5)]
for o in others: o.start()
time.sleep(0.2)
with shots.turn(2) as waited: pass
with shots.turn(3) as free: pass
print(json.dumps([waited, free])); sys.stdout.flush(); shots.os._exit(0)`, scratch(t));
  assert.ok(waited[0] >= 0.2 && waited[0] < 4, String(waited));
  assert.ok(waited[1] < 0.2, String(waited));
});

test("a browser that has died is not waited for", needsPillow, t => {
  const said = beside(`
import os
class Dead(shots.Browser):
    patience = 0.1
    def __init__(self):
        self._p_read, self._keep = os.pipe(); self._buf = bytearray()
try: Dead()._recv(); print(json.dumps("answered"))
except TimeoutError as e: print(json.dumps(str(e)))`);
  assert.match(said, /has said nothing/);
});

test("a contact sheet holds the whole pack", needsPillow, t => {
  const size = beside(`
files = []
for i in range(5):
    files.append(out / f"{i}.png"); Image.new("RGB", (1400, 960), "white").save(files[-1])
print(json.dumps(list(Image.open(shots.contact(files, out / "contact.png")).size)))`, scratch(t));
  assert.deepEqual(size, [4 * 460, 2 * (330 + 22)]);
});

test("every requested style has its own four enlargements", needsBrowser, t => {
  const dir = scratch(t);
  const r = run(["tools/shots.py", "solar-whorl", "--only", "plate", "--styles", "parchment,ink", "--width", "350", "--out", dir]);
  assert.equal(r.status, 0, r.stderr);
  const pack = JSON.parse(fs.readFileSync(path.join(dir, "pack.json")));
  assert.deepEqual(pack.files.map(f => f.file).sort(), ["parchment", "ink"].flatMap(style =>
    ["", "-nw", "-ne", "-sw", "-se"].map(crop => `solar-whorl-${style}${crop}.png`)).sort());
});

test("the pack follows a journey, and fails on one the sheet does not have", needsBrowser, t => {
  const dir = scratch(t);
  const shoot = (...picks) => run(["tools/shots.py", "pirate-freedom", "--only", "reader", "--contact", "--out", dir, ...picks.flatMap(p => ["--select", p])]);
  const good = shoot("journey=Chris");
  assert.equal(good.status, 0, good.stderr);
  const pack = JSON.parse(fs.readFileSync(path.join(dir, "pack.json")));
  assert.deepEqual(pack.files.map(f => f.traveller), [undefined, "Chris", undefined, "Chris"]);
  assert.deepEqual(pack.files.map(f => f.size), [[1360, 900], [1360, 900], [780, 1688], [780, 1688]]);
  assert.ok(fs.existsSync(path.join(dir, "contact.png")));
  const bad = shoot("journey=Capitan Burt", "nothing=here");
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /has no journey=Capitan Burt\. Near: journey=Capt\. Burt/);
  assert.match(bad.stderr, /nothing=here changed nothing/);
});
