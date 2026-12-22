(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Sticky header & mobile nav
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 28);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      navMenu.classList.toggle('is-open', !open);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
      });
    });

    document.addEventListener('click', (evt) => {
      if (!navMenu.classList.contains('is-open')) return;
      if (!navMenu.contains(evt.target) && !navToggle.contains(evt.target)) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
      }
    });
  }

  /* Active section highlight */
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Floating card-suit particles in the hero
     ------------------------------------------------------------------------ */
  const suitLayer = document.getElementById('hero-suits');
  if (suitLayer && !reducedMotion) {
    const suits = ['♠', '♥', '♦', '♣'];
    const coords = [
      [8, 22, 28], [22, 70, 20], [38, 16, 24], [52, 76, 18], [66, 24, 30],
      [80, 58, 22], [90, 30, 20], [14, 52, 18], [46, 44, 16], [72, 82, 24],
    ];
    const frag = document.createDocumentFragment();
    coords.forEach(([x, y, size], i) => {
      const span = document.createElement('span');
      span.className = 'suit-float';
      span.textContent = suits[i % suits.length];
      span.setAttribute('aria-hidden', 'true');
      span.style.left = `${x}%`;
      span.style.top = `${y}%`;
      span.style.fontSize = `${size}px`;
      span.style.setProperty('--dur', `${8 + (i % 4) * 1.6}s`);
      span.style.setProperty('--delay', `${(i % 5) * -1.7}s`);
      span.style.setProperty('--rot', `${(i % 2 ? 1 : -1) * (8 + i * 2)}deg`);
      frag.appendChild(span);
    });
    suitLayer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     3. Room category tabs (accessible tablist)
     ------------------------------------------------------------------------ */
  const tabs = Array.from(document.querySelectorAll('.room-tab'));
  const panels = Array.from(document.querySelectorAll('.room-panel'));

  const activateTab = (tab) => {
    const key = tab.getAttribute('data-tab');
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel) => {
      const show = panel.id === `panel-${key}`;
      panel.hidden = !show;
      panel.classList.toggle('is-active', show);
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (evt) => {
      let target = null;
      if (evt.key === 'ArrowRight' || evt.key === 'ArrowDown') {
        target = tabs[(idx + 1) % tabs.length];
      } else if (evt.key === 'ArrowLeft' || evt.key === 'ArrowUp') {
        target = tabs[(idx - 1 + tabs.length) % tabs.length];
      } else if (evt.key === 'Home') {
        target = tabs[0];
      } else if (evt.key === 'End') {
        target = tabs[tabs.length - 1];
      }
      if (target) {
        evt.preventDefault();
        target.focus();
        activateTab(target);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Scroll reveal
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     5. Emoji tile click → copy name hint / no-op friendly
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.emoji-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      const cap = tile.querySelector('figcaption');
      if (!cap) return;
      tile.classList.add('is-copied');
      window.setTimeout(() => tile.classList.remove('is-copied'), 900);
    });
  });
})();
