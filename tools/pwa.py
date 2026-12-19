"""Write the install-as-app files (manifest, service worker, icons) into a site root.
usage: python3 tools/pwa.py ROOT NAME SHORT VERSION FILE [FILE ...]
FILE paths are relative to ROOT and are cached for offline use. Only the hosted site (https or localhost)
uses them; the page itself works offline without them."""
import json, sys, zlib, struct, math, pathlib
root = pathlib.Path(sys.argv[1]); name, short, ver = sys.argv[2:5]; files = sys.argv[5:]
for f in files: assert (root / f).exists(), f

def png(n):
    # dark sky, glowing core, one orbit ring: drawn pixel by pixel, no image libraries needed
    rows = []
    c = (n - 1) / 2
    for y in range(n):
        row = bytearray([0])
        for x in range(n):
            dx, dy = (x - c) / n, (y - c) / n; r = math.hypot(dx, dy)
            bg = (11, 18, 38)
            core = max(0.0, 1 - r / 0.16) ** 1.5
            ring = max(0.0, 1 - abs(math.hypot(dx, dy * 2.4) - 0.34) / 0.018) if abs(dy) < 0.2 else 0.0
            col = [min(255, int(b + core * (t - b) + ring * 200)) for b, t in zip(bg, (120, 200, 255))]
            row += bytes(col)
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)
    ch = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", n, n, 8, 2, 0, 0, 0)) + ch(b"IDAT", raw) + ch(b"IEND", b"")

for n in (192, 512): (root / f"icon-{n}.png").write_bytes(png(n))
man = {"name": name, "short_name": short, "start_url": "./", "scope": "./", "display": "standalone",
       "background_color": "#0b1226", "theme_color": "#0b1226", "description": "Offline study guide. Works without internet once installed.",
       "icons": [{"src": f"icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": "any"} for n in (192, 512)]}
(root / "manifest.webmanifest").write_text(json.dumps(man, indent=1), encoding="utf-8")
cache = ["./"] + files + ["manifest.webmanifest", "icon-192.png", "icon-512.png"]
sw = f"""// Service worker: keeps a copy of the site for offline use. Network first, so updates arrive when online.
const V = {json.dumps('kn-' + ver)};
const FILES = {json.dumps(cache)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {{ if (res.ok) {{ const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }} return res; }})
    .catch(() => caches.match(r, {{ ignoreSearch: true }}).then(m => m || caches.match('./'))));
}});
"""
(root / "sw.js").write_text(sw, encoding="utf-8")
print("pwa:", root, len(cache), "files cached")
