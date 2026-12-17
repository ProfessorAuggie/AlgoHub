# AlgoHub

> **Learn. Practice. Visualize.**  
> A calm, zero-build central gateway connecting the DSA ecosystem — **DSAlgoLab**, **CodeNerve**, and **AlgoNerve** — paired with an interactive isometric sorting playground.

![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20ES%20Modules-e2705a?style=flat-square)
![Dependencies](https://img.shields.io/badge/Dependencies-0-2a2b2f?style=flat-square)
![Build%20Step](https://img.shields.io/badge/Build%20Step-None-2a2b2f?style=flat-square)
![Theming](https://img.shields.io/badge/Theme-Light%20%26%20Dark-e2705a?style=flat-square)

---

## Ecosystem Gateways

AlgoHub serves as the unified entry point to three focused Data Structures & Algorithms platforms:

| # | Platform | Role | Description | Link |
| :-: | :--- | :--- | :--- | :--- |
| `01` | **DSAlgoLab** | `Learn · DSAlgoLab` | Learn DSA concepts through interactive explanations and visualizations. | [dsalgolab.vercel.app](https://dsalgolab.vercel.app/) |
| `02` | **CodeNerve** | `Practice · CodeNerve` | Solve coding problems and strengthen problem-solving skills. | [codenerve.vercel.app](https://codenerve.vercel.app/) |
| `03` | **AlgoNerve** | `Visualize · AlgoNerve` | Explore algorithms through interactive, step-by-step visualizations. | [algonerve.vercel.app](https://algonerve.vercel.app/) |

---

## Highlights & Features

### 1. Isometric Sorting Playground (`src/sort-demo.js`)
- **Three Sorting Algorithms:** Switch seamlessly between **Bubble sort**, **Selection sort**, and **Insertion sort** via the segmented algorithm selector.
- **Interactive SVG Visualization:** Renders an isometric 7-bar stage (`[3, 5, 7, 2, 6, 1, 4]`) with hatched shadows, depth-sorted bars, and dynamic `Compare` / `New min` / `Shift` / `Swap` / `Sorted` callout pills.
- **Full Playback Controls:** Step backward (`Previous step`), auto-play/pause (`Play` / `Pause` at `1150ms` intervals), step forward (`Next step`), and `Restart`.
- **Smooth Motion & Tab Awareness:** Animates swaps and shifts along cosine-eased isometric arcs (`420ms`) and automatically pauses playback when the browser tab becomes hidden (`visibilitychange`).
- **Accessible Announcements:** Updates a visually hidden `aria-live="polite"` region with the active algorithm, current array state, and operation on every step.

### 2. Flash-Free Light & Dark Theming (`index.html`, `src/app.js`, `styles.css`)
- **Pre-Paint Theme Bootstrap:** An inline script in `<head>` resolves the saved theme before first paint (`algohub:theme`, falling back to `dsalgolab:theme`, then `prefers-color-scheme: dark`) and syncs `<meta name="theme-color">`.
- **Warm Paper & Charcoal Palettes:** Light mode uses warm off-white surfaces (`#f7f4ee`) with coral accents (`#e2705a`) and subtle SVG fractal-noise paper grain; dark mode switches to `#0b0c0e` / `#141518` surfaces with `#e8694e` accents.

### 3. Self-Hosted Variable Typography (`assets/fonts/`)
- Ships local WOFF2 variable fonts for **Inter Variable** (`100–900`) and **JetBrains Mono Variable** (`100–800`), covering both `latin` and `latin-ext` subsets with `font-display: swap` and zero third-party font requests.

### 4. Responsive & Keyboard-First UI (`src/app.js`, `styles.css`)
- **Responsive Breakpoints:** Adapts cleanly across desktop, tablet (`<= 900px` stacked hero and single-column platform cards), mobile (`<= 760px` drawer menu), and compact screens (`<= 480px` full-width hero buttons).
- **Keyboard & Motion Support:** Mobile navigation supports `Escape` key dismissal with focus return to `#menu-toggle`, clear `:focus-visible` outlines across cards and controls, and `prefers-reduced-motion: reduce` support (instant scrolling, disabled CSS transitions, and non-animated sorting steps).

---

## Project Structure

```text
AlgoHub/
├── index.html                                 # Document shell, SVG favicon, theme bootstrap, module entry
├── styles.css                                 # Font faces, light/dark CSS tokens, layout, responsive rules
├── src/
│   ├── app.js                                 # Shell rendering, platform cards, theme & mobile nav state
│   └── sort-demo.js                           # Isometric Bubble, Selection & Insertion sort SVG playground
└── assets/
    └── fonts/
        ├── inter-latin-BwkfbSeq.woff2         # Inter Variable (Latin)
        ├── inter-latin-ext-DpK-iCPk.woff2     # Inter Variable (Latin-ext)
        ├── jetbrains-mono-latin-B9CIFXIH.woff2    # JetBrains Mono Variable (Latin)
        └── jetbrains-mono-latin-ext-DBQx-q_a.woff2 # JetBrains Mono Variable (Latin-ext)
```

---

## Local Development

AlgoHub uses native browser ES Modules (`<script type="module" src="./src/app.js"></script>`), so it requires no `npm install` or bundler. Because browsers enforce CORS on ES module imports, serve the directory over a local HTTP server rather than opening `index.html` via `file://`.

```bash
# Clone the repository
git clone https://github.com/ProfessorAuggie/AlgoHub.git
cd AlgoHub
```

Start any static file server from the project root:

```bash
# Option 1: Python 3
python -m http.server 8080

# Option 2: Node.js (serve)
npx serve .

# Option 3: VS Code Live Server extension
# Right-click index.html -> "Open with Live Server"
```

Then open `http://localhost:8080` (or the port printed by your server).

---

## Deployment

Because every asset is static and self-contained, you can deploy the repository root directly—with **no build command** and **output directory `.`**—to any static host:

- **Vercel** / **Netlify** / **Cloudflare Pages**
- **GitHub Pages** (serve from `main` branch root `/`)

---

## Customization

- **Add or edit platform cards:** Update the `PLATFORMS` array and navigation links in [`src/app.js`](src/app.js).
- **Change the sorting demo dataset:** Edit `INITIAL_VALUES` in [`src/sort-demo.js`](src/sort-demo.js).
- **Adjust theme colors or spacing tokens:** Modify CSS custom properties under `:root` and `:root[data-theme="dark"]` in [`styles.css`](styles.css).

---

## Author

Created and maintained by **Vaibhav Kushwaha**.

