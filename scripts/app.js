/**
 * =========================================================================
 * 3. 背景 Canvas：三层景深纯白飘雪（远景细雪 / 中景飘雪 / 近景失焦大雪片）+ 鼠标微风视差
 * =========================================================================
 */
(function initSnowBokeh() {
  const canvas = document.getElementById('snow-bokeh-canvas');
  const ctx = canvas.getContext('2d');
  let w, h;
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;
  let time = 0;

  const particles = [];
  const FAR_COUNT = 45;
  const MID_COUNT = 38;
  const NEAR_COUNT = 12;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles.length = 0;
    // 1. 远景层：细小 (1-2px)、低透明 (0.35-0.5)、缓慢飘落
    for (let i = 0; i < FAR_COUNT; i++) {
      particles.push({
        layer: 'far',
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.0 + 1.0,
        vy: Math.random() * 0.35 + 0.2,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: Math.random() * 0.15 + 0.35,
        depth: 0.25,
        phase: Math.random() * Math.PI * 2,
        sway: Math.random() * 0.25 + 0.1
      });
    }
    // 2. 中景层：清晰 (2-3.5px)、中高透明 (0.6-0.85)、柔和正弦摇曳
    for (let i = 0; i < MID_COUNT; i++) {
      particles.push({
        layer: 'mid',
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 2.0,
        vy: Math.random() * 0.55 + 0.45,
        vx: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.25 + 0.6,
        depth: 0.65,
        phase: Math.random() * Math.PI * 2,
        sway: Math.random() * 0.55 + 0.3
      });
    }
    // 3. 近景层：大雪片 (5-9px)、柔焦光斑、较快视差飘落
    for (let i = 0; i < NEAR_COUNT; i++) {
      particles.push({
        layer: 'near',
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 4.0 + 5.0,
        vy: Math.random() * 0.8 + 0.65,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: Math.random() * 0.28 + 0.48,
        depth: 1.35,
        phase: Math.random() * Math.PI * 2,
        sway: Math.random() * 0.8 + 0.4
      });
    }
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  let lastClientX = null;
  let windGust = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 32;
    targetY = (e.clientY / window.innerHeight - 0.5) * 20;
    if (lastClientX !== null) {
      const dx = e.clientX - lastClientX;
      windGust = Math.max(-4.5, Math.min(4.5, windGust + dx * 0.045));
    }
    lastClientX = e.clientX;
  }, { passive: true });

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let snowRafId = null;

  function animate() {
    ctx.clearRect(0, 0, w, h);
    time += 0.012;
    mouseX += (targetX - mouseX) * 0.04;
    mouseY += (targetY - mouseY) * 0.04;
    windGust *= 0.94;

    for (const p of particles) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(time + p.phase) * p.sway * 0.35 + (mouseX * 0.012 + windGust * 0.32) * p.depth;

      if (p.y > h + p.r * 2) {
        p.y = -p.r * 2;
        p.x = Math.random() * w;
      }
      if (p.x > w + p.r * 2) p.x = -p.r * 2;
      if (p.x < -p.r * 2) p.x = w + p.r * 2;

      const px = p.x + mouseX * p.depth * 0.4;
      const py = p.y + mouseY * p.depth * 0.25;

      if (p.layer === 'near') {
        const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r);
        grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
        grad.addColorStop(0.55, `rgba(255, 255, 255, ${p.alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
        ctx.fill();
      }
    }
    snowRafId = requestAnimationFrame(animate);
  }

  document.addEventListener('visibilitychange', () => {
    if (reduceMotion) return;
    if (document.hidden) {
      if (snowRafId) cancelAnimationFrame(snowRafId);
      snowRafId = null;
    } else if (!snowRafId) {
      snowRafId = requestAnimationFrame(animate);
    }
  });

  resize();
  createParticles();
  if (!reduceMotion) animate();
})();

/**
 * =========================================================================
 * 4. 阅读进度条、镜头对焦渐显、Hero 叠层视差与黑胶交互
 * =========================================================================
 */
const siteHeaderEl = document.getElementById('site-header');
const chapterRailEl = document.getElementById('chapter-rail');
const folioRailEl = document.getElementById('editorial-folio-rail');
const folioChapterLabelEl = document.getElementById('folio-chapter-label');
const folioExpCounterEl = document.getElementById('folio-exp-counter');
const FOLIO_CHAPTER_NAMES = {
  'hero': '01 · COVER',
  'artist-profile': '02 · PROFILE',
  'era-archive': '03 · ERA ARCHIVE',
  'darkroom-gallery': '04 · DARKROOM',
  'winter-studio': '05 · STUDIO'
};
const mobileNavEl = document.getElementById('mobile-glass-nav');
const floatingDockEl = document.getElementById('floating-audio-dock');
const bttRingBtn = document.getElementById('btt-ring-btn');
const bttRingProgress = document.getElementById('btt-ring-progress');
const BTT_CIRC = 131.95;
const darkroomSectionEl = document.getElementById('darkroom-gallery');
const navLinks = Array.from(document.querySelectorAll('#site-nav .nav-link'));
const railItems = Array.from(document.querySelectorAll('#chapter-rail .chapter-rail__item'));
const mobileNavLinks = Array.from(document.querySelectorAll('#mobile-glass-nav .mobile-glass-nav__link'));
const trackedSectionIds = ['hero', 'artist-profile', 'era-archive', 'darkroom-gallery', 'winter-studio'];

if (bttRingBtn) {
  bttRingBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function syncScrollChrome() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
  document.getElementById('scroll-progress').style.width = `${fraction * 100}%`;

  if (bttRingProgress) {
    bttRingProgress.style.strokeDashoffset = (BTT_CIRC - fraction * BTT_CIRC).toFixed(2);
  }
  if (folioExpCounterEl) {
    const expNum = String(Math.round(fraction * 36)).padStart(2, '0');
    folioExpCounterEl.textContent = `EXP ${expNum} / 36`;
  }
  if (bttRingBtn) {
    bttRingBtn.classList.toggle('is-visible', scrollTop > 420);
  }
  if (floatingDockEl) {
    floatingDockEl.classList.toggle('is-visible', scrollTop > 420);
  }
  if (siteHeaderEl) {
    siteHeaderEl.classList.toggle('is-island', scrollTop > 56);
  }
  const heroScrollCueEl = document.getElementById('hero-scroll-cue');
  if (heroScrollCueEl) {
    heroScrollCueEl.classList.toggle('is-hidden', scrollTop > 120);
  }

  if (siteHeaderEl && darkroomSectionEl) {
    const drRect = darkroomSectionEl.getBoundingClientRect();
    const inDarkroom = drRect.top <= 48 && drRect.bottom > 48;
    siteHeaderEl.classList.toggle('is-darkroom', inDarkroom);
    if (chapterRailEl) {
      const midY = window.innerHeight * 0.5;
      const midInDark = drRect.top <= midY && drRect.bottom > midY;
      chapterRailEl.classList.toggle('is-darkroom', midInDark);
      if (folioRailEl) folioRailEl.classList.toggle('is-darkroom', midInDark);
    }
    const bottomY = window.innerHeight - 48;
    const bottomInDark = drRect.top <= bottomY && drRect.bottom > bottomY;
    if (floatingDockEl) floatingDockEl.classList.toggle('is-darkroom', bottomInDark);
    if (bttRingBtn) bttRingBtn.classList.toggle('is-darkroom', bottomInDark);
    if (mobileNavEl) mobileNavEl.classList.toggle('is-darkroom', bottomInDark);
  }

  let activeId = 'hero';
  for (const id of trackedSectionIds) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= 160) {
      activeId = id;
    }
  }
  navLinks.forEach(link => {
    link.classList.toggle('is-active', link.dataset.section === activeId);
  });
  if (typeof window.syncNavSlidingPill === 'function') window.syncNavSlidingPill();
  railItems.forEach(item => {
    item.classList.toggle('is-active', item.dataset.section === activeId);
  });
  mobileNavLinks.forEach(link => {
    link.classList.toggle('is-active', link.dataset.section === activeId);
  });
  if (folioChapterLabelEl && FOLIO_CHAPTER_NAMES[activeId]) {
    folioChapterLabelEl.textContent = FOLIO_CHAPTER_NAMES[activeId];
  }
}

window.addEventListener('scroll', syncScrollChrome, { passive: true });
window.addEventListener('resize', syncScrollChrome, { passive: true });
syncScrollChrome();

// 镜头对焦 IntersectionObserver（v7.4 低阈值即时清透对焦）
const focusObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      focusObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.02, rootMargin: '0px 0px -16px 0px' });

document.querySelectorAll('.focus-reveal').forEach(el => focusObserver.observe(el));

// Hero 三图 Apple 丝滑弹簧翻顶交互（鼠标滑到哪一张，哪一张丝滑翻到最上方）
const heroStage = document.getElementById('hero-photo-stage');
if (heroStage) {
  const stackCards = Array.from(heroStage.querySelectorAll('.hero-stack-card'));
  const stackDots = Array.from(document.querySelectorAll('.hero-stack-dot'));
  let lastSwapAt = 0;

  function syncHeroDots(frontId) {
    stackDots.forEach(dot => {
      dot.classList.toggle('is-active', dot.dataset.dotId === frontId);
    });
  }

  function promoteHeroCard(targetCard, forceImmediate) {
    if (!targetCard) return;
    const currentSlot = targetCard.dataset.slot;
    if (currentSlot === 'front') return;

    const now = Date.now();
    if (!forceImmediate && now - lastSwapAt < 380) return;
    lastSwapAt = now;

    const prevFront = stackCards.find(c => c.dataset.slot === 'front');

    // 清除任何临时的前置微倾 transform，让 Apple 弹簧曲线接管平滑飞行
    stackCards.forEach(c => {
      c.style.transform = '';
      c.classList.remove('is-promoting', 'is-demoting');
    });

    targetCard.classList.add('is-promoting');
    if (prevFront) {
      prevFront.classList.add('is-demoting');
      prevFront.dataset.slot = currentSlot;
    }
    targetCard.dataset.slot = 'front';
    syncHeroDots(targetCard.dataset.cardId);

    setTimeout(() => {
      targetCard.classList.remove('is-promoting');
      if (prevFront) prevFront.classList.remove('is-demoting');
    }, 560);
  }

  stackCards.forEach(card => {
    card.addEventListener('pointerenter', () => promoteHeroCard(card, false));
    card.addEventListener('click', () => promoteHeroCard(card, true));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        promoteHeroCard(card, true);
      }
    });
  });

  stackDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = stackCards.find(c => c.dataset.cardId === dot.dataset.dotId);
      promoteHeroCard(target, true);
    });
  });

  // 当前顶层主卡支持极柔和的 Apple 立体微倾，滑出自动回弹
  heroStage.addEventListener('mousemove', (e) => {
    if (Date.now() - lastSwapAt < 560) return;
    const frontCard = stackCards.find(c => c.dataset.slot === 'front');
    if (!frontCard) return;
    const rect = frontCard.getBoundingClientRect();
    if (
      e.clientX < rect.left || e.clientX > rect.right ||
      e.clientY < rect.top || e.clientY > rect.bottom
    ) {
      frontCard.style.transform = '';
      frontCard.style.setProperty('--glare-op', '0');
      return;
    }
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const gx = ((e.clientX - rect.left) / rect.width) * 100;
    const gy = ((e.clientY - rect.top) / rect.height) * 100;
    frontCard.style.setProperty('--glare-x', `${gx.toFixed(1)}%`);
    frontCard.style.setProperty('--glare-y', `${gy.toFixed(1)}%`);
    frontCard.style.setProperty('--glare-op', '1');
    frontCard.style.transform = `perspective(1200px) translate3d(-50%, -50%, 0) scale(1.015) rotateY(${(nx * 7).toFixed(2)}deg) rotateX(${(-ny * 7).toFixed(2)}deg)`;
  });

  heroStage.addEventListener('mouseleave', () => {
    stackCards.forEach(c => {
      c.style.transform = '';
      c.style.setProperty('--glare-op', '0');
    });
  });

  // Cycle 35 (v4.35): 首屏三卡拍立得移动端左右滑动切卡 + 键盘方向键切换
  function cycleHeroCard(dir) {
    const order = ['sub1', 'main', 'sub2'];
    const front = stackCards.find(c => c.dataset.slot === 'front');
    const curIdx = front ? order.indexOf(front.dataset.cardId) : 1;
    const nextId = order[(curIdx + dir + order.length) % order.length];
    const nextCard = stackCards.find(c => c.dataset.cardId === nextId);
    if (nextCard) promoteHeroCard(nextCard, true);
  }

  let heroTouchStartX = 0;
  let heroTouchStartY = 0;
  heroStage.addEventListener('touchstart', (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      heroTouchStartX = e.changedTouches[0].clientX;
      heroTouchStartY = e.changedTouches[0].clientY;
    }
  }, { passive: true });
  heroStage.addEventListener('touchend', (e) => {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - heroTouchStartX;
    const dy = e.changedTouches[0].clientY - heroTouchStartY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      cycleHeroCard(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  heroStage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); cycleHeroCard(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); cycleHeroCard(-1); }
  });

  // Cycle 37 (v4.37): 无人操作时首屏三卡拍立得温柔自动轮播（悬停/触摸/离屏自动暂停）
  const heroReduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!heroReduceMotion) {
    let heroAutoPaused = false;
    heroStage.addEventListener('pointerenter', () => { heroAutoPaused = true; });
    heroStage.addEventListener('pointerleave', () => { heroAutoPaused = false; });
    heroStage.addEventListener('focusin', () => { heroAutoPaused = true; });
    heroStage.addEventListener('focusout', () => { heroAutoPaused = false; });
    setInterval(() => {
      if (heroAutoPaused || document.hidden || window.scrollY > 560) return;
      if (Date.now() - lastSwapAt < 3800) return;
      cycleHeroCard(1);
    }, 4800);
  }
}

// 黑胶旋转、真实音频播放与切歌
let vinylPlaying = false;
let vinylIndex = 0;
let loadedTrackIndex = -1;
const vinylAudio = new Audio();
vinylAudio.preload = 'metadata';
vinylAudio.volume = 0.85;
vinylAudio.defaultPlaybackRate = 1.0;
vinylAudio.playbackRate = 1.0;
if ('preservesPitch' in vinylAudio) vinylAudio.preservesPitch = true;

// v9.2: 防止浏览器倍速扩展（如 Global Speed / Video Speed Controller）强行篡改音频播放速率
function enforceNormalPlaybackRate() {
  if (vinylAudio.defaultPlaybackRate !== 1.0) vinylAudio.defaultPlaybackRate = 1.0;
  if (vinylAudio.playbackRate !== 1.0) vinylAudio.playbackRate = 1.0;
}
vinylAudio.addEventListener('ratechange', enforceNormalPlaybackRate);
vinylAudio.addEventListener('play', enforceNormalPlaybackRate);
vinylAudio.addEventListener('playing', enforceNormalPlaybackRate);

const vinylBtn = document.getElementById('vinyl-toggle-btn');
const vinylNextBtn = document.getElementById('vinyl-next-btn');
const vinylProgressWrap = document.getElementById('vinyl-progress-wrap');
const vinylProgressBar = document.getElementById('vinyl-progress-bar');
const vinylTimeText = document.getElementById('vinyl-time-text');

function formatAudioTime(sec) {
  if (!isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function loadTrack(idx) {
  const track = VINYL_TRACKS[idx];
  if (!track) return;
  if (loadedTrackIndex !== idx) {
    vinylAudio.src = encodeURI(track.src);
    vinylAudio.defaultPlaybackRate = 1.0;
    vinylAudio.playbackRate = 1.0;
    vinylAudio.load();
    loadedTrackIndex = idx;
    if (vinylProgressBar) vinylProgressBar.style.width = '0%';
    if (vinylTimeText) vinylTimeText.textContent = `00:00 / ${track.duration}`;
  }
}

let lastRenderedVinylIdx = -1;
let vinylAudioCtx = null;
let vinylAnalyser = null;
let vinylFreqData = null;
let vinylPulseRaf = null;

// v9.1: 使用浏览器原生 HTML5 Audio 管线直出原速音频，避免 Web Audio createMediaElementSource 在 48kHz 音频/部分声卡下引发重采样加速
function ensureVinylAnalyser() {
  vinylAudio.defaultPlaybackRate = 1.0;
  vinylAudio.playbackRate = 1.0;
}

function startVinylAuraPulse() {
  const turntable = document.getElementById('vinyl-turntable');
  if (!turntable || vinylPulseRaf) return;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  function pulseStep() {
    const specCanvas = document.getElementById('vinyl-spectrum-canvas');
    const sCtx = specCanvas ? specCanvas.getContext('2d') : null;

    if (!vinylPlaying) {
      turntable.style.setProperty('--vinyl-pulse', '1');
      if (sCtx && specCanvas) {
        sCtx.clearRect(0, 0, specCanvas.width, specCanvas.height);
        for (let i = 0; i < 16; i++) {
          sCtx.fillStyle = 'rgba(148, 163, 184, 0.35)';
          sCtx.fillRect(i * 4.8, specCanvas.height - 3, 2.8, 3);
        }
      }
      vinylPulseRaf = null;
      return;
    }
    const now = performance.now();
    let scale = 1.04 + Math.sin(now * 0.004) * 0.04;
    if (vinylAnalyser && vinylFreqData) {
      vinylAnalyser.getByteFrequencyData(vinylFreqData);
      const bass = (vinylFreqData[0] + vinylFreqData[1] + vinylFreqData[2] + vinylFreqData[3]) / (4 * 255);
      scale = 1.0 + bass * 0.22;
    }
    turntable.style.setProperty('--vinyl-pulse', scale.toFixed(3));

    if (sCtx && specCanvas) {
      const cw = specCanvas.width;
      const ch = specCanvas.height;
      sCtx.clearRect(0, 0, cw, ch);
      for (let i = 0; i < 16; i++) {
        let ratio = 0.28 + 0.55 * Math.abs(Math.sin(now * 0.0055 + i * 0.55));
        if (vinylAnalyser && vinylFreqData && vinylFreqData.length > i) {
          const val = vinylFreqData[i] / 255;
          if (val > 0.02) ratio = Math.max(0.18, val);
        }
        const barH = Math.max(2.5, ratio * (ch - 2));
        sCtx.fillStyle = i % 2 === 0 ? '#0284C7' : '#38BDF8';
        sCtx.fillRect(i * 4.8, ch - barH, 2.8, barH);
      }
    }
    vinylPulseRaf = requestAnimationFrame(pulseStep);
  }
  vinylPulseRaf = requestAnimationFrame(pulseStep);
}

function updateVinylUI() {
  const track = VINYL_TRACKS[vinylIndex];
  const titleEl = document.getElementById('vinyl-track-title');
  const moodEl = document.getElementById('vinyl-track-mood');
  const linerEl = document.getElementById('vinyl-liner-note');
  const trackChanged = lastRenderedVinylIdx !== -1 && lastRenderedVinylIdx !== vinylIndex;
  lastRenderedVinylIdx = vinylIndex;

  titleEl.textContent = track.title;
  moodEl.textContent = track.mood;
  if (linerEl && track.liner) linerEl.textContent = track.liner;
  if (trackChanged) {
    titleEl.classList.remove('track-morph-in');
    moodEl.classList.remove('track-morph-in');
    if (linerEl) linerEl.classList.remove('track-morph-in');
    void titleEl.offsetWidth;
    titleEl.classList.add('track-morph-in');
    moodEl.classList.add('track-morph-in');
    if (linerEl) linerEl.classList.add('track-morph-in');
  }

  const turntable = document.getElementById('vinyl-turntable');
  if (turntable && track.aura) {
    turntable.style.setProperty('--vinyl-aura', track.aura);
  }
  const dockToggleBtn = document.getElementById('dock-toggle-btn');
  const dockTitleEl = document.getElementById('dock-track-title');
  if (dockTitleEl) dockTitleEl.textContent = track.title;
  const navAudioInd = document.getElementById('nav-audio-indicator');
  if (navAudioInd) {
    navAudioInd.classList.toggle('hidden', !vinylPlaying);
    navAudioInd.classList.toggle('inline-flex', vinylPlaying);
  }
  if (typeof renderVinylShelfStrip === 'function') renderVinylShelfStrip();

  const dot = document.getElementById('vinyl-status-dot');
  const eq = document.getElementById('vinyl-eq');
  const statusText = document.getElementById('vinyl-status-text');

  if (vinylPlaying) {
    vinylBtn.classList.remove('vinyl-paused');
    vinylBtn.classList.add('vinyl-spinning');
    if (dockToggleBtn) {
      dockToggleBtn.classList.remove('vinyl-paused');
      dockToggleBtn.classList.add('vinyl-spinning');
    }
    if (turntable) turntable.classList.add('is-playing');
    dot.classList.add('animate-ping');
    if (eq) eq.classList.add('is-playing');
    statusText.textContent = 'PLAYING // MOOD BGM';
    startVinylAuraPulse();
  } else {
    vinylBtn.classList.remove('vinyl-spinning');
    vinylBtn.classList.add('vinyl-paused');
    if (dockToggleBtn) {
      dockToggleBtn.classList.remove('vinyl-spinning');
      dockToggleBtn.classList.add('vinyl-paused');
    }
    if (turntable) turntable.classList.remove('is-playing');
    dot.classList.remove('animate-ping');
    if (eq) eq.classList.remove('is-playing');
    statusText.textContent = loadedTrackIndex === -1 ? 'CLICK VINYL TO PLAY' : 'PAUSED // CLICK VINYL';
  }
  if (typeof renderVinylPlaylist === 'function') renderVinylPlaylist();
  if (typeof syncBrowserMediaChrome === 'function') syncBrowserMediaChrome(track, vinylPlaying);
}

// Cycle 29 (v4.29): 动态 SVG 网页图标、标签页实时歌名与系统级 Media Session API 联动
const BASE_DOC_TITLE = 'WINTER // 金旼炡 — 35mm Editorial Archive';
const FAVICON_IDLE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B132B'/%3E%3Cpath d='M16 5.5l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z' fill='%23E0F2FE'/%3E%3C/svg%3E";
const FAVICON_PLAY = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230B132B'/%3E%3Cpath d='M16 5.5l2.5 7.5 7.5 2.5-7.5 2.5-2.5 7.5-2.5-7.5-7.5-2.5 7.5-2.5z' fill='%237DD3FC'/%3E%3Ccircle cx='25' cy='7' r='4.2' fill='%2338BDF8' stroke='%230B132B' stroke-width='1.8'/%3E%3C/svg%3E";

function syncBrowserMediaChrome(track, isPlaying) {
  document.title = isPlaying && track ? `♪ ${track.title} · WINTER` : BASE_DOC_TITLE;
  const fav = document.getElementById('dynamic-favicon');
  if (fav) fav.href = isPlaying ? FAVICON_PLAY : FAVICON_IDLE;
  if ('mediaSession' in navigator && track) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: 'aespa · Winter (金旼炡)',
        album: 'WINTER 35MM EDITORIAL ARCHIVE'
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch (e) {}
  }
}

if ('mediaSession' in navigator) {
  try {
    navigator.mediaSession.setActionHandler('play', () => playCurrentTrack());
    navigator.mediaSession.setActionHandler('pause', () => {
      vinylAudio.pause();
      vinylPlaying = false;
      updateVinylUI();
    });
    navigator.mediaSession.setActionHandler('previoustrack', () => {
      vinylIndex = (vinylIndex - 1 + VINYL_TRACKS.length) % VINYL_TRACKS.length;
      playCurrentTrack();
    });
    navigator.mediaSession.setActionHandler('nexttrack', () => {
      vinylIndex = (vinylIndex + 1) % VINYL_TRACKS.length;
      playCurrentTrack();
    });
  } catch (e) {}
}

// Cycle 23 (v4.23): 黑胶磨砂玻璃曲目选择浮层逻辑
const vinylListBtn = document.getElementById('vinyl-list-btn');
const vinylPlaylistPopover = document.getElementById('vinyl-playlist-popover');

function renderVinylPlaylist() {
  if (!vinylPlaylistPopover) return;
  vinylPlaylistPopover.innerHTML = VINYL_TRACKS.map((t, idx) => {
    const isCurrent = idx === vinylIndex;
    return `
      <button
        type="button"
        onclick="selectVinylTrack(${idx})"
        class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
          isCurrent ? 'bg-sky-50 text-sky-900' : 'hover:bg-slate-100/80 text-[#1E293B]'
        }"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="font-mono text-[10px] ${isCurrent ? 'text-sky-600 font-semibold' : 'text-slate-400'}">${String(idx + 1).padStart(2, '0')}</span>
          <div class="min-w-0">
            <div class="font-display italic text-sm font-semibold truncate">${t.title}</div>
            <div class="font-sans text-[10.5px] text-slate-500 truncate">${t.mood}</div>
          </div>
        </div>
        <span class="font-mono text-[10px] shrink-0 ${isCurrent ? 'text-sky-600' : 'text-slate-400'}">
          ${isCurrent && vinylPlaying ? '♪' : t.duration}
        </span>
      </button>
    `;
  }).join('');
}

function selectVinylTrack(idx) {
  vinylIndex = idx;
  playCurrentTrack();
  if (vinylPlaylistPopover) vinylPlaylistPopover.classList.add('hidden');
  if (vinylListBtn) vinylListBtn.setAttribute('aria-expanded', 'false');
}

if (vinylListBtn && vinylPlaylistPopover) {
  vinylListBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderVinylPlaylist();
    const isOpen = !vinylPlaylistPopover.classList.toggle('hidden');
    vinylListBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  document.addEventListener('click', (e) => {
    if (!vinylPlaylistPopover.classList.contains('hidden') && !e.target.closest('#vinyl-player-wrap')) {
      vinylPlaylistPopover.classList.add('hidden');
      vinylListBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

function playCurrentTrack() {
  loadTrack(vinylIndex);
  ensureVinylAnalyser();
  if (vinylAudioCtx && vinylAudioCtx.state === 'suspended') {
    vinylAudioCtx.resume().catch(() => {});
  }
  const playPromise = vinylAudio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        vinylPlaying = true;
        updateVinylUI();
      })
      .catch(() => {
        vinylPlaying = false;
        updateVinylUI();
        showToast('音频加载失败或被浏览器拦截，请再点击一次黑胶');
      });
  }
}

vinylBtn.addEventListener('click', () => {
  if (vinylPlaying) {
    vinylAudio.pause();
    vinylPlaying = false;
    updateVinylUI();
  } else {
    playCurrentTrack();
  }
});

vinylNextBtn.addEventListener('click', () => {
  vinylIndex = (vinylIndex + 1) % VINYL_TRACKS.length;
  playCurrentTrack();
});

const dockToggleEl = document.getElementById('dock-toggle-btn');
const dockNextEl = document.getElementById('dock-next-btn');
const dockProgressWrap = document.getElementById('dock-progress-wrap');
const dockProgressBar = document.getElementById('dock-progress-bar');
if (dockToggleEl) dockToggleEl.addEventListener('click', () => vinylBtn.click());
if (dockNextEl) dockNextEl.addEventListener('click', () => vinylNextBtn.click());
if (dockProgressWrap) {
  dockProgressWrap.addEventListener('click', (e) => {
    if (!vinylAudio.duration || !isFinite(vinylAudio.duration)) {
      playCurrentTrack();
      return;
    }
    const rect = dockProgressWrap.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    vinylAudio.currentTime = ratio * vinylAudio.duration;
  });
}

vinylAudio.addEventListener('timeupdate', () => {
  const track = VINYL_TRACKS[vinylIndex];
  const cur = vinylAudio.currentTime || 0;
  const dur = vinylAudio.duration;
  if (dur && isFinite(dur)) {
    const pct = Math.min(100, (cur / dur) * 100);
    if (vinylProgressBar) vinylProgressBar.style.width = `${pct}%`;
    if (dockProgressBar) dockProgressBar.style.width = `${pct}%`;
    if (vinylTimeText) vinylTimeText.textContent = `${formatAudioTime(cur)} / ${formatAudioTime(dur)}`;
  } else if (vinylTimeText && track) {
    vinylTimeText.textContent = `${formatAudioTime(cur)} / ${track.duration}`;
  }
});

vinylAudio.addEventListener('loadedmetadata', () => {
  if (vinylTimeText && isFinite(vinylAudio.duration)) {
    vinylTimeText.textContent = `${formatAudioTime(vinylAudio.currentTime)} / ${formatAudioTime(vinylAudio.duration)}`;
  }
});

vinylAudio.addEventListener('ended', () => {
  vinylIndex = (vinylIndex + 1) % VINYL_TRACKS.length;
  playCurrentTrack();
});

if (vinylProgressWrap) {
  vinylProgressWrap.addEventListener('click', (e) => {
    if (!vinylAudio.duration || !isFinite(vinylAudio.duration)) {
      playCurrentTrack();
      return;
    }
    const rect = vinylProgressWrap.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    vinylAudio.currentTime = ratio * vinylAudio.duration;
  });
}

/**
 * =========================================================================
 * 5. 模块 A：时代编年史筛选与舞台档案弹窗
 * =========================================================================
 */
let activeEra = '全部';
const ERA_FILTERS = ['全部', ...ERA_DATA.map(e => e.filterKey)];

function renderEraFilters() {
  const bar = document.getElementById('era-filter-bar');
  bar.innerHTML = ERA_FILTERS.map(label => {
    const active = activeEra === label;
    return `
      <button
        type="button"
        onclick="setEraFilter('${label}')"
        class="px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer ${
          active
            ? 'bg-[#1E293B] text-white shadow-sm'
            : 'bg-white/75 backdrop-blur-md border border-white/90 text-[#475569] hover:bg-white hover:text-[#1E293B]'
        }"
      >
        ${label}
      </button>
    `;
  }).join('');
}

function setEraFilter(key) {
  activeEra = key;
  renderEraFilters();
  renderEraCards();
  if (typeof window.gsapAnimateEraCards === 'function') window.gsapAnimateEraCards();
}

function renderEraCards() {
  const grid = document.getElementById('era-cards-grid');
  const items = activeEra === '全部'
    ? ERA_DATA
    : ERA_DATA.filter(item => item.filterKey === activeEra);

  grid.innerHTML = items.map((item, idx) => {
    const imgUrl = IMAGE_CONFIG.eras[item.id] || FALLBACK_SVG;
    // v8.0 (规则 09 别让卡片一样大): 全览 5 张时采用 7+5 / 4+4+4 非对称杂志跨栏，筛选单张时宽幅呈现
    let spanClass = 'md:col-span-4';
    let aspectClass = 'aspect-[4/3]';
    if (items.length === 1) {
      spanClass = 'md:col-span-8 md:col-start-3';
      aspectClass = 'aspect-[16/10]';
    } else if (idx === 0) {
      spanClass = 'md:col-span-7';
      aspectClass = 'aspect-[16/10]';
    } else if (idx === 1) {
      spanClass = 'md:col-span-5';
      aspectClass = 'aspect-[16/10] md:aspect-[4/3]';
    }
    return `
      <article
        onclick="openStageModal('${item.id}')"
        data-era-id="${item.id}"
        style="--stagger: ${idx * 55}ms;"
        class="${spanClass} era-card-item era-card-enter group bg-white/80 border border-slate-900/10 overflow-hidden hover:border-slate-900/25 hover:-translate-y-1 transition-all duration-400 cursor-pointer flex flex-col"
      >
        <div class="era-parallax-frame relative ${aspectClass} bg-sky-100/50 overflow-hidden">
          <img
            src="${imgUrl}"
            alt="${item.title}"
            loading="lazy"
            onerror="this.src='${FALLBACK_SVG}'"
            class="era-parallax-img w-full h-full object-cover object-top"
          />
          <div class="era-year-chip absolute top-2.5 left-2.5 px-2.5 py-0.5 bg-white/90 font-mono text-[10px] tracking-wider text-[#0F172A]">
            ${item.year}
          </div>
          <span class="era-vinyl-peek" aria-hidden="true"></span>
        </div>

        <div class="px-3.5 pt-4 pb-3 flex-1 flex flex-col justify-between space-y-3.5">
          <div>
            <div class="flex items-baseline justify-between gap-2">
              <h3 class="font-display italic text-2xl font-semibold text-[#0F172A] group-hover:text-sky-700 transition-colors">
                ${item.title}
              </h3>
              <span class="font-serif text-xs text-slate-500">${item.subtitle}</span>
            </div>
            <p class="font-sans text-[13px] text-[#475569] mt-2.5 leading-relaxed line-clamp-2">
              ${item.summary}
            </p>
          </div>

          <div class="pt-3 border-t border-slate-900/8 flex items-center justify-between font-mono text-[10px] text-slate-500">
            <span>${item.tracks.split('·')[0].trim()}</span>
            <span class="text-[#0F172A] group-hover:text-sky-700 group-hover:translate-x-1 transition-all">
              →
            </span>
          </div>
        </div>
      </article>
    `;
  }).join('');
  if (typeof observeEraParallax === 'function') observeEraParallax();
  if (typeof renderEraIndexTable === 'function') renderEraIndexTable(items);
}

// Cycle 25 (v4.25): Awwwards 纸媒编年史目录索引表 + LERP 光标跟随预览
let eraViewMode = 'cards';
const eraViewToggleBtn = document.getElementById('era-view-toggle');
if (eraViewToggleBtn) {
  eraViewToggleBtn.addEventListener('click', () => {
    eraViewMode = eraViewMode === 'cards' ? 'index' : 'cards';
    const isIndex = eraViewMode === 'index';
    const cardsEl = document.getElementById('era-cards-grid');
    const tableEl = document.getElementById('era-index-table');
    if (cardsEl) cardsEl.classList.toggle('hidden', isIndex);
    if (tableEl) tableEl.classList.toggle('hidden', !isIndex);
    eraViewToggleBtn.textContent = isIndex ? '画册视图' : '目录视图';
    if (!isIndex) {
      const prev = document.getElementById('era-hover-preview');
      if (prev) prev.classList.remove('is-active');
    }
  });
}

function renderEraIndexTable(items) {
  const rowsEl = document.getElementById('era-index-rows');
  if (!rowsEl) return;
  rowsEl.innerHTML = items.map(item => {
    const imgUrl = IMAGE_CONFIG.eras[item.id] || FALLBACK_SVG;
    return `
      <button
        type="button"
        onclick="openStageModal('${item.id}')"
        data-preview-img="${imgUrl}"
        data-preview-cap="${item.frame} · ${item.year} · ${item.tone}"
        class="era-index-row w-full grid grid-cols-12 gap-4 py-5 items-center text-left cursor-pointer hover:bg-white/55 rounded-xl px-2"
      >
        <div class="col-span-3 sm:col-span-2 font-mono text-[11px] text-slate-500">
          <div class="text-[#1E293B] font-medium">${item.year}</div>
          <div class="text-[9.5px] text-sky-700/80">${item.frame}</div>
        </div>
        <div class="col-span-9 sm:col-span-5">
          <div class="font-display italic text-2xl sm:text-3xl font-semibold text-[#1E293B] leading-tight">${item.title}</div>
          <div class="font-serif text-xs sm:text-sm text-[#475569] mt-0.5">${item.subtitle}</div>
        </div>
        <div class="hidden sm:block sm:col-span-3 font-serif text-xs text-slate-500 truncate">${item.tracks}</div>
        <div class="hidden sm:flex sm:col-span-2 items-center justify-end gap-2 font-mono text-[10px] tracking-[0.16em] text-sky-700">
          <span>${item.tone}</span>
          <span>→</span>
        </div>
      </button>
    `;
  }).join('');
}

(function initEraHoverPreview() {
  const previewEl = document.getElementById('era-hover-preview');
  const imgEl = document.getElementById('era-hover-preview-img');
  const capEl = document.getElementById('era-hover-preview-cap');
  const rowsWrap = document.getElementById('era-index-rows');
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!previewEl || !imgEl || !rowsWrap || !finePointer) return;

  let tx = -300, ty = -300, cx = -300, cy = -300;
  let active = false;
  let raf = null;

  function step() {
    const k = reduceMotion ? 1 : 0.16;
    cx += (tx - cx) * k;
    cy += (ty - cy) * k;
    const tilt = reduceMotion ? 0 : Math.max(-4, Math.min(4, (tx - cx) * 0.08));
    previewEl.style.transform = `translate3d(${(cx + 26).toFixed(1)}px, ${(cy - 135).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    if (active || Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) {
      raf = requestAnimationFrame(step);
    } else {
      raf = null;
    }
  }

  rowsWrap.addEventListener('pointerover', (e) => {
    const row = e.target.closest('.era-index-row');
    if (!row) return;
    imgEl.src = row.dataset.previewImg || FALLBACK_SVG;
    if (capEl) capEl.textContent = row.dataset.previewCap || '35MM ARCHIVE';
    active = true;
    previewEl.classList.add('is-active');
    if (!raf) raf = requestAnimationFrame(step);
  });

  rowsWrap.addEventListener('pointermove', (e) => {
    tx = Math.min(window.innerWidth - 245, e.clientX);
    ty = Math.max(150, Math.min(window.innerHeight - 150, e.clientY));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });

  rowsWrap.addEventListener('pointerleave', () => {
    active = false;
    previewEl.classList.remove('is-active');
  });
})();

// Cycle 13 (v4.13): Codrops 杂志 clip-path 显影揭幕与轻盈内层视差引擎
let eraUnmaskObserver = null;
function observeEraParallax() {
  const frames = Array.from(document.querySelectorAll('.era-parallax-frame'));
  if (!frames.length) return;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    frames.forEach(f => f.classList.add('is-unmasked'));
    return;
  }
  if (!eraUnmaskObserver) {
    eraUnmaskObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-unmasked');
          eraUnmaskObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -30px 0px' });
  }
  frames.forEach(f => {
    const rect = f.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      f.classList.add('is-unmasked');
    } else {
      eraUnmaskObserver.observe(f);
    }
  });
}

(function initEraInnerParallax() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;
  let ticking = false;
  function updateEraParallax() {
    ticking = false;
    const vh = window.innerHeight || 900;
    document.querySelectorAll('.era-parallax-frame').forEach(frame => {
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) return;
      const progress = (vh - rect.top) / (vh + rect.height);
      const py = ((progress - 0.5) * 24).toFixed(1);
      const img = frame.querySelector('.era-parallax-img');
      if (img) img.style.setProperty('--era-py', `${py}px`);
    });
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateEraParallax);
    }
  }, { passive: true });
  requestAnimationFrame(updateEraParallax);
})();

let currentStageEraIdx = 0;

const ERA_TRACK_MAP = {
  savage: 0,
  spicy: 4,
  drama: 2,
  supernova: 1,
  whiplash: 3
};

function playCurrentEraTrack() {
  const item = ERA_DATA[currentStageEraIdx];
  if (!item) return;
  const trackIdx = ERA_TRACK_MAP[item.id];
  if (trackIdx === undefined) return;
  vinylIndex = trackIdx;
  playCurrentTrack();
  showToast(`正在播放 ${VINYL_TRACKS[trackIdx].title}`);
}

function openStageModal(id) {
  const idx = ERA_DATA.findIndex(e => e.id === id);
  if (idx === -1) return;
  currentStageEraIdx = idx;
  const item = ERA_DATA[idx];
  document.getElementById('modal-stage-img').src = IMAGE_CONFIG.eras[id] || FALLBACK_SVG;
  const counterEl = document.getElementById('modal-stage-counter');
  if (counterEl) {
    counterEl.textContent = `SPREAD ${String(idx + 1).padStart(2, '0')} / ${String(ERA_DATA.length).padStart(2, '0')}`;
  }
  const dotsEl = document.getElementById('modal-stage-dots');
  if (dotsEl) {
    dotsEl.innerHTML = ERA_DATA.map((era, eIdx) => {
      const active = eIdx === idx;
      return `<button type="button" onclick="openStageModal('${era.id}')" title="${era.title} (${era.year})" aria-label="查看 ${era.title}" class="h-1.5 rounded-full transition-all cursor-pointer ${active ? 'w-5 bg-sky-600' : 'w-1.5 bg-slate-300 hover:bg-sky-400'}"></button>`;
    }).join('');
  }
  const playBtn = document.getElementById('modal-stage-play-btn');
  if (playBtn) {
    playBtn.classList.toggle('hidden', ERA_TRACK_MAP[id] === undefined);
    const labelSpan = playBtn.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = id === 'savage' ? '▶ 试听冬日 Solo' : '▶ 试听代表曲';
    }
  }
  document.getElementById('modal-stage-year').textContent = `${item.frame} // ${item.year} · ${item.tone}`;
  document.getElementById('modal-stage-title').textContent = `${item.title} — ${item.subtitle}`;
  document.getElementById('modal-stage-desc').textContent = item.summary;
  document.getElementById('modal-stage-highlight').textContent = item.highlight;
  const tracksEl = document.getElementById('modal-stage-tracks');
  if (tracksEl) tracksEl.textContent = item.tracks || item.title;
  document.getElementById('modal-stage-tags').innerHTML = item.tags.map(t =>
    `<span class="px-3 py-1 rounded-full bg-slate-100 text-ink-600 text-xs font-sans"># ${t}</span>`
  ).join('');

  const modal = document.getElementById('stage-modal');
  modal.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeStageModal() {
  const modal = document.getElementById('stage-modal');
  modal.classList.remove('is-open');
  if (!document.getElementById('lightbox-modal').classList.contains('is-open')) {
    document.body.style.overflow = '';
  }
}

function navigateStageModal(delta) {
  const nextIdx = (currentStageEraIdx + delta + ERA_DATA.length) % ERA_DATA.length;
  openStageModal(ERA_DATA[nextIdx].id);
}

/**
 * =========================================================================
 * 6. 模块 D：冬夜胶片暗房传送带 (8 张底片) + 4 种滤镜 + Apple 丝滑灯箱窗口
 * =========================================================================
 */
let currentLightboxIdx = 0;
let activeDarkroomFilter = 'natural';
let beltPaused = false;
let lightboxSwitchTimer = null;

function padTwo(n) {
  return String(n).padStart(2, '0');
}

function buildBeltCardHTML(meta, idx) {
  const imgUrl = IMAGE_CONFIG.gallery[idx] || FALLBACK_SVG;
  const frameNum = padTwo(idx + 1);
  return `
    <div
      onclick="openLightbox(${idx})"
      role="button"
      tabindex="0"
      onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openLightbox(${idx});}"
      class="gallery-card belt-frame-card group rounded-2xl bg-midnight-800/85 border border-slate-700/60 p-3 hover:border-ice-300/70 cursor-pointer flex flex-col"
    >
      <div class="flex items-center justify-between px-1 pb-2 font-mono text-[9px] tracking-[0.18em] text-amber-300/75">
        <span>KODAK 400</span>
        <span>NO. ${frameNum}A</span>
      </div>
      <div class="gallery-img-wrap relative aspect-[4/5] rounded-xl overflow-hidden bg-midnight-700">
        <img
          src="${imgUrl}"
          alt="${meta.title}"
          loading="lazy"
          onerror="this.src='${FALLBACK_SVG}'"
          style="${meta.pos ? `object-position: ${meta.pos};` : ''}"
          class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
        />
        <div class="darkroom-hover-pill absolute inset-0 bg-midnight-900/0 group-hover:bg-midnight-900/25 transition-colors flex items-center justify-center">
          <span class="opacity-0 group-hover:opacity-100 px-3.5 py-1.5 rounded-full bg-midnight-900/80 backdrop-blur-md border border-white/15 text-ice-200 font-mono text-[10px] tracking-[0.18em] transition-opacity">
            OPEN FRAME ↗
          </span>
        </div>
      </div>

      <!-- 重新设计的 35mm 暗房底片署名栏 + 一键下载入口 -->
      <div class="pt-3.5 px-1 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div class="flex items-baseline justify-between gap-2">
            <span class="gallery-card-title font-serif text-[15px] text-snow font-medium truncate">${meta.cn}</span>
            <span class="gallery-card-en font-display italic text-xs text-ice-300/90 shrink-0">${meta.en}</span>
          </div>
          <p class="gallery-card-desc font-sans text-[11px] text-slate-400/90 mt-1 line-clamp-1 leading-relaxed">
            ${meta.desc}
          </p>
        </div>
        <div class="gallery-card-foot pt-2.5 border-t border-slate-700/60 flex items-center justify-between gap-2">
          <span class="gallery-card-meta font-mono text-[9.5px] tracking-[0.14em] text-slate-400 truncate">${meta.spec}</span>
          <button
            type="button"
            onclick="event.stopPropagation(); downloadDarkroomPhoto(${idx})"
            aria-label="下载第 ${frameNum} 张原图：${meta.cn}"
            title="下载高清原图"
            class="gallery-dl-btn shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 hover:bg-ice-300/25 border border-white/15 text-[10px] font-sans text-ice-200 hover:text-white transition-colors cursor-pointer"
          >
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>下载</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

async function downloadDarkroomPhoto(idx) {
  const url = IMAGE_CONFIG.gallery[idx];
  const meta = GALLERY_META[idx];
  if (!url || !meta) return;

  const frameNum = padTwo(idx + 1);
  const extMatch = url.split('?')[0].match(/\.(png|jpe?g|webp)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
  const safeName = (meta.en || `Frame_${frameNum}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `Winter_Darkroom_${frameNum}_${safeName}.${ext}`;

  const isExternal = /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin);

  if (isExternal) {
    const externalLink = document.createElement('a');
    externalLink.href = url;
    externalLink.target = '_blank';
    externalLink.rel = 'noopener noreferrer';
    externalLink.download = fileName;
    document.body.appendChild(externalLink);
    externalLink.click();
    document.body.removeChild(externalLink);
    showToast(`已在新窗口打开「${meta.cn}」高清原图，右键即可另存为`);
    return;
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    showToast(`已开始下载：${fileName}`);
  } catch (err) {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = url;
    fallbackLink.download = fileName;
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    document.body.removeChild(fallbackLink);
    showToast(`已触发下载：${fileName}`);
  }
}

let activeDarkroomCategory = 'all';

function getFilteredDarkroomEntries() {
  return GALLERY_META
    .map((meta, idx) => ({ meta, idx }))
    .filter(({ meta }) => activeDarkroomCategory === 'all' || meta.cat === activeDarkroomCategory);
}

function renderGallery() {
  const entries = getFilteredDarkroomEntries();
  const track = document.getElementById('darkroom-belt-track');
  if (track) {
    const oneLoop = entries.map(({ meta, idx }) => buildBeltCardHTML(meta, idx)).join('');
    // 双份无缝拼接实现连续胶片传送带
    track.innerHTML = oneLoop + oneLoop;
  }
  renderContactSheet(entries);
  renderLightboxThumbs();
  if (typeof hydrateSmoothImages === 'function') hydrateSmoothImages();
}

function renderContactSheet(entries) {
  const sheetGrid = document.getElementById('darkroom-contact-grid');
  if (!sheetGrid) return;
  const list = entries || getFilteredDarkroomEntries();
  sheetGrid.innerHTML = list.map(({ meta, idx }, orderIdx) => {
    const imgUrl = IMAGE_CONFIG.gallery[idx] || FALLBACK_SVG;
    const frameNum = String(idx + 1).padStart(2, '0') + 'A';
    return `
      <article
        onclick="openLightbox(${idx})"
        style="--sheet-delay: ${Math.min(orderIdx * 24, 360)}ms;"
        class="contact-sheet-card group cursor-pointer flex flex-col"
      >
        <div class="flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] mb-2 gap-1.5">
          <span class="sheet-meta-code text-amber-300/90 shrink-0">NO. ${frameNum}</span>
          <span class="text-slate-400 truncate max-w-[148px]">${meta.spec || '35MM FILM'}</span>
        </div>
        <div class="relative aspect-[4/5] rounded-lg overflow-hidden bg-midnight-900/90">
          <img
            src="${imgUrl}"
            alt="${meta.cn || meta.title}"
            loading="lazy"
            onerror="this.src='${FALLBACK_SVG}'"
            style="${meta.pos ? `object-position: ${meta.pos};` : ''}"
            class="sheet-photo w-full h-full object-cover object-top"
          />
        </div>
        <div class="mt-2.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="sheet-title font-serif text-xs sm:text-[13px] font-medium text-white truncate">${meta.cn || meta.title}</div>
            <div class="font-display italic text-[11px] text-ice-300/80 truncate">${meta.en}</div>
          </div>
          <button
            type="button"
            onclick="downloadDarkroomPhoto(event, ${idx})"
            aria-label="下载 ${meta.cn || meta.title} 原图"
            title="下载原图"
            class="sheet-dl-btn shrink-0 w-7 h-7 rounded-full border border-slate-700/80 flex items-center justify-center text-slate-300 hover:border-ice-300 hover:text-ice-200 transition-colors cursor-pointer"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16"/></svg>
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderLightboxThumbs() {
  const thumbsEl = document.getElementById('lightbox-thumbs');
  if (!thumbsEl) return;
  thumbsEl.innerHTML = GALLERY_META.map((meta, idx) => {
    const imgUrl = IMAGE_CONFIG.gallery[idx] || FALLBACK_SVG;
    const active = idx === currentLightboxIdx ? 'is-active' : '';
    return `
      <button
        type="button"
        onclick="jumpLightbox(${idx})"
        aria-label="切换到第 ${idx + 1} 张：${meta.title}"
        class="lightbox-thumb ${active} w-11 h-14 sm:w-12 sm:h-16 rounded-lg overflow-hidden border-2 border-white/20 bg-midnight-800 cursor-pointer shrink-0"
      >
        <img src="${imgUrl}" alt="" loading="lazy" onerror="this.src='${FALLBACK_SVG}'" style="${meta.pos ? `object-position: ${meta.pos};` : ''}" class="w-full h-full object-cover object-top" />
      </button>
    `;
  }).join('');
}

// 传送带暂停/继续与慢赏速度控制（同步控制暗房 35mm 齿孔走片动画）
const drGallerySection = document.getElementById('darkroom-gallery');
const beltToggleBtn = document.getElementById('belt-toggle-btn');
if (beltToggleBtn) {
  beltToggleBtn.addEventListener('click', () => {
    beltPaused = !beltPaused;
    const track = document.getElementById('darkroom-belt-track');
    if (track) track.classList.toggle('is-paused', beltPaused);
    if (drGallerySection) drGallerySection.classList.toggle('is-sprockets-paused', beltPaused);
    beltToggleBtn.textContent = beltPaused ? '继续' : '暂停';
  });
}

let beltSlow = false;
const beltSpeedBtn = document.getElementById('belt-speed-btn');
if (beltSpeedBtn) {
  beltSpeedBtn.addEventListener('click', () => {
    beltSlow = !beltSlow;
    const track = document.getElementById('darkroom-belt-track');
    if (track) track.classList.toggle('is-slow', beltSlow);
    if (drGallerySection) drGallerySection.classList.toggle('is-sprockets-slow', beltSlow);
    beltSpeedBtn.textContent = beltSlow ? '0.5×' : '1.0×';
    beltSpeedBtn.classList.toggle('text-ice-200', beltSlow);
    beltSpeedBtn.classList.toggle('border-ice-300/60', beltSlow);
  });
}

// Cycle 11: 传送带 / 印样灯箱视图切换
let darkroomViewMode = 'belt';
const darkroomViewBtn = document.getElementById('darkroom-view-btn');
if (darkroomViewBtn) {
  darkroomViewBtn.addEventListener('click', () => {
    darkroomViewMode = darkroomViewMode === 'belt' ? 'sheet' : 'belt';
    const beltEl = document.getElementById('gallery-grid');
    const sheetEl = document.getElementById('darkroom-contact-sheet');
    const modeLabel = document.getElementById('darkroom-mode-label');
    const modeHint = document.getElementById('darkroom-mode-hint');
    const isSheet = darkroomViewMode === 'sheet';

    if (beltEl) beltEl.classList.toggle('hidden', isSheet);
    if (sheetEl) sheetEl.classList.toggle('hidden', !isSheet);
    if (beltSpeedBtn) beltSpeedBtn.classList.toggle('hidden', isSheet);
    if (beltToggleBtn) beltToggleBtn.classList.toggle('hidden', isSheet);
    if (drGallerySection) drGallerySection.classList.toggle('is-sprockets-paused', isSheet || beltPaused);

    darkroomViewBtn.textContent = isSheet ? '传送带 ⇄' : '印样灯箱 ⊞';
    darkroomViewBtn.classList.toggle('bg-amber-300/20', isSheet);
    darkroomViewBtn.classList.toggle('border-amber-300/60', isSheet);

    if (modeLabel) {
      modeLabel.textContent = isSheet
        ? 'LIGHT TABLE PROOF SHEET // 20 FRAMES OVERVIEW'
        : 'CONTACT ROLL 01 // CONCERT & BACKSTAGE ARCHIVE';
    }
    if (modeHint) {
      modeHint.textContent = isSheet
        ? '35MM PROOF GRID · CLICK ANY FRAME TO INSPECT OR DOWNLOAD'
        : 'HOVER TO PAUSE · CLICK FRAME TO OPEN WINDOW';
    }
    showToast(isSheet ? '已切换至 35mm 印样灯箱全览' : '已切换至 35mm 胶片传送带');
  });
}

// 暗房内容分类筛选（全部 / 巡演舞台 / 时尚画报 / 珍藏特写）
document.querySelectorAll('.darkroom-cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // v6.30: 若当前处于光影拖尾或显影对比模式，点击分类时自动切回画廊视图以即时展示筛选结果
    if (typeof window.exitDarkroomCompareMode === 'function') window.exitDarkroomCompareMode(false);
    const trailStage = document.getElementById('darkroom-trail-stage');
    const trailBtn = document.getElementById('darkroom-trail-btn');
    if (trailStage && !trailStage.classList.contains('hidden') && trailBtn) {
      trailBtn.click();
    }
    activeDarkroomCategory = btn.dataset.cat || 'all';
    document.querySelectorAll('.darkroom-cat-btn').forEach(b => {
      const active = b === btn;
      b.classList.toggle('bg-ice-300/20', active);
      b.classList.toggle('border-ice-300/50', active);
      b.classList.toggle('text-ice-100', active);
      b.classList.toggle('bg-transparent', !active);
      b.classList.toggle('border-slate-700/70', !active);
      b.classList.toggle('text-slate-400', !active);
    });
    renderGallery();
  });
});

// 暗房滤镜按钮切换（同步到传送带、印样灯箱与全屏灯箱）
document.querySelectorAll('.darkroom-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.darkroom-filter-btn').forEach(b => {
      b.classList.remove('bg-ice-300', 'text-midnight-900', 'font-medium');
      b.classList.add('text-slate-300');
    });
    btn.classList.add('bg-ice-300', 'text-midnight-900', 'font-medium');
    btn.classList.remove('text-slate-300');

    activeDarkroomFilter = btn.dataset.filter;
    const grid = document.getElementById('gallery-grid');
    grid.classList.remove('darkroom-natural', 'darkroom-fuji', 'darkroom-grain', 'darkroom-polaroid');
    grid.classList.add(`darkroom-${activeDarkroomFilter}`);

    const sheetEl = document.getElementById('darkroom-contact-sheet');
    if (sheetEl) {
      sheetEl.classList.remove('darkroom-natural', 'darkroom-fuji', 'darkroom-grain', 'darkroom-polaroid');
      sheetEl.classList.add(`darkroom-${activeDarkroomFilter}`);
    }
    const drSection = document.getElementById('darkroom-gallery');
    if (drSection) drSection.dataset.safelight = activeDarkroomFilter;

    syncLightboxFilter();
  });
});

function syncLightboxFilter() {
  const frame = document.getElementById('lightbox-media-frame');
  if (!frame) return;
  frame.classList.remove('darkroom-natural', 'darkroom-fuji', 'darkroom-grain', 'darkroom-polaroid');
  frame.classList.add(`darkroom-${activeDarkroomFilter}`);
  if (activeDarkroomFilter === 'polaroid') {
    frame.classList.add('bg-[#F8FAFC]', 'p-3', 'pb-8');
    frame.classList.remove('bg-midnight-800/60');
  } else {
    frame.classList.remove('bg-[#F8FAFC]', 'p-3', 'pb-8');
    frame.classList.add('bg-midnight-800/60');
  }
}

let lightboxZoomed = false;
let lightboxSlideshowTimer = null;

function stopLightboxSlideshow() {
  if (lightboxSlideshowTimer) {
    clearInterval(lightboxSlideshowTimer);
    lightboxSlideshowTimer = null;
  }
  const btn = document.getElementById('lightbox-play-btn');
  if (btn) {
    btn.textContent = '▶ 幻灯片';
    btn.classList.remove('bg-ice-300/25', 'border-ice-300/50', 'text-ice-100');
  }
}

function toggleLightboxSlideshow() {
  const btn = document.getElementById('lightbox-play-btn');
  if (lightboxSlideshowTimer) {
    stopLightboxSlideshow();
    showToast('暗房幻灯片已暂停');
    return;
  }
  resetLightboxZoom();
  lightboxSlideshowTimer = setInterval(() => {
    navigateLightbox(1);
  }, 3200);
  if (btn) {
    btn.textContent = '❚❚ 放映中';
    btn.classList.add('bg-ice-300/25', 'border-ice-300/50', 'text-ice-100');
  }
  showToast('已开启暗房自动幻灯片');
}

function resetLightboxZoom() {
  lightboxZoomed = false;
  const frame = document.getElementById('lightbox-media-frame');
  const img = document.getElementById('lightbox-img');
  const btn = document.getElementById('lightbox-zoom-btn');
  if (frame) frame.classList.remove('is-zoomed');
  if (img) img.style.transformOrigin = '50% 50%';
  if (btn) btn.textContent = '2× 检视';
}

function toggleLightboxZoom() {
  const frame = document.getElementById('lightbox-media-frame');
  const btn = document.getElementById('lightbox-zoom-btn');
  if (!frame) return;
  lightboxZoomed = !lightboxZoomed;
  frame.classList.toggle('is-zoomed', lightboxZoomed);
  if (btn) btn.textContent = lightboxZoomed ? '1× 还原' : '2× 检视';
  if (!lightboxZoomed) {
    const img = document.getElementById('lightbox-img');
    if (img) img.style.transformOrigin = '50% 50%';
  }
}

(function initLightboxLoupePan() {
  const frame = document.getElementById('lightbox-media-frame');
  const img = document.getElementById('lightbox-img');
  if (!frame || !img) return;
  frame.addEventListener('pointermove', (e) => {
    if (!lightboxZoomed) return;
    const rect = frame.getBoundingClientRect();
    const px = Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 0), 100);
    const py = Math.min(Math.max(((e.clientY - rect.top) / rect.height) * 100, 0), 100);
    img.style.transformOrigin = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
  }, { passive: true });
})();

function syncLightboxHash(idx) {
  try {
    if (idx === null) {
      if (location.hash && /^#frame-\d+$/i.test(location.hash)) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    } else {
      history.replaceState(null, '', `#frame-${padTwo(idx + 1)}`);
    }
  } catch (e) {}
}

function openLightbox(idx) {
  resetLightboxZoom();
  currentLightboxIdx = idx;
  syncLightboxFilter();
  updateLightbox(0);
  syncLightboxHash(idx);
  const lb = document.getElementById('lightbox-modal');
  lb.classList.add('is-open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  stopLightboxSlideshow();
  resetLightboxZoom();
  syncLightboxHash(null);
  const lb = document.getElementById('lightbox-modal');
  lb.classList.remove('is-open', 'is-lights-out');
  if (!document.getElementById('stage-modal').classList.contains('is-open')) {
    document.body.style.overflow = '';
  }
}

// Cycle 30 (v4.30): 灯箱当前底片直链一键复制微交互
let copyBtnResetTimer = null;
function copyLightboxFrameLink() {
  const frameUrl = `${location.origin}${location.pathname}${location.search}#frame-${padTwo(currentLightboxIdx + 1)}`;
  const btn = document.getElementById('lightbox-copy-btn');
  const onCopied = () => {
    if (btn) {
      btn.textContent = '✓ 已复制';
      btn.classList.add('bg-ice-300/25', 'border-ice-300/50', 'text-ice-100');
      clearTimeout(copyBtnResetTimer);
      copyBtnResetTimer = setTimeout(() => {
        btn.textContent = '复制直链';
        btn.classList.remove('bg-ice-300/25', 'border-ice-300/50', 'text-ice-100');
      }, 1800);
    }
    showToast(`已复制第 ${padTwo(currentLightboxIdx + 1)} 帧直链`);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(frameUrl).then(onCopied).catch(() => {
      onCopied();
    });
  } else {
    onCopied();
  }
}

function navigateLightbox(step) {
  resetLightboxZoom();
  const total = GALLERY_META.length;
  currentLightboxIdx = (currentLightboxIdx + step + total) % total;
  updateLightbox(step);
  syncLightboxHash(currentLightboxIdx);
}

function jumpLightbox(targetIdx) {
  if (targetIdx === currentLightboxIdx) return;
  resetLightboxZoom();
  const dir = targetIdx > currentLightboxIdx ? 1 : -1;
  currentLightboxIdx = targetIdx;
  updateLightbox(dir);
  syncLightboxHash(currentLightboxIdx);
}

function updateLightbox(direction) {
  const total = GALLERY_META.length;
  const meta = GALLERY_META[currentLightboxIdx];
  const frame = document.getElementById('lightbox-media-frame');
  const imgEl = document.getElementById('lightbox-img');

  const applyContent = () => {
    document.getElementById('lightbox-counter').textContent = `FRAME ${padTwo(currentLightboxIdx + 1)} / ${padTwo(total)}`;
    imgEl.src = IMAGE_CONFIG.gallery[currentLightboxIdx] || FALLBACK_SVG;
    imgEl.alt = meta.title;
    document.getElementById('lightbox-title').textContent = `${meta.cn} · ${meta.en}`;
    const catBadge = document.getElementById('lightbox-cat-badge');
    if (catBadge) {
      const catNames = { stage: 'STAGE · 巡演舞台', editorial: 'EDITORIAL · 时尚画报', archive: 'ARCHIVE · 珍藏特写' };
      catBadge.textContent = catNames[meta.cat] || '35MM ARCHIVE';
    }
    const descEl = document.getElementById('lightbox-desc');
    if (descEl) descEl.textContent = meta.desc || '';
    document.getElementById('lightbox-meta').textContent = meta.meta;

    const thumbsTray = document.getElementById('lightbox-thumbs');
    const thumbBtns = document.querySelectorAll('#lightbox-thumbs .lightbox-thumb');
    thumbBtns.forEach((btn, i) => {
      const active = i === currentLightboxIdx;
      btn.classList.toggle('is-active', active);
      if (active && thumbsTray) {
        const targetLeft = btn.offsetLeft - (thumbsTray.clientWidth / 2) + (btn.clientWidth / 2);
        thumbsTray.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
      }
    });
  };

  if (direction && frame) {
    clearTimeout(lightboxSwitchTimer);
    const cls = direction > 0 ? 'is-switching-next' : 'is-switching-prev';
    frame.classList.remove('is-switching-next', 'is-switching-prev');
    frame.classList.add(cls);
    lightboxSwitchTimer = setTimeout(() => {
      applyContent();
      requestAnimationFrame(() => {
        frame.classList.remove('is-switching-next', 'is-switching-prev');
      });
    }, 160);
  } else {
    applyContent();
  }
}

document.addEventListener('keydown', (e) => {
  const tag = document.activeElement && document.activeElement.tagName;
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    toggleCmdPalette();
    return;
  }

  if (document.getElementById('cmd-palette-modal').classList.contains('is-open')) {
    if (e.key === 'Escape') { closeCmdPalette(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); moveCmdSelection(1); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); moveCmdSelection(-1); return; }
    if (e.key === 'Enter') { e.preventDefault(); runSelectedCmd(); return; }
    return;
  }

  if (e.key === 'Escape') {
    closeLightbox();
    closeStageModal();
  } else if (document.getElementById('lightbox-modal').classList.contains('is-open')) {
    if (e.key === 'ArrowLeft' || e.key === 'j' || e.key === 'J') { stopLightboxSlideshow(); navigateLightbox(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'k' || e.key === 'K') { stopLightboxSlideshow(); navigateLightbox(1); }
    else if (e.code === 'Space') { e.preventDefault(); toggleLightboxSlideshow(); }
    else if (e.key === 'z' || e.key === 'Z') { toggleLightboxZoom(); }
    else if (e.key === 'f' || e.key === 'F') { if (typeof cycleLightboxFilter === 'function') cycleLightboxFilter(); }
    else if (e.key === 'i' || e.key === 'I') {
      const lb = document.getElementById('lightbox-modal');
      const hidden = lb.classList.toggle('is-lights-out');
      showToast(hidden ? '暗房纯净熄灯模式（按 I 恢复信息）' : '已恢复暗房底片信息栏');
    }
  } else if (document.getElementById('stage-modal').classList.contains('is-open')) {
    if (e.key === 'ArrowLeft') navigateStageModal(-1);
    else if (e.key === 'ArrowRight') navigateStageModal(1);
  } else if (!isTyping && (e.key === 'm' || e.key === 'M')) {
    vinylBtn.click();
  } else if (!isTyping && e.key === ']') {
    vinylIndex = (vinylIndex + 1) % VINYL_TRACKS.length;
    playCurrentTrack();
    showToast(`切歌：${VINYL_TRACKS[vinylIndex].title}`);
  } else if (!isTyping && e.key === '[') {
    vinylIndex = (vinylIndex - 1 + VINYL_TRACKS.length) % VINYL_TRACKS.length;
    playCurrentTrack();
    showToast(`切歌：${VINYL_TRACKS[vinylIndex].title}`);
  } else if (!isTyping && (e.key === '=' || e.key === '+')) {
    vinylAudio.volume = Math.min(1, +(vinylAudio.volume + 0.15).toFixed(2));
    showToast(`黑胶音量 ${Math.round(vinylAudio.volume * 100)}%`);
  } else if (!isTyping && (e.key === '-' || e.key === '_')) {
    vinylAudio.volume = Math.max(0, +(vinylAudio.volume - 0.15).toFixed(2));
    showToast(`黑胶音量 ${Math.round(vinylAudio.volume * 100)}%`);
  } else if (!isTyping && (e.key === 'g' || e.key === 'G')) {
    const viewBtn = document.getElementById('darkroom-view-btn');
    if (viewBtn) viewBtn.click();
  } else if (!isTyping && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'c' || e.key === 'C')) {
    const cmpBtn = document.getElementById('darkroom-compare-btn');
    if (cmpBtn) {
      cmpBtn.click();
      const stage = document.getElementById('darkroom-compare-stage');
      if (stage && !stage.classList.contains('hidden')) {
        document.getElementById('darkroom-gallery').scrollIntoView({ behavior: 'smooth' });
      }
    }
  } else if (!isTyping && e.key === '?') {
    e.preventDefault();
    openCmdPalette();
  } else if (!isTyping && !e.ctrlKey && !e.metaKey && !e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) {
    const idx = parseInt(e.key, 10) - 1;
    if (typeof selectVinylShelfTrack === 'function' && idx < VINYL_TRACKS.length) {
      selectVinylShelfTrack(idx);
    }
  }
});

// Cycle 18 (v4.18): Awwwards 极简液态玻璃快捷索引引擎 (Ctrl+K / ⌘K / ?)
const CMD_PALETTE_ITEMS = [
  { group: '章节直达', label: '01. 35mm 杂志封面', hint: 'HERO', keywords: 'cover hero 封面 首页', action: () => document.getElementById('hero').scrollIntoView({ behavior: 'smooth' }) },
  { group: '章节直达', label: '02. 冬日人物志与声线注脚', hint: 'PROFILE', keywords: 'profile 人物志 声线', action: () => document.getElementById('artist-profile').scrollIntoView({ behavior: 'smooth' }) },
  { group: '章节直达', label: '03. 时代编年史（5 大时期）', hint: 'ERA', keywords: 'era 编年史 时期 回归', action: () => document.getElementById('era-archive').scrollIntoView({ behavior: 'smooth' }) },
  { group: '章节直达', label: '04. 冬夜胶片暗房（20 帧）', hint: 'DARKROOM', keywords: 'darkroom 暗房 画廊 照片', action: () => document.getElementById('darkroom-gallery').scrollIntoView({ behavior: 'smooth' }) },
  { group: '章节直达', label: '05. 冬日纪念工坊（抽卡与票根）', hint: 'STUDIO', keywords: 'studio 工坊 抽卡 小卡 票根', action: () => document.getElementById('winter-studio').scrollIntoView({ behavior: 'smooth' }) },
  { group: '章节直达', label: '06. 冬日来信墙（贴上雪日便签）', hint: 'LETTERS', keywords: 'letter wall guestbook 来信 留言 便签', action: () => document.getElementById('winter-letter-wall').scrollIntoView({ behavior: 'smooth' }) },
  { group: '章节直达', label: '07. 冬日手记与档案问答 Q&A', hint: 'Q&A', keywords: 'faq qa 手记 问答 快捷键', action: () => document.getElementById('winter-notes-faq').scrollIntoView({ behavior: 'smooth' }) },
  { group: '舞台档案', label: 'Savage (2021) — 赛博利刃与清冷短发', hint: 'SPREAD 01', keywords: 'savage 2021 短发 赛博', action: () => openStageModal('savage') },
  { group: '舞台档案', label: 'Spicy (2023) — 栗棕短发与初夏甜辣', hint: 'SPREAD 02', keywords: 'spicy 2023 栗棕 甜辣', action: () => openStageModal('spicy') },
  { group: '舞台档案', label: 'Drama (2023) — 红发张力与戏剧美学', hint: 'SPREAD 03', keywords: 'drama 2023 红发 戏剧', action: () => openStageModal('drama') },
  { group: '舞台档案', label: 'Supernova & Armageddon (2024)', hint: 'SPREAD 04', keywords: 'supernova armageddon 2024 金发 精灵', action: () => openStageModal('supernova') },
  { group: '舞台档案', label: 'Whiplash & Spark (2024–2025)', hint: 'SPREAD 05', keywords: 'whiplash spark 2024 solo 先锋', action: () => openStageModal('whiplash') },
  { group: '快捷控制', label: '切换暗房 35mm 印样灯箱 / 传送带', hint: 'KEY G', keywords: 'contact sheet 印样 灯箱 传送带 切换', action: () => { const b = document.getElementById('darkroom-view-btn'); if (b) b.click(); document.getElementById('darkroom-gallery').scrollIntoView({ behavior: 'smooth' }); } },
  { group: '快捷控制', label: '开启暗房 35mm 光影拖尾互动画布', hint: 'TRAIL', keywords: 'trail codegrid 拖尾 画布 光影', action: () => { const b = document.getElementById('darkroom-trail-btn'); if (b) b.click(); document.getElementById('darkroom-gallery').scrollIntoView({ behavior: 'smooth' }); } },
  { group: '快捷控制', label: '开启暗房 35mm 显影色调对比滑杆', hint: 'COMPARE', keywords: 'compare slider 显影 对比 滑杆 调色', action: () => { const b = document.getElementById('darkroom-compare-btn'); if (b) b.click(); document.getElementById('darkroom-gallery').scrollIntoView({ behavior: 'smooth' }); } },
  { group: '快捷控制', label: '触发 01.01 初雪星光彩蛋 ★', hint: '0101', keywords: '0101 easter egg 彩蛋 生日 星光', action: () => { if (typeof triggerWinterCelebration === 'function') triggerWinterCelebration(); } },
  { group: '快捷控制', label: '切换页面飘雪氛围（轻雪 / 纷飞 / 静谧）', hint: 'SNOW', keywords: 'snow weather 飘雪 雪量 静谧 氛围', action: () => { if (typeof cycleSnowAtmosphere === 'function') cycleSnowAtmosphere(); } },
  { group: '快捷控制', label: '开启 / 关闭 35mm 机械快门声效', hint: 'SFX', keywords: 'shutter sfx sound 快门 声效 静音', action: () => { const b = document.getElementById('shutter-sfx-btn'); if (b) b.click(); } },
  { group: '快捷控制', label: '打开暗房全屏灯箱（第 01 帧）', hint: 'LIGHTBOX', keywords: 'lightbox 全屏 放大 幻灯片', action: () => openLightbox(0) },
  { group: '快捷控制', label: '播放 / 暂停黑胶氛围 BGM', hint: 'KEY M', keywords: 'music audio bgm 播放 暂停 黑胶 音乐', action: () => vinylBtn.click() },
  { group: '快捷控制', label: '切换下一首冬日单曲', hint: 'NEXT', keywords: 'next track 切歌 下一首 spark supernova', action: () => vinylNextBtn.click() }
];

let cmdFilteredItems = CMD_PALETTE_ITEMS.slice();
let cmdSelectedIdx = 0;

function renderCmdPaletteList() {
  const listEl = document.getElementById('cmd-palette-list');
  if (!listEl) return;
  if (!cmdFilteredItems.length) {
    listEl.innerHTML = `<div class="py-8 text-center font-mono text-xs text-slate-400">NO MATCHING ARCHIVE ENTRY</div>`;
    return;
  }
  listEl.innerHTML = cmdFilteredItems.map((item, idx) => {
    const active = idx === cmdSelectedIdx;
    return `
      <button
        type="button"
        onclick="executeCmdItem(${idx})"
        onmouseenter="cmdSelectedIdx=${idx}; highlightCmdRows();"
        data-cmd-idx="${idx}"
        class="cmd-row w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
          active ? 'bg-sky-50 text-sky-900' : 'text-ink-900 hover:bg-slate-100/80'
        }"
      >
        <div class="min-w-0">
          <div class="font-sans text-xs sm:text-sm font-medium truncate">${item.label}</div>
          <div class="font-mono text-[9px] tracking-[0.16em] text-slate-400 uppercase mt-0.5">${item.group}</div>
        </div>
        <span class="font-mono text-[10px] tracking-[0.14em] px-2 py-0.5 rounded-md ${
          active ? 'bg-sky-200/70 text-sky-800' : 'bg-slate-100 text-slate-500'
        } shrink-0">${item.hint}</span>
      </button>
    `;
  }).join('');
}

function highlightCmdRows() {
  document.querySelectorAll('#cmd-palette-list .cmd-row').forEach((row, idx) => {
    const active = idx === cmdSelectedIdx;
    row.classList.toggle('bg-sky-50', active);
    row.classList.toggle('text-sky-900', active);
  });
}

let cmdReturnFocusEl = null;

function openCmdPalette() {
  const modal = document.getElementById('cmd-palette-modal');
  const input = document.getElementById('cmd-palette-input');
  if (!modal) return;
  cmdReturnFocusEl = document.activeElement;
  cmdFilteredItems = CMD_PALETTE_ITEMS.slice();
  cmdSelectedIdx = 0;
  if (input) input.value = '';
  renderCmdPaletteList();
  modal.classList.add('is-open');
  setTimeout(() => { if (input) input.focus(); }, 60);
}

function closeCmdPalette() {
  const modal = document.getElementById('cmd-palette-modal');
  if (modal) modal.classList.remove('is-open');
  if (cmdReturnFocusEl && typeof cmdReturnFocusEl.focus === 'function') {
    try { cmdReturnFocusEl.focus({ preventScroll: true }); } catch (e) {}
  }
  cmdReturnFocusEl = null;
}

function toggleCmdPalette() {
  const modal = document.getElementById('cmd-palette-modal');
  if (modal && modal.classList.contains('is-open')) closeCmdPalette();
  else openCmdPalette();
}

function moveCmdSelection(delta) {
  if (!cmdFilteredItems.length) return;
  cmdSelectedIdx = (cmdSelectedIdx + delta + cmdFilteredItems.length) % cmdFilteredItems.length;
  renderCmdPaletteList();
  const activeRow = document.querySelector(`#cmd-palette-list [data-cmd-idx="${cmdSelectedIdx}"]`);
  if (activeRow) activeRow.scrollIntoView({ block: 'nearest' });
}

function executeCmdItem(idx) {
  const item = cmdFilteredItems[idx];
  closeCmdPalette();
  if (item && typeof item.action === 'function') item.action();
}

function runSelectedCmd() {
  executeCmdItem(cmdSelectedIdx);
}

const cmdInputEl = document.getElementById('cmd-palette-input');
if (cmdInputEl) {
  cmdInputEl.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    cmdFilteredItems = !q
      ? CMD_PALETTE_ITEMS.slice()
      : CMD_PALETTE_ITEMS.filter(item =>
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
        );
    cmdSelectedIdx = 0;
    renderCmdPaletteList();
  });
}

// Round 9: Lightbox 移动端左右滑动切图支持
(function initLightboxSwipe() {
  const lb = document.getElementById('lightbox-modal');
  if (!lb) return;
  let startX = 0;
  let startY = 0;
  lb.addEventListener('touchstart', (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }
  }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (!lb.classList.contains('is-open') || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      navigateLightbox(dx > 0 ? -1 : 1);
    } else if (dy > 78 && Math.abs(dy) > Math.abs(dx) * 1.4 && !lightboxZoomed) {
      closeLightbox();
    }
  }, { passive: true });
})();

/**
 * =========================================================================
 * 7. 模块 C (左)：3D 镭射全息小卡抽卡机
 * =========================================================================
 */
let currentCardIdx = 0;
const holoCard = document.getElementById('holo-card');
const holoFoil = document.getElementById('holo-foil');

function renderPhotocard(idx) {
  const card = PHOTOCARD_POOL[idx];
  holoCard.style.background = card.bg;
  document.getElementById('gacha-serial').textContent = card.serial;
  document.getElementById('gacha-rarity-badge').textContent = card.rarity;
  document.getElementById('gacha-era-tag').textContent = card.eraTag;
  document.getElementById('gacha-quote').textContent = card.quote;
  const cardImg = document.getElementById('gacha-card-img');
  const cardPoolImgs = (IMAGE_CONFIG.photocards && IMAGE_CONFIG.photocards.length)
    ? IMAGE_CONFIG.photocards
    : IMAGE_CONFIG.gallery;
  cardImg.src = cardPoolImgs[idx % cardPoolImgs.length] || IMAGE_CONFIG.hero.main;
  cardImg.style.objectPosition = card.pos || '';
  cardImg.onerror = () => { cardImg.src = FALLBACK_SVG; };
}

// 鼠标 / 触控 3D 倾斜与全息镭射反光跟随
function applyHoloTilt(clientX, clientY) {
  if (holoCard.classList.contains('is-flipping')) return;
  const rect = holoCard.getBoundingClientRect();
  const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
  const y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
  const px = (x / rect.width) * 100;
  const py = (y / rect.height) * 100;
  const rotY = ((x / rect.width) - 0.5) * 24;
  const rotX = -((y / rect.height) - 0.5) * 24;

  holoCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
  holoCard.style.setProperty('--mx', `${px}%`);
  holoCard.style.setProperty('--my', `${py}%`);
  holoFoil.style.backgroundPosition = `${px}% ${py}%`;
}

function resetHoloTilt() {
  if (holoCard.classList.contains('is-flipping')) return;
  holoCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
}

holoCard.addEventListener('mousemove', (e) => applyHoloTilt(e.clientX, e.clientY));
holoCard.addEventListener('mouseleave', resetHoloTilt);
holoCard.addEventListener('touchmove', (e) => {
  if (e.touches && e.touches[0]) applyHoloTilt(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });
holoCard.addEventListener('touchend', resetHoloTilt);

document.getElementById('draw-photocard-btn').addEventListener('click', () => {
  holoCard.classList.add('is-flipping');
  setTimeout(() => {
    let next = Math.floor(Math.random() * PHOTOCARD_POOL.length);
    if (next === currentCardIdx) next = (next + 1) % PHOTOCARD_POOL.length;
    currentCardIdx = next;
    renderPhotocard(currentCardIdx);
  }, 280);
  setTimeout(() => {
    holoCard.classList.remove('is-flipping');
    holoCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
    if (typeof window.gsapAnimatePhotocardDraw === 'function') {
      window.gsapAnimatePhotocardDraw(holoCard);
    }
    showToast(`已抽中限定小卡 ${PHOTOCARD_POOL[currentCardIdx].serial}`);
  }, 650);
});

/**
 * =========================================================================
 * 8. 模块 C (右)：HTML5 Canvas 电子应援票根生成器 (1200×560)
 * =========================================================================
 */
const TICKET_THEMES = {
  ice: {
    bgStart: '#E0F2FE', bgEnd: '#BAE6FD', cardBg: '#FFFFFF',
    accent: '#0284C7', textMain: '#0F172A', textSub: '#64748B',
    label: 'FIRST SNOW // ICE MIST'
  },
  silver: {
    bgStart: '#E2E8F0', bgEnd: '#CBD5E1', cardBg: '#F8FAFC',
    accent: '#334155', textMain: '#0F172A', textSub: '#64748B',
    label: 'KWANGYA // METALLIC SILVER'
  },
  aurora: {
    bgStart: '#0B132B', bgEnd: '#1E3A8A', cardBg: '#111C38',
    accent: '#7DD3FC', textMain: '#F8FAFC', textSub: '#94A3B8',
    label: 'MIDNIGHT // AURORA PASS'
  },
  rose: {
    bgStart: '#FFE4E6', bgEnd: '#FECDD3', cardBg: '#FFFBFB',
    accent: '#E11D48', textMain: '#1E293B', textSub: '#64748B',
    label: 'WINTER ROSE // SPECIAL ED.'
  }
};

let currentTicketTheme = 'ice';
const ticketSerialSuffix = String(Math.floor(1000 + Math.random() * 9000));

function drawTicketCanvas() {
  const canvas = document.getElementById('ticket-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1200, H = 560;
  const dpr = Math.max(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const theme = TICKET_THEMES[currentTicketTheme] || TICKET_THEMES.ice;
  const nickname = (document.getElementById('fan-nickname').value || '冬日来信').trim();
  const quoteSelectEl = document.getElementById('fan-quote-select');
  const customQuoteEl = document.getElementById('fan-quote-custom');
  const isCustomQuote = quoteSelectEl.value === '__custom__';
  const quote = isCustomQuote
    ? (customQuoteEl.value.trim() || '写给金冬天的冬日来信 ★')
    : quoteSelectEl.value;

  // 票根边距与左右主副券分割线坐标
  const pad = 34;
  const splitX = 835;

  // 1. 整体背景渐变底色
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, theme.bgStart);
  bgGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. 票面主体圆角卡片
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = theme.cardBg;
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 28);
  ctx.fill();
  ctx.restore();

  // 票面细描边
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(pad + 8, pad + 8, W - (pad + 8) * 2, H - (pad + 8) * 2, 22);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 3. 上下撕裂半圆缺口（用背景渐变色填充模拟镂空）
  const notchR = 18;
  ctx.fillStyle = bgGrad;
  ctx.beginPath();
  ctx.arc(splitX, pad, notchR, 0, Math.PI, false);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(splitX, H - pad, notchR, Math.PI, Math.PI * 2, false);
  ctx.fill();

  // 4. 主副券垂直虚线分割线
  ctx.save();
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(splitX, pad + notchR + 8);
  ctx.lineTo(splitX, H - pad - notchR - 8);
  ctx.stroke();
  ctx.restore();

  // 5. 左侧杂志排版（恢复第一版排版结构，用粉丝昵称替换 Kim Min-jeong）
  ctx.fillStyle = theme.accent;
  ctx.font = '700 15px "Space Mono", monospace';
  ctx.fillText(`AESPA WINTER ARCHIVE  //  ${theme.label}`, 80, 98);

  // 主标题：Winter · [粉丝昵称]（替换原 Kim Min-jeong 位置，支持中英文混排与自动缩放）
  const maxTitleWidth = splitX - 130;
  const prefixText = 'Winter · ';
  const hasCJK = /[\u4e00-\u9fa5]/.test(nickname);
  let titleFontSize = 62;
  let prefixWidth = 0;

  const measureHeadline = (size) => {
    ctx.font = `italic 600 ${size}px "Cormorant Garamond", Georgia, serif`;
    prefixWidth = ctx.measureText(prefixText).width;
    const nickSize = hasCJK ? Math.round(size * 0.86) : size;
    ctx.font = hasCJK
      ? `600 ${nickSize}px "Noto Serif SC", "Noto Sans SC", serif`
      : `italic 600 ${nickSize}px "Cormorant Garamond", Georgia, serif`;
    return prefixWidth + ctx.measureText(nickname).width;
  };

  while (measureHeadline(titleFontSize) > maxTitleWidth && titleFontSize > 28) {
    titleFontSize -= 2;
  }

  ctx.fillStyle = theme.textMain;
  ctx.font = `italic 600 ${titleFontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(prefixText, 80, 176);

  const finalNickSize = hasCJK ? Math.round(titleFontSize * 0.86) : titleFontSize;
  ctx.font = hasCJK
    ? `600 ${finalNickSize}px "Noto Serif SC", "Noto Sans SC", serif`
    : `italic 600 ${finalNickSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(nickname, 80 + prefixWidth, 176);

  ctx.fillStyle = theme.textSub;
  ctx.font = '400 16px "Space Mono", monospace';
  ctx.fillText('35MM EDITORIAL COMMEMORATIVE PASS', 80, 214);

  // 细分割线
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, 246);
  ctx.lineTo(splitX - 48, 246);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 艺人档案信息栏
  ctx.fillStyle = theme.textSub;
  ctx.font = '400 14px "Space Mono", monospace';
  ctx.fillText('DEDICATED TO // KIM MIN-JEONG', 80, 290);

  ctx.fillStyle = theme.textMain;
  ctx.font = '600 32px "Noto Serif SC", serif';
  ctx.fillText('金冬天 · 2001.01.01', 80, 336);

  // 寄语框
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.1;
  ctx.beginPath();
  ctx.roundRect(80, 368, splitX - 130, 72, 12);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = theme.textMain;
  const quoteDisplay = `“ ${quote} ”`;
  const maxQuoteWidth = splitX - 174;
  let quoteFontSize = 20;
  ctx.font = `500 ${quoteFontSize}px "Noto Serif SC", "Noto Sans SC", serif`;
  while (ctx.measureText(quoteDisplay).width > maxQuoteWidth && quoteFontSize > 13) {
    quoteFontSize -= 1;
    ctx.font = `500 ${quoteFontSize}px "Noto Serif SC", "Noto Sans SC", serif`;
  }
  ctx.fillText(quoteDisplay, 102, 404 + Math.round(quoteFontSize * 0.38));

  // 底部信息
  ctx.fillStyle = theme.textSub;
  ctx.font = '400 14px "Space Mono", monospace';
  ctx.fillText(`DATE: 2001.01.01   |   SERIAL: NO. 0101-${ticketSerialSuffix}`, 80, 488);

  // 6. 右侧副券（星芒 + 编号 + 条形码）
  const cx = splitX + (W - pad - splitX) / 2;
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 38 : 11;
    const a = (i * Math.PI) / 4;
    const x = cx + Math.cos(a) * r;
    const y = 148 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.textMain;
  ctx.font = '700 20px "Space Mono", monospace';
  ctx.fillText(`NO. 0101-${ticketSerialSuffix}`, cx, 232);

  ctx.fillStyle = theme.textSub;
  ctx.font = '400 13px "Space Mono", monospace';
  ctx.fillText('ADMIT ONE // MYs EDITION', cx, 258);

  // 条形码
  const barStart = splitX + 48;
  const barPattern = [4, 2, 6, 2, 3, 5, 2, 4, 7, 2, 3, 2, 5, 3, 2, 6, 2, 4, 3, 5, 2, 4];
  let bx = barStart;
  ctx.fillStyle = theme.textMain;
  barPattern.forEach((bw, idx) => {
    if (idx % 2 === 0 && bx + bw * 2 < W - pad - 42) {
      ctx.fillRect(bx, 305, bw * 2.1, 130);
    }
    bx += bw * 3.0;
  });

  ctx.fillStyle = theme.textSub;
  ctx.font = '400 13px "Space Mono", monospace';
  ctx.fillText('WINTER ARCHIVE 35MM', cx, 474);
  ctx.textAlign = 'left';
}

document.getElementById('fan-nickname').addEventListener('input', drawTicketCanvas);
document.getElementById('fan-quote-select').addEventListener('change', (e) => {
  const customWrap = document.getElementById('fan-quote-custom-wrap');
  const customInput = document.getElementById('fan-quote-custom');
  if (e.target.value === '__custom__') {
    customWrap.classList.remove('hidden');
    customInput.focus();
  } else {
    customWrap.classList.add('hidden');
  }
  drawTicketCanvas();
});
document.getElementById('fan-quote-custom').addEventListener('input', (e) => {
  const counter = document.getElementById('fan-quote-count');
  if (counter) counter.textContent = `${e.target.value.length} / 36`;
  drawTicketCanvas();
});

document.querySelectorAll('.ticket-theme-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ticket-theme-btn').forEach(b => {
      b.classList.remove('border-2', 'border-ice-400', 'bg-ice-50');
      b.classList.add('border', 'border-slate-200', 'bg-white');
    });
    btn.classList.remove('border', 'border-slate-200', 'bg-white');
    btn.classList.add('border-2', 'border-ice-400', 'bg-ice-50');
    currentTicketTheme = btn.dataset.theme;
    drawTicketCanvas();
  });
});

document.getElementById('download-ticket-btn').addEventListener('click', () => {
  try {
    const canvas = document.getElementById('ticket-canvas');
    const link = document.createElement('a');
    const safeName = (document.getElementById('fan-nickname').value || 'Winter').replace(/[^a-zA-Z0-9_\u4e00-\u9fa5]/g, '_');
    link.download = `Winter_35mm_Ticket_${safeName}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('高清 PNG 票根已开始保存');
  } catch (e) {
    showToast('保存失败，请重试');
  }
});

let toastDismissTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast-msg');
  document.getElementById('toast-text').textContent = msg;
  el.classList.add('is-shown');
  clearTimeout(toastDismissTimer);
  toastDismissTimer = setTimeout(() => {
    el.classList.remove('is-shown');
  }, 2600);
}

function renderHeroImages() {
  const setImg = (id, url) => {
    const el = document.getElementById(id);
    el.src = url || FALLBACK_SVG;
    el.onerror = () => { el.src = FALLBACK_SVG; };
  };
  setImg('hero-img-main', IMAGE_CONFIG.hero.main);
  setImg('hero-img-sub1', IMAGE_CONFIG.hero.sub1);
  setImg('hero-img-sub2', IMAGE_CONFIG.hero.sub2);
}

function renderAll() {
  renderHeroImages();
  updateVinylUI();
  renderEraFilters();
  renderEraCards();
  renderGallery();
  renderPhotocard(currentCardIdx);
  drawTicketCanvas();
}

// Cycle 2 (v4.2): Awwwards 35mm 分幕开场仪式（单会话触发，减弱动效自动跳过）
(function initEditorialCurtain() {
  const curtain = document.getElementById('editorial-curtain');
  const counter = document.getElementById('curtain-counter');
  if (!curtain) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem('winter_editorial_intro_v4') === '1';
  } catch (e) {}

  if (reduceMotion || alreadySeen) {
    curtain.classList.add('is-opening', 'is-done');
    return;
  }

  let closed = false;
  function openCurtain() {
    if (closed) return;
    closed = true;
    try { sessionStorage.setItem('winter_editorial_intro_v4', '1'); } catch (e) {}
    curtain.classList.add('is-opening');
    setTimeout(() => curtain.classList.add('is-done'), 940);
  }

  curtain.addEventListener('click', openCurtain);

  const start = performance.now();
  const dur = 820;
  function step(now) {
    if (closed) return;
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    if (counter) counter.textContent = String(Math.round(eased * 36)).padStart(2, '0');
    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      setTimeout(openCurtain, 140);
    }
  }
  requestAnimationFrame(step);
})();

// Cycle 1 (v4.1): 35mm 相机取景器定制光标引擎（零延迟核心点 + LERP 阻尼环 + 场景感知变形）
(function initWinterCursor() {
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.getElementById('winter-cursor');
  const dot = document.getElementById('winter-cursor-dot');
  const ring = document.getElementById('winter-cursor-ring');
  const label = document.getElementById('winter-cursor-label');
  if (!finePointer || !root || !dot || !ring || !label) return;

  document.documentElement.classList.add('has-custom-cursor');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = reduceMotion ? 1 : 0.18;

  let mx = -120, my = -120;
  let rx = -120, ry = -120;
  let vel = 0;
  let moveAngle = 0;
  let started = false;
  let rafId = null;

  function updateSurfaceTheme(target) {
    if (!target || !target.closest) return;
    const onDark = Boolean(
      target.closest('#darkroom-gallery') ||
      target.closest('#lightbox-modal') ||
      target.closest('.glass-nav.is-darkroom')
    );
    root.classList.toggle('is-dark', onDark);
  }

  function updateCursorContext(target) {
    root.classList.remove('is-pointer', 'is-viewfinder', 'is-text');
    if (!target || !target.closest) return;

    if (target.closest('input, textarea, select')) {
      root.classList.add('is-text');
      return;
    }
    if (target.closest('.gallery-dl-btn')) {
      root.classList.add('is-pointer');
      return;
    }
    if (target.closest('#lightbox-media-frame')) {
      label.textContent = lightboxZoomed ? '1:1' : 'ZOOM';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('.belt-frame-card') || target.closest('.contact-sheet-card')) {
      label.textContent = 'OPEN';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('.hero-stack-card')) {
      const card = target.closest('.hero-stack-card');
      label.textContent = card.dataset.slot === 'front' ? '35MM' : 'FLIP';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#era-cards-grid article') || target.closest('.era-index-row')) {
      label.textContent = 'READ';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#compare-slider-box')) {
      label.textContent = 'DRAG';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#darkroom-trail-canvas')) {
      label.textContent = 'DRAW';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#footer-giant-brand')) {
      label.textContent = '01.01';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('.letter-note-card') && !target.closest('button')) {
      label.textContent = 'NOTE';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#vinyl-toggle-btn')) {
      label.textContent = vinylPlaying ? 'PAUSE' : 'PLAY';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#holo-card')) {
      label.textContent = 'HOLO';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('#btt-ring-btn') || target.closest('#footer-btt-btn')) {
      label.textContent = 'TOP ↑';
      root.classList.add('is-viewfinder');
      return;
    }
    if (target.closest('a, button, [role="button"], .cursor-pointer')) {
      root.classList.add('is-pointer');
    }
  }

  function tick() {
    const dx = mx - rx;
    const dy = my - ry;
    rx += dx * lerp;
    ry += dy * lerp;

    const speed = Math.hypot(dx, dy);
    vel += (speed - vel) * 0.22;
    if (speed > 0.6) {
      moveAngle = Math.atan2(dy, dx);
    }

    const lockShape = reduceMotion || root.classList.contains('is-viewfinder') || root.classList.contains('is-pointer');
    const stretch = lockShape ? 0 : Math.min(vel * 0.012, 0.34);
    const sx = 1 + stretch;
    const sy = 1 - stretch * 0.46;

    ring.style.setProperty('--rx', `${rx.toFixed(1)}px`);
    ring.style.setProperty('--ry', `${ry.toFixed(1)}px`);
    if (stretch > 0.004) {
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${moveAngle.toFixed(3)}rad) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    } else {
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    mx = e.clientX;
    my = e.clientY;
    if (!started) {
      rx = mx;
      ry = my;
      started = true;
      root.classList.add('is-visible');
      if (!rafId) rafId = requestAnimationFrame(tick);
    }
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
    updateSurfaceTheme(e.target);
    updateCursorContext(e.target);
  }, { passive: true });

  window.addEventListener('mousedown', (e) => {
    root.classList.add('is-down');
    if (!reduceMotion && e.button === 0) {
      const ripple = document.createElement('span');
      ripple.className = 'cursor-shutter-ripple' + (root.classList.contains('is-dark') ? ' is-dark' : '');
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      setTimeout(() => ripple.remove(), 480);
    }
  });
  window.addEventListener('mouseup', () => root.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => root.classList.remove('is-visible'));
  document.addEventListener('mouseenter', () => {
    if (started) root.classList.add('is-visible');
  });
})();

// Cycle 7 (v4.7): Codrops 滚动速度动力学微斜阻尼（字幕条随滚动速度轻盈倾角并回正）
(function initScrollVelocitySkew() {
  const wrap = document.getElementById('marquee-velocity-wrap');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!wrap || reduceMotion) return;

  let lastY = window.scrollY;
  let targetSkew = 0;
  let currentSkew = 0;
  let rafId = null;

  function loop() {
    currentSkew += (targetSkew - currentSkew) * 0.12;
    targetSkew *= 0.86;
    if (Math.abs(currentSkew) < 0.04 && Math.abs(targetSkew) < 0.04) {
      currentSkew = 0;
      wrap.style.transform = '';
      rafId = null;
      return;
    }
    wrap.style.transform = `skewX(${currentSkew.toFixed(2)}deg)`;
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const delta = y - lastY;
    lastY = y;
    targetSkew = Math.max(-5, Math.min(5, -delta * 0.14));
    if (!rafId) rafId = requestAnimationFrame(loop);
  }, { passive: true });
})();

// Cycle 3 (v4.3): Awwwards 克制磁吸微交互（核心交互按钮轻度跟随鼠标吸附并弹性回位）
(function initMagneticButtons() {
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduceMotion) return;

  const selectors = ['#vinyl-next-btn', '#belt-toggle-btn', '#belt-speed-btn', '#darkroom-view-btn', '#shutter-sfx-btn', '#footer-btt-btn', '#draw-photocard-btn', '#download-ticket-btn'];
  selectors.forEach(sel => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.classList.add('magnetic-el');
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
})();

// Round 5 (olzn/ui-craft): Pointer-tracking spotlight delegation
document.addEventListener('pointermove', (e) => {
  const card = e.target && e.target.closest ? e.target.closest('.craft-spotlight') : null;
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--sx', `${(e.clientX - rect.left).toFixed(1)}px`);
  card.style.setProperty('--sy', `${(e.clientY - rect.top).toFixed(1)}px`);
}, { passive: true });

// Cycle 24 (v4.24): 暗房指针追踪放大灯柔和光池（仅桌面端精细指针生效）
(function initDarkroomEnlargerLamp() {
  const dr = document.getElementById('darkroom-gallery');
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!dr || !finePointer) return;
  dr.addEventListener('pointermove', (e) => {
    const rect = dr.getBoundingClientRect();
    dr.style.setProperty('--dr-mx', `${(e.clientX - rect.left).toFixed(0)}px`);
    dr.style.setProperty('--dr-my', `${(e.clientY - rect.top).toFixed(0)}px`);
    dr.style.setProperty('--dr-lamp-op', '1');
  }, { passive: true });
  dr.addEventListener('pointerleave', () => {
    dr.style.setProperty('--dr-lamp-op', '0');
  });
})();

// Cycle 26 (v4.26): Web Audio API 合成 35mm 机械快门声效（默认静音，开启后在切图与翻卡时触发）
let shutterSfxEnabled = false;
let shutterAudioCtx = null;

function playShutterClick() {
  if (!shutterSfxEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!shutterAudioCtx) shutterAudioCtx = new Ctx();
    if (shutterAudioCtx.state === 'suspended') shutterAudioCtx.resume();
    const t = shutterAudioCtx.currentTime;

    const master = shutterAudioCtx.createGain();
    master.gain.setValueAtTime(0.18, t);
    master.connect(shutterAudioCtx.destination);

    // 第一幕帘金属脆响
    const len = Math.floor(shutterAudioCtx.sampleRate * 0.035);
    const buf = shutterAudioCtx.createBuffer(1, len, shutterAudioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = shutterAudioCtx.createBufferSource();
    noise.buffer = buf;
    const hp = shutterAudioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1400, t);
    const ng = shutterAudioCtx.createGain();
    ng.gain.setValueAtTime(0.28, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
    noise.connect(hp); hp.connect(ng); ng.connect(master);
    noise.start(t); noise.stop(t + 0.035);

    // 机身共鸣低频
    const bodyOsc = shutterAudioCtx.createOscillator();
    const bodyGain = shutterAudioCtx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(175, t);
    bodyOsc.frequency.exponentialRampToValueAtTime(48, t + 0.042);
    bodyGain.gain.setValueAtTime(0.35, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.046);
    bodyOsc.connect(bodyGain); bodyGain.connect(master);
    bodyOsc.start(t); bodyOsc.stop(t + 0.048);

    // 第二幕帘尾音
    const t2 = t + 0.042;
    const cOsc = shutterAudioCtx.createOscillator();
    const cGain = shutterAudioCtx.createGain();
    cOsc.type = 'sine';
    cOsc.frequency.setValueAtTime(860, t2);
    cOsc.frequency.exponentialRampToValueAtTime(220, t2 + 0.024);
    cGain.gain.setValueAtTime(0.22, t2);
    cGain.gain.exponentialRampToValueAtTime(0.001, t2 + 0.028);
    cOsc.connect(cGain); cGain.connect(master);
    cOsc.start(t2); cOsc.stop(t2 + 0.03);
  } catch (e) {}
}

const shutterSfxBtn = document.getElementById('shutter-sfx-btn');
if (shutterSfxBtn) {
  shutterSfxBtn.addEventListener('click', () => {
    shutterSfxEnabled = !shutterSfxEnabled;
    shutterSfxBtn.textContent = shutterSfxEnabled ? '快门音 ON' : '快门音 OFF';
    shutterSfxBtn.classList.toggle('text-ice-200', shutterSfxEnabled);
    shutterSfxBtn.classList.toggle('border-ice-300/60', shutterSfxEnabled);
    shutterSfxBtn.classList.toggle('text-slate-400', !shutterSfxEnabled);
    if (shutterSfxEnabled) {
      playShutterClick();
      showToast('已开启 35mm 机械快门声效');
    } else {
      showToast('已关闭机械快门声效');
    }
  });
}

document.addEventListener('click', (e) => {
  if (!shutterSfxEnabled || !e.target || !e.target.closest) return;
  if (
    e.target.closest('.belt-frame-card') ||
    e.target.closest('.contact-sheet-card') ||
    e.target.closest('.lightbox-thumb') ||
    e.target.closest('.hero-stack-card')
  ) {
    playShutterClick();
  }
});

// Cycle 31 (v4.31): 移动端触控微震动反馈（仅支持 Vibration API 的设备生效，静默降级）
document.addEventListener('click', (e) => {
  if (!navigator.vibrate || !e.target || !e.target.closest) return;
  if (
    e.target.closest('.mobile-glass-nav__link') ||
    e.target.closest('.darkroom-filter-btn') ||
    e.target.closest('#vinyl-toggle-btn') ||
    e.target.closest('#draw-photocard-btn')
  ) {
    try { navigator.vibrate(8); } catch (err) {}
  }
});

// Cycle 32 (v4.32): 全站图片异步解码与丝滑显影淡入优化
function hydrateSmoothImages() {
  document.querySelectorAll('img').forEach((img) => {
    if (!img.hasAttribute('decoding')) img.setAttribute('decoding', 'async');
    if (img.complete && img.naturalWidth > 0) {
      img.classList.remove('img-fade-pending');
      img.classList.add('img-fade-ready');
    } else if (!img.dataset.fadeBound) {
      img.dataset.fadeBound = '1';
      img.classList.add('img-fade-pending');
      const reveal = () => {
        img.classList.remove('img-fade-pending');
        img.classList.add('img-fade-ready');
      };
      img.addEventListener('load', reveal, { once: true });
      img.addEventListener('error', reveal, { once: true });
    }
  });
}

// v5.1: 杂志段落感翻页景深引擎（自由滚动不锁死：新章节顺滑上浮聚焦，上一章微缩退远 + 暗房画幅圆角舒展 + 章节切换轻提示）
(function initChapterPageTurn() {
  const sheets = Array.from(document.querySelectorAll('.chapter-sheet'));
  const banner = document.getElementById('chapter-turn-banner');
  const bannerNum = document.getElementById('chapter-turn-num');
  const bannerTitle = document.getElementById('chapter-turn-title');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!sheets.length || reduceMotion) return;

  let rafPending = false;
  let lastBannerChapter = null;
  let bannerTimer = null;
  let hasScrolledOnce = false;

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function showChapterBanner(sheet) {
    if (!banner || !bannerNum || !bannerTitle || !sheet) return;
    const num = sheet.dataset.chapterNum || '';
    const title = sheet.dataset.chapterTitle || '';
    if (!num || num === lastBannerChapter) return;
    lastBannerChapter = num;
    if (!hasScrolledOnce) return;

    bannerNum.textContent = `CHAPTER ${num}`;
    bannerTitle.textContent = title;
    banner.classList.toggle('is-darkroom', sheet.id === 'darkroom-gallery');
    banner.classList.add('is-shown');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      banner.classList.remove('is-shown');
    }, 1250);
  }

  function updateChapterDepth() {
    rafPending = false;
    const vh = window.innerHeight || 900;
    let currentFocusSheet = null;

    sheets.forEach((sheet, idx) => {
      const rect = sheet.getBoundingClientRect();

      // 判断当前主导章节用于轻提示（不因滚过末章而误退回第 01 章）
      if (rect.top <= vh * 0.42 && rect.bottom > vh * 0.25) {
        currentFocusSheet = sheet;
      }

      // 1. 入场进度：从视口底部 (1.02*vh) 滚动至 0.62*vh 时顺滑上浮聚焦
      let enterT = 1;
      if (idx > 0 && rect.top > vh * 0.62) {
        const raw = 1 - (rect.top - vh * 0.62) / (vh * 0.42);
        enterT = easeOutCubic(clamp01(raw));
      }

      // 2. 离场进度：当章节底部上移越过视口上半区 (0.38*vh -> -0.05*vh) 时柔和微缩退远
      let exitT = 0;
      if (rect.bottom < vh * 0.38) {
        const rawExit = (vh * 0.38 - rect.bottom) / (vh * 0.43);
        exitT = clamp01(rawExit);
      }

      const scale = 1 - (1 - enterT) * 0.028 - exitT * 0.032;
      const translateY = (1 - enterT) * 44 - exitT * 14;
      const opacity = Math.max(0.45, enterT * (1 - exitT * 0.42));
      const blur = (1 - enterT) * 2.6 + exitT * 1.2;

      sheet.style.setProperty('--chap-scale', scale.toFixed(4));
      sheet.style.setProperty('--chap-y', `${translateY.toFixed(1)}px`);
      sheet.style.setProperty('--chap-op', opacity.toFixed(3));
      sheet.style.setProperty('--chap-blur', `${blur.toFixed(2)}px`);

      // 暗房全幅区块：入场/离场时呈现柔和圆角，进入主视野后舒展至全幅铺满
      if (sheet.classList.contains('chapter-sheet--darkroom')) {
        const radius = Math.round(((1 - enterT) + exitT) * 26);
        sheet.style.setProperty('--chap-radius', `${radius}px`);
      }
    });

    showChapterBanner(currentFocusSheet);
  }

  function scheduleUpdate() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateChapterDepth);
    }
  }

  window.addEventListener('scroll', () => {
    hasScrolledOnce = true;
    scheduleUpdate();
  }, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  updateChapterDepth();
})();

// v6.1: 借鉴 YouTube Juxtopposed / Hyperplexed 个人站 — 首尔实时时钟 + Bento 网格邻近边框光晕
(function initSeoulLiveClock() {
  const el = document.getElementById('seoul-live-clock');
  if (!el) return;
  function tickClock() {
    try {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Seoul',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      el.textContent = fmt.format(now);
    } catch (e) {
      el.textContent = '01:01:00';
    }
  }
  tickClock();
  setInterval(tickClock, 1000);
})();

// Hyperplexed 邻近卡片边框光晕追踪（同时更新 Bento 网格内所有卡片的光源坐标）
(function initBentoProximityGlow() {
  const stage = document.querySelector('.bento-grid-stage');
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!stage || !finePointer) return;
  const cards = Array.from(stage.querySelectorAll('.bento-card'));
  stage.addEventListener('pointermove', (e) => {
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--sy', `${(e.clientY - rect.top).toFixed(1)}px`);
    });
  }, { passive: true });
})();

// v6.2: 借鉴 YouTube Hyperplexed 经典等宽字符解码微动效（悬停章节眉标或进入视野时轻盈解码）
(function initHyperplexedScramble() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = Array.from(document.querySelectorAll('[data-scramble]'));
  if (!targets.length || reduceMotion) return;

  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·';

  function runScramble(el) {
    const finalText = el.dataset.scramble || el.textContent.trim();
    if (el._scrambleTimer) clearInterval(el._scrambleTimer);
    let iter = 0;
    el._scrambleTimer = setInterval(() => {
      el.textContent = finalText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '/' || ch === '·' || ch === '&') return ch;
          if (idx < iter) return finalText[idx];
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      iter += 1.6;
      if (iter >= finalText.length) {
        clearInterval(el._scrambleTimer);
        el._scrambleTimer = null;
        el.textContent = finalText;
      }
    }, 24);
  }

  targets.forEach((el) => {
    el.addEventListener('pointerenter', () => runScramble(el));
  });

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runScramble(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    targets.forEach((el) => obs.observe(el));
  }
})();

// v6.3: 借鉴 YouTube Olivier Larose 逐字滚动点亮宣言引擎 + 页脚巨幅排印聚光灯追踪
(function initScrollRevealManifesto() {
  if (window.gsap && window.ScrollTrigger) return;
  const el = document.getElementById('scroll-reveal-manifesto');
  if (!el) return;
  const text = el.textContent.trim();
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chars = Array.from(text);
  el.innerHTML = chars.map((ch) => `<span class="manifesto-char${reduceMotion ? ' is-lit' : ''}">${ch}</span>`).join('');
  if (reduceMotion) return;

  const spans = Array.from(el.querySelectorAll('.manifesto-char'));
  let raf = false;

  function updateLit() {
    raf = false;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    // 当文字从视口下方 88% 滚至上方 32% 时，逐字点亮 0% -> 100%
    const progress = Math.min(1, Math.max(0, (vh * 0.88 - rect.top) / (vh * 0.56 + rect.height * 0.4)));
    const litCount = Math.round(progress * spans.length);
    for (let i = 0; i < spans.length; i++) {
      spans[i].classList.toggle('is-lit', i < litCount);
    }
  }

  window.addEventListener('scroll', () => {
    if (!raf) {
      raf = true;
      requestAnimationFrame(updateLit);
    }
  }, { passive: true });
  updateLit();
})();

(function initFooterGiantSpotlight() {
  const wrap = document.getElementById('footer-giant-brand');
  const word = wrap && wrap.querySelector('.footer-giant-word');
  if (!wrap || !word) return;
  wrap.addEventListener('pointermove', (e) => {
    const rect = word.getBoundingClientRect();
    word.style.setProperty('--fx', `${(e.clientX - rect.left).toFixed(0)}px`);
    word.style.setProperty('--fy', `${(e.clientY - rect.top).toFixed(0)}px`);
  }, { passive: true });
})();

// v6.5: 借鉴 YouTube 个人站实时微件 — 金冬天 01.01 生日倒计时徽章（按首尔时区实时计算）
(function initWinterBirthdayBadge() {
  const badge = document.getElementById('winter-bday-badge');
  if (!badge) return;
  try {
    const now = new Date();
    const kstStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now);
    const [y, m, d] = kstStr.split('-').map(Number);
    if (m === 1 && d === 1) {
      badge.textContent = '★ HAPPY WINTER DAY';
      return;
    }
    const todayUtc = Date.UTC(y, m - 1, d);
    const nextBdayUtc = Date.UTC(y + 1, 0, 1);
    const diffDays = Math.max(1, Math.round((nextBdayUtc - todayUtc) / 86400000));
    badge.textContent = `D-${diffDays} TO 01.01 ★`;
  } catch (e) {
    badge.textContent = '01.01 WINTER DAY';
  }
})();

// v6.7: 借鉴 YouTube Awwwards 丝滑 0fr → 1fr 纸媒问答手风琴交互
(function initWinterAccordion() {
  const wrap = document.getElementById('winter-accordion');
  if (!wrap) return;
  const items = Array.from(wrap.querySelectorAll('.acc-item'));
  items.forEach((item) => {
    const btn = item.querySelector('.acc-trigger');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        const ob = other.querySelector('.acc-trigger');
        if (ob) ob.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();

// v6.8: 借鉴 YouTube Codegrid (bridget.pictures) 35mm 鼠标光影拖尾暗房画布引擎
(function initDarkroomPhotoTrail() {
  const trailBtn = document.getElementById('darkroom-trail-btn');
  const trailStage = document.getElementById('darkroom-trail-stage');
  const trailCanvas = document.getElementById('darkroom-trail-canvas');
  const viewBtn = document.getElementById('darkroom-view-btn');
  const beltEl = document.getElementById('gallery-grid');
  const sheetEl = document.getElementById('darkroom-contact-sheet');
  const speedBtn = document.getElementById('belt-speed-btn');
  const toggleBtn = document.getElementById('belt-toggle-btn');
  const drSection = document.getElementById('darkroom-gallery');
  const modeLabel = document.getElementById('darkroom-mode-label');
  const modeHint = document.getElementById('darkroom-mode-hint');
  if (!trailBtn || !trailStage || !trailCanvas) return;

  let trailActive = false;
  let lastX = -999, lastY = -999;
  let cursorSeq = 0;
  let lastSpawnedGlobalIdx = 0;

  function setTrailMode(on) {
    trailActive = on;
    trailStage.classList.toggle('hidden', !on);
    trailBtn.classList.toggle('bg-sky-300/20', on);
    trailBtn.classList.toggle('border-sky-300/60', on);
    trailBtn.textContent = on ? '退出拖尾' : '光影拖尾';

    if (on) {
      if (typeof window.exitDarkroomCompareMode === 'function') window.exitDarkroomCompareMode(true);
      if (beltEl) beltEl.classList.add('hidden');
      if (sheetEl) sheetEl.classList.add('hidden');
      if (speedBtn) speedBtn.classList.add('hidden');
      if (toggleBtn) toggleBtn.classList.add('hidden');
      if (drSection) drSection.classList.add('is-sprockets-paused');
      if (modeLabel) modeLabel.textContent = 'CODEGRID TRAIL MODE // INTERACTIVE 35MM CANVAS';
      if (modeHint) modeHint.textContent = 'MOVE CURSOR TO DEVELOP · CLICK TO OPEN FRAME';
      showToast('已进入 35mm 光影拖尾暗房画布');
    } else {
      const isSheet = typeof darkroomViewMode !== 'undefined' && darkroomViewMode === 'sheet';
      if (beltEl) beltEl.classList.toggle('hidden', isSheet);
      if (sheetEl) sheetEl.classList.toggle('hidden', !isSheet);
      if (speedBtn) speedBtn.classList.toggle('hidden', isSheet);
      if (toggleBtn) toggleBtn.classList.toggle('hidden', isSheet);
      if (drSection) drSection.classList.toggle('is-sprockets-paused', isSheet || beltPaused);
      if (modeLabel) {
        modeLabel.textContent = isSheet
          ? 'LIGHT TABLE PROOF SHEET // 20 FRAMES OVERVIEW'
          : 'CONTACT ROLL 01 // CONCERT & BACKSTAGE ARCHIVE';
      }
      if (modeHint) {
        modeHint.textContent = isSheet
          ? '35MM PROOF GRID · CLICK ANY FRAME TO INSPECT OR DOWNLOAD'
          : 'HOVER TO PAUSE · CLICK FRAME TO OPEN WINDOW';
      }
    }
  }

  trailBtn.addEventListener('click', () => setTrailMode(!trailActive));
  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      if (trailActive) setTrailMode(false);
    });
  }

  function spawnTrailCard(x, y) {
    const pool = typeof getFilteredDarkroomEntries === 'function' ? getFilteredDarkroomEntries() : [];
    if (!pool.length) return;
    const entry = pool[cursorSeq % pool.length];
    cursorSeq++;
    lastSpawnedGlobalIdx = entry.idx;

    const imgUrl = IMAGE_CONFIG.gallery[entry.idx] || FALLBACK_SVG;
    const rot = ((Math.random() - 0.5) * 16).toFixed(1);
    const card = document.createElement('div');
    card.className = 'trail-photo-card';
    card.style.left = `${x.toFixed(0)}px`;
    card.style.top = `${y.toFixed(0)}px`;
    card.style.setProperty('--tr-rot', `${rot}deg`);
    card.innerHTML = `
      <div class="w-full h-full rounded-lg overflow-hidden bg-midnight-900">
        <img src="${imgUrl}" alt="${entry.meta.cn}" style="${entry.meta.pos ? `object-position:${entry.meta.pos};` : ''}" class="w-full h-full object-cover object-top" />
      </div>
      <div class="mt-1 font-mono text-[8.5px] tracking-[0.16em] text-slate-500 text-center truncate">
        NO.${padTwo(entry.idx + 1)}A · ${entry.meta.cn}
      </div>
    `;
    trailCanvas.appendChild(card);

    // 限制画布内同时存在的拖尾帧数，保证 120fps 流畅
    const allCards = trailCanvas.querySelectorAll('.trail-photo-card');
    if (allCards.length > 12) allCards[0].remove();

    requestAnimationFrame(() => card.classList.add('is-in'));
    setTimeout(() => {
      card.classList.remove('is-in');
      card.classList.add('is-out');
      setTimeout(() => card.remove(), 440);
    }, 1550);
  }

  trailCanvas.addEventListener('pointermove', (e) => {
    if (!trailActive) return;
    const rect = trailCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (Math.hypot(x - lastX, y - lastY) >= 74) {
      lastX = x;
      lastY = y;
      spawnTrailCard(x, y);
    }
  }, { passive: true });

  trailCanvas.addEventListener('click', () => {
    if (!trailActive) return;
    openLightbox(lastSpawnedGlobalIdx);
  });
})();

// v6.9: 借鉴 YouTube 创意个人站彩蛋 — 点击 ★ / 倒计时徽章或键盘键入 "0101" 触发初雪星光漫天彩蛋
let celebrationCooldown = 0;
function triggerWinterCelebration() {
  const now = Date.now();
  if (now - celebrationCooldown < 2400) return;
  celebrationCooldown = now;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  showToast('★ 01.01 · 祝金冬天在每一季初雪里永远清澈闪耀！');
  if (reduceMotion) return;

  const symbols = ['★', '✦', '❄', '✧', '·'];
  const colors = ['#38BDF8', '#7DD3FC', '#FFFFFF', '#0284C7', '#BAE6FD'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('span');
    p.className = 'winter-star-confetti';
    p.textContent = symbols[i % symbols.length];
    p.style.left = `${(Math.random() * 100).toFixed(1)}vw`;
    p.style.fontSize = `${(10 + Math.random() * 14).toFixed(0)}px`;
    p.style.color = colors[i % colors.length];
    p.style.textShadow = '0 0 10px rgba(125, 211, 252, 0.75)';
    p.style.setProperty('--fall-dur', `${(2.4 + Math.random() * 1.9).toFixed(2)}s`);
    p.style.setProperty('--fall-dx', `${((Math.random() - 0.5) * 140).toFixed(0)}px`);
    p.style.setProperty('--fall-rot', `${((Math.random() - 0.5) * 520).toFixed(0)}deg`);
    p.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 4800);
  }
}

(function initSecret0101Code() {
  let buf = '';
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (/^\d$/.test(e.key)) {
      buf = (buf + e.key).slice(-4);
      if (buf === '0101') {
        buf = '';
        triggerWinterCelebration();
      }
    }
  });
})();

// 编年史卡片轻柔 3D 悬停微倾（桌面端精细指针）
(function initEraCardSubtleTilt() {
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grid = document.getElementById('era-cards-grid');
  if (!finePointer || reduceMotion || !grid) return;

  grid.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.era-card-item');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) translateY(-6px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg)`;
  }, { passive: true });

  grid.addEventListener('pointerout', (e) => {
    const card = e.target.closest('.era-card-item');
    if (card && !card.contains(e.relatedTarget)) {
      card.style.transform = '';
    }
  });
})();

// v6.12: 借鉴 YouTube 摄影个人站滚动计数档案统计条（进入视野时 0 -> 目标值丝滑递增）
(function initArchiveStatsCounter() {
  const bar = document.getElementById('archive-stats-bar');
  if (!bar) return;
  const nums = Array.from(bar.querySelectorAll('.stat-count'));
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!nums.length || reduceMotion || !('IntersectionObserver' in window)) return;

  let ran = false;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !ran) {
        ran = true;
        obs.disconnect();
        const start = performance.now();
        const dur = 950;
        function tick(now) {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          nums.forEach((el) => {
            const target = Number(el.dataset.target || 0);
            const pad = Number(el.dataset.pad || 0);
            const val = Math.round(eased * target);
            el.textContent = pad > 0 ? String(val).padStart(pad, '0') : String(val);
          });
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
    });
  }, { threshold: 0.35 });
  obs.observe(bar);
})();

// v8.2: 冬日来信群聊（15 条精选群聊消息 + 自动缓慢滚动 + 悬停/滚轮暂停 + 本地实时发送）
(function initWinterLetterWall() {
  const grid = document.getElementById('letter-wall-grid');
  const viewport = document.getElementById('winter-chat-viewport');
  const form = document.getElementById('letter-wall-form');
  const authorInput = document.getElementById('letter-author-input');
  const textInput = document.getElementById('letter-text-input');
  const scrollToggleBtn = document.getElementById('chat-scroll-toggle');
  if (!grid || !viewport) return;

  const STORAGE_KEY = 'winter_35mm_groupchat_v1';
  const AVATAR_TONES = [
    'bg-sky-100 text-sky-900',
    'bg-slate-800 text-white',
    'bg-indigo-100 text-indigo-900',
    'bg-amber-100 text-amber-900',
    'bg-rose-100 text-rose-900',
    'bg-emerald-100 text-emerald-900'
  ];

  const DEFAULT_LETTERS = [
    { id: 'c01', author: '初雪邮差', time: '20:01', text: '每次听《Spark》的清亮高音，都像在零度以下的冬夜抬头看见一整片银河。', likes: 0, avatarIdx: 0 },
    { id: 'c02', author: 'MY · 釜山海风', time: '20:03', text: '从 Savage 一刀切黑短发一路追到 Whiplash，你的每一次回归都在刷新舞台审美上限。', likes: 0, avatarIdx: 1 },
    { id: 'c03', author: '胶片显影员', time: '20:06', text: '台上锋芒毕露、台下笑眼弯弯的反差感，大概就是金冬天最让人心动的魔法吧。', likes: 0, avatarIdx: 2 },
    { id: 'c04', author: 'Drama 红发拥护者', time: '20:09', text: '红发年末直拍真的可以循环一百遍，眼神掌控力完全是银幕级！', likes: 0, avatarIdx: 4 },
    { id: 'c05', author: 'SYNK 现场前排', time: '20:12', text: '在巡演现场听见《Spark》前奏响起的那一秒，整片灯海都安静下来了。', likes: 0, avatarIdx: 0 },
    { id: 'c06', author: '栗棕初夏', time: '20:15', text: 'Spicy 时期的栗棕短发太明媚了，看一次直拍心情就会变好一整天。', likes: 0, avatarIdx: 3 },
    { id: 'c07', author: '高音切片收藏家', time: '20:18', text: 'Armageddon 桥梁段那一记清澈又带金属感的高音，每次听都会起鸡皮疙瘩。', likes: 0, avatarIdx: 1 },
    { id: 'c08', author: '冬日热可可', time: '20:22', text: 'Winter is always the warmest season. 愿你永远自由、明朗、闪闪发光。', likes: 0, avatarIdx: 5 },
    { id: 'c09', author: '0101 纪念日', time: '20:25', text: '生在新年第一天的女孩，把每年第一场初雪的好运都带给我们吧。', likes: 0, avatarIdx: 2 },
    { id: 'c10', author: '黑短发白月光', time: '20:29', text: 'Savage 舞台的精准卡点到现在看依然惊艳，四代清冷美学天花板。', likes: 0, avatarIdx: 1 },
    { id: 'c11', author: 'Supernova 星尘', time: '20:33', text: '精灵金发配冷白灯光，Supernova 每一帧截图都可以直接拿去洗 35mm 胶片！', likes: 0, avatarIdx: 3 },
    { id: 'c12', author: 'Whiplash 节拍控', time: '20:37', text: '极简冷银造型和干脆利落的肩颈线条，Whiplash 的冷冽气场太绝了。', likes: 0, avatarIdx: 0 },
    { id: 'c13', author: 'Lucid Dream 晚安', time: '20:41', text: '睡前必听《Lucid Dream》，金冬天的气声温柔得像把冬夜裹进毛毯里。', likes: 0, avatarIdx: 2 },
    { id: 'c14', author: '星河巡演前排', time: '20:45', text: '希望金冬天在每一个巡演夜晚都健康快乐，我们会在下一场灯海里再次重逢。', likes: 0, avatarIdx: 4 },
    { id: 'c15', author: '小狗系守护者', time: '20:50', text: '无论舞台多大、走得多远，记得按时吃饭好好休息，MY 会一直陪你走下去。', likes: 0, avatarIdx: 5 }
  ];

  function loadLetters() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) {}
    return DEFAULT_LETTERS.slice();
  }

  let letters = loadLetters();
  let autoScrollEnabled = true;
  let userInteracting = false;
  let resumeTimer = null;

  function saveLetters() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(letters.slice(-30))); } catch (e) {}
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderLetters(highlightId) {
    const countEl = document.getElementById('letter-wall-count');
    if (countEl) {
      countEl.textContent = `${letters.length} 条留言`;
    }
    grid.innerHTML = letters.map((item, idx) => {
      const isMe = Boolean(item.me || String(item.id || '').startsWith('u-'));
      const isNew = item.id === highlightId ? ' chat-msg-new' : '';
      const initial = (item.author || '冬').trim().charAt(0).toUpperCase();
      const toneCls = AVATAR_TONES[(item.avatarIdx !== undefined ? item.avatarIdx : idx) % AVATAR_TONES.length];
      const likedCls = item.liked
        ? 'text-sky-600'
        : 'text-slate-400 hover:text-sky-600';

      if (isMe) {
        return `
          <div class="flex items-start justify-end gap-2.5${isNew}">
            <div class="max-w-[82%] sm:max-w-[72%] flex flex-col items-end">
              <div class="flex items-center gap-2 mb-1">
                <span class="font-mono text-[10px] text-slate-400">${escapeHTML(item.time || '刚刚')}</span>
                <span class="font-sans text-[11px] font-medium text-slate-600">${escapeHTML(item.author)}</span>
              </div>
              <div class="chat-bubble-out bg-[#0F172A] text-white px-4 py-2.5 text-[13px] font-sans leading-relaxed">
                ${escapeHTML(item.text)}
              </div>
              <div class="mt-1 flex items-center gap-2.5">
                <button type="button" data-like-id="${item.id}" class="letter-like-btn inline-flex items-center gap-1 font-mono text-[10px] transition-colors cursor-pointer ${likedCls}">
                  <span>${item.liked ? '♥' : '♡'}</span>
                  ${item.likes > 0 ? `<span class="tabular-nums">${item.likes}</span>` : ''}
                </button>
                <button type="button" data-del-id="${item.id}" class="letter-del-btn font-mono text-[10px] text-slate-400 hover:text-rose-500 transition-colors cursor-pointer">撤回</button>
              </div>
            </div>
            <div class="w-8 h-8 rounded-full bg-sky-600 text-white font-sans text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
              ${escapeHTML(initial)}
            </div>
          </div>
        `;
      }

      return `
        <div class="flex items-start gap-2.5${isNew}">
          <div class="w-8 h-8 rounded-full ${toneCls} font-sans text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
            ${escapeHTML(initial)}
          </div>
          <div class="max-w-[82%] sm:max-w-[72%] flex flex-col items-start">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-sans text-[11px] font-medium text-slate-600">${escapeHTML(item.author)}</span>
              <span class="font-mono text-[10px] text-slate-400">${escapeHTML(item.time || '20:00')}</span>
            </div>
            <div class="chat-bubble-in bg-white border border-slate-900/8 text-[#1E293B] px-4 py-2.5 text-[13px] font-sans leading-relaxed">
              ${escapeHTML(item.text)}
            </div>
            <div class="mt-1 pl-1">
              <button type="button" data-like-id="${item.id}" class="letter-like-btn inline-flex items-center gap-1 font-mono text-[10px] transition-colors cursor-pointer ${likedCls}" aria-label="点赞">
                <span>${item.liked ? '♥' : '♡'}</span>
                ${item.likes > 0 ? `<span class="tabular-nums">${item.likes}</span>` : ''}
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  grid.addEventListener('click', (e) => {
    const delBtn = e.target.closest('.letter-del-btn');
    if (delBtn) {
      const id = delBtn.dataset.delId;
      letters = letters.filter((x) => x.id !== id);
      saveLetters();
      renderLetters(null);
      showToast('已撤回该条消息');
      return;
    }
    const btn = e.target.closest('.letter-like-btn');
    if (!btn) return;
    const id = btn.dataset.likeId;
    const found = letters.find((x) => x.id === id);
    if (!found) return;
    found.liked = !found.liked;
    found.likes = Math.max(0, (found.likes || 0) + (found.liked ? 1 : -1));
    if (found.liked && typeof spawnHeartBurst === 'function') spawnHeartBurst(btn);
    saveLetters();
    renderLetters(null);
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = textInput ? textInput.value.trim() : '';
      if (!text) return;
      const author = (authorInput && authorInput.value.trim()) || '我 · MY';
      const now = new Date();
      const timeStr = `${padTwo(now.getHours())}:${padTwo(now.getMinutes())}`;
      const newNote = {
        id: `u-${Date.now()}`,
        author,
        time: timeStr,
        text,
        likes: 0,
        me: true
      };
      letters.push(newNote);
      saveLetters();
      renderLetters(newNote.id);
      if (textInput) textInput.value = '';
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
      showToast('消息已发送至冬日来信群');
    });
  }

  // 群聊自动平滑滚动（悬停或手动滚轮时自动暂停，到达底部后平滑回到顶部循环）
  viewport.addEventListener('pointerenter', () => { userInteracting = true; });
  viewport.addEventListener('pointerleave', () => { userInteracting = false; });
  viewport.addEventListener('wheel', () => {
    userInteracting = true;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { userInteracting = false; }, 2200);
  }, { passive: true });
  viewport.addEventListener('touchstart', () => { userInteracting = true; }, { passive: true });
  viewport.addEventListener('touchend', () => {
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => { userInteracting = false; }, 2200);
  }, { passive: true });

  if (scrollToggleBtn) {
    scrollToggleBtn.addEventListener('click', () => {
      autoScrollEnabled = !autoScrollEnabled;
      scrollToggleBtn.textContent = autoScrollEnabled ? '暂停滚动' : '继续滚动';
    });
  }

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let scrollAccum = 0;
  function stepChatScroll() {
    if (autoScrollEnabled && !userInteracting && !reduceMotion) {
      const maxScroll = viewport.scrollHeight - viewport.clientHeight;
      if (maxScroll > 20) {
        scrollAccum += 0.45;
        if (scrollAccum >= 1) {
          const px = Math.floor(scrollAccum);
          scrollAccum -= px;
          if (viewport.scrollTop + px >= maxScroll - 1) {
            viewport.scrollTop = 0;
          } else {
            viewport.scrollTop += px;
          }
        }
      }
    }
    requestAnimationFrame(stepChatScroll);
  }

  renderLetters(null);
  requestAnimationFrame(stepChatScroll);
})();

// v6.16: 借鉴 YouTube 个人站氛围自定义 — 飘雪模式切换（轻雪 / 纷飞 / 静谧）
let snowAtmosphereIdx = 0;
const SNOW_ATMOSPHERES = [
  { label: '轻雪', opacity: '1', filter: 'none', toast: '飘雪氛围：轻雪（默认）' },
  { label: '纷飞', opacity: '1', filter: 'brightness(1.18) drop-shadow(0 0 4px rgba(255,255,255,0.65))', toast: '飘雪氛围：星雪纷飞 ❄' },
  { label: '静谧', opacity: '0', filter: 'none', toast: '飘雪氛围：静谧纯享（已隐藏雪花）' }
];
function cycleSnowAtmosphere() {
  snowAtmosphereIdx = (snowAtmosphereIdx + 1) % SNOW_ATMOSPHERES.length;
  const mode = SNOW_ATMOSPHERES[snowAtmosphereIdx];
  const canvas = document.getElementById('snow-bokeh-canvas');
  const label = document.getElementById('snow-mode-label');
  if (canvas) {
    canvas.style.transition = 'opacity 520ms ease, filter 520ms ease';
    canvas.style.opacity = mode.opacity;
    canvas.style.filter = mode.filter;
  }
  if (label) label.textContent = mode.label;
  showToast(mode.toast);
}

// v6.18: 移动端底部毛玻璃导航智能滚隐（下滑释放视野，上滑瞬间回归拇指区）
(function initSmartMobileNav() {
  const nav = document.getElementById('mobile-glass-nav');
  if (!nav) return;
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    if (window.innerWidth >= 768) {
      nav.classList.remove('is-tucked');
      return;
    }
    const y = window.scrollY;
    const nearBottom = (window.innerHeight + y) >= (document.documentElement.scrollHeight - 120);
    if (y < 180 || nearBottom || y < lastY - 6) {
      nav.classList.remove('is-tucked');
    } else if (y > lastY + 14 && y > 260) {
      nav.classList.add('is-tucked');
    }
    lastY = y;
  }, { passive: true });
})();

// v6.21: 借鉴 YouTube Awwwards 摄影站 35mm 原片 vs 暗房显影交互对比滑杆
(function initDarkroomCompareSlider() {
  const compareBtn = document.getElementById('darkroom-compare-btn');
  const compareStage = document.getElementById('darkroom-compare-stage');
  const sliderBox = document.getElementById('compare-slider-box');
  const rawImg = document.getElementById('compare-img-raw');
  const gradedImg = document.getElementById('compare-img-graded');
  const captionEl = document.getElementById('compare-frame-caption');
  const gradeBadge = document.getElementById('compare-grade-badge');
  const prevBtn = document.getElementById('compare-prev-btn');
  const nextBtn = document.getElementById('compare-next-btn');
  const openLbBtn = document.getElementById('compare-open-lightbox-btn');
  const viewBtn = document.getElementById('darkroom-view-btn');
  const trailBtn = document.getElementById('darkroom-trail-btn');
  const trailStage = document.getElementById('darkroom-trail-stage');
  const beltEl = document.getElementById('gallery-grid');
  const sheetEl = document.getElementById('darkroom-contact-sheet');
  const speedBtn = document.getElementById('belt-speed-btn');
  const toggleBtn = document.getElementById('belt-toggle-btn');
  const drSection = document.getElementById('darkroom-gallery');
  const modeLabel = document.getElementById('darkroom-mode-label');
  const modeHint = document.getElementById('darkroom-mode-hint');
  if (!compareBtn || !compareStage || !sliderBox || !rawImg || !gradedImg) return;

  let compareActive = false;
  let compareIdx = 0;
  let currentGrade = 'fuji';
  let splitPct = 52;
  let dragging = false;
  let hasPlayedIntro = false;
  const splitHud = document.getElementById('compare-split-hud');

  const GRADE_META = {
    fuji: { cls: 'darkroom-compare-fuji', label: 'FUJI COLD 400' },
    grain: { cls: 'darkroom-compare-grain', label: 'KODAK TRI-X GRAIN' },
    polaroid: { cls: 'darkroom-compare-polaroid', label: 'POLAROID 600' }
  };

  function syncCompareFrame() {
    if (!GALLERY_META.length) return;
    const item = GALLERY_META[compareIdx];
    const url = (IMAGE_CONFIG.gallery && IMAGE_CONFIG.gallery[compareIdx]) || FALLBACK_SVG;
    rawImg.src = url;
    gradedImg.src = url;
    rawImg.style.objectPosition = item.pos || 'center 20%';
    gradedImg.style.objectPosition = item.pos || 'center 20%';
    if (captionEl) {
      captionEl.textContent = `FRAME ${padTwo(compareIdx + 1)} / ${padTwo(GALLERY_META.length)} · ${item.cn || item.title}`;
    }
  }

  function setGrade(grade) {
    if (!GRADE_META[grade]) return;
    currentGrade = grade;
    gradedImg.classList.remove('darkroom-compare-fuji', 'darkroom-compare-grain', 'darkroom-compare-polaroid');
    gradedImg.classList.add(GRADE_META[grade].cls);
    if (gradeBadge) gradeBadge.textContent = GRADE_META[grade].label;
    document.querySelectorAll('.compare-grade-btn').forEach((b) => {
      const active = b.dataset.compareGrade === grade;
      b.classList.toggle('bg-ice-300/20', active);
      b.classList.toggle('border-ice-300/60', active);
      b.classList.toggle('text-ice-100', active);
      b.classList.toggle('bg-midnight-900/80', !active);
      b.classList.toggle('border-slate-700/70', !active);
      b.classList.toggle('text-slate-300', !active);
    });
  }

  function updateSplit(pct) {
    splitPct = Math.max(5, Math.min(95, pct));
    sliderBox.style.setProperty('--split', `${splitPct.toFixed(1)}%`);
    sliderBox.setAttribute('aria-valuenow', String(Math.round(splitPct)));
    if (splitHud) splitHud.textContent = `${Math.round(splitPct)}%`;
  }

  function setCompareMode(on, silent) {
    compareActive = on;
    compareStage.classList.toggle('hidden', !on);
    compareBtn.classList.toggle('bg-emerald-300/20', on);
    compareBtn.classList.toggle('border-emerald-300/60', on);
    compareBtn.textContent = on ? '退出对比' : '显影对比';

    if (on) {
      if (trailStage && !trailStage.classList.contains('hidden') && trailBtn) {
        trailStage.classList.add('hidden');
        trailBtn.classList.remove('bg-sky-300/20', 'border-sky-300/60');
        trailBtn.textContent = '光影拖尾 ✦';
      }
      if (beltEl) beltEl.classList.add('hidden');
      if (sheetEl) sheetEl.classList.add('hidden');
      if (speedBtn) speedBtn.classList.add('hidden');
      if (toggleBtn) toggleBtn.classList.add('hidden');
      if (drSection) drSection.classList.add('is-sprockets-paused');
      if (modeLabel) modeLabel.textContent = 'FILM GRADING LAB // BEFORE & AFTER SLIDER';
      if (modeHint) modeHint.textContent = 'DRAG HANDLE TO COMPARE RAW VS FILM GRADE';
      syncCompareFrame();
      setGrade(currentGrade);
      if (!hasPlayedIntro) {
        hasPlayedIntro = true;
        sliderBox.classList.add('is-animating');
        setTimeout(() => updateSplit(36), 120);
        setTimeout(() => updateSplit(62), 620);
        setTimeout(() => {
          updateSplit(50);
          setTimeout(() => sliderBox.classList.remove('is-animating'), 560);
        }, 1140);
      }
      if (!silent) showToast('已开启 35mm 原片 vs 暗房显影对比滑杆');
    } else if (!silent) {
      const isSheet = typeof darkroomViewMode !== 'undefined' && darkroomViewMode === 'sheet';
      if (beltEl) beltEl.classList.toggle('hidden', isSheet);
      if (sheetEl) sheetEl.classList.toggle('hidden', !isSheet);
      if (speedBtn) speedBtn.classList.toggle('hidden', isSheet);
      if (toggleBtn) toggleBtn.classList.toggle('hidden', isSheet);
      if (drSection) drSection.classList.toggle('is-sprockets-paused', isSheet || beltPaused);
      if (modeLabel) {
        modeLabel.textContent = isSheet
          ? 'LIGHT TABLE PROOF SHEET // 20 FRAMES OVERVIEW'
          : 'CONTACT ROLL 01 // CONCERT & BACKSTAGE ARCHIVE';
      }
      if (modeHint) {
        modeHint.textContent = isSheet
          ? 'CLICK ANY CONTACT FRAME TO OPEN FULLSCREEN'
          : 'HOVER TO PAUSE · CLICK FRAME TO OPEN WINDOW';
      }
    }
  }

  window.exitDarkroomCompareMode = (silent) => {
    if (compareActive) setCompareMode(false, silent);
  };

  compareBtn.addEventListener('click', () => setCompareMode(!compareActive, false));
  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      if (compareActive) setCompareMode(false, true);
    });
  }
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      compareIdx = (compareIdx - 1 + GALLERY_META.length) % GALLERY_META.length;
      syncCompareFrame();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      compareIdx = (compareIdx + 1) % GALLERY_META.length;
      syncCompareFrame();
    });
  }
  if (openLbBtn) {
    openLbBtn.addEventListener('click', () => openLightbox(compareIdx));
  }
  document.querySelectorAll('.compare-grade-btn').forEach((btn) => {
    btn.addEventListener('click', () => setGrade(btn.dataset.compareGrade));
  });

  function updateFromClientX(clientX) {
    const rect = sliderBox.getBoundingClientRect();
    if (!rect.width) return;
    updateSplit(((clientX - rect.left) / rect.width) * 100);
  }

  sliderBox.addEventListener('pointerdown', (e) => {
    dragging = true;
    sliderBox.classList.remove('is-animating');
    sliderBox.classList.add('is-dragging');
    if (sliderBox.setPointerCapture) {
      try { sliderBox.setPointerCapture(e.pointerId); } catch (err) {}
    }
    updateFromClientX(e.clientX);
  });
  sliderBox.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });
  const stopDrag = () => {
    dragging = false;
    sliderBox.classList.remove('is-dragging');
  };
  sliderBox.addEventListener('pointerup', stopDrag);
  sliderBox.addEventListener('pointercancel', stopDrag);

  sliderBox.addEventListener('keydown', (e) => {
    if (e.shiftKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      compareIdx = (compareIdx - 1 + GALLERY_META.length) % GALLERY_META.length;
      syncCompareFrame();
    } else if (e.shiftKey && e.key === 'ArrowRight') {
      e.preventDefault();
      compareIdx = (compareIdx + 1) % GALLERY_META.length;
      syncCompareFrame();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateSplit(splitPct - 4);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateSplit(splitPct + 4);
    }
  });
  sliderBox.addEventListener('dblclick', () => {
    updateSplit(50);
    showToast('显影对比滑杆已归中 (50%)');
  });
})();

// v6.22: 借鉴 YouTube 交互黑胶唱片架 — 5 首单曲快捷切换胶囊轨
function renderVinylShelfStrip() {
  const strip = document.getElementById('vinyl-shelf-strip');
  if (!strip || !Array.isArray(VINYL_TRACKS)) return;
  const shortLabels = ['01 SPARK', '02 SUPERNOVA', '03 DRAMA', '04 WHIPLASH', '05 SPICY'];
  strip.innerHTML = VINYL_TRACKS.map((t, idx) => {
    const active = idx === vinylIndex;
    const dotColor = t.aura || '#38BDF8';
    return `
      <button
        type="button"
        role="tab"
        aria-selected="${active ? 'true' : 'false'}"
        onclick="selectVinylShelfTrack(${idx})"
        class="vinyl-shelf-pill${active ? ' is-active' : ''}"
      >
        <span class="vinyl-shelf-dot" style="background:${dotColor};"></span>
        <span>${shortLabels[idx] || t.title}</span>
      </button>
    `;
  }).join('');
}

function selectVinylShelfTrack(idx) {
  if (idx < 0 || idx >= VINYL_TRACKS.length) return;
  vinylIndex = idx;
  playCurrentTrack();
  showToast(`黑胶唱针已落入：${VINYL_TRACKS[idx].title}`);
}

// v6.23: 借鉴 YouTube Awwwards 封面画框滚动景深微视差（轻盈上浮，尊重减弱动态偏好）
(function initHeroCoverParallax() {
  if (window.gsap && window.ScrollTrigger) return;
  const stage = document.getElementById('hero-photo-stage');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!stage || reduceMotion) return;
  let raf = false;
  function updateParallax() {
    raf = false;
    if (window.innerWidth < 1024) {
      stage.style.transform = '';
      return;
    }
    const y = Math.min(720, Math.max(0, window.scrollY));
    const offset = -(y * 0.055);
    stage.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  }
  window.addEventListener('scroll', () => {
    if (!raf) {
      raf = true;
      requestAnimationFrame(updateParallax);
    }
  }, { passive: true });
})();

function copyArchiveShareUrl() {
  const cleanUrl = window.location.origin + window.location.pathname;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cleanUrl).then(() => {
      showToast('已复制冬日 35mm 档案分享链接 ✦');
    }).catch(() => {
      showToast('档案地址：' + cleanUrl);
    });
  } else {
    showToast('档案地址：' + cleanUrl);
  }
}

// v6.25: 全屏灯箱实时 35mm 显影滤镜切换（支持快捷键 F）
let lightboxFilterIdx = 0;
const LIGHTBOX_FILTERS = [
  { label: '滤镜：原片', css: 'none', toast: '灯箱显影：雪日原片' },
  { label: '滤镜：富士冷调', css: 'contrast(1.1) saturate(0.86) hue-rotate(-10deg) brightness(0.97)', toast: '灯箱显影：富士冷调 400' },
  { label: '滤镜：胶片颗粒', css: 'contrast(1.22) saturate(0.65) sepia(0.12) brightness(0.95)', toast: '灯箱显影：柯达颗粒质感' },
  { label: '滤镜：拍立得', css: 'contrast(1.06) saturate(0.88) sepia(0.24) brightness(1.02)', toast: '灯箱显影：复古拍立得' }
];
function cycleLightboxFilter() {
  lightboxFilterIdx = (lightboxFilterIdx + 1) % LIGHTBOX_FILTERS.length;
  const preset = LIGHTBOX_FILTERS[lightboxFilterIdx];
  const img = document.getElementById('lightbox-img');
  const lbl = document.getElementById('lightbox-filter-label');
  if (img) {
    img.style.transition = 'filter 320ms ease';
    img.style.filter = preset.css;
  }
  if (lbl) lbl.textContent = preset.label;
  showToast(preset.toast);
}

function fillLetterQuickPrompt(text) {
  const input = document.getElementById('letter-text-input');
  if (!input) return;
  input.value = text;
  input.focus();
}

// v7.1: Apple visionOS 导航丝滑跟随玻璃胶囊 + 首屏拍立得光标相纸高光追踪
(function initVisionOSNavPillAndSheen() {
  const nav = document.getElementById('site-nav');
  const pill = document.getElementById('nav-sliding-pill');
  const links = nav ? Array.from(nav.querySelectorAll('.nav-link')) : [];
  let hoveredLink = null;

  function movePillTo(el, instant) {
    if (!pill || !el) return;
    if (instant) pill.style.transition = 'none';
    pill.style.width = `${el.offsetWidth}px`;
    pill.style.transform = `translate3d(${el.offsetLeft}px, 0, 0)`;
    pill.style.opacity = '1';
    if (instant) {
      void pill.offsetWidth;
      pill.style.transition = '';
    }
  }

  window.syncNavSlidingPill = function (instant) {
    if (hoveredLink) return;
    const active = nav && nav.querySelector('.nav-link.is-active');
    if (active && active.offsetWidth > 0) movePillTo(active, instant);
  };

  if (nav && pill && links.length) {
    links.forEach((link) => {
      link.addEventListener('pointerenter', () => {
        hoveredLink = link;
        movePillTo(link, false);
      });
    });
    nav.addEventListener('pointerleave', () => {
      hoveredLink = null;
      window.syncNavSlidingPill(false);
    });
    window.addEventListener('resize', () => window.syncNavSlidingPill(true), { passive: true });
    window.addEventListener('load', () => window.syncNavSlidingPill(true));
    setTimeout(() => window.syncNavSlidingPill(true), 120);
  }

  const stackCards = Array.from(document.querySelectorAll('.hero-stack-card'));
  stackCards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--hx', `${(e.clientX - rect.left).toFixed(0)}px`);
      card.style.setProperty('--hy', `${(e.clientY - rect.top).toFixed(0)}px`);
    }, { passive: true });
  });
})();

// v7.3: 灯箱移动端左右滑动手势切图 + 来信墙点赞星光粒子爆裂
(function initLightboxTouchSwipe() {
  const modal = document.getElementById('lightbox-modal');
  if (!modal) return;
  let startX = 0, startY = 0;
  modal.addEventListener('touchstart', (e) => {
    if (!modal.classList.contains('is-open') || lightboxZoomed || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  modal.addEventListener('touchend', (e) => {
    if (!modal.classList.contains('is-open') || lightboxZoomed || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      navigateLightbox(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
})();

function spawnHeartBurst(anchorEl) {
  if (!anchorEl || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const glyphs = ['♥', '✦', '❄', '♥', '★'];
  glyphs.forEach((g, i) => {
    const el = document.createElement('span');
    el.className = 'winter-heart-particle';
    el.textContent = g;
    const angle = (-135 + i * 24 + (Math.random() - 0.5) * 12) * (Math.PI / 180);
    const dist = 28 + Math.random() * 24;
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty('--bx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    el.style.setProperty('--by', `${(Math.sin(angle) * dist).toFixed(1)}px`);
    el.style.setProperty('--br', `${((Math.random() - 0.5) * 40).toFixed(0)}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 760);
  });
}

// v7.4: 暗房 35mm 胶片传送带支持鼠标水平拖拽轻扫（自动区分点击打开灯箱与横向拖拽浏览）
(function initDarkroomBeltScrub() {
  const viewport = document.getElementById('gallery-grid');
  if (!viewport) return;
  let down = false;
  let dragged = false;
  let startX = 0;
  let scrubOffset = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button')) return;
    down = true;
    dragged = false;
    startX = e.clientX;
    viewport.classList.add('is-scrubbing');
  });

  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) dragged = true;
    if (!dragged) return;
    const track = document.getElementById('darkroom-belt-track');
    if (track) {
      const next = Math.max(-420, Math.min(420, scrubOffset + dx * 0.65));
      track.style.marginLeft = `${next.toFixed(1)}px`;
    }
  }, { passive: true });

  window.addEventListener('pointerup', (e) => {
    if (!down) return;
    down = false;
    viewport.classList.remove('is-scrubbing');
    const track = document.getElementById('darkroom-belt-track');
    if (dragged && track) {
      scrubOffset = parseFloat(track.style.marginLeft) || 0;
      const swallowClick = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      viewport.addEventListener('click', swallowClick, { capture: true, once: true });
      setTimeout(() => viewport.removeEventListener('click', swallowClick, { capture: true }), 80);
    }
  });
})();

// v7.5: 精细指针设备上的磁吸微弹性按钮交互（Hero CTA 与返回顶部环形进度钮）
(function initMagneticControls() {
  if (window.gsap) return;
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduceMotion) return;

  const targets = Array.from(document.querySelectorAll('.cta-sweep, #btt-ring-btn'));
  targets.forEach((el) => {
    el.classList.add('is-magnetic-ready');
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 7;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
})();

// v7.6: 暗房 4 种滤镜 Apple 分段滑动胶囊控制器
(function initDarkroomFilterSlidingPill() {
  const group = document.getElementById('darkroom-filter-group');
  const pill = document.getElementById('darkroom-filter-pill');
  if (!group || !pill) return;
  const btns = Array.from(group.querySelectorAll('.darkroom-filter-btn'));

  function syncPill(targetBtn, instant) {
    if (!targetBtn || !targetBtn.offsetWidth) return;
    if (instant) pill.style.transition = 'none';
    pill.style.width = `${targetBtn.offsetWidth}px`;
    pill.style.height = `${targetBtn.offsetHeight}px`;
    pill.style.top = `${targetBtn.offsetTop}px`;
    pill.style.transform = `translate3d(${targetBtn.offsetLeft}px, 0, 0)`;
    if (instant) {
      void pill.offsetWidth;
      pill.style.transition = '';
    }
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => syncPill(btn, false));
  });
  window.addEventListener('resize', () => {
    const active = btns.find((b) => b.dataset.filter === activeDarkroomFilter) || btns[0];
    syncPill(active, true);
  }, { passive: true });
  setTimeout(() => syncPill(btns[0], true), 120);
})();

window.addEventListener('DOMContentLoaded', () => {
  renderAll();
  renderVinylShelfStrip();
  hydrateSmoothImages();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawTicketCanvas);
  }
  // Cycle 28: 支持直链 URL 哈希打开指定暗房底片（如 #frame-05）
  const hashMatch = location.hash && location.hash.match(/^#frame-(\d{1,2})$/i);
  if (hashMatch) {
    const frameIdx = parseInt(hashMatch[1], 10) - 1;
    if (frameIdx >= 0 && frameIdx < GALLERY_META.length) {
      setTimeout(() => openLightbox(frameIdx), 260);
    }
  }
});
