# LoreScroll thumbnail fonts (owner, 2026-12-17; in use by make_thumbnail.py)

Our own display fonts, drawn from scratch in code, one per mythology (owner's choice). No licence to track.

- `build_fonts.py`: builds `out/LoreScroll-<Style>.ttf` (capitals, digits, `. , ! ? ' - :`; lowercase maps to capitals).
  Each letter is a skeleton swept by a style's pen, plus that style's details.
  - `rune` (Norse): chisel pen, faceted curves, slanted mid bars
  - `epic` (Indian): headline bar joining the letters, flared feet, open tops on U V W Y X J K
  - `carved` (Egyptian/Greek): thick-thin contrast, wedge serifs, condensed
  - `runedoom` (Ragnarok): Rune with Doom's cracks
  - `doom` (any end of the world): heavy square pen, cracks and chips
  Round 2 (2026-12-17): Carved's groove, Epic's heavier bar and line-end tails (U+E000 before a line, U+E001 after
  it; the thumbnail style must add them), Rune Doom, and tighter sides on A T V W Y L (the thumbnails draw one letter
  at a time, so the font's kern pairs only apply where a whole line is drawn at once).
- `specimen.py`: `proofs/specimen.png`, every glyph.
- `proof.py`: real thumbnails through `scripts/publish/make_thumbnail.py`'s layout (no change to it), Griffy
  beside them for comparison: `proofs/compare-*.jpg`, full-size ones in `proofs/<case>/<font>/`.

Needs `fonttools` and `shapely` in `.venv`. **Wired in (2026-12-17):** `scripts/publish/make_thumbnail.py` has the
styles `rune`, `rune-doom`, `epic`, `carved`, `doom` and the palettes `gold-silver`, `silver-bronze`; the fonts it
uses are the copies in `renderer/public/fonts/lorescroll/`: after changing a font here, rebuild and copy it there.

## Colours
**Chosen (owner, 2026-12-17): two palettes on every font** (`CHOSEN` in `palettes.py`; `palettes.py --chosen`
-> `proofs/chosen-<font>.jpg`, overview `proofs/chosen-all.jpg`):
- `gold-silver`: gold word, silver lines, blue glow, navy outline/shading/panel
- `silver-bronze`: silver (marble) word, bronze-gold lines, warm glow, warm brown outline/shading/panel

The palettes tried before the choice:
`palettes.py` tries 2-3 palettes per font on real paintings -> `proofs/palettes-<font>.jpg`. A palette sets the big
word's gradient, the other lines, the glow, and the dark outline, shading and 16:9 panel (make_thumbnail.py fixes
those to warm browns today; wired in, they become style settings).
- rune: frost (ice blue), aurora (green), iron-blood (steel with a red glow)
- runedoom: ember, molten (yellow to deep red, red glow), ash-fire (ash grey word, orange lines)
- epic: saffron (gold-orange), royal (gold with a crimson glow), peacock (turquoise word, gold lines)
- carved: sandstone (gold), lapis-gold (gold with a lapis-blue glow, Egypt), marble-bronze (white marble, bronze lines, Greece)
- doom: ember, blood
