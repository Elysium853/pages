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
     6. Background Music Playlist
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicToggle = document.getElementById('music-toggle');

  if (bgMusic && musicToggle) {
    const PREF_KEY = 'ely-bg-music';
    const VOLUME = 0.9;
    const TRACKS = [
      { title: "Dalisay's Hands", src: './assets/audio/dalisays-hands.mp3' },
      { title: 'Glamour', src: './assets/audio/glamour.mp3' },
      { title: 'Borrowed Skin', src: './assets/audio/borrowed-skin.mp3' },
      { title: 'Mother', src: './assets/audio/mother.mp3' },
      { title: 'The Cradle Empty', src: './assets/audio/the-cradle-empty.mp3' },
      { title: 'The Venom of God', src: './assets/audio/the-venom-of-god.mp3' },
      { title: 'The Old Men with Chicken Bones', src: './assets/audio/the-old-men-with-chicken-bones.mp3' },
      { title: 'Samael', src: './assets/audio/samael.mp3' },
      { title: 'The Empresses of Hunger', src: './assets/audio/the-empresses-of-hunger.mp3' },
      { title: 'The Prayer of Tala', src: './assets/audio/the-prayer-of-tala.mp3' },
      { title: 'The Word Descends', src: './assets/audio/the-word-descends.mp3' },
      { title: 'Sa Dilim ng Gabi (All Seven)', src: './assets/audio/sa-dilim-ng-gabi-all-seven.mp3' },
      { title: 'Luring the Fifth', src: './assets/audio/luring-the-fifth.mp3' }
    ];
    const musicLabel = musicToggle.querySelector('.music-label');
    let queue = [];
    let queueIndex = -1;
    let gestureArmed = false;
    let intendedPlaying = false;
    let errorStreak = 0;

    bgMusic.muted = false;
    bgMusic.volume = VOLUME;
    bgMusic.removeAttribute('loop');

    const currentTrack = () =>
      queueIndex >= 0 && queueIndex < queue.length ? TRACKS[queue[queueIndex]] : null;

    const syncMusicUi = (playing, blocked) => {
      const track = currentTrack();
      musicToggle.classList.toggle('is-playing', Boolean(playing));
      musicToggle.classList.toggle('is-blocked', Boolean(blocked) && !playing);
      if (musicLabel) {
        if (blocked && !playing) {
          musicLabel.textContent = 'Tap to play';
        } else if (track) {
          musicLabel.textContent = track.title;
        } else {
          musicLabel.textContent = 'Play music';
        }
      }
      musicToggle.setAttribute('aria-pressed', String(Boolean(playing)));
      if (playing && track) {
        musicToggle.setAttribute('aria-label', 'Pause background music');
        musicToggle.title = `${track.title} — pause background music`;
      } else if (blocked) {
        musicToggle.setAttribute('aria-label', 'Play background music');
        musicToggle.title = 'Tap to play background music';
      } else if (track) {
        musicToggle.setAttribute('aria-label', 'Play background music');
        musicToggle.title = `${track.title} — play background music`;
      } else {
        musicToggle.setAttribute('aria-label', 'Play background music');
        musicToggle.title = 'The Apocrypha of Expulsion — play background music';
      }
    };

    const shuffle = (items) => {
      const arr = items.slice();
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    };

    const buildQueue = (avoidFirst) => {
      const order = TRACKS.map((_, idx) => idx);
      const shuffled = shuffle(order);
      if (shuffled.length > 1 && shuffled[0] === avoidFirst) {
        const swapIndex = shuffled.findIndex((value, idx) => idx > 0 && value !== avoidFirst);
        if (swapIndex > 0) {
          const tmp = shuffled[0];
          shuffled[0] = shuffled[swapIndex];
          shuffled[swapIndex] = tmp;
        }
      }
      queue = shuffled;
      queueIndex = 0;
    };

    const disarmGesture = () => {
      if (!gestureArmed) return;
      gestureArmed = false;
      document.removeEventListener('pointerdown', startOnGesture, true);
      document.removeEventListener('keydown', startOnGesture, true);
      document.removeEventListener('touchstart', startOnGesture, true);
    };

    const armGesture = () => {
      if (gestureArmed) return;
      gestureArmed = true;
      document.addEventListener('pointerdown', startOnGesture, true);
      document.addEventListener('keydown', startOnGesture, true);
      document.addEventListener('touchstart', startOnGesture, true);
    };

    const attemptPlay = () => {
      bgMusic.muted = false;
      bgMusic.volume = VOLUME;
      let attempt;
      try {
        attempt = bgMusic.play();
      } catch (err) {
        attempt = null;
      }
      if (attempt && typeof attempt.then === 'function') {
        return attempt
          .then(() => {
            errorStreak = 0;
            syncMusicUi(true, false);
            disarmGesture();
            return true;
          })
          .catch((err) => {
            if (!intendedPlaying || (err && err.name === 'AbortError')) {
              syncMusicUi(false, false);
              return false;
            }
            syncMusicUi(false, true);
            armGesture();
            return false;
          });
      }
      const playing = !bgMusic.paused;
      syncMusicUi(playing, !playing);
      if (playing) {
        errorStreak = 0;
        disarmGesture();
      } else {
        armGesture();
      }
      return Promise.resolve(playing);
    };

    const loadCurrentTrack = () => {
      const track = currentTrack();
      if (!track) return;
      bgMusic.src = track.src;
      bgMusic.load();
      syncMusicUi(false, false);
    };

    const startPlayback = () => {
      intendedPlaying = true;
      if (!queue.length) {
        buildQueue(-1);
        loadCurrentTrack();
      }
      return attemptPlay();
    };

    const advanceTrack = () => {
      if (!queue.length) {
        buildQueue(-1);
      } else if (queueIndex + 1 < queue.length) {
        queueIndex += 1;
      } else {
        const lastTrack = queue[queue.length - 1];
        buildQueue(lastTrack);
      }
      loadCurrentTrack();
      if (!intendedPlaying) return Promise.resolve(false);
      return attemptPlay();
    };

    function startOnGesture(evt) {
      if (evt && evt.target && musicToggle.contains(evt.target)) return;
      startPlayback();
    }

    musicToggle.addEventListener('click', () => {
      if (bgMusic.paused) {
        startPlayback().then((started) => {
          if (started) {
            try { window.localStorage.setItem(PREF_KEY, 'on'); } catch (e) {}
          }
        });
      } else {
        intendedPlaying = false;
        bgMusic.pause();
        syncMusicUi(false, false);
        try { window.localStorage.setItem(PREF_KEY, 'off'); } catch (e) {}
      }
    });

    bgMusic.addEventListener('play', () => {
      intendedPlaying = true;
      syncMusicUi(true, false);
    });
    bgMusic.addEventListener('pause', () => {
      syncMusicUi(false, false);
    });
    bgMusic.addEventListener('ended', () => {
      advanceTrack();
    });
    bgMusic.addEventListener('playing', () => {
      errorStreak = 0;
    });
    bgMusic.addEventListener('error', () => {
      if (!intendedPlaying || !bgMusic.getAttribute('src')) return;
      errorStreak += 1;
      if (errorStreak >= TRACKS.length) {
        intendedPlaying = false;
        syncMusicUi(false, false);
        return;
      }
      advanceTrack();
    });

    window.addEventListener('pagehide', () => {
      intendedPlaying = false;
      try { bgMusic.pause(); } catch (e) {}
    });

    let savedPref = null;
    try { savedPref = window.localStorage.getItem(PREF_KEY); } catch (e) {}

    if (savedPref !== 'off') {
      startPlayback();
    } else {
      syncMusicUi(false, false);
    }
  }

})();
