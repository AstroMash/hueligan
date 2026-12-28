# The art on the two pages

Nothing here is needed to build them. It's what the pictures in `src/` were made from.

## Hueligan

- `hueligan.html` is the logo before it's roughed up. Run `npm run dev`, open `/art/hueligan.html`, and take a picture of each of its four parts. `brush.py` then adds the worn ink and dry brush: `python3 brush.py print.png under.png paint.png stroke.png ../src`
- `scarf.py` splits a black and white picture of a blank scarf into the crowd and the wool, so `src/scarf.js` can color it and knit in the name. How to run it is at the top.
- `astromash.html` is "AstroMash" in cut-out letters, for the header.

## Blendalism

- `train.mjs` draws the subway car as an SVG: `node train.mjs > train.svg`
- `grit.py` prints it in rough ink: `python3 grit.py train.png ../src/train.webp`
- `logo.html` draws the marker logo, and the small ones for the header and footer, from `logo.mjs`. Run `npm run dev`, open `/art/logo.html`, right-click each one and save it. Then trim the empty edges and save it as WebP.

Open `train.svg` in Chrome to save it as a PNG with a clear background. It needs the Archivo font. The lettering on the train isn't here, because `src/train.js` draws it live. `src/drips.js` makes the drips for both.
