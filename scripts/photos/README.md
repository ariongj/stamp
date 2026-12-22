# Product images

Real clothes, photographed. Two kinds of picture:

1. **As photographed:** jackets, knitwear and street shots, cropped to the shop's 4:5 format.
2. **Blank garment + our artwork:** a photo of a plain garment is split into the cloth's colour and its light and folds.
   The new colour, pattern, crest or print goes on the cloth, then the light and folds go back on top.

| File | What it does |
| --- | --- |
| `fabric.py` | outlines, seams and mapping of the nine blank garments; `dye()` puts a design on one |
| `art.py`, `kit.py` | the artwork: stripes, crests, texts, numbers |
| `range.py`, `prod.py` | the product list and its photos; `./go.sh all` makes everything, `./go.sh 401 402` two products |
| `cuts.py` | cut-outs for the homepage explosion and the jersey you can type on |
| `scenes.py`, `misc.py` | wide pictures for headers and the lookbook; the fold map of the live name & number preview |
| `rm.mjs` | background removal |
| `photos.txt` | ids of the source photos (see `CREDITS.md`) |

The source photos and the prepared blanks (existing prints retouched out) are too big for the repository. A real shop
uses photos of its own products, so these scripts are only needed to change the demo range.

**Setup:** Python 3.11+ with `opencv-python`, `numpy`, `scipy`, `pillow`; Node with `@imgly/background-removal-node` and
`sharp` for `rm.mjs`. Source photos in `orig/`, blanks in `in/`, and these fonts from Google Fonts in `fonts/` (lower-case
names with hyphens, e.g. `archivo-black.ttf`): Alfa Slab One, Anton, Archivo Black, Bebas Neue, Graduate, Pirata One,
Rubik Mono One, Saira Extra Condensed ExtraBold, Space Mono Bold, Yellowtail.
