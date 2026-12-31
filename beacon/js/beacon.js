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
     2. Floating light motes in the hero
     ------------------------------------------------------------------------ */
  const moteLayer = document.getElementById('hero-motes');
  if (moteLayer && !reducedMotion) {
    const marks = ['✦', '✧', '•', '✦', '·', '✧'];
    const coords = [
      [7, 24, 18], [19, 72, 14], [33, 18, 16], [46, 78, 12], [59, 26, 20],
      [71, 62, 15], [84, 34, 14], [92, 58, 12], [27, 46, 10], [64, 80, 16],
    ];
    const frag = document.createDocumentFragment();
    coords.forEach(([x, y, size], i) => {
      const span = document.createElement('span');
      span.className = 'mote-float';
      span.textContent = marks[i % marks.length];
      span.setAttribute('aria-hidden', 'true');
      span.style.left = `${x}%`;
      span.style.top = `${y}%`;
      span.style.fontSize = `${size}px`;
      span.style.setProperty('--dur', `${9 + (i % 4) * 1.8}s`);
      span.style.setProperty('--delay', `${(i % 5) * -1.9}s`);
      frag.appendChild(span);
    });
    moteLayer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     3. Command group tabs (accessible tablist)
     ------------------------------------------------------------------------ */
  const tabs = Array.from(document.querySelectorAll('.cmd-tab'));
  const panels = Array.from(document.querySelectorAll('.cmd-panel'));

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
     4. Copy-to-clipboard buttons for dwallet tip commands
     ------------------------------------------------------------------------ */
  const copyStatus = document.getElementById('copy-status');

  const announceCopy = (message) => {
    if (!copyStatus) return;
    copyStatus.textContent = message;
  };

  const copyText = (text) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(
        () => true,
        () => legacyCopy(text)
      );
    }
    return Promise.resolve(legacyCopy(text));
  };

  const legacyCopy = (text) => {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (err) {
      return false;
    }
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    const original = btn.textContent;
    let resetTimer = null;

    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy') || '';
      copyText(text).then((ok) => {
        btn.classList.toggle('is-copied', ok);
        btn.textContent = ok ? 'Copied!' : 'Select & copy';
        announceCopy(ok ? `Copied: ${text}` : `Could not copy automatically. Command: ${text}`);
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.textContent = original;
        }, 1600);
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Boost payout preview switch (Base 1x / Double 2x / Quadruple 4x)
     ------------------------------------------------------------------------ */
  const boostButtons = Array.from(document.querySelectorAll('.boost-btn'));
  const boostNote = document.getElementById('boost-switch-note');
  const payoutValues = Array.from(document.querySelectorAll('[data-base-mc]'));
  const payoutModeTags = Array.from(document.querySelectorAll('[data-payout-mode]'));

  const formatMillicents = (mc) => {
    const safe = Math.round(Number(mc) || 0);
    const dollars = Math.floor(safe / 100000);
    const rem = String(safe % 100000).padStart(5, '0');
    let frac = rem.replace(/0+$/, '');
    if (frac.length < 2) frac = frac.padEnd(2, '0');
    return `$${dollars}.${frac}`;
  };

  const applyBoost = (multiplier) => {
    boostButtons.forEach((btn) => {
      const active = Number(btn.getAttribute('data-multiplier')) === multiplier;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    payoutValues.forEach((el) => {
      const minBase = Number(el.getAttribute('data-base-mc')) || 0;
      const maxBase = Number(el.getAttribute('data-base-max-mc')) || 0;
      const minVal = formatMillicents(minBase * multiplier);
      if (maxBase > 0) {
        el.textContent = `${minVal} – ${formatMillicents(maxBase * multiplier)}`;
      } else {
        el.textContent = minVal;
      }
    });

    const modeLabel = multiplier === 1 ? 'base' : `${multiplier}x`;
    payoutModeTags.forEach((tag) => {
      tag.textContent = modeLabel;
    });

    if (boostNote) {
      if (multiplier === 1) {
        boostNote.textContent = 'Showing base payouts';
      } else if (multiplier === 2) {
        boostNote.innerHTML = 'Showing payouts during a <strong>2x Double Payout</strong> session';
      } else {
        boostNote.innerHTML = 'Showing payouts during a <strong>4x Quadruple Payout</strong> session';
      }
    }
  };

  boostButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyBoost(Number(btn.getAttribute('data-multiplier')) || 1);
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll glide (content is always visible; this only adds a short
     entrance animation when a block first scrolls into view)
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion && revealEls.length) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }
})();
