# AlgoHub

**A project by Vaibhav Kushwaha**

[Open AlgoHub](https://algohub-auggie.vercel.app/) to explore three ways to study data structures and algorithms.

| Platform | What to do there |
| --- | --- |
| [DSAlgo Lab](https://dsalgolab.vercel.app/) | Learn concepts through illustrated lessons and pseudocode. |
| [CodeNerve](https://codenerve.vercel.app/) | Practice coding problems organized by topic. |
| [AlgoNerve](https://algonerve.vercel.app/) | Try new inputs and follow the algorithm as it runs. |

The homepage uses the DSAlgo Lab indigo and midnight themes, native system fonts and a set of isometric SVG illustrations. Its platform links also work with JavaScript disabled.

## Try the sorting demo

Choose **Bubble**, **Selection** or **Insertion**. All three start with the same seven numbers. Select **Restart** for the first comparison, then step forward, rewind or press **Play**. The first visit previews a swap so you can see what a comparison looks like.

The stage highlights the current pair and displays the operation and values being compared. Screen readers can follow the current step and array through the status region. Switching algorithms or leaving the tab pauses playback. The demo respects reduced motion preferences.

The theme follows your system until you choose light or dark. Your preference stays in the current browser under `algohub:theme`. If browser storage is blocked, the theme switch still works for the current page.

## Run locally

From the repository root, run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost on port 8000](http://127.0.0.1:8000/). Use HTTP so the browser can load the JavaScript modules. The site has no runtime packages or build step.

## Test

With a Python virtual environment active, run

```sh
python -m pip install playwright
python -m playwright install chromium
python -B tests/browser.py
```

The suite starts a temporary local server and Chromium profiles. It checks all three sorting traces, playback, platform destinations, mobile navigation, keyboard focus, theme persistence, blocked storage and the no-script layout. The tests check destination URLs locally without contacting the linked services.

## Files and deployment

- `index.html` contains the navigation, platform cards and initial theme selection.
- `styles.css` defines the themes, layout and responsive controls.
- `src/app.js` manages the navigation, theme switch and demo setup.
- `src/sort-demo.js` builds the sorting steps and renders the interactive SVG.
- `assets/` holds the brand graphics and platform illustrations.

Serve the repository root as a static site. Include the root favicon and the `assets/` and `src/` directories when deploying.
