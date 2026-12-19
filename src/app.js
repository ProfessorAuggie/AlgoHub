import { mountDemo } from "./sort-demo.js"

const root = document.documentElement
const menu = document.querySelector("#menu-toggle")
const nav = document.querySelector("#mobile-nav")
const theme = document.querySelector("#theme-toggle")
const compact = matchMedia("(max-width: 760px)")

function setMenu(expanded) {
  const open = compact.matches && expanded
  menu.hidden = !compact.matches
  nav.hidden = compact.matches && !open
  menu.setAttribute("aria-expanded", String(open))
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation")
  menu.querySelector("path").setAttribute("d", open ? "M5 5l14 14M19 5 5 19" : "M3 5h18M3 12h18M3 19h18")
}

menu.addEventListener("click", () => {
  setMenu(nav.hidden)
  // The brand link sits between the menu button and the links in tab order.
  if (!nav.hidden) nav.querySelector("a").focus({ preventScroll: true })
})
nav.addEventListener("click", () => setMenu(false))
document.addEventListener("keydown", event => {
  if (compact.matches && !nav.hidden && event.key === "Escape") {
    setMenu(false)
    menu.focus({ preventScroll: true })
  }
})
function closeOutside(event) {
  if (!nav.hidden && compact.matches && !nav.contains(event.target) && !menu.contains(event.target)) {
    setMenu(false)
  }
}
document.addEventListener("pointerdown", closeOutside)
document.addEventListener("focusin", closeOutside)
compact.addEventListener("change", () => setMenu(false))
setMenu(false)

function applyTheme(value) {
  const dark = value === "dark"
  root.dataset.theme = value
  const symbol = dark
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
    : '<path d="M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z"/>'
  theme.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${symbol}</svg>`
  theme.title = dark ? "Switch to light theme" : "Switch to dark theme"
  theme.setAttribute("aria-label", theme.title)
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--page").trim()
}

let temporaryChoice
theme.addEventListener("click", () => {
  const next = root.dataset.theme === "light" ? "dark" : "light"
  applyTheme(next)
  try {
    localStorage.setItem("algohub:theme", next)
    temporaryChoice = undefined
  } catch {
    temporaryChoice = next
  }
})
// Reuse the bootstrap function from index.html so reloads, OS and tab changes agree.
systemTheme.addEventListener("change", () => applyTheme(temporaryChoice || initialTheme()))
window.addEventListener("storage", event => {
  if (event.key === null || event.key === "algohub:theme" || event.key === "dsalgolab:theme") {
    applyTheme(temporaryChoice || initialTheme())
  }
})
applyTheme(root.dataset.theme)
theme.hidden = false

mountDemo(document.querySelector("#hero-demo"))
