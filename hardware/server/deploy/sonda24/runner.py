"""Always-on sonda: keeps the real sonda project (firmware + chips) running in Velxio, in headless Chromium.

The device is provisioned once (GET /proyecto on the server) and kept in /data, so it is always the same sonda.
If no reading shows up on the serial monitor for STALL_S, the page is reloaded and the project run again.
"""
import os
import pathlib
import re
import time
import urllib.request

from playwright.sync_api import sync_playwright

VELXIO = os.environ.get("VELXIO", "http://velxio")
PROJECT = os.environ.get("PROJECT", "http://server:4269/proyecto")
ZIP = pathlib.Path("/data/sonda.zip")
STALL_S = 300   # no reading for this long -> start over
BUILD_S = 1500  # first build of the day can take several 600 s rounds
SEQ = re.compile(r"-> seq=(\d+)")


def project() -> str:
    if not ZIP.exists():  # provisions this device once; keep the volume to keep the identity
        ZIP.write_bytes(urllib.request.urlopen(PROJECT, timeout=30).read())
        print("provisioned new sonda ->", ZIP, flush=True)
    return str(ZIP)


def dismiss(page):
    for name in ("Got it", "Cancel"):
        b = page.get_by_role("button", name=name)
        if b.count():
            try:
                b.first.click(timeout=2000)
            except Exception:
                pass


def run_once(browser):
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    try:
        page.goto(VELXIO + "/editor", timeout=60000)
        page.wait_for_timeout(5000)
        dismiss(page)
        page.locator('input[type=file][accept^=".vlx"]').first.set_input_files(project())
        page.wait_for_timeout(3000)
        dismiss(page)
        run = page.locator('button[title="Run (auto-compiles if needed)"]')
        run.click(timeout=60000)
        print("project running", flush=True)
        started, last_seq, last_new = time.time(), None, None
        while True:
            page.wait_for_timeout(15000)
            txt = page.evaluate("document.body.innerText.slice(-6000)")
            if "timed out (600s)" in txt and run.is_enabled():  # cold build: resume it
                run.click()
                print("build timed out, resuming", flush=True)
            seqs = SEQ.findall(txt)
            if seqs and seqs[-1] != last_seq:
                last_seq, last_new = seqs[-1], time.time()
                print("reading", last_seq, flush=True)
            grace = STALL_S if last_new else BUILD_S
            if time.time() - (last_new or started) > grace:
                raise RuntimeError(f"no reading for {grace} s")
    finally:
        page.close()


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        while True:
            try:
                run_once(browser)
            except Exception as e:
                print("restarting:", e, flush=True)
                time.sleep(10)


if __name__ == "__main__":
    main()
