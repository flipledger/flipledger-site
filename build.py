#!/usr/bin/env python3
"""Flip Ledger static site build.

Reads Markdown/HTML sources from src/ and writes plain HTML to the repo root,
which is what GitHub Pages serves (no Jekyll build, no plugins, no server).

  python3 build.py            build the site
  python3 build.py --serve    build, then serve locally at http://localhost:8000

Needs Python 3.9+ and the "markdown" package (pip install markdown).

Adding a page:    drop a .md (or .html) file with front matter in src/pages/.
Adding an article: drop a .md file in src/articles/<section-slug>/.
Front matter is a block between lines of --- with "key: value" pairs.
"""
import datetime as dt
import html
import json
import os
import re
import shutil
import sys
from pathlib import Path

try:
    import markdown
except ImportError:  # pragma: no cover
    sys.exit("The 'markdown' package is missing. Run: pip install markdown")

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
SITE_URL = "https://flipledger.org"
SITE_NAME = "Flip Ledger"
TAGLINE = "the numbers behind selling online"
CONTACT_EMAIL = "steeltundra82+contact@mail.grokbot.com"

SECTIONS = [
    {"slug": "run-your-own-store", "title": "Run Your Own Store",
     "blurb": "Shopify, WooCommerce and BigCommerce: what each really costs and which fits a small seller."},
    {"slug": "marketplaces", "title": "Marketplaces",
     "blurb": "What eBay, Amazon, Etsy and Facebook Marketplace take from each sale, and what you keep."},
    {"slug": "shipping-fulfillment", "title": "Shipping & Fulfillment",
     "blurb": "Label costs, USPS services, shipping software and when a 3PL makes sense."},
    {"slug": "marketing", "title": "Marketing & Selling More",
     "blurb": "Promoted listings, email marketing and getting repeat buyers without wasting ad spend."},
    {"slug": "tools-templates", "title": "Tools & Templates",
     "blurb": "Calculators, spreadsheets and software for tracking inventory, fees and profit."},
]
SECTION_BY_SLUG = {s["slug"]: s for s in SECTIONS}

# Top-level files/folders the build owns and may overwrite.
STATIC_DIRS = ["assets"]

# Reserved ad slots. They are empty and invisible on the live site; add ?dev=ads to a URL to
# see them outlined. Heights are fixed in CSS so future ads do not shift the layout.
def ad_slot(kind):
    return f'<div class="ad-slot {kind}" data-label="Ad slot: {kind}" aria-hidden="true"></div>'

AFF_REL = "sponsored nofollow noopener"
STATIC_FILES = ["CNAME", "robots.txt", "favicon.svg", "4508a0ad847dbb5f370c840abae26f27.txt"]


def parse_front_matter(text):
    meta = {}
    if text.startswith("---"):
        end = text.find("\n---", 3)
        if end != -1:
            block = text[3:end].strip("\n")
            body = text[end + 4:].lstrip("\n")
            for line in block.splitlines():
                if not line.strip() or line.strip().startswith("#"):
                    continue
                key, _, val = line.partition(":")
                val = val.strip()
                if len(val) >= 2 and val[0] == val[-1] and val[0] in "\"'":
                    val = val[1:-1]
                if val.lower() in ("true", "false"):
                    val = val.lower() == "true"
                meta[key.strip()] = val
            return meta, body
    return meta, text


def render_template(tpl, ctx):
    """Tiny template syntax: {{ key }} escaped, {{{ key }}} raw, {{> include }}."""
    def inc(m):
        name = m.group(1)
        return render_template((SRC / "includes" / f"{name}.html").read_text(), ctx)
    tpl = re.sub(r"\{\{>\s*([\w-]+)\s*\}\}", inc, tpl)
    tpl = re.sub(r"\{\{\{\s*([\w.]+)\s*\}\}\}", lambda m: str(lookup(ctx, m.group(1))), tpl)
    tpl = re.sub(r"\{\{\s*([\w.]+)\s*\}\}", lambda m: html.escape(str(lookup(ctx, m.group(1))), quote=True), tpl)
    return tpl


def lookup(ctx, key):
    cur = ctx
    for part in key.split("."):
        cur = cur.get(part, "") if isinstance(cur, dict) else ""
    return "" if cur is None else cur


def fmt_date(iso):
    try:
        d = dt.date.fromisoformat(str(iso))
        return d.strftime("%B %-d, %Y")
    except ValueError:
        return str(iso)


def url_for(path):
    return SITE_URL + path


def load_sources():
    pages = []
    for p in sorted((SRC / "pages").rglob("*")):
        if p.suffix not in (".md", ".html"):
            continue
        rel = p.relative_to(SRC / "pages").with_suffix("")
        parts = list(rel.parts)
        if parts[-1] == "index":
            parts = parts[:-1]
            out = "/".join(parts + ["index.html"]) if parts else "index.html"
            url = "/" + "/".join(parts) + ("/" if parts else "")
        else:
            out = "/".join(parts) + "/index.html"
            url = "/" + "/".join(parts) + "/"
        if len(rel.parts) == 1 and rel.name == "404":
            out = "404.html"
            url = "/404.html"
        elif len(rel.parts) == 1 and rel.name != "index":
            out = f"{rel.name}/index.html"
            url = f"/{rel.name}/"
        meta, body = parse_front_matter(p.read_text())
        pages.append({"src": p, "meta": meta, "body": body, "out": out, "url": meta.get("permalink", url), "kind": "page"})
    articles = []
    art_root = SRC / "articles"
    if art_root.exists():
        for p in sorted(art_root.rglob("*.md")):
            section = p.relative_to(art_root).parts[0]
            if section not in SECTION_BY_SLUG:
                sys.exit(f"Article {p} is in unknown section folder '{section}'")
            meta, body = parse_front_matter(p.read_text())
            slug = meta.get("slug", p.stem)
            url = f"/{section}/{slug}/"
            articles.append({"src": p, "meta": meta, "body": body, "out": f"{section}/{slug}/index.html",
                             "url": url, "kind": "article", "section": section})
    return pages, articles


def md_to_html(text):
    return markdown.markdown(text, extensions=["tables", "fenced_code", "attr_list", "sane_lists"])


def mark_affiliate_links(content):
    """Any <a> whose class list contains 'affiliate' or 'cta' and that points off-site gets
    rel="sponsored nofollow noopener" and target="_blank". Internal links are left alone."""
    def repl(m):
        tag = m.group(0)
        cls = re.search(r'\sclass="([^"]*)"', tag)
        classes = cls.group(1).split() if cls else []
        href = re.search(r'\shref="([^"]*)"', tag)
        if not href or not ({"affiliate", "cta"} & set(classes)):
            return tag
        h = href.group(1)
        if not h.startswith("http") or h.startswith(SITE_URL):
            return tag
        if re.search(r'\srel="[^"]*"', tag):
            tag = re.sub(r'\srel="[^"]*"', f' rel="{AFF_REL}"', tag)
        else:
            tag = tag[:-1] + f' rel="{AFF_REL}">'
        if "target=" not in tag:
            tag = tag[:-1] + ' target="_blank">'
        return tag
    return re.sub(r"<a\b[^>]*>", repl, content)


def build_toc(content):
    heads = re.findall(r'<h2([^>]*) id="([^"]+)"[^>]*>(.*?)</h2>', content)
    if len(heads) < 4:
        return ""
    lis = "".join(f'<li><a href="#{i}">{re.sub(r"<[^>]+>", "", t)}</a></li>' for _, i, t in heads)
    return f'<nav class="toc" aria-label="On this page"><p class="toc-title">On this page</p><ol>{lis}</ol></nav>'


def related_html(article, articles):
    items = [a for a in articles if a is not article and a["section"] == article["section"]
             and not a["meta"].get("draft") and "noindex" not in str(a["meta"].get("robots", ""))]
    sec = SECTION_BY_SLUG[article["section"]]
    lis = "".join(f'<li><a href="{a["url"]}">{html.escape(a["meta"].get("title", ""))}</a></li>' for a in items[:4])
    lis += f'<li><a href="/{sec["slug"]}/">{html.escape(sec["title"])}</a>: all guides in this section</li>'
    lis += '<li><a href="/calculators/">Free seller calculators</a></li>'
    return f'<nav class="related" aria-labelledby="related-title"><h2 id="related-title">Related</h2><ul>{lis}</ul></nav>'


def add_heading_ids(content):
    def repl(m):
        level, attrs, inner = m.group(1), m.group(2), m.group(3)
        if "id=" in attrs:
            return m.group(0)
        slug = re.sub(r"[^a-z0-9]+", "-", re.sub(r"<[^>]+>", "", inner).lower()).strip("-")
        return f'<h{level}{attrs} id="{slug}">{inner}</h{level}>'
    return re.sub(r"<h([23])([^>]*)>(.*?)</h\1>", repl, content, flags=re.S)


def extract_faq(content):
    """FAQ items = h3 questions under an h2 whose text starts with 'FAQ' or contains 'Questions',
    until the next h2. Used for FAQPage JSON-LD."""
    items = []
    m = re.search(r'<h2[^>]*id="(?:faq|frequently-asked-questions)[^"]*"[^>]*>', content)
    if not m:
        return items
    rest = content[m.end():]
    nxt = re.search(r"<h2", rest)
    block = rest[:nxt.start()] if nxt else rest
    for q in re.finditer(r"<h3[^>]*>(.*?)</h3>(.*?)(?=<h3|$)", block, flags=re.S):
        question = html.unescape(re.sub(r"<[^>]+>", "", q.group(1))).strip()
        answer = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", q.group(2)))).strip()
        if question and answer:
            items.append((question, answer))
    return items


def breadcrumbs(meta, url, kind, section):
    crumbs = [("Home", "/")]
    if kind == "article" and section:
        s = SECTION_BY_SLUG[section]
        crumbs.append((s["title"], f"/{s['slug']}/"))
    elif meta.get("parent") in SECTION_BY_SLUG and meta.get("parent_url"):
        s = SECTION_BY_SLUG[meta["parent"]]
        crumbs.append((s["title"], meta["parent_url"]))
    if url != "/":
        crumbs.append((meta.get("crumb", meta.get("title", "")), url))
    return crumbs


def nav_html(current):
    items = []
    for s in SECTIONS:
        href = f"/{s['slug']}/"
        cur = ' aria-current="page"' if current.startswith(href) else ""
        items.append(f'<li><a href="{href}"{cur}>{html.escape(s["title"])}</a></li>')
    cur = ' aria-current="page"' if current.startswith("/calculators/") else ""
    items.append(f'<li><a href="/calculators/"{cur}>Calculators</a></li>')
    return "\n".join(items)


def breadcrumb_html(crumbs):
    if len(crumbs) < 2:
        return ""
    lis = []
    for i, (name, href) in enumerate(crumbs):
        if i == len(crumbs) - 1:
            lis.append(f'<li aria-current="page">{html.escape(name)}</li>')
        else:
            lis.append(f'<li><a href="{href}">{html.escape(name)}</a></li>')
    return '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>' + "".join(lis) + "</ol></nav>"


def jsonld(meta, url, crumbs, faq, kind):
    org = {"@type": "Organization", "@id": SITE_URL + "/#organization", "name": SITE_NAME, "url": SITE_URL + "/",
           "logo": SITE_URL + "/favicon.svg", "email": CONTACT_EMAIL}
    graph = [org]
    if url == "/":
        graph.append({"@type": "WebSite", "@id": SITE_URL + "/#website", "url": SITE_URL + "/", "name": SITE_NAME,
                      "description": TAGLINE, "publisher": {"@id": SITE_URL + "/#organization"}, "inLanguage": "en-US"})
    if len(crumbs) > 1:
        graph.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": url_for(h)} for i, (n, h) in enumerate(crumbs)]})
    if kind == "article":
        graph.append({"@type": "Article", "headline": meta.get("title"), "description": meta.get("description"),
                      "datePublished": meta.get("date", meta.get("updated")), "dateModified": meta.get("updated", meta.get("date")),
                      "mainEntityOfPage": url_for(url), "publisher": {"@id": SITE_URL + "/#organization"},
                      "author": {"@id": SITE_URL + "/#organization"}})
    if meta.get("app_name"):
        graph.append({"@type": "WebApplication", "name": meta["app_name"], "url": url_for(url),
                      "description": meta.get("description"), "applicationCategory": "FinanceApplication",
                      "operatingSystem": "Any (web browser)", "browserRequirements": "Requires JavaScript",
                      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                      "publisher": {"@id": SITE_URL + "/#organization"},
                      "dateModified": meta.get("updated", "")})
    if faq:
        graph.append({"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
    if meta.get("schema_extra"):
        pass
    data = {"@context": "https://schema.org", "@graph": graph}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + "</script>"


def section_articles_html(section, articles):
    items = [a for a in articles if a["section"] == section and not a["meta"].get("draft")
             and not a["meta"].get("hidden") and "noindex" not in str(a["meta"].get("robots", ""))]
    if not items:
        return ""
    items.sort(key=lambda a: str(a["meta"].get("date", "")), reverse=True)
    lis = "".join(
        f'<li><a href="{a["url"]}">{html.escape(a["meta"].get("title", ""))}</a>'
        f'<span class="muted"> &middot; Updated {fmt_date(a["meta"].get("updated", a["meta"].get("date", "")))}</span></li>'
        for a in items)
    return f'<h2 id="guides">Guides in this section</h2><ul class="article-list">{lis}</ul>'


def write_llms_txt(written, articles):
    """Write /llms.txt in the llmstxt.org format. Skips noindex pages and hidden articles."""
    def listed(meta):
        return "noindex" not in str(meta.get("robots", "")) and not meta.get("hidden")
    by_url = {url: meta for out, url, meta in written if listed(meta)}
    lines = [f"# {SITE_NAME}", "",
             "> Fee, profit and shipping calculators and plain-English guides for small online sellers on eBay, Etsy, Amazon, Shopify and WooCommerce.",
             "",
             "Flip Ledger shows the fee math line by line, links the official fee pages, and dates each update.",
             ""]
    def entry(url, title, desc):
        return f"- [{title}]({url_for(url)})" + (f": {desc}" if desc else "")
    calcs = [u for u in by_url if u.startswith("/calculators/") and u != "/calculators/"]
    if "/calculators/" in by_url or calcs:
        lines.append("## Calculators")
        lines.append("")
        if "/calculators/" in by_url:
            lines.append(entry("/calculators/", "Calculators", by_url["/calculators/"].get("description", "")))
        for u in sorted(calcs):
            lines.append(entry(u, by_url[u].get("title", ""), by_url[u].get("description", "")))
        lines.append("")
    lines += ["## Sections", ""]
    for sec in SECTIONS:
        u = f"/{sec['slug']}/"
        if u in by_url:
            lines.append(entry(u, sec["title"], by_url[u].get("description", "")))
    lines.append("")
    arts = [a for a in articles if listed(a["meta"]) and not a["meta"].get("draft")]
    if arts:
        lines += ["## Guides", ""]
        for a in arts:
            lines.append(entry(a["url"], a["meta"].get("title", ""), a["meta"].get("description", "")))
        lines.append("")
    lines += ["## About", ""]
    for u, t in (("/about/", "About Flip Ledger"), ("/affiliate-disclosure/", "Affiliate disclosure"),
                 ("/privacy/", "Privacy"), ("/contact/", "Contact")):
        if u in by_url:
            lines.append(entry(u, t, by_url[u].get("description", "")))
    lines.append("")
    (ROOT / "llms.txt").write_text("\n".join(lines))


def build():
    pages, articles = load_sources()
    layout_default = (SRC / "layouts" / "default.html").read_text()
    written = []

    for item in pages + articles:
        meta = dict(item["meta"])
        if meta.get("draft"):
            continue
        url = item["url"]
        body = item["body"]
        if item["src"].suffix == ".md":
            content = md_to_html(body)
        else:
            content = body
        section = item.get("section") or meta.get("section")
        # placeholders usable inside content
        # Markdown wraps a placeholder on its own line in <p>...</p>; unwrap so block HTML stays valid.
        content = content.replace("<p>[[section-articles]]</p>", "[[section-articles]]")
        content = content.replace("[[section-articles]]", section_articles_html(section, articles) if section else "")
        content = content.replace("[[kit-cta]]", (SRC / "includes" / "kit-cta.html").read_text())
        content = content.replace("[[ebay-calc-widget]]", (SRC / "includes" / "ebay-calc-widget.html").read_text())
        content = content.replace("[[ebay-embed-box]]", (SRC / "includes" / "ebay-embed-box.html").read_text())
        content = content.replace("[[contact-email]]", f'<a href="mailto:{CONTACT_EMAIL}">{CONTACT_EMAIL}</a>')
        content = add_heading_ids(content)
        content = mark_affiliate_links(content)
        # In-content ad slot after the second h2 on articles
        if item["kind"] == "article" and not meta.get("no_ads"):
            positions = [m.start() for m in re.finditer(r"<h2\b", content)]
            if len(positions) >= 3:
                content = content[:positions[2]] + ad_slot("in-content") + content[positions[2]:]

        crumbs = breadcrumbs(meta, url, item["kind"], item.get("section"))
        faq = extract_faq(content) if meta.get("faq_schema", False) else []
        layout_name = meta.get("layout", "article" if item["kind"] == "article" else "default")
        layout = layout_default if layout_name == "default" else (SRC / "layouts" / f"{layout_name}.html").read_text()

        updated = meta.get("updated", "")
        ctx = {
            "site_name": SITE_NAME, "tagline": TAGLINE, "site_url": SITE_URL, "contact_email": CONTACT_EMAIL,
            "title": meta.get("title", ""), "page_title": meta.get("seo_title", meta.get("title", "")),
            "description": meta.get("description", ""), "canonical": url_for(url),
            "og_type": "article" if item["kind"] == "article" else "website",
            "robots": meta.get("robots", "index, follow, max-image-preview:large"),
            "body_class": meta.get("body_class", ""),
            "scripts": "".join(f'<script src="{s}" defer></script>' for s in (x.strip() for x in str(meta.get("scripts", "")).split(",")) if s),
            "nav": nav_html(url), "breadcrumbs": breadcrumb_html(crumbs),
            "jsonld": jsonld(meta, url, crumbs, faq, item["kind"]),
            "content": content, "year": str(dt.date.today().year),
            "updated": updated, "updated_human": fmt_date(updated) if updated else "",
            "ad_below": "" if item["kind"] == "article" or meta.get("no_ads") else ad_slot("below"),
            "toc": build_toc(content) if item["kind"] == "article" and not meta.get("no_toc") else "",
            "related": related_html(item, articles) if item["kind"] == "article" else "",
            "demo_note": ' <span>Preview page, not indexed</span>' if "noindex" in str(meta.get("robots", "")) else "",
            "aside": ('<aside class="article-aside" aria-hidden="true"><div class="article-aside-inner">' + ad_slot("sidebar").replace('data-label="Ad slot: sidebar"', 'data-label="Ad slot: sidebar (600px reserved)"') + "</div></aside>"
                      if item["kind"] == "article" and not meta.get("no_ads") else ""),
            "aside_class": " has-aside" if item["kind"] == "article" and not meta.get("no_ads") else "",
        }
        out_html = render_template(layout, ctx)
        dest = ROOT / item["out"]
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(out_html)
        written.append((item["out"], url, meta))

    for d in STATIC_DIRS:
        if (SRC / d).exists():
            shutil.copytree(SRC / d, ROOT / d, dirs_exist_ok=True)
    for f in STATIC_FILES:
        if (SRC / f).exists():
            shutil.copy2(SRC / f, ROOT / f)

    # sitemap
    urls = []
    for out, url, meta in written:
        if "noindex" in str(meta.get("robots", "")):
            continue
        lastmod = meta.get("updated", "")
        urls.append(f"  <url><loc>{url_for(url)}</loc>" + (f"<lastmod>{lastmod}</lastmod>" if lastmod else "") + "</url>")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls) + "\n</urlset>\n")
    write_llms_txt(written, articles)
    print(f"Built {len(written)} pages.")
    return written


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        import http.server, functools
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
        print("Serving http://localhost:8000")
        http.server.ThreadingHTTPServer(("", 8000), handler).serve_forever()
