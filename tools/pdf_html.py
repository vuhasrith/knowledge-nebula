#!/usr/bin/env python3
"""Render the knowledge-graph JSON as a printable HTML book (for PDF export).

Usage: python3 tools/pdf_html.py [data.json] [out.html]
Then print it to PDF, e.g. with tools/make_pdf.cjs (Playwright).
"""
import html, json, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "data", "sap-knowledge-graph.json")
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "build", "book.html")
d = json.load(open(src, encoding="utf-8"))
E = lambda s: html.escape(str(s or ""))

# number sources in first-use order
num = {}
def ref(keys):
    keys = keys or []
    out = []
    for k in keys:
        if k not in d["sources"]:
            continue
        if k not in num:
            num[k] = len(num) + 1
        out.append(num[k])
    if not out:
        return ""
    return '<sup class="r">[' + ",".join(str(n) for n in sorted(set(out))) + "]</sup>"

def tags(v=None, c=None):
    t = ""
    if v:
        t += '<span class="v">' + E(" · ".join(v)) + "</span>"
    if c:
        t += '<span class="c c-' + E(c) + '">' + E(c) + "</span>"
    return t

def claim(o):
    """o = {t, s, v, c} or a plain string."""
    if not o:
        return ""
    if isinstance(o, str):
        return "<p>" + E(o) + "</p>"
    return "<p>" + E(o.get("t")) + ref(o.get("s")) + " " + tags(o.get("v"), o.get("c")) + "</p>"

def cfgpath(p):
    p = p or ""
    if p.startswith("(app)"):
        return E(p[5:].strip())
    if p.startswith("("):
        return E(p.strip("()")) + ' <em class="muted">(full IMG path not confirmed)</em>'
    if "›" in p:
        return E(p)
    return "SPRO › " + E(p.replace(" > ", " › "))

nodes = {n["id"]: n for n in d["nodes"]}
title_of = lambda i: nodes[i]["title"] if i in nodes else i
meta = d["meta"]
parts = []
P = parts.append

# ---------- cover ----------
P('<section class="cover"><div class="kick">Study guide</div><h1>The SAP Knowledge Graph</h1>')
P('<p class="sub">How SAP modules, master data and processes fit together, with configuration paths, apps and self-check questions.</p>')
P('<p class="ver">Version ' + E(meta["guideVersion"]) + " · " + E((meta.get("changelog") or [{}])[0].get("date") or meta.get("lastUpdated", "")) + "</p>")
P('<p class="ver">' + str(len(d["nodes"])) + " topics · " + str(len(d["clusters"])) + " areas · "
  + str(len(d["edges"])) + " connections · " + str(len(d["flows"])) + " journeys</p>")
P('<p class="links">Interactive version: https://vuhasrith.github.io/sap-knowledge-graph/<br>Source: https://github.com/vuhasrith/sap-knowledge-graph</p>')
P('<div class="about">' + "".join("<p>" + E(a) + "</p>" for a in meta.get("about", [])) + "</div>")
P('<p class="lic">Content licensed CC BY 4.0. Not official SAP documentation; not affiliated with or endorsed by SAP SE.</p></section>')

# ---------- how to read ----------
P('<section class="intro"><h2>How to read this guide</h2><ul>'
  '<li>Numbers in brackets, like <sup class="r">[12]</sup>, point to the numbered source list at the end.</li>'
  '<li><span class="v">grey tags</span> say which release or edition a fact is valid for.</li>'
  '<li><span class="c c-high">high</span> <span class="c c-medium">medium</span> <span class="c c-low">low</span> show the confidence level.</li>'
  '<li>Configuration paths starting "SPRO ›" are IMG paths for on-premise and private editions. Paths with "full IMG path not confirmed" give the activity name only.</li>'
  '<li>The full Fiori app lists per topic are in the appendix.</li></ul></section>')

# ---------- contents ----------
P('<section class="toc"><h2>Contents</h2>')
for cl in d["clusters"]:
    ids = [n["id"] for n in d["nodes"] if n["cluster"] == cl["id"]]
    P('<div class="tocc"><a href="#c-' + E(cl["id"]) + '"><b>' + E(cl["title"]) + "</b></a> "
      + " · ".join('<a href="#t-' + E(i) + '">' + E(title_of(i)) + "</a>" for i in ids) + "</div>")
P('<div class="tocc"><a href="#journeys"><b>Process journeys</b></a> · <a href="#apps"><b>Appendix: Fiori apps</b></a> · '
  '<a href="#bank"><b>Interview question bank</b></a> · <a href="#sources"><b>Sources</b></a> · <a href="#changelog"><b>Change log</b></a></div></section>')

# ---------- topics ----------
edges_from = {}
for e in d["edges"]:
    edges_from.setdefault(e["from"], []).append((e, e["to"], "→"))
    edges_from.setdefault(e["to"], []).append((e, e["from"], "←"))

for cl in d["clusters"]:
    ids = [n["id"] for n in d["nodes"] if n["cluster"] == cl["id"]]
    if not ids:
        continue
    P('<section class="cluster" id="c-' + E(cl["id"]) + '"><h1 class="ch">' + E(cl["title"]) + "</h1>")
    if cl.get("learn"):
        P('<p class="muted">Suggested learning order: ' + " → ".join(E(title_of(i)) for i in cl["learn"]) + "</p>")
    P('<ul class="clist">' + "".join("<li><b>" + E(nodes[i]["title"]) + "</b>: " + E(nodes[i].get("summary")) + "</li>" for i in ids) + "</ul></section>")
    for i in ids:
        n = nodes[i]
        t = n.get("topic") or {}
        P('<article class="topic" id="t-' + E(i) + '"><h2>' + E(n["title"]) + ' <span class="type">' + E(n.get("type")) + "</span></h2>")
        if n.get("summary"):
            P('<p class="lead">' + E(n["summary"]) + "</p>")
        if t.get("think"):
            P('<p class="think">Think of it as: ' + E(t["think"]) + "</p>")
        if t.get("why"):
            P("<h3>Why it matters</h3>" + claim(t["why"]))
        h = t.get("how")
        if h and (h.get("steps") or h.get("t")):
            P("<h3>How it works</h3>")
            if h.get("t"):
                P("<p>" + E(h["t"]) + "</p>")
            if h.get("steps"):
                P('<ol class="steps">' + "".join("<li><b>" + E(a) + "</b> " + E(b) + "</li>" for a, b in h["steps"]) + "</ol>")
            P('<p class="meta">' + ref(h.get("s")) + " " + tags(h.get("v"), h.get("c")) + "</p>")
        for b in t.get("blocks", []):
            P('<div class="blk"><h4>' + E(b[0]) + "</h4><p>" + E(b[1]) + ref(b[2] if len(b) > 2 else []) + "</p></div>")
        ch = t.get("change")
        if ch and (ch.get("ecc") or ch.get("s4")):
            P('<h3>ECC → S/4HANA</h3><table class="chg"><tr><th>ECC</th><th>S/4HANA</th></tr><tr><td>' + E(ch.get("ecc"))
              + "</td><td>" + E(ch.get("s4")) + "</td></tr></table>")
            P('<p class="meta">' + (E(ch["t"]) + " " if ch.get("t") else "") + ref(ch.get("s")) + " " + tags(ch.get("v"), ch.get("c")) + "</p>")
        if n.get("facts"):
            P("<h3>Key facts</h3><ul class='facts'>")
            for f in n["facts"]:
                P("<li>" + E(f["text"]) + ref(f.get("sources")) + " " + tags(f.get("validFor"), f.get("confidence")))
                lens = f.get("lens") or {}
                if lens.get("working"):
                    P('<div class="lens"><b>Working in SAP:</b> ' + E(lens["working"]) + "</div>")
                if lens.get("switching"):
                    P('<div class="lens"><b>Switching into SAP:</b> ' + E(lens["switching"]) + "</div>")
                P("</li>")
            P("</ul>")
        if t.get("work"):
            P("<h3>On the job</h3><ul>" + "".join("<li>" + E(w.get("t")) + ref(w.get("s")) + "</li>" for w in t["work"]) + "</ul>")
        if t.get("arch"):
            P("<h3>Architect notes</h3><ul>" + "".join("<li>" + E(a.get("t")) + ref(a.get("s")) + " " + tags(a.get("v"), a.get("c")) + "</li>" for a in t["arch"]) + "</ul>")
        ce = edges_from.get(i, [])
        if ce:
            P("<h3>Connections</h3><ul class='conn'>")
            for e, other, arrow in ce:
                lab = (E(n["title"]) + " " + E(e.get("label")) + " " + E(title_of(other))) if arrow == "→" else (E(title_of(other)) + " " + E(e.get("label")) + " " + E(n["title"]))
                how = e.get("how") or {}
                P("<li><b>" + lab + "</b>" + ((": " + E(how.get("t")) + ref(how.get("s"))) if how.get("t") else "") + "</li>")
            P("</ul>")
        if t.get("config"):
            P("<h3>Configure</h3>")
            for g in t["config"]:
                P('<h4>' + E(g.get("g")) + '</h4><table class="cfg"><tr><th>Activity</th><th>Where</th><th>T-code</th><th>What it decides</th></tr>')
                for r in g["rows"]:
                    P("<tr><td>" + E(r[0]) + "</td><td class='path'>" + cfgpath(r[1]) + "</td><td class='tc'>" + E(r[2]) + "</td><td>" + E(r[3])
                      + ref(r[5] if len(r) > 5 else []) + ('<div class="vt">' + E(" · ".join(r[4])) + "</div>" if len(r) > 4 and r[4] else "") + "</td></tr>")
                P("</table>")
        if t.get("where"):
            P('<h3>Run: transactions and apps</h3><table class="run"><tr><th>Task</th><th>T-code</th><th>Fiori app</th><th>Valid for</th></tr>')
            for r in t["where"]:
                P("<tr><td>" + E(r[0]) + ref(r[4] if len(r) > 4 else []) + "</td><td class='tc'>" + E(r[1]) + "</td><td>" + E(r[2]) + "</td><td class='vt'>"
                  + E(" · ".join(r[3] if len(r) > 3 else [])) + "</td></tr>")
            P("</table>")
        if t.get("apps"):
            P('<p class="muted">' + str(len(t["apps"])) + ' Fiori apps are listed for this topic in the appendix.</p>')
        if t.get("quiz"):
            P('<h3>Check yourself</h3><ol class="quiz">')
            for q in t["quiz"]:
                P("<li><b>" + E(q[0]) + "</b><div class='ans'>" + E(q[1]) + ref(q[2] if len(q) > 2 else []) + "</div></li>")
            P("</ol>")
        if n.get("archive"):
            P('<h3>Archive (superseded facts)</h3><ul class="arch">' + "".join(
                "<li><s>" + E(a["text"]) + "</s> " + ref(a.get("sources")) + ' <span class="muted">Archived ' + E(a.get("archivedOn")) + ": " + E(a.get("reason")) + "</span></li>"
                for a in n["archive"]) + "</ul>")
        P("</article>")

# ---------- journeys ----------
P('<section id="journeys"><h1 class="ch">Process journeys</h1></section>')
for f in d["flows"]:
    P('<article class="flow"><h2>' + E(f["title"]) + '</h2><p class="lead">' + E(f.get("description")) + '</p><ol class="fsteps">')
    for s in f["steps"]:
        P("<li><b>" + E(s.get("title")) + '</b> <span class="muted">(' + E(title_of(s.get("node"))) + ")</span><br>" + E(s.get("what")) + ref(s.get("s")))
        if s.get("doc"):
            P('<div class="doc">Document: ' + E(s["doc"]) + "</div>")
        for p in s.get("post") or []:
            P('<div class="post">Dr ' + E(p.get("dr")) + " · Cr " + E(p.get("cr")) + ref(p.get("s")) + "</div>")
        P("</li>")
    P("</ol></article>")

# ---------- apps appendix ----------
P('<section id="apps" class="appx"><h1 class="ch">Appendix: Fiori apps by topic</h1><p class="muted">Name, app ID and application component, from the SAP Fiori apps reference library export.</p>')
for n in d["nodes"]:
    a = (n.get("topic") or {}).get("apps") or []
    if not a:
        continue
    P("<h3>" + E(n["title"]) + " (" + str(len(a)) + ')</h3><div class="apps">' + "".join(
        "<div>" + E(x[0]) + ' <span class="tc">' + E(x[1]) + "</span></div>" for x in a) + "</div>")
P("</section>")

# ---------- interview question bank (T-code questions, same rules as the page) ----------
import re as _re
TC = _re.compile(r"^[A-Z][A-Z0-9_]{1,}[A-Z0-9_.-]*$|^F[.-][0-9A-Z]+$")
rows = []
for n in d["nodes"]:
    t = n.get("topic") or {}
    for r in t.get("where", []):
        rows.append((n, r[0], r[1], r[4] if len(r) > 4 else []))
    for g in t.get("config", []):
        for r in g["rows"]:
            rows.append((n, r[0], r[2], r[5] if len(r) > 5 else []))
byT, byA = {}, {}
for n, a, t, _ in rows:
    if t:
        byT.setdefault(t, set()).add(a.lower()); byA.setdefault(a.lower(), set()).add(t)
seen, bank = set(), []
for n, a, t, srcs in rows:
    if not t or not TC.match(t) or t in seen or len(byT[t]) > 1 or len(byA[a.lower()]) > 1:
        continue
    seen.add(t); bank.append((n, a, t, srcs))
P('<section id="bank" class="appx"><h1 class="ch">Appendix: Interview question bank</h1><p class="muted">'
  + str(len(bank)) + ' T-code questions used by Interview practice mode. Only activities with exactly one T-code are included. The self-check questions are on each topic page.</p>')
for cl in d["clusters"]:
    items = [b for b in bank if b[0]["cluster"] == cl["id"]]
    if not items:
        continue
    P("<h3>" + E(cl["title"]) + " (" + str(len(items)) + ')</h3><table class="run"><tr><th>Activity</th><th>T-code</th><th>Topic</th></tr>'
      + "".join("<tr><td>" + E(a) + ref(s_) + "</td><td class='tc'>" + E(t) + "</td><td>" + E(n["title"]) + "</td></tr>" for n, a, t, s_ in items) + "</table>")
P("</section>")

# ---------- sources ----------
P('<section id="sources"><h1 class="ch">Sources</h1><ol class="src">')
for k, nn in sorted(num.items(), key=lambda kv: kv[1]):
    s = d["sources"][k]
    P('<li value="' + str(nn) + '">' + E(s.get("label")) + (' <span class="url">' + E(s["url"]) + "</span>" if s.get("url") else "")
      + ' <span class="muted">(tier ' + E(s.get("tier")) + ")</span></li>")
P("</ol></section>")

# ---------- changelog ----------
P('<section id="changelog"><h1 class="ch">Change log</h1>')
for c in meta.get("changelog", []):
    P("<h4>" + E(c.get("version")) + " · " + E(c.get("date")) + "</h4><ul>" + "".join("<li>" + E(x) + "</li>" for x in c.get("changes", [])) + "</ul>")
P("</section>")

CSS = """
@page{size:A4;margin:16mm 14mm 18mm 14mm}
@page :first{margin:0}
*{box-sizing:border-box}
body{font-family:'DejaVu Sans',Arial,sans-serif;font-size:9.6pt;line-height:1.42;color:#1d2330;margin:0}
h1,h2,h3,h4{color:#14213d;line-height:1.2}
.cover{height:296mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always;
 background:linear-gradient(160deg,#0b1e3f 0%,#173a6e 60%,#1f5aa6 100%);color:#fff;margin:0;padding:30mm 24mm}
.cover h1{color:#fff;font-size:34pt;margin:4mm 0}
.cover .kick{letter-spacing:.2em;text-transform:uppercase;font-size:9pt;color:#9fc3ff}
.cover .sub{font-size:13pt;color:#dbe7ff;max-width:150mm}
.cover .ver{font-size:10pt;color:#c7d8f5;margin:1mm 0}
.cover .links{font-size:9pt;color:#c7d8f5;margin-top:8mm}
.cover .about{margin-top:10mm;font-size:8.6pt;color:#dbe7ff;border-top:1px solid #4d74b0;padding-top:4mm}
.cover .lic{font-size:8pt;color:#9fb7dc}
.intro,.toc{page-break-after:always}
.tocc{margin:2.4mm 0;font-size:9pt}
a{color:#1f4f99;text-decoration:none}
h1.ch{font-size:22pt;border-bottom:3px solid #1f5aa6;padding-bottom:2mm;page-break-before:always}
.clist li{margin:1mm 0}
.topic{page-break-before:always}
.topic h2{font-size:17pt;margin:0 0 2mm}
.type{font-size:8pt;font-weight:normal;color:#fff;background:#5b6b86;border-radius:3px;padding:1px 6px;vertical-align:middle;text-transform:uppercase;letter-spacing:.05em}
.lead{font-size:11pt;color:#334}
.think{font-style:italic;color:#4a5670;border-left:3px solid #9fc3ff;padding-left:3mm}
h3{font-size:11.5pt;margin:5mm 0 1.5mm;color:#1f4f99;page-break-after:avoid}
h4{font-size:10pt;margin:3mm 0 1mm;page-break-after:avoid}
.blk{border-left:3px solid #e1e7f2;padding-left:3mm;margin:2mm 0;page-break-inside:avoid}
.blk p{margin:.5mm 0}
sup.r{font-size:6.5pt;color:#1f5aa6}
.v{display:inline-block;font-size:7pt;color:#4a5670;background:#eef1f6;border-radius:3px;padding:0 4px;margin-right:2px}
.c{display:inline-block;font-size:7pt;border-radius:3px;padding:0 4px;color:#fff}
.c-high{background:#2e7d4f}.c-medium{background:#b8860b}.c-low{background:#a33}
.meta{margin:0}
.muted{color:#6b7488;font-size:8.4pt}
table{border-collapse:collapse;width:100%;margin:1mm 0 2mm;font-size:8.2pt}
th{background:#eef2f9;text-align:left;font-weight:bold;color:#14213d}
th,td{border:1px solid #d6dde9;padding:1.2mm 1.6mm;vertical-align:top}
tr{page-break-inside:avoid}
td.path{font-size:7.6pt;color:#333;width:36%}
.tc{font-family:'DejaVu Sans Mono',monospace;font-size:7.6pt;color:#14213d;white-space:nowrap}
.vt{font-size:7pt;color:#6b7488}
.chg td{width:50%}
.facts li,.conn li{margin:1.2mm 0}
.lens{font-size:8.4pt;color:#4a5670;margin-left:2mm}
.quiz li{margin:1.6mm 0;page-break-inside:avoid}
.ans{color:#2e4a2e;background:#f2f7f1;padding:1mm 2mm;border-radius:2px;margin-top:.6mm}
.flow{page-break-inside:avoid;margin-top:8mm}
.fsteps li{margin:2mm 0;page-break-inside:avoid}
.doc{font-size:8.2pt;color:#4a5670}
.post{font-size:8.2pt;color:#14213d;background:#f4f6fb;display:inline-block;padding:.5mm 2mm;border-radius:2px;margin:.5mm 0}
.apps{columns:3;column-gap:5mm;font-size:7.2pt}
.apps div{break-inside:avoid;margin:.3mm 0}
.src{font-size:7.6pt}
.src li{margin:.6mm 0}
.url{color:#1f4f99;word-break:break-all}
"""
doc = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The SAP Knowledge Graph v' + E(meta["guideVersion"])
       + "</title><style>" + CSS + "</style></head><body>" + "".join(parts) + "</body></html>")
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w", encoding="utf-8").write(doc)
print("wrote", out, len(doc), "bytes;", len(num), "sources cited")
