#!/usr/bin/env python3
"""Build the Nebula home page (index.html) from every guide plus nebula/bridges.json.

Each guide becomes a galaxy (a cluster); each of its areas becomes one star
(a node) that links into the guide. Connections inside a guide are summed per
pair of areas. Bridges between guides must name real topic ids and carry
sources; the build stops otherwise. The page uses the shared engine.

Usage: python3 tools/nebula.py
"""
import json, sys
from collections import Counter
from pathlib import Path
from html import escape

REPO = Path(__file__).resolve().parent.parent
GCOL = {"sap": ["#1f5aa6", "#6aa1ff"], "python": ["#2e7d32", "#7bd389"], "mysql": ["#b45309", "#fbbf6a"]}
GORDER = ["sap", "python", "mysql"]


def main():
    guides = {}
    for p in sorted((REPO / "guides").iterdir()):
        files = list((p / "data").glob("*.json"))
        if len(files) == 1:
            guides[p.name] = json.loads(files[0].read_text(encoding="utf-8"))
    order = [g for g in GORDER if g in guides] + [g for g in guides if g not in GORDER]
    br = json.loads((REPO / "nebula" / "bridges.json").read_text(encoding="utf-8"))
    nodes, edges, clusters, sources = [], [], [], dict(br["sources"])
    area_of = {}
    for gi, g in enumerate(order):
        d = guides[g]
        ui = d["meta"].get("ui", {})
        title = ui.get("title", g)
        live = [c for c in d["clusters"] if not c.get("ghost")]
        key = "GUIDE_" + g.upper()
        sources[key] = {"label": f"{title}, version {d['meta'].get('appVersion', d['meta'].get('guideVersion'))}", "url": f"guides/{g}/index.html", "tier": 2, "checked": d["meta"]["changelog"][0]["date"]}
        hub_area = None
        for c in live:
            ids = [n for n in d["nodes"] if n["cluster"] == c["id"]]
            for n in ids:
                area_of[f"{g}:{n['id']}"] = f"{g}--{c['id']}"
            if not ids:
                continue
            first = c.get("hub") or ids[0]["id"]
            nid = f"{g}--{c['id']}"
            names = [n.get("short") or n["title"] for n in ids]
            nodes.append({"id": nid, "cluster": "g-" + g, "type": "concept", "title": c["title"], "short": c["title"],
                          "summary": f"{len(ids)} topics in {title}.",
                          "link": f"guides/{g}/index.html#topic-{first}", "linkText": f"Open {c['title']} in the {ui.get('subject', g)} guide",
                          "links": [[n.get("short") or n["title"], f"guides/{g}/index.html#topic-{n['id']}"] for n in ids],
                          "topic": {"why": {"t": f"{len(ids)} topics in this area. Tap one below to open it in the {ui.get('subject', g)} guide.", "s": [key], "v": [], "c": "high"}}})
            if d["meta"].get("centre") in [n["id"] for n in ids]:
                hub_area = nid
        clusters.append({"id": "g-" + g, "title": title, "link": f"guides/{g}/index.html", "color": GCOL.get(g, ["#475569", "#a3b1c2"]),
                         "pos": [400 + (gi % 3) * 700, 450 + (gi // 3) * 700], "hub": hub_area or nodes[-1]["id"], "port": gi, "ico": gi})
        pairs = Counter()
        kinds = {}
        for e in d["edges"]:
            a, b = area_of.get(f"{g}:{e['from']}"), area_of.get(f"{g}:{e['to']}")
            if a and b and a != b:
                k = tuple(sorted((a, b)))
                pairs[k] += 1
                kinds.setdefault(k, Counter())[e.get("kind", "structure")] += 1
        for (a, b), n in pairs.items():
            edges.append({"from": a, "to": b, "label": f"{n} link{'s' if n > 1 else ''}", "kind": kinds[(a, b)].most_common(1)[0][0]})
    bad = []
    for b in br["bridges"]:
        for end in ("from", "to"):
            if b[end] not in area_of:
                bad.append(f"bridge {b['from']} -> {b['to']}: unknown topic {b[end]}")
        for s in b["how"]["s"]:
            if s not in sources:
                bad.append(f"bridge {b['from']} -> {b['to']}: unknown source {s}")
        if not b["how"]["s"]:
            bad.append(f"bridge {b['from']} -> {b['to']}: no source")
    if bad:
        sys.exit("nebula build stopped:\n  " + "\n  ".join(bad))
    for b in br["bridges"]:
        fa, ta = area_of[b["from"]], area_of[b["to"]]
        ft = next(n["title"] for n in guides[b["from"].split(":")[0]]["nodes"] if n["id"] == b["from"].split(":", 1)[1])
        tt = next(n["title"] for n in guides[b["to"].split(":")[0]]["nodes"] if n["id"] == b["to"].split(":", 1)[1])
        how = dict(b["how"]); how["t"] = f"{ft} ↔ {tt}: " + how["t"]
        edges.append({"from": fa, "to": ta, "label": b["label"], "kind": "flow", "how": how, "bridge": True})
    n_topics = sum(len(guides[g]["nodes"]) for g in order)
    data = {"meta": {"guideVersion": "1.3.0", "appVersion": "1.3.0", "contentVersion": "1.1.0", "lastUpdated": "2026-12-15", "centre": "", "repo": "vuhasrith/knowledge-nebula",
                     "validTags": ["As of 2026-12"],
                     "ui": {"title": "The Knowledge Nebula", "subject": "the Nebula", "noLens": True, "itemWord": "areas",
                            "search": "The Knowledge Nebula: a 3D star map that joins independent, sourced study guides (SAP, Python and MySQL) as galaxies. Each star is an area of a guide and opens it; bridges will show sourced links where two guides teach the same subject. Deep navy space with coloured galaxies, like a star chart.",
                            "tier1": "confirmed by the publisher's own pages", "tier2": "the guides in this Nebula"},
                     "about": ["The Knowledge Nebula joins independent study guides. Each galaxy is one guide; each star is an area of that guide and opens it.",
                               "Bridges between galaxies are shown only where both guides teach the shared subject and a source confirms the link. There are none yet. Lines inside a galaxy sum up that guide's connections between two areas.",
                               f"{len(order)} guides, {n_topics} topics. Not affiliated with or endorsed by SAP SE, the Python Software Foundation or Oracle (MySQL is a trademark of Oracle). Content CC BY 4.0, code MIT."],
                     "changelog": [{"version": "1.3.0", "date": "2026-12-15", "changes": ["Map engine 6.1: tidier layout (galaxies spaced by size, names never overlap), tap a galaxy name to fly into that guide, a where-you-are trail under the title, and going back from a guide starts inside the galaxy you left and pulls out. Readers can suggest corrections on any page."]}, {"version": "1.2.0", "date": "2026-12-13", "changes": ["Map engine 5.0: fly-through camera, lit routes with a travelling signal, star layers, dust, area clouds and glow, visited stars glow brighter, a guide star that reacts, optional sounds and new settings. No content changes."]}, {"version": "1.1.0", "date": "2026-12-13", "changes": ["Third galaxy: MySQL study guide (21 topics from the MySQL class, every example run on MySQL 8.0). Topic pages now show worked examples. Still no bridges: none of the three guides teaches a subject another one also teaches."]}, {"version": "1.0.0", "date": "2026-12-13", "changes": ["First Nebula: SAP and Python galaxies. No bridges yet: the two guides share no subject that both of them teach."]}]},
            "sources": sources, "nodes": nodes, "edges": edges, "flows": [], "clusters": clusters}
    tpl = (REPO / "engine" / "template.html").read_text(encoding="utf-8")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    ui = data["meta"]["ui"]
    page = tpl.replace("__TITLE__", escape(ui["title"])).replace("__SEARCH__", escape(ui["search"])).replace("__KG__", payload)
    (REPO / "index.html").write_text(page, encoding="utf-8")
    print(f"built Nebula: {len(order)} galaxies, {len(nodes)} stars, {len(edges)} lines, {len(br['bridges'])} bridges")


if __name__ == "__main__":
    main()
