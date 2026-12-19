# Run the Knowledge Nebula on your own PC

Everything is plain HTML plus a few Python scripts. You don't need a web server, a database or any packages to look at it. You only need Python to rebuild it after you change the content.

## 1. Just open it (no install)

1. Unzip `knowledge-nebula.zip` somewhere, for example `C:\Users\you\knowledge-nebula`.
2. Double-click `index.html`. The Nebula opens in your browser. Click a star to open that guide, or open these files directly:
   - `guides/sap/index.html`
   - `guides/python/index.html`
   - `guides/mysql/index.html`

Everything works offline, including the 3D map: the 3D library and the font are inside each page.

**Your progress** (interview schedule, practice ledger, visited topics, corrections) is kept by your browser for that exact file. To move it to another copy, browser or PC: open **Settings › Save backup file**, then in the other copy **Settings › Restore from file**.

**Install as an app:** on the GitHub Pages site, Chrome or Edge offer *Install* in the address bar (on a phone: *Add to Home screen*). The installed app opens without internet and updates itself when you are online. This needs GitHub Pages turned on for the repository (Settings › Pages › branch `main`, folder `/`).

## 2. Open the code in VS Code

1. Install [Python 3](https://www.python.org/downloads/). On Windows, tick **Add python.exe to PATH**.
2. Install [VS Code](https://code.visualstudio.com/) and its Python extension.
3. Use **File › Open Folder…** and choose the `knowledge-nebula` folder.
4. Open the terminal (**Terminal › New Terminal**) and run:

```
python tools/build.py          # rebuild and check every guide
python tools/build.py --guide mysql   # rebuild only one guide
python tools/nebula.py         # rebuild the Nebula home page
```

On macOS or Linux, type `python3` instead of `python`.

`build.py` stops with a clear message if anything lacks a source, uses an unknown source or validity tag, or has a connection without a type. That check is how the guides stay accurate.

5. Optional: serve the site locally, so it behaves like the published version:

```
python -m http.server 8000
```

Then open http://localhost:8000 in your browser. Press Ctrl+C in the terminal to stop the server.

## 3. What is where

| Path | What it is | Edit it? |
|---|---|---|
| `engine/template.html` | The whole app: 3D map, flat map, Explore, Process, Learn and Interview modes, topic pages (HTML, CSS and JavaScript in one file) | Yes, to change how it looks or works |
| `guides/<name>/data/*.json` | Each guide's content: topics, sources, connections, journeys, quiz | Yes, to change content |
| `guides/<name>/index.html` | Generated page (template + JSON) | No, it's rebuilt by `build.py` |
| `nebula/bridges.json` | Links between guides (none yet) | Only with a source |
| `tools/build.py` | Builds and checks the guides | Rarely |
| `tools/nebula.py` | Builds the home page from all guides | Rarely |
| `tools/pdf_html.py`, `tools/make_pdf.cjs` | PDF export (needs Node.js and Playwright) | Optional |
| `guides/mysql/practice/shop.sql` | The MySQL guide's sample tables | Run it in MySQL to practise |

## 4. Practise the MySQL examples in your own MySQL

```
mysql -u root -p
mysql> SOURCE C:/Users/you/knowledge-nebula/guides/mysql/practice/shop.sql
mysql> SELECT * FROM person;
```

Use forward slashes in the path, even on Windows. This creates a separate database called `practice_shop` and leaves your class databases alone.

## 5. Add a new subject (a new galaxy)

1. Create `guides/<subject>/data/<subject>-knowledge-graph.json`. Copy the structure of `guides/mysql/data/mysql-knowledge-graph.json`, which is the smallest guide.
2. Run `python tools/build.py --guide <subject>`, then `python tools/nebula.py`.
3. The new galaxy appears in the Nebula automatically.
