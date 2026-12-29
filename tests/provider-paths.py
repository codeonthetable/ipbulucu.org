"""Check static navigation from the Turkish homepage after npm run build."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree as ET

base = "https://ipbulucu.org"
out = Path(__file__).resolve().parents[1] / "out"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = []
        self.feed((out / path[1:] / "index.html").read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.append(values["id"])
        if tag == "a" and values.get("href"):
            self.links.append(values["href"])


pages = {urlsplit(node.text).path: Page(urlsplit(node.text).path)
         for node in ET.parse(out / "sitemap.xml").findall(".//{*}loc")}
graph = {}
for path, page in pages.items():
    graph[path] = set()
    for href in page.links:
        link = urlsplit(urljoin(base + path, href))
        dest = link.path.rstrip("/") + "/"
        if link.netloc == "ipbulucu.org" and dest != path and dest in pages:
            graph[path].add(dest)

distances = {"/": 0}
queue = ["/"]
for path in queue:
    for dest in graph[path]:
        if dest not in distances:
            distances[dest] = distances[path] + 1
            queue.append(dest)
incoming = set().union(*graph.values())
providers = {p for p in pages if p.startswith("/isp/")}
print("Pages", len(pages), "without incoming links", len(pages.keys() - incoming),
      "reachable", len(distances), "providers reachable", len(providers & distances.keys()))
assert len(providers) >= 9
hub = pages["/araclar/"]
assert "/araclar/" in graph["/"]
assert "/turkiye-dns-sunuculari/" in hub.links
assert hub.ids.count("operator-dns-title") == 1
for dest in providers:
    assert hub.links.count(dest + "#dns-ayarlari") == 1, dest
    assert pages[dest].ids.count("dns-ayarlari") == 1, dest
    assert distances[dest] <= 2, dest
print("PASS provider paths, DNS fragments and homepage distance")

cities = {p for p in pages if p.startswith("/sehir/")}
location = "/ip-den-adres-bulma/"
assert cities and cities <= graph[location]
for city in cities:
    assert distances[city] <= 2 and {location, "/ip-sorgulama/"} <= graph[city], city
    assert "lookup-hint" in pages[city].ids
print("PASS city links, address input guidance and return paths", len(cities))
