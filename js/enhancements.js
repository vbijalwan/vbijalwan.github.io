/* Progressive enhancements: no external search, no client-side credentials. */
(() => {
  'use strict';
  const root = new URL('../', document.currentScript.src);
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }
  };
  const themeButton = document.getElementById('themeToggle');
  const preferred = matchMedia('(prefers-color-scheme: dark)');
  let savedTheme = storage.get('vb-theme');
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const dark = theme === 'dark';
    themeButton?.setAttribute('aria-pressed', String(dark));
    themeButton?.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  }
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : preferred.matches ? 'dark' : 'light');
  themeButton?.addEventListener('click', () => {
    savedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    storage.set('vb-theme', savedTheme); applyTheme(savedTheme);
  });
  preferred.addEventListener('change', () => { if (!savedTheme) applyTheme(preferred.matches ? 'dark' : 'light'); });

  const filters = [...document.querySelectorAll('[data-filter]')];
  const works = [...document.querySelectorAll('.explorer-card')];
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    works.forEach(card => { card.hidden = button.dataset.filter !== 'all' && card.dataset.topic !== button.dataset.filter; if (!card.hidden) count++; });
    const status = document.getElementById('explorerStatus');
    if (status) status.textContent = `${count} selected works and activities`;
  }));

  const openSearch = document.getElementById('siteSearchOpen');
  if (openSearch) {
    const dialog = document.createElement('dialog');
    dialog.className = 'site-search-dialog'; dialog.setAttribute('aria-labelledby', 'siteSearchTitle');
    const top = document.createElement('div'); top.className = 'search-dialog-top';
    const title = document.createElement('h2'); title.id = 'siteSearchTitle'; title.textContent = 'Explore the website';
    const close = document.createElement('button'); close.className = 'search-close'; close.type = 'button'; close.textContent = 'Close ×';
    top.append(title, close);
    const label = document.createElement('label'); label.htmlFor = 'siteSearchInput'; label.textContent = 'Search papers, people, talks or topics';
    const input = document.createElement('input'); input.id = 'siteSearchInput'; input.type = 'search'; input.placeholder = 'Try “gait”, “SCOF” or “Vietnam”…'; input.autocomplete = 'off';
    const status = document.createElement('p'); status.className = 'search-status'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
    const results = document.createElement('ul'); results.className = 'site-search-results'; results.setAttribute('aria-label', 'Search results');
    dialog.append(top, label, input, status, results); document.body.append(dialog);
    let index = null; let loading = null; let returnFocus = null;
    const words = value => value.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    function render() {
      results.replaceChildren();
      if (!index) return;
      const query = words(input.value.trim()); const terms = query.split(/\s+/).filter(Boolean);
      if (!terms.length) { status.textContent = 'Search this site’s publications and academic activities. Your query stays in your browser.'; return; }
      const matches = index.map(record => {
        const titleText = words(record.title); const body = words(record.text);
        return { record, score: terms.every(term => titleText.includes(term) || body.includes(term)) ? terms.reduce((n, term) => n + (titleText.includes(term) ? 4 : 1), 0) : 0 };
      }).filter(item => item.score).sort((a,b) => b.score-a.score).slice(0,8);
      status.textContent = matches.length ? `${matches.length} result${matches.length === 1 ? '' : 's'} shown. Tab through the links to explore.` : 'No matches. Try a shorter topic, name or paper title.';
      matches.forEach(({record}) => {
        const item = document.createElement('li'); const link = document.createElement('a');
        link.href = new URL(record.url, root).href;
        const type = document.createElement('small'); type.textContent = record.type;
        const heading = document.createElement('strong'); heading.textContent = record.title;
        const excerpt = document.createElement('span');
        const position = Math.max(0, words(record.text).indexOf(terms[0])); const start = Math.max(0, position-55);
        excerpt.textContent = (start ? '…' : '') + record.text.slice(start,start+180) + (record.text.length > start+180 ? '…' : '');
        link.append(type,heading,excerpt); item.append(link); results.append(item);
      });
    }
    async function show() {
      if (dialog.open) return;
      returnFocus = document.activeElement;
      dialog.showModal(); document.body.classList.add('dialog-open'); input.focus();
      if (!index) {
        status.textContent = 'Loading the website index…';
        try {
          loading ||= fetch(new URL('assets/search-index.json',root), { credentials: 'same-origin' }).then(response => { if (!response.ok) throw Error('Index unavailable'); return response.json(); }).finally(() => { loading=null; });
          const data = await loading; if (!Array.isArray(data)) throw Error('Invalid index'); index=data;
        } catch { status.textContent = 'Search is temporarily unavailable. You can still browse using the navigation links.'; return; }
      }
      render();
    }
    openSearch.addEventListener('click', show);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => { document.body.classList.remove('dialog-open'); returnFocus?.focus(); });
    dialog.addEventListener('click', event => {
      const box=dialog.getBoundingClientRect();
      if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close();
      if (event.target.closest('a')) dialog.close();
    });
    input.addEventListener('input', render);
    document.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase()==='k' && !document.querySelector('dialog[open]:not(.site-search-dialog)')) { event.preventDefault(); show(); }
    });
  }

  const viewCount = document.getElementById('homepageViewCount');
  if (viewCount) {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) {
      viewCount.textContent = 'Not counted';
    } else if (location.hostname !== 'vbijalwan.github.io') {
      viewCount.textContent = 'Preview';
    } else {
      // Use the provider's SVG badge directly, so the counter does not depend on cross-origin JSON requests.
      // Only one badge request per page load; never retry an increment automatically.
      const badge = new Image();
      badge.alt = 'Live homepage page-view count';
      badge.className = 'homepage-counter-badge';
      badge.referrerPolicy = 'no-referrer';
      viewCount.textContent = 'Loading…';
      const timeout = setTimeout(() => { viewCount.textContent = 'Counter temporarily unavailable'; }, 12000);
      badge.addEventListener('load', () => {
        clearTimeout(timeout);
        if (badge.naturalWidth > 0) viewCount.replaceChildren(badge);
        else viewCount.textContent = 'Counter temporarily unavailable';
      }, {once:true});
      badge.addEventListener('error', () => {
        clearTimeout(timeout);
        viewCount.textContent = 'Counter temporarily unavailable';
      }, {once:true});
      badge.src = 'https://hits.sh/vbijalwan.github.io.svg?label=page%20views&color=267e74&labelColor=14243d&style=for-the-badge';
    }
  }
})();
