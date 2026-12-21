# Product images

Every garment in the catalogue is an original design. The pictures are made here, not photographed: a cloth simulation
gives each shape its folds, Blender renders it once, and a compositor prints any number of colourways on it.

| File | What it does |
| --- | --- |
| `pat.py`, `sim.py`, `shapes.py` | patterns, sewing and cloth simulation for the 13 shapes (tee, jersey, polo, crew, hoodie, zip hoodie, track jacket, racing jacket, puffer, windbreaker, sherpa, trousers, shorts) |
| `render.py` | renders one shape and view to EXR: `OUT=hd python render.py hoodie front 1000 16` (about 6 GB of memory, 1–2 minutes) |
| `art.py`, `kit.py`, `catalogue.py` | prints, stripes, crests and the product list; `python catalogue.py` writes `products.json` |
| `comp.py`, `make.py` | puts a design on a render: `python make.py OUT 1000 hd 401 402` writes the photos of products 401 and 402 |
| `hero.py`, `shade.py` | homepage and share images; the fold map used by the live name & number preview |

**Add a colourway:** add one `add(…)` line in `catalogue.py`, run `make.py` for its id, copy the files to
`public/images/p/` and the line from `products.json` to `src/data/products.json`.

**Setup:** Python 3.11+ with `bpy`, `numpy`, `scipy`, `pillow` and `OpenImageIO`. Put these fonts from Google Fonts in
`fonts/` (lower-case names with hyphens, e.g. `archivo-black.ttf`): Alfa Slab One, Anton, Archivo Black, Bebas Neue,
Graduate, Pirata One, Rubik Mono One, Saira Extra Condensed ExtraBold, Space Mono Bold, Yellowtail.
