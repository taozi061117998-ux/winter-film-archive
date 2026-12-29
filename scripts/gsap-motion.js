/**
 * =========================================================================
 * GSAP Motion Engine (v9.0)
 * Built strictly with official GreenSock GSAP skills:
 * - gsap-core: transform aliases, autoAlpha, gsap.matchMedia()
 * - gsap-timeline: choreographed Hero timeline with labels & position params
 * - gsap-scrolltrigger: scrubbed parallax, manifesto scrub, ScrollTrigger.batch()
 * - gsap-plugins: ScrollTrigger, Flip, ScrollToPlugin
 * - gsap-performance: GPU-only transforms, gsap.quickTo(), single refresh after fonts
 * =========================================================================
 */
(function initWinterGSAP() {
  if (typeof window.gsap === 'undefined') return;

  const gsap = window.gsap;
  const plugins = [];
  if (typeof window.ScrollTrigger !== 'undefined') plugins.push(window.ScrollTrigger);
  if (typeof window.Flip !== 'undefined') plugins.push(window.Flip);
  if (typeof window.ScrollToPlugin !== 'undefined') plugins.push(window.ScrollToPlugin);
  if (plugins.length) gsap.registerPlugin(...plugins);

  gsap.defaults({ duration: 0.65, ease: 'power3.out' });

  // 1. 供抽卡按钮调用的 3D 弹性翻卡动效（不覆盖鼠标悬浮微倾）
  window.gsapAnimatePhotocardDraw = function (cardEl) {
    if (!cardEl) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    gsap.fromTo(
      cardEl,
      { scale: 0.92, y: 12, rotationY: -18 },
      {
        scale: 1,
        y: 0,
        rotationY: 0,
        duration: 0.62,
        ease: 'back.out(1.45)',
        overwrite: 'auto',
        clearProps: 'transform'
      }
    );
  };

  // 2. 供时代编年史筛选切换调用的入场与 ScrollTrigger 坐标刷新
  window.gsapAnimateEraCards = function () {
    const cards = document.querySelectorAll('#era-cards-grid .era-card-item');
    if (!cards.length) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 22, scale: 0.98 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.56,
          stagger: 0.06,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity,visibility'
        }
      );
    }
    if (window.ScrollTrigger) {
      requestAnimationFrame(() => window.ScrollTrigger.refresh());
    }
  };

  // 3. 使用 gsap.matchMedia() 统一管理桌面/移动端断点与 prefers-reduced-motion
  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 1024px)',
      isMobile: '(max-width: 1023px)',
      reduceMotion: '(prefers-reduced-motion: reduce)'
    },
    (context) => {
      const { isDesktop, reduceMotion } = context.conditions;

      // 3.1 首屏编排时间轴（gsap.timeline + labels + position parameters）
      if (!reduceMotion) {
        const heroTl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          delay: 0.08
        });
        heroTl.addLabel('intro', 0);

        const metaBar = document.querySelector('#hero > div > div:first-child');
        const heroLeftItems = document.querySelectorAll('#hero h1, #hero p, #hero .cta-sweep, #vinyl-player-wrap');
        const heroStack = document.getElementById('hero-photo-stage');

        if (metaBar) {
          heroTl.from(metaBar, { autoAlpha: 0, y: -10, duration: 0.45, clearProps: 'transform,opacity,visibility' }, 'intro');
        }
        if (heroLeftItems.length) {
          heroTl.from(
            heroLeftItems,
            {
              autoAlpha: 0,
              y: 18,
              duration: 0.65,
              stagger: 0.07,
              clearProps: 'transform,opacity,visibility'
            },
            'intro+=0.06'
          );
        }
        if (heroStack) {
          heroTl.from(
            heroStack,
            {
              autoAlpha: 0,
              y: 26,
              scale: 0.95,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity,visibility'
            },
            'intro+=0.14'
          );
        }
      }

      // 3.2 ScrollToPlugin 平滑锚点跳转（导航栏、右侧轨道、底部胶囊、Hero CTA、返回顶部）
      if (window.ScrollToPlugin) {
        const anchorLinks = document.querySelectorAll(
          '#site-nav a[href^="#"], #chapter-rail a[href^="#"], #mobile-glass-nav a[href^="#"], #hero a[href^="#"], footer a[href^="#"]'
        );
        const anchorHandlers = [];
        anchorLinks.forEach((link) => {
          const onClick = (e) => {
            const href = link.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            gsap.to(window, {
              duration: reduceMotion ? 0 : 0.85,
              scrollTo: { y: target, offsetY: 56 },
              ease: 'power3.inOut',
              overwrite: 'auto'
            });
          };
          link.addEventListener('click', onClick);
          anchorHandlers.push([link, onClick]);
        });

        const bttBtn = document.getElementById('btt-ring-btn');
        let bttHandler = null;
        if (bttBtn) {
          bttHandler = (e) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            gsap.to(window, {
              duration: reduceMotion ? 0 : 0.9,
              scrollTo: { y: 0 },
              ease: 'power3.inOut',
              overwrite: 'auto'
            });
          };
          bttBtn.addEventListener('click', bttHandler, true);
        }

        // Cleanup on matchMedia revert
        context.add(() => {
          return () => {
            anchorHandlers.forEach(([el, fn]) => el.removeEventListener('click', fn));
            if (bttBtn && bttHandler) bttBtn.removeEventListener('click', bttHandler, true);
          };
        });
      }

      // 3.3 ScrollTrigger 视差与逐字滚动点亮（严格按页面从上到下顺序创建）
      if (window.ScrollTrigger && !reduceMotion) {
        // (a) 首屏拍立得叠层滚动视差（仅桌面端）
        const heroStage = document.getElementById('hero-photo-stage');
        if (isDesktop && heroStage) {
          gsap.to(heroStage, {
            y: -48,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 0.7
            }
          });
        }

        // (b) 人物志右栏肖像轻微内层视差（杂志画框深度感）
        const profileImg = document.querySelector('#artist-profile img[alt="Winter Editorial Portrait"]');
        if (isDesktop && profileImg) {
          gsap.fromTo(
            profileImg,
            { scale: 1.07, yPercent: -3.5 },
            {
              scale: 1.07,
              yPercent: 3.5,
              ease: 'none',
              scrollTrigger: {
                trigger: '#artist-profile',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8
              }
            }
          );
        }

        // (c) 逐字滚动点亮宣言（ScrollTrigger scrub 替代原生 scroll 监听）
        const manifestoEl = document.getElementById('scroll-reveal-manifesto');
        if (manifestoEl) {
          const text = manifestoEl.textContent.trim();
          const chars = Array.from(text);
          manifestoEl.innerHTML = chars
            .map((ch) => `<span class="manifesto-char" style="opacity:0.18">${ch}</span>`)
            .join('');
          const charSpans = manifestoEl.querySelectorAll('.manifesto-char');
          gsap.to(charSpans, {
            opacity: 1,
            stagger: 0.035,
            ease: 'none',
            scrollTrigger: {
              trigger: '#editorial-statement',
              start: 'top 84%',
              end: 'bottom 44%',
              scrub: 0.55
            }
          });
        }

        // (d) ScrollTrigger.batch() 编排各章节子元素的级联入场
        const batchSelectors = [
          '#artist-profile .grid > div',
          '#era-archive .milestone-node',
          '#winter-studio .studio-concentric-card',
          '#winter-notes-faq .acc-item'
        ];
        batchSelectors.forEach((selector) => {
          const els = document.querySelectorAll(selector);
          if (!els.length) return;
          gsap.set(els, { autoAlpha: 0, y: 20 });
          window.ScrollTrigger.batch(els, {
            interval: 0.08,
            batchMax: 6,
            start: 'top 90%',
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                duration: 0.62,
                stagger: 0.07,
                ease: 'power3.out',
                overwrite: 'auto',
                clearProps: 'transform,opacity,visibility'
              });
            }
          });
        });
      }

      // 3.4 gsap.quickTo() 60fps 磁吸微弹性交互（仅精细指针桌面端）
      const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (isDesktop && finePointer && !reduceMotion) {
        const magEls = document.querySelectorAll('.cta-sweep, #btt-ring-btn');
        const magCleanups = [];
        magEls.forEach((el) => {
          const xTo = gsap.quickTo(el, 'x', { duration: 0.36, ease: 'power3.out' });
          const yTo = gsap.quickTo(el, 'y', { duration: 0.36, ease: 'power3.out' });
          const onMove = (e) => {
            const rect = el.getBoundingClientRect();
            xTo(((e.clientX - rect.left) / rect.width - 0.5) * 10);
            yTo(((e.clientY - rect.top) / rect.height - 0.5) * 8);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };
          el.addEventListener('pointermove', onMove, { passive: true });
          el.addEventListener('pointerleave', onLeave);
          magCleanups.push(() => {
            el.removeEventListener('pointermove', onMove);
            el.removeEventListener('pointerleave', onLeave);
          });
        });
        return () => magCleanups.forEach((fn) => fn());
      }
    }
  );

  // 4. 字体与图片就绪后统一刷新 ScrollTrigger 触发坐标
  if (window.ScrollTrigger) {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => window.ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
  }
})();
