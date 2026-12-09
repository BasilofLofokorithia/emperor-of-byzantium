# The Emperor of Byzantium

A small phone-first decision game. You are Emperor Justinian, from 527. Each card is one year at court. There is no score to chase except how long you can reign.

## Play on this computer

No install, no server, and no build step. Open `index.html` in a browser: double-click the file, or drag it into a browser window. Card data is in `cards.js`, so the page works when opened directly as a file.

## How to play

- A petitioner brings a dilemma. Read it, then choose the left or the right response.
- Swipe the card left or right, tap one of the two buttons, or press the left and right arrow keys.
- Each choice moves four meters: Treasury, Army, Church, and People. They start at 50 and run from 0 to 100.
- After a choice, a short historical note appears when the card has one. Tap Continue.
- After every third card, a Season screen asks you to set the tax (Low, Normal, or High) and one spending focus (Army, Church, Public works, or Save). Tap Decide, read the one-line result, then Continue.
- After every fifth card, once any Season screen is done, the Hippodrome opens. Back the Blues or the Greens, then whip your chariot during the race. A win raises People and Treasury. A loss lowers People.
- After every fourth card, the empire map opens. If that year also has a Season or a race, the events come one at a time. Tap one province, then send the army or an envoy.
- After every sixth card, once any Season, map, or race is done, you may start a building. It costs treasury, takes three years, and then adds a lasting bonus to one meter. Works already begun or finished are not offered again.
- After every seventh card, a court intrigue follows the other events of that year. A rumor names someone at court. Investigate, exile them, or show trust. The result is never quite certain.
- If any meter reaches 0 or 100, the reign ends. The end screen shows how many years you ruled, what ended the reign, and a Play Again button.
- The ten cards are dealt in a random order without repeats. When all ten have appeared, they are shuffled and dealt again.

## Files

- `index.html` — the page
- `styles.css` — layout and the Byzantine palette
- `cards.js` — the ten decision cards
- `game.js` — meters, shuffling, and endings
