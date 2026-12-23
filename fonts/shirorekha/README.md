# Shirorekha: Display, Reed, Mandir, Flourish (v0.1, 2026-12-23, not wired in)

Lowercase Latin drawn as Devanagari: every glyph hangs from its own headline bar (the shirorekha), strokes curve,
stems drop from the bar, ends curl. Drawn from scratch in code like the LoreScroll fonts (`../build_fonts.py`); no
existing font was copied or downloaded, so it is ours to use on the channel.

- `build.py` -> `out/Shirorekha<Style>-Regular.ttf`, four styles on the same letter skeletons (UPM 1000, a-z, 0-9,
  `& @ $ ! # % ? . , : ; ' - —`, kern pairs):
  - **Display**: oval pen, round-ended bar, bars nearly touch. The all-rounder.
  - **Reed**: angled chisel (reed) pen, so stems end in slanted cuts; the bar is a brush stroke with a pointed start.
    The most "manuscript".
  - **Mandir**: heavy and wide, the bars overlap into one continuous line like real Devanagari. Reads best small.
  - **Flourish**: fine pen, big double curls, a slight hand wobble, tall ascenders. For large name cards only.
- `proof.py` -> `proofs/sheet-<style>.png` (every glyph), `proofs/compare.png` (all four side by side),
  `proofs/legibility-320.png` (+ `-x2`, enlarged): each style at 320 px over a painting, plain and outlined

    .venv/Scripts/python.exe fonts/shirorekha/build.py
    .venv/Scripts/python.exe fonts/shirorekha/proof.py

## How it's drawn
An oval nib (100 x 36, tilted -14°) swept along each letter's centre lines: thick downstrokes, thin curves, round ends.
Curled ends taper as the pen lifts. The bar is 84 units thick, centred at x-height 560, and stops 8 units short of each
side, so neighbouring bars nearly touch. Ascenders (b d f h k l) rise to about 830 with a curled top; descenders
(g j p q y) curl below the baseline. The i/j marks are short ticks above the bar.

**Capitals use the same forms as lowercase** (not scaled-up small caps as first asked), because a bigger capital would
raise its bar and break the headline line. Typing in caps never breaks the look.

## Where to use it
Series lockup, name cards, chapter tags and source lines: places where identity matters more than instant reading.
Not for thumbnails or hooks: at 320 px "mahabharata" needs its outline and is still slower to read than the
LoreScroll Epic face.

## Treatment
Flat gold `#E8B64C` or cream `#F3E5C3`, with a dark outline over busy art. No glow, no bevel, never fake-bold.

## Limits
- Lowercase-style only, decorative; short words read best.
- Flourish: its `r` curls into a closed loop and can read as `e`/`8` ("mahabhaeata").
- `g` and `q` (and `9`) are close in shape; `l` and `t` differ only by the curl on `l`'s top.
- Kerning applies only where a whole line is drawn at once (the LoreScroll thumbnails draw one letter at a time).
- Not copied to `renderer/public/fonts/` or used by `make_thumbnail.py` yet; that waits for the owner's OK.
