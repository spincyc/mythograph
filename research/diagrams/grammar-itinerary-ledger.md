# When did the traveller stop, and what actually changed hands?

The itinerary uses two independently meaningful axes. The ledger distinguishes an offer, a measured transfer and a later claim. Neither should give a reader a spurious speed or balance.

## Marey space–time itinerary

**Where does elapsed time accumulate while a traveller stays in one place?**

A braid groups people by session. Here each row is a stable place or distance along one ordered itinerary and each line belongs to a traveller. A horizontal segment records a supported stay, even when no new event occurs.

Following Marey’s Paris–Lyon example, put local time on x and stop position on y. With ordinal stops, print the word “sequence” and suppress the speed scale. Different time origins require separate aligned panels with explicit breaks. A sighting is an open sightline ending short of the station row. An uncertain transition gets a broken connector.

Selecting a stop isolates all visits with their local clocks. Brushing an interval highlights dwell lengths, while the map shows only attested locations. The accessible list contains the same order, role and clock origin.

### Reading tests

**Odyssey**  Separate the construction days from the voyage count. The eighteenth-day view of mountains is a sighting. The later address to Nausicaa supplies a retrospective total in a distinct voice. [Homer, Odyssey V](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap05) · [Homer, Odyssey VI](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap06) · [Marey, La méthode graphique](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II)

**Acts**  The port sequence uses Paul’s stored zero-based visit indices 69–72. The three-day stay at Syracusa and the invitation at Puteoli are different kinds of testimony. [Acts 28](https://ebible.org/engDRA/ACT28.htm#V11)

### Invariants

* IDs are unique within each itinerary. Treat a row as an ordered stop key, never a geographic coordinate.
* An end value must be at least the start. Compare times only within the same clock and unit. A new origin requires a visible break.
* A sighting or requested stay adds no arrival or measured stay. Distances and calibrated elapsed observations are required before enabling speed.

**Acceptance test**  Filter to confirmed stays. Syracusa remains for three days. The request at Puteoli and the offshore view of Scheria stay outside that total.

## Resource and consequence ledger

**Does a stated price, reward or condition actually transfer an asset?**

A flow shows connected parties. The ledger retains an ordered history for each asset and maintains independently filterable columns for valuation, custody, entitlement and settlement. A claim against a thing and the thing itself can occupy different rows.

Put events on rows. Print asset, amount, unit, parties and condition in adjacent columns. A closed pair of entries indicates a transfer. Use an open bracket for an outstanding offer, an eye for an observation and a named claim for entitlement. A consequence opens below its triggering entry.

Toggle between observed transfers and all commitments. A balance requires an opening amount and complete postings for the same asset and unit. Otherwise show the evidenced change only. Select a change to find its condition and source.

### Reading tests

**Genesis**  Ephron’s valuation and Abraham’s weighing of silver describe one amount at two stages. The property is secured separately, followed by burial. [Genesis 23](https://ebible.org/engDRA/GEN23.htm#V13)

**Moby-Dick**  Ahab’s first offer, a later observation of the mounted coin and his renewed terms do not establish a payout. The tenfold promise names a conditional distribution. [Melville, ch. 36](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0036) · [Melville, ch. 99](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0099) · [Melville, ch. 133](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0133)

### Invariants

* Only transfer rows create equal and opposite entries in one unit. Never add a valuation to a payment.
* Treat a multiplier as a condition on value, not as observed coin quantity. Keep physical and legal units separate.
* Every predecessor exists and precedes its dependent row. Suppress net holdings when opening balances are unknown.

**Acceptance test**  The Genesis silver outflow totals 400 sicles in the selected passage. The Melville sample has no attested payout. Toggling promises cannot increase observed transfers.

## Encoding and scope

The itinerary uses locally scoped day counts and ordinal stops. The ledger covers the stated passages only. Prices, holdings and promises have distinct units and no modern currency conversion. The [structured companion](grammar-itinerary-ledger.json) includes two [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/json-schema-validation) contracts, example records, locators and checks. Each references its own dossier sources by zero-based index.

* [Homer, Odyssey V](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap05) · primary · Butler, raft construction, voyage and storm
* [Homer, Odyssey VI](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm#chap06) · primary · Butler, Ulysses addresses Nausicaa
* [Acts 28](https://ebible.org/engDRA/ACT28.htm#V11) · primary · Douay-Rheims 1899, 28:11–14
* [Genesis 23](https://ebible.org/engDRA/GEN23.htm#V13) · primary · Douay-Rheims 1899, 23:13–20
* [Melville, ch. 36](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0036) · primary · Moby-Dick, The Quarter-Deck, Ahab’s offer and the mast
* [Melville, ch. 99](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0099) · primary · Moby-Dick, The Doubloon, crew look at the coin
* [Melville, ch. 133](https://www.gutenberg.org/files/2701/2701-h/2701-h.htm#link2HCH0133) · primary · Moby-Dick, The Chase—First Day, first sighting and renewed terms
* [Marey, La méthode graphique](https://fr.wikisource.org/wiki/La_m%C3%A9thode_graphique/II) · primary · 1885 ed., ch. II, fig. 7, Paris–Lyon, after Ibry
