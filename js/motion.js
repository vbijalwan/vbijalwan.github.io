/* Progressive motion: content stays visible without JavaScript. */
(() => {
 'use strict';
 if (!Element.prototype.animate) return;
 const preference = matchMedia('(prefers-reduced-motion: reduce)');
 const active = new Set();
 function play(element, frames, options = {}) {
  if (preference.matches) return;
  const animation = element.animate(frames, {duration:420, easing:'cubic-bezier(.2,.7,.2,1)', ...options});
  active.add(animation);
  animation.finished.catch(() => {}).finally(() => active.delete(animation));
 }
 let observer;
 if ('IntersectionObserver' in window && !preference.matches) {
  observer = new IntersectionObserver(entries => {
   entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    play(entry.target, [{opacity:.25, transform:'translateY(16px)'},{opacity:1, transform:'translateY(0)'}]);
   });
  }, {threshold:.08});
  document.querySelectorAll('.section-heading,.mentor-card,.photo-grid figure,.award-entry,.journey-stop,.student-card').forEach(element => {
   if (element.getBoundingClientRect().top > innerHeight) observer.observe(element);
  });
 }
 const cards = [...document.querySelectorAll('.explorer-card')];
 document.querySelectorAll('[data-filter]').forEach(button => {
  let before;
  button.addEventListener('click', () => {
   before = new Map(cards.filter(card => !card.hidden).map(card => [card, card.getBoundingClientRect()]));
  }, true);
  button.addEventListener('click', () => {
   cards.filter(card => !card.hidden).forEach(card => {
    const old = before?.get(card), now = card.getBoundingClientRect();
    play(card, old ? [{transform:`translate(${old.left-now.left}px,${old.top-now.top}px)`},{transform:'translate(0,0)'}] : [{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}], {duration:300});
   });
  });
 });
 document.querySelectorAll('.journey-stop').forEach(details => details.addEventListener('toggle', () => {
  if (details.open) details.querySelectorAll('p,a').forEach(child => play(child,[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],{duration:250}));
 }));
 document.querySelectorAll('.photo-link').forEach(button => button.addEventListener('click', () => {
  const dialog = document.querySelector('dialog[open]');
  if (dialog) play(dialog,[{opacity:0,transform:'translateY(12px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:240});
 }));
 preference.addEventListener('change', event => {
  if (event.matches) { observer?.disconnect(); active.forEach(animation => animation.cancel()); }
 });
})();
