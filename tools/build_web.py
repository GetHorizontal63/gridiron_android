#!/usr/bin/env python3
"""Assemble www/ (what the app ships) from app/, plus the libraries and fonts bundled into the app.

  python tools/build_web.py [--version 1.0.0]      then: npx cap sync android

www/ is generated: it is rebuilt from app/ on every run. sql.js, ECharts and the fonts are downloaded once into
vendor-cache/ and copied in, so the app loads nothing from a CDN.
"""
import argparse
import re
import shutil
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
SOURCE, WWW, CACHE = HERE / "app", HERE / "www", HERE / "vendor-cache"
SQL_JS = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/sql-wasm.js"
SQL_WASM = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/sql-wasm.wasm"
ECHARTS = "https://cdnjs.cloudflare.com/ajax/libs/echarts/5.5.0/echarts.min.js"
FONTS = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;500;600;700;800&display=swap"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def fetch(url, dest):
    if not dest.exists():
        dest.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
            dest.write_bytes(r.read())
        print(f"  downloaded {dest.name}")
    return dest


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--version", default="dev")
    args = ap.parse_args()
    if WWW.exists():
        shutil.rmtree(WWW)
    shutil.copytree(SOURCE, WWW)
    db = WWW / "js" / "league-db.js"
    db.write_text(db.read_text(encoding="utf-8").replace(f"const SQL_WASM_URL = '{SQL_WASM}';", "const SQL_WASM_URL = 'vendor/sql-wasm.wasm';"), encoding="utf-8")
    (WWW / "js" / "version.js").write_text(f"window.APP_VERSION = '{args.version}';\n", encoding="utf-8")
    out = WWW / "vendor"
    out.mkdir(parents=True, exist_ok=True)
    for url in (SQL_JS, SQL_WASM, ECHARTS):
        shutil.copy2(fetch(url, CACHE / url.rsplit("/", 1)[1]), out)
    css = fetch(FONTS, CACHE / "fonts.css").read_text(encoding="utf-8")
    (out / "fonts").mkdir(exist_ok=True)
    for i, url in enumerate(dict.fromkeys(re.findall(r"url\((https://[^)]+)\)", css))):
        shutil.copy2(fetch(url, CACHE / "fonts" / f"font-{i}.woff2"), out / "fonts" / f"font-{i}.woff2")
        css = css.replace(url, f"fonts/font-{i}.woff2")
    (out / "fonts.css").write_text(css, encoding="utf-8")
    print(f"www/ ready ({sum(f.stat().st_size for f in WWW.rglob('*') if f.is_file()) / 1048576:.1f} MB). Next: npx cap sync android")


if __name__ == "__main__":
    main()
