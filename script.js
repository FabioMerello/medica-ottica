(() => {
  'use strict';

  // ---- Menu hamburger ----
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !e.target.closest('.site-header')) setMenu(false);
  });
  window.matchMedia('(min-width:760px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  // ---- Aperto / chiuso adesso (ora italiana) ----
  // Giorni: 0 = domenica ... 6 = sabato. Orari in minuti dalla mezzanotte.
  const HOURS = {
    1: [[930, 1140]], 2: [[540, 1140]], 3: [[540, 1140]], 4: [[540, 1140]],
    5: [[540, 1140]], 6: [[630, 1140]], 0: []
  };
  const DAYS = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  function nowInRome() {
    try {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      const get = (t) => p.find((x) => x.type === t).value;
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { day, min: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
    } catch (e) {
      const d = new Date();
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function updateStatus() {
    const el = document.getElementById('status');
    const txt = document.getElementById('status-text');
    if (!el || !txt) return;
    const { day, min } = nowInRome();

    // evidenzia il giorno di oggi nella tabella (le righe partono da lunedì)
    document.querySelectorAll('#hours-body tr').forEach((tr, i) => tr.classList.toggle('today', (i + 1) % 7 === day));

    const slots = HOURS[day] || [];
    const current = slots.find(([a, b]) => min >= a && min < b);
    if (current) {
      el.dataset.state = 'open';
      txt.textContent = 'Aperto adesso · fino alle ' + fmt(current[1]);
      return;
    }
    el.dataset.state = 'closed';
    const next = slots.find(([a]) => min < a);
    if (next) { txt.textContent = 'Chiuso ora · riapre alle ' + fmt(next[0]); return; }
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (HOURS[d].length) {
        txt.textContent = 'Chiuso ora · riapre ' + (i === 1 ? 'domani' : DAYS[d].toLowerCase()) + ' alle ' + fmt(HOURS[d][0][0]);
        return;
      }
    }
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
