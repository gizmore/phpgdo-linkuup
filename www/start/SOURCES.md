# Files of the start page

`StartPage.php` renders `tpl/page/start.php` and copies this folder to `assets/lup-start-<fingerprint>/`.
Texts: `lang/start_de.php`, `lang/start_en.php`. Check: `php tests/start-page.php`.
Switch: module setting `lup_start_page`. Off shows the previous welcome page.

| File | Purpose |
|---|---|
| `start.js` | Timeline. Everything visible follows from the scroll position. |
| `bild.js` | Draws globe, city, café and glass with WebGL 2. |
| `helfer.js` | Worker that loads and decodes pictures beside the scrolling. |
| `medien/stadt-*.bin` | City flight as a row of WebP pictures plus motion data, one file for phones and one for wide screens. Directory in `stadt-*.json`. |
| `medien/ersatz-*.webp` | Still pictures for browsers without WebGL 2 and for data saver mode. |
| `medien/teilen-*.jpg` | Picture for shared links, 1200 × 630, German and English. |
| `app/` | Views of the LinkUUp app with made-up names and messages. No real accounts, no network access. |

## Origin and licences

| Material | Source |
|---|---|
| Globe | NASA GIBS: Blue Marble, Black Marble, VIIRS |
| Aerial image, building models | © GeoBasis-DE/LGLN 2026, CC BY 4.0, data modified |
| Streets, places | © OpenStreetMap contributors, ODbL |
| Figures in the city | Microsoft Rocketbox, MIT |
| Furniture, surfaces | Poly Haven, CC0 |
| Icons | Material Icons, Apache 2.0 |
| Typefaces | Ubuntu (Ubuntu Font Licence 1.0), Roboto (Apache 2.0). Licence texts lie beside the fonts. |
| People in the café and in the app views | Made with AI, no real persons |
