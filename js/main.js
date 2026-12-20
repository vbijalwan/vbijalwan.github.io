'use strict';
document.documentElement.classList.add('js');
const toggle = document.getElementById('navToggle');
const nav = document.getElementById('primaryNav');
function closeMenu() { nav?.classList.remove('open'); toggle?.setAttribute('aria-expanded', 'false'); }
toggle?.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); nav?.classList.toggle('open', open); });
document.addEventListener('click', event => { if (!event.target.closest('.topbar')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav?.classList.contains('open')) { closeMenu(); toggle.focus(); } });
nav?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
const photos = document.querySelectorAll('.photo-grid figure');
if (photos.length) {
 const dialog = document.createElement('dialog'); dialog.setAttribute('aria-label', 'Photo viewer');
 const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close ×';
 const image = document.createElement('img'); const caption = document.createElement('p');
 dialog.append(close, image, caption); document.body.append(dialog);
 close.addEventListener('click', () => dialog.close());
 dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
 dialog.addEventListener('click', event => { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); });
 photos.forEach(figure => { const photo = figure.querySelector('img'); if (!photo) return; const button = document.createElement('button'); button.type = 'button'; button.className = 'photo-link'; button.setAttribute('aria-label', `Enlarge: ${photo.alt}`); photo.before(button); button.append(photo); button.addEventListener('click', () => { image.src = photo.src; image.alt = photo.alt; caption.textContent = figure.querySelector('figcaption')?.textContent || ''; dialog.showModal(); document.body.classList.add('dialog-open'); }); });
}
