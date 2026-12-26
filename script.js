// Theme toggle with localStorage persistence
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('ritalin-theme', next);
  });
}

// Accessible mobile navigation drawer via native <dialog>
const mobileNav = document.getElementById('mobileNav');
const menuOpen = document.getElementById('menuOpen');
const menuClose = document.getElementById('menuClose');

if (mobileNav && menuOpen && menuClose) {
  menuOpen.addEventListener('click', () => {
    mobileNav.showModal();
    menuOpen.setAttribute('aria-expanded', 'true');
  });

  const closeMenu = () => {
    mobileNav.close();
    menuOpen.setAttribute('aria-expanded', 'false');
  };

  menuClose.addEventListener('click', closeMenu);
  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
  mobileNav.addEventListener('click', (event) => {
    if (event.target === mobileNav) closeMenu();
  });
}

// Service category filter tabs
const filterButtons = Array.from(document.querySelectorAll('.filter-pills .pill'));
const serviceCards = Array.from(document.querySelectorAll('#servicesGrid .service-card'));

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    serviceCards.forEach((card) => {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.hidden = !matches;
    });
  });

  // Keyboard arrow navigation between filter tabs
  button.addEventListener('keydown', (event) => {
    const idx = filterButtons.indexOf(button);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      filterButtons[(idx + 1) % filterButtons.length].focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      filterButtons[(idx - 1 + filterButtons.length) % filterButtons.length].focus();
    }
  });
});

// Project brief inquiry builder (zero-backend, hands off to Email / Clipboard)
const briefForm = document.getElementById('briefForm');
const formError = document.getElementById('formError');
const briefDialog = document.getElementById('briefDialog');
const briefPreview = document.getElementById('briefPreview');
const dialogClose = document.getElementById('dialogClose');
const mailLink = document.getElementById('mailLink');
const copyBrief = document.getElementById('copyBrief');

if (briefForm && briefDialog && briefPreview) {
  briefForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(briefForm);
    const name = String(data.get('name') || '').trim();
    const company = String(data.get('company') || '').trim();
    const service = String(data.get('service') || '').trim();
    const sector = String(data.get('sector') || '').trim();
    const details = String(data.get('details') || '').trim();

    if (!name || !details) {
      formError.textContent = 'Please enter your name and a brief description of your project.';
      formError.hidden = false;
      return;
    }

    formError.hidden = true;

    const lines = [
      'Hello Ritalin Company,',
      '',
      `Name: ${name}`,
      company ? `Company: ${company}` : null,
      `Service: ${service}`,
      `Industry: ${sector}`,
      '',
      'Project Details:',
      details,
    ].filter((line) => line !== null);

    const message = lines.join('\n');
    const encoded = encodeURIComponent(message);
    const subject = encodeURIComponent(`Project Inquiry — ${service}`);

    briefPreview.textContent = message;
    mailLink.href = `mailto:ariebrainware@ritalincompany.com?subject=${subject}&body=${encoded}`;

    briefDialog.showModal();
  });

  dialogClose.addEventListener('click', () => briefDialog.close());
  briefDialog.addEventListener('click', (event) => {
    if (event.target === briefDialog) briefDialog.close();
  });

  copyBrief.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(briefPreview.textContent);
      const original = copyBrief.textContent;
      copyBrief.textContent = 'Copied!';
      setTimeout(() => {
        copyBrief.textContent = original;
      }, 1800);
    } catch {
      copyBrief.textContent = 'Select text to copy';
    }
  });
}

// Fallback reveal for browsers without native CSS scroll-driven animations
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.animate(
            [
              { opacity: 0, transform: 'translateY(18px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
}
