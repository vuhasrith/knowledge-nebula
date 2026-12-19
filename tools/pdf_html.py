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
UI = meta.get("ui") or {}
TITLE = UI.get("title") or "ERP Knowledge Atlas"
IS_SAP = "tcodes" in d
P('<section class="cover"><div class="kick">Study guide</div><h1>' + E(TITLE) + '</h1>')
P('<p class="sub">' + (E("How SAP modules, master data and processes fit together, with configuration paths, apps and self-check questions.") if IS_SAP else E(UI.get("search", ""))) + '</p>')
P('<p class="ver">Version ' + E(meta["guideVersion"]) + " · " + E((meta.get("changelog") or [{}])[0].get("date") or meta.get("lastUpdated", "")) + "</p>")
P('<p class="ver">' + str(len(d["nodes"])) + " topics · " + str(len(d["clusters"])) + " areas · "
  + str(len(d["edges"])) + " connections · " + str(len(d["flows"])) + " journeys</p>")
P('<p class="links">' + ('Interactive version: https://vuhasrith.github.io/ERP-Knowledge-Atlas/<br>Source: https://github.com/vuhasrith/ERP-Knowledge-Atlas' if IS_SAP else 'Part of the Knowledge Nebula. Source: https://github.com/vuhasrith/knowledge-nebula') + '</p>')
AB = meta.get("about", [])
AB = list(AB.values()) if isinstance(AB, dict) else AB
P('<div class="about">' + "".join("<p>" + E(a) + "</p>" for a in AB) + "</div>")
P('<p class="lic">Content licensed CC BY 4.0. ' + ('Not official SAP documentation; not affiliated with or endorsed by SAP SE.' if IS_SAP else 'Independent study notes; not official documentation.') + '</p></section>')

# ---------- how to read ----------
P('<section class="intro"><h2>How to read this guide</h2><ul>'
  '<li>Numbers in brackets, like <sup class="r">[12]</sup>, point to the numbered source list at the end.</li>'
  '<li><span class="v">grey tags</span> say which release or edition a fact is valid for.</li>'
  '<li><span class="c c-high">high</span> <span class="c c-medium">medium</span> <span class="c c-low">low</span> show the confidence level.</li>'
  + ('<li>Configuration paths starting "SPRO ›" are IMG paths for on-premise and private editions. Paths with "full IMG path not confirmed" give the activity name only.</li>'
  '<li>The full Fiori app lists per topic are in the appendix.</li>' if IS_SAP else '') + '</ul></section>')

# ---------- contents ----------
P('<section class="toc"><h2>Contents</h2>')
for cl in d["clusters"]:
    ids = [n["id"] for n in d["nodes"] if n["cluster"] == cl["id"]]
    P('<div class="tocc"><a href="#c-' + E(cl["id"]) + '"><b>' + E(cl["title"]) + "</b></a> "
      + " · ".join('<a href="#t-' + E(i) + '">' + E(title_of(i)) + "</a>" for i in ids) + "</div>")
if not IS_SAP: P('<div class="tocc"><a href="#journeys"><b>Journeys</b></a> · <a href="#bank"><b>Question bank</b></a> · <a href="#sources"><b>Sources</b></a> · <a href="#changelog"><b>Change log</b></a></div></section>')
else: P('<div class="tocc"><a href="#journeys"><b>Process journeys</b></a> · <a href="#scenarios"><b>Business scenarios</b></a> · <a href="#tcards"><b>T-code cards</b></a> · <a href="#cases"><b>Appendix: Architect cases and role paths</b></a> · <a href="#apps"><b>Appendix: Fiori apps</b></a> · <a href="#catalog"><b>Appendix: T-code catalog</b></a> · <a href="#s4diff"><b>Appendix: What is different in S/4HANA</b></a> · '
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
        if t.get("sap"):
            P('<h3>How SAP does it</h3><table class="cfg"><tr><th>In SAP</th><th>What happens</th><th>T-codes</th></tr>')
            for r in t["sap"]:
                P("<tr><td>" + E(r[0]) + "</td><td>" + E(r[1]) + ref(r[2] if len(r) > 2 else []) + "</td><td class='tc'>" + E(", ".join(r[3] if len(r) > 3 and r[3] else [])) + "</td></tr>")
            P("</table>")
        sc_here = [x for x in d.get("scenarios", []) if x.get("node") == i or i in (x.get("nodes") or [])]
        if sc_here:
            P('<p class="muted">Scenarios for this topic: ' + ", ".join('<a href="#s-' + E(x["id"]) + '">' + E(x["title"]) + "</a>" for x in sc_here) + ".</p>")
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
                    P('<div class="lens"><b>' + E(UI.get("lensA") or "Working in SAP") + ':</b> ' + E(lens["working"]) + "</div>")
                if lens.get("switching"):
                    P('<div class="lens"><b>' + E(UI.get("lensB") or "Switching into SAP") + ':</b> ' + E(lens["switching"]) + "</div>")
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

# ---------- scenarios ----------
def steptrail(x, st):
    out = ""
    if st.get("je") is not None and x.get("je") and st["je"] < len(x["je"]):
        out += '<br><span class="muted">Accounting entry: ' + E(x["je"][st["je"]].get("when")) + "</span>"
    elif st.get("nje"):
        out += '<br><span class="muted">No accounting entry: ' + E(st["nje"]) + "</span>"
    if st.get("tb"):
        out += '<br><span class="muted">Tables: ' + E("; ".join(r[0] + " (" + ", ".join(r[1]) + ")" for r in st["tb"])) + "</span>"
    return out
def amt(x):
    return "" if not x else "{:,.2f}".format(x).rstrip("0").rstrip(".")
if d.get("scenarios"):
    P('<section id="scenarios"><h1 class="ch">Business scenarios</h1><p class="muted">Worked examples with sample amounts. The amounts are illustrations; the postings follow the sources cited.</p></section>')
    for x in d["scenarios"]:
        P('<article class="flow" id="s-' + E(x["id"]) + '"><h2>' + E(x["title"]) + ' <span class="type">' + E(x.get("level")) + "</span></h2>")
        P('<p class="lead">' + E(x.get("situation")) + ref(x.get("s")) + " " + tags(x.get("v")) + "</p>")
        P('<p class="muted">Topics: ' + E(", ".join(title_of(k) for k in [x.get("node")] + (x.get("nodes") or []))) + "</p>")
        P('<h3>Steps</h3><ol class="fsteps">' + "".join("<li><b>" + E(st.get("t")) + "</b>" + (' <span class="tc">' + E(st["tc"]) + "</span>" if st.get("tc") else "")
          + "<br>" + E(st.get("what")) + steptrail(x, st) + "</li>" for st in x.get("steps", [])) + "</ol>")
        if x.get("je"):
            P("<h3>Journal entries" + (" (" + E(x["cur"]) + ")" if x.get("cur") else "") + "</h3>")
            for j in x["je"]:
                P('<h4>' + E(j.get("when")) + '</h4><table class="cfg"><tr><th>Account</th><th>Debit</th><th>Credit</th></tr>' + "".join(
                    "<tr><td>" + ("&nbsp;&nbsp;to " if not l[1] else "") + E(l[0]) + "</td><td>" + amt(l[1]) + "</td><td>" + amt(l[2]) + "</td></tr>" for l in j["lines"]) + "</table>")
                if j.get("note"):
                    P('<p class="muted">' + E(j["note"]) + "</p>")
        if x.get("changes"):
            P('<h3>What changes</h3><table class="cfg">' + "".join("<tr><td><b>" + E(c[0]) + "</b></td><td>" + E(c[1]) + "</td></tr>" for c in x["changes"]) + "</table>")
        if x.get("errors"):
            P("<h3>Common problems</h3><ul>" + "".join("<li><b>" + E(c[0]) + ":</b> " + E(c[1]) + "</li>" for c in x["errors"]) + "</ul>")
        if x.get("interview"):
            P('<h3>Interview questions</h3><ol class="quiz">' + "".join("<li><b>" + E(q[0]) + "</b><div class='ans'>" + E(q[1]) + "</div></li>" for q in x["interview"]) + "</ol>")
        P("</article>")
if d.get("tcodes"):
    P('<section id="tcards"><h1 class="ch">T-code cards</h1><p class="muted">What each transaction does, how you run it, why the business needs it and what it changes.</p></section>')
    for code in sorted(d["tcodes"]):
        c = d["tcodes"][code]
        P('<article class="flow" id="tc-' + E(code) + '"><h2><span class="tc">' + E(code) + "</span> " + E(c.get("t")) + "</h2>")
        P("<p><b>What it does.</b> " + E(c.get("what")) + ref(c.get("s")) + " " + tags(c.get("v")) + "</p>")
        if c.get("how"):
            P("<p><b>How you run it.</b></p><ol>" + "".join("<li>" + E(h) + "</li>" for h in c["how"]) + "</ol>")
        if c.get("why"):
            P("<p><b>Why the business needs it.</b> " + E(c["why"]) + "</p>")
        if c.get("changes"):
            P('<table class="cfg"><tr><th>Changes</th><th></th></tr>' + "".join("<tr><td><b>" + E(r[0]) + "</b></td><td>" + E(r[1]) + "</td></tr>" for r in c["changes"]) + "</table>")
        if c.get("tb"):
            P("<p><b>Where the data goes.</b> " + E("; ".join(r[0] + ": " + r[1] + " (" + ", ".join(r[2]) + ")" for r in c["tb"])) + "</p>")
        for k, lab in (("pre", "Before you start"), ("undo", "To undo"), ("ed", "S/4HANA and edition notes")):
            if c.get(k):
                P("<p><b>" + lab + ".</b> " + E(c[k]) + "</p>")
        if c.get("ecc") and c["ecc"].get("k") in ("changed", "new"):
            P("<p><b>What is different in S/4HANA" + (" (new)" if c["ecc"]["k"] == "new" else "") + ".</b> " + E(c["ecc"]["t"]) + ref(c["ecc"].get("s") or []) + "</p>")
        P("</article>")

# ---------- table dictionary appendix ----------
if d.get("tables"):
    P('<section id="tables" class="appx"><h1 class="ch">Appendix: Table dictionary</h1><p class="muted">' + str(len(d["tables"]))
      + ' SAP tables named on T-code cards and scenario steps, with their key and the fields the guide uses. Field names come from third-party data dictionary references unless an SAP source is cited.</p>')
    for name in sorted(d["tables"]):
        tb = d["tables"][name]
        P('<h3><span class="tc">' + E(name) + "</span></h3><p>" + E(tb.get("t")) + ref(tb.get("s")) + "</p>"
          + ('<p class="muted">' + E(tb["note"]) + "</p>" if tb.get("note") else "")
          + '<p class="muted">Key: ' + E(", ".join(tb.get("key") or [])) + '</p><div class="apps">'
          + "".join('<div><span class="tc">' + E(f[0]) + "</span> " + E(f[1]) + "</div>" for f in tb["f"]) + "</div>")
    P("</section>")

# ---------- Build & extend appendix ----------
bt = [n for n in d["nodes"] if (n.get("topic") or {}).get("build")]
if bt:
    RN = {"R": "Report", "I": "Interface", "C": "Conversion", "E": "Enhancement", "F": "Form", "W": "Workflow"}
    P('<section id="build" class="appx"><h1 class="ch">Appendix: Build &amp; extend (RICEFW, ABAP, SAP BTP)</h1><p class="muted">Per module: how it is reported on, connected, loaded, extended, printed and approved, what ABAP developers use, and what SAP BTP adds. Only sourced rows are listed.</p>')
    for n in bt:
        b = n["topic"]["build"]
        P("<h2>" + E(n["title"]) + "</h2>")
        if b.get("r"):
            P('<table class="cfg"><tr><th>RICEFW</th><th></th></tr>' + "".join("<tr><td><b>" + E(r[0]) + " " + E(RN.get(r[0], "")) + "</b></td><td><b>" + E(r[1]) + "</b> " + E(r[2]) + ref(r[3]) + "</td></tr>" for r in b["r"]) + "</table>")
        for k, lab in (("abap", "ABAP"), ("btp", "SAP BTP")):
            if b.get(k):
                P("<h4>" + lab + "</h4><ul>" + "".join("<li><b>" + E(r[0]) + ".</b> " + E(r[1]) + ref(r[2]) + "</li>" for r in b[k]) + "</ul>")
    P("</section>")

# ---------- Architect case lab and role paths appendix ----------
if d.get("cases") or d.get("roles"):
    byid = {n["id"]: n for n in d["nodes"]}
    FIT = ["Weak fit", "Possible", "Best fit"]
    P('<section id="cases" class="appx"><h1 class="ch">Appendix: Architect case lab and role paths</h1><p class="muted">Design decisions with their options and a sourced model answer (try them in the page first: pick, write your reasoning, then compare), and the reading order of each role path.</p>')
    for c in d.get("cases") or []:
        P("<h2>" + E(c["title"]) + "</h2><p>" + E(c["context"]) + ref(c.get("s")) + "</p><p><b>" + E(c["ask"]) + "</b></p><ol>"
          + "".join("<li><b>" + E(o["t"]) + "</b>: " + E(o["out"]) + ' <i>' + FIT[o["fit"]] + ".</i></li>" for o in c["options"]) + "</ol>"
          + "<p><b>Decision drivers:</b> " + E("; ".join(c["drivers"])) + "</p><p><b>Model answer:</b> " + E(c["model"]) + ref(c.get("s")) + "</p>"
          + ("<p><b>Risks:</b> " + E("; ".join(r[0] + ": " + r[1] for r in c.get("risks") or [])) + "</p>" if c.get("risks") else ""))
    if d.get("roles"):
        P("<h2>Role paths</h2>")
        for r in d["roles"]:
            P("<h3>" + E(r["title"]) + "</h3><p>" + E(r["intro"]) + "</p><ol>" + "".join("<li>" + E(byid[i]["title"]) + "</li>" for i in r["nodes"] if i in byid) + "</ol>")
    P("</section>")

# ---------- apps appendix ----------
P('<section id="apps" class="appx"><h1 class="ch">Appendix: Fiori apps by topic</h1><p class="muted">Name, app ID and application component, from the SAP Fiori apps reference library export.</p>')
for n in d["nodes"]:
    a = (n.get("topic") or {}).get("apps") or []
    if not a:
        continue
    P("<h3>" + E(n["title"]) + " (" + str(len(a)) + ')</h3><div class="apps">' + "".join(
        "<div>" + E(x[0]) + ' <span class="tc">' + E(x[1]) + "</span></div>" for x in a) + "</div>")
P("</section>")

# ---------- T-code catalog appendix (SAP Fiori apps reference library) ----------
cat = d.get("catalog")
if cat:
    comps = cat["comps"]
    grp = {}
    for code, name, ci in cat["rows"]:
        c = comps[ci][0] if ci is not None and ci < len(comps) else "?"
        grp.setdefault(c.split("-")[0], []).append((code, name, c))
    P('<section id="catalog" class="appx"><h1 class="ch">Appendix: T-code catalog by module</h1><p class="muted">'
      + f'{len(cat["rows"]):,} classic SAP GUI transactions with their launchpad name, from the SAP Fiori apps reference library ({E(cat.get("rel",""))}). '
      + 'Grouped by the first part of the application component. Configuration and technical codes (SPRO, OB.., SE..) are not in this list.</p>')
    for top in sorted(grp):
        items = sorted(grp[top])
        P("<h3>" + E(top) + " (" + str(len(items)) + ')</h3><div class="apps">' + "".join(
            '<div><span class="tc">' + E(a) + "</span> " + E(b) + "</div>" for a, b, c in items) + "</div>")
    fa = [(k, v) for k, v in cat["apps"].items() if v[1]]
    P('<h2>Fiori apps and their classic T-codes</h2><p class="muted">' + str(len(fa)) + ' Fiori apps for which SAP names classic T-codes; the leading T-code comes first.</p><div class="apps">'
      + "".join('<div><span class="tc">' + E(k) + "</span> " + E(v[0]) + " → " + E(", ".join(v[1])) + "</div>" for k, v in sorted(fa)) + "</div>")
    P("</section>")

# ---------- What is different in S/4HANA appendix ----------
s4 = [(k, c) for k, c in d.get("tcodes", {}).items() if c.get("ecc") and c["ecc"].get("k") in ("changed", "new")]
em = d.get("eccmap") or {}
if s4 or em:
    P('<section id="s4diff" class="appx"><h1 class="ch">Appendix: What is different in S/4HANA</h1><p class="muted">'
      + str(len(s4)) + ' T-codes with a sourced S/4HANA difference, and ' + str(len(em)) + ' older codes with the S/4HANA code to use. Only differences an SAP source confirms are listed.</p>')
    for kind, lab in (("new", "New in S/4HANA"), ("changed", "Changed in S/4HANA")):
        items = sorted((k, c) for k, c in s4 if c["ecc"]["k"] == kind)
        if items:
            P("<h3>" + lab + " (" + str(len(items)) + ')</h3><table class="run"><tr><th>T-code</th><th>What it does</th><th>What is different</th></tr>'
              + "".join("<tr><td class='tc'>" + E(k) + "</td><td>" + E(c.get("t", "")) + "</td><td>" + E(c["ecc"]["t"]) + ref(c["ecc"].get("s") or []) + "</td></tr>" for k, c in items) + "</table>")
    if em:
        P('<h3>Older codes and the S/4HANA code to use (' + str(len(em)) + ')</h3><table class="run"><tr><th>Old code</th><th>Use in S/4HANA</th><th>Note</th></tr>'
          + "".join("<tr><td class='tc'>" + E(o) + "</td><td class='tc'>" + E(", ".join(e.get("to") or []) or "-") + "</td><td>" + E(e.get("t", "")) + ref(e.get("s") or []) + "</td></tr>" for o, e in sorted(em.items())) + "</table>")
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
      + ' <span class="muted">(tier ' + E(s.get("tier")) + ")" + (", page no longer online (found " + E(s["gone"]) + ")" if s.get("gone") else "") + "</span></li>")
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
doc = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>' + E(TITLE) + ' v' + E(meta["guideVersion"])
       + "</title><style>" + CSS + "</style></head><body>" + "".join(parts) + "</body></html>")
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w", encoding="utf-8").write(doc)
print("wrote", out, len(doc), "bytes;", len(num), "sources cited")
