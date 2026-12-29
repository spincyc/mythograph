// What makes a bloodline pedigree (form === "genealogy") vs. a broader Tier 3
// character-relations & progressions sheet (tier === "relations").
// Life or self passes from one person to another by descent, marriage, adoption,
// succession, copying or possession. Oaths, patronage, faction ties and bonds join
// people cleanly on Tier 3 relations sheets without triggering the blood-only floor.
const LINEAGE = new Set(("marriage liaison breeding incest secret crossworld parent biological adoptive foster secret-parent ancestor kin eugenics " +
  "clone reclone divine composite possession reincarnation identity substitution succession heir memory-transfer blood-imprint creation " +
  "time-loop bootstrap world-split recursive-liaison").split(" "));
const RELATIONS = new Set([...LINEAGE, ..."oath patronage professed bond doppelganger counterpart faction alliance rivalry service mentor progression".split(" ")]);
const FLOOR = 0.6;

// Only explicit bloodline pedigrees ("genealogy" or "genealogy:bands"/"facing"/"fan")
// require the 60% blood/lineage floor; Tier 3 "relations" forms (e.g. "relations",
// "genealogy:relations", "diagram:*") cover oaths, bonds, faction ties & progressions.
function isPedigreeForm(form) {
  const [base, sub] = String(form || "").split(":");
  return base === "genealogy" && sub !== "relations";
}

// unions: [{ kind, partners, children }], ties: [{ kind }]. A couple is one tie and
// so is each child, because each is drawn as one line.
function lineage(unions, ties) {
  let of = 0, passed = 0;
  const company = new Map();
  for (const u of unions) {
    const n = (u.partners > 1 ? 1 : 0) + u.children;
    of += n;
    passed += n;
  }
  for (const { kind } of ties) {
    of++;
    if (LINEAGE.has(kind)) passed++;
    else company.set(kind, (company.get(kind) || 0) + 1);
  }
  return { of, passed, share: of ? passed / of : 0, company };
}

module.exports = { LINEAGE, RELATIONS, FLOOR, isPedigreeForm, lineage };
