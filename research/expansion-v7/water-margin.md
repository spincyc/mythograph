# Water Margin | When does a visitor become a member?

[Evidence and Python replay](water-margin.json)

On his first visit Song Jiang insists on leaving. On his return, he refuses the first chair. By the time the inscription is read, his name heads the list. A single badge saying “joined” would hide both refusals.

## Reading limits

Direct Chinese passages and roster from Gutenberg 23863, attributed there to Shi Nai’an. This witness has a prologue and seventy numbered chapters. No English translation, other recension or real road survey has been collated.

* [**W**](https://www.gutenberg.org/cache/epub/23863/pg23863.txt) · 水滸傳 · Chinese text, 楔子 at L37, first chapter at L244, last at L16635. [Catalogue](https://www.gutenberg.org/ebooks/23863) · Public domain in the US per Gutenberg.

Bind the ranking episode to chapter 70 of this witness. Compare the stone and dream before trying to align other chapter systems. The 108 strings in the register preserve the star name and the rest of each entry together with the source line. They are indexed left to right within each transcription line. A label may include both a sobriquet and a personal name. Never split it by assuming every name has two characters.

## Three approaches to Liangshan

Lin Chong passes through Wild Boar Forest under guard. Lu Zhishen goes only part of the way with him. Even after Chai Jin recommends the Shandong marsh, Lin still needs a boat and an introduction. Zhu Gui brings him to the same landing later used by the returning party.

For Song Jiang keep the visit before the journey to Jiangzhou distinct from the later welcome. A second, independent circuit opens in chapter 60. Wu Yong and Li Kui go to the northern capital, identified here with Daming in Hebei. Lu Junyi’s proposed destination in Shandong is Tai’an. The road takes him past the marsh and he arrives in the hall as a captive. Keep Tai’an on the proposal layer.

“Hebei” and “Shandong” mark regions named in the text. Neither supplies present-day borders. Dongjing, the eastern capital, and the northern capital require edition-local identifiers. Leave the forest and marsh landing unscaled. Select rank 2 to follow Lu from the road to his dream, or rank 6 to recover Lin’s much earlier arrival.

### Anchor list

Key | Source and location | Evidence | Reading
---|---|---|---
exile | W · 7 · L1923–1926 | primary | Lin’s letter of divorce identifies him and gives Cangzhou as his destination under sentence.
wood | W · 7 · L1998–2004 | primary | The narrator places the forest on the Dongjing–Cangzhou road.
part | W · 8 · L2068–2074 | primary | Lu parts from Lin before the city. The narrator gives seventy li remaining.
camp | W · 8 · L2185–2193 | primary | Chai sends letters. The escort delivers Lin to the city.
advice | W · 10 · L2453–2462 | primary | Chai recommends Liangshan in the water country of Shandong.
landing | W · 10 · L2521–2537 | primary | Zhu Gui brings Lin by boat and introduces him before Wang Lun.
visit | W · 35 · L8358–8385 | primary | Song insists on continuing to Jiangzhou and takes leave of his hosts.
river | W · 36 · L8692–8708 | primary | Song and his escorts go by boat and reach Jiangzhou.
return | W · 40 · L9780–9795 | primary | Song invites four more men to join them. The parties reach the beach and ascend.
chairs | W · 40 · L9795–9804 | primary | Chao takes the first chair and Song the second. Veterans and new arrivals sit apart.
mission | W · 60 · L14411–14421 | primary | Wu proposes recruiting Lu. Li offers to accompany Wu.
capital | W · 60 · L14438–14449 | primary | The disguised pair approach the gate in Hebei.
warning | W · 60 · L14522–14528 | primary | Yan warns that the way to Tai’an passes Liangshan.
road | W · 60 · L14561–14585 | primary | Lu presses on past the warning.
guest | W · 61 · L14672–14682 | primary | Lu calls himself a captive even as Song kneels to greet him.
copy | W · 70 · L16669–16682 | primary | The Daoist interprets the stone and Xiao copies the writing. The faces have 36 and 72 rows.
stone | W · 70 · L16684–16792 | primary | Song heads the first face and Lu follows. Lin ranks sixth.
memorial | W · 70 · L16794–16804 | primary | Song confirms the order. A memorial tablet for Chao belongs in the main hall.
dream | W · 70 · L16907–16928 | primary | Lu dreams of the other 107 bound and of the entire group condemned.

**Disputed reading.** Does the last scene supply a historical death roll? Keep the death scene in Lu’s dream and leave external fates open.

## Three proposed plates

1. **Boat or road** (itinerary). Step through each traveller separately. Mark advice and warning with hollow stops. Return to the last witnessed place on dismissal.
2. **Read the stone** (matrix). Show 36 front and 72 back entries in rank order with searchable Chinese labels. Pin the current chapter alongside the chosen rank.
3. **Who presides?** (timeline). Switch chapter 40 to 70. Replace Chao’s chair with the memorial record. Keep the dream outside the state used for membership totals.

## Replay

From the repository root, run the embedded Python in a trusted checkout.

```sh
python3 -c 'import json; exec(json.load(open("research/expansion-v7/water-margin.json"))["selfCheck"])'
```

The offline control checks the recorded evidence, joins and narrative constraints, then rejects 13 altered inputs. The digest checks for drift after the content tests. A digest failure alone cannot count as a rejected mutation. Gutenberg line ranges count from one including the header and blanks. To check the source bytes and each passage, set MYTHOGRAPH_TEXTS to a directory containing pg23863.txt. The file digest uses the original bytes. Passage digests use UTF-8 lines joined by LF with no final separator.
