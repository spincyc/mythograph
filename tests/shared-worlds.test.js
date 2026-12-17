const assert = require("node:assert/strict");
const { describe, test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const companion = require("./companion");

// These are separate books. A shared publisher or a second appearance in an
// anthology does not put all the protagonists on a single diagram.
function reading(title, suffix, target, insight, check) {
  describe(title, () => {
    const [world] = companion("shared-worlds", "shared-worlds" + suffix);
    const g = world.geography;
    test(insight, () => {
      assert.deepEqual(world.books.map(b => b.title), [title]);
      const reader = loadReader();
      checkRoute(reader, world, "#" + world.id + "?item=" + target, target);
      const geometry = diagram.prepare(g, {});
      diagram.buildScene({}, g, geometry, world, { dynamicView: {} });
      const claims = g.spec.filter(m => m.note);
      assert.ok(claims.length >= 5);
      for (const mark of claims) {
        const hit = geometry.hitById.get(mark.id);
        assert.ok(hit, mark.id);
        assert.equal(hit.locator, mark.locator);
        assert.ok(mark.refs.every(n => g.sources[n]));
      }
      check(id => claims.find(m => m.id === id), claims);
    });
  });
}

reading("Feast and Famine", "", "arms", "Care is story seven and item eight. The chairlift is a promise.", (find, rows) => {
  assert.equal(rows.filter(r => r.id.startsWith("story-")).length, 10);
  assert.equal(find("story-7").title, "Care");
  assert.match(find("story-7").locator, /contents 8/);
  assert.match(find("arms").note, /carry him/);
  assert.match(find("chairlift").note, /before any installation/);
  assert.equal(find("story-10").name, "The Sun in the Morning");
});

reading("The Bloody Deluge", "-deluge", "wheel", "Teacher and protector point in opposite directions.", find => {
  assert.deepEqual([find("teacher").from, find("teacher").to], ["emil", "katy"]);
  assert.ok(find("guide").from[0] < find("guide").to[0]);
  assert.equal(find("guide").line, "dashed");
  assert.match(find("sleep").locator, /Wrocław/);
  assert.match(find("table").locator, /PT321–322/);
  assert.match(find("return").note, /unconfirmed/);
});

reading("Belts and Bracers", "-belts", "plural", "The heading settles the spelling. Two goes back to the shop.", find => {
  assert.equal(find("plural").title, "Belts and Bracers");
  assert.equal(find("variant").title, "Belt and Bracers");
  assert.equal(find("riverport").title, "Cinquetann Riverport");
  assert.match(find("riverport").note, /Twenty days earlier in Cherivell/);
});

reading("Even in the Cannon’s Mouth", "-cannon", "help", "Milan is only planned. Two swords fare differently in the wreck.", find => {
  assert.equal(find("milan").shape, "ring");
  assert.equal(find("appeal").line, "dotted");
  assert.match(find("shore").locator, /Act I/);
  assert.match(find("lost").note, /lost to the sea/);
  assert.match(find("help").note, /still has his sword/);
});

reading("Redemption’s Blade", "-blade", "skull", "The dragon’s skull shelters a promise the sword cannot fulfil.", find => {
  assert.match(find("skull").note, /roof/);
  assert.match(find("pledge").note, /Amkulyah/);
  assert.match(find("sword").note, /cannot heal/);
  assert.match(find("battle").note, /another six years/);
});

reading("Raised in Darkness", "-darkness", "clue", "A delayed warning brings a rapid response.", find => {
  assert.match(find("first").locator, /interrogation session one/);
  assert.match(find("clue").locator, /investigatory stage/);
  assert.match(find("delay").note, /more than a year/);
  assert.match(find("dispatch").note, /Within hours/);
});

reading("Day of Ascension", "-ascension", "lifespan", "Tan’s three projections share a scale but concern different quantities.", find => {
  const endpoints = ["durability", "speed", "lifespan"].map(id => {
    const x = find(id).path.match(/(?:M|L)([0-9]+)/g).map(s => Number(s.slice(1)));
    return x.find(n => n !== 1000) - 1000;
  });
  assert.deepEqual(endpoints.map(d => d / 42), [2, 4, -11]);
  assert.match(find("lifespan").note, /estimated/);
  assert.match(find("davien").locator, /Chapter 2/);
});

reading("The Long and Hungry Road", "-road", "world", "Bartilam wakes to the same arrival that promises the fleet food.", find => {
  assert.match(find("world").note, /twelve billion/);
  assert.match(find("first").note, /before the Navy/);
  assert.match(find("prayer").locator, /hive tenements/);
  assert.equal(find("call").line, "dotted");
});

reading("On the Shoulders of Giants", "-giants", "balance", "Slobda keeps the rail steady as Rosforth looks over the armies.", find => {
  assert.match(find("balance").note, /bends her knees/);
  assert.match(find("shot").note, /both sides/);
  assert.match(find("shield").note, /obscured/);
});

reading("Starseer’s Ruin", "-ruin", "lightning", "Vael recalls orruks but fights a rat without his hammer.", find => {
  assert.match(find("orruks").note, /remembers/);
  assert.match(find("dead").note, /Nagash/);
  assert.match(find("hands").note, /first rat/);
  assert.match(find("lightning").note, /no measured time/);
});

reading("The Private Life of Elder Things", "-donald", "letters", "Donald writes after the date given at Hull.", (find, rows) => {
  assert.ok(rows.every(row => row.locator.startsWith("Donald · ")));
  assert.equal(find("absence").title, "Missing three years");
  assert.match(find("letters").note, /five letters with specimens since that disappearance/);
  assert.match(find("fish").note, /species and origin open/);
  assert.match(find("demands").note, /interrogator to pass them on/);
  assert.match(find("warning").note, /responsibility for the wave unproved/);
});

reading("Written in Stars", "-stars", "summons", "The chamber is new to Irixi and the prophecy remains unfinished.", find => {
  assert.match(find("garden").note, /imagine a life/);
  assert.match(find("choice").note, /reconsidering Irixi/);
  assert.match(find("summons").note, /never seen inside/);
  assert.match(find("throne").note, /above a circular mirror/);
  assert.match(find("walls").note, /Centuries of work still lie ahead/);
});

reading("Web of Ruin", "-web", "reach", "Vexen cannot command the brood when he claims the title.", find => {
  assert.match(find("cloak").note, /Oruthir’s cloak/);
  assert.match(find("reach").note, /lacks the power/);
  assert.match(find("gifts").note, /doubting/);
  assert.match(find("test").note, /favour must be earned/);
  assert.match(find("claim").note, /before the band answers/);
});
