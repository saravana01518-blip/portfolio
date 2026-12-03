/* Saravanaperumal S — portfolio interactions */
(function () {
  'use strict';

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = reduceMotionQuery.matches;

  if (typeof reduceMotionQuery.addEventListener === 'function') {
    reduceMotionQuery.addEventListener('change', function (event) {
      reduceMotion = event.matches;
    });
  }

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile navigation ---------- */
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('primaryNav');
  const header = document.getElementById('siteHeader');

  function closeNav(returnFocus) {
    if (!nav || !toggle) return;
    const wasOpen = nav.classList.contains('open');
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    if (wasOpen && returnFocus) toggle.focus();
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeNav(false); });
    });

    document.addEventListener('click', function (event) {
      if (nav.classList.contains('open') && header && !header.contains(event.target)) {
        closeNav(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('open')) closeNav(true);
    });

    window.addEventListener('resize', function () {
      /* Only auto-close when the inline (desktop) nav is the active one. */
      if (window.getComputedStyle(toggle).display === 'none') closeNav(false);
    });
  }

  /* Very large text (text-only zoom) can make the inline nav wider than the
     header. In that case fall back to the toggle menu instead of letting the
     last links sit off-screen and become unreachable. */
  const headerInner = header ? header.querySelector('.header-inner') : null;
  const brand = headerInner ? headerInner.querySelector('.brand') : null;

  function navFitsInline() {
    if (!nav || !headerInner || !brand) return true;
    const links = nav.querySelectorAll('a');
    if (!links.length) return true;
    const navRect = nav.getBoundingClientRect();
    const brandRect = brand.getBoundingClientRect();
    const innerRect = headerInner.getBoundingClientRect();
    const firstRect = links[0].getBoundingClientRect();
    const lastRect = links[links.length - 1].getBoundingClientRect();
    return (
      nav.scrollWidth <= nav.clientWidth + 1 &&
      firstRect.left >= brandRect.right + 8 &&
      lastRect.right <= innerRect.right + 0.5 &&
      navRect.bottom <= innerRect.bottom + 0.5
    );
  }

  let navFitTimer = null;

  function updateNavFit() {
    if (!header) return;
    const wasOverflow = header.classList.contains('nav-overflow');
    /* Measure the inline layout, not the fallback one. */
    header.classList.remove('nav-overflow');
    const overflow = window.innerWidth >= 900 && !navFitsInline();
    header.classList.toggle('nav-overflow', overflow);
    if (!overflow && wasOverflow && nav && nav.classList.contains('open')) closeNav(false);
  }

  function requestNavFit() {
    if (navFitTimer !== null) window.clearTimeout(navFitTimer);
    navFitTimer = window.setTimeout(function () {
      navFitTimer = null;
      updateNavFit();
    }, 80);
  }

  updateNavFit();
  window.addEventListener('resize', requestNavFit);
  window.addEventListener('load', requestNavFit);

  /* ---------- Scroll reveals ---------- */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (el) { el.classList.add('visible'); });
  } else {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Counters ---------- */
  const counters = document.querySelectorAll('.counter[data-target]');

  function renderCounter(el, value, isFinal) {
    const suffix = el.dataset.suffix || '';
    const useSup = el.dataset.sup === 'true';

    /* ordinals read as "2nd", not "02nd" */
    el.textContent = useSup ? String(value) : String(value).padStart(2, '0');

    if (!suffix || (useSup && !isFinal)) return;
    if (useSup) {
      const sup = document.createElement('sup');
      sup.textContent = suffix;
      el.appendChild(sup);
    } else {
      el.appendChild(document.createTextNode(suffix));
    }
  }

  function animateCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';

    const target = Number(el.dataset.target || 0);

    if (reduceMotion) {
      renderCounter(el, target, true);
      return;
    }

    const duration = 1100;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      renderCounter(el, Math.round(target * eased), progress === 1);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Active nav link ---------- */
  const navLinks = Array.from(nav ? nav.querySelectorAll('a[href^="#"]') : []);
  const sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  /* Observe the hero too (it has no nav link) so the highlight clears when you
     scroll back to the top instead of sticking to the last section. */
  const heroSection = document.getElementById('home');
  if (heroSection && sections.indexOf(heroSection) === -1) sections.unshift(heroSection);

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      const active = link.getAttribute('href') === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    const activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveLink('#' + entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { activeObserver.observe(section); });
  }

  /* ---------- Scroll progress, header state, hero parallax ---------- */
  const toTop = document.getElementById('toTop');
  const progress = document.getElementById('scrollProgress');
  const heroBg = document.querySelector('.hero-bg');
  const footer = document.querySelector('.site-footer');
  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const y = window.scrollY;

    /* Keep the floating button clear of the footer links, and hide it once the
       page bottom is in view so it can never overlap them. */
    if (toTop) {
      const footerInView = footer
        ? footer.getBoundingClientRect().top < window.innerHeight - 8
        : false;
      toTop.classList.toggle('show', y > 600 && !footerInView);
    }
    if (header) header.classList.toggle('scrolled', y > 20);

    if (progress) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const percent = scrollable > 0 ? (y / scrollable) * 100 : 0;
      progress.style.width = Math.min(100, Math.max(0, percent)) + '%';
    }

    if (heroBg && !reduceMotion) {
      heroBg.style.transform = 'translateY(' + Math.min(60, y * 0.12) + 'px)';
    }
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollUI();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ---------- Project card tilt ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.project-card').forEach(function (card) {
      let frame = null;

      function resetTilt() {
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
        card.classList.remove('tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      }

      card.addEventListener('pointermove', function (event) {
        if (reduceMotion) {
          resetTilt();
          return;
        }
        if (frame !== null) return;
        const x = event.clientX;
        const y = event.clientY;

        frame = requestAnimationFrame(function () {
          frame = null;
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = (x - rect.left) / rect.width - 0.5;
          const py = (y - rect.top) / rect.height - 0.5;
          card.style.setProperty('--ry', (px * 5).toFixed(2) + 'deg');
          card.style.setProperty('--rx', (-py * 4).toFixed(2) + 'deg');
          card.classList.add('tilting');
        });
      });

      card.addEventListener('pointerleave', resetTilt);
      card.addEventListener('pointercancel', resetTilt);
    });
  }

  /* ---------- Copy email ---------- */
  const copyButton = document.getElementById('copyEmail');
  if (copyButton) {
    const email = 'saravana01518@gmail.com';
    const resetLabel = 'Copy email address';
    let resetTimer = null;

    function resetCopyButton() {
      copyButton.textContent = resetLabel;
      copyButton.classList.remove('copied');
      resetTimer = null;
    }

    async function writeClipboard(text) {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) {
          /* fall through to the legacy path below */
        }
      }
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('aria-hidden', 'true');
      field.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      return copied;
    }

    copyButton.addEventListener('click', async function () {
      try {
        const copied = await writeClipboard(email);
        if (!copied) throw new Error('Copy command unavailable');
        copyButton.textContent = 'Copied to clipboard ✓';
        copyButton.classList.remove('copied');
        void copyButton.offsetWidth;
        copyButton.classList.add('copied');
      } catch (error) {
        copyButton.textContent = 'Copy failed — select the email above';
        copyButton.classList.remove('copied');
      }

      if (resetTimer !== null) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(resetCopyButton, 2400);
    });
  }
})();
