// Isometric Bubble Sort playground reused from DSAlgoLab (AlgoLab/assets/home-sort.js).
function bubbleSort() {
  const values = [3, 5, 7, 2, 6, 1, 4];
  const steps = [];
  for (let end = values.length - 1; end > 0; end--) {
    let changed = false;
    for (let i = 0; i < end; i++) {
      const swap = values[i] > values[i + 1];
      if (!steps.length && !swap) continue;
      steps.push({ values: [...values], i, swap });
      if (swap) {
        [values[i], values[i + 1]] = [values[i + 1], values[i]];
        changed = true;
      }
    }
    if (!changed) break;
  }
  steps.push({ values, i: -1 });
  return steps;
}

const steps = bubbleSort();
const last = steps.length - 1;
const x = (i) => 101 + 73 * i;
const y = (i) => 332 - 24 * i;
const height = (value) => 30 + value * 17;

const drawing = `
  <svg class="sort-scene" dir="ltr" viewBox="0 0 640 400" aria-hidden="true">
    <defs>
      <pattern id="lab-lines" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M-1 1l2-2M0 5l5-5M4 6l2-2" stroke="var(--art-outline)" opacity=".56" stroke-width="1"/>
      </pattern>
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

function bar(value) {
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

export function mountDemo(element) {
  element.innerHTML = `
    ${drawing}
    <div class="sort-controls" dir="ltr" role="group" aria-label="Bubble sort">
      <b>Bubble sort</b>
      <div class="sort-buttons">
        ${Object.entries({
          prev: "Previous step",
          play: "Play",
          next: "Next step",
          reset: "Restart",
        })
          .map(
            ([name, label]) =>
              `<button type="button" data-demo="${name}" aria-label="${label}" title="${label}">${icon(name)}</button>`,
          )
          .join("")}
      </div>
    </div>
    <span class="sr-only" aria-live="polite"></span>`;

  const buttons = Object.fromEntries(
    [...element.querySelectorAll("button")].map((btn) => [btn.dataset.demo, btn]),
  );
  const group = element.querySelector(".sort-bars");
  const note = element.querySelector(".sort-note");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const bars = steps[0].values.map((value) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "g");
    node.innerHTML = bar(value);
    return { node, value };
  });
  let index = 0;
  let timer = null;
  let frame = null;

  function annotate({ i, values, swap }) {
    const label = i < 0 ? "Sorted" : swap ? "Swap" : "Compare";
    const middle = i < 0 ? 300 : x(i) + 36.5;
    const top = (n) => y(n) - height(values[n]) - 30;
    const left = top(i);
    const right = top(i + 1);
    const apex = Math.min(left, right) - 71;
    const high = apex < 32;
    const tx = i < 0 ? 289 : high ? middle - 124 : middle;
    const ty = i < 0 ? 60 : high ? 21 : apex;
    const controlY = Math.max(-10, apex + 10);
    note.innerHTML = `
      ${
        i < 0
          ? ""
          : `<path d="M${x(i)} ${left} C${x(i) - 6} ${controlY} ${x(i + 1) + 6} ${controlY} ${x(i + 1)} ${right}" fill="none" stroke-width="3" ${swap ? "" : 'stroke-dasharray="4 6"'}/>
      <path d="M${x(i) - 9} ${left - 9}l9 9 8-11M${x(i + 1) - 8} ${right - 11}l8 11 9-9" fill="none" stroke-width="3"/>`
      }
      <g transform="translate(${tx} ${ty})">
        <rect y="-18" height="36" rx="18" fill="var(--art-top)" stroke-width="2"/>
        <text dir="auto" y="6" text-anchor="middle" stroke="none" fill="var(--art-outline)">${label}</text>
      </g>`;
    const textEl = note.querySelector("text");
    const width = Math.max(74, (textEl.getComputedTextLength?.() || label.length * 10) + 34);
    const pill = note.querySelector("rect");
    pill.setAttribute("width", width);
    pill.setAttribute("x", -width / 2);
    element.querySelector(".sr-only").textContent =
      `${values.join(", ")}. ${label} ${i < 0 ? "" : values.slice(i, i + 2).join(", ")}`;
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
    buttons.prev.disabled = index === 0;
    buttons.next.disabled = index === last;
    if (index === last) pause();

    function place(t) {
      for (const b of bars) {
        const start = from.values.indexOf(b.value);
        const end = to.values.indexOf(b.value);
        const slot = start + (end - start) * t;
        const offset = (end - start) * Math.sin(t * Math.PI) * 47;
        const active = t < 0.5 ? from.i : to.i;
        const pos = t < 0.5 ? start : end;
        b.node.classList.toggle("is-accent", active < 0 || pos === active || pos === active + 1);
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
