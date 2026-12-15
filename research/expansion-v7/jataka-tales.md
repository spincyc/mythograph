# Jātaka Tales | A road can turn back between births

[Evidence and Python replay](jataka-tales.json)

In the first caravan story the wise merchant insists on keeping his water. In the next story the future Buddha orders water thrown away. To understand the difference, follow the carts back to yesterday’s camp and watch who actually finds the water.

## Reading limits

Four numbered stories in the English first volume translated by T. W. Rhys Davids from the Pāli edition of V. Fausböll. Verify the title leaf at L36–64. The digital catalogue also credits Childers. No Pāli collation or claim to cover the entire collection.

* [**J**](https://www.gutenberg.org/cache/epub/51880/pg51880.txt) · Buddhist Birth Stories, or, Jātaka Tales · volume I, London, Trübner, 1880. [Catalogue](https://www.gutenberg.org/ebooks/51880) · Public domain in the US per Gutenberg.
* [**X**](https://www.gutenberg.org/ebooks/34889) · Gutenberg 34889 · Reminiscences of the Old 4th Michigan Infantry. Rejected catalogue match. No narrative evidence used.

[Gutenberg 34889](https://www.gutenberg.org/ebooks/34889) is an unrelated Michigan infantry narrative. Use [51880](https://www.gutenberg.org/ebooks/51880) for these four stories. The primary label identifies what this English book says. The identifications are internal claims in a religious narrative. Never convert them to verified historical identities or calendar dates.

## One person, several roles

In No. 2 the monk who has abandoned his efforts hears about an earlier self who persisted. The closing identification locates him in the page who broke the rock. A visualization following only the caravan leader would miss the link that makes the story a response to this listener.

In No. 3 the discouraged monk hears a warning drawn from the disappointed merchant. The story identifies that merchant as Devadatta. A comparison in a sermon and an explicit identification deserve distinct marks. The closing list in No. 20 gives Devadatta yet another role, the water demon. It never turns the pond into an intermediate stop on the road to Andhapura.

### Anchor list

Key | Source and location | Evidence | Reading
---|---|---|---
friends | J · 1 · L7502–7518 | primary | A merchant brings his friends to the Teacher near Sāvatthi.
split | J · 1 · L7649–7665 | primary | Two merchants prepare caravans. The wise merchant anticipates supply difficulties.
discard | J · 1 · L7756–7769 | primary | The first merchant discards water and the party perishes.
retain | J · 1 · L7772–7796 | primary | The second merchant leaves later and refuses to throw away his supply.
mart | J · 1 · L7855–7867 | primary | After finding the first caravan the party reaches market and returns home.
one | J · 1 · L7894–7897 | primary | The two merchants are identified with the Teacher and Devadatta respectively.
monk | J · 2 · L7917–7931 | primary | A monk abandons his efforts in the forest and returns.
loop | J · 2 · L7999–8015 | primary | Water is discarded. The pilot sleeps and the carts reach the same camp again.
spring | J · 2 · L8017–8042 | primary | Grass suggests water. The page breaks through rock and the party can continue.
two | J · 2 · L8054–8062 | primary | The page is the discouraged monk. The Teacher was the leader.
lesson | J · 3 · L8077–8089 | primary | The Teacher warns a monk against regret like the trader’s.
cross | J · 3 · L8093–8100 | primary | Two dealers cross and divide the streets between them.
boat | J · 3 · L8153–8165 | primary | The dealer gives the boatman his remaining eight pennies.
three | J · 3 · L8204–8206 | primary | The closing formula pairs the dealers with the Teacher and Devadatta.
canes | J · 20 · L10420–10433 | primary | Monks ask why the canes near the lake are hollow.
pond | J · 20 · L10437–10452 | primary | The troop waits beside the pond. A demon lives in the water.
drink | J · 20 · L10536–10544 | primary | The monkeys drink through canes from the bank and go back to the forest.
twenty | J · 20 · L10548–10553 | primary | The monkey king is the Teacher. The demon is Devadatta.

**Disputed reading.** Is the monk in No. 3 the disappointed merchant reborn? The comparison in the opening and the naming at the close do different work. Only the latter supplies a rebirth edge.

## Three proposed plates

1. **Water on the road** (itinerary). Separate the two caravans of No. 1 from the loop of No. 2. The pond has a bank stop only.
2. **Return to the question** (timeline). Use a strip per story. Step into the earlier birth and then return to the sermon. Do not interpolate years between lives.
3. **Who was whom?** (matrix). Use separate rows for each past role. Enable a cell only on reaching the closing identification.

## Replay

From the repository root, run the embedded Python in a trusted checkout.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v7/jataka-tales.json"))["selfCheck"])'
```

The offline control checks the recorded evidence, joins and narrative constraints, then rejects 12 altered inputs. The digest checks for drift after the content tests. A digest failure alone cannot count as a rejected mutation. Gutenberg line ranges count from one including the header and blanks. To check the source bytes and each passage, set MYTHOGRAPH_TEXTS to a directory containing pg51880.txt. The file digest uses the original bytes. Passage digests use UTF-8 lines joined by LF with no final separator.
