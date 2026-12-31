/* ==========================================================================
   Numan & Jean — Our 2026 Rewind
   Zero-Build Vanilla JS Story Engine (IIFE)
   Works on http://localhost:8765, GitHub Pages (https://), and file://
   ========================================================================== */

(function () {
  'use strict';

  let C = window.REWIND_CONFIG;
  if (!C) return;

  const IS_EDITOR_PREVIEW = (() => {
    try {
      return new URLSearchParams(window.location.search).get('preview') === 'editor';
    } catch (_) {
      return false;
    }
  })();

  const TOTAL_SLIDES = 13;
  const PASSIVE_DURATION = 9000;
  /* Slide 03 (index 2) is a living montage; all others pause so the viewer can interact */
  const AUTO_ADVANCE_SLIDES = new Set([2]);
  /* Only .mood-lime (Slide 07, index 6) uses jet-black top chrome ink */
  const LIGHT_SLIDES = new Set([6]);

  const SLIDE_MOODS = [
    'mood-obsidian',    // 01 Cover
    'mood-cobalt',      // 02 Quiz 01 (First Date)
    'mood-magenta',     // 03 Feb Fair & Valentine's Montage
    'mood-tangerine',   // 04 March Flip Polaroid Deck
    'mood-emerald',     // 05 Spring & School Era Tickets
    'mood-ultraviolet', // 06 Summer Cinema Living Stills
    'mood-lime',        // 07 Quiz 02 Obsessions (Acid Lime!)
    'mood-obsidian',    // 08 Scratch-to-Reveal Chrome Foil
    'mood-ultraviolet', // 09 Top Moments Holo Trading Cards
    'mood-magenta',     // 10 Pinterest Vision Board -> Reality
    'mood-coral',       // 11 Plushie Family & Welcome Lou
    'mood-cobalt',      // 12 Scrapbook Mosaic
    'mood-obsidian'     // 13 Wrapped 2026 Summary Card & Love Note
  ];

  const SLIDE_THEME_COLORS = {
    'mood-obsidian': '#0A0A0E',
    'mood-cobalt': '#1638F5',
    'mood-magenta': '#E51968',
    'mood-tangerine': '#FF4F17',
    'mood-emerald': '#08694B',
    'mood-ultraviolet': '#3B128F',
    'mood-lime': '#C8FF2E',
    'mood-coral': '#FF3864'
  };

  let resizeBound = false;
  let globalEventsBound = false;

  const state = {
    unlocked: false,
    pinInput: '',
    lockBusy: false,
    index: 0,
    elapsed: 0,
    lastTick: 0,
    isHolding: false,
    isPaused: false,
    rafId: null,
    eraCursor: 0,
    stillIndex: 0,
    selectedTicket: 0,
    holoIndex: 0,
    scratchCleared: false,
    scratchCanvas: null,
    scratchCtx: null,
    scratchBound: false,
    visionDone: new Set(),
    visionBoardIdx: 0,
    plushieMainIdx: 0,
    lightboxMode: 'single',
    toastTimer: null,
    topoPhase: 0,
    topoCanvas: null,
    topoCtx: null,
    lockTopoCanvas: null,
    lockTopoCtx: null,
    finaleTopoCanvas: null,
    finaleTopoCtx: null,
    sound: {
      unlocked: false,
      enabled: false,
      currentUrl: '',
      currentTrack: null,
      targetVol: 0.58,
      activeDeck: 0,
      decks: [null, null],
      fadeTimers: [null, null],
      loopFading: false,
      errorShownFor: new Set()
    }
  };

  /* DOM refs */
  const shell = document.getElementById('storyShell');
  const viewport = document.getElementById('slidesViewport');
  const progressRail = document.getElementById('progressRail');
  const storyChrome = document.getElementById('storyChrome');
  const frameCounter = document.getElementById('frameCounter');
  const pausePill = document.getElementById('pausePill');
  const soundToggle = document.getElementById('soundToggle');
  const vinylArt = document.getElementById('vinylArt');
  const soundTrack = document.getElementById('soundTrack');
  const bottomWhisper = document.getElementById('bottomWhisper');
  const toastPill = document.getElementById('toastPill');
  const desktopPrev = document.getElementById('desktopPrev');
  const desktopNext = document.getElementById('desktopNext');
  const lightbox = document.getElementById('lightbox');
  const lightboxCycleBtn = document.getElementById('lightboxCycleBtn');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxMedia = document.getElementById('lightboxMedia');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxText = document.getElementById('lightboxText');
  const lockOverlay = document.getElementById('lockOverlay');
  const lockCard = document.getElementById('lockCard');
  const lockDots = document.getElementById('lockDots');
  const lockHint = document.getElementById('lockHint');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  let PASSCODE = String((C.meta && C.meta.passcode) || '2230');

  const pad2 = (n) => String(n).padStart(2, '0');
  const esc = (str) => String(str == null ? '' : str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));

  function showToast(msg, duration) {
    if (!toastPill) return;
    toastPill.textContent = msg;
    toastPill.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toastPill.classList.remove('is-visible'), duration || 2800);
  }

  function setAmbientPalette(palette) {
    if (!palette) return;
    const root = document.documentElement;
    if (palette.a) root.style.setProperty('--slide-accent-a', palette.a);
    if (palette.b) root.style.setProperty('--slide-accent-b', palette.b);
    if (palette.c) root.style.setProperty('--slide-accent-c', palette.c);
  }

  function isVideoItem(item) {
    if (!item) return false;
    if (item.type === 'video') return true;
    const src = String(item.src || '').toLowerCase();
    return src.endsWith('.mp4') || src.endsWith('.webm') || src.endsWith('.mov');
  }

  function getFacePos(src, explicitPos) {
    const map = C.facePositions || {};
    if (explicitPos) return explicitPos;
    if (src && map[src]) return map[src];
    return '50% 32%';
  }

  /* Seamless Photo or Muted Looping Video renderer (auto face-first framing) */
  function renderMedia(item, opts) {
    const o = opts || {};
    const cls = o.className ? ` class="${esc(o.className)}"` : '';
    const srcRaw = (item && item.src) || '';
    const styleParts = [];
    const pos = getFacePos(srcRaw, item && item.objectPosition);
    if (pos) styleParts.push(`object-position:${esc(pos)}`);
    if (o.style) styleParts.push(o.style);
    const styleAttr = styleParts.length ? ` style="${styleParts.join(';')}"` : '';
    const dataAttr = o.attrs ? ` ${o.attrs}` : '';
    const src = esc(srcRaw);
    const alt = esc((item && (item.alt || item.label || item.caption)) || 'Numan and Jean memory');

    if (isVideoItem(item)) {
      const posterAttr = item && item.poster ? ` poster="${esc(item.poster)}"` : '';
      return `<video src="${src}" autoplay muted loop playsinline preload="metadata" aria-label="${alt}"${posterAttr}${cls}${styleAttr}${dataAttr}></video>`;
    }
    return `<img src="${src}" alt="${alt}" loading="eager" decoding="async"${cls}${styleAttr}${dataAttr} />`;
  }

  function renderTicker(text, bg, ink) {
    const chunk = `<span>${esc(text)}</span><span>✦</span>`;
    const style = (bg || ink) ? ` style="--ticker-bg:${esc(bg || '#c8ff2e')};--ticker-ink:${esc(ink || '#0a0a0e')}"` : '';
    return `
      <div class="wrapped-ticker" aria-hidden="true"${style}>
        <div class="wrapped-ticker-track">${chunk.repeat(8)}</div>
      </div>
    `;
  }

  function syncSlideVideos(activeIdx) {
    const slides = viewport.querySelectorAll('.slide');
    slides.forEach((slide, i) => {
      slide.querySelectorAll('video').forEach((v) => {
        v.muted = true;
        if (i === activeIdx) {
          const isHiddenStill = v.classList.contains('cinema-media') && !v.classList.contains('is-active');
          const pin = v.closest('.vision-pin');
          const isHiddenPin = pin && !pin.classList.contains('is-done');
          if (!isHiddenStill && !isHiddenPin) {
            const p = v.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } else {
            v.pause();
          }
        } else {
          v.pause();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Per-Slide Real Music Crossfade Engine (Dual-Deck HTML5 <audio>)
     Uses plain HTML5 Audio so cross-origin iTunes .m4a previews play cleanly
     on localhost, GitHub Pages https://, and file:// without Web Audio CORS muting.
     ------------------------------------------------------------------------ */
  function getTrackForSlide(idx) {
    const list = C.slideTracks || [];
    return list[idx] || list[0] || null;
  }

  function initAudioDecks() {
    if (state.sound.decks[0]) return;
    [0, 1].forEach((dIdx) => {
      const a = new Audio();
      a.preload = 'metadata';
      a.playsInline = true;
      a.volume = 0;

      a.addEventListener('timeupdate', () => {
        if (!state.sound.enabled || state.sound.activeDeck !== dIdx) return;
        if (!Number.isFinite(a.duration) || a.duration <= 2.5) return;
        const remaining = a.duration - a.currentTime;
        if (remaining <= 1.25 && remaining > 0.05 && !state.sound.loopFading) {
          state.sound.loopFading = true;
          rampDeckVolume(dIdx, 0.03, Math.max(250, remaining * 900));
        }
      });

      a.addEventListener('ended', () => {
        if (!state.sound.enabled || state.sound.activeDeck !== dIdx) return;
        a.currentTime = 0;
        state.sound.loopFading = false;
        const p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(() => rampDeckVolume(dIdx, state.sound.targetVol, 850)).catch(() => {});
        }
      });

      a.addEventListener('error', () => {
        if (!state.sound.enabled || state.sound.activeDeck !== dIdx) return;
        const failedUrl = a.src;
        if (failedUrl && !state.sound.errorShownFor.has(failedUrl)) {
          state.sound.errorShownFor.add(failedUrl);
          showToast('Offline preview unavailable — silent mode');
        }
      });

      state.sound.decks[dIdx] = a;
    });
  }

  function rampDeckVolume(deckIdx, targetVol, durationMs, onDone) {
    const audio = state.sound.decks[deckIdx];
    if (!audio) return;
    if (state.sound.fadeTimers[deckIdx]) {
      clearInterval(state.sound.fadeTimers[deckIdx]);
      state.sound.fadeTimers[deckIdx] = null;
    }
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    const startVol = audio.volume;
    const steps = Math.max(1, Math.round(durationMs / 40));
    let step = 0;
    state.sound.fadeTimers[deckIdx] = setInterval(() => {
      step++;
      const t = step / steps;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const next = startVol + (clampedTarget - startVol) * eased;
      try {
        audio.volume = Math.max(0, Math.min(1, next));
      } catch (_) {}
      if (step >= steps) {
        clearInterval(state.sound.fadeTimers[deckIdx]);
        state.sound.fadeTimers[deckIdx] = null;
        if (typeof onDone === 'function') onDone();
      }
    }, 40);
  }

  function updateMusicPillUI(track) {
    const playing = state.sound.enabled;
    soundToggle.classList.toggle('is-playing', playing);
    soundToggle.setAttribute('aria-pressed', String(playing));

    const t = track || getTrackForSlide(state.index);
    if (t) {
      const label = playing
        ? `${t.title} — ${t.artist}`
        : `${t.title} · tap ♪`;
      soundTrack.textContent = label;
      soundTrack.classList.toggle('is-long', label.length > 18);
      soundToggle.setAttribute(
        'aria-label',
        playing ? `Pause ${t.title} by ${t.artist}` : `Play ${t.title} by ${t.artist}`
      );
      if (t.artworkUrl && vinylArt) {
        if (vinylArt.getAttribute('src') !== t.artworkUrl) {
          vinylArt.src = t.artworkUrl;
          vinylArt.alt = `${t.title} album art`;
        }
        vinylArt.hidden = false;
      } else if (vinylArt) {
        vinylArt.hidden = true;
      }
    } else {
      soundTrack.textContent = playing ? 'Soundtrack on' : 'Play music ♪';
      soundTrack.classList.remove('is-long');
      if (vinylArt) vinylArt.hidden = true;
    }
  }

  function crossfadeToSlideTrack(idx, forceRestart) {
    const track = getTrackForSlide(idx);
    state.sound.currentTrack = track;
    updateMusicPillUI(track);

    if (!state.sound.enabled || !track || !track.previewUrl) return;
    initAudioDecks();

    const prevDeckIdx = state.sound.activeDeck;
    const prevAudio = state.sound.decks[prevDeckIdx];

    if (
      !forceRestart &&
      state.sound.currentUrl === track.previewUrl &&
      prevAudio &&
      !prevAudio.paused
    ) {
      return;
    }

    const nextDeckIdx = prevDeckIdx === 0 ? 1 : 0;
    const nextAudio = state.sound.decks[nextDeckIdx];

    state.sound.activeDeck = nextDeckIdx;
    state.sound.currentUrl = track.previewUrl;
    state.sound.loopFading = false;

    if (prevAudio && !prevAudio.paused) {
      rampDeckVolume(prevDeckIdx, 0, 620, () => {
        if (state.sound.activeDeck !== prevDeckIdx) prevAudio.pause();
      });
    }

    try {
      if (nextAudio.src !== track.previewUrl) {
        nextAudio.src = track.previewUrl;
      }
      nextAudio.currentTime = 0;
      nextAudio.volume = 0.01;
      const playPromise = nextAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (state.sound.enabled && state.sound.activeDeck === nextDeckIdx) {
              rampDeckVolume(nextDeckIdx, state.sound.targetVol, 760);
            }
          })
          .catch(() => {
            if (!state.sound.errorShownFor.has('blocked')) {
              state.sound.errorShownFor.add('blocked');
              showToast('Tap the vinyl pill to enable music ♪');
            }
            state.sound.enabled = false;
            updateMusicPillUI(track);
          });
      }
    } catch (_) {
      state.sound.enabled = false;
      updateMusicPillUI(track);
      showToast('Audio unavailable — playing silently');
    }
  }

  function enableMusic(showFeedback) {
    initAudioDecks();
    state.sound.unlocked = true;
    state.sound.enabled = true;
    const track = getTrackForSlide(state.index);
    crossfadeToSlideTrack(state.index, true);
    if (showFeedback && track) {
      showToast(`♪ ${track.title} — ${track.artist}`);
    }
  }

  function disableMusic() {
    state.sound.enabled = false;
    state.sound.loopFading = false;
    [0, 1].forEach((dIdx) => {
      const a = state.sound.decks[dIdx];
      if (!a) return;
      rampDeckVolume(dIdx, 0, 320, () => {
        if (!state.sound.enabled) a.pause();
      });
    });
    updateMusicPillUI(getTrackForSlide(state.index));
  }

  function toggleMusic() {
    if (state.sound.enabled) {
      disableMusic();
      showToast('Music paused');
    } else {
      enableMusic(true);
    }
  }

  /* ------------------------------------------------------------------------
     Progress Rail
     ------------------------------------------------------------------------ */
  function buildProgressRail() {
    progressRail.style.setProperty('--slide-count', TOTAL_SLIDES);
    progressRail.innerHTML = Array.from({ length: TOTAL_SLIDES }, (_, i) => (
      `<div class="progress-seg"><div class="progress-fill" data-seg="${i}"></div></div>`
    )).join('');
  }

  function renderProgressBars() {
    const fills = progressRail.querySelectorAll('.progress-fill');
    fills.forEach((fill, i) => {
      if (i < state.index) fill.style.transform = 'scaleX(1)';
      else if (i > state.index) fill.style.transform = 'scaleX(0)';
      else {
        const ratio = AUTO_ADVANCE_SLIDES.has(state.index)
          ? Math.min(1, state.elapsed / PASSIVE_DURATION)
          : 1;
        fill.style.transform = `scaleX(${ratio})`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     Shared Slide Renderers
     ------------------------------------------------------------------------ */
  function buildBarcodeHtml(seed) {
    const s = String(seed || '2026');
    const widths = [2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 1];
    return widths
      .map((w, i) => `<span style="width:${w}px;opacity:${((i + s.length) % 3 === 0) ? 0.45 : 0.9}"></span>`)
      .join('');
  }

  function renderQuizSlide(quiz, slideIdx, moodClass) {
    if (!quiz) return '';
    return `
      <section class="slide ${moodClass}" data-slide="${slideIdx}" aria-label="${esc(quiz.question)} ${esc(quiz.questionItalic || '')}">
        <div class="quiz-wrap">
          <div class="quiz-header">
            <span class="kicker">${esc(quiz.kicker)}</span>
            <h2 class="serif-title quiz-title">${esc(quiz.question)} <em>${esc(quiz.questionItalic || '')}</em></h2>
            <p class="quiz-prompt">${esc(quiz.prompt || '')}</p>
          </div>
          <div class="quiz-options" data-interactive>
            ${quiz.options.map((opt, idx) => `
              <button type="button" class="quiz-opt ${opt.isCorrect ? 'is-correct' : ''}" data-quiz-id="${esc(quiz.id)}" data-quiz-opt="${idx}" data-interactive aria-pressed="false">
                <span class="quiz-key">${esc(opt.key)}</span>
                <span>${esc(opt.label)}</span>
                <span class="quiz-check" aria-hidden="true">→</span>
              </button>
            `).join('')}
          </div>
          <div class="quiz-answer-card" id="quizAnswer-${esc(quiz.id)}" data-interactive aria-live="polite">
            <p class="quiz-empty">Tap any option above to unlock a memory.</p>
          </div>
        </div>
      </section>
    `;
  }

  function renderAllSlides() {
    const cover = C.cover || {};
    const feb = C.febMontage || { items: [] };
    const eras = C.polaroids || [];
    const tickets = C.tickets || [];
    const stills = C.cinemaStills || [];
    const secret = C.scratchSecret || {};
    const holos = C.holoCards || [];
    const vision = C.visionBoard || { items: [] };
    const plushie = C.plushieFamily || { photos: [] };
    const mosaic = C.mosaic || [];
    const finale = C.finale || {};
    const hdr = C.headers || {};
    const hMarch = hdr.march || {};
    const hSpring = hdr.spring || {};
    const hSummer = hdr.summer || {};
    const hFall = hdr.fall || {};
    const hMosaic = hdr.mosaic || {};

    /* 01 Cover — .mood-obsidian (The Marías — No One Noticed) — Face-Safe Framed Showcase */
    const s01 = `
      <section class="slide ${SLIDE_MOODS[0]}" data-slide="0" aria-label="Numan and Jean 2026 Wrapped cover">
        <div class="s1-bg">
          ${renderMedia(cover.heroMedia, { className: 'media-cover' })}
        </div>
        <div class="s1-scrim" aria-hidden="true"></div>
        <canvas class="topo-canvas" id="topoCanvas" aria-hidden="true"></canvas>
        <div class="s1-content">
          <div class="s1-top k-in k-in-1">
            <span class="wrapped-badge">${esc(cover.kicker || '2026 WRAPPED')}</span>
            <span class="sticker-chip">${esc(cover.badge || 'TOP 0.001%')}</span>
          </div>
          <div class="hero-photo-card k-in k-in-2">
            ${renderMedia(cover.heroMedia, { className: 'media-cover' })}
            <span class="hero-photo-label">${esc(cover.photoLabel || 'JAN — DEC 2026')}</span>
          </div>
          <div class="s1-bottom k-in k-in-3">
            <h1 class="serif-title s1-title">${esc(cover.headline || 'Numan & Jean')}<br/><em>${esc(cover.headlineItalic || '2026 Wrapped.')}</em></h1>
            <p class="s1-note">${esc(cover.note || '')}</p>
            <div class="s1-actions">
              <button class="editorial-btn" id="enterWithSound" type="button" data-interactive>Open with music ♪</button>
              <button class="editorial-btn editorial-btn--ghost" id="enterSilent" type="button" data-interactive>Silent</button>
            </div>
          </div>
        </div>
      </section>
    `;

    /* 02 Quiz 01 — .mood-blush (Clairo — Juna) */
    const s02 = renderQuizSlide(C.quizzes && C.quizzes[0], 1, SLIDE_MOODS[1]);

    /* 03 Feb Fair & Valentine's Living Montage — .mood-velvet (Olivia Rodrigo — u + me = <3) */
    const febCards = (feb.items || []).slice(0, 3);
    const s03 = `
      <section class="slide ${SLIDE_MOODS[2]}" data-slide="2" aria-label="Feb Fair and Valentines living montage">
        <div class="montage-wrap">
          <div class="slide-header">
            <span class="kicker">${esc(feb.kicker || 'CHAPTER 03 • FEB 07 — 14')}</span>
            <h2 class="slide-title">${esc(feb.title || 'Feb Fair &')} <em>${esc(feb.titleItalic || "Valentine's.")}</em></h2>
            <p class="slide-subtitle">${esc(feb.subtitle || '')}</p>
          </div>
          <div class="montage-grid" data-interactive>
            ${febCards.map((item, i) => `
              <figure class="montage-card" data-montage-idx="${i}" role="button" tabindex="0" aria-label="View ${esc(item.caption || 'February memory')}">
                <span class="washi-tape ${i === 0 ? 'washi-tape--pink' : (i === 1 ? 'washi-tape--cream' : 'washi-tape--periwinkle')}" style="top:-9px;left:50%;margin-left:-32px;width:64px;height:16px;transform:rotate(${i % 2 === 0 ? '-3deg' : '3deg'})" aria-hidden="true"></span>
                <div class="montage-media">
                  ${renderMedia(item, { className: 'media-cover' })}
                </div>
                <figcaption class="montage-caption">${esc(item.caption || item.date || '')}</figcaption>
              </figure>
            `).join('')}
          </div>
          <div class="montage-footer">
            <p>${esc(feb.footerNote || 'Tap any card to open it full-screen.')}</p>
            <span class="hand-note" style="white-space:nowrap">${esc(feb.handNote || 'top 8 + v-day ♥')}</span>
          </div>
          ${renderTicker(feb.ticker || 'AUTOMATHIC TOP 8 • FEB FAIR • VALENTINE’S 2026', '#00f0c8', '#0a0a0e')}
        </div>
      </section>
    `;

    /* 04 March Adventures — Flip Polaroid Deck — .mood-buttercream (Malcolm Todd — Roommates) */
    const s04 = `
      <section class="slide ${SLIDE_MOODS[3]}" data-slide="3" aria-label="March adventures flip polaroid deck">
        <div class="s3-wrap">
          <div class="s3-header">
            <span class="kicker">${esc(hMarch.kicker || 'CHAPTER 04 • MARCH ADVENTURES')}</span>
            <h2 class="serif-title s3-title">${esc(hMarch.heading || 'Six frames of')} <em>${esc(hMarch.headingItalic || 'March.')}</em></h2>
          </div>
          <div class="polaroid-stage" id="polaroidStage" data-interactive role="button" tabindex="0" aria-label="Tap to flip to next March polaroid">
            ${eras.map((card, i) => `
              <article class="polaroid-card" data-era="${i}" style="--base-tilt:${esc(card.tilt || '0deg')}">
                <div class="washi-tape ${esc(card.tapeClass || 'washi-tape--cream')}" style="transform:rotate(${esc(card.tapeAngle || '-2deg')})" aria-hidden="true"></div>
                <div class="polaroid-photo">
                  ${renderMedia(card, { className: 'media-cover' })}
                  <span class="polaroid-stock">${esc(card.stamp || 'MAR 2026')}</span>
                </div>
                <div class="polaroid-meta">
                  <span class="polaroid-period">${esc(card.period || '')}</span>
                  <div class="polaroid-title-row">
                    <h3 class="polaroid-title">${esc(card.title || '')}</h3>
                    <span class="mono-tag" style="opacity:0.48">${pad2(i + 1)}/${pad2(eras.length)}</span>
                  </div>
                  <p class="polaroid-caption">${esc(card.caption || '')}</p>
                </div>
              </article>
            `).join('')}
          </div>
          <div class="s3-controls">
            <div class="era-dots" id="eraDots">
              ${eras.map((_, i) => `<button type="button" class="era-dot ${i === 0 ? 'is-active' : ''}" data-era-dot="${i}" data-interactive aria-label="Show polaroid ${i + 1}"></button>`).join('')}
            </div>
            <button class="ink-pill-btn" id="flipEraBtn" type="button" data-interactive>${esc(hMarch.flipBtn || 'Flip card ↻')}</button>
          </div>
        </div>
      </section>
    `;

    /* 05 Spring & School Era — Perforated Ticket Stubs — .mood-blush (beabadoobee — Glue Song) */
    const firstTicket = tickets[0] || {};
    const s05 = `
      <section class="slide ${SLIDE_MOODS[4]}" data-slide="4" aria-label="Spring and school era ticket stubs">
        <div class="s6-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <span class="kicker">${esc(hSpring.kicker || 'CHAPTER 05 • APR — JUN 2026')}</span>
            <h2 class="serif-title s6-title">${esc(hSpring.heading || 'Spring &')} <em>${esc(hSpring.headingItalic || 'school era.')}</em></h2>
          </div>
          <div class="ticket-list" data-interactive>
            ${tickets.map((t, i) => `
              <article class="date-ticket ${i === 0 ? 'is-selected' : ''}" data-ticket="${i}" data-interactive tabindex="0" role="button" aria-pressed="${i === 0}">
                <div class="ticket-top">
                  <div class="ticket-thumb">
                    ${renderMedia(t, { className: 'media-cover' })}
                  </div>
                  <div class="ticket-heading">
                    <span class="ticket-venue">${esc(t.venue || '')}</span>
                    <h3>${esc(t.title || '')}</h3>
                    <span class="ticket-venue">${esc(t.seat || '')} &nbsp;•&nbsp; ${esc(t.date || '')}</span>
                  </div>
                </div>
                <div class="ticket-bottom">
                  <span class="ticket-meta">${esc(t.tag || 'KEPT STUB')}</span>
                  <div class="ticket-barcode" aria-hidden="true">${buildBarcodeHtml(t.code)}</div>
                </div>
              </article>
            `).join('')}
          </div>
          <div class="ticket-note-panel">
            <p id="ticketNote">${esc(firstTicket.note || '')}</p>
          </div>
        </div>
      </section>
    `;

    /* 06 Summer Cinema — Living Stills — .mood-twilight (The Marías — Cariño) */
    const firstStill = stills[0] || {};
    const s06 = `
      <section class="slide ${SLIDE_MOODS[5]}" data-slide="5" aria-label="Summer cinema living stills">
        <div class="s4-ambient" aria-hidden="true"></div>
        <div class="s4-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span class="kicker">${esc(hSummer.kicker || 'CHAPTER 06 • SUMMER CINEMA')}</span>
              <span class="mono-tag" id="cinemaTimecode" style="color:var(--accent-2)">${esc(firstStill.timecode || 'JUN 2026')}</span>
            </div>
            <h2 class="slide-title">${esc(hSummer.heading || 'Living')} <em>${esc(hSummer.headingItalic || 'stills.')}</em></h2>
          </div>
          <div class="cinema-frame" data-interactive id="cinemaFrame">
            ${stills.map((st, i) => (
              renderMedia(st, {
                className: `cinema-media ${i === 0 ? 'is-active' : ''} ${i % 2 === 0 ? 'ken-burns-a' : 'ken-burns-b'}`,
                attrs: `data-still="${i}"`
              })
            )).join('')}
            <div class="cinema-overlay">
              <span class="mono-tag" id="cinemaLabel" style="color:var(--accent-1)">${esc(firstStill.label || '')}</span>
              <p class="cinema-quote" id="cinemaQuote">${esc(firstStill.quote || '')}</p>
            </div>
          </div>
          <div class="s4-bottom">
            <div class="still-switcher" data-interactive>
              ${stills.map((st, i) => `
                <button type="button" class="still-btn ${i === 0 ? 'is-active' : ''}" data-still-btn="${i}" data-interactive>${esc(st.chip || pad2(i + 1))}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    `;

    /* 07 Quiz 02 — Obsession Vibe — .mood-buttercream (Dearveni — Rockstar) */
    const s07 = renderQuizSlide(C.quizzes && C.quizzes[1], 6, SLIDE_MOODS[6]);

    /* 08 Scratch-to-Reveal Secret — .mood-velvet (Clairo — Sexy to Someone) */
    const s08 = `
      <section class="slide ${SLIDE_MOODS[7]}" data-slide="7" aria-label="Scratch to reveal secret memory">
        <div class="s5-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <span class="kicker">${esc(secret.kicker || 'CHAPTER 08 • SECRET KEEPSAKE')}</span>
            <h2 class="serif-title s5-title">${esc(secret.headline || 'Under the foil,')} <em>${esc(secret.headlineItalic || 'a secret.')}</em></h2>
          </div>
          <div class="scratch-stage" id="scratchStage" data-interactive>
            <div class="scratch-under">
              ${renderMedia(secret, { className: 'media-cover' })}
              <div class="scratch-reveal-copy">
                <span class="mono-tag" style="color:rgba(253,246,240,0.78)">${esc(secret.revealTag || 'HIDDEN NOTE • 2026')}</span>
                <h3>${esc(secret.revealTitle || '')}</h3>
                <p>${esc(secret.revealNote || '')}</p>
              </div>
            </div>
            <canvas class="scratch-canvas" id="scratchCanvas" data-interactive aria-label="Rub rose-gold foil to reveal hidden memory"></canvas>
            <div class="sparkle-layer" id="sparkleLayer" aria-hidden="true"></div>
          </div>
          <div class="s5-footer">
            <span class="mono-tag" id="scratchStatus" style="opacity:0.72">RUB ROSE-GOLD FOIL • 0%</span>
            <button type="button" class="text-link-btn" id="revealAllBtn" data-interactive>Reveal secret</button>
          </div>
        </div>
      </section>
    `;

    /* 09 Fall Milestones — 3D Holographic Cards — .mood-twilight (beabadoobee — The Perfect Pair) */
    const firstHolo = holos[0] || {};
    const s09 = `
      <section class="slide ${SLIDE_MOODS[8]}" data-slide="8" aria-label="Fall milestones 3D holographic cards">
        <div class="s7-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <span class="kicker">${esc(hFall.kicker || 'CHAPTER 09 • OCT — NOV 2026')}</span>
            <h2 class="serif-title s7-title">${esc(hFall.heading || 'Fall')} <em>${esc(hFall.headingItalic || 'milestones.')}</em></h2>
          </div>
          <div class="holo-stage-wrap">
            <article class="archival-holo-card" id="holoCard" data-interactive>
              <div class="holo-top-row">
                <span id="holoRank">${esc(firstHolo.rank || 'NO. 01')}</span>
                <span class="holo-rarity" id="holoRarity">${esc(firstHolo.rarity || 'CORE MEMORY')}</span>
              </div>
              <div class="holo-photo-box" id="holoMediaBox">
                ${renderMedia(firstHolo, { className: 'media-cover' })}
              </div>
              <div class="holo-body">
                <h3 class="holo-title" id="holoTitle">${esc(firstHolo.title || '')}</h3>
                <p class="holo-note" id="holoNote">${esc(firstHolo.note || '')}</p>
                <div class="holo-stats">
                  <span id="holoDate">${esc(firstHolo.date || '')}</span>
                  <span id="holoPlace">${esc(firstHolo.place || '')}</span>
                </div>
              </div>
            </article>
          </div>
          <div class="s7-switcher" data-interactive>
            ${holos.map((h, i) => `
              <button type="button" class="still-btn ${i === 0 ? 'is-active' : ''}" data-holo-btn="${i}" data-interactive>${esc(h.chip || h.rank || pad2(i + 1))}</button>
            `).join('')}
            <span class="mono-tag" style="opacity:0.5;margin-left:4px">TILT</span>
          </div>
        </div>
      </section>
    `;

    /* 10 2026 Pinterest Vision Board -> Reality — .mood-blush (Malcolm Todd — Art House) */
    const s10 = `
      <section class="slide ${SLIDE_MOODS[9]}" data-slide="9" aria-label="2026 Pinterest vision board to reality">
        <div class="vision-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <span class="kicker">${esc(vision.kicker || 'CHAPTER 10 • MANIFESTED')}</span>
            <h2 class="slide-title">${esc(vision.headline || 'Vision board')} <em>${esc(vision.headlineItalic || '→ reality.')}</em></h2>
            <p class="slide-subtitle">${esc(vision.subtitle || 'Tap each pin to stamp it accomplished.')}</p>
          </div>
          <div class="vision-grid" data-interactive>
            ${vision.items.map((pin, i) => `
              <button type="button" class="vision-pin" data-vision-idx="${i}" data-interactive aria-pressed="false">
                <div class="vision-pin-inner">
                  <div class="vision-pin-face vision-pin-front">
                    ${pin.pinImg ? renderMedia({ src: pin.pinImg, type: pin.pinType || 'image', objectPosition: pin.pinObjectPosition || getFacePos(pin.pinImg, '50% 50%'), alt: pin.goal || pin.tag || 'Pinterest pin' }, { className: 'media-cover' }) : ''}
                    <span class="washi-tape ${esc(pin.tapeClass || 'washi-tape--pink')}" style="top:-7px;left:50%;margin-left:-26px;width:52px;height:14px;transform:rotate(${i % 2 === 0 ? '-3deg' : '3deg'})" aria-hidden="true"></span>
                    <span class="vision-pin-tag">${esc(pin.tag || '2026 PIN')}</span>
                    <div style="display:flex;flex-direction:column;gap:2px">
                      <strong class="vision-pin-title">${esc(pin.goal || '')}</strong>
                      <span class="vision-pin-note">${esc(pin.note || 'tap to reveal ✓')}</span>
                    </div>
                  </div>
                  <div class="vision-pin-face vision-pin-back">
                    ${renderMedia(pin.reality || {}, { className: 'media-cover' })}
                    <span class="done-stamp">ACCOMPLISHED ✓</span>
                    <span class="vision-pin-caption">${esc(pin.date ? `${pin.date} • ` : '')}${esc(pin.realityTitle || pin.goal || '')}</span>
                  </div>
                </div>
              </button>
            `).join('')}
          </div>
          <div class="vision-footer">
            <span class="mono-tag" id="visionCount" style="color:var(--accent-1);font-weight:700">0 / ${vision.items.length} MANIFESTED</span>
            <div class="vision-footer-actions">
              <button type="button" class="vision-board-btn" id="openFullBoardBtn" data-interactive>Full board</button>
              <button type="button" class="editorial-btn editorial-btn--soft" style="padding:7px 13px;font-size:0.72rem" id="revealAllVisionBtn" data-interactive>Stamp all ✓</button>
            </div>
          </div>
        </div>
      </section>
    `;

    /* 11 The Plushie Family & Welcome Lou — .mood-buttercream (Clairo — Bubble Gum) */
    const pMain = plushie.photos[0] || {};
    const pInset = plushie.photos[1] || pMain;
    const s11 = `
      <section class="slide ${SLIDE_MOODS[10]}" data-slide="10" aria-label="The plushie family and welcome home Lou">
        <div class="plushie-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <span class="kicker">${esc(plushie.kicker || 'CHAPTER 11 • WELCOME HOME')}</span>
            <h2 class="slide-title">${esc(plushie.headline || 'The plushie')} <em>${esc(plushie.headlineItalic || 'family.')}</em></h2>
            <span class="lou-badge">${esc(plushie.badge || '2026 ADDITION • MEET LOU ♡')}</span>
          </div>
          <div class="plushie-stage" data-interactive>
            <div class="plushie-photo-main" id="plushieMainCard" data-interactive role="button" tabindex="0" aria-label="Enlarge main plushie family photo">
              <span class="washi-tape washi-tape--sage" style="top:-9px;left:50%;margin-left:-34px;width:68px;height:18px;transform:rotate(-2deg)" aria-hidden="true"></span>
              <div id="plushieMainMedia" style="position:relative;flex:1;min-height:0;width:100%;overflow:hidden;border-radius:5px">
                ${renderMedia(pMain, { className: 'media-cover' })}
              </div>
              <span class="plushie-photo-label" id="plushieMainLabel">${esc(pMain.shortLabel || '')}</span>
            </div>
            <div class="plushie-photo-inset" id="plushieInsetCard" data-interactive role="button" tabindex="0" aria-label="Swap cozy plushie photo to front">
              <span class="washi-tape washi-tape--pink" style="top:-8px;left:50%;margin-left:-26px;width:52px;height:15px;transform:rotate(4deg)" aria-hidden="true"></span>
              <div id="plushieInsetMedia" style="position:relative;flex:1;min-height:0;width:100%;overflow:hidden;border-radius:5px">
                ${renderMedia(pInset, { className: 'media-cover' })}
              </div>
              <span class="plushie-photo-label" id="plushieInsetLabel">${esc(pInset.shortLabel || '')}</span>
            </div>
          </div>
          <div class="plushie-note-card">
            <span class="hand-note">${esc(plushie.diaryTitle || 'meet our coziest crew.')}</span>
            <p>${esc(plushie.diaryText || '')}</p>
          </div>
          <div class="plushie-footer">
            <span class="mono-tag" style="opacity:0.58">TAP PHOTO TO ENLARGE</span>
            <button type="button" class="plushie-swap-btn" id="plushieSwapBtn" data-interactive>Swap photo ⇄</button>
          </div>
        </div>
      </section>
    `;

    /* 12 Our 2026 Scrapbook Mosaic — .mood-twilight (The Marías — Sienna) */
    const s12 = `
      <section class="slide ${SLIDE_MOODS[11]}" data-slide="11" aria-label="Our 2026 scrapbook mosaic">
        <div class="mosaic-wrap">
          <div class="slide-header" style="margin-bottom:0">
            <span class="kicker">${esc(hMosaic.kicker || 'CHAPTER 12 • FULL ARCHIVE')}</span>
            <h2 class="slide-title">${esc(hMosaic.heading || 'Our 2026')} <em>${esc(hMosaic.headingItalic || 'scrapbook.')}</em></h2>
            <p class="slide-subtitle">${esc(hMosaic.subtitle || 'Tap any photo or clip to enlarge.')}</p>
          </div>
          <div class="mosaic-grid" data-interactive>
            ${mosaic.map((item, i) => `
              <button type="button" class="mosaic-tile" data-mosaic-idx="${i}" data-interactive aria-label="Open ${esc(item.label || item.caption || 'memory')}">
                ${renderMedia(item, { className: 'media-cover' })}
                ${isVideoItem(item) ? '<span class="mosaic-badge" aria-hidden="true">▶</span>' : ''}
                <span class="mosaic-label">${esc(item.shortDate || item.date || '')}${item.label ? ` · ${esc(item.label)}` : ''}</span>
              </button>
            `).join('')}
          </div>
          <div class="slide-footer">
            <span class="hand-note" style="font-size:1.25rem">${esc(hMosaic.footerHand || 'every month, saved in one place.')}</span>
            <span class="mono-tag" style="opacity:0.58">${mosaic.length} MEMORIES</span>
          </div>
        </div>
      </section>
    `;

    /* 13 Closing Love Letter & Spotify Wrapped 2026 Summary Card — .mood-obsidian (Clairo — Sofia) */
    const s13 = `
      <section class="slide ${SLIDE_MOODS[12]}" data-slide="12" aria-label="Spotify Wrapped 2026 summary card and love note">
        <canvas class="topo-canvas" id="finaleTopoCanvas" aria-hidden="true"></canvas>
        <div class="finale-wrap">
          <div class="finale-top">
            <span class="wrapped-badge">${esc(finale.kicker || '2026 WRAPPED • 13 / 13')}</span>
            <h2 class="serif-title finale-title">${esc(finale.heading || 'Here is to')} <em>${esc(finale.headingItalic || 'every next year.')}</em></h2>
          </div>
          <div class="finale-letter">
            <p>${esc(finale.letter || '')}</p>
            <span class="finale-signoff">${esc(finale.signoff || '— always yours, Numan.')}</span>
          </div>
          ${renderTicker(finale.ticker || 'NUMAN & JEAN • 2026 WRAPPED • TOP 0.001%', '#c8ff2e', '#0a0a0e')}
          <div class="finale-actions">
            <div class="finale-btn-row">
              <button type="button" class="editorial-btn" id="downloadPosterBtn" data-interactive>Save Wrapped poster ↓</button>
              <button type="button" class="editorial-btn editorial-btn--ghost" id="replayBtn" data-interactive>Replay ↻</button>
            </div>
            <div class="finale-meta">
              <span>${esc(finale.footerNote || 'NUMAN & JEAN • 2026 WRAPPED')}</span>
            </div>
          </div>
        </div>
      </section>
    `;

    viewport.innerHTML = s01 + s02 + s03 + s04 + s05 + s06 + s07 + s08 + s09 + s10 + s11 + s12 + s13;
  }

  /* ------------------------------------------------------------------------
     Slide Navigation & Chrome
     ------------------------------------------------------------------------ */
  function updateChrome() {
    frameCounter.textContent = `${pad2(state.index + 1)} / ${pad2(TOTAL_SLIDES)}`;
    const isLight = LIGHT_SLIDES.has(state.index);
    storyChrome.classList.toggle('is-light-theme', isLight);
    bottomWhisper.classList.toggle('is-light-theme', isLight);
    bottomWhisper.classList.toggle('is-hidden', state.index === 0 || state.index === TOTAL_SLIDES - 1);

    const mood = SLIDE_MOODS[state.index];
    shell.dataset.mood = mood;
    document.body.dataset.mood = mood;
    if (themeColorMeta && SLIDE_THEME_COLORS[mood]) {
      themeColorMeta.setAttribute('content', SLIDE_THEME_COLORS[mood]);
    }

    if (desktopPrev) desktopPrev.disabled = state.index === 0;
    if (desktopNext) desktopNext.disabled = state.index === TOTAL_SLIDES - 1;
  }

  function goToSlide(nextIdx) {
    const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIdx));
    const slides = viewport.querySelectorAll('.slide');
    slides.forEach((el, i) => el.classList.toggle('is-active', i === clamped));

    state.index = clamped;
    state.elapsed = 0;
    state.lastTick = performance.now();

    updateChrome();
    renderProgressBars();
    syncSlideVideos(clamped);

    const palettes = C.palettes || {};
    const moodKey = SLIDE_MOODS[clamped].replace('mood-', '');
    setAmbientPalette(palettes[moodKey] || palettes.obsidian);

    if (clamped === 5) {
      const stills = C.cinemaStills || [];
      if (stills[state.stillIndex] && stills[state.stillIndex].palette) {
        setAmbientPalette(stills[state.stillIndex].palette);
      }
    }

    if (clamped === 7) {
      requestAnimationFrame(() => initScratchCanvas());
    }

    crossfadeToSlideTrack(clamped, false);
  }

  function tickLoop(now) {
    if (!state.lastTick) state.lastTick = now;
    const dt = now - state.lastTick;
    state.lastTick = now;

    if (state.unlocked && !state.isHolding && !state.isPaused && lightbox.hidden && AUTO_ADVANCE_SLIDES.has(state.index)) {
      state.elapsed += dt;
      if (state.elapsed >= PASSIVE_DURATION) {
        goToSlide(state.index + 1);
      } else {
        renderProgressBars();
      }
    }

    drawTopography(dt);
    state.rafId = requestAnimationFrame(tickLoop);
  }

  /* ------------------------------------------------------------------------
     Multi-Color Spotify Wrapped 2026 Topographic Contour Engine
     Renders live on Lock Screen, Slide 01 Cover, and Slide 13 Finale
     ------------------------------------------------------------------------ */
  const WRAPPED_RING_COLORS = [
    '#00F0C8', '#FF2A85', '#2B6CFF', '#FF5E1A', '#1ED760', '#C8FF2E'
  ];

  function setupTopoCanvas() {
    state.topoCanvas = document.getElementById('topoCanvas');
    state.lockTopoCanvas = document.getElementById('lockTopoCanvas');
    state.finaleTopoCanvas = document.getElementById('finaleTopoCanvas');
    if (state.topoCanvas) state.topoCtx = state.topoCanvas.getContext('2d');
    if (state.lockTopoCanvas) state.lockTopoCtx = state.lockTopoCanvas.getContext('2d');
    if (state.finaleTopoCanvas) state.finaleTopoCtx = state.finaleTopoCanvas.getContext('2d');
    resizeTopo();
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener('resize', resizeTopo);
    }
  }

  function resizeOneTopo(canvas, ctx) {
    if (!canvas || !ctx) return;
    const rect = shell.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeTopo() {
    resizeOneTopo(state.topoCanvas, state.topoCtx);
    resizeOneTopo(state.lockTopoCanvas, state.lockTopoCtx);
    resizeOneTopo(state.finaleTopoCanvas, state.finaleTopoCtx);
  }

  function renderTopoOn(ctx, w, h, cxRatio, cyRatio, alphaScale, pulse) {
    const cx = w * cxRatio;
    const cy = h * cyRatio;
    const rings = 9;
    ctx.clearRect(0, 0, w, h);

    for (let r = 1; r <= rings; r++) {
      const base = r * Math.min(w, h) * 0.068 + pulse * 10;
      ctx.beginPath();
      const steps = 80;
      for (let s = 0; s <= steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const wobble =
          Math.sin(a * 3 + state.topoPhase * 2.1 + r * 0.48) * (10 + r * 1.6) +
          Math.cos(a * 2 - state.topoPhase * 1.4 + r * 0.34) * 11;
        const rad = base + wobble;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad * 0.88;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = WRAPPED_RING_COLORS[(r - 1) % WRAPPED_RING_COLORS.length];
      ctx.globalAlpha = Math.max(0.08, (0.34 - r * 0.022) * alphaScale);
      ctx.lineWidth = r % 3 === 0 ? 1.8 : 1.15;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawTopography(dt) {
    const rect = shell.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const pulse = state.sound.enabled ? (Math.sin(performance.now() * 0.0045) * 0.5 + 0.5) * 0.4 : 0;
    state.topoPhase += dt * (0.00034 + pulse * 0.00026);

    if (!state.unlocked && state.lockTopoCtx) {
      renderTopoOn(state.lockTopoCtx, w, h, 0.5, 0.42, 0.95, pulse);
    }
    if (state.index === 0 && state.topoCtx) {
      renderTopoOn(state.topoCtx, w, h, 0.52, 0.36, 0.85, pulse);
    }
    if (state.index === TOTAL_SLIDES - 1 && state.finaleTopoCtx) {
      renderTopoOn(state.finaleTopoCtx, w, h, 0.5, 0.48, 0.82, pulse);
    }
  }

  /* ------------------------------------------------------------------------
     Slide 04: March Flip Polaroid Deck
     ------------------------------------------------------------------------ */
  function layoutPolaroids() {
    const cards = viewport.querySelectorAll('.polaroid-card');
    const total = cards.length;
    if (!total) return;
    cards.forEach((card, i) => {
      const rel = (i - state.eraCursor + total) % total;
      const baseTilt = card.style.getPropertyValue('--base-tilt') || '0deg';
      card.classList.remove('is-discarded');
      if (rel === 0) {
        card.style.zIndex = 20;
        card.style.transform = `translate3d(0, 0, 0) rotate(${baseTilt}) scale(1)`;
        card.style.opacity = '1';
      } else if (rel === 1) {
        card.style.zIndex = 15;
        card.style.transform = 'translate3d(6px, 8px, 0) rotate(2.8deg) scale(0.96)';
        card.style.opacity = '0.94';
      } else if (rel === 2) {
        card.style.zIndex = 10;
        card.style.transform = 'translate3d(-7px, 14px, 0) rotate(-3deg) scale(0.92)';
        card.style.opacity = '0.84';
      } else {
        card.style.zIndex = 5;
        card.style.transform = 'translate3d(0, 18px, 0) rotate(1.4deg) scale(0.88)';
        card.style.opacity = rel <= 4 ? '0.62' : '0.4';
      }
      const v = card.querySelector('video');
      if (v) {
        v.muted = true;
        if (rel === 0 && state.index === 3) v.play().catch(() => {});
        else v.pause();
      }
    });
    document.querySelectorAll('#eraDots .era-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === state.eraCursor);
    });
  }

  function flipNextEra() {
    const eras = C.polaroids || [];
    if (!eras.length) return;
    const currentCard = viewport.querySelector(`.polaroid-card[data-era="${state.eraCursor}"]`);
    if (currentCard) currentCard.classList.add('is-discarded');
    state.eraCursor = (state.eraCursor + 1) % eras.length;
    setTimeout(layoutPolaroids, 220);
  }

  /* ------------------------------------------------------------------------
     Slide 06: Summer Cinema Living Stills Switcher
     ------------------------------------------------------------------------ */
  function setCinemaStill(idx) {
    const stills = C.cinemaStills || [];
    const data = stills[idx];
    if (!data) return;
    state.stillIndex = idx;
    viewport.querySelectorAll('.cinema-media').forEach((el, i) => {
      const active = i === idx;
      el.classList.toggle('is-active', active);
      if (el.tagName === 'VIDEO') {
        el.muted = true;
        if (active && state.index === 5) el.play().catch(() => {});
        else el.pause();
      }
    });
    viewport.querySelectorAll('[data-still-btn]').forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
    });
    const tc = document.getElementById('cinemaTimecode');
    const lbl = document.getElementById('cinemaLabel');
    const q = document.getElementById('cinemaQuote');
    if (tc) tc.textContent = data.timecode || '';
    if (lbl) lbl.textContent = data.label || '';
    if (q) q.textContent = data.quote || '';
    if (data.palette) setAmbientPalette(data.palette);
  }

  /* ------------------------------------------------------------------------
     Slide 08: Rose-Gold Foil Scratch-to-Reveal Canvas
     ------------------------------------------------------------------------ */
  function spawnSparkles() {
    const layer = document.getElementById('sparkleLayer');
    if (!layer) return;
    layer.innerHTML = '';
    for (let i = 0; i < 26; i++) {
      const dot = document.createElement('span');
      dot.className = 'sparkle-dot';
      const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.25;
      const dist = 55 + Math.random() * 125;
      dot.style.left = `${44 + Math.random() * 12}%`;
      dot.style.top = `${40 + Math.random() * 20}%`;
      dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      layer.appendChild(dot);
    }
    setTimeout(() => { layer.innerHTML = ''; }, 1100);
  }

  function paintRoseGoldFoil(ctx, w, h) {
    const secret = C.scratchSecret || {};
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#E8EEF5');
    grad.addColorStop(0.24, '#00F0C8');
    grad.addColorStop(0.5, '#FF2A85');
    grad.addColorStop(0.76, '#C8FF2E');
    grad.addColorStop(1, '#2B6CFF');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(10,10,14,0.08)';
      ctx.fillRect(0, Math.random() * h, w, 1);
    }

    ctx.fillStyle = 'rgba(10, 10, 14, 0.88)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const maxW = Math.max(160, w - 44);
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillText(secret.foilTopText || 'SCRATCH CHROME FOIL', w / 2, h / 2 - 22, maxW);

    const bottomText = String(secret.foilBottomText || 'to unlock secret');
    let fs = 20;
    ctx.font = `800 ${fs}px "Syne", sans-serif`;
    while (fs > 14 && ctx.measureText(bottomText).width > maxW) {
      fs -= 1;
      ctx.font = `800 ${fs}px "Syne", sans-serif`;
    }
    if (ctx.measureText(bottomText).width > maxW && bottomText.includes(' ')) {
      const words = bottomText.split(' ');
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(' ');
      const line2 = words.slice(mid).join(' ');
      ctx.font = '800 18px "Syne", sans-serif';
      ctx.fillText(line1, w / 2, h / 2 + 8, maxW);
      ctx.fillText(line2, w / 2, h / 2 + 30, maxW);
    } else {
      ctx.fillText(bottomText, w / 2, h / 2 + 12, maxW);
    }
    ctx.textBaseline = 'alphabetic';
  }

  function checkScratchPercent() {
    if (state.scratchCleared || !state.scratchCanvas || !state.scratchCtx) return;
    const w = state.scratchCanvas.width;
    const h = state.scratchCanvas.height;
    const data = state.scratchCtx.getImageData(0, 0, w, h).data;
    const step = 16 * 4;
    let total = 0;
    let clear = 0;
    for (let i = 3; i < data.length; i += step) {
      total++;
      if (data[i] < 40) clear++;
    }
    const pct = total ? Math.round((clear / total) * 100) : 0;
    const status = document.getElementById('scratchStatus');
    if (status) status.textContent = `RUB ROSE-GOLD FOIL • ${Math.min(100, pct)}%`;
    if (pct >= 42) completeScratchReveal();
  }

  function completeScratchReveal() {
    if (state.scratchCleared) return;
    state.scratchCleared = true;
    const canvas = document.getElementById('scratchCanvas');
    const status = document.getElementById('scratchStatus');
    if (canvas) canvas.classList.add('is-revealed');
    if (status) status.textContent = 'REVEALED • 100% ♥';
    spawnSparkles();
  }

  function initScratchCanvas() {
    const canvas = document.getElementById('scratchCanvas');
    const stage = document.getElementById('scratchStage');
    if (!canvas || !stage) return;
    state.scratchCanvas = canvas;
    state.scratchCtx = canvas.getContext('2d', { willReadFrequently: true });

    if (canvas.dataset.ready !== '1') {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      canvas.width = w;
      canvas.height = h;
      paintRoseGoldFoil(state.scratchCtx, w, h);
      canvas.dataset.ready = '1';
    }

    if (canvas.dataset.bound === '1') return;
    canvas.dataset.bound = '1';
    state.scratchBound = true;
    let drawing = false;
    let strokes = 0;

    function scratchAt(e) {
      if (!drawing || state.scratchCleared) return;
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * canvas.width;
      const y = ((e.clientY - r.top) / r.height) * canvas.height;
      state.scratchCtx.globalCompositeOperation = 'destination-out';
      state.scratchCtx.beginPath();
      state.scratchCtx.arc(x, y, 28, 0, Math.PI * 2);
      state.scratchCtx.fill();
      strokes++;
      if (strokes % 5 === 0) checkScratchPercent();
    }

    canvas.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      drawing = true;
      canvas.setPointerCapture?.(e.pointerId);
      scratchAt(e);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      e.stopPropagation();
      scratchAt(e);
    });
    window.addEventListener('pointerup', () => {
      if (drawing) {
        drawing = false;
        checkScratchPercent();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Slide 09: 3D Holographic Milestone Cards
     ------------------------------------------------------------------------ */
  function setHoloCard(idx) {
    const holos = C.holoCards || [];
    const card = holos[idx];
    if (!card) return;
    state.holoIndex = idx;
    document.getElementById('holoRank').textContent = card.rank || `NO. ${pad2(idx + 1)}`;
    document.getElementById('holoRarity').textContent = card.rarity || 'CORE MEMORY';
    const mediaBox = document.getElementById('holoMediaBox');
    if (mediaBox) {
      mediaBox.innerHTML = renderMedia(card, { className: 'media-cover' });
      const v = mediaBox.querySelector('video');
      if (v) { v.muted = true; v.play().catch(() => {}); }
    }
    document.getElementById('holoTitle').textContent = card.title || '';
    document.getElementById('holoNote').textContent = card.note || '';
    document.getElementById('holoDate').textContent = card.date || '';
    document.getElementById('holoPlace').textContent = card.place || '';
    viewport.querySelectorAll('[data-holo-btn]').forEach((b, i) => b.classList.toggle('is-active', i === idx));
  }

  function bindHoloTilt() {
    const card = document.getElementById('holoCard');
    if (!card) return;
    const updateTilt = (clientX, clientY) => {
      const r = card.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
      const ry = (px - 0.5) * 20;
      const rx = (0.5 - py) * 18;
      card.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
      card.style.setProperty('--foil-x', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--foil-y', `${(py * 100).toFixed(1)}%`);
    };
    card.addEventListener('pointermove', (e) => updateTilt(e.clientX, e.clientY));
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--foil-x', '50%');
      card.style.setProperty('--foil-y', '50%');
    });
  }

  /* ------------------------------------------------------------------------
     Slide 10: Pinterest Vision Board -> Reality
     ------------------------------------------------------------------------ */
  function toggleVisionPin(idx, forceOn) {
    const total = ((C.visionBoard && C.visionBoard.items) || []).length;
    const pin = viewport.querySelector(`.vision-pin[data-vision-idx="${idx}"]`);
    if (!pin) return;
    const willBeDone = forceOn === true ? true : !state.visionDone.has(idx);
    if (willBeDone) state.visionDone.add(idx);
    else state.visionDone.delete(idx);

    pin.classList.toggle('is-done', willBeDone);
    pin.setAttribute('aria-pressed', String(willBeDone));

    const v = pin.querySelector('video');
    if (v) {
      v.muted = true;
      if (willBeDone && state.index === 9) v.play().catch(() => {});
      else v.pause();
    }

    const counter = document.getElementById('visionCount');
    if (counter) {
      counter.textContent = `${state.visionDone.size} / ${total} MANIFESTED${state.visionDone.size === total ? ' ♥' : ''}`;
    }
  }

  /* ------------------------------------------------------------------------
     Lightbox (Photos + Videos + Full Vision Board Cycle)
     ------------------------------------------------------------------------ */
  function openLightbox(item, opts) {
    if (!item) return;
    const isBoard = opts && opts.mode === 'board';
    state.lightboxMode = isBoard ? 'board' : 'single';
    lightboxMedia.innerHTML = renderMedia(item, {
      className: 'media-cover',
      style: isBoard ? 'object-fit:contain;background:#1a0f18' : ''
    });
    const v = lightboxMedia.querySelector('video');
    if (v) {
      v.muted = true;
      v.controls = true;
      v.play().catch(() => {});
    }
    lightboxMeta.textContent = `${item.date || '2026'}${item.label ? ` • ${item.label.toUpperCase()}` : ''}`;
    lightboxText.textContent = item.caption || '';
    if (lightboxCycleBtn) {
      const boards = ((C.visionBoard && C.visionBoard.boards) || []);
      lightboxCycleBtn.hidden = !(isBoard && boards.length > 1);
      if (!lightboxCycleBtn.hidden) {
        lightboxCycleBtn.textContent = `BOARD ${state.visionBoardIdx + 1}/${boards.length} →`;
      }
    }
    lightbox.hidden = false;
  }

  function closeLightbox() {
    const v = lightboxMedia.querySelector('video');
    if (v) v.pause();
    lightboxMedia.innerHTML = '';
    if (lightboxCycleBtn) lightboxCycleBtn.hidden = true;
    state.lightboxMode = 'single';
    lightbox.hidden = true;
  }

  function swapPlushiePhotos() {
    const photos = (C.plushieFamily && C.plushieFamily.photos) || [];
    if (photos.length < 2) return;
    state.plushieMainIdx = (state.plushieMainIdx + 1) % photos.length;
    const main = photos[state.plushieMainIdx];
    const inset = photos[(state.plushieMainIdx + 1) % photos.length];
    const mainBox = document.getElementById('plushieMainMedia');
    const mainLbl = document.getElementById('plushieMainLabel');
    const insetBox = document.getElementById('plushieInsetMedia');
    const insetLbl = document.getElementById('plushieInsetLabel');
    if (mainBox) { mainBox.innerHTML = renderMedia(main, { className: 'media-cover' }); }
    if (mainLbl) mainLbl.textContent = main.shortLabel || '';
    if (insetBox) { insetBox.innerHTML = renderMedia(inset, { className: 'media-cover' }); }
    if (insetLbl) insetLbl.textContent = inset.shortLabel || '';
    syncSlideVideos(state.index);
  }

  /* ------------------------------------------------------------------------
     Slide 13: Spotify Wrapped 2026 — 1080x1920 Summary Card Poster Generator
     Face-biased crops honor @curator's exact face_positions percentages!
     ------------------------------------------------------------------------ */
  function parseObjectPos(posStr) {
    const parts = String(posStr || '50% 30%').trim().split(/\s+/);
    const fx = Math.max(0, Math.min(1, (parseFloat(parts[0]) || 50) / 100));
    const fy = Math.max(0, Math.min(1, (parseFloat(parts[1]) || 30) / 100));
    return { fx, fy };
  }

  function loadImagePromise(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawCoverImage(ctx, img, x, y, w, h, posStr) {
    const { fx, fy } = parseObjectPos(posStr);
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) * fx;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) * fy;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  async function generateSouvenirPoster() {
    const btn = document.getElementById('downloadPosterBtn');
    if (!btn) return;
    const originalText = btn.textContent;
    btn.textContent = 'Generating...';
    btn.disabled = true;

    try {
      const finale = C.finale || {};
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext('2d');

      // Deep obsidian base
      ctx.fillStyle = '#0A0A0E';
      ctx.fillRect(0, 0, 1080, 1920);

      // Liquid cobalt / magenta / teal glows
      const glowA = ctx.createRadialGradient(200, 320, 40, 200, 320, 680);
      glowA.addColorStop(0, 'rgba(22, 56, 245, 0.52)');
      glowA.addColorStop(1, 'rgba(10, 10, 14, 0)');
      ctx.fillStyle = glowA;
      ctx.fillRect(0, 0, 1080, 1920);

      const glowB = ctx.createRadialGradient(880, 1440, 40, 880, 1440, 700);
      glowB.addColorStop(0, 'rgba(255, 42, 133, 0.45)');
      glowB.addColorStop(1, 'rgba(10, 10, 14, 0)');
      ctx.fillStyle = glowB;
      ctx.fillRect(0, 0, 1080, 1920);

      // Multi-color Spotify Wrapped topographic rings
      for (let r = 1; r <= 8; r++) {
        ctx.beginPath();
        const steps = 96;
        for (let s = 0; s <= steps; s++) {
          const a = (s / steps) * Math.PI * 2;
          const rad = r * 118 + Math.sin(a * 3 + r * 0.6) * 28 + Math.cos(a * 2 - r * 0.4) * 24;
          const px = 540 + Math.cos(a) * rad;
          const py = 540 + Math.sin(a) * rad * 0.92;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = WRAPPED_RING_COLORS[(r - 1) % WRAPPED_RING_COLORS.length];
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = r % 2 === 0 ? 3 : 2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Header pills
      ctx.fillStyle = '#C8FF2E';
      ctx.fillRect(72, 68, 286, 48);
      ctx.fillStyle = '#0A0A0E';
      ctx.font = '700 22px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('2026 WRAPPED', 98, 100);

      ctx.fillStyle = '#00F0C8';
      ctx.textAlign = 'right';
      ctx.fillText('TOP 0.001% COUPLE', 1008, 100);

      // Normalize poster photo entries ({src, objectPosition} or string)
      const rawPhotos = (finale.posterPhotos || []).slice(0, 3);
      const entries = rawPhotos.map((p) => {
        const src = typeof p === 'string' ? p : p.src;
        const pos = getFacePos(src, typeof p === 'object' ? p.objectPosition : undefined);
        return { src, pos };
      });
      const imgs = await Promise.all(entries.map((e) => loadImagePromise(e.src)));

      // Framed face-safe collage
      if (imgs[0]) {
        ctx.fillStyle = '#00F0C8';
        ctx.fillRect(72, 152, 936, 748);
        drawCoverImage(ctx, imgs[0], 80, 160, 920, 732, entries[0].pos);
      }
      if (imgs[1]) {
        ctx.fillStyle = '#FF2A85';
        ctx.fillRect(72, 924, 456, 408);
        drawCoverImage(ctx, imgs[1], 80, 932, 440, 392, entries[1].pos);
      }
      if (imgs[2]) {
        ctx.fillStyle = '#C8FF2E';
        ctx.fillRect(552, 924, 456, 408);
        drawCoverImage(ctx, imgs[2], 560, 932, 440, 392, entries[2].pos);
      }

      // Display headline (measure-fit so it never clips at right margin)
      const posterTextMaxW = 928;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      let nameFontSize = 68;
      ctx.font = `800 ${nameFontSize}px "Syne", sans-serif`;
      while (nameFontSize > 48 && ctx.measureText('NUMAN & JEAN').width > posterTextMaxW) {
        nameFontSize -= 2;
        ctx.font = `800 ${nameFontSize}px "Syne", sans-serif`;
      }
      ctx.fillText('NUMAN & JEAN', 72, 1446, posterTextMaxW);

      const titleGrad = ctx.createLinearGradient(72, 1470, 900, 1540);
      titleGrad.addColorStop(0, '#C8FF2E');
      titleGrad.addColorStop(0.5, '#00F0C8');
      titleGrad.addColorStop(1, '#FF2A85');
      ctx.fillStyle = titleGrad;
      ctx.font = '800 58px "Bricolage Grotesque", sans-serif';
      ctx.fillText('OUR 2026 WRAPPED', 72, 1520, posterTextMaxW);

      // Acid-lime ticker bar
      ctx.fillStyle = '#C8FF2E';
      ctx.fillRect(72, 1564, 936, 52);
      ctx.fillStyle = '#0A0A0E';
      ctx.font = '700 21px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText((finale.posterStats || ['13 CHAPTERS', '56+ MEMORIES', 'JAN — DEC 2026']).join('   •   '), 540, 1598, 900);

      // Quote
      ctx.fillStyle = '#F7F8FA';
      ctx.font = '700 32px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(finale.posterQuote || '“Hand in hand. You & me. Today, tomorrow, forever.”', 540, 1692, 920);

      // Soundtrack summary
      ctx.fillStyle = '#00F0C8';
      ctx.font = '700 18px "Space Mono", monospace';
      ctx.fillText('SOUNDTRACK: THE MARÍAS • CLAIRO • BEABADOOBEE • MALCOLM TODD • OLIVIA RODRIGO', 540, 1770, 920);

      ctx.fillStyle = 'rgba(247,248,250,0.52)';
      ctx.font = '700 17px "Space Mono", monospace';
      ctx.fillText('1080 × 1920 SUMMARY CARD • MADE FOR JEAN ♡', 540, 1838);

      canvas.toBlob((blob) => {
        if (!blob) {
          showToast('Could not generate poster PNG');
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'numan-jean-2026-wrapped.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showToast('Saved 1080×1920 Wrapped poster ♥');
      }, 'image/png');
    } catch (_) {
      showToast('Open via http://localhost:8765 to export PNG');
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  }

  /* ------------------------------------------------------------------------
     Passcode Lock Screen Controller (2230)
     ------------------------------------------------------------------------ */
  function renderLockDots(isError) {
    if (!lockDots) return;
    lockDots.querySelectorAll('.lock-dot').forEach((dot, i) => {
      dot.classList.toggle('is-filled', i < state.pinInput.length);
      dot.classList.toggle('is-error', Boolean(isError));
    });
    lockDots.classList.toggle('is-error', Boolean(isError));
    if (lockCard) lockCard.classList.toggle('is-error', Boolean(isError));
  }

  function setLockHint(text, isError) {
    if (!lockHint) return;
    lockHint.textContent = text;
    lockHint.classList.toggle('is-error', Boolean(isError));
  }

  function applyLockConfig() {
    const lk = C.lock || {};
    PASSCODE = String((C.meta && C.meta.passcode) || lk.passcode || '2230');
    const kickerEl = lockOverlay && lockOverlay.querySelector('.lock-kicker');
    const titleEl = lockOverlay && lockOverlay.querySelector('.lock-title');
    if (kickerEl) kickerEl.textContent = lk.kicker || '2026 WRAPPED • PRIVATE';
    if (titleEl) titleEl.textContent = lk.title || 'For Jean’s eyes only.';
    if (lockHint) setLockHint(lk.hint || 'enter our four numbers', false);
  }

  function handleLockInput(key) {
    const lk = C.lock || {};
    const defaultHint = lk.hint || 'enter our four numbers';
    const wrongHint = lk.wrongHint || 'hint: our four numbers ♡';
    const welcomeToast = lk.welcomeToast || 'Welcome in, Jean ♡';
    if (state.unlocked || state.lockBusy) return;
    if (key === 'heart') {
      setLockHint(wrongHint, false);
      return;
    }
    if (key === 'back') {
      state.pinInput = state.pinInput.slice(0, -1);
      renderLockDots(false);
      setLockHint(defaultHint, false);
      return;
    }
    if (!/^[0-9]$/.test(key) || state.pinInput.length >= 4) return;

    state.pinInput += key;
    renderLockDots(false);
    setLockHint(defaultHint, false);

    if (state.pinInput.length === 4) {
      if (state.pinInput === PASSCODE) {
        state.unlocked = true;
        state.lockBusy = true;
        state.elapsed = 0;
        state.lastTick = performance.now();
        if (lockOverlay) lockOverlay.classList.add('is-unlocked');
        showToast(welcomeToast, 2800);
        setTimeout(() => { state.lockBusy = false; }, 450);
      } else {
        state.lockBusy = true;
        renderLockDots(true);
        setLockHint(wrongHint, true);
        setTimeout(() => {
          state.pinInput = '';
          renderLockDots(false);
          state.lockBusy = false;
        }, 500);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */
  function bindEvents() {
    if (!globalEventsBound) {
      globalEventsBound = true;
      if (lockOverlay) {
        lockOverlay.querySelectorAll('[data-lock-key]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            handleLockInput(btn.dataset.lockKey);
          });
        });
      }

      soundToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
      });

      if (lightboxCycleBtn) {
        lightboxCycleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const boards = ((C.visionBoard && C.visionBoard.boards) || []);
          if (!boards.length) return;
          state.visionBoardIdx = (state.visionBoardIdx + 1) % boards.length;
          openLightbox(boards[state.visionBoardIdx], { mode: 'board' });
        });
      }

      lightboxClose.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });

      if (desktopPrev) desktopPrev.addEventListener('click', () => { if (state.unlocked) goToSlide(state.index - 1); });
      if (desktopNext) desktopNext.addEventListener('click', () => { if (state.unlocked) goToSlide(state.index + 1); });

      const INTERACTIVE_SELECTOR = '[data-interactive], .lock-overlay, button, a, input, canvas.scratch-canvas, .vision-pin, .vision-board-btn, .plushie-photo-main, .plushie-photo-inset, .plushie-swap-btn, .mosaic-tile, .montage-card, .date-ticket, .polaroid-stage, .quiz-opt, .still-btn, .archival-holo-card, video[controls]';
      let downX = 0;
      let downY = 0;
      let downTime = 0;
      let holdTimer = null;
      let wasHeld = false;

      shell.addEventListener('pointerdown', (e) => {
        if (!state.unlocked || !lightbox.hidden) return;
        if (e.target.closest(INTERACTIVE_SELECTOR)) return;
        downX = e.clientX;
        downY = e.clientY;
        downTime = performance.now();
        wasHeld = false;
        holdTimer = setTimeout(() => {
          state.isHolding = true;
          wasHeld = true;
          pausePill.hidden = false;
        }, 240);
      });

      shell.addEventListener('pointerup', (e) => {
        clearTimeout(holdTimer);
        if (state.isHolding) {
          state.isHolding = false;
          pausePill.hidden = true;
        }
        if (!state.unlocked || !lightbox.hidden || wasHeld) return;
        if (e.target.closest(INTERACTIVE_SELECTOR)) return;
        if (!downTime) return;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        downTime = 0;

        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) goToSlide(state.index + 1);
          else goToSlide(state.index - 1);
          return;
        }

        if (Math.abs(dx) < 18 && Math.abs(dy) < 18) {
          const rect = shell.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          if (relX < 0.3) goToSlide(state.index - 1);
          else goToSlide(state.index + 1);
        }
      });

      shell.addEventListener('pointercancel', () => {
        clearTimeout(holdTimer);
        if (state.isHolding) {
          state.isHolding = false;
          pausePill.hidden = true;
        }
        downTime = 0;
      });

      window.addEventListener('keydown', (e) => {
        if (!state.unlocked) {
          if (/^[0-9]$/.test(e.key)) handleLockInput(e.key);
          else if (e.key === 'Backspace') { e.preventDefault(); handleLockInput('back'); }
          return;
        }
        if (e.key === 'Escape' && !lightbox.hidden) { closeLightbox(); return; }
        if (!lightbox.hidden) return;
        if (e.key === 'ArrowRight') goToSlide(state.index + 1);
        if (e.key === 'ArrowLeft') goToSlide(state.index - 1);
        if (e.key === 'm' || e.key === 'M') toggleMusic();
        if (e.key === ' ') {
          e.preventDefault();
          state.isPaused = !state.isPaused;
          pausePill.hidden = !state.isPaused;
        }
      });
    }

    const enterWithSoundBtn = document.getElementById('enterWithSound');
    if (enterWithSoundBtn) {
      enterWithSoundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        enableMusic(false);
        goToSlide(1);
      });
    }

    const enterSilentBtn = document.getElementById('enterSilent');
    if (enterSilentBtn) {
      enterSilentBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        disableMusic();
        goToSlide(1);
      });
    }

    // Quizzes (Slides 02 & 07)
    viewport.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const quizId = btn.dataset.quizId;
        const optIdx = Number(btn.dataset.quizOpt);
        const quiz = (C.quizzes || []).find((q) => q.id === quizId);
        if (!quiz) return;
        const opt = quiz.options[optIdx];
        if (!opt) return;

        viewport.querySelectorAll(`[data-quiz-id="${quizId}"]`).forEach((b, i) => {
          b.classList.toggle('is-selected', i === optIdx);
          b.setAttribute('aria-pressed', String(i === optIdx));
        });

        const card = document.getElementById(`quizAnswer-${quizId}`);
        if (!card) return;
        card.classList.add('has-answer');
        card.innerHTML = `
          <div class="quiz-reveal-inner">
            ${opt.media ? `<div class="quiz-thumb">${renderMedia(opt.media, { className: 'media-cover' })}</div>` : ''}
            <div class="quiz-reveal-copy">
              <span class="quiz-badge ${opt.isCorrect ? 'is-correct' : ''}">${esc(opt.badge || '')}</span>
              <p class="quiz-response-text">${esc(opt.response || '')}</p>
              <div class="quiz-reveal-footer">
                <span class="quiz-hand">${esc(opt.handNote || '')}</span>
                <button type="button" class="quiz-next-btn" data-quiz-next data-interactive>Next chapter →</button>
              </div>
            </div>
          </div>
        `;
        const v = card.querySelector('video');
        if (v) { v.muted = true; v.play().catch(() => {}); }
        const nextBtn = card.querySelector('[data-quiz-next]');
        if (nextBtn) {
          nextBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            goToSlide(state.index + 1);
          });
        }
      });
    });

    // Slide 03 Montage cards open full-screen lightbox on tap
    viewport.querySelectorAll('[data-montage-idx]').forEach((card) => {
      const openMontage = (e) => {
        e.stopPropagation();
        const item = ((C.febMontage && C.febMontage.items) || [])[Number(card.dataset.montageIdx)];
        if (item) openLightbox(item);
      };
      card.addEventListener('click', openMontage);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMontage(e); }
      });
    });

    // Slide 04 Polaroid Deck
    const pStage = document.getElementById('polaroidStage');
    const pBtn = document.getElementById('flipEraBtn');
    if (pStage) {
      pStage.addEventListener('click', (e) => { e.stopPropagation(); flipNextEra(); });
      pStage.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipNextEra(); }
      });
    }
    if (pBtn) pBtn.addEventListener('click', (e) => { e.stopPropagation(); flipNextEra(); });
    viewport.querySelectorAll('[data-era-dot]').forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        state.eraCursor = Number(dot.dataset.eraDot);
        layoutPolaroids();
      });
    });

    // Slide 05 Ticket Stubs
    viewport.querySelectorAll('[data-ticket]').forEach((ticketEl) => {
      const selectTicket = () => {
        const idx = Number(ticketEl.dataset.ticket);
        const ticket = (C.tickets || [])[idx];
        if (!ticket) return;
        state.selectedTicket = idx;
        viewport.querySelectorAll('[data-ticket]').forEach((el, i) => {
          el.classList.toggle('is-selected', i === idx);
          el.setAttribute('aria-pressed', String(i === idx));
        });
        const noteEl = document.getElementById('ticketNote');
        if (noteEl) noteEl.textContent = ticket.note || '';
      };
      ticketEl.addEventListener('click', (e) => { e.stopPropagation(); selectTicket(); });
      ticketEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectTicket(); }
      });
    });

    // Slide 06 Summer Cinema switcher
    viewport.querySelectorAll('[data-still-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setCinemaStill(Number(btn.dataset.stillBtn));
      });
    });

    // Slide 08 Scratch reveal button
    const revealAllBtn = document.getElementById('revealAllBtn');
    if (revealAllBtn) {
      revealAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        completeScratchReveal();
      });
    }

    // Slide 09 Holo card switcher
    viewport.querySelectorAll('[data-holo-btn]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setHoloCard(Number(btn.dataset.holoBtn));
      });
    });

    // Slide 10 Vision board pins
    viewport.querySelectorAll('[data-vision-idx]').forEach((pin) => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleVisionPin(Number(pin.dataset.visionIdx));
      });
    });
    const revealAllVisionBtn = document.getElementById('revealAllVisionBtn');
    if (revealAllVisionBtn) {
      revealAllVisionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const items = (C.visionBoard && C.visionBoard.items) || [];
        items.forEach((_, i) => toggleVisionPin(i, true));
        showToast('Every 2026 goal accomplished ✓');
      });
    }

    const openFullBoardBtn = document.getElementById('openFullBoardBtn');
    if (openFullBoardBtn) {
      openFullBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const boards = ((C.visionBoard && C.visionBoard.boards) || []);
        if (!boards.length) return;
        state.visionBoardIdx = 0;
        openLightbox(boards[0], { mode: 'board' });
      });
    }

    // Slide 11 Plushie Family (swap or enlarge)
    const plushieMainCard = document.getElementById('plushieMainCard');
    const plushieInsetCard = document.getElementById('plushieInsetCard');
    const plushieSwapBtn = document.getElementById('plushieSwapBtn');
    if (plushieMainCard) {
      const openMain = (e) => {
        e.stopPropagation();
        const photos = (C.plushieFamily && C.plushieFamily.photos) || [];
        if (photos[state.plushieMainIdx]) openLightbox(photos[state.plushieMainIdx]);
      };
      plushieMainCard.addEventListener('click', openMain);
      plushieMainCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMain(e); }
      });
    }
    if (plushieInsetCard) {
      const doSwap = (e) => { e.stopPropagation(); swapPlushiePhotos(); };
      plushieInsetCard.addEventListener('click', doSwap);
      plushieInsetCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doSwap(e); }
      });
    }
    if (plushieSwapBtn) {
      plushieSwapBtn.addEventListener('click', (e) => { e.stopPropagation(); swapPlushiePhotos(); });
    }

    // Slide 12 Mosaic lightbox
    viewport.querySelectorAll('[data-mosaic-idx]').forEach((tile) => {
      tile.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = (C.mosaic || [])[Number(tile.dataset.mosaicIdx)];
        openLightbox(item);
      });
    });

    // Slide 13 Poster & Replay
    const posterBtn = document.getElementById('downloadPosterBtn');
    if (posterBtn) posterBtn.addEventListener('click', (e) => { e.stopPropagation(); generateSouvenirPoster(); });
    const replayBtn = document.getElementById('replayBtn');
    if (replayBtn) {
      replayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.scratchCleared = false;
        const sc = document.getElementById('scratchCanvas');
        if (sc) {
          sc.classList.remove('is-revealed');
          sc.dataset.ready = '0';
        }
        state.visionDone.clear();
        viewport.querySelectorAll('.vision-pin').forEach((p) => {
          p.classList.remove('is-done');
          p.setAttribute('aria-pressed', 'false');
        });
        const vc = document.getElementById('visionCount');
        if (vc) vc.textContent = `0 / ${((C.visionBoard && C.visionBoard.items) || []).length} MANIFESTED`;
        goToSlide(0);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Safe Local Copy Studio Bridge (?preview=editor ONLY)
     Zero effect on normal visitors or GitHub Pages deployment.
     ------------------------------------------------------------------------ */
  function patchMediaPositionsInPlace(targetSrc, newPos) {
    if (!targetSrc || !newPos) return;
    const norm = String(targetSrc).split('?')[0];
    document.querySelectorAll('img, video').forEach((el) => {
      const attrSrc = (el.getAttribute('src') || '').split('?')[0];
      if (attrSrc === norm) {
        el.style.objectPosition = newPos;
      }
    });
  }

  function setupEditorPreviewBridge() {
    if (!IS_EDITOR_PREVIEW) return;
    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin && window.location.protocol !== 'file:') return;
      const msg = e.data;
      if (!msg) return;

      // Fast 60fps in-place crop patch (zero DOM teardown / zero image re-fetch!)
      if (msg.type === 'EDITOR_CROP') {
        if (msg.config) C = msg.config;
        patchMediaPositionsInPlace(msg.src, msg.pos);
        if (typeof msg.slideIndex === 'number' && msg.slideIndex >= 0 && state.index !== msg.slideIndex) {
          state.unlocked = true;
          if (lockOverlay) lockOverlay.classList.add('is-unlocked');
          goToSlide(msg.slideIndex);
        }
        return;
      }

      if (msg.type !== 'EDITOR_SYNC' || !msg.config) return;

      C = msg.config;
      state.scratchCleared = false;
      state.visionDone.clear();
      applyLockConfig();
      renderAllSlides();
      layoutPolaroids();
      setupTopoCanvas();
      bindHoloTilt();
      bindEvents();

      const targetIdx = typeof msg.slideIndex === 'number' ? msg.slideIndex : -1;
      if (targetIdx === -1) {
        state.unlocked = false;
        state.pinInput = '';
        renderLockDots(false);
        if (lockOverlay) lockOverlay.classList.remove('is-unlocked');
        goToSlide(0);
      } else {
        state.unlocked = true;
        if (lockOverlay) lockOverlay.classList.add('is-unlocked');
        goToSlide(targetIdx);
      }
    });

    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'EDITOR_READY' }, '*');
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  applyLockConfig();
  buildProgressRail();
  renderAllSlides();
  layoutPolaroids();
  setupTopoCanvas();
  bindHoloTilt();
  bindEvents();
  goToSlide(0);
  setupEditorPreviewBridge();
  state.rafId = requestAnimationFrame(tickLoop);
})();
