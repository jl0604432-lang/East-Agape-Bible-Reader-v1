# OpenScripture Study

An open-source, zero-build **Biblical Study & Research Web Application** built with pure HTML5, CSS3, and Vanilla JavaScript. Ready to host directly on **GitHub Pages** and embed into **WordPress** via `<iframe>`.

## Features

- **Single & Parallel Translation Comparison** with automatic `dir="rtl"` / `dir="ltr"` column formatting.
- **Offline Caching** via `localStorage` for instant repeat chapter loading.
- **Original Languages & Strong's Lexicon** (Hebrew/Greek root, transliteration, Strong's ID, and bilingual Arabic/English glosses).
- **Interactive Biblical GIS Map** powered by Leaflet.js, OpenStreetMap, and OpenBible.info geocoding coordinates.
- **Study Notes & Commentaries ("التفسير والدراسة")** connected to HelloAO Free Bible API with a modular slot for public-domain Arabic commentaries.
- **PowerPoint-Style Fullscreen Presentation Mode** with live background color, text color, font family, and font size customization, plus keyboard (`ArrowRight`, `ArrowLeft`, `Space`, `ESC`) navigation.
- **Instant Search, Copy & Share** with a floating verse action toolbar.

## Open-Source Data Sources & Attributions

- **Bible Translations:** [getBible v2 Open API](https://api.getbible.net/v2/translations.json) & fallback reference [thiagobodruk/bible](https://github.com/thiagobodruk/bible)
- **Strong's Hebrew & Greek Lexicon:** [OpenScriptures Strong's](https://github.com/openscriptures/strongs), [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data), & [Bolls.life Open API](https://bolls.life/)
- **Interactive Biblical Maps:** [Leaflet.js](https://leafletjs.com/), [OpenStreetMap](https://www.openstreetmap.org/), & [OpenBible.info Geocoding Data](https://github.com/openbibleinfo/Bible-Geocoding-Data)
- **Commentaries:** [HelloAO Free Bible API](https://bible.helloao.org/api/available_commentaries.json) & [Scrollmapper Bible Databases](https://github.com/scrollmapper/bible_databases)

## Hosting on GitHub Pages

1. Push `index.html`, `style.css`, `app.js`, and `README.md` to a GitHub repository.
2. Go to **Settings → Pages → Source**, select `main` branch and `/ (root)`, and save.
3. Your live app will be available at `https://<username>.github.io/<repo-name>/`.

## Responsive WordPress `<iframe>` Embed Snippet

```html
<div style="position:relative; width:100%; height:85vh; min-height:680px; border:1px solid #e2e8f0; border-radius:10px; overflow:hidden;">
  <iframe
    src="https://<username>.github.io/<repo-name>/"
    title="OpenScripture Study — Biblical Study & Research App"
    style="width:100%; height:100%; border:0;"
    allow="fullscreen; clipboard-write"
    loading="lazy">
  </iframe>
</div>