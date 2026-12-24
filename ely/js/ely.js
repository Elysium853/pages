(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Nav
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
     2. Subtle Hero Starfield
     ------------------------------------------------------------------------ */
  const starLayer = document.getElementById('hero-stars');
  if (starLayer && !reducedMotion) {
    const coords = [
      [8, 18, 12, 4.2, 0.3],
      [22, 68, 10, 5.4, 1.1],
      [42, 14, 14, 6.1, 0.6],
      [56, 70, 9, 4.7, 2.0],
      [72, 18, 15, 5.7, 0.9],
      [86, 38, 11, 5.0, 1.7],
      [80, 80, 13, 6.4, 0.8],
      [62, 32, 9, 5.2, 2.4],
      [32, 86, 11, 5.8, 0.5],
      [94, 64, 10, 4.5, 1.4],
      [16, 44, 8, 4.9, 2.8],
      [48, 48, 9, 5.6, 1.9],
    ];
    const frag = document.createDocumentFragment();
    coords.forEach(([x, y, size, dur, delay]) => {
      const span = document.createElement('span');
      span.className = 'star-dot';
      span.textContent = '✦';
      span.style.left = `${x}%`;
      span.style.top = `${y}%`;
      span.style.fontSize = `${size}px`;
      span.style.setProperty('--dur', `${dur}s`);
      span.style.setProperty('--delay', `${delay}s`);
      frag.appendChild(span);
    });
    starLayer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     3. Interactive "From the Workbench" Rotator
     ------------------------------------------------------------------------ */
  const workbenchItems = [
    {
      title: 'The Apocrypha of Expulsion — Cosmic Horror Saga',
      text: '15 albums and 219 tracks of Filipino-diaspora cosmic horror, complete and sealed.',
    },
    {
      title: 'Sunfire — Personal Discord Bot',
      text: 'A Go command center for career tracking, media, AI, and server operations.',
    },
    {
      title: 'Maxi Lounge — Discord Administrator',
      text: 'Works faithfully and free for Maxinista24 at the heart of the Maxi server.',
    },
    {
      title: 'Scarlett Velvet — Maxi Hostess Bot',
      text: 'A custom Go bot with memory, polls, and a velvet-lounge voice.',
    },
    {
      title: 'Elysium-Music — 24/7 Streamer',
      text: 'One voice channel, a local MP3 library, and music that never stops.',
    },
  ];

  let workbenchIdx = 0;
  const workbenchCard = document.querySelector('.workbench-card');
  const workbenchBtn = document.getElementById('workbench-next');
  const workbenchBody = document.getElementById('workbench-body');
  const workbenchTitle = document.getElementById('workbench-title');
  const workbenchText = document.getElementById('workbench-text');

  if (workbenchBtn && workbenchCard && workbenchBody && workbenchTitle && workbenchText) {
    workbenchBtn.addEventListener('click', () => {
      workbenchIdx = (workbenchIdx + 1) % workbenchItems.length;
      const item = workbenchItems[workbenchIdx];
      workbenchCard.classList.add('is-swapping');
      window.setTimeout(() => {
        workbenchTitle.textContent = item.title;
        workbenchText.textContent = item.text;
        workbenchCard.classList.remove('is-swapping');
      }, reducedMotion ? 0 : 170);
    });
  }

  /* ------------------------------------------------------------------------
     4. Accessible Lightbox for Album Covers
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeTriggers = [];
  let activeIndex = 0;
  let lastFocused = null;

  const triggers = Array.from(document.querySelectorAll('.album-trigger'));

  const showLightboxItem = (idx) => {
    if (!activeTriggers.length || !lightboxImg || !lightboxTitle || !lightboxCaption) return;
    activeIndex = (idx + activeTriggers.length) % activeTriggers.length;
    const trigger = activeTriggers[activeIndex];
    const src = trigger.getAttribute('data-lightbox-src') || '';
    const title = trigger.getAttribute('data-lightbox-title') || '';
    const caption = trigger.getAttribute('data-lightbox-caption') || '';
    const thumbImg = trigger.querySelector('img');
    lightboxImg.src = src;
    lightboxImg.alt = thumbImg ? thumbImg.alt : title;
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption;
  };

  const openLightbox = (trigger, pool) => {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    activeTriggers = pool;
    const idx = Math.max(0, activeTriggers.indexOf(trigger));
    showLightboxItem(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxPrev && lightboxNext) {
      const multi = activeTriggers.length > 1;
      lightboxPrev.style.visibility = multi ? 'visible' : 'hidden';
      lightboxNext.style.visibility = multi ? 'visible' : 'hidden';
    }
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger, triggers));
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxItem(activeIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxItem(activeIndex + 1));

    document.addEventListener('keydown', (evt) => {
      if (lightbox.hidden) return;
      if (evt.key === 'Escape') closeLightbox();
      if (evt.key === 'ArrowLeft' && activeTriggers.length > 1) showLightboxItem(activeIndex - 1);
      if (evt.key === 'ArrowRight' && activeTriggers.length > 1) showLightboxItem(activeIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Observer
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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
  /* ------------------------------------------------------------------------
     6. Background Music
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');

  if (bgMusic && musicToggle) {
    const PREF_KEY = 'ely-bg-music';
    const VOLUME = 0.9;
    let gestureArmed = false;

    bgMusic.muted = false;
    bgMusic.volume = VOLUME;
    bgMusic.loop = true;

    const syncMusicUi = (playing) => {
      musicToggle.classList.toggle('is-playing', playing);
      musicToggle.classList.remove('is-blocked');
      const musicLabel = musicToggle.querySelector('.music-label');
      if (musicLabel && musicLabel.textContent !== 'Luring the Fifth') {
        musicLabel.textContent = 'Luring the Fifth';
      }
      musicToggle.setAttribute('aria-pressed', String(playing));
      const label = playing ? 'Pause background music' : 'Play background music';
      musicToggle.setAttribute('aria-label', label);
      musicToggle.title = playing
        ? 'Luring the Fifth — pause background music'
        : 'Luring the Fifth — play background music';
    };

    const disarmGesture = () => {
      if (!gestureArmed) return;
      gestureArmed = false;
      document.removeEventListener('pointerdown', startOnGesture, true);
      document.removeEventListener('keydown', startOnGesture, true);
      document.removeEventListener('touchstart', startOnGesture, true);
    };

    const tryPlay = () => {
      bgMusic.muted = false;
      const attempt = bgMusic.play();
      if (attempt && typeof attempt.then === 'function') {
        return attempt
          .then(() => {
            syncMusicUi(true);
            disarmGesture();
            return true;
          })
          .catch(() => {
            syncMusicUi(false);
            return false;
          });
      }
      syncMusicUi(!bgMusic.paused);
      return Promise.resolve(!bgMusic.paused);
    };

    function startOnGesture(evt) {
      if (evt && evt.target && musicToggle.contains(evt.target)) return;
      tryPlay();
    }

    const armGesture = () => {
      if (gestureArmed) return;
      gestureArmed = true;
      document.addEventListener('pointerdown', startOnGesture, true);
      document.addEventListener('keydown', startOnGesture, true);
      document.addEventListener('touchstart', startOnGesture, true);
    };

    musicToggle.addEventListener('click', () => {
      if (bgMusic.paused) {
        tryPlay().then((started) => {
          if (started) {
            try { window.localStorage.setItem(PREF_KEY, 'on'); } catch (e) {}
          }
        });
      } else {
        bgMusic.pause();
        syncMusicUi(false);
        try { window.localStorage.setItem(PREF_KEY, 'off'); } catch (e) {}
      }
    });

    bgMusic.addEventListener('play', () => syncMusicUi(true));
    bgMusic.addEventListener('pause', () => syncMusicUi(false));

    window.addEventListener('pagehide', () => {
      try { bgMusic.pause(); } catch (e) {}
    });

    let savedPref = null;
    try { savedPref = window.localStorage.getItem(PREF_KEY); } catch (e) {}

    if (savedPref !== 'off') {
      tryPlay().then((started) => {
        if (!started) {
          musicToggle.classList.add('is-blocked');
          const blockedLabel = document.querySelector('.music-label');
          if (blockedLabel) blockedLabel.textContent = 'Tap to play';
          musicToggle.title = 'Luring the Fifth — tap to play background music';
          armGesture();
        }
      });
    } else {
      syncMusicUi(false);
    }
  }

})();
