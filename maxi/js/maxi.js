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
     2. Subtle Hero Gold Sparkles
     ------------------------------------------------------------------------ */
  const sparkleLayer = document.getElementById('hero-sparkles');
  if (sparkleLayer && !reducedMotion) {
    const coords = [
      [10, 22, 14, 4.4, 0.2],
      [24, 72, 11, 5.2, 1.3],
      [44, 18, 13, 6.0, 0.8],
      [58, 66, 10, 4.8, 2.1],
      [74, 16, 16, 5.5, 0.4],
      [88, 34, 12, 4.9, 1.8],
      [82, 78, 14, 6.2, 1.0],
      [64, 30, 10, 5.1, 2.6],
      [34, 84, 12, 5.7, 0.5],
      [92, 62, 11, 4.6, 1.5],
    ];
    const frag = document.createDocumentFragment();
    coords.forEach(([x, y, size, dur, delay]) => {
      const span = document.createElement('span');
      span.className = 'sparkle-dot';
      span.textContent = '✦';
      span.style.left = `${x}%`;
      span.style.top = `${y}%`;
      span.style.fontSize = `${size}px`;
      span.style.setProperty('--dur', `${dur}s`);
      span.style.setProperty('--delay', `${delay}s`);
      frag.appendChild(span);
    });
    sparkleLayer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     3. Interactive "Note from Max" Self-Care Sticker Drawer
     ------------------------------------------------------------------------ */
  const reminders = [
    {
      title: 'Be Kind',
      quote: '“Love one another. Power comes in love. You never know what someone is going through. Be kind.”',
      src: './assets/stickers/be_kind.png',
      alt: 'Illustrated sticker of Max making a heart with her hands labeled Be Kind',
    },
    {
      title: 'Drink Water',
      quote: '“You know you haven’t done it. So get yourself a glass.”',
      src: './assets/stickers/drink_water.png',
      alt: 'Illustrated sticker of Max holding a lavender water bottle labeled Drink Water',
    },
    {
      title: 'I Believe in You.',
      quote: '“No matter how down you are, how impossible it may seem. Always remember, that I believe in you.”',
      src: './assets/stickers/i_believe_in_you.png',
      alt: 'Illustrated sticker of Max smiling warmly labeled I Believe in You',
    },
    {
      title: 'Breathe',
      quote: '“Take a moment. Deep breath. Never forget to breathe. It’s going to be okay.”',
      src: './assets/stickers/breathe.png',
      alt: 'Illustrated sticker of Max with eyes closed and hands over her heart labeled Breathe',
    },
    {
      title: 'Well done!',
      quote: '“Sometimes it’s good to hear it. You did a good job and you should feel proud.”',
      src: './assets/stickers/well_done.png',
      alt: 'Illustrated sticker of Max giving two thumbs up labeled Well Done',
    },
  ];

  let reminderIdx = 0;
  const reminderCard = document.querySelector('.reminder-card');
  const reminderBtn = document.getElementById('reminder-next');
  const reminderImg = document.getElementById('reminder-img');
  const reminderTitle = document.getElementById('reminder-title');
  const reminderQuote = document.getElementById('reminder-quote');

  if (reminderBtn && reminderCard && reminderImg && reminderTitle && reminderQuote) {
    reminderBtn.addEventListener('click', () => {
      reminderIdx = (reminderIdx + 1) % reminders.length;
      const item = reminders[reminderIdx];
      reminderCard.classList.add('is-swapping');
      window.setTimeout(() => {
        reminderImg.src = item.src;
        reminderImg.alt = item.alt;
        reminderTitle.textContent = item.title;
        reminderQuote.textContent = item.quote;
        reminderCard.classList.remove('is-swapping');
      }, reducedMotion ? 0 : 170);
    });
  }

  /* ------------------------------------------------------------------------
     4. Interactive "How Max Talks" Register Preview
     ------------------------------------------------------------------------ */
  const voiceRegisters = {
    queen: {
      channel: '🎙️┃announcements',
      time: 'Today at 10:12 AM',
      lines: [
        'Tysm to each and every member for sharing with the community!!!!',
        'Thank yall so much for keeping the lounge active',
        'Anything else I can do lmk … yall have a great week and good luck',
      ],
    },
    hype: {
      channel: '🏆┃share-your-wins',
      time: 'Today at 2:14 AM',
      lines: [
        'Holy that’s amazing !!',
        'Congrats that’s awesome!!! So deserved',
        'Gl gl moon it honey',
      ],
    },
    boundary: {
      channel: '💬┃general-chat',
      time: 'Today at 3:08 AM',
      lines: [
        'I’m picking on u honey but seriously don’t do that 😬',
        'No pocket watching and no begging',
        'We all have a need to vent I get it … just keep it kind ok',
      ],
    },
    banter: {
      channel: '💬┃general-chat',
      time: 'Today at 1:42 PM',
      lines: [
        'Lmfao',
        'But sugar and spice everything nice that’s what southern belles r made of',
        'Could be better but then again could be worse 😉',
      ],
    },
  };

  const voiceTabs = Array.from(document.querySelectorAll('.voice-tab'));
  const voiceChannelEl = document.getElementById('voice-channel');
  const voiceTimeEl = document.getElementById('voice-time');
  const voiceMessagesEl = document.getElementById('voice-messages');

  const renderVoiceRegister = (key) => {
    const reg = voiceRegisters[key];
    if (!reg || !voiceMessagesEl) return;
    if (voiceChannelEl) voiceChannelEl.textContent = reg.channel;
    if (voiceTimeEl) voiceTimeEl.textContent = reg.time;
    voiceMessagesEl.innerHTML = '';
    reg.lines.forEach((line, idx) => {
      const div = document.createElement('div');
      div.className = 'mock-line';
      div.style.animationDelay = `${idx * 90}ms`;
      div.textContent = line;
      voiceMessagesEl.appendChild(div);
    });
  };

  if (voiceTabs.length) {
    renderVoiceRegister('queen');
    voiceTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-register');
        voiceTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderVoiceRegister(key);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Gallery Category Filter & Accessible Lightbox
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      galleryCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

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

  const getVisibleGalleryTriggers = () =>
    Array.from(document.querySelectorAll('.gallery-card:not(.is-hidden) .gallery-trigger'));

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

  document.querySelectorAll('.gallery-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger, getVisibleGalleryTriggers());
    });
  });

  document.querySelectorAll('.rules-poster-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(btn, [btn]);
    });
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
     6. Scroll Reveal Observer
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
})();
