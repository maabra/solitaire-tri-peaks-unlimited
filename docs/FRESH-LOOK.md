# The 2.6 look

`web/fresh-look.css` loads last and holds the shared colors, buttons, panels, map, table and card
styles. It sits in a cascade layer; the note at the top of the file explains why.

- `assets/wood/`: carved plaques, round medallions, the popup board, the menu panel, the title sign,
  the card back and the court birds. They were composed from this game's own paintings: the notice
  board, parchment frame, painted buttons, desk planks, village scene, crown and Pip.
  Plaques, boards and panels are nine-sliced with `border-image`, so a `border` shorthand placed
  after them removes the art.
- `card-faces.mjs`: vector suits, and the painted Jack, Queen and King.
- `title-screen.mjs`: the first-visit screen. Play turns on saving and opens level 1; a second button
  plays without saving.
- The home screen reuses the title's sign and cards. It opens first for returning players and shows
  Play or Continue, the next prizes, Pip and the places to visit.
- `next-goals.mjs`: the prize list on the map and win screen, streak praise and the test for a stuck
  hand. It reads saved progress and never grants a reward.
- `game-frame.mjs`: on touch screens narrower than 1280 pixels, the page asks for a wider layout
  viewport, so a sideways phone shows the whole game. Upright phones are asked to turn.
