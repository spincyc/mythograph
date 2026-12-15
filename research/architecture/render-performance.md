# Fitting every shelf thumbnail below 10,000 bytes

Baseline [86cf59d](https://github.com/spincyc/mythograph/tree/86cf59de6c9df83ddc843500d7f94e1c12ecb4c2). [Measurements and executable proof](render-performance.json) cover all 228 sheets. The vector-only build produced byte-for-byte matches to direct calls to `renderThumbSVG`. The unit is one uncompressed UTF-8 file. A size of exactly 10,000 fails.

**61 of 228 SVG files exceed the proposed ceiling. Path and shape reuse alone clears 47. Removing selected decorative layers clears the other 14. Aeneid is then largest at 9,977 bytes.** The shelf total falls from 1,377,008 to 1,208,235 bytes. Compressing each file separately with gzip gives 416,360 and 364,819 bytes respectively. The four matrix covers each grow from 755 to 793 gzip bytes despite meeting the raw limit. The total covers all assets. Initial traffic depends on which covers are requested.

|Chart|Sheets|Over budget|Original bytes|Selected bytes|Largest selected|
|---|---:|---:|---:|---:|---:|
|diagram|65|4|152,351|128,107|4,715|
|elevation|9|4|87,987|78,289|9,710|
|genealogy|26|7|215,316|193,669|9,568|
|land|60|41|629,375|526,544|9,977|
|stars|10|5|88,112|77,759|9,647|
|timeline|58|0|203,867|203,867|5,301|

## The ten heaviest originals

|Sheet|Original|Path data|Packed|Selected|Stage|
|---|---:|---:|---:|---:|---|
|earthsea|13932|9049|10532|9621|decor2|
|gravitys-rainbow|13904|9107|11123|9728|decor2|
|elderlings|13362|8657|10325|9168|decor2|
|aeneid|13177|8988|10295|9977|decor1|
|odyssey|13082|8995|10049|9731|decor1|
|moby-dick|12896|8624|10099|9781|decor1|
|odyssey-genealogy|12835|2977|9399|9399|packing|
|hyperion-web|12805|2547|11686|9230|decor2|
|malazan|12751|9029|9490|9490|packing|
|red-rising-genealogy|12633|2771|9355|9355|packing|

## A deterministic emission rule

1. In [renderThumbSVG](../../tools/build.js#L569) keep the present simplification and seed. The open-chain error threshold starts at `max(2.4, previewWidth/170)` world units and the ring split uses the first farthest vertex. Preserve the current coast retries at 1, 1.5, 2.2 and 3 times that threshold. Keep tenths for widths below 320 and whole units otherwise. Do not round again. Endpoint order, clipping, paths for parent edges, settlement centres and orbital geometry are protected. Keep the 167 compliant files unchanged.
2. For the remaining files choose the shortest [equivalent SVG command](https://www.w3.org/TR/SVG2/paths.html) per integer segment. Ties keep the original. Use H or V on axis-aligned lines. Accept T only when the next quadratic control is exactly the previous control reflected through the joint. Reset the current point on Z. Leave decimal, arc and unsupported paths intact. Factor repeated rounded rectangles into [local use instances](https://www.w3.org/TR/SVG2/struct.html#UseElement) with paint at each instance and pool repeated paint attributes in local CSS only at a positive byte saving. This assumes isolated images. Inline insertion requires namespaced IDs and scoped classes.
3. Try `decor1` only if packing fails. Suppress the forest ellipse pattern, the faint seeded background dust or the elevation cloud group by chart. Keep the forest footprint, bright stars, belts, bodies and structures. Try `decor2` next. Also suppress eastern peak shading or the white specular dots. Preserve every mountain silhouette. The proof matches exact emitter syntax. Implement these choices at the named layer builders in production and consume the same random sequence even for hidden layers.
4. At [site emission](../../tools/build.js#L1868) require `Buffer.byteLength(svg, "utf8") < 10000` for every chart. [The diagram test](../../tests/platform.test.js#L1684) uses a 14,000-character limit. Reject unresolved references, duplicate IDs and changed view boxes. Fail with sheet ID and measured sizes if every variant exceeds budget. A 10,000-character ASCII control fails, and counting JS characters underestimates non-ASCII text.

## Quality and reproduction

The 47 packing-only files produced identical pixels at 360 × 200 and 1080 × 600 under librsvg. Among the fourteen changed designs, Gravity’s Rainbow has the highest mean absolute channel difference at both sizes, 0.803392 and 0.925159 on the 0–255 scale. At 3×, 12,010 of 648,000 pixels differ by more than 32 on at least one channel. Review that file and the other thirteen in browser and print before shipping. Preserve dark-theme visibility and check that site style policy permits embedded CSS. No browser equivalence is asserted.

Run from the repository root. The first line checks the recorded data offline. The second regenerates the measurements in memory using the versions in the JSON. Pass the built thumbs directory as an argument after the second command’s closing quote for an additional byte comparison.

```sh
python3 -c 'import json; exec(json.load(open("research/architecture/render-performance.json"))["selfCheck"])'
python3 -c 'import json; exec(json.load(open("research/architecture/render-performance.json"))["benchmarkPython"])'
```
