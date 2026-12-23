// What makes a family tree a family tree. Life or self passes from one person to
// another by descent, marriage, adoption, succession, copying or possession. An
// oath, a debt or a friendship joins two people and passes nothing on.
const LINEAGE = new Set(("marriage liaison breeding incest secret crossworld parent biological adoptive foster secret-parent ancestor kin eugenics " +
  "clone reclone divine composite possession reincarnation identity substitution succession heir memory-transfer blood-imprint creation " +
  "time-loop bootstrap world-split recursive-liaison").split(" "));
const FLOOR = 0.6;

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

module.exports = { LINEAGE, FLOOR, lineage };
