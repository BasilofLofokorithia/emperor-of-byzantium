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
- The Hippodrome opens after the second card, and again every fifth card. Back the Blues or the Greens, then whip your chariot during the race. A win raises People and Treasury. A loss lowers People.
- After every fourth card, the empire map opens. If that year also has a Season or a race, the events come one at a time. Tap one province, then send the army or an envoy.
- After every sixth card, once any Season, map, or race is done, you may start a building. It costs treasury, takes three years, and then adds a lasting bonus to one meter. Works already begun or finished are not offered again.
- After every seventh card, a court intrigue follows the other events of that year. A rumor names someone at court. Investigate, exile them, or show trust. The result is never quite certain.
- If any meter reaches 0 or 100, the reign ends. The end screen shows how many years you ruled, what ended the reign, and a Play Again button.
- The ten cards are dealt in a random order without repeats. When all ten have appeared, they are shuffled and dealt again.

## Map

The mosaic empire map (`img/empire-mosaic.jpg`) is an AI-generated mosaic artwork made for this game, with its outlines taken from the historical atlas below. The older map picture (`img/empire-map.jpg`) is a crop of “Europe and the East Roman Empire, 533–600” from William R. Shepherd, *Historical Atlas* (New York: Henry Holt, 1923; the plate is also in the 1911 edition). It is in the public domain in the United States because it was published before 1931. The scan is from the Perry-Castañeda Library Map Collection at the University of Texas at Austin, [shepherd-c-052.jpg](https://www.lib.utexas.edu/maps/historical/shepherd_1911/shepherd-c-052.jpg). The Mediterranean crop used here is the public-domain file [Europe 533-600.jpg](https://commons.wikimedia.org/wiki/File:Europe_533-600.jpg) on Wikimedia Commons.

## Files

- `index.html` — the page
- `styles.css` — layout and the Byzantine palette
- `cards.js` — the ten decision cards
- `game.js` — meters, shuffling, and endings
