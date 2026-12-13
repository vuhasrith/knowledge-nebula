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


EDGE_KINDS = ("flow", "config", "structure", "platform")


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
                elif not r[2] and "›" not in r[1] and not r[1].startswith("(app)"):
                    gaps.append(f"{nid} config '{r[0]}': no T-code")
        if t and not t.get("config"):
            gaps.append(f"{nid}: no Configure data")
        if t and not t.get("where") and not t.get("apps"):
            gaps.append(f"{nid}: no Run data")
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


def render(data):
    template = TEMPLATE.read_text(encoding="utf-8")
    if template.count(PLACEHOLDER) != 1:
        sys.exit(f"{TEMPLATE} must contain {PLACEHOLDER} exactly once")
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    # Keep the JSON from closing its <script> element early.
    payload = payload.replace("</", "<\\/")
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
    data = json.loads(page[start:end])
    DATA.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {DATA.relative_to(ROOT)} (guide version {data['meta'].get('guideVersion')})")


def main(argv):
    if "--extract" in argv:
        extract()
        return
    data = load_data()
    problems = validate(data)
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
          f"{len(data['nodes'])} topics, {len(gaps)} gaps, {len(data['edges'])} connections, {len(data['flows'])} journeys")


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
