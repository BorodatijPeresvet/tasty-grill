# Вкусный гриль и другие игры-сортировки

- `grill/` — «Вкусный гриль»
- `flowers/` — «Цветочная мастерская»
- `pixel-grill/` — пиксельный гриль

Каждая игра собирается в один файл `index.html`. «Вкусный гриль»: `cd grill && node build.js ../fonts`.

В `grill/`: `template.html` (вид и логика), `engine.js` (правила), `levels.json` (50 уровней), `alike.json` (похожие продукты, которые не ставятся вместе), `originals/` (листы из Gemini), `art/` (вырезанное из них).
Вырезание: `cut.py` продукты, `cut2.py` гриль и фон, `cut3.py` гости, `cut4.py` кнопки, `cut5.py` таблички, `cut6.py` розочка. Нужны Pillow, numpy, scipy.
`tests/` — проверки на Playwright; пути в них указывают на временную папку, перед запуском их нужно поправить.

Пиксельная еда в `pixel-grill/` — frangeris/pixelfood, CC BY-NC-SA 4.0. Лицензии шрифтов лежат в `fonts/`.
