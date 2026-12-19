#!/usr/bin/env python3
"""Suggest new addresses for SAP Learning lessons that moved. Reads build/links.json from tools/linkcheck.py,
loads learning.sap.com's sitemap and its course pages, and matches each missing lesson by its lesson slug
(ignoring the _<id> suffix SAP adds). Prints one GitHub annotation per group and writes build/linkfix.json.
A suggestion must still be opened and read before it replaces a source."""
import difflib, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 knowledge-guide-linkcheck/1.0"
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=30) as r:
            return r.read().decode("utf-8", "ignore")
    except Exception:
        return ""
def slug(u):
    s = u.rstrip("/").rsplit("/", 1)[-1]
    return re.sub(r"_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", "", s)
rep = json.load(open(os.path.join(ROOT, "build", "links.json")))
broken = [r for r in rep["rows"] if r["class"] == "broken" and "learning.sap.com" in r["url"]]
# sitemap index -> all lesson URLs
urls, todo, seen = set(), ["https://learning.sap.com/sitemap.xml"], set()
while todo and len(seen) < 200:
    sm = todo.pop(); seen.add(sm); x = get(sm)
    for loc in re.findall(r"<loc>\s*([^<]+?)\s*</loc>", x):
        (todo.append(loc) if loc.endswith(".xml") and loc not in seen else urls.add(loc))
# plus lesson links on the parent course pages
parents = sorted({r["url"].rstrip("/").rsplit("/", 1)[0] for r in broken})
with ThreadPoolExecutor(8) as ex:
    for p, page in zip(parents, ex.map(get, parents)):
        for h in re.findall(r'href="(/(?:courses|learning-journeys?)/[^"#?]+)"', page):
            urls.add("https://learning.sap.com" + h)
by = {}
for u in urls:
    by.setdefault(slug(u), []).append(u)
out = []
for r in broken:
    s = slug(r["url"]); cand = sorted(set(by.get(s, [])) - {r["url"]})
    how = "same lesson slug"
    if not cand:
        near = difflib.get_close_matches(s, list(by), n=2, cutoff=0.82)
        cand = sorted({u for n in near for u in by[n]} - {r["url"]}); how = "similar lesson slug"
    out.append({"url": r["url"], "ids": r["ids"], "how": how if cand else "no match", "new": cand[:3]})
# verify: the candidate page answers and its title matches the source's label
labels = {}
for g in os.listdir(os.path.join(ROOT, "guides")):
    dd = os.path.join(ROOT, "guides", g, "data")
    if os.path.isdir(dd):
        for f in os.listdir(dd):
            if f.endswith(".json"):
                for k, v in (json.load(open(os.path.join(dd, f), encoding="utf-8")).get("sources") or {}).items():
                    labels[f"{g}:{k}"] = re.sub(r"^SAP Learning[^:]*:\s*", "", v.get("label", ""))
def title(u):
    x = get(u)
    m = re.search(r"<title[^>]*>(.*?)</title>", x, re.S) or re.search(r"<h1[^>]*>(.*?)</h1>", x, re.S)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(1))).strip() if m else ""
allc = sorted({u for o in out for u in o["new"]})
with ThreadPoolExecutor(8) as ex:
    T = dict(zip(allc, ex.map(title, allc)))
for o in out:
    lab = labels.get(o["ids"][0], "").lower()
    sc = [(round(difflib.SequenceMatcher(None, lab, T[u].lower().split("|")[0].strip()).ratio(), 2), u) for u in o["new"]]
    sc.sort(reverse=True)
    o["best"] = sc[0][1] if sc else ""; o["sim"] = sc[0][0] if sc else 0; o["title"] = T.get(o["best"], "")
os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
json.dump({"sitemap_urls": len(urls), "rows": out}, open(os.path.join(ROOT, "build", "linkfix.json"), "w"), indent=1)
print(f"::notice title=Lesson matches::{len(urls)} SAP Learning addresses known; {sum(1 for o in out if o['new'])} of {len(out)} missing lessons have a candidate")
for i in range(0, len(out), 12):
    print("::warning title=Moved lessons " + f"{i + 1}-{min(i + 12, len(out))}" + "::" + "%0A".join(f"{','.join(o['ids'])} | {o['sim']} | {o['best'] or '-'} | {o['title'][:70]}" for o in out[i:i + 12]))
