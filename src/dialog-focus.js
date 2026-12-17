// Keyboard focus for the page's dialogs (div[role=dialog] shown with class "show"):
// on open, focus moves into the dialog; Tab and Shift+Tab stay inside the top dialog;
// on close, focus goes back to the control that opened it.
const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
const visible = (e) => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
export const focusables = (root) => [...root.querySelectorAll(FOCUSABLE)].filter(visible);
const stack = []; // open dialogs, last = top
let lastOutside = null; // the engine often focuses inside a dialog before we hear it opened

function opened(d) {
  if (stack.some((s) => s.d === d)) return;
  const a = document.activeElement;
  stack.push({ d, back: a && !d.contains(a) && a !== document.body ? a : lastOutside });
  requestAnimationFrame(() => {
    if (d.contains(document.activeElement)) return; // the page already focused something inside (e.g. a search box)
    const f = focusables(d), first = f.find((e) => !e.classList.contains('pclose')) || f[0];
    (first || d).focus({ preventScroll: true });
  });
}
function closed(d) {
  const i = stack.findIndex((s) => s.d === d); if (i < 0) return;
  const [{ back }] = stack.splice(i, 1);
  if (back && back.isConnected && visible(back) && (!document.activeElement || document.activeElement === document.body || d.contains(document.activeElement))) back.focus({ preventScroll: true });
}
export function initDialogFocus(root = document) {
  const ds = [...root.querySelectorAll('[role=dialog]')];
  document.addEventListener('focusin', (e) => { if (!ds.some((d) => d.contains(e.target))) lastOutside = e.target; }, true);
  ds.forEach((d) => { if (!d.hasAttribute('tabindex')) d.tabIndex = -1; });
  const mo = new MutationObserver((ms) => ms.forEach((m) => { const d = m.target; (d.classList.contains('show') ? opened : closed)(d); }));
  ds.forEach((d) => mo.observe(d, { attributes: true, attributeFilter: ['class'] }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !stack.length) return;
    const d = stack[stack.length - 1].d, f = focusables(d); if (!f.length) { e.preventDefault(); d.focus(); return; }
    const a = document.activeElement, i = f.indexOf(a);
    if (e.shiftKey && (i <= 0 || !d.contains(a))) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === f.length - 1 || !d.contains(a))) { e.preventDefault(); f[0].focus(); }
  }, true);
}
