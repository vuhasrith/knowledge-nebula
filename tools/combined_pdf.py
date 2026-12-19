#!/usr/bin/env python3
"""One PDF for the whole Knowledge Nebula: project blueprint (purpose, rules, architecture, folder structure,
data model, engine modules, build, tests, offline use), then every guide's book (rendered by the guide book
renderer pdf_html.py), merged with bookmarks.
Usage: python3 tools/combined_pdf.py <pdf_html.py> <sap.pdf or ''> <out.pdf>"""
import glob, html, json, os, subprocess, sys
from pypdf import PdfReader, PdfWriter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PDFHTML, SAPPDF, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TMP = "/tmp/comb"; os.makedirs(TMP, exist_ok=True)
E = lambda s: html.escape(str(s or ""))
G = {}
for g in ("sap", "python", "mysql"):
    f = glob.glob(os.path.join(ROOT, "guides", g, "data", "*.json"))[0]
    G[g] = (f, json.load(open(f, encoding="utf-8")))
sap = G["sap"][1]; br = json.load(open(os.path.join(ROOT, "nebula", "bridges.json")))
def cnt(d):
    tc = d.get("tcodes") or {}
    return [("Topics", len(d["nodes"])), ("Areas", len([c for c in d["clusters"] if not c.get("ghost")])), ("Connections", len(d["edges"])), ("Journeys", len(d.get("flows") or [])),
            ("T-code cards", len(tc)), ("Cards with tables", sum(1 for c in tc.values() if c.get("tb"))), ("Tables", len(d.get("tables") or {})), ("Scenarios", len(d.get("scenarios") or [])),
            ("Design cases", len(d.get("cases") or [])), ("Process twins", len(d.get("twins") or [])), ("Role paths", len(d.get("roles") or [])), ("Sources", len(d["sources"]))]
LIB = [("core.js", "Escaping, safe expression evaluation for simulators, T-code splitting, page data unpacking"),
       ("srs.js", "FSRS-6 spaced repetition (ts-fsrs): review, preview, recall, interview-day forecast"),
       ("recall.js", "Type-your-answer: key points of a model answer and word-match coverage"),
       ("ledger.js", "Practice ledger: post, reverse, trial balance, line items, CSV and OCEL 2.0 export"),
       ("challenge.js", "Ledger challenges: build the entry yourself, line-by-line check"),
       ("backup.js", "One-file backup and restore of all progress"),
       ("datamodel.js", "Data model explorer: check-table links, document trails, field finder"),
       ("orgdesign.js", "Structure designer: org objects, sourced assignment rules, diagram layout"),
       ("twin.js", "Process twin: one set of inputs through a cross-module process"),
       ("caselab.js", "Architect case lab: scoring against decision drivers, decision record (ADR) export"),
       ("mastery.js", "Mastery per topic from recall, tests and cases; heatmap levels"),
       ("exam.js", "Timed mock exams from the sourced question bank")]
P = []
P.append("""<!DOCTYPE html><html><head><meta charset="utf-8"><title>The Knowledge Nebula: complete book</title><style>
@page{size:A4;margin:16mm 14mm 18mm}body{font:10pt/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#111}h1{font-size:20pt;margin:0 0 4mm}h2{font-size:14pt;margin:7mm 0 2mm;border-bottom:1px solid #ccc}
h3{font-size:11pt;margin:4mm 0 1mm}table{border-collapse:collapse;width:100%;margin:2mm 0}td,th{border:1px solid #ccc;padding:1.2mm 2mm;text-align:left;vertical-align:top;font-size:9pt}th{background:#f1f3f6}
.cover{height:250mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}.cover h1{font-size:30pt}.muted{color:#555}.part{page-break-before:always}
pre{font:8.5pt/1.35 ui-monospace,Consolas,monospace;background:#f6f7f9;padding:3mm;border-radius:2mm;white-space:pre-wrap}.box{display:inline-block;border:1px solid #889;border-radius:2mm;padding:2mm 3mm;margin:1mm;background:#f7f9fc}
.arrow{display:inline-block;margin:0 1mm;color:#666}ul{margin:1mm 0 2mm 5mm;padding:0}li{margin:.6mm 0}</style></head><body>""")
P.append(f"""<section class="cover"><h1>The Knowledge Nebula</h1><p style="font-size:14pt">Complete book: project blueprint and all three study guides</p>
<p>ERP Knowledge Atlas (a study guide for SAP S/4HANA) {E(sap['meta']['guideVersion'])} · Python study guide {E(G['python'][1]['meta'].get('guideVersion'))} · MySQL study guide {E(G['mysql'][1]['meta'].get('guideVersion'))}</p>
<p class="muted">Built {E(sap['meta'].get('lastUpdated'))}. Independent study material, not affiliated with SAP SE, the Python Software Foundation or Oracle. Content CC BY 4.0, code MIT.</p>
<h3>Contents</h3><ol><li>Project blueprint: purpose, rules, architecture, structure, data model, build, tests, offline use</li><li>ERP Knowledge Atlas (SAP S/4HANA)</li><li>Python study guide</li><li>MySQL study guide</li></ol>
<p class="muted">Use the PDF bookmarks to jump between parts. Each guide keeps its own contents page, numbered sources and change log.</p></section>""")
P.append("""<section><h1>Part 1 · Project blueprint</h1>
<h2>What it is</h2><p>The Knowledge Nebula is a set of interactive study guides that share one engine. Each subject is a "galaxy": a self-contained page with its own data, sources and 3D map. The home page shows the galaxies together and links into each one. Everything runs offline in a browser: no server, no account and no API key.</p>
<h2>Rules every guide follows</h2><ul>
<li>Never invent T-codes, tables, fields, apps or dates. Every statement carries a numbered source, a validity tag (release or edition) and a confidence tier.</li>
<li>Tiers: 1 = vendor documentation or official catalog, 2 = vendor learning content, 3 = vendor community, 4 = third-party (data dictionary mirrors, partners, contributed project documents), 5 = unverified (shown with a badge). A tier 4 source is never the only support for a statement, except table field names, which rest on data dictionary mirrors.</li>
<li>Text is paraphrased, never copied. Contributed client documents are used only for generic standard facts, with client and people names withheld.</li>
<li>Small changes go live with a change log entry; major changes (new areas, design changes, deletions) need a plan and the owner's approval first.</li>
<li>A bridge between two guides is drawn only when both guides teach the shared subject and a source confirms the link.</li></ul>
<h2>The three guides</h2><table><tr><th></th><th>ERP Knowledge Atlas</th><th>Python</th><th>MySQL</th></tr>""")
rows = [cnt(G[g][1]) for g in ("sap", "python", "mysql")]
for i, (lab, _) in enumerate(rows[0]):
    P.append(f"<tr><td>{E(lab)}</td>" + "".join(f"<td>{r[i][1]:,}</td>" for r in rows) + "</tr>")
P.append(f"</table><p>Bridges between guides: {len(br.get('bridges') or [])} (none meets the bridge rule yet).</p>")
P.append("""<h2>Architecture</h2><p><span class="box">Guide data (JSON, one file per guide)</span><span class="arrow">→</span><span class="box">Python build: schema and content checks, gzip + base64 packing</span><span class="arrow">→</span><span class="box">Engine template (TypeScript/JavaScript built by Vite into one file)</span><span class="arrow">→</span><span class="box">One self-contained HTML page per guide</span></p>
<p><span class="box">Same data</span><span class="arrow">→</span><span class="box">Book renderer (HTML)</span><span class="arrow">→</span><span class="box">Playwright print</span><span class="arrow">→</span><span class="box">PDF</span></p>
<p>Each page holds its data compressed and unpacks it with the browser's DecompressionStream. The 3D map uses a bundled three.js (r187) and the Manrope font is embedded, so nothing loads from the internet. On the hosted site (GitHub Pages) a service worker and web app manifest let the guide be installed as an app.</p>
<h2>Where it lives</h2><ul><li><b>vuhasrith/knowledge-nebula</b> (GitHub): engine source, all guides, the Nebula home page, tests and tools.</li>
<li><b>vuhasrith/ERP-Knowledge-Atlas</b> (GitHub, Pages at vuhasrith.github.io/ERP-Knowledge-Atlas): the SAP guide on its own, its PDF and offline pack.</li>
<li>Claude artifacts: the Nebula (home plus the three guides) and the standalone SAP guide.</li></ul>
<h2>Folder structure (knowledge-nebula)</h2><pre>""" + E("""index.html                 Nebula home page (built)
guides/<guide>/data/*.json Guide data: the single source of truth for each guide
guides/<guide>/index.html  Built guide page (one self-contained file)
nebula/bridges.json        Cross-guide bridges and the bridge rule
schema/guide.schema.json   JSON Schema (2020-12) shared by the Python build and the TypeScript types
src/                       Engine source: index.html, styles.css, engine.js, main.ts, three-lite.js, fonts
src/lib/                   Engine modules (see below)
engine/template.html       Built engine (Vite + vite-plugin-singlefile); never edited by hand
tools/build.py             Validate data (schema + content rules), pack it, write the guide page and the gap report
tools/nebula.py            Build the Nebula home page from the guides and bridges
tools/pwa.py               Manifest, service worker and icons for install-as-app
tools/pdf_html.py          Book renderer (guide JSON to printable HTML)
tools/make_pdf.cjs         Print HTML to PDF with Playwright
tools/linkcheck.py         Weekly check of every source URL
tools/linkfix.py           Find new addresses for moved SAP Learning lessons
tools/combined_pdf.py      This combined book
tests/unit, tests/e2e, tests/py   Vitest, Playwright (with axe accessibility checks), pytest
.github/workflows          CI (data rules, builds, unit and browser tests), weekly link check""") + "</pre>")
P.append("<h2>Engine modules (src/lib)</h2><table><tr><th>Module</th><th>Role</th></tr>" + "".join(f"<tr><td>{E(a)}</td><td>{E(b)}</td></tr>" for a, b in LIB) + "</table>")
P.append("<h2>Data model (SAP guide)</h2><table><tr><th>Key</th><th>What it holds</th><th>Count</th></tr>")
DM = [("nodes", "Topics with tabs: Understand, Connections, Configure (IMG steps), Run (T-codes, Fiori apps), Build & extend, quiz", len(sap["nodes"])),
      ("clusters", "Areas of the map with colour, position and learn path", len(sap["clusters"])),
      ("edges", "Connections between topics, each with a kind and a how-it-works text", len(sap["edges"])),
      ("flows", "Process journeys across topics", len(sap["flows"])),
      ("tcodes", "T-code cards: what, how, why, what changes, S/4HANA notes, tables and fields", len(sap["tcodes"])),
      ("tables", "Table dictionary: key, fields with meanings, check-table links", len(sap["tables"])),
      ("scenarios", "Business scenarios: steps with entries or reasons nothing posts, simulators, interview questions", len(sap["scenarios"])),
      ("twins", "End-to-end process twins across modules", len(sap["twins"])),
      ("orgdesign", "Org object types and sourced assignment rules for the structure designer", len(sap["orgdesign"].get("rules", []))),
      ("cases", "Architect design cases with options, drivers and model answers", len(sap["cases"])),
      ("roles", "Role paths over topics", len(sap["roles"])),
      ("catalog", "SAP Fiori apps reference library: classic T-codes and Fiori app IDs", len(sap["catalog"]["rows"])),
      ("eccmap", "Old ECC codes and their S/4HANA replacement", len(sap["eccmap"])),
      ("sources", "Numbered sources with tier, check date and moved/gone markers", len(sap["sources"]))]
P.append("".join(f"<tr><td>{E(a)}</td><td>{E(b)}</td><td>{c:,}</td></tr>" for a, b, c in DM) + "</table>")
P.append("""<h2>What you can do in the guide</h2><ul>
<li><b>Explore</b> the 3D or flat map, open topics, read connections; <b>Ask the guide</b> in plain words; T-code and Fiori index with SAP's full catalog; module cheat sheets.</li>
<li><b>Learn</b> areas in order or follow a <b>role path</b> (FI consultant, MM/SD consultant, Solution architect).</li>
<li><b>Practise</b>: interview questions with FSRS spaced repetition and typed answers, table-and-field questions, <b>timed mock exams</b>, <b>ledger challenges</b>.</li>
<li><b>Simulate</b>: posting simulators on every scenario, the <b>practice ledger</b> (journal, trial balance, OCEL export), <b>process twins</b>.</li>
<li><b>Design</b>: <b>data model explorer</b>, <b>structure designer</b>, <b>architect case lab</b> with decision records.</li>
<li><b>Track</b>: <b>My progress</b> mastery heatmap, colour the map by mastery; back up and restore all progress in one file.</li></ul>
<h2>Build and publish</h2><ol><li>A versioned script changes the guide data; the build refuses missing or unknown sources, bad tags and unsourced rows.</li>
<li>Tests: unit (Vitest), browser (Playwright, offline fixture, accessibility checks, phone layout), Python build rules.</li>
<li>Build engine, guides, Nebula home, app manifest and PDF; commit and push both repositories; update the artifacts.</li></ol>
<h2>Use it offline</h2><ul><li>Download the repository ZIP, unzip, open index.html: everything works without internet.</li><li>Install as an app from the GitHub Pages site (Chrome or Edge: Install; phone: Add to Home screen).</li><li>Carry progress between browsers with Settings › Save backup file / Restore from file.</li><li>This PDF for reading and printing.</li></ul>
<h2>History in brief</h2><table><tr><th>Version</th><th>Date</th><th>First change listed</th></tr>""")
for c in sap["meta"]["changelog"][:30]:
    P.append(f"<tr><td>{E(c['version'])}</td><td>{E(c['date'])}</td><td>{E((c['changes'] or [''])[0][:230])}</td></tr>")
P.append("</table><p class='muted'>The full change log of each guide is at the end of its part.</p></section></body></html>")
open(f"{TMP}/front.html", "w", encoding="utf-8").write("".join(P))
def pdf(src_html, out, name):
    js = f"""const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://{src_html}',{{waitUntil:'load'}});
await p.pdf({{path:'{out}',format:'A4',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
footerTemplate:'<div style="font-size:7px;color:#888;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>{name}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'}});await b.close()}})()"""
    open(f"{TMP}/p.cjs", "w").write(js)
    subprocess.run(["node", f"{TMP}/p.cjs"], check=True, env={**os.environ, "NODE_PATH": subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip()}, timeout=900)
pdf(f"{TMP}/front.html", f"{TMP}/front.pdf", "The Knowledge Nebula · Project blueprint")
parts = [("Part 1 · Project blueprint", f"{TMP}/front.pdf")]
if SAPPDF and os.path.exists(SAPPDF):
    parts.append(("Part 2 · ERP Knowledge Atlas (SAP S/4HANA)", SAPPDF))
for g, title, name in (("python", "Part 3 · Python study guide", "Python study guide"), ("mysql", "Part 4 · MySQL study guide", "MySQL study guide")):
    subprocess.run(["python3", PDFHTML, G[g][0], f"{TMP}/{g}.html"], check=True)
    pdf(f"{TMP}/{g}.html", f"{TMP}/{g}.pdf", name); parts.append((title, f"{TMP}/{g}.pdf"))
w = PdfWriter(); page = 0
for title, f in parts:
    r = PdfReader(f); w.append(r); w.add_outline_item(title, page); page += len(r.pages)
w.add_metadata({"/Title": "The Knowledge Nebula: complete book", "/Author": "Knowledge Nebula"})
w.write(OUT); print("wrote", OUT, page, "pages")
