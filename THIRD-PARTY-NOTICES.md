# Third-party code and fonts bundled into the pages

Every built page (`index.html`, `guides/*/index.html`, `engine/template.html`) includes:

| Component | Version | Licence | Source |
|---|---|---|---|
| three.js (only the classes the 3D map uses) | r187 (npm `three` 0.187.0) | MIT, Copyright 2010-2026 three.js authors | https://github.com/mrdoob/three.js |
| Manrope font (variable, Latin + Latin Extended) | via npm `@fontsource-variable/manrope` | SIL Open Font License 1.1, Copyright 2019 The Manrope Project Authors (`src/fonts/OFL-Manrope.txt`) | https://github.com/googlefonts/manrope |

Build tools (Vite, vite-plugin-singlefile, TypeScript, Playwright) are used only to build and test, and are not part of the pages.

Since 9.4.0 the pages also include **ts-fsrs** 6 (MIT, Copyright (c) 2026 Open Spaced Repetition, https://github.com/open-spaced-repetition/ts-fsrs), the FSRS scheduler used by Interview practice.
