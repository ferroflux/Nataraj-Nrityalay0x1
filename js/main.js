/* ============================================================
   NATARAJ NRITYALAY — JavaScript
   Scroll reveal, parallax, cursor, navigation
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── Custom Cursor ─────────────────────────────────────── */
  const cursor    = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');

  if (cursor && cursorDot && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let curX = 0, curY = 0;
    let cursorFrame = null;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Dot follows instantly via CSS transition on left/top
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top  = mouseY + 'px';

      document.body.classList.add('cursor-active');
      if (cursorFrame === null) cursorFrame = requestAnimationFrame(animateCursor);
    });

    // Smooth ring follow via rAF; stops once the ring has caught up
    function animateCursor() {
      curX += (mouseX - curX) * 0.12;
      curY += (mouseY - curY) * 0.12;
      cursor.style.left = curX + 'px';
      cursor.style.top  = curY + 'px';
      const settled = Math.abs(mouseX - curX) < 0.1 && Math.abs(mouseY - curY) < 0.1;
      cursorFrame = settled ? null : requestAnimationFrame(animateCursor);
    }

    // Hover effects on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .pillar-card, .course-card');
    hoverTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hovering'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hovering'));
    });

    document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
  }

  /* ─── Navigation ─────────────────────────────────────────── */
  const nav       = document.getElementById('mainNav');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  // Scrolled state
  let lastScrollY = 0;
  function onScroll() {
    const y = window.scrollY;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 40);
    }
    lastScrollY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile toggle
  if (navToggle && navLinks) {
    const setMenu = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navLinks.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };
    const isOpen = () => navToggle.getAttribute('aria-expanded') === 'true';

    navToggle.addEventListener('click', () => setMenu(!isOpen()));

    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setMenu(false);
        navToggle.focus();
      }
    });

    // Close when rotating or resizing up to the desktop layout,
    // otherwise the page would stay scroll-locked
    window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
      if (e.matches) setMenu(false);
    });
  }

  /* ─── Scroll Reveal (IntersectionObserver) ───────────────── */
  if (!prefersReducedMotion) {
    const revealElements = document.querySelectorAll('.reveal-up');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Don't unobserve — each reveal happens once
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    // If reduced motion, make everything visible immediately
    document.querySelectorAll('.reveal-up').forEach((el) => {
      el.classList.add('is-visible');
    });
  }

  /* ─── Hero Parallax ──────────────────────────────────────── */
  const heroBg      = document.getElementById('heroBg');
  const heroPaisley = document.getElementById('heroPaisley');

  if (heroBg && !prefersReducedMotion) {
    function parallaxHero() {
      const scrollY = window.scrollY;
      // Hero image at 0.25x
      heroBg.style.transform = `translateY(${scrollY * 0.25}px)`;
      // Paisley at 0.1x (very subtle)
      if (heroPaisley) {
        heroPaisley.style.transform = `translateY(calc(-50% + ${scrollY * 0.1}px))`;
      }
    }

    window.addEventListener('scroll', () => {
      requestAnimationFrame(parallaxHero);
    }, { passive: true });
  }

  /* ─── Stagger children on reveal ────────────────────────── */
  // Pillar cards, approach items, course cards get stagger from CSS delay classes
  // This ensures the parent reveal triggers child stagger properly
  const staggerParents = document.querySelectorAll('.pillars-grid, .courses-grid, .approach-list');
  staggerParents.forEach((parent) => {
    const children = parent.querySelectorAll('.reveal-up');
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 100}ms`;
    });
  });

  /* ─── Video Viewport Pause/Play ─────────────────────────── */
  // Videos download and play only once they are near the viewport
  const autoplayVideos = document.querySelectorAll('video[data-autoplay]');
  if (prefersReducedMotion) {
    autoplayVideos.forEach((vid) => { vid.controls = true; });
  } else if (autoplayVideos.length) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.play().catch(() => { entry.target.controls = true; });
          } else {
            entry.target.pause();
          }
        });
      },
      { threshold: 0.25 }
    );
    autoplayVideos.forEach((vid) => videoObserver.observe(vid));
  }

})();
