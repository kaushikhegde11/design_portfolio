#!/usr/bin/env python3
"""Pre-push checks for the portfolio. Run from anywhere:

    python3 scripts/check-site.py

Static checks (no browser, no installs; stdlib + node):
  1. every local file a page references exists (src, href, data-src, srcset)
  2. every JS file parses (node --check; module scripts as ES modules)
  3. images shown in the page (<img src>) stay under the size budget
  4. per-page weight of what loads up front (HTML, CSS + fonts, JS, <img>,
     iframes)
  5. a CSS/JS file changed since the last commit also got a new ?v= in the
     pages that load it (otherwise visitors keep the old cached copy)

Exit code 1 if anything FAILs, 0 otherwise (WARNs don't block).
The runtime half (console errors, broken images, scroll jank, layout shift)
is scripts/runtime-check.js, run in a browser on the local server.
"""
import os
import re
import subprocess
import sys
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_PAGES = {"index.hero-original.html"}          # old backup, not linked
IMG_WARN_KB, IMG_FAIL_KB = 300, 1000              # per <img src>
PAGE_WARN_KB, PAGE_FAIL_KB = 2500, 6000           # up-front weight per page

fails, warns = [], []


def kb(n):
    return n / 1024


class Refs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []          # (attr, url, tag, attrs)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for attr in ("src", "href", "data-src", "poster"):
            if a.get(attr):
                self.refs.append((attr, a[attr], tag, a))
        if a.get("srcset"):
            for part in a["srcset"].split(","):
                url = part.strip().split(" ")[0]
                if url:
                    self.refs.append(("srcset", url, tag, a))


def local_path(page, url):
    u = urlsplit(url)
    if u.scheme or u.netloc or url.startswith(("#", "mailto:", "tel:", "javascript:", "data:")):
        return None
    path = unquote(u.path)
    if not path:
        return None
    base = ROOT if path.startswith("/") else os.path.dirname(page)
    return os.path.normpath(os.path.join(base, path.lstrip("/")))


def size(p):
    try:
        return os.path.getsize(p)
    except OSError:
        return 0


pages = sorted(f for f in os.listdir(ROOT) if f.endswith(".html") and f not in SKIP_PAGES)
module_js = set()
page_rows = []

for name in pages:
    page = os.path.join(ROOT, name)
    html = open(page, encoding="utf-8").read()
    parser = Refs()
    parser.feed(html)
    upfront = size(page)
    seen = set()
    for attr, url, tag, a in parser.refs:
        p = local_path(page, url)
        if not p:
            continue
        if tag == "a" and attr == "href" and p.endswith(".html"):
            pass  # links to other pages: existence only
        if not os.path.exists(p):
            fails.append(f"{name}: missing file {url} ({tag} {attr})")
            continue
        if tag == "script" and a.get("type") == "module":
            module_js.add(p)
        if p in seen:
            continue
        seen.add(p)
        loads_now = (
            (tag == "link" and "stylesheet" in (a.get("rel") or ""))
            or (tag == "script" and attr == "src")
            or (tag == "img" and attr in ("src", "srcset"))
            or (tag == "iframe" and attr == "src")
        )
        if loads_now:
            upfront += size(p)
            # fonts a loaded stylesheet pulls in (counted once per page). Only
            # the first url() of each src: counts; later ones are fallbacks
            # the browser skips when it supports the first format.
            if p.endswith(".css"):
                for m in re.finditer(r"src:\s*url\(\s*['\"]?([^'\")?#]+\.(?:woff2?|ttf|otf))", open(p, encoding="utf-8").read()):
                    fp = os.path.normpath(os.path.join(os.path.dirname(p), m.group(1)))
                    if fp not in seen and os.path.exists(fp):
                        seen.add(fp)
                        upfront += size(fp)
        if tag == "img" and attr == "src":
            s = kb(size(p))
            rel = os.path.relpath(p, ROOT)
            if s > IMG_FAIL_KB:
                fails.append(f"{name}: <img> {rel} is {s:.0f} KB (budget {IMG_FAIL_KB} KB) - make a smaller copy for the page")
            elif s > IMG_WARN_KB:
                warns.append(f"{name}: <img> {rel} is {s:.0f} KB (aim under {IMG_WARN_KB} KB)")
    page_rows.append((name, upfront))
    t = kb(upfront)
    if t > PAGE_FAIL_KB:
        fails.append(f"{name}: {t:.0f} KB loads up front (budget {PAGE_FAIL_KB} KB)")
    elif t > PAGE_WARN_KB:
        warns.append(f"{name}: {t:.0f} KB loads up front (aim under {PAGE_WARN_KB} KB)")

# dynamic imports from module scripts are modules too
for p in list(module_js):
    for m in re.finditer(r"import\(\s*['\"](\.[^'\"?]+)", open(p, encoding="utf-8").read()):
        module_js.add(os.path.normpath(os.path.join(os.path.dirname(p), m.group(1))))

# 2. JS syntax
js_dir = os.path.join(ROOT, "js")
for f in sorted(os.listdir(js_dir)):
    if not f.endswith(".js"):
        continue
    p = os.path.join(js_dir, f)
    if p in module_js:
        r = subprocess.run(["node", "--input-type=module", "--check"], stdin=open(p, "rb"),
                           capture_output=True, text=True)
    else:
        r = subprocess.run(["node", "--check", p], capture_output=True, text=True)
    if r.returncode:
        fails.append(f"js/{f}: syntax error\n      " + (r.stderr.strip().splitlines() or ["?"])[-1])

# 5. cache-busting: changed CSS/JS need a new ?v= wherever they're loaded with one
try:
    changed = subprocess.run(["git", "diff", "--name-only", "HEAD"], cwd=ROOT,
                             capture_output=True, text=True).stdout.split()
    for f in changed:
        if not f.endswith((".css", ".js")) or not f.startswith(("css/", "js/")):
            continue
        users = []
        for name in pages:
            html = open(os.path.join(ROOT, name), encoding="utf-8").read()
            if re.search(re.escape(f) + r"\?v=", html):
                users.append(name)
        if not users:
            continue
        diff = subprocess.run(["git", "diff", "HEAD", "--", *users], cwd=ROOT,
                              capture_output=True, text=True).stdout
        bumped = re.search(r"^\+.*" + re.escape(f) + r"\?v=", diff, re.M)
        if not bumped:
            warns.append(f"{f} changed but its ?v= wasn't bumped in {', '.join(users[:3])}{'...' if len(users) > 3 else ''}")
except FileNotFoundError:
    pass

# ---------------------------------------------------------------- report
print("Up-front weight per page (HTML, CSS + its fonts, JS, <img>, iframes; before gzip):")
for name, n in sorted(page_rows, key=lambda r: -r[1]):
    print(f"  {kb(n):8.0f} KB  {name}")
print()
for w in warns:
    print("WARN ", w)
for f in fails:
    print("FAIL ", f)
print()
print(f"{len(pages)} pages, {len(fails)} fail, {len(warns)} warn")
sys.exit(1 if fails else 0)
