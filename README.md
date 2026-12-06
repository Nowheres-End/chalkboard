# Nowhere’s End Chalkboard

A 4K UHD portrait (2160 × 3840, 9:16) display for Chloris Verte, Bohème Bleue, Crimson, and Detour with edge-to-edge black slate for a physically framed display, a staged chalk draw-in for lettering, ornaments, and artwork, and a dusty eraser sweep between boards. The product artwork uses isolated chalk-style illustrations adapted from the local labels. Each headline uses pressure-varying hand-lettered stroke shapes over a chalk grain texture. The supporting text uses Caveat with the same chalk grain.

## Preview and install

From the repository root, run:

```sh
python3 -m http.server 8769 --bind 127.0.0.1
```

Open http://127.0.0.1:8769/ on the same computer. To use the board on a TV, serve the contents of this directory over HTTPS and open that URL in the TV browser. Set the TV or its connected player to 4K UHD output and rotate it to portrait. The layout scales to the viewport, including on smaller preview displays. Use the browser’s install or fullscreen option when available. Once the service worker has cached the app, the board can reload offline.

Move the pointer or press a key to show the controls. Press **P** to toggle between a static illustration and the animation, **R** to replay the full draw-in, **N** or **Right Arrow** to advance, or **F** to toggle fullscreen where supported. The display advances every 22 seconds while animation is enabled. With reduced motion, manual board changes are immediate.

The board writes from top to bottom. Headline letters follow their individual stroke centerlines. Illustrations and botanicals are mounted as inline SVG paths. The contours animate directly in drawing order before their shading is added. Dividers and headlines draw their own SVG strokes. [Rough.js](https://roughjs.com/) 4.6.6 generates the uneven dividers and is bundled locally. The fixed gold wordmark uses an SVG traced from the original full-color asset.

The illustration, sprig, and wordmark SVGs contain vector paths. Run `uv run tools/trace-art.py` from the repository root to regenerate them from the source artwork. The slate, chalk grain, dust marks, and supporting lettering also render as SVG. The browser install icons stay PNG for compatibility. Run `uv run tools/outline-lettering.py` to regenerate the Caveat SVG outlines. Stroke paths and animation are in `art-strokes.js`, `strokes.js`, and `board.css`, and the eraser timing is in `board.css`. After changing a cached asset, increment the cache version in `sw.js`.

## Sales and history boards

The rotation opens with free samples and displays a $60 bottle price throughout. The two short history boards cover the Paris café Green Hour and the traditional cold-water louche. The sampling glass, fountain, and louche have their own dry-chalk illustrations in the same sage, ivory, and ochre palette.

- [RISD Museum on Paris café culture and the Green Hour](https://alteredstates.risdmuseum.org/)
- [Science Museum Group on the traditional absinthe fountain](https://collection.sciencemuseumgroup.org.uk/objects/co121590/drink-dispenser-france-1840-1910)
- [Contemporary account of absinthe clouding in the glass](https://pmc.ncbi.nlm.nih.gov/articles/PMC6108674/)

The corner sketches in `botanicals.js` are based on the garden illustrations and label botanical lists in the sibling Coaster project. The boards share a wormwood sketch and use mint, fennel, hibiscus, or calendula as a companion accent. Each botanical gesture is its own SVG path and finishes drawing before the next begins.
