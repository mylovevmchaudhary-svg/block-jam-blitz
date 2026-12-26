/**
 * Crisp inline SVG icon library — keeps UI uniform across Windows/Android/iOS
 * without relying on inconsistent OS emojis.
 */
(function () {
  const SVG = {
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m21 9-6 6"/><path d="m15 9 6 6"/></svg>`,
    map: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
    restart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
    coin: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f59e0b"/><circle cx="12" cy="12" r="7.5" fill="#fbbf24" stroke="#d97706" stroke-width="1.2"/><path d="M12 7.5v9M9.5 10c0-1.1 1.1-1.8 2.5-1.8s2.5.7 2.5 1.8-1.1 1.6-2.5 1.8-2.5.8-2.5 1.9 1.1 1.8 2.5 1.8 2.5-.7 2.5-1.8" stroke="#92400e" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>`,
    star: `<svg viewBox="0 0 24 24"><path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
    streak: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 15 2 2 4-4" stroke="#34d399"/></svg>`,
    wheel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2" fill="#fbbf24" stroke="none"/><line x1="12" y1="3" x2="12" y2="9.8"/><line x1="12" y1="14.2" x2="12" y2="21"/><line x1="3" y1="12" x2="9.8" y2="12"/><line x1="14.2" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="10.4" y2="10.4"/><line x1="13.6" y1="13.6" x2="18.4" y2="18.4"/></svg>`,
    quest: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="#f43f5e" stroke="none"/></svg>`,
    shop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18"/><path d="m9 3 3 6 3-6"/></svg>`,
    rotate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
    hammer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m15 12-8.5 8.5a2.1 2.1 0 1 1-3-3L12 9"/><path d="m17.6 15 3.4-3.4a1.5 1.5 0 0 0 0-2.1l-4.5-4.5a1.5 1.5 0 0 0-2.1 0L11 8.4z"/></svg>`,
    bomb: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="14" r="7" fill="currentColor" fill-opacity="0.2"/><path d="M15.5 8.5 18 6"/><path d="M19 3v2M21 5h-2M17 3l1 1" stroke="#fbbf24"/></svg>`,
    undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>`,
    freeze: `<svg viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2.1" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="3.3" y1="7" x2="20.7" y2="17"/><line x1="20.7" y1="7" x2="3.3" y2="17"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/></svg>`,
    magnet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 4v7a6 6 0 0 0 12 0V4"/><line x1="6" y1="8" x2="9" y2="8"/><line x1="15" y1="8" x2="18" y2="8"/></svg>`,
    crown: `<svg viewBox="0 0 24 24" fill="#fbbf24"><path d="M3 18h18v2H3v-2zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3z"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    island: `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="27" rx="14" ry="5" fill="#0ea5e9" fill-opacity="0.35"/><path d="M7 25c3-5 19-5 22 0-4 2.5-18 2.5-22 0z" fill="#10b981"/><path d="M16 21V10l5 3-5 2" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="11" y="16" width="5" height="6" rx="1" fill="#a855f7"/></svg>`,
    chest: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2" fill="#f59e0b" fill-opacity="0.22"/><path d="M3 12h18"/><path d="M10 12v3h4v-3"/></svg>`,
    piggy: `<svg viewBox="0 0 24 24" fill="none" stroke="#f472b6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 11c0-3.3-3-6-7-6s-7 2.7-7 6c0 2 1 3.7 2.6 4.8L7 19h2.5l.8-1.5c.5.1 1.1.2 1.7.2s1.2-.1 1.7-.2l.8 1.5H17l-.6-3.2C18 14.7 19 13 19 11z"/><path d="M19 10h2v3h-2"/><circle cx="9.5" cy="10" r="0.8" fill="#f472b6"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.1" stroke-linejoin="round"><path d="M12 2 4 6v6c0 5.2 3.4 9.6 8 11 4.6-1.4 8-5.8 8-11V6l-8-4z"/><path d="m9 12 2 2 4-4"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6"/></svg>`
  };

  function hydrateIcons() {
    document.querySelectorAll("[data-ico]").forEach((el) => {
      const key = el.dataset.ico;
      if (SVG[key]) el.innerHTML = SVG[key];
    });
  }

  window.BJB = window.BJB || {};
  window.BJB.Icons = {
    SVG,
    hydrateIcons
  };
})();
