"""Run AlgoHub in temporary Chromium profiles with no external requests.

From the repository root, run python -B tests/browser.py after installing
Python Playwright and Chromium.
"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
DESTINATIONS = {
    "https://dsalgolab.vercel.app/",
    "https://codenerve.vercel.app/",
    "https://algonerve.vercel.app/",
}


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def local_server():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()


@contextmanager
def visit(browser, url, *, mobile=False, blocked=False, javascript=True):
    context = browser.new_context(
        viewport={"width": 360 if mobile else 1440, "height": 820},
        is_mobile=mobile, has_touch=mobile, reduced_motion="reduce", java_script_enabled=javascript,
        color_scheme="dark" if mobile else "light",
    )
    if blocked:
        context.add_init_script("""Object.defineProperty(window, 'localStorage', {
            get() { throw new DOMException('Storage unavailable', 'SecurityError') }
        })""")
    errors = []

    def local_only(route):
        if route.request.url.startswith(url):
            return route.continue_()
        errors.append(f"Unexpected external request: {route.request.url}")
        route.abort()

    context.route("**/*", local_only)
    page = context.new_page()
    page.set_default_timeout(5000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    try:
        page.goto(url)
        expect(page.locator("h1")).to_be_visible()
        yield page
        assert not errors, errors
    finally:
        context.close()


def check_destinations(page):
    expect(page.locator(".brand small")).to_have_text("By Vaibhav Kushwaha")
    expect(page.locator(".brand img")).to_have_js_property("complete", True)
    assert page.locator(".brand img").evaluate("img => img.naturalWidth > 0")
    for selector in (".nav a[href^=https]", ".platform-card", "footer nav a"):
        links = page.locator(selector)
        expect(links).to_have_count(3)
        assert set(links.evaluate_all("links => links.map(a => a.href)")) == DESTINATIONS


def check_sorts(page):
    # Read the drawn columns from left to right, irrespective of their SVG paint order.
    def values():
        return page.locator(".sort-bars .sort-value").evaluate_all("""
            nodes => nodes.sort((a,b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x)
                          .map(n => Number(n.textContent))
        """)

    label = page.locator(".sort-note text").first
    previous = page.locator('[data-demo="prev"]')
    following = page.locator('[data-demo="next"]')
    restart = page.locator('[data-demo="reset"]')
    play = page.locator('[data-demo="play"]')
    # Hand-checked operation sequences for the seven-column example.
    actions = {"K": "Keep", "S": "Swap", "C": "Compare", "M": "New min", "H": "Shift"}
    traces = {
        "bubble": "KKSSSSKSKSSSKSSKSKSKK",
        "selection": "CCMCMCSCMCCCSMCMCSCCMSCMSMS",
        "insertion": "KKHHHHKHHHHHHHHK",
    }
    start = [3, 5, 7, 2, 6, 1, 4]
    for name, trace in traces.items():
        algorithm = page.locator(f'[data-algo="{name}"]')
        algorithm.click()
        expect(algorithm).to_have_attribute("aria-pressed", "true")
        restart.click()
        expect(previous).to_be_disabled()
        before = values()
        assert before == start
        for index, key in enumerate(trace):
            expect(label).to_have_text(actions[key])
            comparison = page.locator(".sort-note .comparison").text_content().split()
            a, sign, b = comparison
            left, right = before.index(int(a)), before.index(int(b))
            assert left < right and sign == (">" if key in "SHM" else "<")
            assert (before[left] > before[right]) == (sign == ">")
            expect(page.locator("#hero-demo [role=status]")).to_contain_text(
                f"step {index + 1} of {len(trace) + 1}."
            )
            if index == 0:
                following.click()
            else:
                # Perform subsequent synchronous steps without waiting for layout stability.
                following.evaluate("button => button.click()")
            after = values()
            assert sorted(after) == sorted(start)
            changed = [j for j in range(len(start)) if before[j] != after[j]]
            assert changed == ([left, right] if key in "SH" else []), (name, index, before, after)
            assert name == "selection" or right == left + 1
            before = after
        expect(label).to_have_text("Sorted")
        assert before == sorted(start)
        expect(following).to_be_disabled()
        previous.click()
        expect(label).to_have_text(actions[trace[-1]])
        play.click()
        expect(label).to_have_text("Sorted")
        expect(play).to_have_accessible_name("Play")
        play.click()
        expect(play).to_have_accessible_name("Pause")
        play.click()
        expect(play).to_have_accessible_name("Play")
        restart.click()
        assert values() == start


def check_mobile(page):
    menu = page.locator("#menu-toggle")
    nav = page.locator("#mobile-nav")
    expect(nav).to_be_hidden()
    menu.tap()
    expect(nav).to_be_visible()
    expect(menu).to_have_attribute("aria-expanded", "true")
    check_destinations(page)
    page.keyboard.press("Escape")
    expect(nav).to_be_hidden()
    expect(menu).to_be_focused()
    page.keyboard.press("Enter")
    expect(nav.locator("a").first).to_be_focused()
    page.keyboard.press("Tab")
    expect(nav.locator("a").nth(1)).to_be_focused()
    page.keyboard.press("Escape")
    expect(menu).to_be_focused()
    page.locator('[data-algo="selection"]').tap()
    page.locator('[data-demo="next"]').tap()
    expect(page.locator("#hero-demo [role=status]")).to_contain_text("Selection sort, step 2")
    page.locator("#browse-platforms").tap()
    expect(page.locator(".platform-card").first).to_be_in_viewport()
    expect(page.locator("#platforms-heading")).to_be_focused()
    menu.tap()
    nav.locator('[href="#home"]').tap()
    expect(nav).to_be_hidden()
    expect(page.locator("h1")).to_be_in_viewport()
    for width in (320, 390, 768, 1024):
        page.set_viewport_size({"width": width, "height": 820})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width


def main():
    chromium = which("chromium") or which("google-chrome") or which("chromium-browser")
    with local_server() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chromium)
        with visit(browser, url) as page:
            expect(page.locator(".nav")).to_be_visible()
            check_destinations(page)
            check_sorts(page)
            expect(page.locator("html")).to_have_attribute("data-theme", "light")
            page.locator("#theme-toggle").click()
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-theme", "dark")
        with visit(browser, url, mobile=True, blocked=True) as page:
            expect(page.locator("html")).to_have_attribute("data-theme", "dark")
            check_mobile(page)
            page.locator("#theme-toggle").click()
            expect(page.locator("html")).to_have_attribute("data-theme", "light")
            page.reload()
            expect(page.locator("html")).to_have_attribute("data-theme", "dark")
        with visit(browser, url, mobile=True, javascript=False) as page:
            check_destinations(page)
            expect(page.locator("#menu-toggle")).to_be_hidden()
            expect(page.locator("#theme-toggle")).to_be_hidden()
            expect(page.locator(".nav")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.locator("#browse-platforms").tap()
            expect(page.locator("#platforms-heading")).to_be_focused()
        browser.close()
    print("Sorting, destination links, theme, blocked storage and responsive navigation passed")


if __name__ == "__main__":
    main()
