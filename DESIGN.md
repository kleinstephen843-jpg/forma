# Kindstart house style

Taken from what is already best in the app. Tokens live at the top of `css/app.css` (`:root`, and the dark set under `prefers-color-scheme: dark`). Use a token, never a new number. If a screen needs something the scale does not have, change the scale here first.

**One main action per screen.** One filled orange button (`.btn`) is the thing to do next. Everything else is `.secondary`, `.ghost` or a link. A card never holds two filled buttons.

## Colours (owner rule, 2026-12-27; yellow, green and pink added 2026-12-29)
Only yellow, green, pink, grey, white, black, orange and gold. **Professional, warm and fun for moms 30 to 60; never glowy or neon** (testers said the glow version looked AI-made). Light mode: page #F2F2F2, white cards, text #111111 / #3D3D3D / #5E5E5E. Main buttons are solid orange #F28C28 with black text and a soft shadow (pressed #E36F0B). The Home name is solid orange (#D4570A light, #FF9A3C dark). The hero card is near-black #1A1A1A with one soft orange light in a corner. Section titles carry a short solid orange mark. Green #22C55E means done. Yellow #FFF4D6 and pink #FCE7F3 are soft tints for chips and tags only. Dark mode: page #0F0F0F, cards #1A1A1A, orange #FF9A3C and gold #FFC24A may be text. Emoji keep their own colours. `tests/palette.mjs` enforces the palette.

**Shades (owner, 2026-12-29).** Every colour has a scale: orange --o-50 #FFF6EC to --o-700 #C2560A, gold --g-50 to --g-700, yellow --y-50 to --y-700, green --gr-50 to --gr-700, pink --p-50 to --p-700. Light mode uses the 50 and 100 shades for card and chip backgrounds (taking turns: orange, yellow, green, pink, gold), the 400 and 500 shades for marks and bars, and 600 and 700 for pressed states. Macro bars: protein orange, carbs gold, fat pink. Dark mode never puts a tint over black (it looks brown): cards stay #1A1A1A with a 4 px coloured edge. **No red and no purple, ever**, emoji included: pick a palette emoji (peach not strawberry, notepad not red calendar, music notes not the red-dress dancer).

## Spacing (px): 4, 8, 12, 16, 24, 32
`--sp-1` 4 · `--sp-2` 8 · `--sp-3` 12 · `--sp-4` 16 · `--sp-5` 24 · `--sp-6` 32.
- Screen side padding 16. Gap between cards 12. Card padding 18 (a special case kept from the first design; do not use 18 elsewhere).
- Inside a row: icon to text 12, chips 8. Section titles sit 24 above and 12 below.
- Bottom of every scrolling screen clears the tab bar plus the safe area.

## Radius
`--radius-sm` 14 (inputs, small cards, icon buttons) · `--radius-md` 18 (option cards, list cards) · `--radius` 22 (cards) · `--radius-lg` 28 (sheet top corners) · pill 999 (chips, tags) · controls: buttons 16, small buttons 12.
Round things are friendly; nothing in Kindstart has a sharp corner.

## Type
**One font everywhere: Inter** (owner, 2026-12-29: big, nice, the same font on every screen, share card, check-in page and splash). Body text 18 px (1.125rem), small 16 px, tiny 15 px, screen titles 34 px bold, section headings 24 px bold, card titles 19 px. No serif and no second font anywhere. Buttons are at least 58 px tall (52 px for small ones) with 18 px text; buttons side by side keep 12 px side padding so their words fit on one line.

_Older notes below are kept for history; where they say Fraunces or a serif, read Inter._

Serif (Fraunces) is for names and numbers that matter: screen titles, section headings, big numbers. Everything else is sans (Inter).
| Role | Size | Weight | Line |
|---|---|---|---|
| Screen title `h1` | 2rem (32) serif | 600 | 1.1 |
| Section `h2` | 1.375rem (22) serif | 600 | 1.2 |
| Card title `h3` | 1.0625rem (17) | 650 | 1.5 |
| Body | 1.0625rem (17) | 400 | 1.5 |
| Sub / small | 1rem / 0.9375rem | 400 | 1.5 |
| Tiny label (smallest allowed) | 0.875rem (14) | 600 | 1.4 |
| Big number | 2.125rem serif | 600 | 1 |
Never below 14 px. Sizes are in `rem` so Dynamic Type and her text-size setting work. Big numbers use tabular figures so they do not jiggle.

## Colour
Cream `--bg #F6F3EE`, white cards `--surface`, ink `--ink`, sage `--sage #4F7F6E` (actions, selected), peach `--peach #E39A78` (warm accents). Soft versions (`--sage-soft`, `--peach-soft`, `--gold-soft`) are for tints. Text on tints uses the `-text` tokens so contrast stays at 4.5:1 or better. Danger red is only for real errors and delete; a zero (like "0 g protein") is never red.
Dark mode is warm, not black: `--bg #1C1A17`. Every colour is a token with a dark value; no hex in a component unless it is art (body map, demo figure).

## Shadow
`--shadow` (cards, resting) · `--shadow-lg` (toasts, the workout bar, floating things). Tinted cards (`.tint`, `.peach`) and flat cards have none. Nothing else gets a shadow.

## Icons
24 px, 2 px round-cap stroke, `currentColor`. Tab icons 25 px. Never a filled icon next to an outline one. Emoji are allowed only as the picture inside a round tile (option cards, empty states).

## Buttons
| | Height | Radius | Look |
|---|---|---|---|
| `.btn` | 52 | 16 | filled sage, white text |
| `.btn.sm` | 48 | 12 | same, smaller text |
| `.secondary` | | | sage-soft fill, sage-dark text |
| `.ghost` / link | 48 | | text only |
| `.danger` | | | danger-soft fill |
| `.icon-btn` | 48x48 | 14 | |
Every tap target is at least 48 x 48. States: rest · pressed (`scale(.97)`, 120 ms) · disabled (45% opacity, no pointer events) · loading (label changes to a verb in progress, button stays the same size).

## Card anatomy
Surface, `--radius`, 18 padding, `--shadow`. Top row: title (h3) left, one quiet action right. Body. At most one button at the bottom. Variants: `.tint` (information), `.peach` (gentle nudge), `.flat` (outlined, inside sheets).

## Pop-up messages (toasts)
A short dark message at the top of the screen, under the safe area, for about 2.6 seconds. It sits at the top so it never covers a card, the tab bar or the main button, and taps pass through it. An Undo button inside it is 48 px tall. The "update ready" button stays above the tab bar.

## Text inside a fixed-size shape
A calorie ring is a fixed size, so the words inside it stop growing at the size that fits (the same numbers are beside it at full size). A sheet title stops growing at 26 px so a long name stays within three lines.

## Sheet anatomy
Slides up from the bottom (220 ms), cream background, `--radius-lg` top corners, a drag handle, a sticky head with the title and an X (48 px), content, then the one main button. Closes with the X, the backdrop, Escape and the phone's back swipe. Full-screen sheets (the workout player) use the safe area at top and bottom.

## Motion
Press 120 ms · sheet 220 ms · page 300 ms, all ease-out; nothing bounces. Everything stops under `prefers-reduced-motion`.
Tokens: `--t-press`, `--t-sheet`, `--t-page`.

## Voice on screen
Warm, plain, large. Short sentences. No jargon, no scolding, no medical claims, no sales words inside the app.
