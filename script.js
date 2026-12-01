/* ==========================================================
   Putri Fadilla Maulidia — Playful portfolio
   Vanilla JS. Only Bootstrap's bundle is used besides this file.
   ========================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 0. Loading screen ---------- */
  const loader = document.getElementById('loader');
  const loadStart = performance.now();
  let loaded = false;
  function finishLoading() {
    if (loaded) return;
    loaded = true;
    const wait = Math.max(0, 1100 - (performance.now() - loadStart));
    setTimeout(() => {
      if (loader) {
        loader.classList.add('is-done');
        setTimeout(() => loader.remove(), 900);
      }
      root.classList.remove('is-loading');
      root.classList.add('ready');
    }, wait);
  }
  if (document.readyState === 'complete') finishLoading();
  else window.addEventListener('load', finishLoading);
  setTimeout(finishLoading, 3500);

  /* Stagger siblings inside a row so cards arrive one after another */
  document.querySelectorAll('.row').forEach((row) => {
    [...row.children].filter((el) => el.hasAttribute('data-reveal'))
      .forEach((el, i) => el.style.setProperty('--d', (i % 3) * 90 + 'ms'));
  });

  /* ---------- 1. Image fallback ----------
     Local file first (images/...). If missing, try the original URL from the
     source portfolio. If that fails too, show a simple placeholder. */
  function handleImgError(img) {
    if (img.dataset.fallback && img.dataset.fallbackTried !== '1') {
      img.dataset.fallbackTried = '1';
      img.src = img.dataset.fallback;
      return;
    }
    img.classList.add('img-missing');
  }

  document.addEventListener('error', (e) => {
    if (e.target instanceof HTMLImageElement) handleImgError(e.target);
  }, true);

  document.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) handleImgError(img);
  });

  /* ---------- 2. Theme toggle (sun / moon) ---------- */
  const themeBtn = document.getElementById('themeToggle');

  function syncThemeButton() {
    if (!themeBtn) return;
    const dark = root.getAttribute('data-bs-theme') === 'dark';
    themeBtn.querySelector('i').className = dark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-bs-theme', next);
      try { localStorage.setItem('theme', next); } catch (err) { /* storage unavailable */ }
      syncThemeButton();
    });
  }
  syncThemeButton();

  /* ---------- 3. Navbar: active link + close mobile menu ---------- */
  const navLinks = [...document.querySelectorAll('.site-nav .nav-link')];
  const sectionIds = ['home', 'features', 'about', 'portfolio', 'testimonials', 'contact'];
  const inBand = new Set();

  function setActive(id) {
    navLinks.forEach((link) => {
      const on = link.getAttribute('href') === '#' + id;
      link.classList.toggle('active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function refreshActive() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom && inBand.size === 0) { setActive('contact'); return; }
    const id = sectionIds.find((s) => inBand.has(s));
    if (id) setActive(id);
  }

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) inBand.add(en.target.id);
        else inBand.delete(en.target.id);
      });
      refreshActive();
    }, { rootMargin: '-45% 0px -50% 0px' });
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  const mainNav = document.getElementById('mainNav');
  if (mainNav && window.bootstrap) {
    mainNav.addEventListener('click', (e) => {
      if (e.target.closest('.nav-link') && mainNav.classList.contains('show')) {
        window.bootstrap.Collapse.getOrCreateInstance(mainNav).hide();
      }
    });
  }

  /* ---------- 4. Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 5. Sky: stars, parallax, pause ---------- */
  const sky = document.getElementById('sky');
  if (sky) {
    let seed = 20261201;
    const rnd = () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const tints = ['#ffffff', '#ffffff', '#cfe0ff', '#fff1c9'];

    sky.querySelectorAll('.stars').forEach((el) => {
      const n = +el.dataset.n;
      const size = +el.dataset.s;
      const dots = [];
      for (let i = 0; i < n; i++) {
        dots.push((rnd() * 104 - 2).toFixed(1) + 'vw ' + (rnd() * 104 - 2).toFixed(1) + 'vh 0 0 ' + tints[(rnd() * 4) | 0]);
      }
      el.style.width = el.style.height = size + 'px';
      el.style.boxShadow = dots.join(',');
      el.style.setProperty('--tw', (3 + rnd() * 5).toFixed(1) + 's');
      el.style.animationDelay = '-' + (rnd() * 6).toFixed(1) + 's';
    });

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      frame = 0;
      const max = root.scrollHeight - window.innerHeight;
      sky.style.setProperty('--mx', mx.toFixed(3));
      sky.style.setProperty('--my', my.toFixed(3));
      sky.style.setProperty('--p', (max > 0 ? Math.min(window.scrollY / max, 1) : 0).toFixed(3));
    };
    const queue = () => { if (!frame && !reduceMotion.matches) frame = requestAnimationFrame(apply); };

    window.addEventListener('pointermove', (e) => {
      if (!fine.matches) return;
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      queue();
    }, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    document.addEventListener('visibilitychange', () => sky.classList.toggle('is-paused', document.hidden));
    apply();
  }

  /* ---------- 6. Project modal (filled from the clicked card) ---------- */
  const modalEl = document.getElementById('projectModal');
  if (modalEl) {
    modalEl.addEventListener('show.bs.modal', (e) => {
      const trigger = e.relatedTarget;
      const card = trigger && trigger.closest('.project-card');
      if (!card) return;

      const d = card.dataset;
      const thumb = card.querySelector('img');
      const modalImg = document.getElementById('projectModalImg');

      document.getElementById('projectModalTitle').textContent = d.title || '';
      document.getElementById('projectModalCategory').textContent = d.category || '';
      document.getElementById('projectModalDesc').textContent = d.desc || '';

      if (thumb) {
        modalImg.src = thumb.currentSrc || thumb.src;
        modalImg.alt = thumb.alt;
        modalImg.classList.toggle('img-missing', thumb.classList.contains('img-missing'));
      }

      const note = document.getElementById('projectModalNote');
      if (d.note) {
        document.getElementById('projectModalNoteText').textContent = d.note;
        note.hidden = false;
      } else {
        note.hidden = true;
      }

      const link = document.getElementById('projectModalLink');
      if (d.link) {
        link.href = d.link;
        link.hidden = false;
      } else {
        link.hidden = true;
      }
    });
  }

  /* ---------- 7. Card tilt (desktop pointer only, one rAF at a time) ---------- */
  const grid = document.getElementById('projectGrid');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let tiltFrame = 0;

  if (grid) {
    grid.addEventListener('pointermove', (e) => {
      if (!finePointer.matches || reduceMotion.matches || tiltFrame) return;
      const card = e.target.closest('.project-card');
      if (!card) return;
      const x = e.clientX;
      const y = e.clientY;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = 0;
        const r = card.getBoundingClientRect();
        const px = (x - r.left) / r.width - 0.5;
        const py = (y - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      });
    });

    grid.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.project-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      }
    });
  }
  /* ---------- 8. Testimonials: equal height + auto-play loop ---------- */
  const tCarousel = document.getElementById('testimonialCarousel');
  if (tCarousel && window.bootstrap) {
    const inner = tCarousel.querySelector('.carousel-inner');
    const slides = [...tCarousel.querySelectorAll('.carousel-item')];

    // Same height for every slide, so the card never jumps while sliding
    const equalise = () => {
      inner.style.minHeight = '';
      let tallest = 0;
      slides.forEach((slide) => {
        const isActive = slide.classList.contains('active');
        if (!isActive) { slide.style.display = 'block'; slide.style.visibility = 'hidden'; }
        tallest = Math.max(tallest, slide.offsetHeight);
        if (!isActive) { slide.style.display = ''; slide.style.visibility = ''; }
      });
      inner.style.minHeight = tallest + 'px';
    };
    equalise();
    window.addEventListener('load', equalise);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalise);
    let resizeTimer = 0;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(equalise, 150); });

    // Auto-advance every 5.5 s and loop forever; only runs while the section is on screen
    const carousel = window.bootstrap.Carousel.getOrCreateInstance(tCarousel, {
      interval: 5500, ride: false, pause: false, touch: true, wrap: true,
    });
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) carousel.cycle(); else carousel.pause();
      }, { threshold: 0.35 }).observe(tCarousel);
    }
  }

  /* ---------- Music toggle (browsers only allow sound after a click) ---------- */
  const musicBtn = document.getElementById('musicToggle');
  const music = document.getElementById('bgMusic');
  if (musicBtn && music) {
    const setPlaying = (on) => {
      musicBtn.classList.toggle('is-playing', on);
      musicBtn.setAttribute('aria-pressed', String(on));
      musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
      musicBtn.querySelector('i').className = on ? 'bi bi-volume-up-fill' : 'bi bi-music-note-beamed';
    };
    musicBtn.addEventListener('click', () => {
      if (music.paused) {
        music.volume = 0.6;
        music.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        music.pause();
        setPlaying(false);
      }
    });
    music.addEventListener('ended', () => setPlaying(false));
  }
})();
