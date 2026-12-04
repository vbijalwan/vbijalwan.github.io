# Vishwanath Bijalwan — academic website

A responsive, dependency-free static website for GitHub Pages.

## Preview

Run `python -m http.server 8000` from the repository root and open http://localhost:8000.

## Update content

- `index.html`: homepage, selected papers, academic exchange, contact.
- `pages/`: biography, research, publication records, teaching, awards, notes, personal gallery.
- `css/styles.css`: shared responsive design.
- `js/main.js`: mobile navigation, publication search, accessible photo dialog.
- `assets/`: existing photographs and CV; `favicon.svg` is the site icon.

All navigation and content remain available without JavaScript. Search and photo enlargement progressively enhance the pages. No build step, analytics, or external font service is required.

Publication metadata is retained from the previous website; it has not been independently bibliographically audited. Citation counters have been removed because they were inconsistent between pages. Short research notes replace former blog cards with placeholder links.

Publishing requires pushing the reviewed changes to the branch configured for GitHub Pages. Confirm the repository Pages settings before deployment.
