(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const themeToggle = document.getElementById('theme-toggle');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const toastEl = document.getElementById('toast');
  const printBtn = document.getElementById('print-cv');
  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Toast helper
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // Theme persistence (light default, respects saved preference or OS dark mode)
  const storedTheme = localStorage.getItem('portfolio-theme');
  const initialTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.setAttribute('data-theme', initialTheme);

  function updateThemeAria(theme) {
    if (!themeToggle) return;
    themeToggle.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'
    );
  }
  updateThemeAria(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
      updateThemeAria(next);
    });
  }

  // Mobile menu
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
      });
    });
  }

  // Header scroll border
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
    if (window.scrollY < 120) {
      document.querySelectorAll('.nav-links a.active').forEach((a) => a.classList.remove('active'));
    }
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // Active nav link on scroll
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navAnchors.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Experience filters
  const filterButtons = document.querySelectorAll('.filter-btn');
  const timelineItems = document.querySelectorAll('.timeline-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      timelineItems.forEach((item) => {
        const match = target === 'all' || item.dataset.category === target;
        item.classList.toggle('hidden', !match);
        if (match) item.classList.add('visible');
      });
    });
  });

  // Copy contact buttons
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copié : ${value}`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(`Copié : ${value}`);
      }
    });
  });

  // Print CV
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Contact form (mailto & WhatsApp)
  const form = document.getElementById('contact-form');
  const whatsappBtn = document.getElementById('send-whatsapp');

  function getFormValues() {
    const name = document.getElementById('sender-name')?.value.trim() || '';
    const subject = document.getElementById('sender-subject')?.value.trim() || '';
    const message = document.getElementById('sender-message')?.value.trim() || '';
    return { name, subject, message };
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { name, subject, message } = getFormValues();
      const fullBody = `Bonjour Barthélémy,\n\n${message}\n\nCordialement,\n${name}`;
      const mailto = `mailto:barthelemylaima@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
      window.location.href = mailto;
      showToast('Ouverture de votre messagerie…');
    });
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      const { name, subject, message } = getFormValues();
      if (!message) {
        showToast('Écrivez d’abord votre message.');
        document.getElementById('sender-message')?.focus();
        return;
      }
      const text = [
        'Bonjour Barthélémy,',
        subject ? `Objet : ${subject}` : '',
        message,
        name ? `— ${name}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
      window.open(`https://wa.me/2290194503650?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
      showToast('Ouverture de WhatsApp…');
    });
  }
})();
