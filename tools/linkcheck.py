#!/usr/bin/env python3
"""Check every source URL in the guides' data. Run by .github/workflows/links.yml every week.

Usage: python3 tools/linkcheck.py [--guide sap] [--out build/links] [--strict]
Result classes:
  ok       the page answered (2xx or 3xx)
  broken   the page is gone (404, 410) or the host does not exist
  blocked  the site refused an automated check (401, 403, 405, 429, 451, bot challenge); open it by hand
  error    timeout, TLS or other network problem; try again later
Writes <out>.md and <out>.json. Prints a GitHub warning annotation for each broken link.
With --strict the exit code is 1 when any link is broken."""
import argparse, json, os, socket, ssl, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 knowledge-guide-linkcheck/1.0"

def check(url, timeout=20):
    last = None
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers={"User-Agent": UA, "Accept": "text/html,*/*"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                body = r.read(4096) if method == "GET" else b""
                if b"challenge-platform" in body or b"cf-chl" in body:
                    return "blocked", r.status, "bot challenge"
                return "ok", r.status, ""
        except urllib.error.HTTPError as e:
            last = ("broken" if e.code in (404, 410) else "blocked" if e.code in (401, 403, 405, 429, 451, 999) else "error", e.code, e.reason or "")
            if method == "HEAD" and e.code in (403, 404, 405, 429, 500, 501, 503):
                continue  # many servers answer HEAD badly; confirm with GET
            return last
        except urllib.error.URLError as e:
            if isinstance(e.reason, socket.gaierror):
                return "broken", 0, "host not found"
            last = ("error", 0, str(e.reason)[:80])
        except (socket.timeout, TimeoutError, ssl.SSLError, ConnectionError) as e:
            last = ("error", 0, type(e).__name__)
    return last or ("error", 0, "")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--guide", action="append")
    ap.add_argument("--out", default=os.path.join(ROOT, "build", "links"))
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--workers", type=int, default=12)
    ap.add_argument("--data", action="append", help="data JSON file(s) to read instead of guides/*/data")
    a = ap.parse_args()
    gdir = os.path.join(ROOT, "guides")
    files = [("data", f) for f in a.data or []]
    if not files:
        guides = a.guide or sorted(g for g in os.listdir(gdir) if os.path.isdir(os.path.join(gdir, g, "data")))
        files = [(g, os.path.join(gdir, g, "data", f)) for g in guides for f in sorted(os.listdir(os.path.join(gdir, g, "data"))) if f.endswith(".json")]
    urls = {}
    for g, path in files:
        if True:
            data = json.load(open(path, encoding="utf-8"))
            for k, s in (data.get("sources") or {}).items():
                u = (s or {}).get("url") or ""
                if u.startswith(("http://", "https://")) and not (s or {}).get("gone"):  # known gone: already labelled
                    urls.setdefault(u, []).append(f"{g}:{k}")
    with ThreadPoolExecutor(a.workers) as ex:
        res = dict(zip(urls, ex.map(check, urls)))
    rows = [{"url": u, "ids": urls[u], "class": c, "status": s, "note": n} for u, (c, s, n) in sorted(res.items())]
    # for a missing page, say whether its parent page (for example the course of a lesson) still answers
    par = {r["url"]: r["url"].rstrip("/").rsplit("/", 1)[0] for r in rows if r["class"] == "broken" and r["url"].count("/") > 3}
    with ThreadPoolExecutor(a.workers) as ex:
        pres = dict(zip(par.values(), ex.map(check, list(dict.fromkeys(par.values())))))
    for r in rows:
        if r["url"] in par:
            r["note"] = (r["note"] + "; parent page " + ("answers" if pres.get(par[r["url"]], ("",))[0] == "ok" else "also missing")).strip("; ")
    from collections import Counter
    from urllib.parse import urlparse
    hosts = Counter((urlparse(r["url"]).netloc, r["class"]) for r in rows)
    count = {c: sum(1 for r in rows if r["class"] == c) for c in ("ok", "broken", "blocked", "error")}
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    json.dump({"count": count, "rows": rows}, open(a.out + ".json", "w"), indent=1)
    md = [f"# Source link check", "", f"{len(rows)} links: {count['ok']} ok, {count['broken']} broken, {count['blocked']} blocked for automated checks, {count['error']} network errors.", ""]
    for c, title in (("broken", "Broken (page gone)"), ("error", "Network errors (try again)"), ("blocked", "Blocked for automated checks (open by hand)")):
        sel = [r for r in rows if r["class"] == c]
        if sel:
            md += [f"## {title}", ""] + [f"- {r['status'] or ''} {r['url']} ({', '.join(r['ids'])}) {r['note']}".replace("  ", " ") for r in sel] + [""]
    open(a.out + ".md", "w").write("\n".join(md) + "\n")
    # GitHub shows at most 10 annotations per step, so broken links go out in groups
    print(f"::notice title=Source links::{md[2]}%0A" + "%0A".join(f"{h} {c}: {n}" for (h, c), n in sorted(hosts.items())))
    br = [r for r in rows if r["class"] == "broken"]
    for i in range(0, len(br), 12):
        print("::warning title=Broken source links " + f"{i + 1}-{min(i + 12, len(br))} of {len(br)}" + "::" + "%0A".join(f"{r['status']} {r['url']} ({', '.join(r['ids'])}) {r['note']}" for r in br[i:i + 12]))
    print(md[2])
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a").write("\n".join(md) + "\n")
    return 1 if a.strict and count["broken"] else 0

if __name__ == "__main__":
    sys.exit(main())
