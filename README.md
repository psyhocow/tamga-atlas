# TAMĞA · Petroglyphs of Central Asia

An interactive English term poster for Seminar 1, Part 2, Task 1, History of Kazakhstan. Published at [map.shevn.in](https://map.shevn.in) on GitHub Pages from the root of main.

The regional view represents all 12 sites. Nearby markers merge into a numbered circle when they are too close to distinguish. Select a number to zoom in and separate its sites, or choose a site directly from **All petroglyphs**. Open any site for the evidence, a comparison with Kazakhstan today, sources and group credits.

Drag the map, pinch or scroll to zoom, or use the zoom buttons. With the map focused, arrow keys move it, plus and minus zoom, and Home restores the overview. Escape closes a menu or entry. Links such as [Tamgaly](https://map.shevn.in/#tamgaly) open the corresponding entry.

Each site has at least two photos. Tap a panel photo to open the full-window gallery. Swipe horizontally, use the arrow buttons or keys, or select a thumbnail. Close with Escape or the × button to return to the same panel.

## Content

Group CS-2603 — Yeskendir Kambar, Yegor Shevnin, Anatoliy Kaliyev and Amina Syrlybayeva. ChatGPT (Codex) helped compare the supplied research with published sources, draft English entries and implement and test the map.

The assigned reading is Yuval Noah Harari, *Sapiens* (HarperCollins, 2018), pp. 11–167. Chapter 3 raises a question about what archaeological objects reveal about belief. Each entry separates material evidence from interpretation. The national chapters in Jean Clottes (ed.), *Rock Art in Central Asia* (ICOMOS, 2011), heritage inventories and published studies supply place-specific evidence.

### Source assessment

| Source | Currency and authority | Relevance, accuracy and purpose |
| --- | --- | --- |
| ICOMOS, 2011 | Named specialists and documented fieldwork | A comparative heritage survey. Useful for motifs and historical field counts. More recent records are used for status. |
| UNESCO World Heritage Centre | Official Tanbaly record and national Tentative List submissions | Used for locations and site descriptions. Submissions advocate listing and their interpretations need independent corroboration. Only Tanbaly is labelled as inscribed here. |
| Freire-Lista et al., 2026 | Published laboratory study in *Heritage* | Physical measurements from twelve blocks at Saimaluu-Tash I help explain visibility and weathering. They cannot establish a total for the valley. |
| Murujuga nomination, p. 177 | Comparative section in an Australian heritage submission | Gives the approximate number of individual engravings at Saimaluu-Tash. The Kyrgyz inventory counts stones. |
| National history and archaeology portals | Public educational and archaeological records, some undated | Support local context and site inventories. The specialist survey is preferred where chronology is disputed. |
| Silk Road Adventures | Travel gazetteer, secondary source | Photo archives and the approximate position of Kyrk-Deshik. Muradova supplies the archaeological evidence. |

Each source link and its limitations are in the relevant entry. Photo credits link to the originals and their licences or source articles. The photographs from Silk Road Adventures require source attribution. Its Kyrk-Deshik article labels the two photographs at the level of the Butentau upland. See assets/visual-credits.json for the full list.

## Development

Open index.html directly in a browser. There is no server dependency, build step, tracking or third-party map request. The earlier journal data in browser storage remains untouched. Edit the reviewed records and sources in assets/sites.js. The earlier assets/sites.json sample dataset, Kazakhstan-only SVG and refinements stylesheet are not loaded.

Run `node tools/validate.mjs` after editing. Photographs are hosted locally. Keep the galleries in assets/sites.js in sync with assets/visual-credits.json so attribution works offline. Cormorant Garamond and Manrope are distributed with SIL Open Font License texts in assets/fonts.

To regenerate the WebP map, install Pillow and NumPy and unpack the [Natural Earth](https://www.naturalearthdata.com/) public-domain 1:50m shapefiles for Admin 0 Countries, Lakes and Rivers + Lake Centerlines in one folder. Use `python3 tools/build-map.py /path/to/shapes`. The paper texture is deterministic. The country identifiers in the script follow the record order of the supplied Natural Earth dataset. Verify those identifiers when changing dataset versions.

The regional equirectangular map has bounds 33°E–99°E and 22°N–64°N. Each degree spans 68 horizontal pixels or 92 vertical pixels at native resolution. Coordinates locate landscapes rather than individual carvings. Modern borders and water features provide orientation. The hill symbols and marker designs are illustrations.
