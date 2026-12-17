const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const [board, chronology] = require("./companion")("home-world", "home-world", "home-world-timeline");
const { spec } = board.geography;
const { events, links } = chronology.geography;
const mark = id => spec.find(m=>m.id===id);
const event = id => events.find(e=>e.id===id);

test("One refusal passes through three of the forty-nine numbered Stories", () => {
  const stories=spec.filter(m=>m.id?.startsWith("story-"));
  assert.equal(stories.length,49);
  const narrators=["story-b-","story-n-","story-s-"];
  assert.deepEqual(narrators.map(prefix=>stories.filter(m=>m.id.startsWith(prefix)).length),[23,16,10]);
  assert.equal(stories.filter((m,i)=>i && stories[i-1].at[1]!==m.at[1]).length,17);
  assert.deepEqual(stories.filter(m=>m.shape==="diamond").map(m=>m.id),
    ["story-n-ix","story-s-vii","story-b-xiv"]);
  assert.equal(stories.at(-1).id,"story-b-xxiii");
  assert.equal(event("distress").certainty,"inferred");
  assert.match(event("refusal").note,/six turns each/);
  assert.equal(event("return").date,"Bimala XXIII");
  checkRoute(loadReader(),board,"#home-world?item=story-s-vii","story-s-vii");
});

test("The refused 2,500 and the attempted swap move no gold into the remittance", () => {
  assert.equal(mark("refund").shape,"ring");
  assert.match(mark("refund").note,/3,500.*2,500.*refuses/);
  assert.equal(mark("swap").line,"dashed");
  assert.match(mark("swap").note,/offered Sandip the 6,000 in notes.*never trade places/);
  assert.deepEqual(spec.filter(m=>m.mark==="link" && m.line==="dotted").map(m=>[m.from,m.to]),
    [["spent","suspicion"],["suspicion","inspector"]]);
  assert.equal(event("count").track,"gold");
  assert.equal(event("inspector").track,"notes");
  assert.equal(event("return").track,"gold");
  assert.match(event("return").note,/jewel case/);
  checkRoute(loadReader(),board,"#home-world?item=swap","swap");
});

test("Only after the inspector leaves does Amulya contradict the report of a gang", () => {
  const lines = events.map(e=>Number(e.locator.match(/ll\. (\d+)/)[1]));
  assert.equal(lines.length,36);
  assert.ok(lines.every((n,i)=>!i || n>lines[i-1]));
  const order = ["gang","bundle","swap","inspector","chakna","theory","alone","command","suspicion","return"];
  assert.deepEqual(events.filter(e=>order.includes(e.id)).map(e=>e.id),order);
  assert.match(event("gang").note,/7,500.*Chakua/);
  assert.match(event("chakna").note,/Chakna.*previous evening/);
  assert.match(event("inspector").locator,/7808–7812/);
  assert.match(event("alone").locator,/7855–7865/);
  assert.match(event("alone").note,/after the inspector leaves/);
  for (const id of ["gang","guard","kasim","theory","alone"]) assert.equal(event(id).certainty,"disputed");
  assert.match(event("kasim").locator,/6594–6604/);
  assert.match(event("door").locator,/6531–6546/);
  assert.equal(event("suspicion").certainty,"inferred");
  assert.match(event("wound").note,/does not name that patient/);
  for (const row of [...events,...links,...spec.filter(m=>m.note)]) {
    assert.ok(row.locator && row.refs.includes(0));
    assert.deepEqual(row.books,["The Home and the World"]);
  }
  checkRoute(loadReader(),chronology,"#home-world-timeline?event=alone","alone");
  checkRoute(loadReader(),chronology,"#home-world-timeline?preset=sums","sums");
});
