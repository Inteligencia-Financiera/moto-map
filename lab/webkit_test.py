"""Lab: open the deployed iPhone lab in WebKit (Safari's engine) with iPhone
emulation, run the map tests and capture console errors and screenshots.

Usage: python webkit_test.py <lab url> <output dir>
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    url, out = sys.argv[1], Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    lines = []
    with sync_playwright() as p:
        for engine in (p.webkit, p.chromium):
            name = engine.name
            browser = engine.launch()
            ctx = browser.new_context(**p.devices["iPhone 13"]) if name == "webkit" else browser.new_context(
                viewport={"width": 390, "height": 844})
            page = ctx.new_page()
            page.on("console", lambda m, n=name: lines.append(f"[{n}] console.{m.type}: {m.text}"))
            page.on("pageerror", lambda e, n=name: lines.append(f"[{n}] PAGE ERROR: {e}"))
            page.on("requestfailed", lambda r, n=name: lines.append(f"[{n}] REQUEST FAILED: {r.url} {r.failure}"))
            page.goto(url, wait_until="networkidle")
            # Second visit: now the service worker controls the page, as on the phone.
            page.wait_for_timeout(3000)
            page.reload(wait_until="networkidle")
            lines.append(f"[{name}] controlled by service worker: "
                         f"{page.evaluate('() => !!navigator.serviceWorker.controller')}")
            gl = page.evaluate("""() => { const c = document.createElement('canvas');
                return { webgl2: !!c.getContext('webgl2'), webgl1: !!document.createElement('canvas').getContext('webgl') }; }""")
            lines.append(f"[{name}] WebGL support: {gl}")
            page.on("dialog", lambda d: d.accept())
            # Same order as on the phone: diagnostics, online maps, download, offline map.
            page.click("text=Diagnosticar")
            page.wait_for_timeout(25000)
            lines.append(f"[{name}] diag log: {page.inner_text('#out-diag')!r}")
            for sel in ["button[onclick=\"Lab.mapOnline('100.77,18.78',9)\"]",
                        "button[onclick=\"Lab.mapOnline('104.92,11.56',10,true)\"]"]:
                page.click(sel)
                page.wait_for_timeout(22000)
            lines.append(f"[{name}] maponline log: {page.inner_text('#out-maponline')!r}")
            page.locator("#map-online").scroll_into_view_if_needed()
            page.locator("#map-online").screenshot(path=str(out / f"{name}-map-online.png"))
            page.click("text=Descargar Nan")
            page.wait_for_timeout(25000)
            page.click("text=Ver mapa descargado")
            page.wait_for_timeout(22000)
            lines.append(f"[{name}] offline log: {page.inner_text('#out-offline')!r}")
            page.click("button[onclick=\"Lab.routing()\"]")
            page.wait_for_timeout(15000)
            lines.append(f"[{name}] routing log: {page.inner_text('#out-routing')!r}")
            lines.append(f"[{name}] summary: {page.inner_text('#out-summary')!r}")
            page.locator("#map-offline").scroll_into_view_if_needed()
            page.locator("#map-offline").screenshot(path=str(out / f"{name}-map-offline.png"))
            browser.close()
    (out / "webkit.md").write_text("# WebKit / Chromium lab run\n\n```\n" + "\n".join(lines) + "\n```\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
