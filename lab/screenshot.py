"""Phase 0 lab: screenshot the label-rendering page at several places/zooms.

Usage: python screenshot.py <http base url of render.html> <output dir>
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SHOTS = {
    "north-thailand-z7": "100.5,18.5&z=7",
    "nan-z9": "100.77,18.78&z=9",
    "nan-z11": "100.77,18.78&z=11",
    "nan-z13": "100.77,18.78&z=13",
    "phnom-penh-z9": "104.92,11.56&z=9",
    "siem-reap-z11": "103.86,13.36&z=11",
    "cusco-z9": "-71.97,-13.53&z=9",
    "canvas-siem-reap-z11": "103.86,13.36&z=11&labels=canvas",
    "canvas-phnom-penh-z9": "104.92,11.56&z=9&labels=canvas",
    "canvas-nan-z11": "100.77,18.78&z=11&labels=canvas",
}


def main():
    base, out = sys.argv[1], Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                                          "--ignore-gpu-blocklist"])
        page = browser.new_page(viewport={"width": 900, "height": 900}, device_scale_factor=2)
        page.on("console", lambda m: print(f"  console[{m.type}]: {m.text}"))
        for name, q in SHOTS.items():
            page.goto(f"{base}?c={q}")
            try:
                page.wait_for_function("window.mapReady === true", timeout=90000)
            except Exception as e:  # noqa: BLE001
                print(f"{name}: map not ready ({e})")
            page.wait_for_timeout(1500)
            page.screenshot(path=str(out / f"{name}.png"))
            print(f"{name}: saved")
        browser.close()


if __name__ == "__main__":
    main()
