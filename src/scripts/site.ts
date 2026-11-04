const doc = document;
const root = doc.documentElement;
const header = doc.querySelector<HTMLElement>('[data-site-header]');
const progress = doc.querySelector<HTMLElement>('[data-scroll-progress]');
const backToTop = doc.querySelector<HTMLButtonElement>('[data-back-to-top]');
const themeToggle = doc.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const navToggle = doc.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const navLinks = doc.querySelector<HTMLElement>('#nav-links');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   Theme
   -------------------------------------------------------------------------- */
const uiLang = root.lang === 'en' ? 'en' : 'es';

function applyTheme(theme: 'light' | 'dark') {
  root.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    /* storage may be unavailable */
  }
  if (themeToggle) {
    const isDark = theme === 'dark';
    themeToggle.setAttribute(
      'aria-label',
      isDark ? (uiLang === 'en' ? 'Switch to light theme' : 'Activar tema claro') : uiLang === 'en' ? 'Switch to dark theme' : 'Activar tema oscuro'
    );
    themeToggle.setAttribute('title', isDark ? (uiLang === 'en' ? 'Light theme' : 'Tema claro') : uiLang === 'en' ? 'Dark theme' : 'Tema oscuro');
  }
}

if (themeToggle) {
  const current = root.dataset.theme === 'dark' ? 'dark' : 'light';
  applyTheme(current);
  themeToggle.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
}

/* --------------------------------------------------------------------------
   Mobile navigation
   -------------------------------------------------------------------------- */
function closeNav() {
  if (!header) return;
  header.dataset.open = 'false';
  navToggle?.setAttribute('aria-expanded', 'false');
}

if (navToggle && header) {
  navToggle.addEventListener('click', () => {
    const isOpen = header.dataset.open === 'true';
    header.dataset.open = String(!isOpen);
    navToggle.setAttribute('aria-expanded', String(!isOpen));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav();
  });
}

/* --------------------------------------------------------------------------
   Scroll progress, sticky header and back-to-top
   -------------------------------------------------------------------------- */
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const height = doc.documentElement.scrollHeight - window.innerHeight;

  if (progress) {
    progress.style.width = `${height > 0 ? Math.min(100, (y / height) * 100) : 0}%`;
  }

  header?.classList.toggle('is-scrolled', y > 8);
  backToTop?.classList.toggle('is-visible', y > 520);
  ticking = false;
}

window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  },
  { passive: true }
);

onScroll();

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
});

/* --------------------------------------------------------------------------
   Reveal on scroll
   -------------------------------------------------------------------------- */
const revealItems = Array.from(doc.querySelectorAll<HTMLElement>('.reveal'));

if (revealItems.length) {
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }
}

/* --------------------------------------------------------------------------
   Scrollspy for home sections
   -------------------------------------------------------------------------- */
const sectionLinks = Array.from(doc.querySelectorAll<HTMLAnchorElement>('[data-section-link]'));
const homeLink = doc.querySelector<HTMLAnchorElement>('[data-nav-home]');
const isHomePage = window.location.pathname === '/' || window.location.pathname === '/en/';

if (isHomePage && sectionLinks.length && 'IntersectionObserver' in window) {
  const sections = sectionLinks
    .map((link) => {
      const id = link.dataset.sectionLink;
      return id ? doc.getElementById(id) : null;
    })
    .filter((section): section is HTMLElement => Boolean(section));

  const setActive = (id: string | null) => {
    sectionLinks.forEach((link) => {
      const active = link.dataset.sectionLink === id;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (homeLink) {
      const atTop = id === null;
      homeLink.classList.toggle('is-active', atTop);
      if (atTop) {
        homeLink.setAttribute('aria-current', 'page');
      } else {
        homeLink.removeAttribute('aria-current');
      }
    }
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible[0]) {
        setActive(visible[0].target.id);
      }
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.15, 0.4] }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY < 120) setActive(null);
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   Current section link for page loads with a hash
   -------------------------------------------------------------------------- */
if (window.location.hash) {
  const id = window.location.hash.slice(1);
  const target = doc.getElementById(id);
  if (target) {
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'start' });
    });
  }
}

/* --------------------------------------------------------------------------
   CV request form (opens the visitor's email client)
   -------------------------------------------------------------------------- */
doc.querySelectorAll<HTMLFormElement>('[data-cv-request-form]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const target = form.dataset.email;
    if (!target) return;

    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const isEnglish = form.dataset.lang === 'en';
    const subject = isEnglish
      ? `CV request from ${name || 'a visitor'}`
      : `Solicitud de hoja de vida de ${name || 'un visitante'}`;
    const body = isEnglish
      ? `Hi Andrés,\n\n${message}\n\nName: ${name}\nEmail: ${email}`
      : `Hola Andrés,\n\n${message}\n\nNombre: ${name}\nCorreo: ${email}`;

    const status = form.querySelector<HTMLElement>('[data-form-status]');
    if (status) {
      status.textContent = isEnglish ? 'Opening your email app…' : 'Abriendo tu cliente de correo…';
    }

    window.location.href = `mailto:${target}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
});

export {};
