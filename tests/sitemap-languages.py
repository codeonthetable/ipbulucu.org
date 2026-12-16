"""Run after npm run build. Verify the actual exported XML and page targets."""
from pathlib import Path
from xml.etree import ElementTree as ET

out = Path(__file__).resolve().parents[1] / "out"
base = "https://ipbulucu.org"
sm = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
link = "{http://www.w3.org/1999/xhtml}link"
root = ET.parse(out / "sitemap.xml").getroot()
assert root.tag == sm + "urlset"
pages = {}
for row in root:
    url = row.findtext(sm + "loc")
    assert url.startswith(base + "/") and url.endswith("/") and url not in pages, url
    html = (out / url[len(base)+1:] / "index.html").read_text()
    assert f'rel="canonical" href="{url}"' in html, url
    languages = {}
    for item in row.findall(link):
        lang = item.attrib["hreflang"]
        assert item.attrib["rel"] == "alternate" and lang not in languages, url
        languages[lang] = item.attrib["href"]
    pages[url] = languages

english = {url for url in pages if url.startswith(base + "/en/")}
assert len(english) >= 17
for url, pair in pages.items():
    if not pair and url not in english:
        continue
    assert set(pair) == {"tr", "en"} and pair["en"] in english and pair["tr"] not in english, url
    assert url in pair.values() and pages[pair["tr"]] == pages[pair["en"]] == pair, url
assert pages[base + "/"]["en"] == base + "/en/"
assert pages[base + "/araclar/"]["en"] == base + "/en/tools/"
assert pages[base + "/en/api-docs/"]["tr"] == base + "/api-dokumantasyon/"
assert not pages[base + "/ip-sorgulama/"]
print(f"{len(pages)} canonical pages, {len(english)} reciprocal language pairs")
