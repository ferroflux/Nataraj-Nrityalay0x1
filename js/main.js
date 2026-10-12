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

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Dot follows instantly via CSS transition on left/top
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top  = mouseY + 'px';

      document.body.classList.add('cursor-active');
    });

    // Smooth ring follow via rAF
    function animateCursor() {
      curX += (mouseX - curX) * 0.12;
      curY += (mouseY - curY) * 0.12;
      cursor.style.left = curX + 'px';
      cursor.style.top  = curY + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effects on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .pillar-card, .course-card, input, textarea, select');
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
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('is-open', !expanded);
      document.body.style.overflow = expanded ? '' : 'hidden';
    });

    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('is-open');
        document.body.style.overflow = '';
      });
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

  /* ─── Contact Form ───────────────────────────────────────── */
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  const submitBtn   = document.getElementById('submitBtn');

  if (contactForm) {
    // Pre-fill level from URL param
    const urlParams = new URLSearchParams(window.location.search);
    const levelParam = urlParams.get('level');
    if (levelParam) {
      const levelSelect = document.getElementById('level');
      if (levelSelect) {
        // Find the matching option
        Array.from(levelSelect.options).forEach((opt) => {
          if (opt.value === levelParam) opt.selected = true;
        });
      }
    }

    // Inline validation helper
    function showError(inputEl, msg) {
      const errEl = inputEl.parentElement.querySelector('.form-error');
      if (errEl) {
        errEl.textContent = msg;
        inputEl.style.borderBottomColor = 'var(--burgundy)';
      }
    }

    function clearError(inputEl) {
      const errEl = inputEl.parentElement.querySelector('.form-error');
      if (errEl) {
        errEl.textContent = '';
        inputEl.style.borderBottomColor = '';
      }
    }

    ['name', 'phone', 'message'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => clearError(el));
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let valid = true;

      const nameEl    = document.getElementById('name');
      const phoneEl   = document.getElementById('phone');
      const messageEl = document.getElementById('message');

      if (nameEl && !nameEl.value.trim()) {
        showError(nameEl, 'Please enter your name.');
        valid = false;
      }

      if (phoneEl && !phoneEl.value.trim()) {
        showError(phoneEl, 'Please enter a phone number.');
        valid = false;
      }

      if (messageEl && !messageEl.value.trim()) {
        showError(messageEl, 'Please write a brief message.');
        valid = false;
      }

      if (!valid) return;

      // Simulate submission
      if (submitBtn) submitBtn.classList.add('is-sending');

      setTimeout(() => {
        if (submitBtn)    submitBtn.classList.remove('is-sending');
        if (contactForm)  contactForm.style.display = 'none';
        if (formSuccess)  formSuccess.classList.add('is-visible');
      }, 1400);
    });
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
  const autoplayVideos = document.querySelectorAll('video[autoplay]');
  if (autoplayVideos.length && !prefersReducedMotion) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.play().catch(() => {});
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
