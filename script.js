(function () {
  'use strict';

  const LOADER_DURATION = 2000;
  const NAV_SHOW_OFFSET = 400;
  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loader = document.getElementById('loader');
  const nav = document.getElementById('nav');
  const enterBtn = document.getElementById('enter-btn');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const searchEmpty = document.getElementById('search-empty');
  const starsContainer = document.getElementById('stars');
  const particlesContainer = document.getElementById('particles');
  const heroContent = document.querySelector('.hero-content');

  /* ---- Loading Experience ---- */

  document.body.classList.add('loading');

  window.addEventListener('load', function () {
    setTimeout(function () {
      loader.classList.add('hidden');
      document.body.classList.remove('loading');
      loader.setAttribute('aria-hidden', 'true');
      initRevealAnimations();
    }, LOADER_DURATION);
  });

  /* ---- Background: Stars ---- */

  function createStars() {
    if (!starsContainer) return;
    const count = isMobile ? 35 : 80;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      const size = Math.random() * 1.5 + 0.5;
      star.style.cssText =
        'width:' + size + 'px;height:' + size + 'px;' +
        'top:' + (Math.random() * 70) + '%;' +
        'left:' + (Math.random() * 100) + '%;' +
        '--opacity:' + (Math.random() * 0.4 + 0.15) + ';' +
        '--duration:' + (Math.random() * 5 + 3) + 's;' +
        '--delay:' + (Math.random() * 5) + 's;';
      fragment.appendChild(star);
    }

    starsContainer.appendChild(fragment);
  }

  /* ---- Background: Particles ---- */

  function createParticles() {
    if (!particlesContainer || isMobile) return;
    const count = 18;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('span');
      particle.className = 'particle';
      const size = Math.random() * 3 + 1;
      particle.style.cssText =
        'width:' + size + 'px;height:' + size + 'px;' +
        'left:' + (Math.random() * 100) + '%;' +
        '--opacity:' + (Math.random() * 0.25 + 0.1) + ';' +
        '--duration:' + (Math.random() * 20 + 12) + 's;' +
        '--delay:' + (Math.random() * 15) + 's;' +
        '--drift:' + (Math.random() * 60 - 30) + 'px;';
      fragment.appendChild(particle);
    }

    particlesContainer.appendChild(fragment);
  }

  createStars();
  createParticles();

  /* ---- Smooth Scroll Helper ---- */

  function smoothScrollTo(element) {
    if (!element) return;
    const navOffset = nav && nav.classList.contains('visible') ? 70 : 0;
    const top = element.getBoundingClientRect().top + window.scrollY - navOffset;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  /* ---- Enter Button ---- */

  if (enterBtn) {
    enterBtn.addEventListener('click', function () {
      const target = document.getElementById('search-section') || document.getElementById('menu');
      smoothScrollTo(target);
    });
  }

  /* ---- Sticky Navigation ---- */

  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.menu-section');

  function updateNavVisibility() {
    if (window.scrollY > NAV_SHOW_OFFSET) {
      nav.classList.add('visible');
    } else {
      nav.classList.remove('visible');
    }
  }

  function updateActiveNav() {
    let current = '';

    sections.forEach(function (section) {
      if (section.classList.contains('hidden-by-search')) return;
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-section') === current);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = link.getAttribute('href').slice(1);
      smoothScrollTo(document.getElementById(targetId));
    });
  });

  /* ---- Search ---- */

  const drinkCards = document.querySelectorAll('.drink-card');
  const menuSections = document.querySelectorAll('.menu-section');

  function filterDrinks(query) {
    const term = query.trim().toLowerCase();
    let visibleCount = 0;

    drinkCards.forEach(function (card) {
      const name = card.getAttribute('data-name') || card.querySelector('.drink-name').textContent;
      const match = !term || name.toLowerCase().includes(term);
      card.classList.toggle('hidden-by-search', !match);
      if (match) visibleCount++;
    });

    menuSections.forEach(function (section) {
      const visibleCards = section.querySelectorAll('.drink-card:not(.hidden-by-search)');
      section.classList.toggle('hidden-by-search', visibleCards.length === 0);
    });

    searchEmpty.hidden = visibleCount > 0 || !term;
    searchClear.hidden = !term;
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      filterDrinks(searchInput.value);
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      filterDrinks('');
      searchInput.focus();
    });
  }

  /* ---- Scroll Reveal ---- */

  function initRevealAnimations() {
    const revealElements = document.querySelectorAll('.reveal');
    drinkCards.forEach(function (card) {
      card.classList.add('reveal-card');
    });

    const observerOptions = {
      root: null,
      rootMargin: isMobile ? '0px 0px -20px 0px' : '0px 0px -40px 0px',
      threshold: isMobile ? 0.05 : 0.1
    };

    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          if (isMobile) {
            revealObserver.unobserve(entry.target);
          }
        }
      });
    }, observerOptions);

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });

    drinkCards.forEach(function (card, index) {
      if (!isMobile) {
        card.style.transitionDelay = (index % 4) * 0.08 + 's';
      }
      revealObserver.observe(card);
    });
  }

  /* ---- Scroll Handler ---- */

  let ticking = false;
  let lastScrollY = 0;

  function onScroll() {
    lastScrollY = window.scrollY;

    if (!ticking) {
      requestAnimationFrame(function () {
        updateNavVisibility();
        updateActiveNav();

        if (!isMobile && !prefersReducedMotion && heroContent && lastScrollY < window.innerHeight) {
          const offset = lastScrollY * 0.15;
          const opacity = 1 - lastScrollY / (window.innerHeight * 0.85);
          heroContent.style.transform = 'translate3d(0,' + offset + 'px,0)';
          heroContent.style.opacity = Math.max(0, opacity);
        }

        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateNavVisibility();

})();
