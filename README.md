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

All navigation and content remain available without JavaScript. Search and photo enlargement progressively enhance the pages. No build step or external font service is required. The optional homepage page-view counter uses CounterAPI as documented below.

Publication metadata is retained from the previous website; it has not been independently bibliographically audited. Citation counters have been removed because they were inconsistent between pages. Short research notes replace former blog cards with placeholder links.

Publishing requires pushing the reviewed changes to the branch configured for GitHub Pages. Confirm the repository Pages settings before deployment.

## Discovery and appearance

The shared `css/enhancements.css` and `js/enhancements.js` add light/dark themes, a keyboard-accessible search dialog (Ctrl/Cmd+K), and the homepage research explorer. Theme preferences stay in the visitor's browser. Search queries are matched locally against `assets/search-index.json` and are not sent to an external search provider.

After editing page content, run `python tools/generate_search_index.py`. Give new section headings stable IDs to make them searchable. The homepage collection count describes records actually listed in Publications, not lifetime publication output.

## Homepage counter

The homepage makes one credential-free CounterAPI request to `https://counterapi.com/api/vbijalwan.github.io/view/homepage` per homepage load. It shows approximate page loads since 5 December 2026, including repeats, rather than unique visitors. The site sends no name, email, or custom identity fields, uses no-referrer requests, and skips counting when Do Not Track or Global Privacy Control is enabled. CounterAPI receives the normal network request. The counter displays `Unavailable` if the service fails; it never substitutes a fake count. Development hosts do not increment it. This public service is not an audited analytics system.

The four homepage spotlights use verified DAAD, convention, research-acceptance, and mentorship sources. LinkedIn's sign-in-only Featured collection and the recommendation letter were not accessible during this update; do not invent endorsements or quotations.
