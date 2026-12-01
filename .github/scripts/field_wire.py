#!/usr/bin/env python3
"""The Field Wire — regenerates apocrypha/wire.html from public RSS feeds.
Stdlib only. Fault-tolerant: a dead feed is skipped, never fatal.
Run by .github/workflows/field-wire.yml on a schedule; can also run locally.
"""
import html, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

FEEDS = [
    ("Biblical Archaeology Society", "https://www.biblicalarchaeology.org/feed/"),
    ("Archaeology Magazine", "https://www.archaeology.org/feed/"),
    ("NT Blog — Mark Goodacre", "https://ntweblog.blogspot.com/feeds/posts/default?alt=rss"),
    ("PaleoJudaica", "https://paleojudaica.blogspot.com/feeds/posts/default?alt=rss"),
    ("RogueClassicism", "https://rogueclassicism.com/feed/"),
    ("The Bible and Interpretation", "https://www.bibleinterp.com/rss.xml"),
]
MAX_ITEMS = 24
OUT = "apocrypha/wire.html"
INDEX = "apocrypha/index.html"
NS = {"atom": "http://www.w3.org/2005/Atom", "dc": "http://purl.org/dc/elements/1.1/"}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "EaldfornFieldWire/1.0 (+https://kairos-coder.github.io/ealdforn/apocrypha/)"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read()

def clean(text, limit=240):
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = html.unescape(re.sub(r"\s+", " ", text)).strip()
    return text[:limit].rstrip() + ("…" if len(text) > limit else "")

def parse_date(s):
    if not s:
        return None
    try:
        return parsedate_to_datetime(s)
    except Exception:
        try:
            return datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None

def items_from(xml_bytes, source):
    out = []
    try:
        root = ET.fromstring(xml_bytes)
    except Exception:
        return out
    # RSS 2.0
    for it in root.iter("item"):
        title = clean(it.findtext("title"), 300)
        link = (it.findtext("link") or "").strip()
        date = parse_date(it.findtext("pubDate") or it.findtext("dc:date", namespaces=NS))
        desc = clean(it.findtext("description"))
        if title and link:
            out.append({"source": source, "title": title, "link": link, "date": date, "desc": desc})
    # Atom
    for e in root.iter("{http://www.w3.org/2005/Atom}entry"):
        title = clean(e.findtext("atom:title", namespaces=NS), 300)
        link = ""
        for l in e.findall("atom:link", namespaces=NS):
            if l.get("rel") in (None, "alternate"):
                link = l.get("href", "")
        date = parse_date(e.findtext("atom:published", namespaces=NS) or e.findtext("atom:updated", namespaces=NS))
        desc = clean(e.findtext("atom:summary", namespaces=NS) or e.findtext("atom:content", namespaces=NS))
        if title and link:
            out.append({"source": source, "title": title, "link": link, "date": date, "desc": desc})
    return out

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Field Wire — The Apocrypha Index</title>
<style>
  body {{ background:#0e0d0b; color:#e8e0cf; font-family: Georgia, 'Times New Roman', serif; margin:0; padding:2rem 1.2rem 4rem; line-height:1.65; }}
  main {{ max-width: 640px; margin: 0 auto; }}
  h1 {{ font-size: 1.4rem; letter-spacing:.03em; }}
  .sub {{ color:#a89878; font-size:.9rem; font-style: italic; }}
  a {{ color:#d8b36a; text-decoration:none; }}
  a:hover {{ text-decoration: underline; }}
  .item {{ border-top:1px solid #33302a; padding:1.1rem 0; }}
  .src {{ color:#a89878; font-size:.78rem; text-transform: uppercase; letter-spacing:.1em; }}
  .item h2 {{ font-size:1.08rem; margin:.3rem 0 .35rem; font-weight: normal; }}
  .item p {{ margin:.2rem 0; color:#cfc5ab; font-size:.95rem; }}
  .when {{ color:#8a7c5c; font-size:.82rem; }}
  .atlas {{ margin-top:3rem; border-top:1px solid #33302a; padding-top:1.2rem; text-align:center; font-size:.85rem; letter-spacing:.1em; text-transform:uppercase; }}
  .atlas .t {{ color:#a89878; font-size:.7rem; letter-spacing:.35em; margin-bottom:.6rem; }}
</style>
</head>
<body>
<main>
  <h1>The Field Wire</h1>
  <p class="sub">Archaeology and biblical studies, gathered by the machine from the field's own wires. Refreshed {stamp}. The stories live at their sources — the Wire only points.</p>
{items}
  <p><a href="index.html">&larr; Back to the Apocrypha Index</a></p>
  <footer class="atlas">
    <p class="t">Atlas</p>
    <a href="https://kairos-coder.github.io/divination/">Digital Divination</a> ·
    <a href="https://kairos-coder.github.io/gaia/">Gaia</a> ·
    <a href="https://ealdforn.substack.com">The Ealdforn Sagas</a> ·
    <a href="https://kairos-coder.github.io/ealdforn/">Ealdforn</a>
  </footer>
</main>
</body>
</html>
"""

def main():
    all_items = []
    for name, url in FEEDS:
        try:
            all_items += items_from(fetch(url), name)
        except Exception as e:
            print(f"skip {name}: {e}", file=sys.stderr)
    all_items.sort(key=lambda x: x["date"] or datetime.min.replace(tzinfo=timezone.utc), reverse=True)
    all_items = all_items[:MAX_ITEMS]
    blocks = []
    for it in all_items:
        when = it["date"].strftime("%B %d, %Y") if it["date"] else ""
        blocks.append(
            '  <article class="item">\n'
            f'    <p class="src">{html.escape(it["source"])}</p>\n'
            f'    <h2><a href="{html.escape(it["link"], quote=True)}">{html.escape(it["title"])}</a></h2>\n'
            + (f'    <p>{html.escape(it["desc"])}</p>\n' if it["desc"] else "")
            + (f'    <p class="when">{when}</p>\n' if when else "")
            + '  </article>'
        )
    if not blocks:
        blocks = ['  <article class="item"><p>The wires are quiet. The machine will listen again on its next round.</p></article>']
    import hashlib
    fingerprint = hashlib.sha256("|".join(it["link"] for it in all_items).encode()).hexdigest()[:16]
    try:
        with open(OUT, encoding="utf-8") as f:
            if f"wire-fingerprint: {fingerprint}" in f.read():
                print("wire unchanged — no commit needed")
                return
    except FileNotFoundError:
        pass
    stamp = datetime.now(timezone.utc).strftime("%B %d, %Y, %H:%M UTC")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(PAGE.format(stamp=stamp, items="\n".join(blocks)) + f"\n<!-- wire-fingerprint: {fingerprint} -->\n")
    print(f"wrote {OUT} with {len(blocks)} items")
    # Refresh the "Latest from the Field" block on the Index, between its markers.
    try:
        with open(INDEX, encoding="utf-8") as f:
            idx = f.read()
        teaser = "\n".join(
            f'          <li><span class="wsrc">{html.escape(it["source"])}</span><br><a href="{html.escape(it["link"], quote=True)}">{html.escape(it["title"])}</a></li>'
            for it in all_items[:3]
        )
        new_idx, n = re.subn(
            r'(<ul id="wire-items">).*?(</ul>)',
            lambda m: m.group(1) + "\n" + teaser + "\n        " + m.group(2),
            idx, flags=re.S,
        )
        if n:
            with open(INDEX, "w", encoding="utf-8") as f:
                f.write(new_idx)
            print("index teaser refreshed")
    except FileNotFoundError:
        pass

if __name__ == "__main__":
    main()
