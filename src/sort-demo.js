// Interactive isometric sorting demo adapted from DSAlgoLab (AlgoLab/assets/home-sort.js).
const INITIAL_VALUES = [3, 5, 7, 2, 6, 1, 4];

function buildBubbleSteps() {
  const values = [...INITIAL_VALUES];
  const steps = [];
  for (let end = values.length - 1; end > 0; end--) {
    let changed = false;
    for (let i = 0; i < end; i++) {
      const swap = values[i] > values[i + 1];
      if (!steps.length && !swap) continue;
      steps.push({ values: [...values], pair: [i, i + 1], action: swap ? "Swap" : "Compare" });
      if (swap) {
        [values[i], values[i + 1]] = [values[i + 1], values[i]];
        changed = true;
      }
    }
    if (!changed) break;
  }
  steps.push({ values: [...values], pair: [], action: "Sorted" });
  return steps;
}

function buildSelectionSteps() {
  const values = [...INITIAL_VALUES];
  const steps = [];
  for (let i = 0; i < values.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < values.length; j++) {
      steps.push({ values: [...values], pair: [min, j], action: "Compare" });
      if (values[j] < values[min]) min = j;
    }
    if (min !== i) {
      steps.push({ values: [...values], pair: [i, min], action: "Swap" });
      [values[i], values[min]] = [values[min], values[i]];
    }
  }
  steps.push({ values: [...values], pair: [], action: "Sorted" });
  return steps;
}

function buildInsertionSteps() {
  const values = [...INITIAL_VALUES];
  const steps = [];
  for (let i = 1; i < values.length; i++) {
    let j = i;
    while (j > 0) {
      const swap = values[j - 1] > values[j];
      steps.push({ values: [...values], pair: [j - 1, j], action: swap ? "Shift" : "Sorted prefix" });
      if (!swap) break;
      [values[j - 1], values[j]] = [values[j], values[j - 1]];
      j--;
    }
  }
  steps.push({ values: [...values], pair: [], action: "Sorted" });
  return steps;
}

const ALGORITHMS = {
  bubble: { label: "Bubble sort", vizId: "bubble-sort", steps: buildBubbleSteps() },
  selection: { label: "Selection sort", vizId: "selection-sort", steps: buildSelectionSteps() },
  insertion: { label: "Insertion sort", vizId: "insertion-sort", steps: buildInsertionSteps() },
};

const x = (i) => 101 + 73 * i;
const y = (i) => 332 - 24 * i;
const height = (value) => 30 + value * 17;

const drawing = `
  <svg class="sort-scene" dir="ltr" viewBox="0 0 640 400" aria-hidden="true">
    <defs>
      <pattern id="sort-grid" width="73" height="24" patternUnits="userSpaceOnUse">
        <path d="M0 0L73 24M0 24L73 0" stroke="var(--grid-line)" stroke-width="1" />
      </pattern>
      <radialGradient id="sort-fade"><stop offset="45%" stop-color="white"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="sort-mask"><ellipse cx="320" cy="221" rx="389" ry="233" fill="url(#sort-fade)"/></mask>
    </defs>
    <rect x="-80" y="-20" width="800" height="480" fill="url(#sort-grid)" mask="url(#sort-mask)" opacity=".72"/>
    <g class="sort-ink" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 351 547 177 637 207 108 381Z" stroke="none" fill="var(--art-outline)" opacity=".13"/>
      <path d="M10 332v13l91 30 529-174v-13" fill="var(--side)"/>
      <path d="M10 332v13l91 30v-13" fill="url(#lab-lines)"/>
      <path d="M10 332l529-174 91 30-529 174Z" fill="var(--art-top)"/>
      <path d="M101 362v13"/>
      <g class="sort-bars"></g>
      <g class="sort-note"></g>
    </g>
  </svg>`;

function barMarkup(value) {
  const h = height(value);
  return `<g transform="translate(0 ${-h})">
    <path d="M-55 0v${h}l55 18 55-18v-${h}" fill="var(--face)" />
    <path d="M-55 0v${h}l55 18v-${h}" fill="var(--side)"/>
    <path d="M-55 0v${h}l55 18v-${h}" fill="url(#lab-lines)"/>
    <path d="M-55 0 0-18 55 0 0 18Z" fill="var(--top)"/>
    <text transform="translate(27.5 40) skewY(-18)" text-anchor="middle" stroke="none" fill="var(--art-outline)">${value}</text>
  </g>`;
}

const icons = {
  prev: '<path d="M6 5v14M18 5 9 12l9 7z" />',
  play: '<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  next: '<path d="M18 5v14M6 5l9 7-9 7z"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
};

const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;

export function mountSortDemo(element) {
  let algoKey = "bubble";
  let steps = ALGORITHMS[algoKey].steps;
  let last = steps.length - 1;

  element.innerHTML = `
    <div class="sort-tabs" role="tablist" aria-label="Algorithm playground">
      ${Object.entries(ALGORITHMS)
        .map(
          ([key, cfg]) =>
            `<button type="button" class="sort-tab" role="tab" data-algo="${key}" aria-selected="${key === algoKey}">${cfg.label}</button>`,
        )
        .join("")}
      <a class="sort-ext" id="sort-ext-link" href="https://algonerve.vercel.app/visualize/bubble-sort" target="_blank" rel="noopener noreferrer" title="Open full simulator in AlgoNerve">
        AlgoNerve ↗
      </a>
    </div>
    ${drawing}
    <div class="sort-controls" dir="ltr" role="group" aria-label="Sorting playback controls">
      <b id="sort-step-label">Step 1 / ${steps.length}</b>
      <div class="sort-buttons">
        <button type="button" data-demo="prev" aria-label="Previous step" title="Previous step">${icon("prev")}</button>
        <button type="button" data-demo="play" aria-label="Play animation" title="Play">${icon("play")}</button>
        <button type="button" data-demo="next" aria-label="Next step" title="Next step">${icon("next")}</button>
        <button type="button" data-demo="reset" aria-label="Restart" title="Restart">${icon("reset")}</button>
      </div>
    </div>
    <span class="sr-only" aria-live="polite"></span>`;

  const buttons = Object.fromEntries(
    [...element.querySelectorAll("[data-demo]")].map((btn) => [btn.dataset.demo, btn]),
  );
  const stepLabel = element.querySelector("#sort-step-label");
  const extLink = element.querySelector("#sort-ext-link");
  const group = element.querySelector(".sort-bars");
  const note = element.querySelector(".sort-note");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  const bars = INITIAL_VALUES.map((value) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "g");
    node.innerHTML = barMarkup(value);
    return { node, value, depth: 0 };
  });

  let index = 0;
  let timer = null;
  let frame = null;

  function annotate({ pair, values, action }) {
    const sortedDone = pair.length === 0;
    if (sortedDone) {
      note.innerHTML = `
        <g transform="translate(289 60)">
          <rect y="-18" height="36" rx="18" fill="var(--art-top)" stroke-width="2"/>
          <text dir="auto" y="6" text-anchor="middle" stroke="none" fill="var(--art-outline)">${action}</text>
        </g>`;
    } else {
      const [a, b] = pair;
      const middle = (x(a) + x(b)) / 2;
      const top = (n) => y(n) - height(values[n]) - 30;
      const left = top(a);
      const right = top(b);
      const apex = Math.min(left, right) - 71;
      const high = apex < 32;
      const tx = high ? Math.max(115, middle - 120) : middle;
      const ty = high ? 22 : apex;
      const controlY = Math.max(-10, apex + 10);
      const dashed = action === "Compare" || action === "Sorted prefix";
      note.innerHTML = `
        <path d="M${x(a)} ${left} C${x(a) - 6} ${controlY} ${x(b) + 6} ${controlY} ${x(b)} ${right}" fill="none" stroke-width="3" ${dashed ? 'stroke-dasharray="4 6"' : ""}/>
        <path d="M${x(a) - 9} ${left - 9}l9 9 8-11M${x(b) - 8} ${right - 11}l8 11 9-9" fill="none" stroke-width="3"/>
        <g transform="translate(${tx} ${ty})">
          <rect y="-18" height="36" rx="18" fill="var(--art-top)" stroke-width="2"/>
          <text dir="auto" y="6" text-anchor="middle" stroke="none" fill="var(--art-outline)">${action}</text>
        </g>`;
    }
    const textEl = note.querySelector("text");
    const width = Math.max(76, (textEl.getComputedTextLength?.() || action.length * 10) + 34);
    const pill = note.querySelector("rect");
    pill.setAttribute("width", width);
    pill.setAttribute("x", -width / 2);
    element.querySelector(".sr-only").textContent =
      `${ALGORITHMS[algoKey].label}. Step ${index + 1} of ${steps.length}. ${values.join(", ")}. ${action}`;
  }

  function setPlaying(playing) {
    const label = playing ? "Pause" : "Play";
    buttons.play.title = label;
    buttons.play.setAttribute("aria-label", label);
    buttons.play.innerHTML = icon(playing ? "pause" : "play");
  }

  function pause() {
    clearInterval(timer);
    timer = null;
    setPlaying(false);
  }

  function render(target, animate = true) {
    cancelAnimationFrame(frame);
    const from = steps[index];
    const to = steps[target];
    const moving =
      animate &&
      !motion.matches &&
      Math.abs(target - index) === 1 &&
      from.values.some((v, idx) => v !== to.values[idx]);
    index = target;
    stepLabel.textContent = `Step ${index + 1} / ${steps.length}`;
    buttons.prev.disabled = index === 0;
    buttons.next.disabled = index === last;
    if (index === last) pause();

    function place(t) {
      for (const b of bars) {
        const start = from.values.indexOf(b.value);
        const end = to.values.indexOf(b.value);
        const slot = start + (end - start) * t;
        const offset = (end - start) * Math.sin(t * Math.PI) * 44;
        const activePair = t < 0.5 ? from.pair : to.pair;
        const pos = t < 0.5 ? start : end;
        b.node.classList.toggle(
          "is-accent",
          activePair.length === 0 || activePair.includes(pos),
        );
        b.depth = y(slot) + offset * 0.33;
        b.node.setAttribute("transform", `translate(${x(slot) + offset} ${b.depth})`);
      }
      bars.sort((a, b) => a.depth - b.depth);
      bars.forEach(({ node }, i) => {
        if (group.children[i] !== node) group.insertBefore(node, group.children[i] || null);
      });
    }

    if (!moving) {
      place(1);
      annotate(to);
      return;
    }

    note.replaceChildren();
    const startTime = performance.now();
    function move(time) {
      const t = Math.max(0, Math.min(1, (time - startTime) / 420));
      place((1 - Math.cos(t * Math.PI)) / 2);
      if (t < 1) frame = requestAnimationFrame(move);
      else annotate(to);
    }
    frame = requestAnimationFrame(move);
  }

  element.querySelectorAll(".sort-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const nextAlgo = tab.dataset.algo;
      if (nextAlgo === algoKey) return;
      pause();
      algoKey = nextAlgo;
      steps = ALGORITHMS[algoKey].steps;
      last = steps.length - 1;
      index = 0;
      element.querySelectorAll(".sort-tab").forEach((t) =>
        t.setAttribute("aria-selected", String(t.dataset.algo === algoKey)),
      );
      extLink.href = `https://algonerve.vercel.app/visualize/${ALGORITHMS[algoKey].vizId}`;
      render(0, false);
    });
  });

  buttons.play.onclick = () => {
    if (timer) return pause();
    if (index === last) render(0, false);
    setPlaying(true);
    timer = setInterval(() => render(index + 1), 1150);
  };
  buttons.prev.onclick = () => {
    pause();
    render(index - 1);
  };
  buttons.next.onclick = () => {
    pause();
    render(index + 1);
  };
  buttons.reset.onclick = () => {
    pause();
    render(0, false);
  };

  const onVisibility = () => {
    if (document.hidden) pause();
  };
  document.addEventListener("visibilitychange", onVisibility);
  render(0, false);
  document.fonts.ready.then(() => {
    if (note.isConnected && note.childElementCount) annotate(steps[index]);
  });

  return () => {
    pause();
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
