#!/usr/bin/env python3
"""Assemble the static site into dist/ for deployment (Cloudflare Pages, etc.).

Usage:
    python scripts/build_dist.py

Only public site files are copied into dist/ (pages, assets, robots.txt,
_headers). Source tooling (scripts/, README, wrangler config, .git) stays out
of the deployed output. dist/ is disposable and git-ignored.
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"

PAGES = [
    "index.html",
    "browse.html",
    "title.html",
    "watch.html",
    "search.html",
    "mylist.html",
    "404.html",
]
ASSET_DIRS = ["assets"]
EXTRA_FILES = ["_headers", "robots.txt"]


def main() -> int:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)

    missing = []
    for name in PAGES + EXTRA_FILES:
        src = ROOT / name
        if src.is_file():
            shutil.copy2(src, DIST / name)
        else:
            missing.append(name)
    for name in ASSET_DIRS:
        src = ROOT / name
        if src.is_dir():
            shutil.copytree(src, DIST / name)
        else:
            missing.append(name)

    files = [p for p in DIST.rglob("*") if p.is_file()]
    total = sum(p.stat().st_size for p in files)
    print(f"dist/ ready: {len(files)} files, {total / 1024 / 1024:.2f} MB")
    for name in missing:
        print(f"warning: missing {name}", file=sys.stderr)
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
