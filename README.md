# The Knowledge Nebula

Independent, sourced study guides, each shown as its own galaxy: an interactive 3D map with Explore, Process, Learn and Interview practice modes, a flat-map fallback and a printable PDF. The Nebula home page joins the galaxies in one 3D space, with bridges only where a source confirms a real link between subjects.

Map engine 5.0 adds a fly-through camera (Overview, Chase or First person), lit routes with a travelling signal, drifting stars, area clouds and glow, brighter stars for topics you have visited (saved only in your browser), a small guide star that reacts to what you do, and optional sounds. Settings has Fast mode, a 30/60 fps cap and a Space effects switch that follows your device's reduced-motion setting.

**Open it:** https://vuhasrith.github.io/knowledge-nebula/

| Galaxy | Status | Folder |
|---|---|---|
| ERP Knowledge Atlas (SAP S/4HANA) | Live (9.1.0) | [guides/sap](guides/sap/) |
| Python | Live (1.1.0) | [guides/python](guides/python/) |
| MySQL | Live (1.0.0) | [guides/mysql](guides/mysql/) |

**Run it on your own PC:** see [RUN-ON-YOUR-PC.md](RUN-ON-YOUR-PC.md).

**Works offline:** each page is one self-contained file. The 3D library (three.js r187) and the Manrope font are built in, so nothing loads from the internet. Licences: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## Accuracy rules (every guide)

- Every fact, T-code, configuration step, table and question has a numbered source, a validity tag and a confidence level. Text is paraphrased, never copied.
- Nothing is invented: if something can't be verified it is left out or shown as a placeholder and listed in the guide's `GAP-REPORT.md`.
- `python3 tools/build.py` stops if anything lacks a source, uses an unknown source or validity tag, or has a connection without a type.

## Layout

- `guides/mysql/practice/shop.sql` — the MySQL guide's sample tables, to type along in your own MySQL

- `index.html` — the Nebula home page
- `src/` — engine source: `index.html` (page skeleton), `styles.css`, `engine.js`, `main.ts`, `types/guide.d.ts` (generated from the schema with `npm run types`)
- `engine/template.html` — BUILT from `src/` by `npm run engine` (Vite + vite-plugin-singlefile, one self-contained file); don't edit it by hand. It is the shared 3D engine; each guide sets its labels, colours and layout in its data (`meta.ui`, `meta.centre`, cluster `color`, `pos`, `hub`)
- `guides/<name>/data/*.json` — a guide's content; `guides/<name>/index.html` is generated
- `nebula/bridges.json` — links between guides. A bridge needs both topics to teach the shared subject and a source; none yet
- `tools/nebula.py` — builds the Nebula home page from every guide and the bridges; stops on unknown topics or sources
- `schema/guide.schema.json` — JSON Schema (2020-12) for guide data; `tools/build.py` checks it (needs `pip install jsonschema`)
- `tools/build.py` — builds and checks every guide (`--guide sap` for one, `--check` to verify)
- `tests/` — `npm test` (Playwright page tests), `python3 -m pytest tests/py` (the build refuses bad data), `npm run baseline` (page sizes and load time). GitHub Actions runs them on every push

## Working on the code

```
npm ci                 # once
npm run engine         # src/ → engine/template.html
npm run build          # every guide + the Nebula home
npm test               # page tests
```
- `tools/pdf_html.py` + `tools/make_pdf.cjs` — PDF export: `python3 tools/pdf_html.py guides/sap/data/sap-knowledge-graph.json build/sap.html && node tools/make_pdf.cjs build/sap.html guides/sap/sap-knowledge-graph.pdf`

## Licences

Content: CC BY 4.0 (`LICENSE`). Code: MIT (`LICENSE-CODE`). Not official SAP or Python documentation; not affiliated with SAP SE, the Python Software Foundation or Oracle (MySQL is a trademark of Oracle). Product names are trademarks of their owners.
