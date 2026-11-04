const doc = document;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = doc.documentElement.lang === 'en' ? 'en' : 'es';

/* --------------------------------------------------------------------------
   Typed roles
   -------------------------------------------------------------------------- */
const typedElement = doc.querySelector<HTMLElement>('.typed-role');

if (typedElement) {
  const roles: string[] = JSON.parse(typedElement.dataset.roles ?? '[]');

  if (roles.length > 1 && !reduceMotion) {
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = false;

    const render = () => {
      typedElement.textContent = roles[roleIndex].slice(0, charIndex);
    };

    const step = () => {
      const current = roles[roleIndex];

      if (!deleting) {
        charIndex = Math.min(current.length, charIndex + 1);
        render();

        if (charIndex === current.length) {
          deleting = true;
          window.setTimeout(step, 2600);
        } else {
          window.setTimeout(step, 62);
        }
        return;
      }

      charIndex = Math.max(0, charIndex - 1);
      render();

      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(step, 350);
        return;
      }

      window.setTimeout(step, 30);
    };

    render();
    window.setTimeout(() => {
      deleting = true;
      step();
    }, 4200);
  }
}

/* --------------------------------------------------------------------------
   Animated counters
   -------------------------------------------------------------------------- */
const counters = Array.from(doc.querySelectorAll<HTMLElement>('.stat-number[data-count]'));

function animateCounter(element: HTMLElement) {
  const target = Number.parseInt(element.dataset.count ?? '0', 10);
  if (!Number.isFinite(target)) return;

  if (reduceMotion) {
    element.textContent = String(target);
    return;
  }

  const duration = 1100;
  const start = performance.now();

  const frame = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(target * eased));
    if (progress < 1) window.requestAnimationFrame(frame);
  };

  window.requestAnimationFrame(frame);
}

if (counters.length) {
  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target as HTMLElement);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCounter);
  }
}

/* --------------------------------------------------------------------------
   Project filters
   -------------------------------------------------------------------------- */
const filterButtons = Array.from(doc.querySelectorAll<HTMLButtonElement>('.filter-btn[data-filter]'));
const projectCards = Array.from(doc.querySelectorAll<HTMLElement>('[data-projects] .project-card'));
const emptyState = doc.querySelector<HTMLElement>('[data-empty-state]');
const filterStatus = doc.querySelector<HTMLElement>('[data-filter-status]');

if (filterButtons.length && projectCards.length) {
  const applyFilter = (filter: string) => {
    let visible = 0;

    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    projectCards.forEach((card) => {
      const categories = (card.dataset.categories ?? '').split(/\s+/).filter(Boolean);
      const show = filter === 'all' || categories.includes(filter);
      card.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });

    if (emptyState) emptyState.hidden = visible !== 0;

    if (filterStatus) {
      filterStatus.textContent =
        lang === 'en'
          ? `${visible} project${visible === 1 ? '' : 's'} shown`
          : `${visible} proyecto${visible === 1 ? '' : 's'} mostrado${visible === 1 ? '' : 's'}`;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter ?? 'all'));
  });
}

/* --------------------------------------------------------------------------
   Copy email
   -------------------------------------------------------------------------- */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = doc.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    doc.body.appendChild(area);
    area.select();
    const ok = doc.execCommand('copy');
    area.remove();
    return ok;
  }
}

doc.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((button) => {
  const email = button.dataset.copyEmail;
  const label = button.querySelector<HTMLElement>('[data-copy-label]');
  const copiedLabel = button.dataset.copiedLabel ?? 'Copied';
  const originalLabel = label?.textContent ?? '';

  button.addEventListener('click', async () => {
    if (!email) return;
    const copied = await copyText(email);
    if (!copied) return;

    button.classList.add('is-copied');
    if (label) label.textContent = copiedLabel;
    button.setAttribute('aria-live', 'polite');

    window.setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = originalLabel;
    }, 2200);
  });
});

/* --------------------------------------------------------------------------
   Subtle 3D tilt
   -------------------------------------------------------------------------- */
const tiltElements = Array.from(doc.querySelectorAll<HTMLElement>('[data-tilt]'));
const canTilt = window.matchMedia('(pointer: fine)').matches && !reduceMotion;

if (canTilt) {
  tiltElements.forEach((element) => {
    let frame = 0;

    element.addEventListener('pointermove', (event) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 5).toFixed(2);
        const rotateY = (x * 5).toFixed(2);
        element.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
        frame = 0;
      });
    });

    element.addEventListener('pointerleave', () => {
      element.style.transform = '';
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    });
  });
}

/* --------------------------------------------------------------------------
   GitHub repositories
   -------------------------------------------------------------------------- */
const githubGrid = doc.querySelector<HTMLElement>('[data-github-grid]');
const languageColors: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C++': '#f34b7d',
  Java: '#b07219',
  Go: '#00ADD8',
  HCL: '#844FBA',
  Shell: '#89e051',
  Vue: '#41b883'
};

function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-CO', {
      year: 'numeric',
      month: 'short'
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function createRepoCard(repo: {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
}): HTMLElement {
  const card = doc.createElement('article');
  card.className = 'repo-card';

  const title = doc.createElement('h3');
  title.className = 'repo-name';

  const icon = doc.createElement('i');
  icon.className = 'fa-brands fa-github';
  icon.setAttribute('aria-hidden', 'true');

  const link = doc.createElement('a');
  link.href = repo.html_url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = repo.name;

  title.append(icon, link);

  const description = doc.createElement('p');
  description.className = 'repo-desc';
  description.textContent = repo.description ?? (lang === 'en' ? 'No description yet.' : 'Sin descripción todavía.');

  const meta = doc.createElement('div');
  meta.className = 'repo-meta';

  if (repo.language) {
    const language = doc.createElement('span');
    language.className = 'repo-lang';
    const dot = doc.createElement('span');
    dot.className = 'repo-dot';
    dot.style.background = languageColors[repo.language] ?? 'var(--accent)';
    language.append(dot, document.createTextNode(repo.language));
    meta.append(language);
  }

  const stars = doc.createElement('span');
  stars.title = lang === 'en' ? 'Stars' : 'Estrellas';
  stars.innerHTML = '<i class="fa-regular fa-star" aria-hidden="true"></i>';
  stars.append(document.createTextNode(String(repo.stargazers_count)));

  const forks = doc.createElement('span');
  forks.title = lang === 'en' ? 'Forks' : 'Forks';
  forks.innerHTML = '<i class="fa-solid fa-code-fork" aria-hidden="true"></i>';
  forks.append(document.createTextNode(String(repo.forks_count)));

  const updated = doc.createElement('span');
  updated.title = lang === 'en' ? 'Last update' : 'Última actualización';
  updated.innerHTML = '<i class="fa-regular fa-clock" aria-hidden="true"></i>';
  updated.append(document.createTextNode(formatDate(repo.pushed_at)));

  meta.append(stars, forks, updated);
  card.append(title, description, meta);

  return card;
}

async function loadRepos() {
  if (!githubGrid) return;

  const user = githubGrid.dataset.user;
  if (!user) return;

  const emptyLabel = githubGrid.dataset.emptyLabel ?? 'No repositories to show.';
  const retryLabel = githubGrid.dataset.retryLabel ?? 'Retry';
  const cacheKey = `gh-repos:${user}`;
  let cached: { timestamp: number; data: unknown } | null = null;

  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (raw) cached = JSON.parse(raw) as { timestamp: number; data: unknown };
  } catch {
    cached = null;
  }

  const renderError = () => {
    githubGrid.replaceChildren();
    const wrapper = doc.createElement('div');
    wrapper.className = 'github-error';

    const message = doc.createElement('p');
    message.textContent = emptyLabel;

    const retry = doc.createElement('button');
    retry.type = 'button';
    retry.textContent = retryLabel;
    retry.addEventListener('click', () => loadRepos());

    wrapper.append(message, retry);
    githubGrid.append(wrapper);
    githubGrid.setAttribute('aria-busy', 'false');
  };

  const render = (repos: Array<Parameters<typeof createRepoCard>[0]>) => {
    githubGrid.replaceChildren(...repos.map(createRepoCard));
    githubGrid.setAttribute('aria-busy', 'false');
  };

  try {
    let repos: Array<Parameters<typeof createRepoCard>[0]>;

    if (cached && Date.now() - cached.timestamp < 10 * 60 * 1000) {
      repos = cached.data as Array<Parameters<typeof createRepoCard>[0]>;
    } else {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=updated`,
        { headers: { Accept: 'application/vnd.github+json' } }
      );

      if (!response.ok) throw new Error(`GitHub API ${response.status}`);
      const all = (await response.json()) as Array<Parameters<typeof createRepoCard>[0] & {
        fork: boolean;
        archived: boolean;
      }>;

      repos = all
        .filter((repo) => !repo.fork && !repo.archived && repo.name !== user && !repo.name.endsWith('.github.io'))
        .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
        .slice(0, 6);

      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: repos }));
      } catch {
        /* storage may be unavailable */
      }
    }

    if (!repos.length) {
      renderError();
      return;
    }

    render(repos);
  } catch {
    renderError();
  }
}

loadRepos();

export {};
