// Each frame shows the array before the comparison. All three methods use
// identical inputs so that their decisions can be compared side by side.
const input = [3, 5, 7, 2, 6, 1, 4]
const algorithms = {
  bubble: {
    name: "Bubble",
    sort(a, observe) {
      for (let end = a.length - 1; end > 0; end--) {
        let changed = false
        for (let j = 0; j < end; j++) {
          const exchange = a[j] > a[j + 1]
          observe(j, j + 1, exchange ? "Swap" : "Keep", end + 1, a.length)
          if (exchange) {
            swap(a, j, j + 1)
            changed = true
          }
        }
        if (!changed) break
      }
    },
  },
  selection: {
    name: "Selection",
    sort(a, observe) {
      for (let start = 0; start < a.length - 1; start++) {
        let candidate = start
        for (let j = start + 1; j < a.length; j++) {
          const smaller = a[j] < a[candidate]
          observe(candidate, j, smaller ? "New min" : "Compare", 0, start)
          if (smaller) candidate = j
        }
        if (candidate !== start) {
          observe(start, candidate, "Swap", 0, start)
          swap(a, candidate, start)
        }
      }
    },
  },
  insertion: {
    name: "Insertion",
    sort(a, observe) {
      for (let entry = 1; entry < a.length; entry++) {
        let j = entry
        while (j > 0) {
          const shift = a[j - 1] > a[j]
          observe(j - 1, j, shift ? "Shift" : "Keep", 0, entry + 1)
          if (!shift) break
          swap(a, j, j - 1)
          j--
        }
      }
    },
  },
}

function swap(a, i, j) {
  const value = a[i]
  a[i] = a[j]
  a[j] = value
}

function record(method) {
  const values = input.slice()
  const trace = []
  function observe(left, right, label, start, stop) {
    trace.push({ values: values.slice(), left, right, label, start, stop })
  }
  algorithms[method].sort(values, observe)
  observe(-1, -1, "Sorted", 0, values.length)
  return trace
}

// Draw the seven columns along an ascending edge of the base.
const x = i => 92 + 76 * i
const y = i => 336 - 19 * i
const height = value => 26 + value * 14

const scene = `<svg class="sort-scene" viewBox="0 0 640 378" role="img">
  <defs>
    <pattern id="mesh" width="72" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 9 36 0 72 9 36 18Z" fill="none" stroke="var(--brand)" stroke-width="1"/>
    </pattern>
    <pattern id="engrave" width="5" height="5" patternUnits="userSpaceOnUse">
      <path d="M-1 1 1 -1M0 5 5 0M4 6 6 4" stroke="#14204c" opacity=".58"/>
    </pattern>
    <radialGradient id="vignette">
      <stop offset=".3" stop-color="white"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>
    <mask id="glow"><ellipse cx="320" cy="189" rx="375" ry="217" fill="url(#vignette)"/></mask>
  </defs>
  <rect width="640" height="378" fill="url(#mesh)" opacity=".18" mask="url(#glow)"/>
  <path d="M20 346 549 214 622 232 92 365Z" fill="#172044" opacity=".17"/>
  <g class="pedestal">
    <path d="M20 323 92 341v15L20 338Z" fill="var(--side)"/>
    <path d="M20 323 92 341v15L20 338Z" fill="url(#engrave)"/>
    <path d="M92 341 620 209v15L92 356Z" fill="var(--face)"/>
    <path d="M20 323 548 191 620 209 92 341Z" fill="var(--top)"/>
    <g class="sort-bars"></g>
  </g>
  <g class="sort-note"></g>
</svg>`

function column(frame, slot, previous) {
  const {values, left, right, start, stop} = frame
  const n = values[slot], h = height(n)
  const from = previous.values.indexOf(n)
  const depth = slot > from ? -1 : 1
  const active = slot === left || slot === right
  const color = active ? "chosen" : slot >= start && slot < stop ? "settled" : ""
  const moving = slot !== from && !matchMedia("(prefers-reduced-motion: reduce)").matches
  const lift = 30 * depth
  const offset = x(from) - x(slot), dy = y(from) - y(slot)
  return `<g class="${color}" transform="translate(${x(slot)} ${y(slot)})">
    <path stroke="var(--indicator)" stroke-width="4" d="M12 9.5l28 -7"/>
    <g>
      ${moving ? `<animateTransform attributeName="transform" type="translate" dur=".42s"
        values="${offset} ${dy};${offset/2} ${dy/2 + lift};0 0"
        calcMode="spline" keySplines=".45 0 .8 .7;.2 .3 .55 1" keyTimes="0;.5;1"/>` : ""}
      <path fill="var(--side)" d="M0 0 -52 -13v-${h}l52 13Z"/>
      <path fill="url(#engrave)" stroke="none" d="M0 0 -52 -13v-${h}l52 13Z"/>
      <path fill="var(--face)" d="M0 0 52 -13v-${h}l-52 13Z"/>
      <path fill="var(--top)" d="M0 -${h}l52 -13 -52 -13 -52 13Z"/>
      <text class="sort-value" transform="matrix(1 -.25 0 1 26 ${20-h})">${n}</text>
    </g>
  </g>`
}

function annotation(frame) {
  const {label, left, right, values} = frame
  if (left === -1) return `<g class="finished" transform="translate(320 72)">
    <rect x="-64" y="-20" width="128" height="40" rx="20"/>
    <path d="M-48 0l6 6 12-12"/><text x="12" y="6">Sorted</text>
  </g>`
  const center = (x(left) + x(right)) / 2
  const tip = i => y(i) - height(values[i]) - 38
  let top = Number.POSITIVE_INFINITY
  for (let i=left; i<=right; i++) top = Math.min(top, tip(i))
  const cy = Math.max(25, top - 102)
  const dx = center - x(left)
  const swapping = label === "Shift" || label === "Swap"
  const end = (xx, yy) => swapping
    ? `<path d="M${xx-8} ${yy-10}l8 10 8 -10"/>`
    : `<circle cx="${xx}" cy="${yy}" r="3"/>`
  const a = tip(left) - cy, b = tip(right) - cy
  return `<g transform="translate(${center} ${cy})">
    <path d="M-${dx} ${a}C-${dx} 18 ${dx} 18 ${dx} ${b}" ${swapping ? "" : 'stroke-dasharray="5 6"'}/>
    ${end(-dx,a)}${end(dx,b)}
    <g class="caption">
      <rect x="-95" y="-20" width="190" height="40" rx="20"/>
      <text x="-40" y="6">${label}</text>
      <path class="divider" d="M14 -11v22"/>
      <text class="comparison" x="53" y="6">${values[left]} ${values[left] > values[right] ? "&gt;" : "&lt;"} ${values[right]}</text>
    </g>
  </g>`
}

const icons = {
  prev: '<path d="M6 5v14M19 5 9 12l10 7z"/>',
  play: '<path d="M7 4 19 12 7 20Z" fill="currentColor"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  next: '<path d="M18 5v14M5 5l10 7-10 7Z"/>',
  reset: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
}
const symbol = action => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[action]}</svg>`

export function mountDemo(root) {
  const names = {prev:"Previous step", play:"Play", next:"Next step", reset:"Restart"}
  root.innerHTML = `${scene}
    <div class="sort-controls">
      <div role="group" class="sort-algos" aria-label="Sorting algorithm">
        ${Object.entries(algorithms).map(([method, {name}]) =>
          `<button type="button" data-algo="${method}" aria-label="${name} sort">${name}</button>`
        ).join("")}
      </div>
      <div role="group" class="sort-buttons" aria-label="Playback">
        ${Object.entries(names).map(([action, title]) =>
          `<button type="button" title="${title}" aria-label="${title}" data-demo="${action}">${symbol(action)}</button>`
        ).join("")}
      </div>
    </div>
    <span class="sr-only" role="status"></span>`

  const find = selector => root.querySelector(selector)
  const buttons = Object.fromEntries([...root.querySelectorAll("[data-demo]")].map(button => [button.dataset.demo, button]))
  const choices = [...root.querySelectorAll("[data-algo]")]
  let method, trace, step, timer
  function pause() {
    clearInterval(timer)
    timer = null
    buttons.play.innerHTML = symbol("play")
    buttons.play.title = "Play"
    buttons.play.setAttribute("aria-label", "Play")
  }

  function show(target, animate=true) {
    const before = trace[animate ? step : target]
    const frame = trace[target]
    const {values, left, right, label} = frame
    step = target
    buttons.prev.disabled = step === 0
    buttons.next.disabled = step === trace.length - 1
    if (buttons.next.disabled) pause()
    const pair = left === -1 ? "" : ` ${values[left]} and ${values[right]}`
    const summary = `${algorithms[method].name} sort, step ${step+1} of ${trace.length}. ${values.join(", ")}. ${label}${pair}.`
    find(".sort-scene").setAttribute("aria-label", summary)
    find(".sr-only").textContent = summary
    find(".sort-bars").innerHTML = frame.values.map((_,i) => column(frame, i, before)).reverse().join("")
    find(".sort-note").innerHTML = annotation(frame)
    // Dynamically created SVG animations share the parent SVG's running clock.
    find(".sort-bars").querySelectorAll("animateTransform").forEach(animation => animation.beginElement())
  }

  function select(next, preview=false) {
    pause()
    method = next
    trace = record(method)
    for (const button of choices) button.setAttribute("aria-pressed", String(button.dataset.algo === method))
    // Show a swap on the first visit. Restart always begins at the first comparison.
    show(preview ? trace.findIndex(frame => frame.label === "Swap") : 0, false)
  }

  for (const button of choices) button.onclick = () => {
    if (method !== button.dataset.algo) select(button.dataset.algo)
  }
  buttons.prev.onclick = () => { pause(); show(step-1) }
  buttons.next.onclick = () => { pause(); show(step+1) }
  buttons.reset.onclick = () => { pause(); show(0,false) }
  buttons.play.onclick = () => {
    if (timer) return pause()
    if (buttons.next.disabled) show(0,false)
    else show(step+1)
    if (buttons.next.disabled) return
    buttons.play.title = "Pause"
    buttons.play.setAttribute("aria-label", "Pause")
    buttons.play.innerHTML = symbol("pause")
    timer = setInterval(() => show(step+1),1150)
  }
  document.addEventListener("visibilitychange", () => {if (document.hidden) pause()})
  select("bubble",true)
}
