"""Rebuild the static site search index after changing HTML content."""
from pathlib import Path
import html
import json
import re

ROOT = Path(__file__).resolve().parents[1]

def text(markup):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', markup))).strip()

records = []
for page in [ROOT / 'index.html', *sorted((ROOT / 'pages').glob('*.html'))]:
    if page.stem == 'personal':
        continue
    source = page.read_text()
    main = re.search(r'<main\b[^>]*>(.*?)</main>', source, re.S)[1]
    title = text(re.search('<title>(.*?)</title>', source, re.S)[1]).split(' — ')[0]
    relative = page.relative_to(ROOT).as_posix()
    records.append({'title': title, 'text': text(main)[:1000], 'url': relative, 'type': 'Page'})
    headings = list(re.finditer(r'<h2[^>]*id="([^"]+)"[^>]*>(.*?)</h2>', main, re.S))
    for i, heading in enumerate(headings):
        end = headings[i + 1].start() if i + 1 < len(headings) else len(main)
        records.append({'title': text(heading[2]), 'text': text(main[heading.end():end])[:12000],
                        'url': relative + '#' + heading[1], 'type': title})
(ROOT / 'assets/search-index.json').write_text(json.dumps(records, ensure_ascii=False))
print(f'Indexed {len(records)} pages and sections.')
