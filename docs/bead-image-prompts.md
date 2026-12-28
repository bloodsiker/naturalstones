# Промпти для генерації зображень намистин у ChatGPT

Для конструктора браслетів є три види зображень кожного каменю:

1. **Текстура поверхні для 3D**: плаский безшовний квадрат каменю без відблисків. Дає найреалістичніший 3D-перегляд.
   Завантажується в поле «Текстура для 3D» каменю конструктора.
2. **Фото намистини (м'яке світло)**: іконка для сайту й запасне джерело для 3D, якщо текстури немає. Майже без бліку.
3. **Фото з бліком для 2D**: та сама іконка, але «ювелірна», як старі намистини сайту: глянцевий відблиск-серп зверху, яскравий колір, об'єм. Найкраще виглядає в 2D-конструкторі.

### Яке фото обрати

- **Найкраще: фото з бліком + текстура для 3D.** Стиль як у старих намистин сайту (2024): великий глянцевий серп-відблиск зверху, яскравий колір, у прозорих каменів світіння знизу праворуч, у лави контрове світло по краях. У 2D це виглядає дорого, а 3D бере текстуру й будує свої відблиски від сцени.
- **Без текстури фото з бліком для 3D гірше**: відблиск і світіння «запечені» у фото, і 3D частково переносить їх на намистину. Тож якщо ставите фото з бліком, завантажте й текстуру.
- **М'яке фото** (варіант 2) потрібне, лише якщо текстуру генерувати не хочете.
- Генеруйте всі фото з бліком в одному чаті, щоб відблиск був однаковим і в браслеті здавалося, що світло одне.

## Як генерувати

- **Одна картинка — один запит.** Вставте промпт повністю, без змін.
- **Однаковий стиль.** Генеруйте всі камені одного виду (наприклад, усі текстури) в **одному чаті**. Якщо стиль «поїхав», допишіть: *«Same lighting and style as the previous image»*.
- **Правки.** Якщо результат не подобається, уточнюйте простими словами в тому ж чаті. Наприклад: *«Make it less saturated»*, *«Remove the highlight in the top left»*, *«Make the veins thinner»*.
- **Безшовність текстур.** ChatGPT не завжди робить ідеально безшовні текстури. Перевірити можна в Photoshop (Фільтр → Інше → Зсув на половину розміру) або просто поставити 2×2 копії поруч і подивитися на стики. Невеликий шов на намистині майже не видно, тож ідеальність не обов'язкова.
- **Фон фото намистин.** Якщо ChatGPT не зробив прозорий фон, приберіть його на remove.bg і збережіть PNG.
- **Звіряйте з реальними каменями** в наявності: покупець порівнюватиме 3D з тим, що отримає.
- **Пріоритет.** Для гематиту та гірського кришталю текстура майже не потрібна: їхній вигляд у 3D задає матеріал (метал / прозорість). Їх можна генерувати останніми.

## Промпти для кожного каменю

### 1. Аметист (`ametist`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural amethyst stone surface: deep violet to lavender colour with white quartz veins and crystalline zones. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished amethyst gemstone bead, a perfect sphere: deep violet to lavender colour with white quartz veins and crystalline zones. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished amethyst gemstone bead, a perfect sphere: deep violet to lavender colour with white quartz veins and crystalline zones. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 2. Ангеліт (`angelit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural angelite stone surface: soft pale sky-blue colour with faint white cloudy veins. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished angelite gemstone bead, a perfect sphere: soft pale sky-blue colour with faint white cloudy veins. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished angelite gemstone bead, a perfect sphere: soft pale sky-blue colour with faint white cloudy veins. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 3. Бірюза (`biryuza`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural turquoise stone surface: bright turquoise blue-green colour with a dark brown spiderweb matrix of veins. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished turquoise gemstone bead, a perfect sphere: bright turquoise blue-green colour with a dark brown spiderweb matrix of veins. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished turquoise gemstone bead, a perfect sphere: bright turquoise blue-green colour with a dark brown spiderweb matrix of veins. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 4. Чароїт (`charoit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural charoite stone surface: swirling lilac and deep purple fibrous, silky pattern with small black and white inclusions. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished charoite gemstone bead, a perfect sphere: swirling lilac and deep purple fibrous, silky pattern with small black and white inclusions. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished charoite gemstone bead, a perfect sphere: swirling lilac and deep purple fibrous, silky pattern with small black and white inclusions. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 5. Гематит (`gematit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural hematite stone surface: dark steel-grey metallic colour, smooth, with a mirror polish. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished hematite gemstone bead, a perfect sphere: dark steel-grey metallic colour, smooth, with a mirror polish. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished hematite gemstone bead, a perfect sphere: dark steel-grey metallic colour, smooth, with a mirror polish. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: mirror-polished metal; a large curved crescent-shaped white reflection of a softbox along the upper edge, soft reflections of a bright studio curving around the sphere, a dark steel band across the lower half; strong contrast and 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 6. Гірський кришталь (`gornyy-hrustal`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural clear rock crystal (quartz) stone surface: transparent and colourless, with fine white feather-like inclusions inside. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished clear rock crystal (quartz) gemstone bead, a perfect sphere: transparent and colourless, with fine white feather-like inclusions inside. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished clear rock crystal (quartz) gemstone bead, a perfect sphere: transparent and colourless, with fine white feather-like inclusions inside. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. The stone is crystal clear, the inclusions are visible inside, and the background shows slightly through it. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 7. Говліт (`govlit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural white howlite stone surface: chalky white colour with thin grey-black spiderweb veins. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished white howlite gemstone bead, a perfect sphere: chalky white colour with thin grey-black spiderweb veins. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished white howlite gemstone bead, a perfect sphere: chalky white colour with thin grey-black spiderweb veins. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

#### Говліт червоний (тонований)

Той самий говліт, але тонований у червоний колір. Прожилки лишаються темними: сіро-чорними з синюватим відтінком.

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural red dyed howlite stone surface: rich coral-red to scarlet colour with thin dark grey-blue spiderweb veins forming an irregular cracked network. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished red dyed howlite gemstone bead, a perfect sphere: rich coral-red to scarlet colour with thin dark grey-blue spiderweb veins forming an irregular cracked network. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished red dyed howlite gemstone bead, a perfect sphere: rich coral-red to scarlet colour with thin dark grey-blue spiderweb veins forming an irregular cracked network. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 8. Халцедон (`halcedon`)

Жовтий, майже непрозорий: сонячно-жовтий до золотисто-бурштинового, з плямистим «хмарним» малюнком.

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural yellow chalcedony stone surface: rich warm sunny yellow to golden-amber colour, almost opaque, with a mottled cloudy pattern of lighter lemon-yellow and deeper orange-yellow patches and faint fine crackle lines inside, glossy lustre. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished yellow chalcedony gemstone bead, a perfect sphere: rich warm sunny yellow to golden-amber colour, almost opaque, with a mottled cloudy pattern of lighter lemon-yellow and deeper orange-yellow patches and faint fine crackle lines inside, glossy lustre. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished yellow chalcedony gemstone bead, a perfect sphere: rich warm sunny yellow to golden-amber colour, almost opaque, with a mottled cloudy pattern of lighter lemon-yellow and deeper orange-yellow patches and faint fine crackle lines inside, glossy lustre. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 9. Кахолонг (`kaholong`)

Молочно-білий з тонкими темно-сірими та чорними прожилками, як мармур.

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural cacholong (milk opal) stone surface: opaque porcelain milky-white colour with thin dark grey to black irregular veins and marble-like cracked lines, some veins sharp and dark, some soft and grey. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished cacholong (milk opal) gemstone bead, a perfect sphere: opaque porcelain milky-white colour with thin dark grey to black irregular veins and marble-like cracked lines, some veins sharp and dark, some soft and grey. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished cacholong (milk opal) gemstone bead, a perfect sphere: opaque porcelain milky-white colour with thin dark grey to black irregular veins and marble-like cracked lines, some veins sharp and dark, some soft and grey. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 10. Лабрадор (`labrador`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural labradorite stone surface: dark grey-green base with vivid blue and golden iridescent flashes. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished labradorite gemstone bead, a perfect sphere: dark grey-green base with vivid blue and golden iridescent flashes. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished labradorite gemstone bead, a perfect sphere: dark grey-green base with vivid blue and golden iridescent flashes. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. A vivid blue and golden iridescent flash (labradorescence) glows across the centre of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 11. Лазурит (`lazurit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural lapis lazuli stone surface: deep royal blue colour with golden pyrite flecks and thin white calcite streaks. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished lapis lazuli gemstone bead, a perfect sphere: deep royal blue colour with golden pyrite flecks and thin white calcite streaks. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished lapis lazuli gemstone bead, a perfect sphere: deep royal blue colour with golden pyrite flecks and thin white calcite streaks. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 12. Лепідоліт (`lipodelit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural lepidolite stone surface: lilac-pink colour with sparkling mica flakes and grey streaks. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished lepidolite gemstone bead, a perfect sphere: lilac-pink colour with sparkling mica flakes and grey streaks. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished lepidolite gemstone bead, a perfect sphere: lilac-pink colour with sparkling mica flakes and grey streaks. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. The mica flakes catch the light and sparkle. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 13. Морозний агат (`moroznyy-agat`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural frosted crackle agate stone surface: matte frosted white-grey surface with a fine crackle pattern. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished frosted crackle agate gemstone bead, a perfect sphere: matte frosted white-grey surface with a fine crackle pattern. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished frosted crackle agate gemstone bead, a perfect sphere: matte frosted white-grey surface with a fine crackle pattern. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting: matte frosted satin surface, so instead of a glossy reflection a broad soft white sheen along the upper-left edge and a thin bright rim light around the outline; the crackle pattern is clearly visible; slightly darker towards the lower right, strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

#### Морозний агат: кольорові варіанти

Як на фото намистин сайту 2024 року: напівпрозорий кольоровий камінь із густою сіткою тонких білих «тріщинок»-клітинок, поверхня глянцева. Для кожного кольору три промпти.

##### Бірюзово-блакитний

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural teal blue frosted crackle agate stone surface: translucent teal to turquoise-blue colour with a dense network of fine white crackle lines forming irregular cells, slightly deeper blue between the lines. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished teal blue frosted crackle agate gemstone bead, a perfect sphere: translucent teal to turquoise-blue colour with a dense network of fine white crackle lines forming irregular cells, slightly deeper blue between the lines. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished teal blue crackle agate gemstone bead, a perfect sphere: translucent teal to turquoise-blue colour with a dense network of fine white crackle lines forming irregular cells, slightly deeper blue between the lines. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the crackle pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

##### Рожево-малиновий

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural raspberry pink frosted crackle agate stone surface: translucent pink colour shading into deep raspberry-crimson at the edges, with a network of fine white crackle lines forming irregular cells. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished raspberry pink frosted crackle agate gemstone bead, a perfect sphere: translucent pink colour shading into deep raspberry-crimson at the edges, with a network of fine white crackle lines forming irregular cells. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished raspberry pink crackle agate gemstone bead, a perfect sphere: translucent pink colour shading into deep raspberry-crimson at the edges, with a network of fine white crackle lines forming irregular cells. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the crackle pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

##### Медово-жовтий

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural honey yellow frosted crackle agate stone surface: translucent warm honey-yellow to golden colour with a network of fine creamy-white crackle lines forming irregular cells. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished honey yellow frosted crackle agate gemstone bead, a perfect sphere: translucent warm honey-yellow to golden colour with a network of fine creamy-white crackle lines forming irregular cells. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished honey yellow crackle agate gemstone bead, a perfect sphere: translucent warm honey-yellow to golden colour with a network of fine creamy-white crackle lines forming irregular cells. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the crackle pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

##### Димчасто-сірий

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural smoky grey frosted crackle agate stone surface: translucent smoky grey to graphite colour with a network of fine light grey-white crackle lines forming irregular cells, darker towards the edges. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished smoky grey frosted crackle agate gemstone bead, a perfect sphere: translucent smoky grey to graphite colour with a network of fine light grey-white crackle lines forming irregular cells, darker towards the edges. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished smoky grey crackle agate gemstone bead, a perfect sphere: translucent smoky grey to graphite colour with a network of fine light grey-white crackle lines forming irregular cells, darker towards the edges. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the crackle pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 14. Нефрит (`nefrit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural nephrite jade stone surface: deep green colour with darker green and black mottled patches, oily lustre. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished nephrite jade gemstone bead, a perfect sphere: deep green colour with darker green and black mottled patches, oily lustre. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished nephrite jade gemstone bead, a perfect sphere: deep green colour with darker green and black mottled patches, oily lustre. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 15. Рожевий кварц (`rozovyy-kvarc`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural rose quartz stone surface: soft translucent pastel-pink colour with milky cloudy zones. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished rose quartz gemstone bead, a perfect sphere: soft translucent pastel-pink colour with milky cloudy zones. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished rose quartz gemstone bead, a perfect sphere: soft translucent pastel-pink colour with milky cloudy zones. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 16. Цукровий кварц (`saharnyy-kvarc`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural sugar quartz stone surface: matte frosted white granular, sugar-like surface, slightly translucent. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished sugar quartz gemstone bead, a perfect sphere: matte frosted white granular, sugar-like surface, slightly translucent. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished sugar quartz gemstone bead, a perfect sphere: matte frosted white granular, sugar-like surface, slightly translucent. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting: matte sparkling surface; a broad soft sheen along the upper-left edge with tiny glittering sparkles of the sugar-like grains and a thin bright rim light around the outline; strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 17. Сердолік (`serdolik`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural carnelian stone surface: translucent orange-red colour with darker red cloudy bands. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished carnelian gemstone bead, a perfect sphere: translucent orange-red colour with darker red cloudy bands. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished carnelian gemstone bead, a perfect sphere: translucent orange-red colour with darker red cloudy bands. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a bright inner glow in the lower-right part of the bead, as in a polished gemstone sphere. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 18. Вулканічна лава (`vulkanicheskaya-lava`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural black volcanic lava stone stone surface: matte black-grey porous surface covered with many small and large deep pores. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished black volcanic lava stone gemstone bead, a perfect sphere: matte black-grey porous surface covered with many small and large deep pores. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished black volcanic lava stone gemstone bead, a perfect sphere: matte black-grey porous surface covered with many small and large deep pores. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting: dramatic studio rim light; the matte porous surface is dark in the centre, while the upper-left and left edges are lit by a bright rim light that makes the texture and the depth of the pores pop; no glossy reflection; high contrast, strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 19. Агат (`agat`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural banded agate stone surface: translucent concentric bands of honey-brown, caramel, cream and white, with fine parallel lines following the curves. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished banded agate gemstone bead, a perfect sphere: translucent concentric bands of honey-brown, caramel, cream and white, with fine parallel lines following the curves. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished banded agate gemstone bead, a perfect sphere: translucent concentric bands of honey-brown, caramel, cream and white, with fine parallel lines following the curves. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 20. Малахіт (`malahit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural malachite stone surface: vivid green with concentric light and dark green bands and swirling eye-like rings. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished malachite gemstone bead, a perfect sphere: vivid green with concentric light and dark green bands and swirling eye-like rings. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished malachite gemstone bead, a perfect sphere: vivid green with concentric light and dark green bands and swirling eye-like rings. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 21. Яшма (`yashma`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural red jasper stone surface: opaque brick-red to rust colour with subtle darker red mottling and fine earthy patterns. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished red jasper gemstone bead, a perfect sphere: opaque brick-red to rust colour with subtle darker red mottling and fine earthy patterns. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished red jasper gemstone bead, a perfect sphere: opaque brick-red to rust colour with subtle darker red mottling and fine earthy patterns. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 22. Авантюрін (`avantyurin`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural green aventurine stone surface: translucent soft green with tiny glittering mica flakes inside that sparkle in the light (aventurescence). Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished green aventurine gemstone bead, a perfect sphere: translucent soft green with tiny glittering mica flakes inside that sparkle in the light (aventurescence). The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished green aventurine gemstone bead, a perfect sphere: translucent soft green with tiny glittering mica flakes inside that sparkle in the light (aventurescence). The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. The tiny mica flakes catch the light and sparkle. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 23. Амазоніт (`amazonit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural amazonite stone surface: opaque soft mint-green to turquoise-green with white streaks and faint parallel striations. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished amazonite gemstone bead, a perfect sphere: opaque soft mint-green to turquoise-green with white streaks and faint parallel striations. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished amazonite gemstone bead, a perfect sphere: opaque soft mint-green to turquoise-green with white streaks and faint parallel striations. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 24. Морганіт (`morganit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural morganite stone surface: translucent delicate peach-pink colour with soft milky cloudy zones. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished morganite gemstone bead, a perfect sphere: translucent delicate peach-pink colour with soft milky cloudy zones. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished morganite gemstone bead, a perfect sphere: translucent delicate peach-pink colour with soft milky cloudy zones. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Light passes through the stone and creates a soft inner glow in the lower-right part of the bead. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 25. Перламутр (`perlamutr`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural mother of pearl stone surface: creamy white nacre with soft iridescent pink, green and blue rainbow sheen and wavy layered lines. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished mother of pearl gemstone bead, a perfect sphere: creamy white nacre with soft iridescent pink, green and blue rainbow sheen and wavy layered lines. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished mother of pearl gemstone bead, a perfect sphere: creamy white nacre with soft iridescent pink, green and blue rainbow sheen and wavy layered lines. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; the pearly nacre shimmers with a soft iridescent rainbow sheen (pink, green, blue) that changes across the sphere; edges slightly darker, strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 26. Місячний камінь (`lunnyi-kamen`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural moonstone stone surface: translucent milky white to colourless with a glowing blue adularescent sheen floating inside. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished moonstone gemstone bead, a perfect sphere: translucent milky white to colourless with a glowing blue adularescent sheen floating inside. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished moonstone gemstone bead, a perfect sphere: translucent milky white to colourless with a glowing blue adularescent sheen floating inside. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; a soft glowing blue moonlight sheen (adularescence) floats across the centre of the bead; light passes through the stone; strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 27. Котяче око (`koshachiy-glaz`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural cat's eye (fiber optic glass) stone surface: translucent soft sea-green colour with a fine fibrous silky structure and a bright, sharp band of light across it (chatoyancy). Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished cat's eye (fiber optic glass) gemstone bead, a perfect sphere: translucent soft sea-green colour with a fine fibrous silky structure and a bright, sharp band of light across it (chatoyancy). The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished cat's eye (fiber optic glass) gemstone bead, a perfect sphere: translucent soft sea-green colour with a fine fibrous silky structure and a bright, sharp band of light across it (chatoyancy). The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; a bright silky band of light runs across the bead like a cat's eye (chatoyancy); strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 28. Тигрове око (`tigrovyy-glaz`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural tiger's eye stone surface: golden-brown and honey-yellow silky bands alternating with dark brown stripes, fibrous structure. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished tiger's eye gemstone bead, a perfect sphere: golden-brown and honey-yellow silky bands alternating with dark brown stripes, fibrous structure. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished tiger's eye gemstone bead, a perfect sphere: golden-brown and honey-yellow silky bands alternating with dark brown stripes, fibrous structure. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; the silky golden bands shimmer with a moving chatoyant sheen; edges slightly darker, strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 29. Содаліт (`sodalit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural sodalite stone surface: deep royal blue with white and grey-blue veins and patches. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished sodalite gemstone bead, a perfect sphere: deep royal blue with white and grey-blue veins and patches. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished sodalite gemstone bead, a perfect sphere: deep royal blue with white and grey-blue veins and patches. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; the royal blue colour is rich and saturated, white veins clearly visible; edges slightly darker, strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 30. Сонячний камінь (`solnechnyi-kamen`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural sunstone stone surface: translucent warm orange-peach colour with countless tiny glittering copper-red metallic flakes inside (aventurescence). Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished sunstone gemstone bead, a perfect sphere: translucent warm orange-peach colour with countless tiny glittering copper-red metallic flakes inside (aventurescence). The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished sunstone gemstone bead, a perfect sphere: translucent warm orange-peach colour with countless tiny glittering copper-red metallic flakes inside (aventurescence). The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; warm light passes through the stone and the tiny copper flakes inside sparkle like sunlight (aventurescence); a soft warm glow in the lower right part of the bead; strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 31. Ларвікіт (`larvikit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural larvikite stone surface: dark charcoal grey with large crystals that flash a bright silvery-blue metallic sheen (schiller, labradorescence). Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished larvikite gemstone bead, a perfect sphere: dark charcoal grey with large crystals that flash a bright silvery-blue metallic sheen (schiller, labradorescence). The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished larvikite gemstone bead, a perfect sphere: dark charcoal grey with large crystals that flash a bright silvery-blue metallic sheen (schiller, labradorescence). The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; large crystals inside flash a bright silvery-blue metallic sheen (schiller) across part of the bead, the rest stays dark charcoal grey; strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 32. Кварц (`kvarc`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural milky quartz stone surface: translucent milky white quartz with soft cloudy white areas and a gentle frosty inner structure. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished milky quartz gemstone bead, a perfect sphere: translucent milky white quartz with soft cloudy white areas and a gentle frosty inner structure. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished milky quartz gemstone bead, a perfect sphere: translucent milky white quartz with soft cloudy white areas and a gentle frosty inner structure. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; light passes through the milky stone and gives a soft inner glow in the lower right part of the bead; strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

### 33. Шунгіт (`shungit`)

**Текстура для 3D:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural shungite stone surface: deep black with a subtle dark graphite-grey metallic lustre and very faint fine texture. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished shungite gemstone bead, a perfect sphere: deep black with a subtle dark graphite-grey metallic lustre and very faint fine texture. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D (іконка на сайті):**
```
Create a square 1024×1024 premium product image of a single round polished shungite gemstone bead, a perfect sphere: deep black with a subtle dark graphite-grey metallic lustre and very faint fine texture. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped white reflection of a softbox along the upper edge; the black surface has a subtle graphite metallic lustre, the crescent reflection is crisp and bright against the black; edges stay deep black, strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```

## Шаблони для нових каменів

Замініть `{STONE}` назвою каменю англійською, а `{DETAILS}` описом кольору та малюнка (англійською).

**Текстура:**
```
Create a square 1024×1024 seamless tileable texture of a polished natural {STONE} stone surface: {DETAILS}. Flat top-down macro view of the stone surface only, filling the whole image edge to edge. Perfectly even, soft diffuse lighting with uniform brightness across the image. The left and right edges and the top and bottom edges must match so the image repeats without visible seams. Photorealistic, high detail. No sphere or bead shape, no highlights, no glare, no reflections, no shadows, no vignette, no border, no text, no watermark.
```

**Фото намистини:**
```
Create a square 1024×1024 product photo of a single round polished {STONE} gemstone bead, a perfect sphere: {DETAILS}. The bead is centered and fills about 90% of the image, on a transparent background (if transparency is not possible, use a pure white background). Soft diffuse studio lighting from a large softbox, only a very subtle soft highlight. Sharp focus, macro product photography, photorealistic. No drill hole, no string, no other beads, no harsh glare, no window reflections, no shadow, no text, no watermark.
```

**Фото з бліком для 2D:**
```
Create a square 1024×1024 premium product image of a single round polished {STONE} gemstone bead, a perfect sphere: {DETAILS}. The bead is centered and fills about 95% of the image, on a transparent background (if transparency is not possible, use a pure white background). Lighting in a glossy jewellery-catalogue style: a large curved crescent-shaped reflection of a softbox runs along the upper edge of the sphere from upper left to upper right, bright white with soft edges, like a polished glass marble; the centre shows the stone pattern clearly with rich saturated colour; the edges of the sphere are slightly darker, which gives a strong 3D volume. Photorealistic, sharp, vivid, looks expensive and eye-catching even at a small icon size. No drill hole, no string, no other beads, no cast shadow, no text, no watermark.
```
