// Pure helpers shared by the engine and the unit tests (tests/unit). No DOM, no state.

/** Escape text for HTML: every data string goes through this before innerHTML. */
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** Simulator formula functions (same set as tools/build.py eval_expr). */
export const XF={min:Math.min,max:Math.max,abs:Math.abs,round:x=>Math.round(x*100)/100};

/** Split a T-code cell on ' / ' or commas, keeping the separators (V/08 and /IWFND/... stay whole). */
export const tcSplit=x=>String(x||'').split(/(\s+\/\s+|\s*,\s*)/);

/** Evaluate a simulator formula: numbers, names, + - * /, brackets, comparisons, min/max/abs/round. Throws on anything else. */
export function evalX(src,V){const t=String(src).match(/\d+(?:\.\d+)?|[A-Za-z_]\w*|<=|>=|==|[-+*\/(),<>]/g)||[];let i=0;const pk=()=>t[i],nx=()=>t[i++];
 const prim=()=>{const x=nx();if(x==='('){const v=cmp();nx();return v}if(x==='-')return -prim();if(x===undefined)throw Error('end');if(/^\d/.test(x))return +x;if(XF[x]&&pk()==='('){nx();const a=[cmp()];while(pk()===','){nx();a.push(cmp())}nx();return XF[x](...a)}if(x in V)return +V[x];throw Error('unknown '+x)};
 const mul=()=>{let v=prim();while(pk()==='*'||pk()==='/'){const o=nx(),r=prim();v=o==='*'?v*r:v/r}return v};
 const add=()=>{let v=mul();while(pk()==='+'||pk()==='-'){const o=nx(),r=mul();v=o==='+'?v+r:v-r}return v};
 const cmp=()=>{let v=add();while(['<','>','<=','>=','=='].includes(pk())){const o=nx(),r=add();v=+(o==='<'?v<r:o==='>'?v>r:o==='<='?v<=r:o==='>='?v>=r:v===r)}return v};
 const v=cmp();if(i<t.length)throw Error('extra');return v}

/** Read the guide data from the page: plain JSON, or "gz:" + base64 of gzipped JSON (tools/build.py pack()). */
export async function readKG(text) {
  text = String(text).trim();
  if (!text.startsWith('gz:')) return JSON.parse(text);
  const bin = Uint8Array.from(atob(text.slice(3)), (c) => c.charCodeAt(0));
  const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text());
}
