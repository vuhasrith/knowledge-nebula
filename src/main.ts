// Entry point. Vite bundles this, the styles, the font, three.js and the engine into one HTML file
// (engine/template.html); tools/build.py then puts each guide's data in it.
// Guide data types: src/types/guide.d.ts (generated from schema/guide.schema.json by `npm run types`).
import './fonts.css';
import './styles.css';
import { initDialogFocus } from './dialog-focus.js';
import './engine.js';
initDialogFocus();
