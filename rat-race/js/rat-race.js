(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------------ */
  const body = document.body;
  const intro = document.getElementById('intro');
  const comic = document.getElementById('comic');
  const stage = document.getElementById('stage');
  const pages = Array.from(document.querySelectorAll('.page'));
  const startBtn = document.getElementById('start-btn');
  const brandBtn = document.getElementById('brand-btn');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const counter = document.getElementById('page-counter');
  const progressFill = document.getElementById('progress-fill');
  const restartBtn = document.getElementById('restart-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const fullscreenLabel = document.getElementById('fullscreen-label');
  const soundBtn = document.getElementById('sound-btn');
  const soundLabel = document.getElementById('sound-label');
  const soundIcon = document.getElementById('sound-icon');
  const liveRegion = document.getElementById('live-region');

  const total = pages.length;
  let current = 0;
  let animating = false;
  let soundOn = false;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Typography size classes (based on dialogue length)
     ------------------------------------------------------------------------ */
  pages.forEach((page) => {
    const bubble = page.querySelector('.bubble');
    const text = page.querySelector('.dialogue');
    if (!bubble || !text) return;
    if (bubble.classList.contains('bubble--shout')) return;
    const len = text.textContent.trim().length;
    if (len <= 30) {
      bubble.classList.add('bubble--short');
    } else if (len >= 80) {
      bubble.classList.add('bubble--long');
    }
  });

  /* ------------------------------------------------------------------------
     Sound effects (synthesized page-turn rustle, no audio files)
     ------------------------------------------------------------------------ */
  let audioCtx = null;

  function ensureAudio() {
    if (audioCtx) return audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      audioCtx = new Ctx();
    } catch (e) {
      audioCtx = null;
    }
    return audioCtx;
  }

  function playPageTurn(direction) {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const duration = 0.28;
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    // Shaped noise: fast swell then papery decay
    for (let i = 0; i < frameCount; i++) {
      const t = i / frameCount;
      const env = Math.sin(Math.PI * Math.min(1, t * 1.35)) * Math.pow(1 - t, 1.7);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = direction === 'next' ? 1800 : 1300;
    band.Q.value = 0.9;

    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 420;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    src.connect(band);
    band.connect(high);
    high.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    src.stop(ctx.currentTime + duration + 0.02);
  }

  function setSound(on) {
    soundOn = on;
    soundBtn.setAttribute('aria-pressed', String(on));
    soundIcon.textContent = on ? '🔊' : '🔇';
    soundLabel.textContent = on ? 'Sound: On' : 'Sound: Off';
    soundBtn.setAttribute('aria-label', on ? 'Turn page-turn sound effects off' : 'Turn page-turn sound effects on');
    if (on) {
      const ctx = ensureAudio();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
  }

  soundBtn.addEventListener('click', () => setSound(!soundOn));

  /* ------------------------------------------------------------------------
     Page display and animation
     ------------------------------------------------------------------------ */
  function updateChrome() {
    counter.textContent = `${current + 1} / ${total}`;
    counter.setAttribute('aria-label', `Panel ${current + 1} of ${total}`);
    progressFill.style.width = `${((current + 1) / total) * 100}%`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
    liveRegion.textContent = `Panel ${current + 1} of ${total}`;
  }

  function showOnly(index) {
    pages.forEach((page, i) => {
      page.hidden = i !== index;
      page.style.transform = '';
      page.style.opacity = '';
    });
  }

  function preloadAround(index) {
    [index + 1, index - 1].forEach((i) => {
      if (i >= 0 && i < total) {
        const img = pages[i].querySelector('.page-art');
        if (img && img.loading === 'lazy') img.loading = 'eager';
      }
    });
  }

  function turnTo(target, direction) {
    if (animating || target === current || target < 0 || target >= total) return;

    playPageTurn(direction);

    if (reduceMotion.matches) {
      current = target;
      showOnly(current);
      updateChrome();
      preloadAround(current);
      return;
    }

    animating = true;
    const outgoing = pages[current];
    const incoming = pages[target];
    const dir = direction === 'next' ? 1 : -1;
    const duration = 400;

    incoming.hidden = false;
    incoming.style.zIndex = '4';
    outgoing.style.zIndex = '3';

    const startTransform = `perspective(1600px) translateX(${dir * 9}%) rotateY(${-dir * 16}deg) scale(0.94)`;
    const midTransform = 'perspective(1600px) translateX(0) rotateY(0deg) scale(1)';
    const endTransform = `perspective(1600px) translateX(${-dir * 9}%) rotateY(${dir * 16}deg) scale(0.94)`;

    const inAnim = incoming.animate(
      [
        { transform: startTransform, opacity: 0 },
        { transform: midTransform, opacity: 1 },
      ],
      { duration, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)', fill: 'both' }
    );

    const outAnim = outgoing.animate(
      [
        { transform: midTransform, opacity: 1 },
        { transform: endTransform, opacity: 0 },
      ],
      { duration: duration * 0.85, easing: 'cubic-bezier(0.5, 0, 0.75, 0.4)', fill: 'both' }
    );

    outAnim.onfinish = () => {
      outgoing.hidden = true;
      outgoing.style.zIndex = '';
      outgoing.style.transform = '';
      outgoing.style.opacity = '';
      outAnim.cancel();
      inAnim.onfinish = null;
      incoming.style.zIndex = '';
      incoming.style.transform = '';
      incoming.style.opacity = '';
      inAnim.cancel();
      animating = false;
    };

    current = target;
    updateChrome();
    preloadAround(current);
  }

  function goNext() {
    turnTo(current + 1, 'next');
  }

  function goPrev() {
    turnTo(current - 1, 'prev');
  }

  nextBtn.addEventListener('click', goNext);
  prevBtn.addEventListener('click', goPrev);

  /* ------------------------------------------------------------------------
     Mode switching (intro <-> comic)
     ------------------------------------------------------------------------ */
  function openComic(startIndex) {
    intro.hidden = true;
    comic.hidden = false;
    body.dataset.mode = 'comic';
    current = Math.max(0, Math.min(total - 1, startIndex));
    showOnly(current);
    updateChrome();
    preloadAround(current);
    window.scrollTo(0, 0);
    stage.focus({ preventScroll: true });
  }

  function showIntro() {
    comic.hidden = true;
    intro.hidden = false;
    body.dataset.mode = 'intro';
    window.scrollTo(0, 0);
  }

  startBtn.addEventListener('click', () => {
    playPageTurn('next');
    openComic(0);
  });

  brandBtn.addEventListener('click', () => {
    if (body.dataset.mode === 'comic') {
      showIntro();
    } else {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
  });

  restartBtn.addEventListener('click', () => {
    if (body.dataset.mode !== 'comic') return;
    if (current === 0) return;
    // restart instantly to panel 1 without the backwards animation feel
    current = 0;
    showOnly(current);
    updateChrome();
    preloadAround(current);
    playPageTurn('prev');
  });

  /* ------------------------------------------------------------------------
     Keyboard navigation
     ------------------------------------------------------------------------ */
  document.addEventListener('keydown', (evt) => {
    if (body.dataset.mode !== 'comic') {
      if (evt.key === 'Enter' && document.activeElement === document.body) {
        openComic(0);
      }
      return;
    }
    if (evt.altKey || evt.ctrlKey || evt.metaKey) return;

    switch (evt.key) {
      case 'ArrowRight':
      case 'PageDown':
        evt.preventDefault();
        goNext();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        evt.preventDefault();
        goPrev();
        break;
      case 'Home':
        evt.preventDefault();
        if (current !== 0) {
          current = 0;
          showOnly(current);
          updateChrome();
          preloadAround(current);
          playPageTurn('prev');
        }
        break;
      case 'End':
        evt.preventDefault();
        if (current !== total - 1) {
          current = total - 1;
          showOnly(current);
          updateChrome();
          preloadAround(current);
          playPageTurn('next');
        }
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      default:
        break;
    }
  });

  /* ------------------------------------------------------------------------
     Touch / swipe navigation
     ------------------------------------------------------------------------ */
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  stage.addEventListener(
    'touchstart',
    (evt) => {
      if (evt.touches.length !== 1) return;
      touchActive = true;
      touchStartX = evt.touches[0].clientX;
      touchStartY = evt.touches[0].clientY;
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchend',
    (evt) => {
      if (!touchActive) return;
      touchActive = false;
      const touch = evt.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absX < 44 || absX < absY * 1.3) return;
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     Fullscreen
     ------------------------------------------------------------------------ */
  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function toggleFullscreen() {
    const el = document.documentElement;
    if (fullscreenElement()) {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  }

  fullscreenBtn.addEventListener('click', toggleFullscreen);

  function syncFullscreenUI() {
    const active = Boolean(fullscreenElement());
    fullscreenBtn.setAttribute('aria-pressed', String(active));
    fullscreenLabel.textContent = active ? 'Exit Fullscreen' : 'Fullscreen';
    fullscreenBtn.setAttribute('aria-label', active ? 'Exit fullscreen reading mode' : 'Enter fullscreen reading mode');
    soundIcon.textContent = soundOn ? '🔊' : '🔇';
  }

  document.addEventListener('fullscreenchange', syncFullscreenUI);
  document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

  /* ------------------------------------------------------------------------
     Background music — "The Rat Race"
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-btn');
  const musicLabelEl = document.getElementById('music-label');
  const musicIcon = document.getElementById('music-icon');

  if (bgMusic && musicBtn) {
    const MUSIC_PREF_KEY = 'rat-race-bg-music';
    const MUSIC_VOLUME = 0.9;
    const MUSIC_TRACK = { title: 'The Rat Race', src: './assets/audio/the-rat-race.mp3' };
    let musicGestureArmed = false;
    let musicIntended = false;

    bgMusic.muted = false;
    bgMusic.volume = MUSIC_VOLUME;
    bgMusic.loop = true;

    const syncMusicUi = (playing, blocked) => {
      musicBtn.classList.toggle('is-playing', Boolean(playing));
      musicBtn.classList.toggle('is-blocked', Boolean(blocked) && !playing);
      musicBtn.setAttribute('aria-pressed', String(Boolean(playing)));
      if (musicLabelEl) {
        if (blocked && !playing) {
          musicLabelEl.textContent = 'Tap to play';
        } else if (playing) {
          musicLabelEl.textContent = 'Music: On';
        } else {
          musicLabelEl.textContent = 'Music: Off';
        }
      }
      if (musicIcon) musicIcon.textContent = playing ? '♫' : '♪';
      if (playing) {
        musicBtn.setAttribute('aria-label', `Pause background music: ${MUSIC_TRACK.title}`);
        musicBtn.title = `${MUSIC_TRACK.title} — pause background music`;
      } else if (blocked) {
        musicBtn.setAttribute('aria-label', `Tap to play background music: ${MUSIC_TRACK.title}`);
        musicBtn.title = `Tap to play ${MUSIC_TRACK.title}`;
      } else {
        musicBtn.setAttribute('aria-label', `Play background music: ${MUSIC_TRACK.title}`);
        musicBtn.title = `${MUSIC_TRACK.title} — play background music`;
      }
    };

    const disarmMusicGesture = () => {
      if (!musicGestureArmed) return;
      musicGestureArmed = false;
      document.removeEventListener('pointerdown', startOnMusicGesture, true);
      document.removeEventListener('keydown', startOnMusicGesture, true);
      document.removeEventListener('touchstart', startOnMusicGesture, true);
    };

    const armMusicGesture = () => {
      if (musicGestureArmed) return;
      musicGestureArmed = true;
      document.addEventListener('pointerdown', startOnMusicGesture, true);
      document.addEventListener('keydown', startOnMusicGesture, true);
      document.addEventListener('touchstart', startOnMusicGesture, true);
    };

    const attemptMusicPlay = () => {
      bgMusic.muted = false;
      bgMusic.volume = MUSIC_VOLUME;
      let attempt;
      try {
        attempt = bgMusic.play();
      } catch (err) {
        attempt = null;
      }
      if (attempt && typeof attempt.then === 'function') {
        return attempt
          .then(() => {
            syncMusicUi(true, false);
            disarmMusicGesture();
            return true;
          })
          .catch((err) => {
            if (!musicIntended || (err && err.name === 'AbortError')) {
              syncMusicUi(false, false);
              return false;
            }
            syncMusicUi(false, true);
            armMusicGesture();
            return false;
          });
      }
      const playing = !bgMusic.paused;
      syncMusicUi(playing, !playing);
      if (playing) {
        disarmMusicGesture();
      } else {
        armMusicGesture();
      }
      return Promise.resolve(playing);
    };

    const startMusicPlayback = () => {
      musicIntended = true;
      if (!bgMusic.getAttribute('src')) {
        bgMusic.src = MUSIC_TRACK.src;
        bgMusic.load();
      }
      return attemptMusicPlay();
    };

    function startOnMusicGesture(evt) {
      if (evt && evt.target && musicBtn.contains(evt.target)) return;
      startMusicPlayback();
    }

    musicBtn.addEventListener('click', () => {
      if (bgMusic.paused) {
        startMusicPlayback().then((started) => {
          if (started) {
            try { window.localStorage.setItem(MUSIC_PREF_KEY, 'on'); } catch (e) {}
          }
        });
      } else {
        musicIntended = false;
        bgMusic.pause();
        syncMusicUi(false, false);
        try { window.localStorage.setItem(MUSIC_PREF_KEY, 'off'); } catch (e) {}
      }
    });

    bgMusic.addEventListener('play', () => {
      musicIntended = true;
      syncMusicUi(true, false);
    });
    bgMusic.addEventListener('pause', () => {
      syncMusicUi(false, false);
    });
    bgMusic.addEventListener('error', () => {
      if (!musicIntended || !bgMusic.getAttribute('src')) return;
      musicIntended = false;
      syncMusicUi(false, false);
    });

    window.addEventListener('pagehide', () => {
      musicIntended = false;
      try { bgMusic.pause(); } catch (e) {}
    });

    let savedMusicPref = null;
    try { savedMusicPref = window.localStorage.getItem(MUSIC_PREF_KEY); } catch (e) {}

    if (savedMusicPref !== 'off') {
      startMusicPlayback();
    } else {
      syncMusicUi(false, false);
    }
  }

  /* ------------------------------------------------------------------------
     Keep one page visible on resize (safety) & preload the first page
     ------------------------------------------------------------------------ */
  window.addEventListener('resize', () => {
    if (body.dataset.mode === 'comic' && !animating) {
      showOnly(current);
    }
  });

  // Initialize
  showOnly(0);
  updateChrome();
  syncFullscreenUI();
  const firstImg = pages[0] && pages[0].querySelector('.page-art');
  if (firstImg) firstImg.loading = 'eager';
})();
