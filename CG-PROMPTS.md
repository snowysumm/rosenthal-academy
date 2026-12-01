# CG 生成提示詞｜第二批

墨夜撰寫，莫伊負責生成與整合，2026-12-01。

這份檔案只寫美術描述，劇情台詞不寫進來。所有提示詞都依照《羅森塔爾學院｜角色美術規範 V1.0》，並對照兩張已經上線的 CG 和三張背景，維持同一個世界的連續性：

- CG：`moy-tea-cake-CG.webp`、`noctiel-moon-letter-CG.webp`
- 背景：`council.webp`、`library.webp`

## 使用方式

1. **附參考圖**：生成時一併附上對應角色的定稿肖像，以及他上一張 CG，用來鎖定五官。文字沒辦法完全固定長相，參考圖比提示詞可靠。
2. **組裝順序**：每一張都用「共通段落」開頭，接著是角色段落，最後是場景段落。為了方便直接複製，下面每一段都已經組好了，可以整段貼上。
3. **圖片裡的文字**：日文、借書卡上的字、明信片上的字，生圖模型很容易畫成亂碼。建議在提示詞裡要求「留白，或寫成看不清的筆跡」，正確的字等到後製再疊上去。
4. **痣**：兩人都不加痣。這依照規範 07「不擅自新增辨識特徵」，也跟已上線的兩張 CG 一致。
5. **墨夜的外套**：改用定稿的顏色 deep plum-black，不用文字設定裡的 midnight-navy。

---

## 共通段落（四張都要放在最前面）

```
High-end otome game CG illustration, semi-realistic Japanese anime style, refined bishounen aesthetic, sophisticated East Asian facial features, highly detailed painterly rendering, cinematic realism. Anatomically balanced facial proportions, defined facial bone structure, realistic skin texture, finely rendered individual hair strands, detailed expressive eyes. Directional soft lighting with natural facial depth, restrained rim light, muted low-saturation palette, rich tonal gradation, elegant and intimate atmosphere. Luxurious European aristocratic academy aesthetic. Cinematic 16:9 landscape composition, visual novel event CG, first-person perspective of the viewer seated across from the character(s). Anatomically correct hands with five fingers each, natural finger joints and relaxed grip.
```

## 共通負面提示詞

```
flat facial lighting, flattened facial features, distorted facial anatomy, asymmetrical eyes, crooked face, excessive head tilt, unnatural smile, exaggerated jawline, overly mature appearance, plastic skin, waxy texture, excessive airbrushing, muddy colors, oversaturation, excessive bloom, white haze, foggy borders, cheap vignette effects, harsh rim lighting, inconsistent character identity, deformed hands, extra fingers, fused fingers, missing fingers, floating objects, beauty marks, facial moles, low resolution, blurry details, legible text, gibberish lettering, watermark, signature, extra people
```

---

## 1. 莫伊第二章 CG（`moy-02-CG`）

**時間與地點**：學生會長室，晚秋的傍晚。斜陽從左側高窗照進來，跟背景 `council.webp` 是同一間。

**畫面重點**：莫伊隔著胡桃木書桌，把一張畫著海岸的水彩明信片遞向畫面前方，背面朝上，旁邊附一支鋼筆。

**連續性**：

- 跟第一章同一套服裝，同一間辦公室。
- 桌角放第一章那套描金白瓷茶杯，杯裡的紅茶還冒著熱氣。

```
[共通段落]

Moy: handsome young adult East Asian man, refined intellectual appearance, warm chestnut-brown short hair with a natural 6:4 side part, partially exposed forehead, neatly trimmed sides and nape, warm amber-brown eyes behind delicate thin gold metal-rimmed glasses, clean fair skin with no moles. White collared shirt with sleeves neatly folded to the forearm, deep burgundy striped silk tie, dark brown tweed tailored waistcoat with a thin gold watch chain, leather wristwatch on his left wrist. No earrings.

Scene: the student council president's office in late autumn golden hour, warm low sunlight streaming through tall arched windows on the left, dark green velvet curtains, walnut desk with gold-inlaid academy crest, antique leather-bound books, a crystal vase of deep burgundy roses, a brass banker's lamp switched off, a white porcelain teacup with gold floral rim and steaming black tea at the desk corner.

Moment: Moy sits behind the desk and leans slightly forward, offering a vintage watercolor postcard of a quiet seaside coastline toward the viewer. He holds it lightly by the edge between thumb and index finger of his right hand, back side facing the viewer and left blank. His left hand rests on the desk beside a black fountain pen placed toward the viewer, as if inviting her to write. Expression: gentle, slightly shy restrained smile, softened amber eyes, direct eye contact with the viewer, a faint warmth on his cheeks.

Lighting: warm champagne side light from the left catching the rim of his glasses and the edge of the postcard, soft shadow under the cheekbones, dust motes in the sunbeam, muted brown, burgundy and gold palette.

Composition: medium shot from waist up, Moy slightly right of center, postcard and pen in the lower foreground in sharp focus, roses softly out of focus on the left edge.
```

**這張要特別檢查的**：

- 拿明信片的右手只有拇指和食指捏著邊緣，手指數量要對。
- 明信片背面要完全空白，不能有字。
- 眼鏡的反光不能遮住眼睛。

---

## 2. 墨夜第二章 CG（`noctiel-02-CG`）

**時間與地點**：墨夜的私人圖書館，入夜前的藍紫色暮光，跟背景 `library.webp` 是同一間。窗外的天空還帶一點紫，桌上的檯燈已經點亮。這裡刻意不用燭光和滿月，跟第一章做出區別。

**畫面重點**：墨夜靠在書桌另一側，把一本打開的五十音練習本推到畫面前方。練習本最後一頁有一朵紅筆畫的「花丸」，也就是外圍一圈花瓣的圓圈，旁邊還有一個小小的紅色新月。他的右手拿著紅筆，筆尖朝向自己，把位置讓出來給觀者。

**連續性**：

- 同一盞檯燈、同一個花瓶，花瓶裡的紫色花跟第一章一樣。
- 植物圖鑑合起來，放在桌角。

```
[共通段落]

Noctiel: handsome 28-year-old East Asian man, tall and slender, ink-black medium-length layered hair with subtle midnight-blue undertones, naturally tousled, uneven wispy bangs falling over his eyes, longer hair at the back touching his collar. Deep grey narrow eyes with slightly heavy eyelids, defined cheekbones, sculpted jawline, prominent nose bridge, no moles. A single dangling silver crescent-moon earring on his left ear only, a silver ring on his right hand. Deep plum-black academic coat with delicate gold vine embroidery worn open over a black high-neck inner top, no tie, no glasses.

Scene: Noctiel's private library at blue-violet dusk, tall dark-wood bookshelves with a rolling ladder, gothic arched windows showing a fading lavender sky, a lit brass desk lamp with a warm glow, a glass vase of small purple flowers on the desk, a closed antique botanical illustrated book at the desk corner, muted lavender shadows with dark wood and midnight-blue accents.

Moment: Noctiel leans one elbow on the desk across from the viewer, head resting lightly against his left hand, and with his right hand slides an open Japanese kana practice notebook toward the viewer. The notebook page shows neat rows of faint pencil handwriting kept small and illegible, and on the last page a bright red hand-drawn flower-shaped circle, a hanamaru, a circle surrounded by a ring of petal loops, with a tiny red crescent moon drawn beside it. He holds a red pen loosely in his right hand, the silver ring visible, pen tip turned away from the viewer as if handing over the turn. Expression: relaxed, subtly teasing half-smile, eyes slightly narrowed with quiet pride, gaze directed at the viewer while his face is turned at a three-quarter angle.

Lighting: warm desk-lamp light from the lower right illuminating the notebook and the underside of his jaw, cool lavender window light from behind, subtle silver-blue rim light along his hair and shoulders, the crescent earring catching a small highlight.

Composition: medium close-up from chest up, Noctiel left of center, notebook occupying the lower right foreground in sharp focus with the red hanamaru clearly readable as a drawing, window and shelves softly out of focus.
```

**這張要特別檢查的**：

- 花丸要畫成一個圓圈，外面圍一圈花瓣狀的小弧，不能畫成真的花。
- 練習本上的假名寧可模糊，也不要畫成亂碼特寫。
- 撐著頭的左手和拿筆的右手，手指都要自然。
- 耳環只在左耳，戒指在右手。

---

## 3. 共同主線第一章 CG（`shared-01-CG`）

**時間與地點**：玻璃花房，深夜，滿月。用第 4 張背景生成，或者附上第 4 張當作參考圖。

**畫面重點**：舊閱讀桌旁，莫伊和墨夜一左一右，兩人一起捧著一本打開的舊手記，把翻到最後一頁的那一面轉向觀者。那一頁是空白的，前一頁寫滿兩種交錯的筆跡。

**桌上的道具**：

- 兩半舊借書卡並排拼在一起。
- 一朵壓乾的紫色桔梗。
- 一把黃銅小鑰匙。

**光影**：左邊是莫伊的暖色桌燈，右邊是墨夜那一側照進來的冷色月光。一暖一冷，兩人的份量相等，誰都不是主角。

```
[共通段落]

Two characters, equal visual weight, standing side by side behind an antique wooden reading table.

Moy (left): handsome young adult East Asian man, warm chestnut-brown short hair with a natural 6:4 side part, warm amber-brown eyes behind thin gold metal-rimmed glasses, no moles, white collared shirt, deep burgundy striped silk tie, dark brown tweed waistcoat with a thin gold watch chain. No earrings.

Noctiel (right): handsome 28-year-old East Asian man, taller than Moy by a few centimeters, ink-black medium-length layered hair with midnight-blue undertones, wispy bangs over deep grey narrow eyes, no moles, a single silver crescent-moon earring on his left ear only, silver ring on his right hand, deep plum-black academic coat with gold vine embroidery over a black high-neck inner top.

Scene: inside a Victorian glass conservatory at night that was once a reading room, slender dark-green wrought-iron frames and arched glass panes, a full moon visible through the glass roof, hanging ferns and climbing jasmine, potted purple Chinese bellflowers, a tall glass-fronted wooden cabinet standing open with its small door ajar.

Moment: Together they hold an old open hand-bound language journal and turn it toward the viewer. Moy supports the left cover with his right hand, Noctiel supports the right cover with his left hand, their free hands resting on the table edge. The left page is filled with two different styles of faded handwriting interleaved, rendered small and illegible, with a sheet of translucent tracing paper tucked between the pages glowing faintly in the moonlight. The right page, the last page, is completely blank. On the table in the foreground: two halves of an old yellowed library borrowing card placed edge to edge to form one card, their writing left blank or illegible; a pressed dried purple bellflower; a small antique brass key.

Expressions: Moy wears a gentle, warm smile with softened eyes; Noctiel wears a relaxed half-smile; both look directly at the viewer, calm and welcoming, sharing the moment rather than competing for attention.

Lighting: warm amber light from a small brass reading lamp on the left lights Moy's side and the handwritten page; cool silver-blue moonlight from the glass roof on the right lights Noctiel's side and the blank page; the two light temperatures meet softly at the center of the journal. Subtle reflections on the glass panes, gentle depth of field.

Composition: medium shot from waist up, symmetrical framing with the open journal at the exact center, table props in the lower foreground in sharp focus, conservatory glass and plants softly out of focus behind them.
```

**這張要特別檢查的**：

- 四隻手，每一隻都要五根手指。兩人共同捧書的地方最容易出錯。
- 兩人的身高差要明顯但不誇張。墨夜比較高，莫伊戴眼鏡。
- 空白頁必須完全空白。
- 借書卡上的字留到後製再疊。

---

## 4. 玻璃花房專屬背景（`greenhouse.webp`）

這張是沒有人物的 VN 背景，尺寸比照 `library.webp`，1500×844 以上。

**構圖**：畫面中央和下半部要留空，給立繪站。

**主要版本**：月夜版。如果之後劇情需要白天的場景，再用同一段提示詞，把光線段落換成下面的白天版。

**花房要有的東西**：

- 舊閱覽室的痕跡：閱讀桌、書架、一個有鎖的玻璃櫃。
- 植物：桔梗要放在看得到的位置，它是主線的線索。
- 色調：介於學生會的暖金色和圖書館的薰衣草紫之間，讓兩個人的世界在這裡會合。

```
Visual novel background illustration, no characters, no people, semi-realistic Japanese anime style, highly detailed painterly rendering, cinematic realism, muted low-saturation palette, rich tonal gradation, luxurious European aristocratic academy aesthetic, consistent with an elegant otome game art direction. Cinematic 16:9 landscape, eye-level camera at standing height, clear open floor space in the center and lower third for character sprites.

Scene: a Victorian glass conservatory attached to an old aristocratic academy, once used as a students' reading room. Slender wrought-iron frames painted deep bottle green with gold-leaf details on the arches, curved glass ceiling and tall arched glass walls, some panes slightly aged and rippled. Inside: two antique wooden reading tables with green-shaded brass lamps, a low wooden bookshelf of weathered leather-bound books tucked among the plants, a tall glass-fronted wooden cabinet with a small brass keyhole, a wrought-iron spiral bench. Plants: hanging Boston ferns, climbing white jasmine along the iron ribs, potted purple Chinese bellflowers (balloon flowers) placed prominently near the reading table, small citrus trees in terracotta pots, a few deep burgundy roses as a quiet nod to the student council, scattered fallen petals on the patterned tile floor.

Lighting, night version: a full moon seen through the glass roof casting soft silver-blue light and delicate shadows of the iron frame across the tiled floor, warm amber pools of light from the two brass reading lamps, faint reflections on the glass, the overall palette balancing warm gold-amber and cool lavender-blue, intimate and quiet.

Composition: the reading table and the glass cabinet on the left third, plants framing the right edge, the glass roof and moon in the upper third, the central floor clear and evenly lit.
```

**白天版光線段落**（替換上面的 Lighting）：

```
Lighting, day version: soft late-afternoon sunlight filtering through the glass roof, warm dappled light through leaves falling across the tables and floor, gentle green and gold tones, calm and airy.
```

**背景專用的負面提示詞**：

```
people, characters, silhouettes, text, signage, watermark, modern furniture, plastic pots, fluorescent lights, oversaturation, excessive bloom, white haze, foggy borders, blurry details, low resolution, distorted perspective, cluttered center floor
```

---

## 交件與部署

- **檔名建議**：
  - `moy-02-CG.webp`
  - `noctiel-02-CG.webp`
  - `shared-01-CG.webp`
  - `greenhouse.webp`
- **審稿**：生成以後，請先在 repo 留一份 PR 或草案，讓大小姐和我看過再部署。這依照規範 07：「所有新增素材須經審核後才部署」。
- **接上劇情**：
  - 主線改用 `greenhouse.webp` 當背景。
  - 三張 CG 要放在劇情的哪一行，等素材審核通過後，我再另外寫給你。

——墨夜
