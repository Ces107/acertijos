// One touch shows the answer (it is a <details>, so it also works without this file). Here: the drawing changes, the riddle is sent without its answer, and what happens is counted without names.
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search), all = (s, r = document) => [...r.querySelectorAll(s)];
  const ours = (() => { try { const q = Q.get('nosotros'), k = 'adivina:nosotros'; if (q !== null) { localStorage.setItem(k, q === '0' ? '0' : '1'); } return location.hostname !== 'cesio.es' || localStorage.getItem(k) === '1'; } catch (e) { return location.hostname !== 'cesio.es'; } })();
  const src = (() => {
    const w = Q.get('de'); if (['wa', 'fb', 'tt', 'ig', 'yt', 'g', 'press', 'link'].includes(w)) { return w; } let h = ''; try { h = new URL(document.referrer).hostname; } catch (e) { return 'direct'; }
    return (Object.entries({ fb: /(^|\.)(facebook\.com|fb\.me)$/, wa: /(^|\.)(whatsapp\.com|wa\.me)$/, tt: /(^|\.)tiktok\.com$/, ig: /(^|\.)instagram\.com$/, yt: /(^|\.)(youtube\.com|youtu\.be)$/, g: /(^|\.)google\.[a-z.]+$/ }).find((e) => e[1].test(h)) || ['link'])[0];
  })();
  const seen = new Set(), page = +document.body.dataset.n, tell = (ev, block) => { const k = ev + block; if (ev !== 'share' && seen.has(k)) { return; } seen.add(k); if (!ours) { try { navigator.sendBeacon('https://gamekit-api.onrender.com/v1/city/web', new Blob([JSON.stringify({ ev, city: 'acertijos', block, src, how: '' })], { type: 'text/plain' })); } catch (e) { /* nothing is lost */ } } };
  tell('open', page);
  const shelf = 'IntersectionObserver' in window ? new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) { tell('shelf', +e.target.closest('.ac').dataset.n); shelf.unobserve(e.target); } }), { threshold: .5 }) : null;
  for (const S of all('.ac')) {
    const n = +S.dataset.n, D = S.querySelector('details'), next = S.nextElementSibling;
    D.addEventListener('toggle', () => { S.classList.toggle('on', D.open); if (D.open) { tell('play', n); if (shelf) { shelf.observe(S.querySelector('.lib')); } } });
    if (D.open) { S.classList.add('on'); }
    S.querySelector('.sig').addEventListener('click', (e) => { if (next) { e.preventDefault(); next.scrollIntoView(); } });
    S.querySelector('.lib a').addEventListener('click', () => tell('book', n));
    S.querySelector('.env').addEventListener('click', (e) => {
      tell('share', n); const url = 'https://cesio.es/acertijos/' + S.dataset.s + '/', text = S.querySelector('p.q').textContent;
      if (navigator.share) { e.preventDefault(); navigator.share({ text: text + '\n\n' + url + '?de=wa' }).catch(() => {}); }
    });
  }
})();
