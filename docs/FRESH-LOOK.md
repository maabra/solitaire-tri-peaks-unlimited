# The 2.6 look

`web/fresh-look.css` loads last and holds the shared colors, buttons, panels, map, table and card
styles. It sits in a cascade layer; the note at the top of the file explains why.

- `card-faces.mjs`: vector suits and the Jack, Queen and King portraits. Clothes use the suit color.
- `assets/card-back-meadow.svg`: the default card back. Earned chapter backs still replace it.
- `next-goals.mjs`: the prize list on the map and win screen, streak praise and the test for a stuck
  hand. It reads saved progress and never grants a reward.
- `game-frame.mjs`: on touch screens narrower than 1280 pixels, the page asks for a wider layout
  viewport, so a sideways phone shows the whole game. Upright phones are asked to turn.

The road, chapter scenery and menu icons are the existing paintings. The carved wooden frames and the
painted button plates are no longer used.
