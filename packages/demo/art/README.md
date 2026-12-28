# The art on Blendalism's page

Nothing here is needed to build the page. It's what the pictures in `src/` were made from.

- `train.mjs` draws the subway car as an SVG: `node train.mjs > train.svg`
- `grit.py` prints it in rough ink: `python3 grit.py train.png ../src/train.webp`
- `logo.html` draws the marker logo, and the small ones for the header and footer, from `logo.mjs`. Run `npm run dev`, open `/art/logo.html`, right-click each one and save it. Then trim the empty edges and save it as WebP.

Open `train.svg` in Chrome to save it as a PNG with a clear background. It needs the Archivo font. The lettering on the train isn't here, because `src/train.js` draws it live. `src/drips.js` makes the drips for both.
