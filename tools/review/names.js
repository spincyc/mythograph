// Who did a piece of work, for the checks that ask for two different people.
//
// A part in the work is not a name, and nobody can tell from it who judged whom.
const PARTS = new Set(`author maker builder artist drawer drafter designer judge reader reviewer checker editor critic self me myself anonymous unknown none nobody no one same agent subagent assistant worker lane
  na tbd todo test tree map timeline board sheet picture plate the a an of and for by first second third other another new old`.split(/\s+/));
const split = s => String(s ?? "").normalize("NFKD").toLowerCase().match(/\p{L}+/gu) || [];
/** "Builder-3", "builder 3" and "BUILDER" are one name: a number makes nobody a second person. */
const plainName = s => split(s).join("");
/** Whether a text names a person or a model, and not only what they do here. */
const isName = s => split(s).some(w => !PARTS.has(w));

module.exports = { isName, plainName };
