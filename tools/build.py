#!/usr/bin/env python3
"""Build or check the guides of The Knowledge Nebula.

Each guide lives in guides/<name>/ with one JSON file in guides/<name>/data/.
Its page (guides/<name>/index.html) is the shared engine (engine/template.html)
with the guide's JSON placed where the template says __KG__.

Usage (run from the repository root):
  python3 tools/build.py                   build every guide
  python3 tools/build.py --guide sap       build one guide
  python3 tools/build.py --check           fail if any page is out of date with its data
"""
import json
from html import escape as html_escape
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TEMPLATE = REPO / "engine" / "template.html"
ROOT = DATA = PAGE = CHANGELOG = None


def use_guide(name):
    """Point the build at guides/<name>/."""
    global ROOT, DATA, PAGE, CHANGELOG
    ROOT = REPO / "guides" / name
    files = sorted((ROOT / "data").glob("*.json"))
    if len(files) != 1:
        sys.exit(f"guides/{name}/data must hold exactly one JSON file")
    DATA, PAGE, CHANGELOG = files[0], ROOT / "index.html", ROOT / "CHANGELOG.md"
PLACEHOLDER = "__KG__"
OPEN_TAG = '<script type="application/json" id="kg">'

REQUIRED_KEYS = ("meta", "sources", "nodes", "edges", "flows", "clusters")


def load_data():
    data = json.loads(DATA.read_text(encoding="utf-8"))
    missing = [k for k in REQUIRED_KEYS if k not in data]
    if missing:
        sys.exit(f"data file is missing keys: {', '.join(missing)}")
    # every guide in this repo links back to the Nebula home (button in the header)
    ui = data["meta"].setdefault("ui", {})
    ui.setdefault("home", "../../index.html")
    ui.setdefault("homeText", "Knowledge Nebula")
    # readers can send corrections to this repository (issues)
    data["meta"].setdefault("repo", "vuhasrith/knowledge-nebula")
    return data


def validate(data):
    """Basic integrity checks: ids are unique and every reference resolves."""
    problems = []
    ids = [n["id"] for n in data["nodes"]]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        problems.append(f"duplicate node ids: {sorted(dupes)}")
    known = set(ids)
    for e in data["edges"]:
        for end in ("from", "to"):
            if e.get(end) not in known:
                problems.append(f"edge {e.get('from')} -> {e.get('to')}: unknown node '{e.get(end)}'")
    for f in data["flows"]:
        for step in f.get("steps", []):
            sid = step if isinstance(step, str) else step.get("node") if isinstance(step, dict) else None
            if isinstance(sid, str) and sid not in known:
                problems.append(f"flow '{f.get('id')}': unknown node '{sid}'")
    return problems


def schema_check(data):
    """Check the data's shape against schema/guide.schema.json (JSON Schema 2020-12)."""
    sp = Path(__file__).resolve().parent.parent / "schema" / "guide.schema.json"
    if not sp.exists():
        return []
    try:
        from jsonschema import Draft202012Validator
    except ImportError:
        print("note: pip install jsonschema to check the data schema", file=sys.stderr)
        return []
    v = Draft202012Validator(json.loads(sp.read_text(encoding="utf-8")))
    out = []
    for e in sorted(v.iter_errors(data), key=lambda e: list(map(str, e.absolute_path))):
        out.append("schema: " + ("/".join(map(str, e.absolute_path)) or "(root)") + ": " + e.message[:200])
    return out


EDGE_KINDS = ("flow", "config", "structure", "platform", "concept")
CARD_PARTS = ("t", "what", "how", "why", "changes")
CHANGE_AREAS = ("Document", "GL", "Subledger", "Stock", "CO", "Status", "Tax", "Bank", "Asset")


def eval_expr(src, names):
    """Evaluate a simulator formula with the same small grammar the page uses
    (numbers, names, + - * /, brackets, comparisons, min/max/abs/round)."""
    import ast
    fns = {"min": min, "max": max, "abs": abs, "round": lambda x: round(x, 2)}
    tree = ast.parse(str(src), mode="eval")
    ok = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Compare, ast.Call, ast.Name, ast.Load, ast.Constant,
          ast.Add, ast.Sub, ast.Mult, ast.Div, ast.USub, ast.Lt, ast.Gt, ast.LtE, ast.GtE, ast.Eq)
    for node in ast.walk(tree):
        if not isinstance(node, ok):
            raise ValueError(f"not allowed in a formula: {type(node).__name__}")
        if isinstance(node, ast.Call) and not (isinstance(node.func, ast.Name) and node.func.id in fns):
            raise ValueError("unknown function")
    return float(eval(compile(tree, "<sim>", "eval"), {"__builtins__": {}}, {**fns, **names}))


def split_codes(x):
    """Codes in a row are separated by " / " (spaces around) or commas; V/08 and /IWFND/... stay whole."""
    import re
    return [k.strip() for k in re.split(r"\s+/\s+|,", str(x or "")) if k.strip()]


def coverage(data):
    """Per area: distinct T-codes on Run rows, and how many have a full card."""
    if "tcodes" not in data:
        return []
    cards = data.get("tcodes") or {}
    cl = {c["id"]: c["title"] for c in data["clusters"]}
    per = {}
    for n in data["nodes"]:
        for r in (n.get("topic") or {}).get("where", []):
            for k in split_codes(r[1]):
                per.setdefault(n["cluster"], set()).add(k)
    rows = []
    for c, codes in per.items():
        rows.append((cl.get(c, c), len(codes), sum(1 for k in codes if k in cards)))
    return sorted(rows)


def content_checks(data):
    """Strict content rules. Returns (errors, gaps).

    errors: anything that breaks the accuracy rules (no source, unknown
    source key, unknown validity tag, missing connection type). The build
    stops on these.
    gaps: things the page shows as placeholders (blank T-code, unconfirmed
    IMG path, topic with no Configure or Run data). Listed in the gap report.
    """
    errors, gaps = [], []
    src = data["sources"]
    tags = set(data["meta"].get("validTags") or [])

    def need(where, keys):
        if not keys:
            errors.append(f"{where}: no source")
        for k in keys or []:
            if k not in src:
                errors.append(f"{where}: unknown source '{k}'")

    def tag(where, vals):
        if tags:
            for v in vals or []:
                if v not in tags:
                    errors.append(f"{where}: validity tag '{v}' not in meta.validTags")

    for e in data["edges"]:
        name = f"edge {e['from']}->{e['to']}"
        if e.get("kind") not in EDGE_KINDS:
            errors.append(f"{name}: kind must be one of {EDGE_KINDS}")
        if e.get("how"):
            need(name, e["how"].get("s"))
    for n in data["nodes"]:
        t = n.get("topic") or {}
        nid = n["id"]
        for f in n.get("facts", []):
            need(f"{nid} fact {f.get('id')}", f.get("sources"))
            tag(f"{nid} fact {f.get('id')}", f.get("validFor"))
        for b in t.get("blocks", []):
            need(f"{nid} block '{b[0]}'", b[2] if len(b) > 2 else [])
        for q in t.get("quiz", []):
            need(f"{nid} quiz '{q[0][:40]}'", q[2] if len(q) > 2 else [])
        for r in t.get("where", []):
            need(f"{nid} run '{r[0]}'", r[4] if len(r) > 4 else [])
            tag(f"{nid} run '{r[0]}'", r[3] if len(r) > 3 else [])
            if not r[1] and not r[2]:
                gaps.append(f"{nid} run '{r[0]}': no T-code or app")
        for g in t.get("config", []):
            for r in g["rows"]:
                need(f"{nid} config '{r[0]}'", r[5] if len(r) > 5 else [])
                tag(f"{nid} config '{r[0]}'", r[4] if len(r) > 4 else [])
                if r[1].startswith("(") and not r[1].startswith("(app)"):
                    gaps.append(f"{nid} config '{r[0]}': full IMG path not confirmed")
                # a confirmed IMG path is enough: many IMG activities have no T-code of their own
        na = t.get("na") or {}
        if na:
            need(f"{nid} na note", na.get("s"))
        concept_done = bool(t.get("sap"))  # concept topics show "How SAP does it" rows instead
        sapish = "tcodes" in data  # Configure/Run tabs only exist in SAP-style guides
        if sapish and t and not t.get("config") and not concept_done and not na.get("cfg"):
            gaps.append(f"{nid}: no Configure data")
        if sapish and t and not t.get("where") and not t.get("apps") and not concept_done and not na.get("run"):
            gaps.append(f"{nid}: no Run data")
        for r in t.get("sap", []):
            need(f"{nid} sap row '{r[0]}'", r[2] if len(r) > 2 else [])
    unv = sum(1 for n in data["nodes"] for g in (n.get("topic") or {}).get("config", []) for r in g["rows"] if "CK" in (r[5] if len(r) > 5 else []))
    unv += sum(1 for c in (data.get("tcodes") or {}).values() if "CK" in (c.get("s") or []))
    if unv:
        gaps.append(f"unverified: {unv} setup steps and cards come from Claude's own SAP knowledge (badged on the page) and still need an SAP source")
    known_nodes = {n["id"] for n in data["nodes"]}
    cards = data.get("tcodes") or {}
    clusters = {c["id"] for c in data["clusters"]}
    for n in data["nodes"]:
        if n["cluster"] not in clusters:
            errors.append(f"{n['id']}: unknown area '{n['cluster']}'")
    for c in data["clusters"]:
        for nid in c.get("learn", []):
            if nid not in known_nodes:
                errors.append(f"area {c['id']}: learn path has unknown topic '{nid}'")
    for code, c in cards.items():
        if c.get("ecc"):
            need(f"card {code} S/4HANA note", c["ecc"].get("s"))
    for old_code, m in (data.get("eccmap") or {}).items():
        need(f"old code {old_code}", m.get("s"))
    for q, w in (data.get("ivwhy") or {}).items():
        need(f"interview 'Why' for '{q[:40]}'", ["RVW"] if isinstance(w, str) else w.get("s"))
    tables = data.get("tables") or {}
    for tn, tb in tables.items():
        need(f"table {tn}", tb.get("s"))
        known_f = {f[0] for f in tb["f"]}
        for f, ct in (tb.get("ck") or {}).items():
            if f not in known_f:
                errors.append(f"table {tn}: check-table field {f} is not listed for that table")
            if ct not in tables:
                errors.append(f"table {tn}: check table {ct} of {f} is not in the table dictionary")
    og = data.get("orgdesign") or {}
    for t in og.get("types", []):
        need(f"structure designer type {t['k']}", t.get("s"))
        for c in t.get("tc", []):
            if c not in cards:
                errors.append(f"structure designer type {t['k']}: T-code {c} has no card")
        for r in t.get("tb", []):
            if r[0] not in tables:
                errors.append(f"structure designer type {t['k']}: table {r[0]} is not in the table dictionary")
    for r in og.get("rules", []):
        need(f"structure designer rule {r['id']}", r.get("s"))
    scn_ids = {x.get("id"): x for x in data.get("scenarios", [])}
    for tw in data.get("twins") or []:
        need(f"process twin {tw['id']}", tw.get("s"))
        for x in tw.get("stages", []):
            need(f"process twin {tw['id']} stage '{x['t']}'", x.get("s"))
            sc = scn_ids.get(x["ref"][0])
            if not sc or not (0 <= x["ref"][1] < len(sc.get("steps", []))):
                errors.append(f"process twin {tw['id']} stage '{x['t']}': unknown scenario step {x['ref']}")
            if x.get("tc") and x["tc"] not in cards:
                errors.append(f"process twin {tw['id']} stage '{x['t']}': T-code {x['tc']} has no card")
    node_ids = {n["id"] for n in data["nodes"]}
    for cs in data.get("cases") or []:
        need(f"case {cs['id']}", cs.get("s"))
        if cs.get("ref") not in scn_ids:
            errors.append(f"case {cs['id']}: unknown scenario {cs.get('ref')}")
        if cs.get("node") not in node_ids:
            errors.append(f"case {cs['id']}: unknown topic {cs.get('node')}")
        if sum(1 for o in cs.get("options", []) if o.get("fit") == 2) != 1:
            errors.append(f"case {cs['id']}: needs exactly one best option (fit 2)")
    case_ids = {c.get("id") for c in data.get("cases") or []}
    twin_ids = {t.get("id") for t in data.get("twins") or []}
    for ro in data.get("roles") or []:
        for x in ro.get("nodes", []):
            if x not in node_ids:
                errors.append(f"role path {ro['id']}: unknown topic {x}")
        for x in ro.get("cases", []):
            if x not in case_ids:
                errors.append(f"role path {ro['id']}: unknown case {x}")
        for x in ro.get("twins", []):
            if x not in twin_ids:
                errors.append(f"role path {ro['id']}: unknown process twin {x}")
    cz = data.get("close")
    if cz:
        scn_map = {s.get("id"): s for s in data.get("scenarios") or []}
        for x in cz.get("s", []):
            if x not in data["sources"]:
                errors.append(f"close: unknown source {x}")
        for ph in cz.get("phases", []):
            for x in ph.get("s", []):
                if x not in data["sources"]:
                    errors.append(f"close phase {ph['id']}: unknown source {x}")
            for t in ph.get("tasks", []):
                if t.get("tc") and t["tc"] not in data.get("tcodes", {}):
                    errors.append(f"close task {t['id']}: no card {t['tc']}")
                if t["kind"] == "post":
                    sc = scn_map.get(t.get("sc"))
                    if not sc or not sc.get("sim"):
                        errors.append(f"close task {t['id']}: unknown scenario {t.get('sc')}")
                    elif not set(t.get("when") or []) <= {e.get("when") for e in sc["sim"]["entries"]} or not t.get("when"):
                        errors.append(f"close task {t['id']}: unknown entry in {t.get('when')}")
                elif not t.get("tc"):
                    errors.append(f"close task {t['id']}: needs a card")
                for x in t.get("s", []):
                    if x not in data["sources"]:
                        errors.append(f"close task {t['id']}: unknown source {x}")
    pj = data.get("project")
    if pj:
        for x in pj.get("s", []):
            if x not in data["sources"]:
                errors.append(f"project: unknown source {x}")
        for p in pj.get("paths", []):
            if p["node"] not in node_ids:
                errors.append(f"project path {p['id']}: unknown topic {p['node']}")
        clusters_ok = {c["id"] for c in data.get("clusters", [])}
        for x in pj.get("modules", []):
            if x not in clusters_ok:
                errors.append(f"project: unknown module {x}")
        scn_ids = {s.get("id") for s in data.get("scenarios") or []}
        for ph in pj.get("phases", []):
            if ph["gate"] not in case_ids:
                errors.append(f"project phase {ph['id']}: gate {ph['gate']} is not a case")
            for t in ph.get("tasks", []):
                k, v = t["k"], t["v"]
                bad = (k == "topic" and v not in node_ids) or (k == "case" and v not in case_ids) or (k == "scn" and v not in scn_ids) \
                    or (k == "twin" and v not in twin_ids) or (k == "card" and v not in (data.get("tcodes") or {}))
                if bad:
                    errors.append(f"project phase {ph['id']}: task {k} {v} points to nothing")
    def tbl_ok(name, rows, fi):
        for r in rows or []:
            if r[0] not in tables:
                errors.append(f"{name}: table {r[0]} is not in the table dictionary")
                continue
            known = {f[0] for f in tables[r[0]]["f"]}
            for f in r[fi]:
                if f not in known:
                    errors.append(f"{name}: field {r[0]}-{f} is not listed for that table")
    for n in data["nodes"]:
        b = (n.get("topic") or {}).get("build") or {}
        for part in ("r", "abap", "btp"):
            for row in b.get(part, []):
                need(f"{n['id']} build '{row[1][:40] if part == 'r' else row[0][:40]}'", row[3] if part == "r" else row[2])
    for code, c in cards.items():
        tbl_ok(f"card {code}", c.get("tb"), 2)
    for sc in data.get("scenarios", []):
        for st in sc.get("steps", []):
            tbl_ok(f"scenario {sc.get('id')} step '{st.get('t')}'", st.get("tb"), 1)
    for code, c in cards.items():
        for part in CARD_PARTS:
            if not c.get(part):
                errors.append(f"card {code}: missing '{part}'")
        for ch in c.get("changes", []):
            if ch[0] not in CHANGE_AREAS:
                errors.append(f"card {code}: change area '{ch[0]}' not one of {CHANGE_AREAS}")
        need(f"card {code}", c.get("s"))
        tag(f"card {code}", c.get("v"))
    for sc in data.get("scenarios", []):
        name = f"scenario {sc.get('id')}"
        for nid in [sc.get("node")] + list(sc.get("nodes", [])):
            if nid not in known_nodes:
                errors.append(f"{name}: unknown topic '{nid}'")
        need(name, sc.get("s"))
        tag(name, sc.get("v"))
        for st in sc.get("steps", []):
            if st.get("node") and st["node"] not in known_nodes:
                errors.append(f"{name}: step '{st.get('t')}' unknown topic '{st['node']}'")
            for k in split_codes(st.get("tc")):
                if k not in cards:
                    gaps.append(f"{name}: step T-code {k} has no card yet")
            if st.get("je") is not None and not (0 <= st["je"] < len(sc.get("je", []))):
                errors.append(f"{name}: step '{st.get('t')}' points to a missing journal entry")
        for je in sc.get("je", []):
            dr = sum(l[1] or 0 for l in je["lines"]); cr = sum(l[2] or 0 for l in je["lines"])
            if abs(dr - cr) > 0.005:
                errors.append(f"{name}: journal entry '{je.get('when')}' does not balance ({dr} vs {cr})")
        sim = sc.get("sim")
        if sim:
            vals = {i["k"]: float(i["v"]) for i in sim["inputs"]}
            try:
                for k, f in sim.get("vars", []):
                    vals[k] = eval_expr(f, vals)
                for e in sim["entries"]:
                    if e.get("if") and not eval_expr(e["if"], vals):
                        continue
                    tot = 0.0
                    for l in e["lines"]:
                        tot += (eval_expr(l[1], vals) if l[1] else 0) - (eval_expr(l[2], vals) if l[2] else 0)
                    if abs(tot) > 0.005:
                        errors.append(f"{name}: simulator entry '{e.get('when')}' does not balance with the default inputs")
            except Exception as ex:
                errors.append(f"{name}: simulator formula error: {ex}")
    for area, total, done in coverage(data):
        if done < total:
            gaps.append(f"coverage {area}: {done} of {total} Run T-codes have a card")
    for s in data.get("staging", []):
        gaps.append(f"staging (unverified, not shown): {s.get('text') or s}")
    return errors, gaps


def gap_report(data, gaps):
    meta = data["meta"]
    lines = ["# Gap report", "",
             f"Content version {meta.get('contentVersion', meta.get('guideVersion'))}. "
             "Generated by `tools/build.py`. These items show on the page as placeholders "
             "or are held back until verified.", "", f"{len(gaps)} items.", ""]
    lines += [f"- {g}" for g in gaps]
    return "\n".join(lines) + "\n"


def pack(data):
    """The guide data as it goes into the page: gzip (level 9, fixed timestamp so builds are
    repeatable) then base64, marked "gz:". The page unpacks it with the browser's DecompressionStream.
    About a quarter of the size of the plain JSON."""
    import base64, gzip
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return "gz:" + base64.b64encode(gzip.compress(raw, compresslevel=9, mtime=0)).decode("ascii")


def unpack(text):
    """Inverse of pack(); also reads plain JSON from older pages."""
    import base64, gzip
    text = text.strip()
    if text.startswith("gz:"):
        return json.loads(gzip.decompress(base64.b64decode(text[3:])).decode("utf-8"))
    return json.loads(text)


def render(data):
    template = TEMPLATE.read_text(encoding="utf-8")
    if template.count(PLACEHOLDER) != 1:
        sys.exit(f"{TEMPLATE} must contain {PLACEHOLDER} exactly once")
    payload = pack(data)
    ui = data["meta"].get("ui", {})
    title = html_escape(ui.get("title", "Knowledge Graph"))
    search = html_escape(ui.get("search", ""))
    for key in ("__TITLE__", "__SEARCH__"):
        if key not in template:
            sys.exit(f"{TEMPLATE} must contain {key}")
    template = template.replace("__TITLE__", title).replace("__SEARCH__", search)
    return template.replace(PLACEHOLDER, payload)


def changelog_md(data):
    lines = ["# Change log", "",
             "Generated from `meta.changelog` in the data file by `tools/build.py`. Newest first.", ""]
    for entry in data["meta"].get("changelog", []):
        lines.append(f"## {entry.get('version')} ({entry.get('date')})")
        lines.append("")
        lines += [f"- {c}" for c in entry.get("changes", [])]
        lines.append("")
    return "\n".join(lines)


def extract():
    page = PAGE.read_text(encoding="utf-8")
    start = page.index(OPEN_TAG) + len(OPEN_TAG)
    end = page.index("</script>", start)
    data = unpack(page[start:end])
    DATA.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {DATA.relative_to(ROOT)} (guide version {data['meta'].get('guideVersion')})")


def main(argv):
    if "--extract" in argv:
        extract()
        return
    data = load_data()
    problems = schema_check(data) + validate(data)
    errors, gaps = content_checks(data)
    problems += errors
    if problems:
        sys.exit("build stopped, content rules broken:\n  " + "\n  ".join(problems))
    html = render(data)
    if "--check" in argv:
        current = PAGE.read_text(encoding="utf-8") if PAGE.exists() else ""
        if current != html:
            sys.exit("index.html is out of date: run python3 tools/build.py")
        print("index.html is up to date")
        return
    PAGE.write_text(html, encoding="utf-8")
    (ROOT / "GAP-REPORT.md").write_text(gap_report(data, gaps), encoding="utf-8")
    CHANGELOG.write_text(changelog_md(data), encoding="utf-8")
    meta = data["meta"]
    print(f"built index.html: guide version {meta.get('guideVersion')}, "
          f"{len(data['nodes'])} topics, {len(gaps)} gaps, {len(data['edges'])} connections, {len(data['flows'])} journeys, "
          f"{len(data.get('tcodes') or {})} T-code cards, {len(data.get('scenarios') or [])} scenarios")


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--guide" in args:
        i = args.index("--guide")
        names = [args[i + 1]]
        args = args[:i] + args[i + 2:]
    else:
        names = sorted(p.name for p in (REPO / "guides").iterdir() if (p / "data").is_dir())
    for name in names:
        use_guide(name)
        print(f"[{name}]", end=" ")
        main(args)
