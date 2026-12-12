# TAMĞA — The Steppe Remembers

An interactive atlas of Kazakhstan’s petroglyph heritage, prepared as a replaceable sample collection for **Seminar 1, Part 2, Task 1**.

Target address: **https://map.shevn.in**. Hosting: GitHub Pages. DNS: Hostinger. No application server, paid hosting plan, API key, or build step is needed.

## Explore the atlas

- Drag, scroll, pinch, or use the zoom controls to move around the map.
- Search place names and descriptions; combine a region, historical period, and motif filters.
- Select numbered clusters to zoom into neighboring sites.
- Open a site’s Overview, Evidence & sources, and My notes tabs.
- Save places to the Field journal.
- Open the Seminar board for a working research structure and a two-minute presentation timer.
- Use Bring your research to add/edit records, export a JSON collection, or review and merge an import.

**Edits, notes, and saved places are local to the current browser.** They are not automatically synchronized or published. Export a collection to preserve or share them. To update the public default collection, replace `assets/sites.json` in this repository with the reviewed site-record array and commit the change. Visitors with a locally edited collection retain that collection; they can import the updated records to merge it.

## Run locally

Serve this directory with any static web server. For example:

```sh
python3 -m http.server 8080
```

Then open `http://localhost:8080`. Opening the HTML as a `file://` URL will not reliably allow the JSON data files to load.

## GitHub Pages

In **Settings → Pages**, publish the `main` branch from **/ (root)**. The repository contains `.nojekyll` so the files are served directly. Set the custom domain to `map.shevn.in` and enable HTTPS after GitHub issues the certificate.

In Hostinger’s DNS zone for `shevn.in`, the web record is:

| Type | Name | Target |
| --- | --- | --- |
| CNAME | map | psyhocow.github.io |

The target has no protocol or repository path. The `CNAME` file in this repository preserves the custom-domain setting for branch-based publishing. Other domain and mail records are independent of this site.

## Research scope

Eight sample records are supplied: Tanbaly, Kulzhabasy, Eshkiolmes, Bayan-Zhurek, Arpaozen, Sauyskandyk, Terekty Aulie, and Baikonyr. The group must review its required readings, verify outside sources, replace sample material, and write its own interpretation before submitting coursework.

Each record includes a name, region, representative coordinates, period and motif tags, description, facts, archaeological evidence, contemporary-relevance discussion, and source links. `sample: true` distinguishes initial examples from team research.

Tanbaly is a UNESCO World Heritage property. The Zhetysu and Karatau entries cite Kazakhstan’s **Tentative List submissions**, a different status. Published carving totals and some coordinates differ between catalogues. The Arpaozen and Sauyskandyk markers explicitly flag coordinate disagreement. Coordinates identify general archaeological landscapes, not individual panels or visitor routes.

The interface’s modern Kazakh-inspired ornament does not attribute all ancient carvings to a single ethnic group. Interface motif drawings are original illustrations, not archaeological tracings. Optional connecting lines are a study aid, not evidence of historical travel routes.

## Files

- `index.html`, `styles.css`, `refinements.css`, `app.js`: application.
- `assets/sites.json`: editable default collection.
- `assets/kazakhstan-map.svg`: geographic base map.
- `assets/map-metadata.json`: projection and geographic provenance.
- `assets/visual-credits.json`: photograph authors, sources, licences, and changes.
- `assets/fonts/`: locally bundled fonts and their SIL Open Font License texts.
- `tools/build-map.py`: Natural Earth map generator.
- `tools/validate.mjs`: data, import-boundary, and local-asset checks.

All application assets are local to the site. The app sends no notes or research to a server and has no analytics. Source links open external websites only when selected.

## Credits

Cartographic data: **Natural Earth**, public domain. Borders are modern geographic context; mountain symbols and surface coloring are decorative. The regional projection is defined in map metadata; the scale bar is approximate at 48° N.

Photographs: **Stomac**, **Tokatosha**, **Yakov Fedorov**, and **Coopypasted**, via Wikimedia Commons, under the CC BY-SA licences listed individually in `assets/visual-credits.json`. Images were resized and converted to WebP. Photograph licences apply to their respective images. The Sources panel links original files and licence terms.

Fonts: **Manrope** and **Cormorant Garamond**, SIL Open Font License 1.1.

Experience reference: [HoYoLAB interactive map](https://act.hoyolab.com/ys/app/interactive-map/index.html?lang=en-us). Sample-topic reference: [Petroglyphs of Central Asia](https://petroglyphs.vercel.app/en). The interface does not use HoYoLAB map artwork or game assets.

## AI assistance

ChatGPT assisted with software development, map styling, and initial source-linked sample summaries. The team should disclose that assistance and supply its own final research, source evaluation, and historical analysis. Seminar 2’s Kül Tegin assignment remains separate.
