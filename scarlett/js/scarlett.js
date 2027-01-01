/* ==========================================================================
   Scarlett Velvet — Interactive Lounge, Roses Calculator & Command Deck
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Sticky header & mobile nav drawer + active section spy
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  if (navToggle && navMenu) {
    const closeNav = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('is-open');
    };
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      navMenu.classList.toggle('is-open', !open);
    });
    navLinks.forEach((link) => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });
  }

  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  /* ------------------------------------------------------------------------
     2. Subtle starlight motes in Hero (skipped when reduced motion preferred)
     ------------------------------------------------------------------------ */
  const moteLayer = document.getElementById('hero-motes');
  if (moteLayer && !reducedMotion) {
    const coords = [
      [14, 24, 5, 11], [28, 68, 4, 14], [42, 18, 6, 13], [58, 76, 4, 15],
      [71, 22, 5, 12], [84, 62, 6, 16], [91, 30, 4, 10], [20, 46, 3, 13],
      [64, 40, 5, 14], [78, 82, 4, 11]
    ];
    coords.forEach(([x, y, size, dur], idx) => {
      const dot = document.createElement('span');
      dot.className = 'mote-star';
      dot.style.left = `${x}%`;
      dot.style.top = `${y}%`;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.setProperty('--dur', `${dur}s`);
      dot.style.setProperty('--dx', `${idx % 2 === 0 ? 12 : -14}px`);
      dot.style.setProperty('--dy', `${-16 - (idx % 3) * 8}px`);
      moteLayer.appendChild(dot);
    });
  }

  /* ------------------------------------------------------------------------
     3. Copy-to-clipboard helper
     ------------------------------------------------------------------------ */
  const copyStatus = document.getElementById('copy-status');
  const announceCopy = (msg) => {
    if (copyStatus) copyStatus.textContent = msg;
  };

  const legacyCopy = (text) => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const copyText = (text) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  };

  const wireCopyButton = (btn) => {
    if (!btn || btn.dataset.copyWired) return;
    btn.dataset.copyWired = '1';
    const original = btn.textContent;
    let timer = null;
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy') || '';
      copyText(text).then((ok) => {
        btn.classList.toggle('is-copied', ok);
        btn.textContent = ok ? 'Copied!' : 'Copy failed';
        announceCopy(ok ? `Copied ${text}` : `Copy failed for ${text}`);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.textContent = original;
        }, 1600);
      });
    });
  };

  document.querySelectorAll('.copy-btn').forEach(wireCopyButton);

  /* ------------------------------------------------------------------------
     4. Interactive Lounge Booth Voice Preview
     ------------------------------------------------------------------------ */
  const vibes = {
    roast: {
      cmd: '/scar roast',
      accent: '#d92b75',
      title: 'Velvet Roast — Microphone Warm',
      body: 'Oh darling, you walked into the VIP booth with high-roller energy and a pocket full of lint — lucky for you, charm is still free in Maxi and I’ve got champagne chilling for your comeback.',
      footer: 'Scarlett Velvet · Maxi Lounge · PG-13 Sassy Register'
    },
    hype: {
      cmd: '/scar hype',
      accent: '#f0be67',
      title: 'Pop the Champagne — VIP Celebration',
      body: 'Ring the golden arches and raise the flutes — THAT is how we show up in Maxi! Clean hit, iconic timing, and every single booth in the room is cheering for you tonight.',
      footer: 'Scarlett Velvet · ALL IN, EACH OTHER, U'
    },
    fortune: {
      cmd: '/scar fortune',
      accent: '#c7a6ff',
      title: 'Velvet Fortune & Lucky Spin Reading',
      body: 'The rose petals fall in threes tonight: patience beats haste on your next bold move, a familiar voice brings good timing, and your best luck waits right after you hydrate.',
      footer: 'Scarlett Velvet · Velvet Lounge Fortune'
    },
    selfcare: {
      cmd: '/scar selfcare',
      accent: '#c7a6ff',
      title: 'Lavender Check-In — Drink Water & Breathe',
      body: 'Pause the scroll for ten seconds, drop your shoulders, and take a real sip of water. You’re doing better than you think — well done, and be kind to yourself tonight.',
      footer: 'Scarlett Velvet · Maxi Self-Care Reminders'
    },
    lyrics: {
      cmd: '/scar lyrics artist:<name> song:<title>',
      accent: '#f0be67',
      title: 'Genius Lyrics · Cached & Paginated',
      body: 'Ask for a single song and Scarlett posts clean paginated lyrics with Previous/Next buttons right in the channel. Ask for an artist or album and she bundles every track into a downloadable Markdown file — cached in SQLite for instant replay.',
      footer: 'Scarlett Velvet · SQLite lyrics_cache'
    },
    stake: {
      cmd: '/scar stake vip-progress site:com',
      accent: '#d92b75',
      title: 'Stake.com & Stake.us VIP & Bonus Estimators',
      body: 'Choose site:com or site:us to calculate exact playthrough remaining to your next VIP tier, or estimate upcoming Weekly and Monthly boosts from your VIP rank, Originals/Slots split, wager, profit/loss, and claimed bonuses.',
      footer: 'Scarlett Velvet · Dedicated Stake.com & Stake.us Math'
    }
  };

  const vibeBtns = Array.from(document.querySelectorAll('.vibe-btn'));
  const previewEcho = document.getElementById('preview-echo');
  const previewEmbed = document.getElementById('preview-embed');
  const previewTitle = document.getElementById('preview-title');
  const previewBody = document.getElementById('preview-body');
  const previewFooter = document.getElementById('preview-footer');
  const previewCopyCmd = document.getElementById('preview-copy-cmd');
  const previewCopyBtn = document.getElementById('preview-copy-btn');

  const selectVibe = (key) => {
    const v = vibes[key];
    if (!v) return;
    vibeBtns.forEach((b) => {
      const active = b.dataset.vibe === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (previewEcho) previewEcho.innerHTML = `used <code>${v.cmd}</code>`;
    if (previewEmbed) previewEmbed.style.setProperty('--embed-accent', v.accent);
    if (previewTitle) previewTitle.textContent = v.title;
    if (previewBody) previewBody.textContent = v.body;
    if (previewFooter) previewFooter.textContent = v.footer;
    if (previewCopyCmd) previewCopyCmd.textContent = v.cmd;
    if (previewCopyBtn) previewCopyBtn.setAttribute('data-copy', v.cmd);
  };

  vibeBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectVibe(btn.dataset.vibe));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = vibeBtns[(idx + 1) % vibeBtns.length];
        next.focus();
        selectVibe(next.dataset.vibe);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = vibeBtns[(idx - 1 + vibeBtns.length) % vibeBtns.length];
        prev.focus();
        selectVibe(prev.dataset.vibe);
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Interactive Roses Denomination Breakdown Calculator
     ------------------------------------------------------------------------ */
  const rosesInput = document.getElementById('roses-input');
  const rosesResult = document.getElementById('roses-result');
  const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));

  const denominations = [
    { singular: 'crown', plural: 'crowns', value: 10000 },
    { singular: 'velvet', plural: 'velvets', value: 1000 },
    { singular: 'champagne', plural: 'champagne', value: 500 },
    { singular: 'rose', plural: 'roses', value: 100 },
    { singular: 'bouquet', plural: 'bouquets', value: 25 },
    { singular: 'bloom', plural: 'blooms', value: 10 },
    { singular: 'bud', plural: 'buds', value: 5 },
    { singular: 'petal', plural: 'petals', value: 1 }
  ];

  const renderRoses = () => {
    if (!rosesInput || !rosesResult) return;
    const raw = Number.parseFloat(rosesInput.value);
    if (!Number.isFinite(raw) || raw <= 0) {
      rosesResult.textContent = 'Enter a positive amount of Roses (e.g. 137.41).';
      return;
    }
    const clamped = Math.min(raw, 1000000);
    const totalPetals = Math.max(1, Math.round(clamped * 100));
    let rem = totalPetals;
    const parts = [];
    for (const d of denominations) {
      const count = Math.floor(rem / d.value);
      if (count > 0) {
        parts.push(`${count.toLocaleString()} ${count === 1 ? d.singular : d.plural}`);
        rem %= d.value;
      }
    }
    rosesResult.innerHTML = `<strong>${totalPetals.toLocaleString()} petals</strong> = ${parts.join(' · ')}`;
  };

  if (rosesInput) {
    rosesInput.addEventListener('input', renderRoses);
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        rosesInput.value = btn.dataset.roses || '10';
        renderRoses();
      });
    });
    renderRoses();
  }

  /* ------------------------------------------------------------------------
     6. Full Live Command Deck (6 suites · 276 callable slash actions)
     ------------------------------------------------------------------------ */
  const COMMAND_CATALOG = [
    // --- /scar (Members, 22 options / 59 actions) ---
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar roast', desc: 'Serve a playful, sassy velvet-lounge roast.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar hype', desc: 'Celebrate a win or hype up someone in the Maxi family.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar fortune', desc: 'Draw a velvet-lounge fortune or lucky spin vibe check.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar selfcare', desc: 'Draw one of Maxi’s lavender self-care reminders in Scarlett’s voice.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar rules', desc: 'Display the Maxi house rules with Scarlett’s signature nod.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar remember-me', desc: 'Opt in to give Scarlett a short nickname or vibe note to remember.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar forget-me', desc: 'Delete your saved opt-in note from Scarlett’s memory immediately.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar help', desc: 'Browse Scarlett’s guides or search every command category.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar lyrics', desc: 'Fetch Genius song lyrics (paginated) or artist/album Markdown bundles with SQLite caching.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar riddle-hint', desc: 'Reveal letter count and initials for the active channel riddle (-1 pt once per round).' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar love', desc: 'Unions, devotion, vows, lineage, pregnancies, and affairs recorded in SQLite.', subs: ['gender', 'flirt', 'compatibility', 'propose', 'vows', 'makelove', 'pregnancy', 'paternity', 'lineage', 'cheat', 'investigate', 'confess', 'forgive', 'divorce', 'registry'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar stake', desc: 'Stake.com and Stake.us VIP progress and weekly/monthly bonus estimators.', subs: ['vip-progress', 'weekly-bonus-estimate', 'monthly-bonus-estimate'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar currency', desc: 'Roses play currency: wallets, tips, richest leaderboard, ledger, and 8-coin table.', subs: ['balance', 'tip', 'rich', 'ledger', 'denominations'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar dice', desc: 'Simulate dice odds: win chance vs 0–100 roll across 10,000,000 Monte Carlo rolls.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar fallen-star', desc: 'Play the Fallen Star dark-fantasy CYOA text adventure.', subs: ['start', 'status'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar ia', desc: 'Search and explore the Internet Archive and Wayback Machine.', subs: ['search', 'item', 'download', 'wayback', 'stats', 'fts', 'help'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar joke', desc: 'Summon a quick laugh from JokeAPI.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar news', desc: 'Pull recent dispatches and headlines on a chosen topic.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar remind', desc: 'Schedule, list, and delete personal Discord reminders.', subs: ['add', 'list', 'delete'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar translate', desc: 'Translate text into a target language.' },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar trials', desc: 'Shared five-region survival RPG where every action costs life.', subs: ['join', 'act', 'look', 'sheet', 'inventory', 'leaderboard', 'deaths', 'regions', 'abandon'] },
    { suite: 'scar', tier: 'member', scope: 'Guild · Maxi', cmd: '/scar userinfo', desc: 'Inspect Discord profile, server roles, activity, and voice details.' },

    // --- /scar-admin (Server Admins, 25 options / 76 actions) ---
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin analytics', desc: 'Generate server activity analytics from the unified SQLite archive.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin automod', desc: 'Per-guild banned words, live enforcement toggle, testing, and history.', subs: ['banned-word-add', 'banned-word-remove', 'banned-word-list', 'enable', 'disable', 'status', 'test', 'history'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin autorole', desc: 'Automatically assign a welcome role to joining members.', subs: ['view', 'set', 'clear'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin ban', desc: 'Ban users, revoke bans, or view the guild ban list.', subs: ['add', 'remove', 'view'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin battle', desc: 'Start or join an open Sweet Battle arena session.', subs: ['start', 'join'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin channel', desc: 'Full channel creation, locking, slowmode, topic, and roster controls.', subs: ['create', 'delete', 'rename', 'lock', 'unlock', 'list', 'topic', 'slowmode'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin close-ticket', desc: 'Close and archive the active support ticket channel.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin kick', desc: 'Remove a member from the server with an audit reason.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin list', desc: 'Export rosters of members, bots, administrators, activity, or role holders.', subs: ['members', 'bots', 'administrator', 'activity', 'role'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin message-log', desc: 'Search, inspect, fetch, and run SQL analytics against the unified SQLite archive (all channels logged automatically).', subs: ['search', 'stats', 'fetch', 'query'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin notifiers', desc: 'Follow media, RSS, and stream feeds with live status and manual triggers.', subs: ['status', 'trigger', 'add', 'delete', 'list', 'feeds-list'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin pick', desc: 'Fairly pick random server members or role holders for giveaways.', subs: ['random-member', 'random-role'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin poll', desc: 'Create a one-final-vote poll with scheduled automatic result tallying.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin purge', desc: 'Bulk-delete recent messages cleanly from a channel.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin riddle', desc: 'Start, inspect, or stop live rounds from the 92-riddle vault.', subs: ['start', 'status', 'stop'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin role', desc: 'Assign, remove, inspect, rename, list, or delete server roles.', subs: ['add', 'remove', 'list', 'info', 'rename', 'delete'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin rolemenu', desc: 'Deploy an interactive self-assignable role button menu.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin server', desc: 'Rename the server, display icon/banner artwork, or inspect recent audit logs.', subs: ['rename', 'icon', 'banner', 'audit'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin serverstats', desc: 'Unified server overview combining member counts, channels, boosts, and metadata.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin setup', desc: 'Create or cleanly remove Scarlett’s 🌹・𝓢𝖈𝖆𝖗𝖑𝖊𝖙𝖙 category, setup-created channels, and per-guild setup config.', subs: ['run', 'unsetup'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin ticket', desc: 'Configure staff ping roles and post interactive ticket-opener panels.', subs: ['set', 'clear', 'view', 'panel'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin timeout', desc: 'Timeout a member for a set duration (pass minutes: 0 to unmute immediately).' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin transcript', desc: 'Export a clean chat transcript file from the current channel.' },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin user', desc: 'Update member nicknames and record/view private moderator notes.', subs: ['nick', 'note', 'note-view'] },
    { suite: 'scar-admin', tier: 'admin', scope: 'Guild · Admin', cmd: '/scar-admin warn', desc: 'Issue, view, remove, or clear member warnings.', subs: ['add', 'view', 'remove', 'clear'] },

    // --- /scar-ai (Bot Owner AI & Media Studios, 11 suites / 64 actions) ---
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai a2e', desc: 'A2E Studio: Wan 3.0 video, TTS, custom voice cloning, task tracking, and credits.', subs: ['video', 'tts', 'voice-clone', 'voice-assign', 'voices', 'tasks', 'credits'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai cloudflare', desc: 'Cloudflare Workers AI inference for chat, images, embeddings, and transcription.', subs: ['chat', 'image', 'embed', 'transcribe', 'models'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai cohere', desc: 'Cohere AI chat and audio transcription endpoints.', subs: ['chat', 'transcribe'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai groq', desc: 'Ultra-fast Groq LPU chat, speech synthesis, transcription, and model listing.', subs: ['chat', 'speak', 'transcribe', 'models'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai horde', desc: 'Volunteer-run AI Horde free image and text generation workers.', subs: ['image', 'text', 'models', 'status'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai media', desc: 'FFmpeg media effects, named multi-effect presets, and yt-dlp stream downloader.', subs: ['transform', 'download', 'preset'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai mistral', desc: 'Direct chat completions via Mistral AI.', subs: ['chat'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai nvidia', desc: 'Direct chat completions via NVIDIA NIM.', subs: ['chat'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai openrouter', desc: 'Complete OpenRouter catalog, routing, failover, reasoning, online search, media, and spend dashboards.', subs: ['models', 'deals', 'model', 'compare', 'endpoints', 'providers', 'price', 'key', 'gen', 'analytics', 'usage', 'ask', 'help', 'route', 'fallback', 'free', 'online', 'think', 'tools', 'embed', 'rerank', 'image', 'video', 'tts', 'stt'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai orfm', desc: 'Strict zero-cost OpenRouter Free Models router with live discovery and doctor checks.', subs: ['models', 'inspect', 'ask', 'embed', 'rerank', 'media', 'recommend', 'doctor', 'tool-demo'] },
    { suite: 'scar-ai', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-ai pollinations', desc: 'Free Pollinations image and text generation.', subs: ['image', 'text', 'models'] },

    // --- /scar-owner (Bot Owner Ops, 25 options / 60 actions) ---
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner status', desc: 'Display Scarlett runtime status, active AI model, and core stats.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner health', desc: 'Inspect gateway latency, AI activity, background daemons, and SQLite WAL size.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner toggle-channel', desc: 'Enable or disable Scarlett’s automatic AI replies in the current channel.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner set-cooldown', desc: 'Adjust per-user AI reply cooldown in seconds.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner set-spice', desc: 'Tune Scarlett’s default register or toggle the current channel’s NSFW gate.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner clear-context', desc: 'Clear Scarlett’s rolling AI conversation buffer in the current channel.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner reload-config', desc: 'Hot-reload non-secret config settings without dropping the Discord gateway.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner image', desc: 'Generate a 1024×1024 artwork directly through Scarlett’s A2E image studio.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner toggle-checkin', desc: 'Enable or disable the scheduled late-night “Last Call & Hydrate” check-in.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner toggle-maintenance', desc: 'Toggle restart and back-in-the-lounge maintenance announcement embeds.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner commands-used', desc: 'Inspect slash command usage analytics logged to SQLite.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner search-messages', desc: 'Full-text FTS5 search across archived server messages (by phrase, member, channel, attachments, or deleted state).' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner backup', desc: 'List weekly server structure snapshots and non-destructively restore missing roles/channels.', subs: ['list', 'restore'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner currency', desc: 'Move Roses between the issuer vault and Bot Owner wallet.', subs: ['vault-deposit', 'vault-withdraw'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner config-check', desc: 'Validate config files, 0600 permissions, host binaries, and live API probes.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner dedup', desc: 'Run SHA-256 duplicate media cleanup across server media logs.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner grant-access', desc: 'Manage owner-only policy lock and inspect command access state.', subs: ['owner-only', 'view'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner hermes', desc: 'Configure the dedicated owner-only Hermes Agent chat channel and session memory.', subs: ['set-channel', 'clear-channel', 'new-session', 'status'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner metrics', desc: 'View live daemon ticks, notifier counts, health checks, and REST error totals.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner prunelogs', desc: 'Run automated message and media archive retention pruning.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner sysinfo', desc: 'Display live host CPU, memory, disk, and process uptime telemetry.' },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner aether', desc: 'Bind channels into the Chorus of the Aether cross-channel relay network.', subs: ['link', 'unlink', 'status', 'networks', 'channels', 'delete-network'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner emojigg', desc: 'Download, browse, preview, and install Emoji.gg packs straight into the server.', subs: ['download', 'search', 'list', 'random', 'preview', 'add'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner venice', desc: 'Complete Venice AI suite: chat, image, music, video, TTS, voice clone, STT, upscale, search, scrape, embed, and balance.', subs: ['chat', 'image', 'tts', 'voice-clone', 'voices', 'balance', 'models', 'music', 'stt', 'search', 'scrape', 'video', 'embed', 'characters', 'upscale'] },
    { suite: 'scar-owner', tier: 'owner', scope: 'Guild · Bot Owner', cmd: '/scar-owner watchtower', desc: 'Monitor GitHub and GitLab repositories and stream live activity into #git-repo-logging.', subs: ['setup', 'add-repo', 'delete-repo', 'list-repos', 'repo-status', 'watch-events'] },

    // --- Global Commands (/xrp-wallet + /subscriptions, 15 options / 17 actions) ---
    { suite: 'global', tier: 'member', scope: 'Global · XRP Coffer', cmd: '/xrp-wallet balance', desc: 'Display the XRP currently held in your Coffer.' },
    { suite: 'global', tier: 'member', scope: 'Global · XRP Coffer', cmd: '/xrp-wallet deposit', desc: 'Show the Coffer address and your personal XRPL destination tag.' },
    { suite: 'global', tier: 'member', scope: 'Global · XRP Coffer', cmd: '/xrp-wallet tip', desc: 'Tip XRP to another member instantly with zero on-chain fee.' },
    { suite: 'global', tier: 'member', scope: 'Global · XRP Coffer', cmd: '/xrp-wallet withdraw', desc: 'Withdraw XRP from your Coffer out to an external XRPL address.' },
    { suite: 'global', tier: 'member', scope: 'Global · XRP Coffer', cmd: '/xrp-wallet audit', desc: 'Operator solvency audit of the Coffer ledger.' },
    { suite: 'global', tier: 'owner', scope: 'Global · Strict Owner', cmd: '/xrp-wallet treasury', desc: 'Inspect and disburse the Coffer float.', subs: ['view', 'tip', 'send'] },
    { suite: 'global', tier: 'owner', scope: 'Global · Strict Owner', cmd: '/xrp-wallet faucet-testnet', desc: 'Request testnet XRP from the XRPL faucet (when running on testnet).' },
    { suite: 'global', tier: 'owner', scope: 'Global · Strict Owner', cmd: '/subscriptions', desc: 'Track recurring bills, annual burn-rate projections, upcoming renewals, and DM alerts.', subs: ['list', 'add', 'modify', 'delete', 'renew', 'stats', 'upcoming', 'test-alert'] }
  ];

  const deckTabs = Array.from(document.querySelectorAll('.deck-tab'));
  const deckList = document.getElementById('deck-list');
  const deckCount = document.getElementById('deck-count');
  const cmdSearch = document.getElementById('cmd-search');

  let activeSuite = 'scar';

  const tierMeta = {
    member: { cls: 'tier-member', label: 'Members' },
    admin: { cls: 'tier-admin', label: 'Server Admin' },
    owner: { cls: 'tier-owner', label: 'Bot Owner' }
  };

  const escapeHtml = (str) =>
    String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');

  const renderDeck = () => {
    if (!deckList || !deckCount) return;
    const query = (cmdSearch ? cmdSearch.value : '').trim().toLowerCase();

    const filtered = COMMAND_CATALOG.filter((item) => {
      const suiteOk = query ? (activeSuite === 'all' || item.suite === activeSuite) : (activeSuite === 'all' || item.suite === activeSuite);
      if (!suiteOk) return false;
      if (!query) return true;
      const haystack = `${item.cmd} ${item.desc} ${(item.subs || []).join(' ')} ${item.scope}`.toLowerCase();
      return haystack.includes(query);
    });

    const totalActions = filtered.reduce((acc, item) => acc + (item.subs ? item.subs.length : 1), 0);
    const suiteLabel = activeSuite === 'all'
      ? 'all 6 suites'
      : activeSuite === 'global'
        ? 'global suites (/xrp-wallet & /subscriptions)'
        : `/${activeSuite}`;

    deckCount.innerHTML = `Showing <strong>${filtered.length}</strong> ${filtered.length === 1 ? 'entry' : 'entries'} (${totalActions} callable ${totalActions === 1 ? 'action' : 'actions'}) in <code>${escapeHtml(suiteLabel)}</code>${query ? ` matching “${escapeHtml(query)}”` : ''}`;

    if (!filtered.length) {
      deckList.innerHTML = `<p class="deck-empty">No commands match “${escapeHtml(query)}” in this tab. Try switching to <strong>All Suites</strong>.</p>`;
      return;
    }

    deckList.innerHTML = filtered
      .map((item) => {
        const tm = tierMeta[item.tier] || tierMeta.member;
        const subsHtml = item.subs
          ? `<div class="cmd-subs" aria-label="Subcommands">${item.subs.map((s) => `<span>${escapeHtml(s)}</span>`).join('')}</div>`
          : '';
        return `
          <article class="cmd-row">
            <div>
              <div class="cmd-row-head">
                <span class="cmd-name">${escapeHtml(item.cmd)}</span>
                <span class="cmd-tier ${tm.cls}">${tm.label}</span>
              </div>
              <p class="cmd-desc">${escapeHtml(item.desc)}</p>
              ${subsHtml}
            </div>
            <div class="cmd-foot">
              <span class="cmd-scope">${escapeHtml(item.scope)}</span>
              <button type="button" class="copy-btn" data-copy="${escapeHtml(item.cmd)}">Copy</button>
            </div>
          </article>
        `;
      })
      .join('');

    deckList.querySelectorAll('.copy-btn').forEach(wireCopyButton);
  };

  deckTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      activeSuite = tab.dataset.suite || 'scar';
      deckTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      renderDeck();
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        deckTabs[(idx + 1) % deckTabs.length].click();
        deckTabs[(idx + 1) % deckTabs.length].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (idx - 1 + deckTabs.length) % deckTabs.length;
        deckTabs[prev].click();
        deckTabs[prev].focus();
      }
    });
  });

  if (cmdSearch) {
    let switchedForSearch = false;
    cmdSearch.addEventListener('input', () => {
      const hasQuery = cmdSearch.value.trim().length > 0;
      if (hasQuery && !switchedForSearch && activeSuite !== 'all') {
        switchedForSearch = true;
        activeSuite = 'all';
        deckTabs.forEach((t) => {
          const on = t.dataset.suite === 'all';
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
      } else if (!hasQuery) {
        switchedForSearch = false;
      }
      renderDeck();
    });
  }

  renderDeck();

  /* ------------------------------------------------------------------------
     7. Gentle scroll glide (content always stays visible)
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion && revealEls.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => obs.observe(el));
  }
})();
