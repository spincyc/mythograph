// Sheet 5: sorcerers-house-letters (Letters, Provenance & Twin-Swap — diagram:board v3)
// Cold-room epistolary plate derived strictly from the 46-unit primary-text extraction
// (Gene Wolfe, The Sorcerer's House, Tor Books, 2010, pp. 9–302).
//   - Header (y=28..154): Title cartouche, open sender/signal key, and 3 reading badges
//   - Tier I (y=166..384): Correspondence comb (L1–L22 & L23–L43 via correspondenceComb)
//     with brass outgoing stems, 14 broken crimson missing-donor notches, and L44 token
//   - Tier II-Left (x=34..678, y=394..646): Tied manuscript bundle, 3 donors, missing cord & back matter
//   - Tier II-Right (x=706..1366, y=394..646): Faceted crystal prism refracting 1 event into 5 splits
//   - Tier III (x=34..1366, y=662..930): Contested Letter 44 split-envelope & cracked wax seal
//     with engraved Fox Sword ken and 6 converging twin-swap evidence threads
"use strict";

const path = require("path");
const { weigh } = require("../../kit/write");
const { correspondenceComb } = require("../../kit/board");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const r1 = (n) => Math.round(n * 10) / 10;

// Sender visual encoding (Mythograph named palette tints only; avoid "ink" on strokes/text for Ink style)
const SENDER_TINT = {
  B: "gold",    // Baxter Dunn (29 outgoing)
  S: "blue",    // Sheldon "Shotgun" Hawes (5 incoming)
  M: "teal",    // Millicent Kay Dunn (3 incoming)
  O: "violet",  // Orizia Pogach (3 incoming)
  D: "green",   // Doris Rose Griffin (2 incoming)
  G: "orange",  // George J. Dunn (1 incoming)
  Q: "rose",    // Contested "George" in Letter 44 (1)
};

const SENDER_NAME = {
  B: "Bax",
  S: "Shell",
  M: "Millie",
  O: "Orizia",
  D: "Doris",
  G: "George",
  Q: "“George”",
};

const RECIPIENT_NAME = {
  B: "Bax",
  S: "Shell",
  M: "Millie",
  O: "Orizia",
  G: "George",
};

// Smooth cubic-Bezier circle using uppercase M/C/Z commands for diagram:board shape marks.
function circlePath(cx, cy, r) {
  const k = r * 0.55228475;
  return [
    `M${r1(cx)} ${r1(cy - r)}`,
    `C${r1(cx + k)} ${r1(cy - r)} ${r1(cx + r)} ${r1(cy - k)} ${r1(cx + r)} ${r1(cy)}`,
    `C${r1(cx + r)} ${r1(cy + k)} ${r1(cx + k)} ${r1(cy + r)} ${r1(cx)} ${r1(cy + r)}`,
    `C${r1(cx - k)} ${r1(cy + r)} ${r1(cx - r)} ${r1(cy + k)} ${r1(cx - r)} ${r1(cy)}`,
    `C${r1(cx - r)} ${r1(cy - k)} ${r1(cx - k)} ${r1(cy - r)} ${r1(cx)} ${r1(cy - r)}Z`,
  ].join("");
}

function diamondPath(cx, cy, rx, ry = rx) {
  return `M${r1(cx)} ${r1(cy - ry)} L${r1(cx + rx)} ${r1(cy)} L${r1(cx)} ${r1(cy + ry)} L${r1(cx - rx)} ${r1(cy)} Z`;
}

// =============================================================================
// SCULPTED VECTOR MOTIFS (pure uppercase M, L, H, V, Q, C, Z paths)
// =============================================================================

// Miniature sealed forwarding envelope in Slot 22 of Spine 2 (x: 1310..1360, y: 285..344)
function forwardEnvelopePath() {
  return "M1310 285 H1360 V323 H1310 Z";
}
function forwardEnvelopeFoldPath() {
  return [
    "M1310 285 L1335 306 L1360 285",
    "M1313 288 L1335 303 L1357 288",
    "M1310 323 L1326 309",
    "M1360 323 L1344 309",
    "M1335 327 V343",
    "M1329 337 L1335 344 L1341 337",
  ].join(" ");
}

// Tier II-Left: Unobstructed sculpted Tied Manuscript Folio Stack centered at (356, 594)
function folioBackSheetPath() {
  return "M328 574 L372 569 L384 579 L388 616 L334 622 Z";
}
function folioMidSheetPath() {
  return "M326 571 L368 571 L380 583 L380 620 L326 620 Z";
}
function folioTwinePath() {
  return [
    // Folded corner + manuscript script lines + tied twine band & bow loops
    "M368 571 V583 H380",
    "M334 582 H361",
    "M334 589 H370",
    "M334 603 H370",
    "M334 611 H364",
    "M324 596 H382",
    "M353 570 V622",
    "M353 596 Q342 587 339 594 Q344 600 353 596",
    "M353 596 Q364 587 367 594 Q362 600 353 596",
    "M353 596 L345 607 M353 596 L361 607",
  ].join(" ");
}

// Tier II-Left: Engraved brass binding buckle gathering the 3 donor lines cleanly at x=348..356
function donorClaspPath() {
  return "M348 505 H356 V547 H348 Z";
}
function donorClaspCapsPath() {
  return "M345 505 H359 M345 547 H359 M352 501 V505 M352 547 V551";
}

// Tier II-Left: Crisp Severed Crimson Missing-Donor Twine Knot centered at (354, 448)
function severedCordSolidEndsPath() {
  return [
    // Closed twine eye-loop + crisp frayed rope strands on both sides of the snap gap
    "M325 448 C325 442 334 442 334 448 C334 454 325 454 325 448 Z",
    "M334 448 H344",
    "M344 448 L348 442 M344 448 L349 448 M344 448 L348 454",
    // Right frayed fibers + arrowhead pointing into Missing donor card
    "M364 448 L360 442 M364 448 L359 448 M364 448 L360 454",
    "M364 448 H374",
    "M393 443 L400 448 L393 453",
    // Open cleft diamond marking the snap gap
    "M354 440 L358 448 L354 456 L350 448 Z",
  ].join(" ");
}
function severedCordDashedSpanPath() {
  return "M318 448 H325 M374 448 H399";
}

// Tier II-Right: Sculpted Faceted Crystal Refracting Prism (x: 766..886, y: 444..612, apex at 824,444)
function prismOuterPath() {
  return "M824 444 L886 588 L824 612 L768 588 Z";
}
function prismLeftLightFacetPath() {
  return "M824 444 L824 568 L768 588 Z";
}
function prismRightGlassFacetPath() {
  return "M824 444 L886 588 L824 568 Z";
}
function prismBaseFacetPath() {
  return "M768 588 L824 568 L886 588 L824 612 Z";
}
function prismCrystalGlintPath() {
  // Crown apex starburst + inner bevel glints on sunlit crystal face
  return [
    "M824 434 V441 M817 439 L821 443 M831 439 L827 443",
    "M807 492 L816 472",
    "M785 554 L795 536",
    "M824 444 V568",
  ].join(" ");
}
function prismIncomingBeamPath() {
  // Single warm-gold incoming event beam striking the left crystal face at (793, 528)
  return "M710 528 H793 M782 522 L793 528 L782 534";
}

// Tier III Centerpiece: Sculpted Split Envelope, Scalloped Crimson Wax Seal & Ancient Fox Sword ken
function envelopeOuterPath() {
  return "M522 690 H878 V880 H522 Z";
}
function envelopeLeftHalfWashPath() {
  return "M522 690 H700 V880 H522 Z";
}
function envelopeRightHalfWashPath() {
  return "M700 690 H878 V880 H700 Z";
}
function envelopeTopFlapPath() {
  return "M522 690 L700 750 L878 690 Z";
}
function envelopeInnerSeamsPath() {
  return [
    // Inner flap bevel stitch
    "M536 696 L700 743 L864 696",
    // Lower envelope corner folds stopping cleanly outside l44 box (548..852, 772..852)
    "M522 880 L546 854",
    "M878 880 L854 854",
    // Delicate twin-split crack above wax seal & beneath l44
    "M700 691 L698 701 L702 709 L700 714",
    "M700 764 L698 768 L700 771",
    "M700 854 L702 867 L700 880",
  ].join(" ");
}

// Scalloped 12-lobe organic crimson wax seal stamp centered at (700, 738), outer r ~ 24
function waxSealOuterPath(cx = 700, cy = 738, r = 24) {
  const lobes = 12;
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2 - Math.PI / 2;
    const am = ((i + 0.5) / lobes) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2 - Math.PI / 2;
    const rOuter = r + (i % 2 === 0 ? 2.6 : 0.9);
    const rDip = r - 2.0;
    const p0 = [r1(cx + Math.cos(a0) * rDip), r1(cy + Math.sin(a0) * rDip)];
    const pm = [r1(cx + Math.cos(am) * rOuter), r1(cy + Math.sin(am) * rOuter)];
    const p1 = [r1(cx + Math.cos(a1) * rDip), r1(cy + Math.sin(a1) * rDip)];
    if (i === 0) pts.push(`M${p0[0]} ${p0[1]}`);
    pts.push(`Q${pm[0]} ${pm[1]} ${p1[0]} ${p1[1]}`);
  }
  pts.push("Z");
  return pts.join(" ");
}

function waxSealFractureAndMonogramPath() {
  // Jagged vertical twin-split crack + crisp engraved vector 'G' (left) and 'B' (right) inside seal (cy=738)
  return [
    "M700 716 L698 727 L702 738 L698 749 L700 760",
    // Vector 'G' at x: 686..694, y: 732..744
    "M694 734 C692 731 686 732 686 738 C686 744 692 745 694 742 V738 H690",
    // Vector 'B' at x: 706..714, y: 732..744
    "M706 732 V744 M706 732 H711 C714 732 714 738 710 738 H706 M710 738 C715 738 715 744 711 744 H706",
  ].join(" ");
}

// Sculpted Miniature Ancient Japanese Fox Sword (Kisho Kurofuji's straight double-edged ken, cy=904)
function foxSwordBodyPath() {
  return [
    // Ring pommel + tapered grip + ornate double-lobed tsuba guard + broad straight double-edged ken blade
    "M556 904",
    "L563 899",
    "C568 896 575 898 576 902",
    "L580 900",
    "L624 899",
    "L627 890",
    "Q633 887 637 894",
    "L639 898",
    "L810 899",
    "Q828 900 844 904",
    "Q828 908 810 909",
    "L639 910",
    "L637 914",
    "Q633 921 627 918",
    "L624 909",
    "L580 908",
    "L576 906",
    "C575 910 568 912 563 909",
    "Z",
  ].join(" ");
}

function foxSwordBevelPath() {
  // Sunlit upper double-edge bevel of the straight ken + pommel jewel lozenge
  return [
    "M640 904 L644 899 L810 900 L840 904 Z",
    "M564 904 L568 901 L572 904 L568 907 Z",
  ].join(" ");
}

function foxSwordEngravingPath() {
  // Central ken ridge spine, fuller lines, hilt diamond tsuka-ito wraps, tsuba vents, and kitsune flame wisps
  return [
    "M639 904 H838",
    "M648 902 H772 M648 906 H772",
    "M585 900 L591 908 M595 900 L601 908 M605 900 L611 908 M615 900 L621 908",
    "M591 900 L585 908 M601 900 L595 908 M611 900 L605 908 M621 900 L615 908",
    "M632 893 V915",
    // Fox-fire flame wisps licking along the ken tip
    "M768 894 Q779 888 788 893",
    "M798 893 Q811 887 823 894",
    "M768 914 Q779 920 788 915",
    "M798 915 Q811 921 823 914",
  ].join(" ");
}

// =============================================================================
// ALL 44 LETTERS (Compiler's reading order, Tor Books 2010 locators & Track B refs)
// =============================================================================
const LETTERS = [
  {
    n: 1, s: "B", r: "S", pp: "9–10", cite: "L01", title: "Your Old Cellmate",
    lenses: ["provenance"],
    note: "Bax writes former cellmate Shell from Room 12 of the Riverman Inn after his fraud prison term, asking for news and hinting at a small touch before taking the house.",
  },
  {
    n: 2, s: "B", r: "G", pp: "11–21", cite: "L02", title: "Your Brother",
    lenses: ["provenance", "splits"],
    note: "Squatting at the vacant Black House, Bax sees Emlyn vanish through a closed window and receives the deed from Martha Murrey. His tactful paper-mail excuse hides a pawned laptop.",
  },
  {
    n: 3, s: "B", r: "S", pp: "23–24", cite: "L03", title: "From One Big House to Another",
    lenses: [],
    note: "Bax reports owning the Black House with running water, broken panes, and shifting extra rooms, quitting his job hunt. He never uses the word haunted that Shell echoes later.",
  },
  {
    n: 4, s: "B", r: "G", pp: "25–29", cite: "L04", title: "Fisherman’s Luck",
    lenses: ["splits"],
    note: "Admitting he pawned his laptop on Broad Street, Bax recovers Emlyn’s dropped triannulus, aligns three fish, fails at angling, accepts a neighbor’s catch, and finds an opal ring inside a catfish.",
  },
  {
    n: 5, s: "B", r: "G", pp: "31–42", cite: "L05", title: "So Many Shades of Black",
    lenses: [],
    note: "A jeweler sees cheap glass until the catfish ring shifts; Doris gives Bax late husband Ted’s wedding band at Lakeshore Inn; Bax frees fox Winkle from an attic cage and notes being identical twins.",
  },
  {
    n: 6, s: "S", r: "B", pp: "43–44", cite: "L06", title: "Fresh Air", incoming: true,
    lenses: ["provenance"],
    note: "First counter-voice: Shell addresses Bax as Prof, hopes for September parole before Halloween, and calls the house haunted despite Letter 3 avoiding that word. Donor is uncredited in Compiler’s Note.",
  },
  {
    n: 7, s: "B", r: "G", pp: "45–50", cite: "L07", title: "Bax Takes a Beating",
    lenses: [],
    note: "Drafted across twenty-four hours: fairy ring, jeweler calling the stone a fire opal, attic treetops, and Ieuan’s brutal assault halted by a vanishing ringed rescuer whom Bax misidentifies.",
  },
  {
    n: 8, s: "B", r: "G", pp: "51–62", cite: "L08", title: "The Good Boy",
    lenses: [],
    note: "Martha tends Bax’s bruises and gets him a phone; exterior count reveals five ground-floor corners; Winkle speaks; Emlyn parleys upstairs, denying his father saved Bax, while Winkle steals the longlight.",
  },
  {
    n: 9, s: "B", r: "G", pp: "63–77", cite: "L09", title: "Sorcery",
    lenses: [],
    note: "Emlyn teaches three-by-three numen and facefox lore; a helical stair behind the pantry reaches Ieuan’s room, Goldwurm’s Spire view, and three gold coins. Retroactively drafted on attic paper before Martha’s dinner.",
  },
  {
    n: 10, s: "B", r: "S", pp: "79–80", cite: "L10", title: "Tough Question", seam: true,
    lenses: ["provenance"],
    note: "Order or censorship seam: Bax asks Shell for a buyer for three attic gold coins while concealing that he already pawned the smallest Corinthian coin at Letter 9’s close.",
  },
  {
    n: 11, s: "B", r: "G", pp: "81–88", cite: "L11", title: "Of Various Women",
    lenses: [],
    note: "During dinner at Martha’s seven miles away, Star Paxton is killed next door; Officer Kate Finn drives Bax home; Bax sinks a severed leg; a midnight lover bursts a cash-stuffed mattress.",
  },
  {
    n: 12, s: "B", r: "G", pp: "89–98", cite: "L12", title: "A Big Deal in Prospect", seam: true,
    lenses: [],
    note: "Time seam opens at full dark yet collapses midday errands into one sitting. Bax sews mattress bills, coerces reporter Cathy Ruth, and learns from Doris he is Alexander Skotos’s missing heir.",
  },
  {
    n: 13, s: "S", r: "B", pp: "99", cite: "L13", title: "Mouthpiece", incoming: true,
    lenses: ["provenance"],
    note: "Shell recommends publicity-hungry attorney Ben Ramsey through car-thief Rick and warns Bax away from women before hearing of the mattress cash. Incoming provenance is omitted from Compiler’s Note.",
  },
  {
    n: 14, s: "B", r: "G", pp: "101–109", cite: "L14", title: "Is It a Ghost?", seam: true,
    lenses: [],
    note: "Frame seam cites ordered suits before morning interruption. Jim Hardaway details the 960-acre Skotos Strip and pistols; a nurse dies; locksmith Les Nilsen opens the garage, exposing a six-wheeled limousine and trunk.",
  },
  {
    n: 15, s: "B", r: "S", pp: "111–112", cite: "L15", title: "Women",
    lenses: ["splits"],
    note: "Answering Letter 13, Bax discusses parole check-ins, compares shrewd tattooed Doris with his small Asian lover, and expresses warm devotion to Shell that clashes with Letter 17’s friendless plea to Millie.",
  },
  {
    n: 16, s: "M", r: "B", pp: "113–115", cite: "L16", title: "Be Careful", incoming: true,
    lenses: ["provenance"],
    note: "Millie reveals George shreds Bax’s letters into greasy trash while she tapes them together, reports Madame Orizia’s real crystal warns of twin peril, and sets up secret afternoon mail.",
  },
  {
    n: 17, s: "B", r: "M", pp: "117–119", cite: "L17", title: "A Tramp",
    lenses: ["splits"],
    note: "Flattering Millie as a friendless man with only one friend, Bax invites George anyway, finds chained dwarf Quorn in Ieuan’s empty room, and evicts limping tramp Nick and his terrier.",
  },
  {
    n: 18, s: "B", r: "M", pp: "121–134", cite: "L18", title: "Lupine",
    lenses: [],
    note: "Bax pays Nick forty dollars to sink a severed head, fails to sell a gold coin in Port Saint Jude, endures warped time down the Skotos Strip, meets Ted’s ghost and Lupine.",
  },
  {
    n: 19, s: "O", r: "B", pp: "135–136", cite: "L19", title: "The Professional", incoming: true,
    lenses: ["provenance"],
    note: "Mrs. O. Pogach diagnoses the house as an occult node, quotes five hundred to five thousand dollars plus travel beyond a hundred miles, and promises imminent astral contact. Donor uncredited.",
  },
  {
    n: 20, s: "B", r: "G", pp: "137–153", cite: "L20", title: "A Very Strange House",
    lenses: [],
    note: "Nick refurnishes the house with a July payment cue clashing against Letter 9’s summer. Winkle and Toby are familiars; a bedroom window opens onto primeval woods with astral Orizia; AQ1313 returns.",
  },
  {
    n: 21, s: "B", r: "S", pp: "155–157", cite: "L21", title: "Who Was He?",
    lenses: ["splits"],
    note: "Parallel to Letter 22: Bax gloats over the gun aimed at George, fakes parole work through A Plus Tutors, asks Shell to investigate Skotos and Mary King, and hides Winker’s fox shape.",
  },
  {
    n: 22, s: "B", r: "M", pp: "159–171", cite: "L22", title: "Silver Bullets",
    lenses: ["splits"],
    note: "Parallel to Letter 21: Emlyn names disguise-master Zwart and admits summoning Lupine; Bax passes Urban Trelawny’s three proofs at 271 Wilson before George bursts in, strikes Officer Finn, and is jailed.",
  },
  {
    n: 23, s: "B", r: "G", pp: "173–196", cite: "L23", title: "Silver Bullets (second)",
    lenses: ["splits"],
    note: "Claiming the Skotos Strip, check, and cased flintlocks, Bax drives a warped lane past Kiki and a roadside double to Lakeshore Inn, confirms silver bullets, and offers to back Finn against George.",
  },
  {
    n: 24, s: "S", r: "B", pp: "197–198", cite: "L24", title: "Never Trust", incoming: true,
    lenses: ["provenance"],
    note: "Shell warns against juggling two women and reports cat burglar Iron Mike was grilled six months earlier by the Greek and a silent torpedo, years after Skotos’s staged funeral. Donor uncredited.",
  },
  {
    n: 25, s: "B", r: "O", pp: "199–200", cite: "L25", title: "The Hitchhiker",
    lenses: ["provenance", "splits"],
    note: "First split of the Lakeshore return night: apologizing for the forest trance, Bax feeds Orizia only vanishing hitchhiker Mary King past a ruined church while omitting wolves, Kiki, and the double.",
  },
  {
    n: 26, s: "B", r: "M", pp: "201–208", cite: "L26", title: "Bax Investigates",
    lenses: ["splits"],
    note: "Second split of the Lakeshore night: Bax tells Millie only of shooting a giant wolf on the rutted road, omits Mary King and silver, and learns at 811 Walnut of Mr. Black.",
  },
  {
    n: 27, s: "B", r: "S", pp: "209–210", cite: "L27", title: "Remember the Pistols?",
    lenses: ["splits"],
    note: "Third split of the Lakeshore night: confirming the Greek match and sending a care package, Bax ducks the two-women warning, calls the wolf ‘the animal’, and begs flintlock combat tips.",
  },
  {
    n: 28, s: "B", r: "G", pp: "211–220", cite: "L28", title: "Cherchez la Femme",
    lenses: ["splits"],
    note: "Sleepless after Garden of Happiness dinner, Bax links Zwart Black and Skotos via Jake Jacobs’s V-stick clues; Toby phones about Les picking the scratching trunk; Winker warns Cathy and Toby vanished.",
  },
  {
    n: 29, s: "O", r: "B", pp: "221–222", cite: "L29", title: "Help Is on the Way", incoming: true,
    lenses: ["provenance"],
    note: "Flying to Medicine Man Hilton, Orizia proposes Bax himself is the occult locus and privately dismisses Millie’s werewolf tale on silver-bullet grounds. Incoming donor is uncredited in Compiler’s Note.",
  },
  {
    n: 30, s: "M", r: "B", pp: "223–224", cite: "L30", title: "Freedom", incoming: true,
    lenses: ["provenance"],
    note: "Millie writes that George made bail at the Hilton, shrewdly catches Orizia’s disbelief in werewolves corroborating Letter 29, and invites Bax to her spare room. Incoming donor is uncredited.",
  },
  {
    n: 31, s: "B", r: "M", pp: "225–233", cite: "L31", title: "Get Out—and Got Out",
    lenses: ["dispute"],
    note: "Descending the cellar cavern, Bax expels Quorn by house ownership, saves Orizia and Cathy, and receives Winker’s Fox Sword. Outside, George frees skeletal Nicholas from the trunk and vanishes indoors.",
  },
  {
    n: 32, s: "S", r: "B", pp: "235–236", cite: "L32", title: "A Request", incoming: true,
    lenses: ["provenance"],
    note: "Shell thanks Bax for the care package, shares Bax’s address with Vicki, reports no fresh lead on the Greek, sends pistol tips, and cryptically asks where the shot went. Donor uncredited.",
  },
  {
    n: 33, s: "M", r: "B", pp: "237–239", cite: "L33", title: "On the Home Front", incoming: true, seam: true,
    lenses: ["provenance"],
    note: "Order seam: replies to Letter 31 days later with a swimsuit photo and Orizia’s Hilton twin mistake, yet the Compiler prints it ahead of Letter 34, written on Letter 31’s own morning.",
  },
  {
    n: 34, s: "B", r: "M", pp: "241–250", cite: "L34", title: "Fox and Wolf", seam: true,
    lenses: ["provenance"],
    note: "Occurs on Letter 31’s morning, days before Letter 33. Library files link Martha, Zwart, and Skotos in GEAS; visiting twin Thelma Naber leads Martha to admit birthing all four boys.",
  },
  {
    n: 35, s: "B", r: "S", pp: "251–253", cite: "L35", title: "The Duelist",
    lenses: [],
    note: "Drafted over two days, Bax clears clogged touchholes, shoots river bottles, checks antique-gun rules with George’s lawyer, schedules a range, and solicits gunfight tricks while offering a GEAS parole letter.",
  },
  {
    n: 36, s: "B", r: "G", pp: "255–260", cite: "L36", title: "Wherever You Are",
    lenses: ["splits"],
    note: "Fourth split of the Lakeshore shooting: Bax admits the wolf reverted to a writhing naked man. Nick feeds a false trough-origin cover story, while Winker slips into the barricaded bedroom.",
  },
  {
    n: 37, s: "G", r: "B", pp: "261–262", cite: "L37", title: "The Challenge", incoming: true,
    lenses: ["provenance", "dispute"],
    note: "Only indisputable letter by George: boasts an unnamed girl showed him an ageless gold realm, notes the butler showed him the pistols, and challenges Bax to a mutual-will duel. Donor uncredited.",
  },
  {
    n: 38, s: "B", r: "M", pp: "263–270", cite: "L38", title: "Manjushri",
    lenses: [],
    note: "Winker guides Bax through the dragon fireplace screen to Musashi and Manjushri, who urges allying with Kate Finn. Bax hires Finn off-duty, triggers George’s re-arrest, and conceals Letter 37.",
  },
  {
    n: 39, s: "S", r: "B", pp: "271–272", cite: "L39", title: "Be Cool", incoming: true,
    lenses: ["provenance"],
    note: "Post-lag reply to Letter 35: Shell recommends shooting first under ten yards in dim light and packing dirt in an enemy’s touchhole, arriving after George’s challenge and re-arrest. Donor uncredited.",
  },
  {
    n: 40, s: "D", r: "B", pp: "273–274", cite: "L40", title: "Dear John", incoming: true,
    lenses: ["provenance"],
    note: "Doris breaks up bluntly, calling Bax crazy like poor Kiki and an ex-con, quits Country Hill for Minneapolis, and leaves Ted’s ring temporarily with Bax. Incoming donor is uncredited.",
  },
  {
    n: 41, s: "B", r: "G", pp: "275–287", cite: "L41", title: "The Riverman", seam: true,
    lenses: ["splits", "dispute"],
    note: "Simultaneous with Letter 42’s PS: Lupine ambushes Bax’s party at the Strip; trunk-locked Nicholas phones mid-battle; the flaming Fox Sword summons Three Rivermen; Old Nick unmasks as Zwart; Martha urges Bax to stay.",
  },
  {
    n: 42, s: "D", r: "B", pp: "289–291", cite: "L42", title: "A Terrible Mistake", incoming: true, seam: true,
    lenses: ["provenance", "splits"],
    note: "Overlaps Letter 41: weeping Ted leaves a wet TAG cloth, reversing Doris’s breakup. Her PS shows Nick, George, Orizia, and Doris trapping Nicholas, refuting Letter 43 while raising a car-trunk puzzle.",
  },
  {
    n: 43, s: "O", r: "B", pp: "293–294", cite: "L43", title: "Final Report", incoming: true,
    lenses: ["provenance", "splits"],
    note: "Addressed to Bax though Compiler’s Note credits only letters from Bax: Orizia falsely claims solo capture of Nicholas, misses all house magic, advises mailing him to a museum, and bills $4,387.76.",
  },
  {
    n: 44, s: "Q", r: "M", pp: "295–297", cite: "L44", title: "Home", contested: true,
    lenses: ["dispute"],
    note: "Signed George after an unnarrated non-duel, yet authorship is disputed: claims Bax entered faerie forever, quits George’s job, assumes Bax’s wealth, Fox Sword, and loyal fox Winkle, and writes in Bax’s scholarly Dickens-and-Grimm voice.",
  },
];

function buildLetterItem(item, ref) {
  const id = `l${String(item.n).padStart(2, "0")}`;
  const pairTag = `${item.s === "Q" ? "?" : item.s}→${item.r}`;
  const compactPages = item.pp.includes("–")
    ? item.pp.replace(/(\d+)–(\d+)/, (_, a, b) => (a.length === 3 && b.length === 3 && a[0] === b[0] ? `${a}–${b.slice(1)}` : `${a}–${b}`))
    : `p.${item.pp}`;

  const citeList = [CITE[item.cite]];
  if (item.incoming) citeList.push(CITE.COMPILER);
  if (item.n === 44) citeList.push(CITE.COMPILER);
  if (item.n === 41 || item.n === 42) citeList.push(CITE.L43);

  const out = {
    id,
    name: item.contested
      ? curly(`Letter 44 · “Home” · Signed George to Millie`)
      : curly(`Letter ${item.n} · ${SENDER_NAME[item.s]} to ${RECIPIENT_NAME[item.r]}`),
    title: `L${item.n}`,
    text: `${pairTag}\n${compactPages}`,
    shape: "page",
    tint: SENDER_TINT[item.s],
    line: item.contested ? "double" : (item.incoming ? "dashed" : "solid"),
    weight: item.contested ? 1.8 : (item.incoming ? 1.35 : 1.05),
    size: 11,
    locator: curly(`Letter ${item.n}, “${item.title},” ${item.pp.includes("–") ? "pp." : "p."} ${item.pp}`),
    note: curly(item.note),
    refs: ref(citeList),
    lens: ["all", "correspondence", ...item.lenses],
  };

  if (item.contested) {
    out.when = { hypothesis: "bax-as-george", tint: "red", line: "dashed", weight: 2.2 };
  } else if (item.seam) {
    out.when = { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 };
  }
  return out;
}

// Emit decorative comb teeth (solid gold stems for Bax outgoing; broken crimson cord notches for 14 incoming)
function buildCombStems(items, box, cardHeight, gap) {
  const [x0, y0, w] = box;
  const n = items.length;
  const step = (w - gap * (n - 1)) / n;
  const cardW = Math.max(14, step);
  const spineY = r1(y0 + cardHeight + 18);
  const yBot = r1(y0 + cardHeight);
  const marks = [];

  // Brass spine endcap finials
  marks.push({
    mark: "shape",
    path: diamondPath(x0 - 4, spineY, 4.2, 4.2),
    fill: "gold",
    tint: "gold",
    line: "solid",
    weight: 1.0,
    lens: ["all", "correspondence"],
  });
  marks.push({
    mark: "shape",
    path: diamondPath(x0 + w + 4, spineY, 4.2, 4.2),
    fill: "gold",
    tint: "gold",
    line: "solid",
    weight: 1.0,
    lens: ["all", "correspondence"],
  });

  const goldStemSegs = [];
  const goldBeads = [];
  const redCordSegs = [];
  const redNotchSegs = [];

  items.forEach((item, idx) => {
    const cx = r1(x0 + idx * (step + gap) + cardW / 2);
    if (item.incoming) {
      // Broken crimson cord stopping short above the spine with a crisp snap-bar + crimson cleft below spine
      redCordSegs.push(`M${cx} ${r1(yBot + 2)} V${r1(spineY - 5)}`);
      redNotchSegs.push(
        `M${r1(cx - 3.5)} ${r1(spineY - 5)} H${r1(cx + 3.5)}`,
        `M${r1(cx - 4.8)} ${r1(spineY + 1.5)} L${cx} ${r1(spineY + 6.5)} L${r1(cx + 4.8)} ${r1(spineY + 1.5)}`,
      );
    } else {
      // Solid brass outgoing comb tooth + bead seated firmly on spine
      goldStemSegs.push(`M${cx} ${r1(yBot + 1)} V${spineY}`);
      goldBeads.push(circlePath(cx, spineY, 2.5));
    }
  });

  if (goldStemSegs.length) {
    marks.push({
      mark: "shape",
      path: goldStemSegs.join(" "),
      tint: "gold",
      line: "solid",
      weight: 1.15,
      lens: ["all", "correspondence"],
    });
  }
  if (goldBeads.length) {
    marks.push({
      mark: "shape",
      path: goldBeads.join(" "),
      fill: "gold",
      tint: "gold",
      line: "solid",
      weight: 0.85,
      lens: ["all", "correspondence"],
    });
  }
  if (redCordSegs.length) {
    marks.push({
      mark: "shape",
      path: redCordSegs.join(" "),
      tint: "red",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "correspondence", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.9 },
    });
  }
  if (redNotchSegs.length) {
    marks.push({
      mark: "shape",
      path: redNotchSegs.join(" "),
      tint: "red",
      line: "solid",
      weight: 1.6,
      lens: ["all", "correspondence", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", weight: 2.1 },
    });
  }
  return marks;
}

function buildLettersBoard(outBase) {
  const dir = resolveSheetDir(IDS.sheets.letters, outBase);
  const st = sourceTable();
  const ref = (list) => st.refs(list);

  // Register all 46 primary-text citations in deterministic reading order.
  const allCiteKeys = [
    ...Array.from({ length: 44 }, (_, i) => `L${String(i + 1).padStart(2, "0")}`),
    "COMPILER",
    "NAMES",
  ];
  for (const key of allCiteKeys) st.add(CITE[key]);

  const spine1Letters = LETTERS.slice(0, 22);   // L01 .. L22
  const spine2Letters = LETTERS.slice(22, 43);  // L23 .. L43
  const letter44 = LETTERS[43];                 // L44 (focal wax-seal tribunal centerpiece)

  const spine1Box = [38, 190, 1324, 78];
  const spine2Box = [38, 282, 1264, 78];
  const combCardH = 54;
  const combGap = 5;

  // Build both correspondence spines with tools/kit/board.js correspondenceComb
  // and replace the kit's default tint: "ink" on the spine rule with "gold" for clean Ink-style rendering.
  const patchCombSpine = (marks) =>
    marks.map((m) =>
      m.mark === "rule"
        ? { ...m, tint: "gold", weight: 1.3, lens: ["all", "correspondence"] }
        : m,
    );

  const spine1Marks = patchCombSpine(
    correspondenceComb({
      box: spine1Box,
      letters: spine1Letters.map((item) => buildLetterItem(item, ref)),
      cardHeight: combCardH,
      gap: combGap,
      defaultTint: "gold",
      gapTint: "red",
    }),
  );

  const spine2Marks = patchCombSpine(
    correspondenceComb({
      box: spine2Box,
      letters: spine2Letters.map((item) => buildLetterItem(item, ref)),
      cardHeight: combCardH,
      gap: combGap,
      defaultTint: "gold",
      gapTint: "red",
    }),
  );

  const spec = [];

  // ===========================================================================
  // LAYER 1: BACKGROUND DIVIDER RULES & SCULPTED MOTIFS (listed before cards!)
  // ===========================================================================
  spec.push(
    // ── Header thin framing rules beside cartouche (cartouche centered at [242, 96]) ──
    { mark: "rule", points: [[456, 48], [902, 48]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[920, 48], [1368, 48]], tint: "rose", line: "solid", weight: 1.1 },

    // ── Tier I flanking section rules ──
    { mark: "rule", points: [[34, 172], [464, 172]], tint: "gold", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[936, 172], [1366, 172]], tint: "gold", line: "solid", weight: 1.0 },

    // ── Tier I comb teeth, brass beads & 14 severed crimson missing-donor notches ──
    ...buildCombStems(spine1Letters, spine1Box, combCardH, combGap),
    ...buildCombStems(spine2Letters, spine2Box, combCardH, combGap),

    // ── Slot 22 of Spine 2: miniature crimson-sealed forwarding token pointing to Tier III L44 ──
    {
      mark: "shape",
      path: forwardEnvelopePath(),
      fill: "paper",
      tint: "rose",
      line: "solid",
      weight: 1.3,
      lens: ["all", "correspondence", "dispute"],
    },
    {
      mark: "shape",
      path: forwardEnvelopeFoldPath(),
      tint: "rose",
      line: "solid",
      weight: 1.0,
      lens: ["all", "correspondence", "dispute"],
    },
    {
      mark: "shape",
      path: circlePath(1335, 306, 4.4),
      fill: "red",
      tint: "rose",
      line: "solid",
      weight: 0.9,
      lens: ["all", "correspondence", "dispute"],
    },

    // ── Tier II-Left divider rule + Brass Donor Clasp + Unobstructed Folio Stack + Severed Twine ──
    { mark: "rule", points: [[34, 404], [678, 404]], tint: "blue", line: "solid", weight: 1.0 },
    {
      mark: "shape",
      path: donorClaspPath(),
      fill: "gold",
      tint: "gold",
      line: "solid",
      weight: 1.0,
      lens: ["all", "provenance"],
    },
    {
      mark: "shape",
      path: donorClaspCapsPath(),
      tint: "gold",
      line: "solid",
      weight: 1.0,
      lens: ["all", "provenance"],
    },
    {
      mark: "shape",
      path: folioBackSheetPath(),
      fill: "gold",
      tint: "blue",
      line: "solid",
      weight: 0.95,
      lens: ["all", "provenance"],
    },
    {
      mark: "shape",
      path: folioMidSheetPath(),
      fill: "paper",
      tint: "blue",
      line: "solid",
      weight: 1.2,
      lens: ["all", "provenance"],
    },
    {
      mark: "shape",
      path: folioTwinePath(),
      tint: "blue",
      line: "solid",
      weight: 0.9,
      lens: ["all", "provenance"],
    },
    {
      mark: "shape",
      path: severedCordDashedSpanPath(),
      tint: "red",
      line: "dashed",
      weight: 1.35,
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.85 },
    },
    {
      mark: "shape",
      path: severedCordSolidEndsPath(),
      tint: "red",
      line: "solid",
      weight: 1.25,
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", weight: 1.85 },
    },

    // ── Tier II-Right divider rule + Sculpted Faceted Crystal Refracting Prism ──
    { mark: "rule", points: [[706, 404], [1366, 404]], tint: "violet", line: "solid", weight: 1.0 },
    {
      mark: "shape",
      path: prismOuterPath(),
      fill: "violet",
      tint: "violet",
      line: "solid",
      weight: 1.5,
      lens: ["all", "splits"],
    },
    {
      mark: "shape",
      path: prismLeftLightFacetPath(),
      fill: "paper",
      tint: "violet",
      line: "solid",
      weight: 1.0,
      lens: ["all", "splits"],
    },
    {
      mark: "shape",
      path: prismRightGlassFacetPath(),
      fill: "violet",
      tint: "violet",
      line: "solid",
      weight: 0.9,
      lens: ["all", "splits"],
    },
    {
      mark: "shape",
      path: prismBaseFacetPath(),
      fill: "gold",
      tint: "violet",
      line: "solid",
      weight: 0.9,
      lens: ["all", "splits"],
    },
    {
      mark: "shape",
      path: prismCrystalGlintPath(),
      tint: "violet",
      line: "solid",
      weight: 0.85,
      lens: ["all", "splits"],
    },
    {
      mark: "shape",
      path: prismIncomingBeamPath(),
      tint: "gold",
      line: "solid",
      weight: 1.85,
      lens: ["all", "splits"],
    },
    // Five color-matched internal refracted rays seamlessly feeding the 5 spectral external arrows
    { mark: "shape", path: "M793 528 L847 496", tint: "gold", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L854 512", tint: "teal", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L860 528", tint: "orange", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L866 544", tint: "red", line: "solid", weight: 1.5, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L873 560", tint: "violet", line: "solid", weight: 1.25, lens: ["all", "splits"] },

    // ── Tier III divider rules + Split Envelope, Cracked Crimson Wax Seal & Fox Sword ken ──
    { mark: "rule", points: [[34, 668], [442, 668]], tint: "rose", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[958, 668], [1366, 668]], tint: "rose", line: "solid", weight: 1.0 },
    // Split envelope base halves (left: orange surface George; right: gold Bax subtext)
    {
      mark: "shape",
      path: envelopeLeftHalfWashPath(),
      fill: "orange",
      tint: "rose",
      line: "none",
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: envelopeRightHalfWashPath(),
      fill: "gold",
      tint: "rose",
      line: "none",
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: envelopeOuterPath(),
      tint: "rose",
      line: "solid",
      weight: 1.55,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", weight: 2.1 },
    },
    // Pointed folded envelope flap (white parchment contrast)
    {
      mark: "shape",
      path: envelopeTopFlapPath(),
      fill: "paper",
      tint: "rose",
      line: "solid",
      weight: 1.25,
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: envelopeInnerSeamsPath(),
      tint: "rose",
      line: "dashed",
      weight: 0.95,
      lens: ["all", "dispute"],
    },
    // Scalloped melted crimson wax seal stamp at flap vertex (700, 738)
    {
      mark: "shape",
      path: waxSealOuterPath(700, 738, 24),
      fill: "red",
      tint: "rose",
      line: "solid",
      weight: 1.45,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", weight: 2.0 },
    },
    {
      mark: "shape",
      path: circlePath(700, 738, 18),
      fill: "paper",
      tint: "rose",
      line: "solid",
      weight: 1.05,
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: circlePath(700, 738, 14.8),
      tint: "rose",
      line: "dotted",
      weight: 0.85,
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: waxSealFractureAndMonogramPath(),
      tint: "red",
      line: "solid",
      weight: 1.35,
      lens: ["all", "dispute"],
    },
    // Sculpted Ancient Japanese Fox Sword (Kisho Kurofuji's ken) anchoring bottom center
    {
      mark: "shape",
      path: foxSwordBodyPath(),
      fill: "gold",
      tint: "rose",
      line: "solid",
      weight: 1.35,
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: foxSwordBevelPath(),
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 0.8,
      lens: ["all", "dispute"],
    },
    {
      mark: "shape",
      path: foxSwordEngravingPath(),
      tint: "rose",
      line: "solid",
      weight: 0.85,
      lens: ["all", "dispute"],
    }
  );

  // ===========================================================================
  // LAYER 2: HEADER DISPLAY BADGES (non-clickable visual legend of the 3 views)
  // ===========================================================================
  spec.push(
    {
      mark: "card",
      box: [920, 60, 142, 58],
      title: curly("Surface text"),
      text: curly("Reformed George"),
      shape: "box",
      tint: "gold",
      weight: 1.2,
      size: 12.5,
      when: { hypothesis: "surface-george", weight: 2.2 },
    },
    {
      mark: "card",
      box: [1072, 60, 142, 58],
      title: curly("Bax as George"),
      text: curly("Six twin-swap clues"),
      shape: "box",
      tint: "rose",
      weight: 1.2,
      size: 12.5,
      when: { hypothesis: "bax-as-george", tint: "red", weight: 2.2 },
    },
    {
      mark: "card",
      box: [1224, 60, 144, 58],
      title: curly("Compiler gaps"),
      text: curly("Dates & donors cut"),
      shape: "box",
      tint: "blue",
      weight: 1.2,
      size: 12.5,
      when: { hypothesis: "compiler-blindspots", tint: "red", weight: 2.2 },
    }
  );

  // ===========================================================================
  // LAYER 3: TIER I — CORRESPONDENCE COMB CARDS (L01..L43 via correspondenceComb)
  // ===========================================================================
  spec.push(...spine1Marks, ...spine2Marks);

  // ===========================================================================
  // LAYER 4: TIER II-LEFT — PROVENANCE DONORS, MISSING CORD & BACK MATTER (6 cards)
  // ===========================================================================
  spec.push(
    // Left column (x=34..294, w=260, h=56, 20px vertical gaps): 3 credited donors
    {
      mark: "card",
      id: "donor-millie",
      name: curly("Millie and George’s papers"),
      box: [34, 420, 260, 56],
      title: curly("Millie and George’s papers"),
      text: curly("Loaned bulk & taped trash (L16, u45)"),
      shape: "page",
      align: "left",
      tint: "teal",
      size: 11,
      locator: curly("Letter 16, p. 114; Compiler’s Note, p. 299"),
      note: curly("Millie salvaged and taped Bax’s shredded letters out of greasy kitchen trash, then loaned the bulk alongside her missing husband George’s papers roughly a decade later."),
      refs: ref([CITE.L16, CITE.COMPILER]),
      lens: ["all", "provenance"],
    },
    {
      mark: "card",
      id: "donor-orizia",
      name: curly("Orizia Pogach donation"),
      box: [34, 496, 260, 56],
      title: curly("Orizia Pogach donation"),
      text: curly("Letters received from Bax (L25; u45)"),
      shape: "page",
      align: "left",
      tint: "violet",
      size: 11,
      locator: curly("Letter 25, pp. 199–200; Compiler’s Note, p. 299"),
      note: curly("Mrs. Orizia Pogach turned over letters she received from Baxter Dunn, accounting for Letter 25 yet never explaining how her three letters to Bax entered the book."),
      refs: ref([CITE.L25, CITE.COMPILER]),
      lens: ["all", "provenance"],
    },
    {
      mark: "card",
      id: "donor-tina",
      name: curly("Tina Hawes Kojac sale"),
      box: [34, 572, 260, 56],
      title: curly("Tina Hawes Kojac sale"),
      text: curly("Sold late Shell’s Bax letters via ad"),
      shape: "page",
      align: "left",
      tint: "blue",
      size: 11,
      locator: curly("Compiler’s Note, p. 299"),
      note: curly("Responding to the Compiler’s advertisement, Tina Hawes Kojac sold the seven letters her late father Sheldon Hawes received from Bax—not the five undated letters Shell wrote."),
      refs: ref([CITE.COMPILER, CITE.L01, CITE.L03, CITE.L10, CITE.L15, CITE.L21, CITE.L27, CITE.L35]),
      lens: ["all", "provenance"],
    },

    // Right column (x=408..678, w=270, h=56..58, 20px vertical gaps): Missing donor + Back matter
    {
      mark: "card",
      id: "gap-incoming",
      name: curly("Missing donor: 14 incoming letters"),
      box: [408, 420, 270, 56],
      title: curly("Missing donor: 14 incoming letters"),
      text: curly("L6, 13, 16, 19, 24, 29–30, 32–33, 37, 39–43"),
      shape: "page",
      align: "left",
      tint: "red",
      line: "dashed",
      weight: 1.4,
      size: 11,
      locator: curly("Compiler’s Note, pp. 299–300"),
      note: curly("No credited donor covers fourteen letters mailed to Bax from Shell, Millie, Orizia, Doris, and George. Likely gathered at the Black House when George managed Bax’s estate."),
      refs: ref([
        CITE.COMPILER, CITE.L06, CITE.L13, CITE.L16, CITE.L19, CITE.L24,
        CITE.L29, CITE.L30, CITE.L32, CITE.L33, CITE.L37, CITE.L39, CITE.L40, CITE.L42, CITE.L43,
      ]),
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "u45-compiler",
      name: curly("Compiler’s Note · Dates stripped"),
      box: [408, 496, 270, 56],
      title: curly("Compiler’s Note · dates stripped"),
      text: curly("Wrong dates cut; logical order; empty locker"),
      shape: "page",
      align: "left",
      tint: "blue",
      line: "solid",
      weight: 1.35,
      size: 11,
      locator: curly("Compiler’s Note, pp. 299–300"),
      note: curly("Strips all dates after finding half of Bax’s wrong, imposing a conjectural order while confirming Riverscene, Black House, Sentinel files, two disappearances, and the empty sword cabinet."),
      refs: ref([CITE.COMPILER, CITE.L44]),
      lens: ["all", "provenance", "dispute"],
      when: { hypothesis: ["bax-as-george", "compiler-blindspots"], tint: "red", line: "dashed", weight: 2.2 },
    },
    {
      mark: "card",
      id: "u46-names",
      name: curly("Significant Names · Split glossary"),
      box: [408, 572, 270, 56],
      title: curly("Significant Names · split glossary"),
      text: curly("Splits Zwart/Nick, Winker/Winkle; omits three"),
      shape: "page",
      align: "left",
      tint: "blue",
      line: "dashed",
      size: 11,
      locator: curly("Significant Names, pp. 301–302"),
      note: curly("Lists thirty-six names with blunt supernatural labels clashing against Compiler’s Note skepticism; splits Zwart from Nick and Winker from Winkle; omits Nicholas, Riverman, Mama, and Nina O’Brien."),
      refs: ref([CITE.NAMES, CITE.COMPILER, CITE.L41]),
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 },
    }
  );

  // ===========================================================================
  // LAYER 5: TIER II-RIGHT — 5 REFRACTED SPLIT-TESTIMONY CARDS (x=958..1366)
  // ===========================================================================
  spec.push(
    {
      mark: "card",
      id: "split-laptop",
      name: curly("Laptop lie · L2 vs. L4"),
      box: [958, 414, 408, 41],
      title: curly("Laptop lie · L2 vs. L4"),
      text: curly("Polite paper-mail pose vs. pawned Broad St. laptop"),
      shape: "round",
      align: "left",
      tint: "gold",
      weight: 1.25,
      size: 11.5,
      locator: curly("Letter 2, p. 11; Letter 4, p. 25"),
      note: curly("In Letter 2 Bax tells George he chose paper mail out of polite tact, then confesses two letters later that he actually pawned his laptop on Broad Street."),
      refs: ref([CITE.L02, CITE.L04]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-friendless",
      name: curly("Friendless pitch · L15 vs. L17"),
      box: [958, 461, 408, 41],
      title: curly("Friendless pitch · L15 vs. L17"),
      text: curly("Loyal devotion to Shell vs. ‘only one friend’ to Millie"),
      shape: "round",
      align: "left",
      tint: "teal",
      weight: 1.25,
      size: 11.5,
      locator: curly("Letter 15, p. 112; Letter 17, p. 119"),
      note: curly("Two letters after swearing warm loyalty to cellmate Shell, Bax flatters Millie as a friendless man claiming only one friend in order to secure her secret alliance."),
      refs: ref([CITE.L15, CITE.L17]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-arrest",
      name: curly("George’s arrest · L21–L28"),
      box: [958, 508, 408, 41],
      title: curly("George’s arrest · L21–L28"),
      text: curly("Gloats to Shell; grieves to Millie; aids police"),
      shape: "round",
      align: "left",
      tint: "orange",
      weight: 1.25,
      size: 11.5,
      locator: curly("Letters 21–23, 28, pp. 155–196, 211–220"),
      note: curly("Bax gloats to Shell over the gun held on George, performs sorrow for Millie, offers to protect Finn and Perrotta against George’s brutality claim, yet promises George help."),
      refs: ref([CITE.L21, CITE.L22, CITE.L23, CITE.L28]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-lakeshore",
      name: curly("Lakeshore four-way split · L23–L36"),
      box: [958, 555, 408, 41],
      title: curly("Lakeshore four-way split · L23–L36"),
      text: curly("Mary King (Orizia) · wolves (Millie) · ‘animal’ (Shell) · man (L36)"),
      shape: "round",
      align: "left",
      tint: "red",
      weight: 1.45,
      size: 11.5,
      locator: curly("Letters 23, 25–27, 36, pp. 173–210, 257–258"),
      note: curly("One drive home from Lakeshore fractures into four mutually tailored versions: vanishing hitchhiker Mary King for Orizia, giant wolves for Millie, a vague animal for Shell, and a reverting naked man in Letter 36."),
      refs: ref([CITE.L23, CITE.L25, CITE.L26, CITE.L27, CITE.L36]),
      lens: ["all", "splits"],
    },
    {
      mark: "card",
      id: "split-vampire",
      name: curly("Nicholas capture · L41–L43"),
      box: [958, 602, 408, 41],
      title: curly("Nicholas capture · L41–L43"),
      text: curly("Trunk phone call & Doris’s PS refute Orizia’s solo bill"),
      shape: "round",
      align: "left",
      tint: "violet",
      weight: 1.25,
      size: 11.5,
      locator: curly("Letters 41–43, pp. 282–294"),
      note: curly("Orizia boasts solo credit for locking the vampire and bills $4,387.76, yet Nicholas’s mid-battle phone call and Doris’s postscript prove Nick, George, Doris, and Orizia cornered him together."),
      refs: ref([CITE.L41, CITE.L42, CITE.L43]),
      lens: ["all", "splits", "provenance"],
    }
  );

  // ===========================================================================
  // LAYER 6: TIER III — FOCAL LETTER 44 CARD & 6 FLANKING TWIN-SWAP CLUES
  // ===========================================================================
  spec.push(
    // Focal contested Letter 44 seated inside sculpted split envelope beneath cracked wax seal
    {
      mark: "card",
      id: "l44",
      name: curly("Letter 44 · “Home” · Signed George to Millie"),
      box: [548, 772, 304, 80],
      title: "L44",
      text: curly("“Home” · Signed George → Millie (pp. 295–297)\nAuthorship disputed: reformed twin or Bax?"),
      shape: "page",
      align: "middle",
      tint: "rose",
      line: "double",
      weight: 1.85,
      size: 13,
      locator: curly(`Letter 44, “${letter44.title},” pp. ${letter44.pp}`),
      note: curly(letter44.note),
      refs: ref([CITE.L44, CITE.COMPILER]),
      lens: ["all", "correspondence", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "dashed", weight: 2.3 },
    },

    // Left Wing (x=34..448, w=414, h=62, gap=14 -> y=702..916, centers 733, 809, 885): Clues 1–3
    {
      mark: "card",
      id: "swap-winkle",
      name: curly("Clue 1 · Winkle’s voluntary attachment"),
      box: [34, 702, 414, 62],
      title: curly("Clue 1 · Winkle’s voluntary attachment"),
      text: curly("Surface: Bax’s pet fox adopts reformed George\nSwap: loyal kitsune follows her true master"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.15,
      size: 11.5,
      locator: curly("Letter 41, pp. 279–286; Letter 44, p. 297"),
      note: curly("Letter 44 says Bax’s sleek red fox voluntarily attached herself to the writer and will roam the lakeside cabin—remarkable for Bax’s devoted kitsune unless Bax wears George’s name."),
      refs: ref([CITE.L44, CITE.L41, CITE.L31]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 },
    },
    {
      mark: "card",
      id: "swap-voice",
      name: curly("Clue 2 · Scholarly Dickens voice"),
      box: [34, 778, 414, 62],
      title: curly("Clue 2 · Scholarly Dickens voice"),
      text: curly("Surface: repentant George reads at the library\nSwap: Mopsa, Dickens, Grimm echo Ph.D. Bax"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.15,
      size: 11.5,
      locator: curly("Letter 44, pp. 295–297; Significant Names, p. 301"),
      note: curly("Though George rarely wrote letters, Letter 44 brims with Mopsa the Fairy, Dickens, Grimm brothers, classical proverbs, and a sly convicted-felon joke echoing scholar Baxter Dunn’s epistolary cadence."),
      refs: ref([CITE.L44, CITE.L37, CITE.NAMES]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 },
    },
    {
      mark: "card",
      id: "swap-sword",
      name: curly("Clue 3 · Fox Sword custody"),
      box: [34, 854, 414, 62],
      title: curly("Clue 3 · Fox Sword custody"),
      text: curly("Surface: parting keepsake gifted by Bax\nSwap: Winker’s ancient ken stays with Bax"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.15,
      size: 11.5,
      locator: curly("Letter 31, p. 229; Letter 44, p. 297"),
      note: curly("Bestowed on Bax by Winker and wielded to summon the Rivermen, the ancient Japanese ken travels home with Letter 44’s writer—described as a keepsake yet never surrendered."),
      refs: ref([CITE.L44, CITE.L31, CITE.L41]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 },
    },

    // Right Wing (x=952..1366, w=414, h=62, gap=14 -> y=702..916, centers 733, 809, 885): Clues 4–6
    {
      mark: "card",
      id: "swap-martha",
      name: curly("Clue 4 · Martha’s mortal-world plea"),
      box: [952, 702, 414, 62],
      title: curly("Clue 4 · Martha’s mortal-world plea"),
      text: curly("Surface: Bax enters faerie right after L41\nSwap: Bax stays seven-plus years as ‘George’"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.15,
      size: 11.5,
      locator: curly("Letter 41, pp. 286–287; Letter 44, pp. 295–296"),
      note: curly("In Letter 41 Martha urges Bax to spend time in the mortal world before joining faerie; living as George past Bax’s seven-year death declaration fulfills her counsel."),
      refs: ref([CITE.L41, CITE.L44, CITE.COMPILER]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 },
    },
    {
      mark: "card",
      id: "swap-resign",
      name: curly("Clue 5 · Immediate job resignation"),
      box: [952, 778, 414, 62],
      title: curly("Clue 5 · Immediate job resignation"),
      text: curly("Surface: rich enough to retire with Millie\nSwap: avoids coworkers spotting an impostor"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.15,
      size: 11.5,
      locator: curly("Letter 44, pp. 295–297"),
      note: curly("Before returning home, the writer mails his corporate resignation, pre-announces a gentler personality to Millie, and exploits George’s first-time offender record to take a thirty-day library sentence."),
      refs: ref([CITE.L44, CITE.L22]),
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 },
    },
    {
      mark: "card",
      id: "swap-locker",
      name: curly("Clue 6 · Empty combination locker"),
      box: [952, 854, 414, 62],
      title: curly("Clue 6 · Empty combination locker"),
      text: curly("Surface: sword lost or stolen years later\nSwap: ‘George’ unlocks cabinet for faerie"),
      shape: "box",
      align: "left",
      tint: "rose",
      line: "dashed",
      weight: 1.15,
      size: 11.5,
      locator: curly("Compiler’s Note, pp. 299–300"),
      note: curly("When George vanishes two years before Compiler’s Note, the basement cabinet with a combination lock holding Kisho Kurofuji’s pre-thirteenth-century ken stands empty with no break-in noted."),
      refs: ref([CITE.COMPILER, CITE.L44]),
      lens: ["all", "dispute", "provenance"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 },
    }
  );

  // ===========================================================================
  // LAYER 7: DIRECTIONAL LINKS (strictly zero crossings, zero IDs to keep 61 lock)
  // ===========================================================================
  spec.push(
    // ── Tier II-Left: 3 donors converge through tied manuscript bundle into Compiler's Note ──
    {
      mark: "link",
      from: "donor-millie",
      to: "u45-compiler",
      via: [[308, 448], [308, 512]],
      bend: "elbow",
      arrow: "end",
      tint: "teal",
      line: "solid",
      weight: 1.3,
      lens: ["all", "provenance"],
    },
    {
      mark: "link",
      from: "donor-orizia",
      to: "u45-compiler",
      bend: "straight",
      arrow: "end",
      tint: "violet",
      line: "solid",
      weight: 1.3,
      lens: ["all", "provenance"],
    },
    {
      mark: "link",
      from: "donor-tina",
      to: "u45-compiler",
      via: [[308, 600], [308, 540]],
      bend: "elbow",
      arrow: "end",
      tint: "blue",
      line: "solid",
      weight: 1.3,
      lens: ["all", "provenance"],
    },
    // Vertical back-matter links (20px open vertical gaps)
    {
      mark: "link",
      from: "u45-compiler",
      to: "gap-incoming",
      bend: "straight",
      arrow: "end",
      tint: "red",
      line: "dashed",
      weight: 1.35,
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.9 },
    },
    {
      mark: "link",
      from: "u45-compiler",
      to: "u46-names",
      bend: "straight",
      arrow: "end",
      tint: "blue",
      line: "dotted",
      weight: 1.35,
      lens: ["all", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.9 },
    },

    // ── Tier II-Right: 5 non-crossing spectral refracted rays from Crystal Prism -> 5 split cards ──
    {
      mark: "link",
      from: [847, 496],
      via: [[932, 434.5]],
      to: "split-laptop",
      bend: "straight",
      arrow: "end",
      tint: "gold",
      line: "solid",
      weight: 1.45,
      lens: ["all", "splits"],
    },
    {
      mark: "link",
      from: [854, 512],
      via: [[932, 481.5]],
      to: "split-friendless",
      bend: "straight",
      arrow: "end",
      tint: "teal",
      line: "solid",
      weight: 1.45,
      lens: ["all", "splits"],
    },
    {
      mark: "link",
      from: [860, 528],
      via: [[932, 528.5]],
      to: "split-arrest",
      bend: "straight",
      arrow: "end",
      tint: "orange",
      line: "solid",
      weight: 1.45,
      lens: ["all", "splits"],
    },
    {
      mark: "link",
      from: [866, 544],
      via: [[932, 575.5]],
      to: "split-lakeshore",
      bend: "straight",
      arrow: "end",
      tint: "red",
      line: "solid",
      weight: 1.7,
      lens: ["all", "splits"],
    },
    {
      mark: "link",
      from: [873, 560],
      via: [[932, 622.5]],
      to: "split-vampire",
      bend: "straight",
      arrow: "end",
      tint: "violet",
      line: "solid",
      weight: 1.45,
      lens: ["all", "splits"],
    },

    // ── Tier III: 6 converging twin-swap evidence threads feeding directly into Letter 44 ──
    {
      mark: "link",
      from: "swap-winkle",
      to: "l44",
      via: [[484, 733], [484, 788]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 },
    },
    {
      mark: "link",
      from: "swap-voice",
      to: "l44",
      via: [[496, 811]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 },
    },
    {
      mark: "link",
      from: "swap-sword",
      to: "l44",
      via: [[484, 885], [484, 836]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 },
    },
    {
      mark: "link",
      from: "swap-martha",
      to: "l44",
      via: [[916, 733], [916, 788]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 },
    },
    {
      mark: "link",
      from: "swap-resign",
      to: "l44",
      via: [[904, 811]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 },
    },
    {
      mark: "link",
      from: "swap-locker",
      to: "l44",
      via: [[916, 885], [916, 836]],
      bend: "elbow",
      arrow: "end",
      tint: "rose",
      line: "dashed",
      weight: 1.4,
      lens: ["all", "dispute"],
      when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 },
    }
  );

  // ===========================================================================
  // LAYER 8: SECTION HEADINGS, CAPTIONS & OPEN HEADER KEY
  // ===========================================================================
  spec.push(
    // Header headings & open 2-column sender/signal key
    {
      mark: "text",
      at: [456, 40],
      text: curly("Board key · senders & dispatch signals"),
      style: "heading",
      anchor: "start",
      size: 11.5,
    },
    {
      mark: "key",
      at: [456, 58],
      columns: 2,
      width: 222,
      size: 11.5,
      items: [
        { text: curly("Bax outgoing (29)"), tint: "gold" },
        { text: curly("Shell incoming (5)"), tint: "blue" },
        { text: curly("Millie incoming (3)"), tint: "teal" },
        { text: curly("Orizia incoming (3)"), tint: "violet" },
        { text: curly("Doris incoming (2)"), tint: "green" },
        { text: curly("George incoming (1)"), tint: "orange" },
        { text: curly("Uncredited incoming (14)"), line: "dashed", tint: "red" },
        { text: curly("Contested Letter 44"), line: "double", tint: "rose" },
      ],
    },
    {
      mark: "text",
      at: [922, 40],
      text: curly("Three readings in View"),
      style: "heading",
      anchor: "start",
      tint: "rose",
      size: 11.5,
    },
    {
      mark: "text",
      at: [1144, 138],
      text: curly("Switch hypotheses in View; Letter 44 stays disputed"),
      style: "caption",
      anchor: "middle",
      tint: "rose",
      size: 11.5,
    },

    // Tier I centered Roman-numeral heading + spine comb legend caption + L44 forward label
    {
      mark: "text",
      at: [700, 176],
      text: curly("I · Letters 1–43 · Compiler’s correspondence comb"),
      style: "heading",
      anchor: "middle",
      tint: "gold",
      size: 12,
    },
    {
      mark: "text",
      at: [1335, 357],
      text: curly("to L44"),
      style: "caption",
      anchor: "middle",
      tint: "rose",
      size: 11,
    },
    {
      mark: "text",
      at: [670, 375],
      text: curly("Brass comb stems: Bax outgoing (29)  ·  Broken crimson notches: uncredited incoming dispatches (14)"),
      style: "caption",
      anchor: "middle",
      size: 11.5,
    },

    // Tier II-Left heading & bundle caption
    {
      mark: "text",
      at: [34, 396],
      text: curly("II · Provenance donors & Compiler’s back matter"),
      style: "heading",
      anchor: "start",
      tint: "blue",
      size: 12,
    },
    {
      mark: "text",
      at: [356, 638],
      text: curly("Loaned bundle"),
      style: "caption",
      anchor: "middle",
      tint: "blue",
      size: 11,
    },
    {
      mark: "text",
      at: [354, 476],
      text: curly("Broken cord"),
      style: "caption",
      anchor: "middle",
      tint: "red",
      size: 11,
    },

    // Tier II-Right heading & prism beam captions
    {
      mark: "text",
      at: [706, 396],
      text: curly("III · Split-testimony refracting prism"),
      style: "heading",
      anchor: "start",
      tint: "violet",
      size: 12,
    },
    {
      mark: "text",
      at: [744, 513],
      text: curly("One event"),
      style: "caption",
      anchor: "middle",
      tint: "gold",
      size: 11,
    },
    {
      mark: "text",
      at: [744, 547],
      text: curly("five accounts"),
      style: "caption",
      anchor: "middle",
      tint: "violet",
      size: 11,
    },
    {
      mark: "text",
      at: [824, 630],
      text: curly("Orizia’s prism"),
      style: "caption",
      anchor: "middle",
      tint: "violet",
      size: 11,
    },

    // Tier III centered heading & split-envelope flank labels
    {
      mark: "text",
      at: [700, 672],
      text: curly("IV · Letter 44 (“Home”) · Six converging twin-swap clues"),
      style: "heading",
      anchor: "middle",
      tint: "rose",
      size: 12,
    },
    {
      mark: "text",
      at: [596, 756],
      text: curly("Surface · George"),
      style: "caption",
      anchor: "middle",
      tint: "orange",
      size: 11,
    },
    {
      mark: "text",
      at: [804, 756],
      text: curly("Subtext · Bax"),
      style: "caption",
      anchor: "middle",
      tint: "gold",
      size: 11,
    }
  );

  // ===========================================================================
  // GEOGRAPHY, PLACES & 4 CURATED BOARD ROUTES (book-01.json)
  // ===========================================================================
  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    edition: curly("Letters 1–44 · Tor, 2010"),
    cartouche: [242, 96],
    subtitle: curly("Provenance, split accounts and Letter 44"),
    note: curly("Maps all forty-four letters of The Sorcerer’s House alongside Compiler’s Note and Significant Names. Tracks how three credited donors leave fourteen incoming letters unaccounted for, refracts Bax’s incompatible accounts across correspondents through a crystal prism, and weighs six converging clues on whether Letter 44’s ‘George’ is reformed George or Bax in disguise. Toggle hypotheses in View to test each reading while keeping Letter 44’s authorship strictly disputed."),
    sources: st.list,
    hypotheses: [
      {
        id: "surface-george",
        group: "reading",
        label: curly("Surface text · Reformed George"),
        default: true,
        locator: curly("Letter 44, pp. 295–297"),
        refs: ref([CITE.L44]),
        note: curly("Reads Letter 44 at face value: George survives the non-duel, takes over Bax’s estate after Bax stays in faerie, and reforms into a gentle husband for Millie."),
      },
      {
        id: "bax-as-george",
        group: "reading",
        label: curly("Subtext · Bax as George"),
        default: false,
        locator: curly("Letter 44, pp. 295–297; Compiler’s Note, pp. 299–300"),
        refs: ref([CITE.L44, CITE.COMPILER, CITE.L41]),
        note: curly("Highlights Letter 44 and all six twin-swap clues (Winkle’s attachment, Fox Sword, Dickens voice, resignation, Martha’s plea, and the empty combination-locked basement cabinet). Disputed subtext."),
      },
      {
        id: "compiler-blindspots",
        group: "reading",
        label: curly("Editorial filter · Compiler gaps"),
        default: false,
        locator: curly("Compiler’s Note, pp. 299–300; Significant Names, pp. 301–302"),
        refs: ref([CITE.COMPILER, CITE.NAMES, CITE.L10, CITE.L33, CITE.L34, CITE.L41, CITE.L42]),
        note: curly("Highlights the fourteen uncredited incoming letters, stripped dates, Significant Names identity splits, and out-of-order or simultaneous dispatches (Letters 10, 12, 14, 33, 34, 41, and 42)."),
      },
    ],
    spec,
    dynamic: {
      defaultMode: "surface-george",
      modes: [
        {
          id: "surface-george",
          label: curly("Surface text · Reformed George"),
          note: curly("Default balanced view showing all forty-four letters, donor records, split accounts, and disputed Letter 44 clues."),
        },
        {
          id: "bax-as-george",
          label: curly("Subtext · Bax as George"),
          note: curly("Emphasizes Letter 44, the empty cabinet in Compiler’s Note, and the six converging twin-swap clues while leaving authorship open."),
        },
        {
          id: "compiler-blindspots",
          label: curly("Editorial filter · Compiler gaps"),
          note: curly("Emphasizes stripped dates, missing incoming-letter donors, Significant Names splits, and sequence seams."),
        },
      ],
      lenses: [
        { id: "all", label: curly("Full board") },
        {
          id: "correspondence",
          label: curly("All 44 letters"),
          note: curly("Isolates all forty-four letters in the Compiler’s reading order, tinted by sender with dashed borders for uncredited incoming dispatches."),
        },
        {
          id: "provenance",
          label: curly("Provenance & back matter"),
          note: curly("Isolates the three credited donors, fourteen uncredited incoming letters, Compiler’s Note, and Significant Names."),
        },
        {
          id: "splits",
          label: curly("Split testimony"),
          note: curly("Isolates Bax’s tailored contradictions across Shell, George, Millie, and Orizia, plus Orizia’s refuted vampire report."),
        },
        {
          id: "dispute",
          label: curly("Letter 44 dispute"),
          note: curly("Isolates Letter 44 and the six converging clues testing reformed George against Bax impersonating his twin."),
        },
      ],
      presets: [
        {
          id: "all-letters",
          label: curly("All 44 letters & clues"),
          lens: "all",
          focusId: "l01",
          note: curly("Full view of all forty-four letters, donor provenance, split testimonies, and Letter 44 tribunal."),
        },
        {
          id: "trace-letter-44",
          label: curly("Trace Letter 44 dispute"),
          lens: "dispute",
          focusId: "l44",
          note: curly("Isolates Letter 44, Compiler’s Note, and all six converging twin-swap clues while keeping the printed George signature disputed."),
        },
        {
          id: "provenance-audit",
          label: curly("Provenance & 14 missing donors"),
          lens: "provenance",
          focusId: "gap-incoming",
          note: curly("Highlights the three credited manuscript donors alongside the fourteen uncredited incoming letters."),
        },
        {
          id: "lakeshore-splits",
          label: curly("Four-way Lakeshore split"),
          lens: "splits",
          focusId: "split-lakeshore",
          note: curly("Compares Bax’s four mutually incompatible versions of his return from Lakeshore Inn."),
        },
        {
          id: "bax-as-george-case",
          label: curly("Subtext · Bax as George"),
          lens: "dispute",
          mode: "bax-as-george",
          hypothesis: "bax-as-george",
          focusId: "l44",
          note: curly("Tests the disputed twin-swap subtext across Letter 44 and all six tribunal clues."),
        },
        {
          id: "compiler-blindspots-view",
          label: curly("Editorial filter · Compiler gaps"),
          lens: "provenance",
          mode: "compiler-blindspots",
          hypothesis: "compiler-blindspots",
          focusId: "u45-compiler",
          note: curly("Exposes stripped dates, sequence seams (L10, L12, L14, L33–34, L41–42), and Significant Names splits."),
        },
      ],
      clickAction: "trace",
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      [curly("Letters 1–43 correspondence comb")]: [28, 164, 1344, 218],
      [curly("Provenance and Compiler’s back matter")]: [28, 390, 658, 256],
      [curly("Split-testimony refracting prism")]: [700, 390, 672, 256],
      [curly("Letter 44 wax-seal tribunal")]: [28, 658, 1344, 274],
    },
  };

  // Build 4 curated step-through board tours in book-01.json (unique prose, Track B cited)
  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const bSrc = sourceTable();
  const buildRoute = (r) => {
    const visits = r.visits.map((v) => {
      const place = cardById.get(v.cardId);
      if (!place) throw new Error(`Unknown letters board cardId in route ${r.name}: ${v.cardId}`);
      return {
        id: v.id,
        place,
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bSrc.refs(v.cites),
      };
    });
    return {
      name: curly(r.name),
      ...(r.major ? { major: true } : {}),
      ...(r.tint ? { tint: r.tint } : {}),
      time: curly(r.time),
      note: curly(r.note),
      refs: bSrc.refs(r.cites),
      stops: visits.map((v) => v.place),
      visits,
    };
  };

  const routes = [
    buildRoute({
      name: "Bax to George: fourteen unanswered letters",
      major: true,
      tint: "#9e7226",
      time: "Letters 2–41 & Compiler’s Note",
      note: "Follows Bax’s one-sided stream of fourteen confessional dispatches to his silent twin, Millie’s rescue of the torn pages from kitchen trash, and George’s lone challenge.",
      cites: [CITE.L02, CITE.L04, CITE.L05, CITE.L09, CITE.L14, CITE.L16, CITE.L20, CITE.L23, CITE.L28, CITE.L36, CITE.L37, CITE.L41, CITE.COMPILER],
      visits: [
        {
          id: "shl-bg/l02",
          cardId: "l02",
          label: "First appeal from the vacant house",
          locator: "Letter 2, pp. 11–21",
          note: "Opening his campaign to win back his estranged twin, Bax describes claiming the Black House and promises to pay back every cent once the property settles.",
          cites: [CITE.L02],
        },
        {
          id: "shl-bg/l04",
          cardId: "l04",
          label: "Confessing the pawned laptop",
          locator: "Letter 4, pp. 25–29",
          note: "Two letters later Bax drops his genteel paper-mail pose, admits hocking his computer on Broad Street, and reports pulling an enchanted ring from a river catfish.",
          cites: [CITE.L04],
        },
        {
          id: "shl-bg/l05",
          cardId: "l05",
          label: "Reminding George of identical faces",
          locator: "Letter 5, pp. 31–42",
          note: "Between freeing the trapped attic fox and meeting Doris at Lakeshore, Bax casually notes how closely the brothers resemble each other—planting the twin motif early.",
          cites: [CITE.L05],
        },
        {
          id: "shl-bg/l09",
          cardId: "l09",
          label: "Attic lessons written into silence",
          locator: "Letter 9, pp. 63–77",
          note: "Still receiving zero replies, Bax fills fourteen pages on Emlyn’s sorcery lessons, the pantry spiral stair, and gold coins discovered inside Ieuan’s chamber.",
          cites: [CITE.L09],
        },
        {
          id: "shl-bg/l14",
          cardId: "l14",
          label: "Boasting of acreage and antique limousine",
          locator: "Letter 14, pp. 101–109",
          note: "Eager to impress his wealthy brother, Bax catalogs the nine-hundred-sixty-acre Skotos Strip, dueling pistols, and the six-wheeled car uncovered behind locked garage doors.",
          cites: [CITE.L14],
        },
        {
          id: "shl-bg/l20",
          cardId: "l20",
          label: "Reporting portals and returning limo",
          locator: "Letter 20, pp. 137–153",
          note: "Even after Millie warns him that George shreds his mail, Bax keeps addressing George directly with tall tales of talking familiars and a bedroom window onto wild woods.",
          cites: [CITE.L20],
        },
        {
          id: "shl-bg/l23",
          cardId: "l23",
          label: "Taunting the jailed twin",
          locator: "Letter 23, pp. 173–196",
          note: "After George strikes Officer Finn at Trelawny’s office, Bax switches tone—mixing smug legal charity with threats to testify for the arresting police officers.",
          cites: [CITE.L23],
        },
        {
          id: "shl-bg/l28",
          cardId: "l28",
          label: "Tracing the house back to Zwart",
          locator: "Letter 28, pp. 211–220",
          note: "Sleepless after questioning Jake Jacobs, Bax links Alexander Skotos to Mr. Black and warns George that their shared enemies have seized Cathy and Toby.",
          cites: [CITE.L28],
        },
        {
          id: "shl-bg/l36",
          cardId: "l36",
          label: "Writing to a fugitive brother",
          locator: "Letter 36, pp. 255–260",
          note: "With George vanished after freeing Nicholas from the limousine trunk, Bax mails a bleak warning into thin air and finally reveals the shot wolf turned human.",
          cites: [CITE.L36],
        },
        {
          id: "shl-bg/l41",
          cardId: "l41",
          label: "Last dispatch before the duel",
          locator: "Letter 41, pp. 275–287",
          note: "Fourteen letters culminate on the Strip as Bax narrates the werewolf ambush, the flaming Fox Sword summoning the Rivermen, and Old Nick unmasking as Zwart.",
          cites: [CITE.L41],
        },
        {
          id: "shl-bg/l37",
          cardId: "l37",
          label: "George’s single undisputed reply",
          locator: "Letter 37, pp. 261–262",
          note: "Only once in the entire correspondence does George unmistakably answer—boasting of an ageless gold realm and proposing a mutual-will pistol duel for total stakes.",
          cites: [CITE.L37],
        },
        {
          id: "shl-bg/millie",
          cardId: "donor-millie",
          label: "Taped out of kitchen garbage",
          locator: "Letter 16, p. 114; Compiler’s Note, p. 299",
          note: "Those fourteen unanswered letters survived only because Millie pulled George’s shredded scraps out of greasy trash, mended them with tape, and later lent the bundle.",
          cites: [CITE.L16, CITE.COMPILER],
        },
        {
          id: "shl-bg/gap",
          cardId: "gap-incoming",
          label: "Fourteen incoming letters without a donor",
          locator: "Compiler’s Note, pp. 299–300",
          note: "While Millie accounts for Bax’s outgoing letters to George, nobody credited in the back matter explains how George’s challenge and thirteen other replies reached print.",
          cites: [CITE.COMPILER, CITE.L37],
        },
      ],
    }),

    buildRoute({
      name: "The GEAS deed and motherhood trail",
      tint: "#2b6c6a",
      time: "Letters 2–41 & Significant Names",
      note: "Traces how a mysterious house deed, a staged billionaire’s death, and newspaper clippings expose Martha Murrey and Zwart Black as the four brothers’ hidden parents.",
      cites: [CITE.L02, CITE.L05, CITE.L11, CITE.L12, CITE.L28, CITE.L34, CITE.L41, CITE.NAMES],
      visits: [
        {
          id: "shl-geas/l02",
          cardId: "l02",
          label: "Martha hands over the deed",
          locator: "Letter 2, pp. 15–19",
          note: "Before Bax has slept two nights on the floorboards, Martha Murrey arrives unannounced with legal title transferring the Black House directly into his name.",
          cites: [CITE.L02],
        },
        {
          id: "shl-geas/l05",
          cardId: "l05",
          label: "Identical brothers and watchful benefactor",
          locator: "Letter 5, pp. 31–42",
          note: "Martha’s brisk solicitude and Bax’s casual mention of twinship seed the puzzle of why a country neighbor insists on sheltering two former orphanage boys.",
          cites: [CITE.L05],
        },
        {
          id: "shl-geas/l11",
          cardId: "l11",
          label: "Seven miles away at Martha’s table",
          locator: "Letter 11, pp. 81–84",
          note: "Hosting Bax for a long country supper gives him an airtight alibi while Star Paxton dies next door—tightening Martha’s quiet protection around him.",
          cites: [CITE.L11],
        },
        {
          id: "shl-geas/l12",
          cardId: "l12",
          label: "Doris names Alexander Skotos",
          locator: "Letter 12, pp. 93–98",
          note: "Over drinks Doris reveals that local gossip identifies Bax as the long-lost heir to reclusive magnate Alexander Skotos’s abandoned fortune and riverbank tract.",
          cites: [CITE.L12],
        },
        {
          id: "shl-geas/l28",
          cardId: "l28",
          label: "Jake Jacobs’s V-stick clue",
          locator: "Letter 28, pp. 212–217",
          note: "Matching Jake Jacobs’s restaurant anecdote with newspaper trivia lets Bax collapse two identities into one: Greek tycoon Skotos and sorcerer Zwart Black share a single face.",
          cites: [CITE.L28],
        },
        {
          id: "shl-geas/l34",
          cardId: "l34",
          label: "Library clippings and Martha’s confession",
          locator: "Letter 34, pp. 241–250",
          note: "Old Sentinel files tie Martha, Zwart, and Skotos together inside GEAS; confronting Martha after meeting her twin Thelma forces the admission that she bore all four sons.",
          cites: [CITE.L34],
        },
        {
          id: "shl-geas/l41",
          cardId: "l41",
          label: "Old Nick unmasked on the Strip",
          locator: "Letter 41, pp. 283–287",
          note: "Amid the Three Rivermen’s storm, limping handyman Nick drops his mortal disguise as Zwart Black, while Martha begs Bax to linger among mortals before entering faerie.",
          cites: [CITE.L41],
        },
        {
          id: "shl-geas/u46",
          cardId: "u46-names",
          label: "A glossary that splits father from tramp",
          locator: "Significant Names, pp. 301–302",
          note: "Even after Letter 41 reveals the bloodline, the back-matter glossary still files Zwart separately from Nick and drops Mama altogether—highlighting the editor’s fractured grasp.",
          cites: [CITE.NAMES, CITE.L41],
        },
      ],
    }),

    buildRoute({
      name: "The four-way Lakeshore split",
      tint: "#9a2d22",
      time: "Letters 23–36",
      note: "Compares how a single uncanny drive home from Lakeshore Inn splits into four mutually incompatible narratives tailored to each recipient’s credulity.",
      cites: [CITE.L23, CITE.L25, CITE.L26, CITE.L27, CITE.L36],
      visits: [
        {
          id: "shl-lk/l23",
          cardId: "l23",
          label: "Outward drive and cased flintlocks",
          locator: "Letter 23, pp. 173–196",
          note: "Armed with Skotos’s antique pistols and silver bullets, Bax takes the warped lane past Kiki and a roadside double to reach Lakeshore Inn before turning back.",
          cites: [CITE.L23],
        },
        {
          id: "shl-lk/l25",
          cardId: "l25",
          label: "Ghost hitchhiker for Orizia",
          locator: "Letter 25, pp. 199–200",
          note: "Writing to an occultist, Bax serves up a textbook phantom—Mary King vanishing beside a ruined church—while stripping out gunfire, giant wolves, and silver shot.",
          cites: [CITE.L25],
        },
        {
          id: "shl-lk/l26",
          cardId: "l26",
          label: "Giant wolf attack for Millie",
          locator: "Letter 26, pp. 201–208",
          note: "To his sister-in-law Bax drops Mary King completely, describing instead an ambush by a colossal wolf on the rutted back road without mentioning silver bullets.",
          cites: [CITE.L26],
        },
        {
          id: "shl-lk/l27",
          cardId: "l27",
          label: "Vague beast and gun tips for Shell",
          locator: "Letter 27, pp. 209–210",
          note: "To a tough ex-cellmate Bax trims the monster down to a clipped phrase—calling it only ‘the animal’—and pivots straight into asking for practical flintlock tactics.",
          cites: [CITE.L27],
        },
        {
          id: "shl-lk/l36",
          cardId: "l36",
          label: "Writhing naked man confessed to George",
          locator: "Letter 36, pp. 255–260",
          note: "Only nine letters later does Bax drop the fourth veil, admitting to George that the wounded wolf collapsed into a naked man writhing beside the lane.",
          cites: [CITE.L36],
        },
        {
          id: "shl-lk/prism",
          cardId: "split-lakeshore",
          label: "Four versions held side by side",
          locator: "Letters 23, 25–27, 36",
          note: "Laid together, the four tailored dispatches expose Bax’s deepest habit: measuring every correspondent’s threshold for disbelief and reshaping each event to fit.",
          cites: [CITE.L23, CITE.L25, CITE.L26, CITE.L27, CITE.L36],
        },
      ],
    }),

    buildRoute({
      name: "The Letter 44 twin-swap case",
      tint: "#8e3156",
      time: "Letters 41, 44 & Compiler’s Note",
      note: "Examines six converging clues testing whether the reformed ‘George’ writing Letter 44 is genuinely George Dunn or Baxter Dunn wearing his twin’s life.",
      cites: [CITE.L22, CITE.L31, CITE.L37, CITE.L41, CITE.L44, CITE.COMPILER, CITE.NAMES],
      visits: [
        {
          id: "shl-swap/l41",
          cardId: "l41",
          label: "Last letter in Bax’s own name",
          locator: "Letter 41, pp. 275–287",
          note: "Bax closes his final signed dispatch facing George’s duel with Winkle at his heels, the Fox Sword in hand, and Martha’s counsel ringing in his ears.",
          cites: [CITE.L41],
        },
        {
          id: "shl-swap/l44",
          cardId: "l44",
          label: "The contested signature “Home”",
          locator: "Letter 44, pp. 295–297",
          note: "Skipping the duel altogether, a letter signed George announces Bax vanished into faerie forever while adopting Bax’s estate, gentler temper, and literary poise.",
          cites: [CITE.L44],
        },
        {
          id: "shl-swap/winkle",
          cardId: "swap-winkle",
          label: "Clue 1: Winkle’s quiet allegiance",
          locator: "Letter 41, pp. 279–286; Letter 44, p. 297",
          note: "A kitsune sworn to Bax’s defense supposedly walks away from her own master to settle peacefully with George—unless she never changed masters at all.",
          cites: [CITE.L41, CITE.L44],
        },
        {
          id: "shl-swap/voice",
          cardId: "swap-voice",
          label: "Clue 2: Bax’s bookish cadence",
          locator: "Letter 44, pp. 295–297; Letter 37, pp. 261–262",
          note: "Where George’s terse Letter 37 blusters, Letter 44 glides through Mopsa the Fairy, Dickens, Grimm tales, and a sly ex-con quip matching Doctor Baxter Dunn’s voice.",
          cites: [CITE.L44, CITE.L37, CITE.NAMES],
        },
        {
          id: "shl-swap/sword",
          cardId: "swap-sword",
          label: "Clue 3: Keeping Winker’s ancient ken",
          locator: "Letter 31, p. 229; Letter 44, p. 297",
          note: "The priceless Japanese blade Winker entrusted specifically to Bax rides home with Letter 44’s author, lightly passed off as a brotherly parting souvenir.",
          cites: [CITE.L31, CITE.L44],
        },
        {
          id: "shl-swap/martha",
          cardId: "swap-martha",
          label: "Clue 4: Fulfilling Martha’s mortal delay",
          locator: "Letter 41, pp. 286–287; Letter 44, pp. 295–296",
          note: "Waiting roughly eight years before vanishing matches Martha’s plea that Bax enjoy ordinary mortal years first—outlasting his own seven-year legal death declaration.",
          cites: [CITE.L41, CITE.L44, CITE.COMPILER],
        },
        {
          id: "shl-swap/resign",
          cardId: "swap-resign",
          label: "Clue 5: Quitting George’s office sight unseen",
          locator: "Letter 44, pp. 295–297",
          note: "Mailing a corporate resignation before ever returning prevents longtime colleagues from catching gaps in workplace memory, while priming Millie to expect a kinder husband.",
          cites: [CITE.L44, CITE.L22],
        },
        {
          id: "shl-swap/locker",
          cardId: "swap-locker",
          label: "Clue 6: Unlocked cabinet years later",
          locator: "Compiler’s Note, pp. 299–300",
          note: "When ‘George’ finally disappears two years before publication, the combination-locked basement locker stands intact yet stripped of Kisho Kurofuji’s ancient blade.",
          cites: [CITE.COMPILER, CITE.L44],
        },
        {
          id: "shl-swap/compiler",
          cardId: "u45-compiler",
          label: "The Compiler’s final open silence",
          locator: "Compiler’s Note, pp. 299–300",
          note: "Reporting both vanishings and the empty sword cabinet without drawing the swap inference, the Compiler leaves readers holding an unbroken case—yet never settles the signature.",
          cites: [CITE.COMPILER, CITE.L44],
        },
      ],
    }),
  ];

  const book = {
    title: TITLE,
    series: TITLE,
    limits: curly("Indexes all forty-four undated letters, Compiler’s Note, and Significant Names from Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), preserving Letter 44’s printed signature as disputed."),
    sources: bSrc.list,
    routes,
  };

  const map = {
    version: 1,
    id: IDS.sheets.letters,
    name: curly("Letters, Provenance & Twin-Swap"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    companion: "sorcerers-house",
    layout: "dense",
    preview: [22, 22, 1356, 916],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  // Sanity guard: verify exact 61 canonical IDS.letterItems coverage
  const emittedIds = new Set(spec.filter((m) => m.id).map((m) => m.id));
  const missing = IDS.letterItems.filter((id) => !emittedIds.has(id));
  const extra = [...emittedIds].filter((id) => !IDS.letterItems.includes(id));
  if (missing.length || extra.length) {
    throw new Error(`Canonical letterItems mismatch: missing=[${missing}] extra=[${extra}]`);
  }

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) {
  const res = buildLettersBoard(process.argv[2]);
  console.log(`sorcerers-house-letters: ${Math.round(res.bytes / 1024)} KiB / ${res.limit / 1024} KiB`);
}

module.exports = { buildLettersBoard };
