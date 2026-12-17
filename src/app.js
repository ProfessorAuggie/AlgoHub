import { mountDemo } from "./sort-demo.js";

const PLATFORMS = [
  {
    index: "01",
    role: "Learn · DSAlgoLab",
    name: "DSAlgoLab",
    description: "Learn DSA concepts through interactive explanations and visualizations.",
    cta: "Start Learning",
    url: "https://dsalgolab.vercel.app/",
    icon: "book",
  },
  {
    index: "02",
    role: "Practice · CodeNerve",
    name: "CodeNerve",
    description: "Solve coding problems and strengthen problem-solving skills.",
    cta: "Start Practicing",
    url: "https://codenerve.vercel.app/",
    icon: "code",
  },
  {
    index: "03",
    role: "Visualize · AlgoNerve",
    name: "AlgoNerve",
    description: "Explore algorithms through interactive, step-by-step visualizations.",
    cta: "Start Visualizing",
    url: "https://algonerve.vercel.app/",
    icon: "cube",
  },
];

const ICON_PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  code: '<path d="m17.5 16.5 4.5-4.5-4.5-4.5"/><path d="M6.5 7.5 2 12l4.5 4.5"/><path d="m14.2 4.5-4.4 15"/>',
  cube: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12.5 5.5 6.5 6.5-6.5 6.5"/>',
  down: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2"/><path d="M12 19.5v2"/><path d="M2.5 12h2"/><path d="M19.5 12h2"/><path d="m5.3 5.3 1.4 1.4"/><path d="m17.3 17.3 1.4 1.4"/><path d="m5.3 18.7 1.4-1.4"/><path d="m17.3 6.7 1.4-1.4"/>',
  menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};

const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;

const brandMark = `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" style="fill:var(--brand-tile)"/>
    <g fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
      <path d="M16 6.5 25 11l-9 4.5L7 11z" style="fill:var(--coral);stroke:var(--coral)"/>
      <path d="m7 16 9 4.5 9-4.5" style="stroke:var(--brand-line)"/>
      <path d="m7 21 9 4.5 9-4.5" style="stroke:var(--brand-line)"/>
    </g>
  </svg>`;

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("algohub:theme") || localStorage.getItem("dsalgolab:theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {}
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function init() {
  let theme = getInitialTheme();
  const app = document.getElementById("app");

  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#home" aria-label="AlgoHub home">
          <span class="brand__mark">${brandMark}</span>
          <span class="brand__name">Algo<mark>Hub</mark></span>
        </a>
        <nav class="nav" aria-label="Primary navigation">
          <a class="nav__item is-active" href="#home" aria-current="page">${icon("home")}<span>Home</span></a>
          <a class="nav__item" href="https://dsalgolab.vercel.app/">${icon("book")}<span>Learn</span></a>
          <a class="nav__item" href="https://codenerve.vercel.app/">${icon("code")}<span>Practice</span></a>
          <a class="nav__item" href="https://algonerve.vercel.app/">${icon("cube")}<span>Visualize</span></a>
        </nav>
        <div class="topbar__tools">
          <button class="tool-btn" id="theme-toggle" type="button" aria-label="Toggle color theme" title="Toggle color theme"></button>
          <button class="tool-btn topbar__menu" id="menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="mobile-nav">
            ${icon("menu")}
          </button>
        </div>
      </header>

      <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden>
        <a class="is-active" href="#home">${icon("home")} Home</a>
        <a href="https://dsalgolab.vercel.app/">${icon("book")} Learn — DSAlgoLab</a>
        <a href="https://codenerve.vercel.app/">${icon("code")} Practice — CodeNerve</a>
        <a href="https://algonerve.vercel.app/">${icon("cube")} Visualize — AlgoNerve</a>
      </nav>

      <main class="home" id="home">
        <section class="home-hero is-fresh" aria-labelledby="hero-heading">
          <div class="home-copy">
            <h1 id="hero-heading">
              <span>Learn.</span>
              <span>Practice.</span>
              <span class="home-accent">Visualize.<svg viewBox="0 0 410 22" preserveAspectRatio="none" aria-hidden="true"><path d="M2 16C78 -1 281 -6 406 13Q413 15 405 17C292 6 123 5 8 21Q-1 22 2 16Z"/></svg></span>
            </h1>
            <p>
              One calm starting point for data structures and algorithms — read step-by-step concepts, solve curated problems, and explore interactive visualizations.
            </p>
            <div class="home-actions">
              <a class="btn btn--primary" href="https://dsalgolab.vercel.app/">
                <span>Start Learning</span>
                ${icon("arrowRight")}
              </a>
              <button type="button" class="btn" id="browse-platforms">
                <span>Explore Platforms</span>
                ${icon("down")}
              </button>
            </div>
          </div>
          <div class="home-demo" id="hero-demo"></div>
        </section>

        <section class="platforms is-fresh" id="platforms" aria-labelledby="platforms-heading">
          <div class="platforms-head">
            <h2 id="platforms-heading" tabindex="-1">DSA Platforms <span>3</span></h2>
            <p class="platforms-sub">Choose where you want to jump in.</p>
          </div>
          <div class="platforms-grid">
            ${PLATFORMS.map(
              (p) => `
              <a class="card platform-card" href="${p.url}">
                <div class="platform-card__top">
                  <span class="platform-icon">${icon(p.icon)}</span>
                  <span class="platform-index">${p.index}</span>
                </div>
                <h3>${p.name}</h3>
                <span class="platform-role">${p.role}</span>
                <p>${p.description}</p>
                <div class="platform-cta">
                  <span class="platform-cta__btn">
                    <span>${p.cta}</span>
                    ${icon("arrowRight")}
                  </span>
                </div>
              </a>`,
            ).join("")}
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="footer-inner">
          <span>AlgoHub · Learn. Practice. Visualize.</span>
          <div class="footer-links">
            <a href="https://dsalgolab.vercel.app/">DSAlgoLab</a>
            <a href="https://codenerve.vercel.app/">CodeNerve</a>
            <a href="https://algonerve.vercel.app/">AlgoNerve</a>
          </div>
          <span>&copy; ${new Date().getFullYear()} AlgoHub · Built by Vaibhav Kushwaha</span>
        </div>
      </footer>
    </div>
  `;

  const themeBtn = app.querySelector("#theme-toggle");
  function syncTheme() {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#0b0c0e" : "#f7f4ee";
    themeBtn.innerHTML = icon(theme === "dark" ? "sun" : "moon");
    themeBtn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
    );
  }
  themeBtn.onclick = () => {
    theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("algohub:theme", theme);
    } catch {}
    syncTheme();
  };
  syncTheme();

  const menuBtn = app.querySelector("#menu-toggle");
  const mobileNav = app.querySelector("#mobile-nav");
  function setMenuOpen(open) {
    mobileNav.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.innerHTML = icon(open ? "close" : "menu");
  }
  menuBtn.onclick = () => setMenuOpen(mobileNav.hidden);
  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !mobileNav.hidden) {
      setMenuOpen(false);
      menuBtn.focus();
    }
  });

  app.querySelector("#browse-platforms").onclick = () => {
    const heading = app.querySelector("#platforms-heading");
    heading.focus({ preventScroll: true });
    app.querySelector("#platforms").scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  mountDemo(app.querySelector("#hero-demo"));
}

init();
