import { LINKS, PLATFORMS, WORKFLOW_STEPS, TOPICS, ROADMAPS } from "./data.js";
import { illustrationDefs, topicArt } from "./art.js";
import { mountSortDemo } from "./sort-demo.js";
import {
  getTheme,
  saveTheme,
  getLayout,
  saveLayout,
  getProfile,
  saveProfile,
  getRecentTopics,
  recordTopicAccess,
  removeRecentTopic,
  getDoneTopics,
  toggleDoneTopic,
  getDoneUnits,
  toggleDoneUnit,
  getExternalProgressSummary,
  resetAllProgress,
} from "./storage.js";

const ICON_PATHS = {
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  code: '<path d="m17.5 16.5 4.5-4.5-4.5-4.5"/><path d="M6.5 7.5 2 12l4.5 4.5"/><path d="m14.2 4.5-4.4 15"/>',
  cube: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  chart: '<path d="M4.5 20.5v-7h4v7"/><path d="M10 20.5v-16h4v16"/><path d="M15.5 20.5v-11h4v11"/><path d="M3 20.5h18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.4-4.4"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12.5 5.5 6.5 6.5-6.5 6.5"/>',
  arrowUpRight: '<path d="M5.5 18.5 18 6M6.5 6H18v11.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2"/><path d="M12 19.5v2"/><path d="M2.5 12h2"/><path d="M19.5 12h2"/><path d="m5.3 5.3 1.4 1.4"/><path d="m17.3 17.3 1.4 1.4"/><path d="m5.3 18.7 1.4-1.4"/><path d="m17.3 6.7 1.4-1.4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20M4.5 6.5h.5M4.5 12h.5M4.5 17.5h.5"/>',
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
};

const icon = (name, cls = "") =>
  `<svg class="${cls ? `icon ${cls}` : "icon"}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;

const esc = (str) =>
  String(str ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]),
  );

const twoDigits = (n) => String(n).padStart(2, "0");

const brandMark = `
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" style="fill:var(--brand-tile)"/>
    <g fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
      <path d="M16 6.5 25 11l-9 4.5L7 11z" style="fill:var(--coral);stroke:var(--coral)"/>
      <path d="m7 16 9 4.5 9-4.5" style="stroke:var(--brand-line)"/>
      <path d="m7 21 9 4.5 9-4.5" style="stroke:var(--brand-line)"/>
    </g>
  </svg>`;

function shortcutLabel() {
  const platform = navigator.userAgentData?.platform || navigator.platform || "";
  return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘K" : "Ctrl K";
}

function formatRelativeTime(ts) {
  if (!ts) return "Saved";
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

// Build searchable index for Global Search (Ctrl+K / Cmd+K).
const SEARCH_ITEMS = [
  ...PLATFORMS.map((p) => ({
    group: "Platforms",
    id: `plat-${p.id}`,
    title: p.name,
    sub: p.tagline,
    url: p.url,
    icon: p.icon,
    external: true,
    topicId: null,
  })),
  ...TOPICS.map((t) => ({
    group: "Topics",
    id: `topic-${t.id}`,
    title: t.title,
    sub: t.summary,
    url: t.learnUrl,
    icon: "book",
    external: false,
    topicId: t.id,
  })),
  ...TOPICS.flatMap((t) =>
    t.lessons.map((l) => ({
      group: "DSAlgoLab Lessons",
      id: `lesson-${t.id}-${l.title}`,
      title: l.title,
      sub: `${t.title} · DSAlgoLab interactive lesson`,
      url: l.url,
      icon: "book",
      external: true,
      topicId: t.id,
    })),
  ),
  ...ROADMAPS.map((r) => ({
    group: "Roadmaps",
    id: `road-${r.id}`,
    title: r.title,
    sub: `${r.track} · ${r.summary}`,
    url: r.url,
    icon: "map",
    external: false,
    roadmapId: r.id,
  })),
];

function initApp() {
  let theme = getTheme();
  let layout = getLayout();
  let topicFilter = "all";
  let activeWorkflowId = "learn";
  let profile = getProfile();
  let recentTopics = getRecentTopics();
  let doneTopics = getDoneTopics();
  let doneUnits = getDoneUnits();
  let finderIndex = 0;

  const root = document.getElementById("app");
  root.innerHTML = `
    ${illustrationDefs}
    <header class="topbar">
      <button class="tool-btn tool-btn--icon topbar__menu" id="menu-open" type="button" aria-label="Open navigation menu" aria-expanded="false">
        ${icon("menu")}
      </button>
      <a class="brand" href="#home" aria-label="AlgoHub home">
        <span class="brand__mark">${brandMark}</span>
        <span class="brand__name">Algo<mark>Hub</mark></span>
      </a>
      <nav class="nav" aria-label="Primary navigation">
        <a class="nav__item is-active" href="#home" aria-current="page">${icon("home")}<span>Home</span></a>
        <a class="nav__item" href="${LINKS.dsalgolab}" target="_blank" rel="noopener noreferrer">${icon("book")}<span>Learn</span></a>
        <a class="nav__item" href="https://codenerve.vercel.app/problems" target="_blank" rel="noopener noreferrer">${icon("code")}<span>Practice</span></a>
        <a class="nav__item" href="${LINKS.algonerve}" target="_blank" rel="noopener noreferrer">${icon("cube")}<span>Visualize</span></a>
        <a class="nav__item" href="#roadmaps">${icon("map")}<span>Roadmaps</span></a>
        <a class="nav__item" href="#continue-learning">${icon("chart")}<span>Dashboard</span></a>
      </nav>
      <div class="topbar__tools">
        <button class="search" id="search-open" type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label="Global search">
          ${icon("search")}
          <span class="search__hint">Search topics, roadmaps...</span>
          <kbd>${shortcutLabel()}</kbd>
        </button>
        <button class="tool-btn tool-btn--icon" id="theme-toggle" type="button" aria-label="Toggle color theme" title="Toggle color theme"></button>
        <button class="tool-btn profile-btn" id="profile-open" type="button" aria-haspopup="dialog" title="Learner profile & progress">
          <span class="profile-avatar" id="profile-avatar"></span>
          <span class="profile-name" id="profile-name"></span>
        </button>
      </div>
    </header>

    <div class="scrim" id="drawer-scrim"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation">
      <div class="mobile-drawer__head">
        <span class="brand__name">Algo<mark>Hub</mark></span>
        <button class="home-close" id="menu-close" type="button" aria-label="Close navigation menu">${icon("close")}</button>
      </div>
      <nav class="mobile-drawer__links">
        <a href="#home" class="is-active" data-drawer-link>${icon("home")} Home</a>
        <a href="${LINKS.dsalgolab}" target="_blank" rel="noopener noreferrer" data-drawer-link>${icon("book")} Learn · DSAlgoLab</a>
        <a href="https://codenerve.vercel.app/problems" target="_blank" rel="noopener noreferrer" data-drawer-link>${icon("code")} Practice · CodeNerve</a>
        <a href="${LINKS.algonerve}" target="_blank" rel="noopener noreferrer" data-drawer-link>${icon("cube")} Visualize · AlgoNerve</a>
        <a href="#topics" data-drawer-link>${icon("grid")} Explore Topics</a>
        <a href="#roadmaps" data-drawer-link>${icon("map")} Learning Roadmaps</a>
        <a href="#continue-learning" data-drawer-link>${icon("chart")} Dashboard & Progress</a>
      </nav>
    </aside>

    <main class="home" id="home">
      <!-- 2. HERO SECTION -->
      <section class="home-hero" aria-labelledby="hero-heading">
        <div class="home-copy">
          <span class="eyebrow hero-eyebrow">
            <span class="hero-dot" aria-hidden="true"></span>
            YOUR COMPLETE DSA LEARNING ECOSYSTEM
          </span>
          <h1 id="hero-heading">
            <span>Learn.</span>
            <span>Practice.</span>
            <span class="home-accent">Visualize.<svg viewBox="0 0 410 22" preserveAspectRatio="none" aria-hidden="true"><path d="M2 16C78 -1 281 -6 406 13Q413 15 405 17C292 6 123 5 8 21Q-1 22 2 16Z"/></svg></span>
          </h1>
          <p>
            Master data structures and algorithms through interactive lessons, hands-on coding practice and real-time algorithm visualizations.
          </p>
          <div class="home-actions">
            <a class="btn btn--primary" id="hero-start" href="${LINKS.dsalgolab}" target="_blank" rel="noopener noreferrer">
              <span>Start Learning</span>
              ${icon("arrowRight")}
            </a>
            <a class="btn" id="hero-viz" href="${LINKS.algonerve}" target="_blank" rel="noopener noreferrer">
              <span>Explore Visualizations</span>
              ${icon("arrowUpRight")}
            </a>
          </div>
          <a class="home-recent" id="hero-resume" href="#continue-learning" hidden>
            ${icon("book")}
            <span></span>
          </a>
        </div>
        <div class="home-demo" id="hero-demo"></div>
      </section>

      <!-- 3. THREE PLATFORM CARDS -->
      <section class="section" id="platforms" aria-labelledby="platforms-heading">
        <header class="section-head">
          <div>
            <span class="eyebrow">Ecosystem Platforms</span>
            <h2 id="platforms-heading">Three specialized workspaces <span class="pill-count">3 apps</span></h2>
            <p>Move seamlessly between visual concepts, coding roadmaps, and interactive algorithm simulations.</p>
          </div>
        </header>
        <div class="platforms-grid">
          ${PLATFORMS.map(
            (p) => `
            <article class="card platform-card">
              <div class="platform-card__top">
                <span class="platform-icon">${icon(p.icon)}</span>
                <span class="platform-step">${p.step}</span>
              </div>
              <h3>${p.name}</h3>
              <p>${p.tagline}</p>
              <ul class="platform-meta">
                ${p.highlights.map((h) => `<li>${icon("check")}<span>${h}</span></li>`).join("")}
              </ul>
              <div class="platform-card__foot">
                <span class="platform-badge">${p.meta}</span>
                <a class="btn btn--primary btn--sm" href="${p.url}" target="_blank" rel="noopener noreferrer" data-platform-launch="${p.id}">
                  <span>${p.cta}</span>
                  ${icon("arrowUpRight")}
                </a>
              </div>
            </article>`,
          ).join("")}
        </div>
      </section>

      <!-- 4. UNIFIED LEARNING WORKFLOW -->
      <section class="section" id="workflow" aria-labelledby="workflow-heading">
        <header class="section-head">
          <div>
            <span class="eyebrow">How It Connects</span>
            <h2 id="workflow-heading">Unified learning workflow</h2>
            <p>Follow the four-stage loop across DSAlgoLab, AlgoNerve, and CodeNerve.</p>
          </div>
        </header>
        <div class="workflow-rail" id="workflow-rail" role="tablist" aria-label="Learning workflow stages">
          ${WORKFLOW_STEPS.map(
            (step) => `
            <button type="button" class="workflow-step ${step.id === activeWorkflowId ? "is-active" : ""}" role="tab" aria-selected="${step.id === activeWorkflowId}" data-workflow="${step.id}">
              <span class="workflow-num">${step.num}</span>
              <strong>${step.title}</strong>
              <span>${step.platform}</span>
            </button>`,
          ).join("")}
        </div>
        <div class="card workflow-detail" id="workflow-detail"></div>
      </section>

      <!-- 5. EXPLORE BY TOPIC -->
      <section class="section" id="topics" aria-labelledby="topics-heading">
        <header class="section-head">
          <div>
            <span class="eyebrow">Curriculum Index</span>
            <h2 id="topics-heading">Explore by topic <span class="pill-count" id="topics-count">${TOPICS.length}</span></h2>
            <p>Select any topic to open its DSAlgoLab lessons, AlgoNerve simulation, and CodeNerve problems.</p>
          </div>
          <div class="topics-toolbar">
            <div class="filter-pills" role="group" aria-label="Filter topics by category">
              <button type="button" class="filter-pill" data-topic-filter="all" aria-pressed="true">All</button>
              <button type="button" class="filter-pill" data-topic-filter="structures" aria-pressed="false">Data Structures</button>
              <button type="button" class="filter-pill" data-topic-filter="algorithms" aria-pressed="false">Algorithms</button>
              <button type="button" class="filter-pill" data-topic-filter="paradigms" aria-pressed="false">Paradigms</button>
            </div>
            <div class="home-layout" role="group" aria-label="Topic layout">
              <button type="button" data-view="grid" aria-label="Grid view" title="Grid view" aria-pressed="${layout === "grid"}">${icon("grid")}</button>
              <button type="button" data-view="list" aria-label="List view" title="List view" aria-pressed="${layout === "list"}">${icon("list")}</button>
            </div>
          </div>
        </header>
        <div class="home-chapters" id="topics-grid" data-layout="${layout}"></div>
      </section>

      <!-- 6. CONTINUE LEARNING -->
      <section class="section" id="continue-learning" aria-labelledby="continue-heading">
        <header class="section-head">
          <div>
            <span class="eyebrow">Your Progress</span>
            <h2 id="continue-heading">Continue learning</h2>
            <p>Recently accessed topics and saved milestones stored locally in your browser.</p>
          </div>
          <button type="button" class="btn btn--sm" id="open-dashboard-modal">Edit Profile &amp; Track</button>
        </header>
        <div class="continue-grid" id="continue-container"></div>
      </section>

      <!-- 7. LEARNING ROADMAPS -->
      <section class="section" id="roadmaps" aria-labelledby="roadmaps-heading">
        <header class="section-head">
          <div>
            <span class="eyebrow">Guided Tracks</span>
            <h2 id="roadmaps-heading">Learning roadmaps <span class="pill-count">${ROADMAPS.length}</span></h2>
            <p>Structured tracks reusing CodeNerve's Global DSA, C++ &amp; OOP, and official LPU CSE syllabi.</p>
          </div>
          <a class="btn btn--sm" href="https://codenerve.vercel.app/roadmap" target="_blank" rel="noopener noreferrer">
            Open CodeNerve Roadmaps ${icon("arrowUpRight")}
          </a>
        </header>
        <div class="roadmaps-grid" id="roadmaps-grid"></div>
      </section>
    </main>

    <!-- 8. FOOTER -->
    <footer class="site-footer">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="#home">
            <span class="brand__mark">${brandMark}</span>
            <span class="brand__name">Algo<mark>Hub</mark></span>
          </a>
          <p>
            Unified entry point for DSAlgoLab, CodeNerve, and AlgoNerve — combining conceptual diagrams, guided roadmaps, coding problems, and live algorithm simulations.
          </p>
        </div>
        <div class="footer-col">
          <h4>Platforms</h4>
          <ul>
            <li><a href="${LINKS.dsalgolab}" target="_blank" rel="noopener noreferrer">DSAlgoLab — Concepts ${icon("arrowUpRight")}</a></li>
            <li><a href="${LINKS.codenerve}" target="_blank" rel="noopener noreferrer">CodeNerve — Practice ${icon("arrowUpRight")}</a></li>
            <li><a href="${LINKS.algonerve}" target="_blank" rel="noopener noreferrer">AlgoNerve — Visualize ${icon("arrowUpRight")}</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Resources</h4>
          <ul>
            <li><a href="#topics">Explore by Topic</a></li>
            <li><a href="#roadmaps">Learning Roadmaps</a></li>
            <li><a href="https://dsalgolab.vercel.app/#/cheatsheets" target="_blank" rel="noopener noreferrer">DSAlgoLab Cheatsheets ${icon("arrowUpRight")}</a></li>
            <li><a href="https://codenerve.vercel.app/syllabus" target="_blank" rel="noopener noreferrer">LPU CSE202 &amp; CSE205 Syllabus ${icon("arrowUpRight")}</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>GitHub Repositories</h4>
          <ul>
            <li><a href="${LINKS.github.algohub}" target="_blank" rel="noopener noreferrer">${icon("github")} AlgoHub</a></li>
            <li><a href="${LINKS.github.algolab}" target="_blank" rel="noopener noreferrer">${icon("github")} AlgoLab (DSAlgoLab)</a></li>
            <li><a href="${LINKS.github.codenerve}" target="_blank" rel="noopener noreferrer">${icon("github")} CodeNerve</a></li>
            <li><a href="${LINKS.github.algonerve}" target="_blank" rel="noopener noreferrer">${icon("github")} AlgoNerve</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${new Date().getFullYear()} AlgoHub. Part of the DSAlgoLab, CodeNerve &amp; AlgoNerve learning ecosystem.</span>
        <span>All progress is saved locally in your browser.</span>
      </div>
    </footer>

    <!-- Topic & Roadmap Detail Dialog -->
    <dialog class="home-dialog" id="detail-dialog" aria-labelledby="dialog-title"></dialog>

    <!-- User Profile & Progress Modal -->
    <dialog class="home-dialog" id="profile-dialog" aria-labelledby="profile-dialog-title"></dialog>

    <!-- Global Search Command Palette -->
    <div class="finder" id="finder" role="dialog" aria-modal="true" aria-label="Global search" hidden>
      <div class="finder__panel">
        <label class="finder__field">
          ${icon("search")}
          <input id="finder-input" type="search" placeholder="Search topics, lessons, roadmaps, or visualizers..." autocomplete="off" />
          <kbd>Esc</kbd>
        </label>
        <div class="finder__list" id="finder-list" role="listbox"></div>
        <div class="finder__foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>Enter</kbd> Open</span>
          <span class="finder__count" id="finder-count"></span>
        </div>
      </div>
    </div>
  `;

  const detailDialog = root.querySelector("#detail-dialog");
  const profileDialog = root.querySelector("#profile-dialog");
  const finder = root.querySelector("#finder");
  const finderInput = root.querySelector("#finder-input");
  const finderList = root.querySelector("#finder-list");
  const finderCount = root.querySelector("#finder-count");
  const drawer = root.querySelector("#mobile-drawer");
  const scrim = root.querySelector("#drawer-scrim");
  const menuOpenBtn = root.querySelector("#menu-open");

  function syncThemeUI() {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#0b0c0e" : "#f7f4ee";
    const btn = root.querySelector("#theme-toggle");
    btn.innerHTML = icon(theme === "dark" ? "sun" : "moon");
    btn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
    );
  }

  function syncProfileUI() {
    const initials = (profile.name || "G").trim().slice(0, 2).toUpperCase();
    root.querySelector("#profile-avatar").textContent = initials;
    root.querySelector("#profile-name").textContent = profile.name || "Guest Learner";
  }

  function renderWorkflowDetail() {
    const step = WORKFLOW_STEPS.find((s) => s.id === activeWorkflowId) || WORKFLOW_STEPS[0];
    const isHash = step.url.startsWith("#");
    root.querySelector("#workflow-detail").innerHTML = `
      <div class="workflow-detail__copy">
        <span class="eyebrow">Step ${step.num} · ${esc(step.platform)}</span>
        <h3>${esc(step.title)}</h3>
        <p>${esc(step.summary)}</p>
      </div>
      <a class="btn btn--primary" href="${step.url}" ${isHash ? "" : 'target="_blank" rel="noopener noreferrer"'}>
        <span>${esc(step.actionLabel)}</span>
        ${icon(isHash ? "arrowRight" : "arrowUpRight")}
      </a>
    `;
  }

  function renderTopics() {
    const grid = root.querySelector("#topics-grid");
    const filtered =
      topicFilter === "all" ? TOPICS : TOPICS.filter((t) => t.category === topicFilter);
    root.querySelector("#topics-count").textContent = String(filtered.length);
    grid.dataset.layout = layout;
    grid.innerHTML = filtered
      .map((topic, idx) => {
        const isDone = doneTopics.includes(topic.id);
        return `
          <button type="button" class="home-chapter card" data-topic-id="${topic.id}" aria-haspopup="dialog">
            <span class="home-index">${twoDigits(idx + 1)}</span>
            ${topicArt(topic.id)}
            <span class="home-chapter-info">
              <strong>${esc(topic.title)}</strong>
              <span>${isDone ? "Completed" : `${topic.lessons.length} ${topic.lessons.length === 1 ? "lesson" : "lessons"}`}</span>
            </span>
            <span class="home-go">${icon(isDone ? "check" : "arrowUpRight")}</span>
            <span class="home-meter" style="width:${isDone ? "100%" : "0%"}"></span>
          </button>`;
      })
      .join("");
  }

  function renderContinueLearning() {
    const container = root.querySelector("#continue-container");
    const resumeLink = root.querySelector("#hero-resume");
    const totalTopics = TOPICS.length;
    const completedCount = doneTopics.length;
    const inProgressCount = recentTopics.filter((r) => !doneTopics.includes(r.id)).length;
    const ext = getExternalProgressSummary();
    const pct = totalTopics ? Math.round((completedCount / totalTopics) * 100) : 0;
    const doneDeg = Math.round((completedCount / totalTopics) * 360);
    const startedDeg = Math.round(((completedCount + inProgressCount) / totalTopics) * 360);

    if (recentTopics.length > 0) {
      const latest = recentTopics[0];
      resumeLink.hidden = false;
      resumeLink.href = latest.url || "#continue-learning";
      if (!latest.url?.startsWith("#")) {
        resumeLink.target = "_blank";
        resumeLink.rel = "noopener noreferrer";
      }
      resumeLink.querySelector("span").textContent =
        `Resume: ${latest.title} (${latest.platform || "AlgoHub"})`;
    } else {
      resumeLink.hidden = true;
    }

    const recentHtml = recentTopics.length
      ? `<div class="recent-list">
          ${recentTopics
            .map((item) => {
              const isTopicDone = doneTopics.includes(item.id);
              return `
                <div class="recent-item">
                  <div class="recent-item__info">
                    <strong>${esc(item.title)}</strong>
                    <div class="recent-item__meta">
                      <span>${esc(item.platform || "AlgoHub")}</span>
                      <span>·</span>
                      <span>${esc(item.stepLabel || formatRelativeTime(item.accessedAt))}</span>
                      ${isTopicDone ? "<span>· Completed</span>" : ""}
                    </div>
                  </div>
                  <div class="recent-item__actions">
                    <a class="btn btn--primary btn--sm" href="${esc(item.url || LINKS.dsalgolab)}" target="_blank" rel="noopener noreferrer" data-resume-id="${esc(item.id)}">
                      Resume ${icon("arrowUpRight")}
                    </a>
                    <button type="button" class="btn btn--sm" data-toggle-done="${esc(item.id)}" aria-pressed="${isTopicDone}">
                      ${isTopicDone ? "Done ✓" : "Mark Done"}
                    </button>
                    <button type="button" class="home-close" data-remove-recent="${esc(item.id)}" aria-label="Remove ${esc(item.title)} from recent" title="Remove">
                      ${icon("close")}
                    </button>
                  </div>
                </div>`;
            })
            .join("")}
        </div>`
      : `<div class="empty-state">
          <strong>No saved progress in this browser yet</strong>
          <p>
            Open any topic, roadmap unit, or lesson below and AlgoHub will automatically track your recently accessed topics and completed milestones here.
          </p>
          <div class="dialog-actions">
            <a class="btn btn--primary btn--sm" href="https://dsalgolab.vercel.app/#/big-o/1" target="_blank" rel="noopener noreferrer" id="empty-start-btn">
              Start with Big-O Notation ${icon("arrowUpRight")}
            </a>
            <button type="button" class="btn btn--sm" id="empty-browse-btn">Browse Topics</button>
          </div>
        </div>`;

    container.innerHTML = `
      <div class="card progress-summary-card">
        <div class="progress-breakdown">
          <div class="progress-ring" style="--done-deg:${doneDeg}deg;--started-deg:${startedDeg}deg">
            <strong>${pct}%</strong>
            <small>${completedCount}/${totalTopics} topics</small>
          </div>
          <div class="progress-stats">
            <div class="stat-row">
              <span class="stat-dot" style="background:var(--coral)"></span>
              <span>Completed topics</span>
              <b>${completedCount}</b>
            </div>
            <div class="stat-row">
              <span class="stat-dot" style="background:var(--teal)"></span>
              <span>Recently active</span>
              <b>${recentTopics.length}</b>
            </div>
            <div class="stat-row">
              <span class="stat-dot" style="background:var(--paper-sunk-strong)"></span>
              <span>Roadmap units done</span>
              <b>${doneUnits.length}</b>
            </div>
            ${
              ext.dsaLessonsDone || ext.codeNerveSolved
                ? `<div class="stat-row"><span>External browser progress</span><b>${ext.dsaLessonsDone + ext.codeNerveSolved}</b></div>`
                : ""
            }
          </div>
        </div>
        <div class="progress-actions">
          <span class="platform-badge">Track: ${profile.track === "lpu" ? "LPU CSE202/205" : "Global DSA"}</span>
          ${
            recentTopics.length || completedCount || doneUnits.length
              ? `<button type="button" class="btn btn--sm" id="reset-progress-btn" style="margin-inline-start:auto">Reset Progress</button>`
              : ""
          }
        </div>
      </div>
      <div class="card recent-card">
        <div class="platform-card__top">
          <h3 class="card__title">Recently Accessed Topics</h3>
          <span class="platform-badge">${recentTopics.length ? `${recentTopics.length} recent` : "Ready to start"}</span>
        </div>
        ${recentHtml}
      </div>
    `;
  }

  function renderRoadmaps() {
    const grid = root.querySelector("#roadmaps-grid");
    grid.innerHTML = ROADMAPS.map((rm) => {
      const doneCount = rm.units.filter((_, i) => doneUnits.includes(`${rm.id}:${i}`)).length;
      const pct = Math.round((doneCount / rm.units.length) * 100);
      return `
        <article class="card roadmap-card">
          <div class="roadmap-card__top">
            <span class="eyebrow">${esc(rm.track)}</span>
            <span class="roadmap-level">${esc(rm.level)}</span>
          </div>
          <h3>${esc(rm.title)}</h3>
          <p>${esc(rm.summary)}</p>
          <div class="roadmap-progress">
            <span class="meter"><span style="width:${pct}%"></span></span>
            <span>${doneCount}/${rm.units.length} units</span>
          </div>
          <div class="roadmap-card__foot">
            <button type="button" class="btn btn--sm" data-roadmap-id="${rm.id}">
              View Roadmap
            </button>
            <a class="btn btn--primary btn--sm" href="${rm.url}" target="_blank" rel="noopener noreferrer" data-roadmap-launch="${rm.id}">
              Open Track ${icon("arrowUpRight")}
            </a>
          </div>
        </article>`;
    }).join("");
  }

  function openTopicDialog(topicId) {
    const topic = TOPICS.find((t) => t.id === topicId);
    if (!topic) return;
    recentTopics = recordTopicAccess({
      id: topic.id,
      title: topic.title,
      platform: "DSAlgoLab · AlgoNerve",
      url: topic.learnUrl,
      stepLabel: `${topic.lessons.length} lessons`,
    });
    renderContinueLearning();

    const isDone = doneTopics.includes(topic.id);
    detailDialog.innerHTML = `
      <header>
        ${topicArt(topic.id)}
        <div>
          <span class="eyebrow">${esc(topic.category)}</span>
          <h2 id="dialog-title">${esc(topic.title)}</h2>
        </div>
        <button class="home-close" type="button" data-close-dialog aria-label="Close dialog">${icon("close")}</button>
      </header>
      <div class="dialog-body">
        <p style="font-size:14px;color:var(--ink-2)">${esc(topic.summary)}</p>
        <div class="dialog-actions">
          <a class="btn btn--primary btn--sm" href="${topic.learnUrl}" target="_blank" rel="noopener noreferrer">Learn on DSAlgoLab ${icon("arrowUpRight")}</a>
          <a class="btn btn--sm" href="${topic.visualizeUrl}" target="_blank" rel="noopener noreferrer">${esc(topic.visualizerLabel)} ${icon("arrowUpRight")}</a>
          <a class="btn btn--sm" href="${topic.practiceUrl}" target="_blank" rel="noopener noreferrer">Practice on CodeNerve ${icon("arrowUpRight")}</a>
          <button type="button" class="btn btn--sm" id="dialog-mark-topic" aria-pressed="${isDone}">
            ${isDone ? "Completed ✓" : "Mark Completed"}
          </button>
        </div>
        <div>
          <span class="eyebrow" style="margin-bottom:8px">DSAlgoLab Lessons</span>
          <div class="dialog-list">
            ${topic.lessons
              .map(
                (lesson, i) => `
              <a class="dialog-row" href="${lesson.url}" target="_blank" rel="noopener noreferrer">
                <span class="dialog-num">${twoDigits(i + 1)}</span>
                <b>${esc(lesson.title)}</b>
                ${icon("arrowUpRight")}
              </a>`,
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
    detailDialog.querySelector("[data-close-dialog]").onclick = () => detailDialog.close();
    detailDialog.querySelector("#dialog-mark-topic").onclick = () => {
      doneTopics = toggleDoneTopic(topic.id);
      renderTopics();
      renderContinueLearning();
      openTopicDialog(topic.id);
    };
    if (!detailDialog.open) detailDialog.showModal();
  }

  function openRoadmapDialog(roadmapId) {
    const rm = ROADMAPS.find((r) => r.id === roadmapId);
    if (!rm) return;
    recentTopics = recordTopicAccess({
      id: `roadmap-${rm.id}`,
      title: rm.title,
      platform: "CodeNerve Roadmap",
      url: rm.url,
      stepLabel: `${rm.units.length} units`,
    });
    renderContinueLearning();

    detailDialog.innerHTML = `
      <header>
        <div>
          <span class="eyebrow">${esc(rm.sourceRef)}</span>
          <h2 id="dialog-title">${esc(rm.title)}</h2>
        </div>
        <button class="home-close" type="button" data-close-dialog aria-label="Close dialog">${icon("close")}</button>
      </header>
      <div class="dialog-body">
        <p style="font-size:14px;color:var(--ink-2)">${esc(rm.summary)}</p>
        <div class="dialog-actions">
          <a class="btn btn--primary btn--sm" href="${rm.url}" target="_blank" rel="noopener noreferrer">Open on CodeNerve ${icon("arrowUpRight")}</a>
          <a class="btn btn--sm" href="${rm.learnUrl}" target="_blank" rel="noopener noreferrer">Start Lessons ${icon("arrowUpRight")}</a>
        </div>
        <div>
          <span class="eyebrow" style="margin-bottom:8px">Roadmap Units (click check to track locally)</span>
          <div class="dialog-list">
            ${rm.units
              .map((u, idx) => {
                const key = `${rm.id}:${idx}`;
                const checked = doneUnits.includes(key);
                const targetUrl = u.learn || u.viz || u.practice || rm.url;
                const targetLabel = u.viz ? "Visualize" : u.learn ? "Learn" : "Practice";
                return `
                  <div class="dialog-row">
                    <button type="button" class="dialog-check" data-unit-key="${key}" aria-pressed="${checked}" aria-label="Toggle ${esc(u.title)} completed">
                      ${icon("check")}
                    </button>
                    <b>${esc(u.title)}</b>
                    <a class="btn btn--sm" href="${targetUrl}" target="_blank" rel="noopener noreferrer">${targetLabel} ${icon("arrowUpRight")}</a>
                  </div>`;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;
    detailDialog.querySelector("[data-close-dialog]").onclick = () => detailDialog.close();
    detailDialog.querySelectorAll("[data-unit-key]").forEach((btn) => {
      btn.onclick = () => {
        doneUnits = toggleDoneUnit(btn.dataset.unitKey);
        renderRoadmaps();
        renderContinueLearning();
        openRoadmapDialog(roadmapId);
      };
    });
    if (!detailDialog.open) detailDialog.showModal();
  }

  function openProfileDialog() {
    profileDialog.innerHTML = `
      <header>
        <div>
          <span class="eyebrow">Learner Profile</span>
          <h2 id="profile-dialog-title">Workspace Preferences</h2>
        </div>
        <button class="home-close" type="button" data-close-profile aria-label="Close profile dialog">${icon("close")}</button>
      </header>
      <form class="dialog-body" id="profile-form">
        <div class="field-group">
          <label for="pf-name">Display Name</label>
          <input class="field-input" id="pf-name" type="text" maxlength="40" value="${esc(profile.name)}" required />
        </div>
        <div class="field-group">
          <label for="pf-track">Primary Learning Track</label>
          <select class="field-input" id="pf-track">
            <option value="global" ${profile.track === "global" ? "selected" : ""}>Global DSA (Language-Agnostic)</option>
            <option value="lpu" ${profile.track === "lpu" ? "selected" : ""}>LPU B.Tech CSE (CSE202 / CSE205)</option>
          </select>
        </div>
        <div class="field-group">
          <label for="pf-goal">Current Focus Goal</label>
          <input class="field-input" id="pf-goal" type="text" maxlength="80" value="${esc(profile.goal || "")}" />
        </div>
        <div class="dialog-actions">
          <button type="submit" class="btn btn--primary btn--sm">Save Profile</button>
          <a class="btn btn--sm" href="https://codenerve.vercel.app/dashboard" target="_blank" rel="noopener noreferrer">
            CodeNerve Dashboard ${icon("arrowUpRight")}
          </a>
        </div>
      </form>
    `;
    profileDialog.querySelector("[data-close-profile]").onclick = () => profileDialog.close();
    profileDialog.querySelector("#profile-form").onsubmit = (e) => {
      e.preventDefault();
      profile = {
        name: profileDialog.querySelector("#pf-name").value.trim() || "Guest Learner",
        track: profileDialog.querySelector("#pf-track").value === "lpu" ? "lpu" : "global",
        goal: profileDialog.querySelector("#pf-goal").value.trim() || "Master DSA step by step",
      };
      saveProfile(profile);
      syncProfileUI();
      renderContinueLearning();
      profileDialog.close();
    };
    profileDialog.showModal();
  }

  // Global Search Finder
  function getFinderMatches(q) {
    const query = q.trim().toLowerCase();
    if (!query) return SEARCH_ITEMS.slice(0, 14);
    return SEARCH_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.sub.toLowerCase().includes(query) ||
        item.group.toLowerCase().includes(query),
    ).slice(0, 24);
  }

  function renderFinder() {
    const matches = getFinderMatches(finderInput.value);
    if (finderIndex >= matches.length) finderIndex = 0;
    finderCount.textContent = `${matches.length} ${matches.length === 1 ? "result" : "results"}`;
    if (!matches.length) {
      finderList.innerHTML = `<div class="empty-state" style="margin:12px"><strong>No matching topics or roadmaps</strong><p>Try searching for arrays, trees, Dijkstra, LPU CSE205, or dynamic programming.</p></div>`;
      return;
    }
    let lastGroup = "";
    finderList.innerHTML = matches
      .map((item, idx) => {
        const heading =
          item.group !== lastGroup
            ? `<div class="finder__section">${esc(item.group)}</div>`
            : "";
        lastGroup = item.group;
        return `
          ${heading}
          <button type="button" class="finder__row ${idx === finderIndex ? "is-selected" : ""}" role="option" aria-selected="${idx === finderIndex}" data-finder-idx="${idx}">
            <span class="finder__tile">${icon(item.icon)}</span>
            <span class="finder__text">
              <b>${esc(item.title)}</b>
              <small>${esc(item.sub)}</small>
            </span>
            ${icon(item.external ? "arrowUpRight" : "arrowRight")}
          </button>`;
      })
      .join("");
  }

  function activateFinderItem(item) {
    if (!item) return;
    closeFinder();
    if (item.topicId && !item.external) {
      openTopicDialog(item.topicId);
    } else if (item.roadmapId) {
      openRoadmapDialog(item.roadmapId);
    } else {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  }

  function openFinder() {
    finder.hidden = false;
    finderIndex = 0;
    finderInput.value = "";
    renderFinder();
    finderInput.focus();
  }

  function closeFinder() {
    finder.hidden = true;
  }

  function setDrawer(open) {
    drawer.classList.toggle("is-open", open);
    scrim.classList.toggle("is-open", open);
    menuOpenBtn.setAttribute("aria-expanded", String(open));
  }

  // Event wiring
  root.querySelector("#theme-toggle").onclick = () => {
    theme = theme === "dark" ? "light" : "dark";
    saveTheme(theme);
    syncThemeUI();
  };

  menuOpenBtn.onclick = () => setDrawer(true);
  root.querySelector("#menu-close").onclick = () => setDrawer(false);
  scrim.onclick = () => setDrawer(false);
  drawer.querySelectorAll("[data-drawer-link]").forEach((a) => {
    a.addEventListener("click", () => setDrawer(false));
  });

  root.querySelector("#search-open").onclick = openFinder;
  root.querySelector("#profile-open").onclick = openProfileDialog;

  finder.onclick = (e) => {
    if (e.target === finder) closeFinder();
    const row = e.target.closest("[data-finder-idx]");
    if (row) {
      const matches = getFinderMatches(finderInput.value);
      activateFinderItem(matches[Number(row.dataset.finderIdx)]);
    }
  };
  finderInput.addEventListener("input", () => {
    finderIndex = 0;
    renderFinder();
  });
  finderInput.addEventListener("keydown", (e) => {
    const matches = getFinderMatches(finderInput.value);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (matches.length) finderIndex = (finderIndex + 1) % matches.length;
      renderFinder();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (matches.length) finderIndex = (finderIndex - 1 + matches.length) % matches.length;
      renderFinder();
    } else if (e.key === "Enter" && matches.length) {
      e.preventDefault();
      activateFinderItem(matches[finderIndex]);
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (finder.hidden) openFinder();
      else closeFinder();
    } else if (e.key === "Escape") {
      if (!finder.hidden) closeFinder();
      if (drawer.classList.contains("is-open")) setDrawer(false);
    }
  });

  detailDialog.onclick = (e) => {
    if (e.target === detailDialog) detailDialog.close();
  };
  profileDialog.onclick = (e) => {
    if (e.target === profileDialog) profileDialog.close();
  };

  // Hero & Platform launch tracking
  root.querySelector("#hero-start").onclick = () => {
    recentTopics = recordTopicAccess({
      id: "foundations",
      title: "Complexity & Big-O",
      platform: "DSAlgoLab",
      url: "https://dsalgolab.vercel.app/#/big-o/1",
      stepLabel: "Lesson 1",
    });
    renderContinueLearning();
  };
  root.querySelector("#hero-viz").onclick = () => {
    recentTopics = recordTopicAccess({
      id: "sorting",
      title: "Sorting Visualizations",
      platform: "AlgoNerve",
      url: LINKS.algonerve,
      stepLabel: "Interactive Simulator",
    });
    renderContinueLearning();
  };
  root.querySelectorAll("[data-platform-launch]").forEach((link) => {
    link.addEventListener("click", () => {
      const p = PLATFORMS.find((item) => item.id === link.dataset.platformLaunch);
      if (!p) return;
      recentTopics = recordTopicAccess({
        id: `platform-${p.id}`,
        title: p.name,
        platform: p.name,
        url: p.url,
        stepLabel: p.cta,
      });
      renderContinueLearning();
    });
  });

  // Workflow tabs
  root.querySelector("#workflow-rail").onclick = (e) => {
    const btn = e.target.closest("[data-workflow]");
    if (!btn) return;
    activeWorkflowId = btn.dataset.workflow;
    root.querySelectorAll("[data-workflow]").forEach((el) => {
      const active = el.dataset.workflow === activeWorkflowId;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-selected", String(active));
    });
    renderWorkflowDetail();
  };

  // Topic filters & layout toggle
  root.querySelectorAll("[data-topic-filter]").forEach((btn) => {
    btn.onclick = () => {
      topicFilter = btn.dataset.topicFilter;
      root.querySelectorAll("[data-topic-filter]").forEach((el) =>
        el.setAttribute("aria-pressed", String(el === btn)),
      );
      renderTopics();
    };
  });
  root.querySelectorAll("[data-view]").forEach((btn) => {
    btn.onclick = () => {
      layout = btn.dataset.view;
      saveLayout(layout);
      root.querySelectorAll("[data-view]").forEach((el) =>
        el.setAttribute("aria-pressed", String(el === btn)),
      );
      renderTopics();
    };
  });
  root.querySelector("#topics-grid").onclick = (e) => {
    const card = e.target.closest("[data-topic-id]");
    if (card) openTopicDialog(card.dataset.topicId);
  };

  // Continue Learning actions (delegated)
  root.querySelector("#continue-container").onclick = (e) => {
    const doneBtn = e.target.closest("[data-toggle-done]");
    if (doneBtn) {
      doneTopics = toggleDoneTopic(doneBtn.dataset.toggleDone);
      renderTopics();
      renderContinueLearning();
      return;
    }
    const removeBtn = e.target.closest("[data-remove-recent]");
    if (removeBtn) {
      recentTopics = removeRecentTopic(removeBtn.dataset.removeRecent);
      renderContinueLearning();
      return;
    }
    if (e.target.closest("#empty-start-btn")) {
      recentTopics = recordTopicAccess({
        id: "foundations",
        title: "Complexity & Big-O",
        platform: "DSAlgoLab",
        url: "https://dsalgolab.vercel.app/#/big-o/1",
        stepLabel: "Lesson 1",
      });
      renderContinueLearning();
      return;
    }
    if (e.target.closest("#empty-browse-btn")) {
      document.getElementById("topics")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (e.target.closest("#reset-progress-btn")) {
      if (confirm("Clear your locally saved AlgoHub progress and recent topics?")) {
        resetAllProgress();
        recentTopics = [];
        doneTopics = [];
        doneUnits = [];
        renderTopics();
        renderRoadmaps();
        renderContinueLearning();
      }
    }
  };
  root.querySelector("#open-dashboard-modal").onclick = openProfileDialog;

  // Roadmaps actions
  root.querySelector("#roadmaps-grid").onclick = (e) => {
    const btn = e.target.closest("[data-roadmap-id]");
    if (btn) openRoadmapDialog(btn.dataset.roadmapId);
    const launch = e.target.closest("[data-roadmap-launch]");
    if (launch) {
      const rm = ROADMAPS.find((r) => r.id === launch.dataset.roadmapLaunch);
      if (rm) {
        recentTopics = recordTopicAccess({
          id: `roadmap-${rm.id}`,
          title: rm.title,
          platform: "CodeNerve Roadmap",
          url: rm.url,
          stepLabel: `${rm.units.length} units`,
        });
        renderContinueLearning();
      }
    }
  };

  // Initial render
  syncThemeUI();
  syncProfileUI();
  renderWorkflowDetail();
  renderTopics();
  renderContinueLearning();
  renderRoadmaps();
  mountSortDemo(root.querySelector("#hero-demo"));
}

initApp();
