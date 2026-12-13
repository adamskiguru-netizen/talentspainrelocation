#!/usr/bin/env python3
"""Builds the English, French, Spanish and German pages from the English sources in tools/src.
  python3 tools/build.py extract   -> writes tools/i18n/extract.txt (hash, English) for translators
  python3 tools/build.py build     -> writes index.html, the guides and the fr/ es/ de/ folders, and sitemap.xml
Translations live in tools/i18n/<lang>.txt as lines: hash<TAB>translation. A translation keeps any inline HTML of the English line."""
import hashlib, os, re, sys, copy
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "src")
TR = os.path.join(ROOT, "tools", "i18n")
SITE = "https://www.talentspainrelocation.com"
LANGS = ["en", "fr", "es", "de"]
NATIVE = {"en": "English", "fr": "Français", "es": "Español", "de": "Deutsch"}
GROUP_LABEL = {"en": "Language", "fr": "Langue", "es": "Idioma", "de": "Sprache"}
LOCALE = {"en": "en_GB", "fr": "fr_FR", "es": "es_ES", "de": "de_DE"}
PAGES = {
    "home": {"src": "index.html", "path": {"en": "", "fr": "fr/", "es": "es/", "de": "de/"}},
    "permits": {"src": "work-permits-spain.html", "path": {"en": "work-permits-spain.html", "fr": "fr/permis-de-travail-espagne.html", "es": "es/permisos-de-trabajo-espana.html", "de": "de/arbeitserlaubnis-spanien.html"}},
    "settling": {"src": "settling-in-spain.html", "path": {"en": "settling-in-spain.html", "fr": "fr/installation-en-espagne.html", "es": "es/instalacion-en-espana.html", "de": "de/ankommen-in-spanien.html"}},
    "beckham": {"src": "beckham-law-spain.html", "path": {"en": "beckham-law-spain.html", "fr": "fr/loi-beckham-espagne.html", "es": "es/ley-beckham-espana.html", "de": "de/beckham-gesetz-spanien.html"}},
}
def _p(en, fr, es, de, src=None):
    return {"src": src or en, "path": {"en": en, "fr": "fr/" + fr, "es": "es/" + es, "de": "de/" + de}}
PAGES.update({
    "costs": _p("employee-relocation-cost-spain.html", "cout-mobilite-salarie-espagne.html", "coste-traslado-empleado-espana.html", "kosten-mitarbeiter-umzug-spanien.html"),
    "dnv": _p("digital-nomad-visa-spain.html", "visa-nomade-numerique-espagne.html", "visado-nomada-digital-espana.html", "visum-digitale-nomaden-spanien.html"),
    "housing": _p("renting-a-home-in-spain.html", "louer-un-logement-en-espagne.html", "alquilar-vivienda-en-espana.html", "wohnung-mieten-in-spanien.html"),
    "barcelona": _p("relocate-to-barcelona.html", "demenager-a-barcelone.html", "trasladarse-a-barcelona.html", "umzug-nach-barcelona.html"),
    "madrid": _p("relocate-to-madrid.html", "demenager-a-madrid.html", "trasladarse-a-madrid.html", "umzug-nach-madrid.html"),
    "mallorca": _p("relocate-to-mallorca.html", "demenager-a-majorque.html", "trasladarse-a-mallorca.html", "umzug-nach-mallorca.html"),
    "alicante": _p("relocate-to-alicante.html", "demenager-a-alicante.html", "trasladarse-a-alicante.html", "umzug-nach-alicante.html"),
    "bank": _p("opening-a-bank-account-in-spain.html", "ouvrir-un-compte-bancaire-espagne.html", "abrir-cuenta-bancaria-espana.html", "bankkonto-eroeffnen-spanien.html"),
    "schools": _p("schools-in-spain-for-expat-families.html", "ecoles-en-espagne-familles-expatriees.html", "colegios-espana-familias-expatriadas.html", "schulen-in-spanien-expat-familien.html"),
    "health": _p("healthcare-in-spain-for-employees.html", "sante-en-espagne-salaries.html", "sanidad-espana-empleados.html", "gesundheitsversorgung-spanien-arbeitnehmer.html"),
    "driving": _p("driving-licence-spain.html", "permis-de-conduire-espagne.html", "permiso-conducir-espana.html", "fuehrerschein-spanien.html"),
    "tax": _p("tax-for-new-residents-spain.html", "fiscalite-nouveaux-residents-espagne.html", "fiscalidad-nuevos-residentes-espana.html", "steuern-neue-einwohner-spanien.html"),
    "bluecard": _p("eu-blue-card-spain.html", "carte-bleue-europeenne-espagne.html", "tarjeta-azul-ue-espana.html", "blaue-karte-eu-spanien.html"),
    "hqp": _p("highly-qualified-professional-permit-spain.html", "permis-professionnel-hautement-qualifie-espagne.html", "profesional-altamente-cualificado-espana.html", "hochqualifizierte-fachkraefte-spanien.html"),
    "ict": _p("intra-company-transfer-spain.html", "mutation-intragroupe-espagne.html", "traslado-intraempresarial-espana.html", "konzerninterne-entsendung-spanien.html"),
    "first90": _p("first-90-days-in-spain.html", "90-premiers-jours-en-espagne.html", "primeros-90-dias-en-espana.html", "die-ersten-90-tage-in-spanien.html"),
})
SRC_TO_KEY = {p["src"]: k for k, p in PAGES.items()}
def langs_of(page): return page.get("langs", LANGS)
INLINE = {"a", "b", "strong", "em", "i", "span", "mark", "br", "small", "code", "abbr", "sup", "sub"}
FORMY = {"input", "select", "textarea", "button"}
SKIP = {"script", "style", "svg"}
ATTRS = ("aria-label", "placeholder")
META_NAMES = {("name", "description"), ("property", "og:title"), ("property", "og:description")}

def h8(s): return hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
def has_letters(s): return re.search(r"[A-Za-zÀ-ÿ]", s) is not None
def inner(el): return "".join(str(c) for c in el.contents)

def collect(soup):
    """Return a list of (kind, node, english) for every translatable unit."""
    out = []
    def visit(el):
        if el.name in SKIP: return
        if el.has_attr("data-brand"): return
        direct = [c for c in el.children if isinstance(c, NavigableString) and str(c).strip() and not str(c).strip().startswith("<!")]
        kids = [c for c in el.children if isinstance(c, Tag)]
        if direct:
            if any(k.name in FORMY for k in kids):
                for c in direct:
                    if has_letters(str(c)): out.append(("text", c, str(c).strip()))
                for k in kids:
                    if k.name not in FORMY: visit(k)
                return
            if all(k.name in INLINE for k in kids):
                e = inner(el).strip()
                if has_letters(re.sub(r"<[^>]+>", "", e)): out.append(("html", el, e))
                return
        for k in kids: visit(k)
        for c in direct: pass
    body = soup.body
    visit(body)
    for el in soup.find_all(True):
        if any(p.name in SKIP for p in el.parents): continue
        for a in ATTRS:
            if el.has_attr(a) and has_letters(el[a]): out.append(("attr:" + a, el, el[a]))
    if soup.title and soup.title.string: out.append(("title", soup.title, soup.title.string))
    for m in soup.find_all("meta"):
        for k, v in META_NAMES:
            if m.get(k) == v and m.get("content"): out.append(("meta", m, m["content"]))
    return out

def load_src(name):
    return BeautifulSoup(open(os.path.join(SRC, name), encoding="utf-8").read(), "html.parser")

def load_tr(lang):
    d = {}
    p = os.path.join(TR, lang + ".txt")
    if not os.path.isfile(p): return d
    for ln in open(p, encoding="utf-8"):
        ln = ln.rstrip("\n")
        if not ln or ln.startswith("#") or "\t" not in ln: continue
        k, v = ln.split("\t", 1); d[k] = v
    return d

def extract():
    seen = {}; order = []
    for name in [p["src"] for p in PAGES.values() if "langs" not in p]:
        for kind, node, en in collect(load_src(name)):
            k = h8(en)
            if k not in seen: seen[k] = en; order.append(k)
    with open(os.path.join(TR, "extract.txt"), "w", encoding="utf-8") as f:
        for k in order: f.write(k + "\t" + seen[k] + "\n")
    print(len(order), "units")

def url(key, lang):
    return "/" + PAGES[key]["path"].get(lang, PAGES[key]["path"]["en"])

def rewrite_links(soup, lang):
    for el in soup.find_all(True):
        for a in ("href", "src"):
            if not el.has_attr(a): continue
            v = el[a]
            if v.startswith(("http", "mailto:", "#", "/")): continue
            base, _, frag = v.partition("#")
            if base in SRC_TO_KEY: el[a] = url(SRC_TO_KEY[base], lang) + ("#" + frag if frag else "")
            elif base in ("privacy.html", "legal-notice.html", "cookies.html", "portal.html", "styles.css", "legal.css", "brand.js", "app.js") or base.startswith("fonts/"):
                el[a] = "/" + v

def build():
    tr = {l: load_tr(l) for l in LANGS if l != "en"}
    missing = {}
    sitemap = []
    for key, page in PAGES.items():
        for lang in langs_of(page):
            soup = load_src(page["src"])
            units = collect(soup)
            if lang != "en":
                for kind, node, en in units:
                    t = tr[lang].get(h8(en))
                    if t is None:
                        missing.setdefault(lang, set()).add(h8(en)); continue
                    if kind == "html":
                        node.clear(); node.append(BeautifulSoup(t, "html.parser"))
                    elif kind == "text":
                        node.replace_with(NavigableString(str(node).replace(str(node).strip(), t)))
                    elif kind.startswith("attr:"): node[kind[5:]] = t
                    elif kind == "title": node.string = t
                    elif kind == "meta": node["content"] = t
            soup.html["lang"] = lang
            rewrite_links(soup, lang)
            head = soup.head
            canon = SITE + url(key, lang)
            for l in head.find_all("link", rel="canonical"): l["href"] = canon
            for m in head.find_all("meta", property="og:url"): m["content"] = canon
            for m in head.find_all("meta", property="og:locale"): m.decompose()
            anchor = head.find("link", rel="canonical")
            frag = BeautifulSoup("", "html.parser")
            for l in langs_of(page) + ["x-default"]:
                tag = frag.new_tag("link", rel="alternate", hreflang=l, href=SITE + url(key, "en" if l == "x-default" else l))
                anchor.insert_after(tag); anchor = tag
            loc = frag.new_tag("meta", property="og:locale", content=LOCALE[lang]); anchor.insert_after(loc)
            # structured data
            for s in soup.find_all("script", type="application/ld+json"):
                d = s.string or ""
                desc = (soup.find("meta", attrs={"name": "description"}) or {}).get("content", "")
                import json
                j = json.loads(d); j["url"] = SITE + url("home", lang); j["knowsLanguage"] = LANGS; j["inLanguage"] = lang; j["description"] = desc
                s.string = json.dumps(j, ensure_ascii=False, separators=(",", ":"))
            # language switcher
            nav = soup.find("nav", class_="nav")
            if nav is not None:
                sw = frag.new_tag("span", **{"class": "lang", "role": "group", "aria-label": GROUP_LABEL[lang]})
                for l in LANGS:
                    a = frag.new_tag("a", href=url(key, l) if l in langs_of(page) else url("home", l), hreflang=l, lang=l, title=NATIVE[l]); a.string = l.upper()
                    if l == lang: a["aria-current"] = "page"
                    sw.append(a)
                nav.insert(0, sw)
            # app strings before app.js
            for s in soup.find_all("script", src="/app.js"):
                s.insert_before(frag.new_tag("script", src="/i18n-app.js"))
            outp = os.path.join(ROOT, page["path"][lang] or "index.html")
            if outp.endswith("/"): outp += "index.html"
            os.makedirs(os.path.dirname(outp), exist_ok=True)
            open(outp, "w", encoding="utf-8").write("<!doctype html>\n" + str(soup.html).replace("<!DOCTYPE html>", "") + "\n")
        sitemap.append(key)
    # sitemap with alternates
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for key in PAGES:
        for lang in langs_of(PAGES[key]):
            lines.append("  <url><loc>%s</loc><lastmod>%s</lastmod>" % (SITE + url(key, lang), os.environ.get("LASTMOD", "2026-12-13")))
            for l in langs_of(PAGES[key]) + ["x-default"]:
                lines.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, SITE + url(key, "en" if l == "x-default" else l)))
            lines.append("  </url>")
    lines.append("</urlset>")
    open(os.path.join(ROOT, "sitemap.xml"), "w").write("\n".join(lines) + "\n")
    for l, s in missing.items(): print("MISSING", l, len(s), sorted(s)[:5])
    print("built", sum(len(langs_of(p)) for p in PAGES.values()), "pages")

if __name__ == "__main__":
    {"extract": extract, "build": build}[sys.argv[1]]()
