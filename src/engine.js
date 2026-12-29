import { T as THREE_LITE } from './three-lite.js';
import { esc, XF, tcSplit, evalX, readKG } from './lib/core.js';
import * as SRS from './lib/srs.js';
import * as LG from './lib/ledger.js';
import * as CHL from './lib/challenge.js';
import * as BK from './lib/backup.js';
import * as DM from './lib/datamodel.js';
import * as OD from './lib/orgdesign.js';
import * as TW from './lib/twin.js';
import * as RC from './lib/recall.js';
import * as CL from './lib/caselab.js';
import * as MS from './lib/mastery.js';
import * as EX from './lib/exam.js';
import * as PM from './lib/procmap.js';
import * as MM from './lib/mindmap.js';
import * as PJL from './lib/project.js';
import * as SPL from './lib/plan.js';
import * as CZ from './lib/close.js';
// Knowledge Nebula engine (moved out of engine/template.html in 9.1.0). Runs once per page.
{
const KG=await readKG(document.getElementById('kg').textContent);
{const n=KG.meta.ui&&KG.meta.ui.notice,e=document.getElementById('ntc');if(n&&e){e.textContent=' · '+n;e.hidden=false}}
/* carry saved progress over when a guide is renamed (meta.ui.oldTitles) */
((KG.meta.ui&&KG.meta.ui.oldTitles)||[]).forEach(o=>['kn-woke:','kn-fix:'].forEach(p=>{try{const v=localStorage.getItem(p+o);if(v&&!localStorage.getItem(p+document.title))localStorage.setItem(p+document.title,v)}catch(e){}}));
const $=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
const codeify=h=>h.replace(/`([^`<>\n]{1,80})`/g,'<code>$1</code>');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const U=Object.assign({title:'Knowledge Graph',subject:'this subject',lensA:'Working in it',lensB:'Switching into it',tier1:'confirmed by the official documentation',tier2:'other learning sources or study notes',sampleTag:'Version',changeTitle:'What changed',changeA:'Before',changeB:'Now',cfgNote:'Set-up steps in a sensible build order, each with its source number.',cfgPrefix:'',runTitle:'Tools and commands',colCode:'Command',colApp:'App',appsTitle:'More apps for this topic',appsNote:'',codeQ:'Which command?',codeKind:'Command questions'},KG.meta.ui||{});
KG.clusters.forEach(c=>{if(c.color)document.documentElement.style.setProperty('--c-'+c.id,`light-dark(${c.color[0]},${c.color[1]})`)});
const byId={};KG.nodes.forEach(n=>byId[n.id]=n);
const clById={};KG.clusters.forEach(c=>clById[c.id]=c);
// ---- 6.0 data: T-code cards, scenarios (scenario steps also play as hidden journeys)
const TC=KG.tcodes||{},SCN=KG.scenarios||[],SFL=[];const ECCM=KG.eccmap||{};
const ECCK={same:['Same in ECC 6.0','#2fb383'],changed:['Changed in S/4HANA','#e0b000'],replaced:['Replaced in S/4HANA','#ff7a7a'],new:['New in S/4HANA','#6aa1ff'],unknown:['ECC history not sourced yet','#a3b1c2']};
function eccBadge(k){const x=ECCK[k]||ECCK.unknown;return `<span class="eccb" style="--ec:${x[1]}">${esc(x[0])}</span>`}
function eccFrom(k){return Object.entries(ECCM).filter(([o,e])=>e.to.includes(k)).map(([o])=>o)}
function eccHTML(k){const e=TC[k]&&TC[k].ecc,fr=eccFrom(k);if(!e&&!fr.length)return'';let h='<h3>What is different in S/4HANA</h3>';
 if(e)h+=`<p>${eccBadge(e.k)} ${esc(e.t)}${e.s&&e.s.length?fn(e.s):''}</p>`+(e.by&&e.by.length?`<p>In S/4HANA: ${e.by.map(x=>tcLink(x)).join(' ')}</p>`:'');
 if(fr.length)h+=`<p>Older ECC codes that lead here: ${fr.map(o=>`<button class="tc" data-tc="${esc(o)}">${esc(o)}</button>`).join(' ')}</p>`;return h}
function oldCardHTML(k){const e=ECCM[k];fresh();return `<h2 id="tcdt"><code>${esc(k)}</code>Old ECC T-code</h2><h3>In S/4HANA</h3><p>${eccBadge(e.k||'replaced')} ${esc(e.t)}${fn(e.s)}</p>${e.to.length?`<h3>Use in S/4HANA</h3><div class="rel">${e.to.map(x=>(TC[x]||CAT[x]||CATA[x])?`<button class="tc" data-tc="${esc(x)}">${esc(x)}${TC[x]?' · '+esc(TC[x].t):CAT[x]?' · '+esc(CAT[x].n):''}</button>`:`<code>${esc(x)}</code>`).join('')}</div>`:''}<h3>Sources</h3>${srcHTML('tsrc-')}`}
const CATD=KG.catalog||null,CAT={},CATF={},CATA=CATD?CATD.apps:{};
if(CATD){CATD.rows.forEach(r=>CAT[r[0]]={n:r[1],c:r[2]});Object.entries(CATA).forEach(([f,a])=>a[1].forEach(k=>(CATF[k]=CATF[k]||[]).push(f)))}
const compOf=i=>CATD?CATD.comps[i]:['',''];const catMatch=(ci,ps)=>{const c=compOf(ci)[0];return ps.some(p=>c===p||c.startsWith(p+'-'))};
const catCount=id=>{const t=(byId[id]||{}).topic||{};return t.cat&&CATD?CATD.rows.filter(r=>catMatch(r[2],t.cat)).length:0};
function fioriChips(k){return (CATF[k]||[]).map(f=>`<button class="mini fa" data-app="${esc(f)}" title="${esc(CATA[f][0])}"><b>${esc(f)}</b> ${esc(CATA[f][0])}</button>`).join(' ')}
function catHTML(k){if(!CATD)return'';const r=CAT[k],fa=CATF[k]||[];if(!r&&!fa.length)return'';let h='<h3>In SAP Fiori</h3><table class="chg catt"><tbody>';
 if(r)h+=`<tr><th>Launchpad</th><td>${esc(r.n)}</td></tr><tr><th>Module</th><td>${esc(compOf(r.c)[0])} · ${esc(compOf(r.c)[1])}</td></tr>`;
 h+=`<tr><th>Fiori apps</th><td>${fa.length?fioriChips(k):'SAP lists no separate Fiori app for it; the classic screen runs in the launchpad.'}</td></tr></tbody></table><p class="note">Source: SAP Fiori apps reference library, ${esc(CATD.rel)}${fn([CATD.src])}</p>`;return h}
const amt=v=>v==null||v===''||v===0&&false?'':Number(v).toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:0});
SCN.forEach(s=>{const st=(s.steps||[]).filter(x=>x.node&&byId[x.node]);if(st.length<2)return;
 SFL.push({id:'sc-'+s.id,title:s.title,description:s.situation,steps:st.map(x=>({node:x.node,title:x.t,what:x.what,doc:x.tc?x.tc:'',s:s.s,post:(x.je!=null&&s.je&&s.je[x.je]?s.je[x.je].lines.map(l=>({dr:l[1]?l[0]+' '+amt(l[1]):'',cr:l[2]?l[0]+' '+amt(l[2]):'',s:[]})):[])}))})});
let lens='working',sel=null,journey=null,jstep=0,tab='u';
try{lens=localStorage.getItem('sapkg-lens')||'working'}catch(e){}
const SET={q:'auto',m:'system',l:'near',v:'3d',cam:'overview',fast:'off',fx:'system',fps:'60',snd:'off',bud:'on'};
try{Object.assign(SET,JSON.parse(localStorage.getItem('sapkg-set')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem('sapkg-set',JSON.stringify(SET))}catch(e){}};
const still=()=>SET.m==='reduced'||(SET.m==='system'&&reduce.matches);
const fxOff=()=>SET.fx==='reduced'||(SET.fx==='system'&&reduce.matches);
// ---- visited ("woken") topics, saved on this device per guide
let MHEAT=false;try{MHEAT=localStorage.getItem('kn-heat:'+document.title)==='1'}catch(e){}
const HEATC=['#4a5260','#3d6f99','#3f9bd1','#62cbe6','#bdf3ff'];/* mastery levels 0-4 on the map */
const WKEY='kn-woke:'+document.title;let WOKE=new Set();
try{WOKE=new Set(JSON.parse(localStorage.getItem(WKEY)||'[]'))}catch(e){}
const wsave=()=>{try{localStorage.setItem(WKEY,JSON.stringify([...WOKE]))}catch(e){}};
// ---- sound: short tones made with WebAudio, off by default
let AC=null;
function tone(kind){if(SET.snd==='off')return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const S={chime:{w:'sine',f:[880,1320],d:.55,g:.07},soft:{w:'triangle',f:[523.25,659.25],d:.4,g:.08},blip:{w:'square',f:[660,990],d:.12,g:.025}}[SET.snd];if(!S)return;
 const seq={arrive:[0,1],good:[0,1,1],bad:[1,0],done:[0,1,0,1,1]}[kind]||[0],k=kind==='bad'?.75:1,t0=AC.currentTime+.01;
 seq.forEach((x,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=t0+i*.11;o.type=S.w;o.frequency.value=S.f[x]*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(S.g,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+S.d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+S.d+.05)})}catch(e){}}
// ---- guide star: reacts to what you do; it never writes answers
const BUD={el:null,t:null,st:null};
function budInit(){const el=document.getElementById('bud');BUD.el=el;const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12.5:27;pts.push((32+Math.cos(a)*r).toFixed(1)+' '+(35+Math.sin(a)*r).toFixed(1))}
 el.querySelector('.st').setAttribute('d','M'+pts.join(' L')+' Z');budShow()}
function budShow(){document.body.classList.toggle('bud',SET.bud!=='off')}
const MOUTH={idle:'M27 40 Q32 44 37 40',look:'M28 41 Q32 43 36 41',listen:'M29 40 Q32 43 35 40 Q32 41 29 40',happy:'M25 39 Q32 47 39 39',sad:'M27 43 Q32 38 37 43',wow:'M29 41 Q32 47 35 41 Q32 37 29 41'};
function bud(state,text,ms){if(!BUD.el)return;const el=BUD.el;el.className='';void el.offsetWidth;el.classList.add(state);el.querySelector('.mo').setAttribute('d',MOUTH[state]||MOUTH.idle);
 const bb=el.querySelector('.bb');if(text){bb.textContent=text;el.classList.add('say')}clearTimeout(BUD.t);
 if(state!=='listen')BUD.t=setTimeout(()=>{el.className='';el.querySelector('.mo').setAttribute('d',MOUTH.idle)},ms||2600)}
function wake(id){if(WOKE.has(id))return;WOKE.add(id);wsave();if(V3)V3.wake(id,true);const n=byId[id],cl=clById[n.cluster];
 const all=KG.nodes.filter(x=>x.cluster===n.cluster),k=all.filter(x=>WOKE.has(x.id)).length;
 if(all.length>1&&k===all.length){bud('wow',`You have visited every ${U.itemWord?U.itemWord.replace(/s$/,''):'topic'} in ${cl?cl.title:'this area'}!`,4200);tone('done')}
 else bud('look',`${WOKE.size} of ${KG.nodes.length} visited`,1800)}
let V3=null,V3on=false;
const say=t=>{const l=$('live');l.textContent='';setTimeout(()=>l.textContent=t,30)};
const cc=cl=>`var(--c-${cl})`;

// ---- layout: clusters and nodes
const PORT=matchMedia('(max-width:820px) and (orientation:portrait)').matches;
const CPOS=(()=>{const L=KG.clusters.filter(c=>!c.ghost),m={};if(PORT){const o=L.slice().sort((a,b)=>(a.port??99)-(b.port??99));o.forEach((c,i)=>{m[c.id]=[300+(i%2)*600,330+Math.floor(i/2)*640]})}else L.forEach((c,i)=>{m[c.id]=c.pos||[260+(i%4)*495,300+Math.floor(i/4)*560]});return m})();
const HUB={};KG.clusters.forEach(c=>{if(c.hub)HUB[c.id]=c.hub});
const pos={},crad={};
const LIVE=KG.clusters.filter(c=>!c.ghost);
LIVE.forEach((c,ci)=>{const [cx,cy]=CPOS[c.id]||[820+ci*80,1300];
 const ms=KG.nodes.filter(n=>n.cluster===c.id);if(!ms.length){crad[c.id]=110;return}
 const hub=ms.find(n=>n.id===HUB[c.id])||ms[0];const rest=ms.filter(n=>n!==hub);
 const R=rest.length<=3?140:rest.length<=6?150:rest.length<=8?175:195;pos[hub.id]={x:cx,y:cy};
 rest.forEach((n,i)=>{const a=-Math.PI/2+(rest.length===4?Math.PI/4:0)+i*2*Math.PI/rest.length;pos[n.id]={x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R*.82}});
 crad[c.id]=R+80});
KG.nodes.forEach((n,i)=>{if(!pos[n.id])pos[n.id]={x:820+Math.cos(i)*500,y:600+Math.sin(i)*400}});

// ---- draw
const gC=$('cls'),gE=$('edges'),gN=$('nodes'),gP=$('parts'),gJ=$('jl'),world=$('world'),svg=$('svg');
gC.innerHTML=LIVE.map(c=>{const [x,y]=CPOS[c.id]||[0,0],r=crad[c.id];
 return `<g class="cl${c.ghost?' ghost':''}" data-cl="${esc(c.id)}" style="--cc:${cc(c.id)}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y-r-12}" text-anchor="middle">${esc(c.title)}</text>${c.ghost?`<text class="gsub" x="${x}" y="${y+5}" text-anchor="middle">Coming in ${esc(c.ghost)}</text>`:''}</g>`}).join('');
const deg={};KG.edges.forEach(e=>{deg[e.from]=(deg[e.from]||0)+1;deg[e.to]=(deg[e.to]||0)+1});
gE.innerHTML=KG.edges.map((e,i)=>{const a=pos[e.from],b=pos[e.to];const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
 return `<line class="ehit" data-i="${i}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"><title>${esc(byId[e.from].title)} → ${esc(byId[e.to].title)}: ${esc(e.label)}</title></line><line class="edge" data-i="${i}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><text class="elabel" data-i="${i}" x="${mx}" y="${my-4}" text-anchor="middle">${esc(e.label)}</text>`}).join('');
const rOf=n=>Object.values(HUB).includes(n.id)?24:13+Math.min(deg[n.id]||0,6);
gN.innerHTML=KG.nodes.map(n=>{const p=pos[n.id],r=rOf(n);
 return `<g class="node${Object.values(HUB).includes(n.id)?' hub':''}" tabindex="0" role="button" aria-label="${esc(n.title)}" data-id="${esc(n.id)}" style="--cc:${cc(n.cluster)}" transform="translate(${p.x},${p.y})"><circle class="halo" r="${r+7}"/><circle class="dot" r="${r}"/><text y="${r+5}" text-anchor="middle">${esc(n.short||n.title)}</text></g>`}).join('');
{const gh=KG.clusters.filter(c=>c.ghost);$('lgNext').innerHTML=gh.length?'<b>Coming next:</b> '+gh.map(c=>esc(c.title)+' ('+esc(c.ghost)+')').join(', '):'';if(!gh.length)$('lgNext').style.display='none'}
$('lgCl').innerHTML=KG.clusters.filter(c=>!c.ghost).map(c=>`<span><i style="background:${cc(c.id)}"></i>${esc(c.title)}</span>`).join('');
if(U.home){const h=$('homeb');h.href=U.home;h.textContent='← '+(U.homeText||'Home');h.setAttribute('aria-label','Back to the '+(U.homeText||'home page'));h.hidden=false}
if(U.noLens)document.querySelector('.seg[aria-label=Lens]').style.display='none';
if(!KG.flows.length)$('hint').textContent=KG.clusters.some(c=>c.link)?'Tap a galaxy name to fly into that guide, or tap a star to open one of its areas. Drag to turn, pinch or scroll to zoom.':'Drag to turn the map, pinch or scroll to zoom, and tap a star to open it.';
$('lw').textContent=U.lensA;$('ls').textContent=U.lensB;$('lgT1').textContent=U.tier1;$('lgT2').textContent=U.tier2;$('lgTag').textContent=U.sampleTag;
$('jlbody').innerHTML=KG.flows.map(f=>`<button data-flow="${esc(f.id)}"><b>${esc(f.title)}</b><span>${esc(f.description)}</span><small>${f.steps.length} steps</small></button>`).join('');
$('nodelist').innerHTML=KG.nodes.map(n=>`<option value="${esc(n.title)}"></option>`).join('');
$('ver').textContent=`Version ${KG.meta.guideVersion||KG.meta.appVersion} · ${KG.nodes.length} topics${KG.flows.length?` · ${KG.flows.length} journeys`:''} · updated ${(KG.meta.changelog[0]||{}).date||KG.meta.lastUpdated}`;

// ---- view
let view={x:0,y:0,k:1};
const apply=()=>{world.setAttribute('transform',`translate(${view.x},${view.y}) scale(${view.k})`);svg.classList.toggle('z1',view.k>=.45);svg.classList.toggle('z2',view.k>=.7);svg.classList.toggle('z3',view.k>=1.25);svg.style.setProperty('--ks',Math.max(1,1/view.k).toFixed(3))};
const panelW=()=>{const r=svg.getBoundingClientRect();if(r.width<=820)return 0;return $('panel').classList.contains('open')?580:$('jcard').classList.contains('show')?450:0};
function fitBox(minx,miny,maxx,maxy,max=1.8){const r=svg.getBoundingClientRect();
 const top=document.querySelector('header').offsetHeight+16,bot=$('jcard').classList.contains('show')&&r.width<=820?$('jcard').offsetHeight+30:70;
 const W=r.width-panelW(),H=Math.max(120,r.height-top-bot);const k=Math.min(W/(maxx-minx),H/(maxy-miny),max);
 view={k,x:(W-(maxx-minx)*k)/2-minx*k,y:top+(H-(maxy-miny)*k)/2-miny*k};apply()}
function fitAll(){if(V3on){V3.home();return}const live=LIVE;
 let a=[1e9,1e9,-1e9,-1e9];live.forEach(c=>{const [x,y]=CPOS[c.id],r=crad[c.id];a=[Math.min(a[0],x-r),Math.min(a[1],y-r-44),Math.max(a[2],x+r),Math.max(a[3],y+r)]});
 if(PORT){const r=svg.getBoundingClientRect(),top=document.querySelector('header').offsetHeight+8,pad=70,k=Math.min((r.width-8)/(a[2]-a[0]+2*pad),1.8);view={k,x:(r.width-(a[2]-a[0])*k)/2-a[0]*k,y:top-a[1]*k};apply();return}
 fitBox(...a)}
function fitNodes(ids,max,to){if(V3on){V3.focus(ids,to);return}let a=[1e9,1e9,-1e9,-1e9];ids.forEach(id=>{const p=pos[id];a=[Math.min(a[0],p.x-110),Math.min(a[1],p.y-60),Math.max(a[2],p.x+110),Math.max(a[3],p.y+70)]});fitBox(...a,max)}
function fitCluster(id){if(V3on){V3.focus(KG.nodes.filter(n=>n.cluster===id).map(n=>n.id));return}const [x,y]=CPOS[id],r=crad[id];fitBox(x-r,y-r-44,x+r,y+r,2)}
function zoomAt(f,cx,cy){const k=Math.max(.25,Math.min(4,view.k*f)),s=k/view.k;view.x=cx-(cx-view.x)*s;view.y=cy-(cy-view.y)*s;view.k=k;apply()}
const ro=new ResizeObserver(()=>{if(V3)V3.resize();if(journey)fitNodes(journey.steps.map(s=>s.node),1.4);else if(!sel)fitAll()});ro.observe(svg);

// ---- pan, pinch, tap
const stage=$('stage'),ptrs=new Map();let last=null,moved=0,pinch=null;
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;last={x:e.clientX,y:e.clientY};
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}});
stage.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const r=svg.getBoundingClientRect();zoomAt(d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch.d=d;moved=99;return}
 const dx=e.clientX-last.x,dy=e.clientY-last.y;moved+=Math.abs(dx)+Math.abs(dy);if(moved>5){stage.classList.add('drag');view.x+=dx;view.y+=dy;apply()}last={x:e.clientX,y:e.clientY}});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;stage.classList.remove('drag');
 if(moved<=5&&e.type==='pointerup'){const t=document.elementFromPoint(e.clientX,e.clientY);const g=t&&t.closest&&t.closest('.node');
  if(g){openTopic(g.dataset.id);return}const eh=t&&t.closest&&t.closest('.ehit');if(eh&&!journey){openEdge(+eh.dataset.i);return}const c=t&&t.closest&&t.closest('.cl:not(.ghost)');if(c&&!journey){fitCluster(c.dataset.cl)}}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)},{passive:false});
gN.addEventListener('keydown',e=>{const g=e.target.closest('.node');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openTopic(g.dataset.id)}});
$('zin').onclick=()=>{if(V3on){V3.zoom(.8);return}const r=svg.getBoundingClientRect();zoomAt(1.25,(r.width-panelW())/2,r.height/2)};
$('zout').onclick=()=>{if(V3on){V3.zoom(1.25);return}const r=svg.getBoundingClientRect();zoomAt(.8,(r.width-panelW())/2,r.height/2)};
$('zfit').onclick=fitAll;

// ---- highlight
function highlight(){const on=new Set(),eon=new Set();
 if(journey){const st=journey.steps;on.add(st[jstep].node);if(jstep>0)on.add(st[jstep-1].node);st.forEach(s=>on.add(s.node))}
 else if(sel){on.add(sel);KG.edges.forEach((e,j)=>{if(e.from===sel||e.to===sel){eon.add(j);on.add(e.from);on.add(e.to)}})}
 const any=on.size>0;
 gN.querySelectorAll('.node').forEach(g=>{const id=g.dataset.id;g.classList.toggle('dim',any&&!on.has(id));g.classList.toggle('sel',journey?id===journey.steps[jstep].node:id===sel)});
 gE.querySelectorAll('.edge,.elabel').forEach(el=>{const j=+el.dataset.i;el.classList.toggle('on',eon.has(j));el.classList.toggle('dim',any&&!eon.has(j))});
 gC.querySelectorAll('.cl').forEach(g=>g.classList.toggle('dim',any));
 if(V3)V3.hl(on,eon,journey?journey.steps[jstep].node:sel)}

// ---- footnotes
let fnMap,fnList;
const fresh=()=>{fnMap=new Map();fnList=[]};
function fn(keys,conf){if(!keys||!keys.length)return'';const ns=keys.filter(k=>KG.sources[k]).map(k=>{if(!fnMap.has(k)){fnList.push(k);fnMap.set(k,fnList.length)}return fnMap.get(k)});
 const c=conf||(keys.some(k=>KG.sources[k]&&KG.sources[k].tier===1)?'high':'medium');
 const unv=keys.some(k=>KG.sources[k]&&KG.sources[k].tier>=5)?'<span class="unv" title="All or part of this is written from Claude\'s own SAP knowledge. Not yet checked against an SAP source: check it in your system, or suggest a correction.">unverified</span>':'';
 return unv+`<sup class="fn ${c==='high'?'high':'medium'}" data-fn="${ns.join(',')}" title="${esc(c==='high'?U.tier1:U.tier2)}">${ns.join(',')}</sup>`}
const chips=v=>v&&v.length?`<span class="chips">${v.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</span>`:'';
function srcHTML(pf){pf=pf||'src-';return `<ol class="srcs">${fnList.map((k,i)=>{const s=KG.sources[k];const t=s.tier==='user'?'your notes':s.tier===4?'Tier 4 · opinion':`Tier ${s.tier}`;
 return `<li id="${pf}${i+1}"><span class="n">${i+1}</span><span>${s.url?`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`:esc(s.label)} · <span class="tier">${esc(t)}</span>${s.gone?` · <span class="tier">page no longer online (found ${esc(s.gone)})</span>`:''}</span></li>`}).join('')}</ol>`}

// ---- topic page
const scOf=n=>SCN.filter(s=>s.node===n.id||(s.nodes||[]).includes(n.id));
function tcLink(x){return tcSplit(x).map(p=>{const k=p.trim();if(!k)return '';if(/^[\/,]$/.test(k))return esc(p);return (TC[k]||CAT[k]||CATA[k]||ECCM[k])?`<button class="tc" data-tc="${esc(k)}" aria-label="What ${esc(k)} does, how and why">${esc(k)}</button>`:`<code>${esc(k)}</code>`}).join('')}
function jeHTML(j){const d=j.lines.reduce((a,l)=>a+(+l[1]||0),0),c=j.lines.reduce((a,l)=>a+(+l[2]||0),0);
 return `<div class="je"><div class="jw">${esc(j.when)}</div><table><thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead><tbody>${j.lines.map(l=>`<tr><td class="${l[2]&&!l[1]?'cr':''}">${l[2]&&!l[1]?'to ':''}${esc(l[0])}</td><td>${l[1]?amt(l[1]):''}</td><td>${l[2]?amt(l[2]):''}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${amt(d)}</td><td>${amt(c)}</td></tr></tbody></table>${j.note?`<p class="note">${esc(j.note)}</p>`:''}</div>`}
function simHTML(s){const m=s.sim;return `<div class="sim" data-sim="${esc(s.id)}"><h4>Try it: posting simulator</h4><p class="note">${esc(m.note||'Change the numbers and the entries update.')}</p><div class="sin">${m.inputs.map(i=>i.opts?`<label>${esc(i.l)}<select data-k="${esc(i.k)}">${i.opts.map(o=>`<option value="${o[0]}" ${o[0]==i.v?'selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`:`<label>${esc(i.l)}<input type="number" step="any" inputmode="decimal" data-k="${esc(i.k)}" value="${i.v}"></label>`).join('')}</div><div class="sout" aria-live="polite"></div><div class="ivnav simled"><button class="btn" data-post="${esc(s.id)}">Post to my practice ledger</button><button class="btn" data-chal="${esc(s.id)}">Challenge me</button><button class="btn" data-ledopen="1">Open ledger</button><span class="note simledn" aria-live="polite"></span></div></div>`}

function simRun(box){const s=SCN.find(x=>x.id===box.dataset.sim);if(!s)return;const m=s.sim,V={};box.querySelectorAll('[data-k]').forEach(i=>V[i.dataset.k]=+i.value);
 const out=box.querySelector('.sout');try{(m.vars||[]).forEach(v=>V[v[0]]=evalX(v[1],V));const T={};let h='',ok=true;
  m.entries.forEach(e=>{if(e.if&&!evalX(e.if,V))return;const L=e.lines.map(l=>[l[0],l[1]?XF.round(evalX(l[1],V)):0,l[2]?XF.round(evalX(l[2],V)):0]).map(l=>l[1]<0?[l[0],0,-l[1]]:l[2]<0?[l[0],-l[2],0]:l).filter(l=>l[1]||l[2]);if(!L.length){if(e.msg)h+=`<p class="smsg">${esc(e.when)}</p>`;return}
   const d=L.reduce((a,l)=>a+l[1],0),c=L.reduce((a,l)=>a+l[2],0);if(Math.abs(d-c)>.005)ok=false;h+=jeHTML({when:e.when,lines:L});L.forEach(l=>{(T[l[0]]=T[l[0]]||{d:[],c:[]});if(l[1])T[l[0]].d.push(l[1]);if(l[2])T[l[0]].c.push(l[2])})});
  h+=`<div class="bal ${ok?'ok':'no'}">${ok?'✓ Every entry balances: debits equal credits.':'These entries do not balance. Check the numbers.'}</div><div class="tacc">${Object.entries(T).map(([a,x])=>{const b=x.d.reduce((p,q)=>p+q,0)-x.c.reduce((p,q)=>p+q,0);return `<div><b>${esc(a)}</b><div class="tc2"><div>${x.d.map(amt).join('<br>')||'&nbsp;'}</div><div>${x.c.map(amt).join('<br>')||'&nbsp;'}</div></div><div class="bl">${b>=0?'Debit':'Credit'} balance ${amt(Math.abs(XF.round(b)))}</div></div>`}).join('')}</div>`;out.innerHTML=h}catch(err){out.innerHTML='<p class="bal no">Check the numbers.</p>'}}
function tblHTML(name,fl,note){const T=(KG.tables||{})[name];if(!T)return'';const F=new Map(T.f);const L=(fl&&fl.length?fl:T.f.map(x=>x[0]));
 return `<div class="tbl"><div class="tbh"><button class="dmlink" data-dm="${esc(name)}" title="Open in the data model"><code>${esc(name)}</code></button><span>${esc(T.t)}</span>${fn(T.s)}</div>${note?`<p class="tbn">${esc(note)}</p>`:''}<ul class="fld">${L.map(f=>`<li><code>${esc(f)}</code>${esc(F.get(f)||'')}${(T.key||[]).includes(f)?' <i>key</i>':''}</li>`).join('')}</ul></div>`}
function stepTrail(s,st){let h='';if(st.je!=null&&s.je&&s.je[st.je])h+=`<div class="trail"><b>Accounting entry</b>${jeHTML(s.je[st.je])}</div>`;else if(st.nje)h+=`<div class="trail nje"><b>No accounting entry</b> ${esc(st.nje)}</div>`;
 if(st.tb&&st.tb.length)h+=`<div class="trail"><b>Where the data is stored</b>${st.tb.map(r=>tblHTML(r[0],r[1],r[2])).join('')}</div>`;return h}
function scnHTML(s,open){fn(s.s);let h=`<details class="scn" id="scn-${esc(s.id)}" ${open?'open':''}><summary><span class="lv">${esc(s.level||'Scenario')}</span>${esc(s.title)}</summary><p>${esc(s.situation)}${fn(s.s)} ${chips(s.v)}</p>`;
 if(SFL.some(f=>f.id==='sc-'+s.id))h+=`<p><button class="btn" data-play="${esc(s.id)}">▶ Play it on the map</button></p>`;
 h+=`<h4>Steps in the system</h4><ol class="sst">${(s.steps||[]).map(st=>`<li><b>${esc(st.t)}</b> ${st.tc?tcLink(st.tc):''} ${st.node&&byId[st.node]&&st.node!==sel?`<button class="mini" data-go="${esc(st.node)}">${esc(byId[st.node].short||byId[st.node].title)}</button>`:''}<span>${esc(st.what)}</span>${stepTrail(s,st)}</li>`).join('')}</ol>`;
 if(s.je&&s.je.length)h+=`<h4>Journal entries <small>· illustration, amounts in ${esc(s.cur||'INR')}</small></h4>${s.je.map(jeHTML).join('')}`;
 if(s.sim)h+=simHTML(s);
 if(s.changes&&s.changes.length)h+=`<h4>What changes where</h4><table class="chg"><tbody>${s.changes.map(x=>`<tr><th>${esc(x[0])}</th><td>${esc(x[1])}</td></tr>`).join('')}</tbody></table>`;
 if(s.errors&&s.errors.length)h+=`<h4>Common problems and fixes</h4><dl class="err">${s.errors.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>`;
 if(s.interview&&s.interview.length)h+=`<h4>Interview angle</h4><div class="quiz">${s.interview.map(q=>`<details><summary>${esc(q[0])}</summary><div>${esc(q[1])}</div></details>`).join('')}</div>`;
 return h+myFixHTML('scn:'+s.id)+'</details>'}
function cardHTML(k){const c=TC[k];if(!c)return'';fresh();const has=x=>tcSplit(x).map(y=>y.trim()).includes(k);
 const used=KG.nodes.filter(n=>{const t=n.topic||{};return (t.where||[]).some(r=>has(r[1]))||(t.config||[]).some(g=>g.rows.some(r=>has(r[2])))||(t.sap||[]).some(r=>has(r[3]))});
 const sc=SCN.filter(s=>(s.steps||[]).some(st=>has(st.tc)));
 let h=`<h2 id="tcdt"><code>${esc(k)}</code>${esc(c.t)}</h2>${chips(c.v)}<h3>What it does</h3><p>${esc(c.what)}${fn(c.s)}</p>`+catHTML(k)+eccHTML(k);
 h+=`<h3>How you run it</h3>${Array.isArray(c.how)?`<ol class="st2">${c.how.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:`<p>${esc(c.how)}</p>`}<h3>Why the business needs it</h3><p>${esc(c.why)}</p>`;
 h+=`<h3>What it changes</h3><table class="chg"><tbody>${c.changes.map(x=>`<tr><th><span class="ar" style="--ac:${AREA[x[0]]||'#a3b1c2'}">${esc(x[0])}</span></th><td>${esc(x[1])}</td></tr>`).join('')}</tbody></table>`;
 if(c.tb&&c.tb.length)h+=`<h3>Where the data goes</h3><p class="note">Tables this transaction writes or reads, with the technical field names.</p>${c.tb.map(r=>tblHTML(r[0],r[2],r[1])).join('')}`;
 if(c.pre)h+=`<h3>Before you start</h3><p>${esc(c.pre)}</p>`;if(c.undo)h+=`<h3>How to undo it</h3><p>${esc(c.undo)}</p>`;if(c.ed)h+=`<h3>S/4HANA and edition notes</h3><p>${esc(c.ed)}</p>`;
 if(used.length)h+=`<h3>Topics that use it</h3><div class="rel">${used.map(n=>`<button data-go="${esc(n.id)}">${esc(n.title)}</button>`).join('')}</div>`;
 if(sc.length)h+=`<h3>Scenarios that use it</h3><div class="rel">${sc.map(s=>`<button data-scn="${esc(s.id)}">${esc(s.title)}</button>`).join('')}</div>`;
 return codeify(h+myFixHTML('tc:'+k)+`<h3>Sources</h3>${srcHTML('tsrc-')}`)}
const AREA={Document:'#6aa1ff',GL:'#e0b000',Subledger:'#b394f2',Stock:'#2fb383',CO:'#ff9a7a',Status:'#a3b1c2',Tax:'#f472b6',Bank:'#38bdf8',Asset:'#94a3b8'};
function openCard(k){if(!TC[k]&&!CAT[k]&&!CATA[k]&&!ECCM[k])return;$('tcd').dataset.k=k;$('tcdbody').innerHTML=TC[k]?cardHTML(k):CAT[k]?miniCardHTML(k)+(ECCM[k]?oldCardHTML(k).replace(/^<h2.*?<\/h2>/,''):''):CATA[k]?appCardHTML(k):oldCardHTML(k);$('tcd').classList.add('show');$('tcd').querySelector('.box').scrollTop=0;$('tcdclose').focus();say(k+': '+(TC[k]?TC[k].t:CAT[k]?CAT[k].n:CATA[k]?CATA[k][0]:'old ECC T-code'))}
function topicsForComp(ci){return KG.nodes.filter(n=>n.topic&&n.topic.cat&&catMatch(ci,n.topic.cat))}
function miniCardHTML(k){const r=CAT[k];const tp=topicsForComp(r.c);return `<h2 id="tcdt"><code>${esc(k)}</code>${esc(r.n)}</h2>${chips([CATD.rel])}<p class="note">A classic transaction from SAP's catalog. This guide has no full card for it yet (what, how, why, what it changes).</p>${catHTML(k)}${tp.length?`<h3>Topics for this module</h3><div class="rel">${tp.map(n=>`<button data-go="${esc(n.id)}">${esc(n.title)}</button>`).join('')}</div>`:''}`}
function appCardHTML(f){const a=CATA[f];return `<h2 id="tcdt"><code>${esc(f)}</code>${esc(a[0])}</h2>${chips([CATD.rel])}<h3>Classic T-codes for this app</h3>${a[1].length?`<div class="rel">${a[1].map((k,i)=>`<button class="tc" data-tc="${esc(k)}">${esc(k)}${i===0?' · leading':''}</button>`).join('')}</div><p class="note">The first one is the leading T-code SAP names for this app.</p>`:'<p>SAP lists no classic T-code for this app.</p>'}<h3>Module</h3><p>${esc(compOf(a[2])[0])} · ${esc(compOf(a[2])[1])}</p><p class="note">Source: SAP Fiori apps reference library, ${esc(CATD.rel)}${fn([CATD.src])}</p>`}
// ---- corrections (engine 6.1): a reader notes a correction; it is saved on this device and can be sent to the guide's owner
const FIXK='kn-fix:'+document.title;let FIX=[];try{FIX=JSON.parse(localStorage.getItem(FIXK)||'[]')||[]}catch(e){FIX=[]}
const fixSave=()=>{try{localStorage.setItem(FIXK,JSON.stringify(FIX))}catch(e){}};
function fixParts(ref){const i=ref.indexOf(':'),k=ref.slice(0,i),id=ref.slice(i+1),P=[];
 if(k==='topic'){const n=byId[id];if(!n)return{name:id,parts:['General']};const t=n.topic||{};P.push('Summary');if(t.why)P.push('Why it matters');if(t.how)P.push('How it works');
  (t.blocks||[]).forEach(b=>P.push('Block: '+b[0]));(t.sap||[]).forEach(r=>P.push('How SAP does it: '+r[0]));(t.config||[]).forEach(g=>g.rows.forEach(r=>P.push('Configure: '+r[0])));
  (t.where||[]).forEach(r=>P.push('Run: '+r[0]+(r[1]?' ('+r[1]+')':'')));KG.edges.filter(e=>e.from===id||e.to===id).forEach(e=>P.push('Connection: '+byId[e.from].title+' '+e.label+' '+byId[e.to].title));
  (t.quiz||[]).forEach(q=>P.push('Question: '+q[0]));P.push('Something is missing');return{name:n.title,parts:P}}
 if(k==='tc'){const c=TC[id]||{};return{name:id+(c.t?' · '+c.t:''),parts:['What it does','How you run it','Why the business needs it','What it changes','Before you start','How to undo it','Edition notes','Something is missing']}}
 if(k==='scn'){const s=SCN.find(x=>x.id===id)||{};return{name:s.title||id,parts:['Situation','Steps','Journal entries','Simulator','What changes','Common problems','Interview answers','Something is missing']}}
 return{name:ref,parts:['General']}}
let fixRef=null;
function openFix(ref){fixRef=ref;const f=fixParts(ref);
 $('fixbody').innerHTML=`<h2 id="fixt">Correct this information</h2><p class="note">${esc(f.name)}</p><p>Spotted something wrong or missing? Write it here. It is saved on this device and shown next to the original, marked as your note.${KG.meta.repo?' You can also send it to the guide\'s owner, who checks it against a source before changing the guide.':''}</p>
 <label for="fixp">Which part?</label><select id="fixp">${f.parts.map(p=>`<option>${esc(p)}</option>`).join('')}</select>
 <label for="fixtx">What is wrong, and what is right?</label><textarea id="fixtx" placeholder="For example: the T-code for this step is X, not Y."></textarea>
 <label for="fixs">Source (link, SAP Note, book and page), optional</label><input id="fixs" type="text" placeholder="https://">
 <div class="opts"><button class="btn" id="fixsave">Save on this device</button>${KG.meta.repo?'<button class="btn" id="fixsend">Save and send to the owner</button>':''}<button class="btn" id="fixcopy">Copy as text</button></div><p class="note" id="fixmsg" role="status"></p>`;
 $('fix').classList.add('show');$('fixtx').focus()}
function fixText(x){return `Guide: ${document.title} (version ${KG.meta.guideVersion||''})\nWhere: ${fixParts(x.ref).name} · ${x.part}\nLink: ${location.href.split('#')[0]}${x.ref.startsWith('topic:')?'#topic-'+x.ref.slice(6):''}\n\nCorrection:\n${x.text}\n\nSource: ${x.src||'(none given)'}`}
function fixSend(x){if(!KG.meta.repo)return;const u=`https://github.com/${KG.meta.repo}/issues/new?title=${encodeURIComponent('Correction: '+fixParts(x.ref).name+' · '+x.part)}&body=${encodeURIComponent(fixText(x))}`;
 const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
function fixCollect(){const t=$('fixtx').value.trim();if(!t){$('fixmsg').textContent='Write the correction first.';return null}return{id:Date.now().toString(36),ref:fixRef,part:$('fixp').value,text:t,src:$('fixs').value.trim(),date:new Date().toISOString().slice(0,10)}}
function fixRefresh(){if(sel){const s=$('pbody').scrollTop;$('pbody').innerHTML=topicHTML(byId[sel]);$('pbody').scrollTop=s}const k=$('tcd').dataset.k;if(k&&$('tcd').classList.contains('show'))$('tcdbody').innerHTML=cardHTML(k)}
$('fixbody').addEventListener('click',e=>{const id=e.target.id;
 if(id==='fixsave'||id==='fixsend'){const x=fixCollect();if(!x)return;FIX.push(x);fixSave();if(id==='fixsend')fixSend(x);$('fix').classList.remove('show');fixRefresh();say('Correction saved on this device')}
 else if(id==='fixcopy'){const x=fixCollect();if(!x)return;const txt=fixText(x);const fb=()=>{$('fixtx').value=txt;$('fixtx').select();$('fixmsg').textContent='Select and copy the text above.'};
  try{navigator.clipboard.writeText(txt).then(()=>$('fixmsg').textContent='Copied.',fb)}catch(err){fb()}}});
$('fixclose').onclick=()=>$('fix').classList.remove('show');
function myFixHTML(ref){const L=FIX.filter(x=>x.ref===ref);return (L.length?`<div class="myfix"><h4>Your corrections (${L.length}) · saved on this device, not yet checked</h4><ul>${L.map(x=>`<li><b>${esc(x.part)}:</b> ${esc(x.text)}${x.src?` <span class="m">Source: ${esc(x.src)}</span>`:''} <span class="m">${esc(x.date)}</span><br>${KG.meta.repo?`<button class="btn" data-fixsend="${esc(x.id)}">Send to the owner</button>`:''}<button class="btn" data-fixdel="${esc(x.id)}">Delete</button></li>`).join('')}</ul></div>`:'')+`<p class="fixb"><button class="btn" data-fix="${esc(ref)}">✎ Suggest a correction</button></p>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fix],[data-fixdel],[data-fixsend]');if(!b)return;e.stopPropagation();e.preventDefault();
 if(b.dataset.fix)openFix(b.dataset.fix);else if(b.dataset.fixdel){FIX=FIX.filter(x=>x.id!==b.dataset.fixdel);fixSave();fixRefresh()}else{const x=FIX.find(y=>y.id===b.dataset.fixsend);if(x)fixSend(x)}},true);
// ---- where you are (engine 6.1): Nebula › guide › area › topic, each part clickable
function crumbs(area){const c=$('crumbs');if(!c)return;const n=sel&&byId[sel],a=area||(n&&n.cluster)||null,sep='<span class="sep">›</span>';let h='';
 if(U.home)h+=`<a href="${esc(U.home)}" data-leave="back">${esc(U.homeText||'Home')}</a>${sep}`;
 h+=a||n?`<button data-crumb="top" title="Show the whole map">${esc(U.title||document.title)}</button>`:`<b>${esc(U.title||document.title)}</b>`;
 if(a&&clById[a])h+=sep+(n?`<button data-crumb="area" data-a="${esc(a)}">${esc(clById[a].title)}</button>`:`<b>${esc(clById[a].title)}</b>`);
 if(n)h+=sep+`<b>${esc(n.short||n.title)}</b>`;c.innerHTML=h}
crumbs();
$('crumbs').addEventListener('click',e=>{const b=e.target.closest('[data-crumb]');if(!b)return;
 if(b.dataset.crumb==='top'){if(journey)stopJourney();if(sel)closeTopic();else fitAll();crumbs()}else{const a=b.dataset.a;if(sel)closeTopic();fitCluster(a);crumbs(a)}});
// leaving the page: zoom out (or into a galaxy) first, then go; the next page flies in
function leave(url,mode,into){try{sessionStorage.setItem('kn-fly',mode);const m=location.pathname.match(/guides\/([^/]+)\//);if(mode==='back'&&m)sessionStorage.setItem('kn-from','g-'+m[1])}catch(e){}
 if(V3on&&V3&&!still()){if(into&&V3.into)V3.into(into,()=>location.href=url);else V3.out(()=>location.href=url)}else location.href=url}
function areaGo(id){const c=clById[id];if(!c)return;if(c.link){leave(c.link,'in',id);return}if(journey)stopJourney();if(sel)closeTopic();fitCluster(id);crumbs(id);say('Area: '+c.title)}
document.addEventListener('click',e=>{const ab=e.target.closest('button[data-area]');if(ab){e.stopPropagation();areaGo(ab.dataset.area)}},true);
document.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;const a=e.target.closest('a[data-leave],a[href^="guides/"],a#homeb');if(!a)return;
 e.preventDefault();const mode=a.dataset.leave||(a.id==='homeb'?'back':'in');leave(a.getAttribute('href'),mode,mode==='in'&&sel&&byId[sel]?byId[sel].cluster:null)});
function openScenario(id){const s=SCN.find(x=>x.id===id);if(!s)return;['tcd','tix','ask','cs'].forEach(d=>$(d).classList.remove('show'));tab='s';openTopic(s.node);const el=document.getElementById('scn-'+id);if(el){el.open=true;el.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'})}}
function tabsOf(n){const t=n.topic||{};const ne=KG.edges.filter(e=>e.from===n.id||e.to===n.id).length;const nc=(t.config||[]).reduce((a,g)=>a+g.rows.length,0);
 return [['u','Understand',''],['s','Scenarios',scOf(n).length],['c','Connections',ne],['k','Configure',nc],['r','Run',(t.where||[]).length+(t.apps||[]).length],['b','Build & extend',t.build?['r','abap','btp'].reduce((a,k)=>a+(t.build[k]||[]).length,0):0],['q','Check yourself',(t.quiz||[]).length]].filter(x=>x[0]==='u'||x[2])}
function areaList(c){const ids=KG.nodes.filter(x=>x.cluster===c).map(x=>x.id);const cl=clById[c];const first=(cl&&cl.learn||[]).filter(i=>ids.includes(i));return first.concat(ids.filter(i=>!first.includes(i)))}
const NAV={st:[],i:-1};
function navHTML(n){const L=areaList(n.cluster),k=L.indexOf(n.id),pv=k>0?byId[L[k-1]]:null,nx=k<L.length-1?byId[L[k+1]]:null;
 return `<nav class="navbar" aria-label="Topic navigation"><button data-nav="back" ${NAV.i>0?'':'disabled'} aria-label="Back to the previous topic you opened">←<span class="tx"> Back</span></button><button data-nav="fwd" ${NAV.i<NAV.st.length-1?'':'disabled'} aria-label="Forward"><span class="tx">Forward </span>→</button><button data-area="${esc(n.cluster)}" title="Show the whole ${esc((clById[n.cluster]||{}).title||'area')} area on the map" aria-label="${esc((clById[n.cluster]||{}).title||'Area')}: show the whole area on the map">⤢<span class="tx"> ${esc((clById[n.cluster]||{}).title||'Area')}</span></button><span class="sp"></span><button data-go="${pv?esc(pv.id):''}" ${pv?'':'disabled'} title="${pv?esc(pv.title):''}" aria-label="Prev: previous topic in this area${pv?': '+esc(pv.title):''}">‹<span class="tx"> Prev</span></button><span class="pos">${k+1} / ${L.length}</span><button data-go="${nx?esc(nx.id):''}" ${nx?'':'disabled'} title="${nx?esc(nx.title):''}" aria-label="Next topic in this area${nx?': '+esc(nx.title):''}"><span class="tx">Next </span>›</button></nav>`}
function areaHTML(n){const cl=clById[n.cluster];const L=areaList(n.cluster);let h=n.links&&n.links.length?`<div class="area" style="--cc:${cc(n.cluster)}"><b>Open a topic (${n.links.length})</b><div class="alist">${n.links.map(l=>`<a href="${esc(l[1])}">${esc(l[0])}</a>`).join('')}</div></div>`:'';h+=`<div class="area" style="--cc:${cc(n.cluster)}"><b>All ${L.length} ${esc(U.itemWord||'topics')} in ${esc(cl?cl.title:'this area')}</b><div class="alist">${L.map(i=>`<button data-go="${esc(i)}" ${WOKE.has(i)?'class="seen"':''} ${i===n.id?'aria-current="true"':''}>${esc(byId[i].short||byId[i].title)}</button>`).join('')}</div><p class="wk">You have visited ${L.filter(i=>WOKE.has(i)).length} of ${L.length}. Visited ones carry a tick here and glow brighter on the 3D map.</p></div>`;return h}
function topicHTML(n){fresh();const t=n.topic||{},cl=clById[n.cluster];let h='';const tabs=tabsOf(n);if(!tabs.some(x=>x[0]===tab))tab='u';
 h+=navHTML(n)+learnBar()+`<div class="kick" style="--cc:${cc(n.cluster)}"><i></i>${esc(cl?cl.title:'')}</div><h2>${esc(n.title)}</h2>`;
 if(n.link)h+=`<p><a class="btn pri golink" href="${esc(n.link)}">${esc(n.linkText||'Open')} →</a></p>`;
 if(t.why)h+=`<p class="lead">${esc(t.why.t)}${fn(t.why.s,t.why.c)}</p>${chips(t.why.v)}`;else h+=`<p class="lead">${esc(n.summary)}</p>`;
 h+=`<div class="tabs" role="tablist" style="--cc:${cc(n.cluster)}">${tabs.map(x=>`<button role="tab" data-tab="${x[0]}" aria-selected="${x[0]===tab}">${x[1]}${x[2]!==''?`<small>${x[2]}</small>`:''}</button>`).join('')}</div>`;
 if(tab==='u'){
  h+=areaHTML(n);
  h+=`<p><button class="btn" data-mm="m:${esc(n.cluster)}">Mind map of ${esc((KG.clusters.find(c=>c.id===n.cluster)||{}).title||'this module')}</button></p>`;
  if(KG.orgdesign&&n.id==='ent')h+=`<p><button class="btn pri" data-os="1">Open the structure designer</button></p>`;
  {const cs=(KG.cases||[]).filter(c=>c.node===n.id);if(cs.length)h+=`<p>${cs.map(c=>`<button class="btn" data-cl="${esc(c.id)}">Design case: ${esc(c.title)}</button>`).join(' ')}</p>`}
  if(lens==='switching'&&t.think)h+=`<div class="lens"><b>Think of it as (an analogy, not a spec)</b>${esc(t.think)}</div>`;
  if(lens==='working'&&t.work&&t.work.length)h+=`<div class="lens"><b>In practice</b><ul>${t.work.map(w=>`<li>${esc(w.t)}${fn(w.s,w.c)}</li>`).join('')}</ul></div>`;
  if(t.na)h+=`<p class="note nanote">${esc(t.na.t)}${t.na.see&&t.na.see.length?' See: '+t.na.see.filter(x=>byId[x]).map(x=>`<a href="#topic-${x}">${esc(byId[x].title)}</a>`).join(', ')+'.':''}${fn(t.na.s||[])}</p>`;
  if(t.how&&t.how.steps)h+=`<h3>How it works${fn(t.how.s,t.how.c)} ${chips(t.how.v)}</h3><ol class="steps" style="--cc:${cc(n.cluster)}">${t.how.steps.map(s=>`<li><b>${esc(s[0])}</b><span>${esc(s[1])}</span></li>`).join('')}</ol>`;
  if(t.blocks&&t.blocks.length)h+=`<h3>Key building blocks</h3><dl class="blocks">${t.blocks.map(b=>`<div><dt>${esc(b[0])}</dt><dd>${esc(b[1])}${fn(b[2])}</dd></div>`).join('')}</dl>`;
  if(t.examples&&t.examples.length)h+=`<h3>Examples</h3>${t.examples.map(x=>`<figure class="ex">${x.code?`<pre class="code">${esc(x.code)}</pre>`:''}${x.output?`<figcaption>${esc(x.outLabel||'Output')}</figcaption><pre class="out">${esc(x.output)}</pre>`:''}${x.note?`<p class="note">${esc(x.note)}</p>`:''}</figure>`).join('')}`;
  if(t.sap&&t.sap.length)h+=`<h3>How SAP does it</h3><table class="sapt"><tbody>${t.sap.map(r=>`<tr><th>${esc(r[0])}${r[3]?`<div>${tcLink(r[3])}</div>`:''}</th><td>${esc(r[1])}${fn(r[2])}</td></tr>`).join('')}</tbody></table>`;
  if(t.arch&&t.arch.length)h+=`<h3>Architect's notes</h3><ul class="archn" style="--cc:${cc(n.cluster)}">${t.arch.map(a=>`<li>${esc(a.t)}${fn(a.s,a.c)} ${chips(a.v)}</li>`).join('')}</ul>`;
  if(t.change)h+=`<h3>${esc(U.changeTitle)}${fn(t.change.s,t.change.c)} ${chips(t.change.v)}</h3><div class="change"><div><b>${esc(U.changeA)}</b>${esc(t.change.ecc)}</div><div><b>${esc(U.changeB)}</b>${esc(t.change.s4)}</div></div>`;
  const js=KG.flows.filter(f=>f.steps.some(s=>s.node===n.id));
  if(js.length)h+=`<h3>Appears in journeys</h3><div class="rel">${js.map(f=>`<button data-flow="${esc(f.id)}">▶ ${esc(f.title)}</button>`).join('')}</div>`;
  if(n.facts&&n.facts.length)h+=`<h3>Good to know</h3><ul class="facts">${n.facts.map(f=>`<li>${f.conflict?`<div class="cfl"><b>Conflict</b>${esc(f.conflict)}</div>`:''}${esc(f.text)}${fn(f.sources,f.confidence)}<br>${chips(f.validFor)}${f.lens&&f.lens[lens]?`<div class="empty" style="margin-top:4px">${lens==='working'?'In practice: ':'Analogy: '}${esc(f.lens[lens])}</div>`:''}</li>`).join('')}</ul>`;
 }
 if(tab==='s'){const L=scOf(n);h+=`<p class="note">Real business situations: the steps through the system, the journal entries and what changes in each module. Amounts are illustrations.</p>`+L.map((s,i)=>scnHTML(s,i===0)).join('')}
 if(tab==='c'){const es=KG.edges.filter(e=>e.from===n.id||e.to===n.id).sort((a,b)=>(b.how?1:0)-(a.how?1:0));
  h+=`<p class="note">How ${esc(n.short||n.title)} hands data to other areas: what triggers it, what crosses over and which settings control it.</p>`;
  h+=es.map(e=>{const out=e.from===n.id,o=byId[out?e.to:e.from];return `<div class="conn" data-e="${KG.edges.indexOf(e)}"><button class="go" data-go="${esc(o.id)}" style="--cc:${cc(o.cluster)}"><i></i>${out?'→':'←'} ${esc(o.title)} <span>${esc(e.label)}</span></button>${e.how?`<p>${esc(e.how.t)}${fn(e.how.s,e.how.c)} ${chips(e.how.v)}</p>`:`<p class="todo">Detailed explanation comes with the ${esc((clById[o.cluster]||{}).title||'')} batch.</p>`}</div>`}).join('');
 }
 if(tab==='k'){h+=`<p class="note">${esc(U.cfgNote)}</p>`;
  (t.config||[]).forEach(g=>{h+=`<h3>${esc(g.g)}</h3><ol class="cfg" style="--cc:${cc(n.cluster)}">${g.rows.map(r=>{const app=r[1].startsWith('(app)'),nc=!app&&r[1].startsWith('(');return `<li><div class="act">${esc(r[0])}</div><div class="path${nc||app?' nc':''}">${app?esc(r[1].slice(6)):nc?esc(r[1].slice(1,-1))+' · full IMG path not confirmed':(r[1].includes('›')?esc(r[1]):esc(U.cfgPrefix)+r[1].split(' > ').map(esc).join(' › '))}</div><div class="dec">${esc(r[3])}${fn(r[5])}</div><div class="meta">${r[2]?tcLink(r[2]):''}${chips(r[4])}</div></li>`}).join('')}</ol>`});
 }
 if(tab==='r'&&t.where&&t.where.length)h+=`<h3>${esc(U.runTitle)}</h3>${t.where.some(w=>tcSplit(w[1]).some(x=>TC[x.trim()]))?'<p class="tcnote">Tap a highlighted T-code to see what it does, how you run it, why, and what it changes.</p>':''}<div class="scroll"><table class="wt"><thead><tr><th>Task</th><th>${esc(U.colCode)}</th><th>${esc(U.colApp)}</th><th>Valid for</th></tr></thead><tbody>${t.where.map(w=>`<tr><td>${esc(w[0])}${fn(w[4])}<div class="vm">${chips(w[3])}</div>${w[2]?`<div class="vm vap">${esc(U.colApp)}: ${esc(w[2])}</div>`:''}</td><td>${w[1]?tcLink(w[1]):'–'}</td><td>${w[2]?esc(w[2]):'–'}</td><td>${chips(w[3])}</td></tr>`).join('')}</tbody></table></div>`;
 if(tab==='r'&&(t.where||[]).length)h+=`<div class="catbox"><button class="btn csbtn" data-cs="${esc(n.id)}">Cheat sheet (print) ›</button></div>`;
 if(tab==='r'&&t.cat&&CATD){const nc=catCount(n.id);h+=`<div class="catbox"><button class="btn catbtn" data-cat="${esc(n.id)}">All ${nc.toLocaleString()} T-codes in this module ›</button><span class="note">SAP's full list for ${esc(t.cat.join(', '))}, with the Fiori apps for each.</span></div>`}
 if(tab==='r'&&t.apps&&t.apps.length){const li=a=>`<li><span>${esc(a[0])}</span><button class="mini fa" data-app="${esc(a[1])}"${CATA[a[1]]?'':' disabled'}>${esc(a[1])}</button><small>${esc(a[2])}${CATA[a[1]]&&CATA[a[1]][1].length?' · T-codes: '+CATA[a[1]][1].slice(0,4).map(esc).join(', '):''}</small></li>`;h+=`<h3>${esc(U.appsTitle)} (${t.apps.length})${fn(U.appsSrc?[U.appsSrc]:[])}</h3>${U.appsNote?`<p class="note">${esc(U.appsNote)}</p>`:''}<ul class="apps">${t.apps.slice(0,12).map(li).join('')}</ul>${t.apps.length>12?`<details class="more"><summary>Show all ${t.apps.length} apps</summary><ul class="apps">${t.apps.slice(12).map(li).join('')}</ul></details>`:''}`}
 if(tab==='b'&&t.build){const B=t.build,RN={R:'Report',I:'Interface',C:'Conversion',E:'Enhancement',F:'Form',W:'Workflow'};
  h+=`<p class="note">How this module is reported on, connected, loaded, extended, printed and approved (RICEFW), what ABAP developers use, and what SAP BTP adds.</p>`;
  if(B.r&&B.r.length)h+=`<h3>RICEFW</h3><table class="sapt rcf"><tbody>${B.r.map(r=>`<tr><th><span class="rl">${esc(r[0])}</span>${esc(RN[r[0]])}</th><td><b>${esc(r[1])}</b> ${esc(r[2])}${fn(r[3])}</td></tr>`).join('')}</tbody></table>`;
  if(B.abap&&B.abap.length)h+=`<h3>ABAP</h3><dl class="blocks">${B.abap.map(b=>`<div><dt>${esc(b[0])}</dt><dd>${esc(b[1])}${fn(b[2])}</dd></div>`).join('')}</dl>`;
  if(B.btp&&B.btp.length)h+=`<h3>SAP BTP</h3><dl class="blocks">${B.btp.map(b=>`<div><dt>${esc(b[0])}</dt><dd>${esc(b[1])}${fn(b[2])}</dd></div>`).join('')}</dl>`}
 if(tab==='q')h+=`<p class="note">Answer in your head first, then tap to check.</p><div class="quiz">${(t.quiz||[]).map(q=>`<details><summary>${esc(q[0])}</summary><div>${esc(q[1])}${fn(q[2])}</div></details>`).join('')}</div>`;
 const arch=(n.archive||[]).map(f=>`<div class="item">${esc(f.text)}${fn(f.sources,f.confidence)} ${chips(f.validFor)}<div class="why">Archived ${esc(f.archivedOn)}. ${esc(f.reason)}${f.replacedBy?` Replaced by the current fact (${esc(f.replacedBy)}).`:''}</div></div>`).join('');
 h+=myFixHTML('topic:'+n.id);h+=`<h3>Sources</h3>${srcHTML()}<p class="empty">Last verified ${esc(KG.meta.lastUpdated)}. Yellow numbers: ${esc(U.tier1)}; outlined numbers: ${esc(U.tier2)}.</p>`;
 h+=`<details class="arch"><summary>Archive (${(n.archive||[]).length})</summary>${arch||'<p class="empty">No superseded facts. When a fact is replaced, the old version moves here with the date, reason and replacement.</p>'}</details>`;
 return codeify(h)}
function openTopic(id,keepJourney,how){const n=byId[id];if(!n)return;if(journey&&!keepJourney)stopJourney();
 if(!how){if(NAV.st[NAV.i]!==id){NAV.st=NAV.st.slice(0,NAV.i+1);NAV.st.push(id);NAV.i=NAV.st.length-1}}sel=id;
 $('pbody').innerHTML=topicHTML(n);$('pbody').scrollTop=0;$('panel').classList.add('open');document.body.classList.add('po');highlight();
 if(!journey){const nb=[id,...KG.edges.filter(e=>e.from===id||e.to===id).map(e=>e.from===id?e.to:e.from)];fitNodes(nb,1.5,id)}wake(id);
 try{if(how==='pop')0;else if(location.hash==='#topic-'+id)history.replaceState(null,'','#topic-'+id);else history.pushState(null,'','#topic-'+id)}catch(e){}say('Opened '+n.title);crumbs()}
function navGo(d){const j=NAV.i+d;if(j<0||j>=NAV.st.length)return;NAV.i=j;openTopic(NAV.st[j],false,'nav')}
window.addEventListener('popstate',()=>{const h=location.hash.slice(1);if(/^mindmaps?(-|$)/.test(h)){mmOpen(h.includes('-')?'m:'+h.slice(h.indexOf('-')+1):'mm',true);return}if(h.startsWith('topic-')&&byId[h.slice(6)]){const id=h.slice(6);const k=NAV.st.lastIndexOf(id);if(k>=0)NAV.i=k;openTopic(id,false,'pop')}else if(sel&&!h)closeTopic(true)});
function openEdge(i){const e=KG.edges[i];if(!e)return;const id=(sel===e.to)?e.to:e.from;tab='c';openTopic(id);const card=$('pbody').querySelector(`.conn[data-e="${i}"]`);if(card){card.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});card.classList.add('flash');setTimeout(()=>card.classList.remove('flash'),1600)}}
function closeTopic(pop){if(LRN){LRN=null;setMode('explore',true)}sel=null;$('panel').classList.remove('open');document.body.classList.remove('po');highlight();if(!journey)fitAll();if(pop!==true&&location.hash)try{history.pushState(null,'',location.pathname+location.search)}catch(e){}crumbs()}
$('pclose').onclick=()=>closeTopic();
$('pbody').addEventListener('click',e=>{const s=e.target.closest('sup.fn');if(s){const f=s.dataset.fn.split(',')[0];const li=$('src-'+f);if(li){li.scrollIntoView({block:'center',behavior:reduce.matches?'auto':'smooth'});li.classList.add('flash');setTimeout(()=>li.classList.remove('flash'),1400)}return}
 const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;const pb=$('pbody');const tb=pb.querySelector('.tabs');const off=tb?tb.offsetTop:0;const keep=pb.scrollTop>off;pb.innerHTML=topicHTML(byId[sel]);if(keep){const t2=pb.querySelector('.tabs');pb.scrollTop=t2?t2.offsetTop:0}pb.querySelector('[data-tab="'+tab+'"]').focus();return}if(b.dataset.nav){navGo(b.dataset.nav==='back'?-1:1);return}if(b.dataset.play){closeTopic();startJourney('sc-'+b.dataset.play);return}if(b.dataset.tc)return;if(b.dataset.go)openTopic(b.dataset.go);if(b.dataset.flow){closeTopic();startJourney(b.dataset.flow)}});

$('pbody').addEventListener('input',e=>{const box=e.target.closest('.sim');if(box)simRun(box)});
$('pbody').addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('scn')&&d.open)d.querySelectorAll('.sim').forEach(simRun)},true);
// T-code cards and index (work from any panel or dialog)
document.addEventListener('click',e=>{const cb=e.target.closest('button.catbtn');if(cb){e.preventDefault();openTix(cb.dataset.cat);return}const b=e.target.closest('button.tc');if(b){e.preventDefault();openCard(b.dataset.tc);return}const a=e.target.closest('button[data-app]');if(a){e.preventDefault();openCard(a.dataset.app)}});
$('tcdclose').onclick=()=>$('tcd').classList.remove('show');$('tcd').addEventListener('click',e=>{if(e.target.id==='tcd'){$('tcd').classList.remove('show');return}
 const s=e.target.closest('sup.fn');if(s){const li=$('tsrc-'+s.dataset.fn.split(',')[0]);if(li){li.scrollIntoView({block:'center'});li.classList.add('flash');setTimeout(()=>li.classList.remove('flash'),1400)}return}
 const b=e.target.closest('button');if(!b)return;if(b.dataset.go){['tcd','tix','ask','cs'].forEach(d=>$(d).classList.remove('show'));tab='r';openTopic(b.dataset.go)}if(b.dataset.scn)openScenario(b.dataset.scn)});
const TIX=(()=>{const m=new Map(),RX=/^[A-Z][A-Z0-9_]{1,}[A-Z0-9_.-]*$|^F[.-][0-9A-Z]+$/;const add=(k,d,n,kind)=>{k=k.trim();if(!RX.test(k)&&!TC[k])return;const e=m.get(k)||{k,d:'',n:new Set(),kind:new Set()};if(!e.d)e.d=d;if(n)e.n.add(n);e.kind.add(kind);m.set(k,e)};
 Object.keys(TC).forEach(k=>add(k,TC[k].t,null,'Card'));
 KG.nodes.forEach(n=>{const t=n.topic||{};(t.where||[]).forEach(r=>tcSplit(r[1]).forEach(k=>add(k,r[0],n.id,'Run')));(t.config||[]).forEach(g=>g.rows.forEach(r=>tcSplit(r[2]).forEach(k=>add(k,r[0],n.id,'Configure'))))});
 return [...m.values()].filter(e=>e.k&&!/^[\/,]$/.test(e.k)).sort((a,b)=>a.k.localeCompare(b.k))})();
if(TIX.length){$('tixw').hidden=false;
 const cls=[...new Set(TIX.flatMap(e=>[...e.n].map(i=>byId[i].cluster)))];$('tixa').innerHTML='<option value="">All areas</option>'+KG.clusters.filter(c=>cls.includes(c.id)).map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('');
 $('tixc').innerHTML='<option value="">Changes anything</option>'+Object.keys(AREA).filter(a=>Object.values(TC).some(c=>c.changes.some(x=>x[0]===a))).map(a=>`<option value="${a}">Changes: ${a}</option>`).join('');
 $('tixn').textContent=`${TIX.length} T-codes in this guide, ${Object.keys(TC).length} with a full card (what, how, why and what it changes). More cards arrive with each module batch.`}
function tixRender(){const q=$('tixq').value.trim().toLowerCase(),Q=q.toUpperCase(),a=$('tixa').value,c=$('tixc').value,k=$('tixk').checked,m=$('tixm').value,all=$('tixall').checked&&!!CATD;
 const ps=m&&byId[m]&&byId[m].topic.cat||null,ee=$('tixe').value;
 const hit=e=>!q||e.k.toLowerCase().includes(q)||e.d.toLowerCase().includes(q)||(TC[e.k]&&TC[e.k].what.toLowerCase().includes(q))||(CAT[e.k]&&CAT[e.k].n.toLowerCase().includes(q));
 let L=TIX.filter(e=>hit(e)&&(!a||[...e.n].some(i=>byId[i].cluster===a))&&(!k||TC[e.k])&&(!c||TC[e.k]&&TC[e.k].changes.some(x=>x[0]===c))&&(!ee||ee==='old'||TC[e.k]&&TC[e.k].ecc&&TC[e.k].ecc.k===ee)&&(!m||[...e.n].includes(m)||(ps&&CAT[e.k]&&catMatch(CAT[e.k].c,ps))));
 if(CATD&&(all||m)&&!k&&!c&&!a){const seen=new Set(L.map(e=>e.k));CATD.rows.forEach(r=>{if(seen.has(r[0]))return;if(ps&&!catMatch(r[2],ps))return;if(q&&!(r[0].toLowerCase().includes(q)||r[1].toLowerCase().includes(q)||compOf(r[2])[1].toLowerCase().includes(q)))return;L.push({k:r[0],d:r[1],n:new Set(),kind:new Set(['SAP catalog'])})});
  if(q)L.sort((x,y)=>(y.k.toLowerCase()===q)-(x.k.toLowerCase()===q)||(!!TC[y.k])-(!!TC[x.k])||x.k.localeCompare(y.k))}
 let ah='';if(CATD&&q.length>1){const A=Object.entries(CATA).filter(([f,v])=>f.toLowerCase().startsWith(q)||v[1].includes(Q)||(q.length>3&&v[0].toLowerCase().includes(q))).filter(([f,v])=>!ps||catMatch(v[2],ps)).slice(0,12);
  if(A.length)ah=`<h3>Fiori apps</h3><ul class="tixl">${A.map(([f,v])=>`<li><span><button class="mini fa" data-app="${esc(f)}"><b>${esc(f)}</b></button></span><span class="d">${esc(v[0])}<small>${v[1].length?'Classic T-codes: '+v[1].slice(0,8).map(x=>`<button class="tc" data-tc="${esc(x)}">${esc(x)}</button>`).join(' '):'No classic T-code listed'}</small></span></li>`).join('')}</ul><h3>T-codes</h3>`}
 {const ok=Object.keys(ECCM).filter(o=>ee==='old'?(!q||o.toLowerCase().includes(q)||ECCM[o].to.some(x=>x.toLowerCase().includes(q))):(q.length>1&&o.toLowerCase()===q));if(ee==='old')L=[];
  if(ok.length)ah=`<h3>Old ECC T-codes</h3><ul class="tixl">${ok.map(o=>`<li><span><button class="tc" data-tc="${esc(o)}">${esc(o).replace(/[_\/]/g,'$&<wbr>')}</button></span><span class="d">${eccBadge(ECCM[o].k||'replaced')} ${ECCM[o].to.length?'In S/4HANA: '+ECCM[o].to.map(x=>tcLink(x)).join(' ')+'. ':''}<small>${esc(ECCM[o].t)}</small></span></li>`).join('')}</ul>`+(L.length?'<h3>T-codes</h3>':'')+ah}
 $('tixapps').innerHTML=ah;
 $('tixcount').textContent=`${L.length.toLocaleString()} T-codes shown`;$('tixl').innerHTML=L.slice(0,300).map(e=>{const cr=CAT[e.k];return `<li><span><button class="tc" data-tc="${esc(e.k)}"${TC[e.k]||cr||CATA[e.k]?'':' disabled'}>${esc(e.k).replace(/[_\/]/g,'$&<wbr>')}</button>${TC[e.k]?'<i class="full" title="Full card">●</i>':''}</span><span class="d">${esc(TC[e.k]?TC[e.k].what:e.d)}<small>${[...e.n].map(i=>`<button class="mini" data-go="${esc(i)}">${esc(byId[i].short||byId[i].title)}</button>`).join(' ')} ${cr?esc(compOf(cr.c)[0])+' · ':''}${esc([...e.kind].filter(x=>x!=='Card').join(', '))}${CATF[e.k]?' '+fioriChips(e.k):''}</small></span></li>`}).join('')+(L.length>300?'<li><span></span><span class="d">Showing the first 300. Type to narrow the list.</span></li>':'')}
function openTix(m){if(m!==undefined){$('tixm').value=m;$('tixall').checked=!!m;$('tixa').value='';$('tixk').checked=false;$('tixc').value='';$('tixe').value='';$('tixq').value=''}tixRender();$('tix').classList.add('show');$('tixq').focus()}
if(TIX.length){$('tixm').innerHTML='<option value="">Every module</option>'+KG.nodes.filter(n=>n.topic&&n.topic.cat&&CATD).map(n=>`<option value="${esc(n.id)}">${esc(n.title)} (${catCount(n.id).toLocaleString()})</option>`).join('');$('tixm').hidden=!CATD;$('tixalll').hidden=!CATD;
 if(CATD)$('tixn').textContent=`${TIX.length} T-codes explained in this guide (${Object.keys(TC).length} with a full card), plus SAP's catalog of ${CATD.rows.length.toLocaleString()} classic transactions and ${Object.keys(CATA).length.toLocaleString()} Fiori apps (${CATD.rel}). Type a classic T-code to see its Fiori apps, or an F-number to see its T-codes.`}
$('tixbtn').onclick=()=>openTix();$('tixclose').onclick=()=>$('tix').classList.remove('show');
['tixq','tixa','tixc','tixe','tixk','tixm','tixall'].forEach(i=>$(i).addEventListener('input',tixRender));
$('tix').addEventListener('click',e=>{if(e.target.id==='tix'){$('tix').classList.remove('show');return}const b=e.target.closest('button.mini');if(b&&b.dataset.go){$('tix').classList.remove('show');tab='r';openTopic(b.dataset.go)}});

// ---- Ask the guide: plain-word search over topics, T-codes, Fiori apps, scenarios and setup steps (offline)
const SYN=[['vendor','supplier','creditor','payable'],['customer','client','debtor','receivable'],['invoice','bill','billing'],['pay','payment','paid','outgoing'],['receive','receipt','incoming'],['reverse','reversal','cancel','storno','undo'],['stock','inventory','material'],['po','purchase order'],['pr','purchase requisition','requisition'],['so','sales order'],['gr','goods receipt'],['gi','goods issue'],['gl','g/l','general ledger','ledger'],['asset','fixed asset'],['depreciation','afa'],['close','closing','period-end','month-end','year-end'],['report','display','list','show','overview','analyze','analyse'],['create','post','enter','new','add','make'],['change','edit','modify','update'],['delivery','shipping','ship','outbound'],['tax','gst','vat'],['plan','planning','mrp'],['bom','bill of material'],['maintenance','repair','pm'],['quality','inspection','qm'],['warehouse','ewm','bin'],['user','role','authorization','access','permission'],['transport','tms'],['budget','availability control'],['cost center','cost centre'],['bank','cash','statement'],['price','pricing','condition'],['contract','agreement','outline'],['employee','hr','payroll','hire'],['project','wbs'],['dunning','reminder','overdue']];
const STOP=new Set('a an the to of for in on and or i how do what is my with from by can you we it this that which where when'.split(' '));
const stem=w=>w.replace(/(ies)$/,'y').replace(/(ing|ed|es|s)$/,'');
function qTerms(q){q=q.toLowerCase();const out=[];const raw=q.split(/[^a-z0-9/_.-]+/).filter(w=>w&&!STOP.has(w));
 raw.forEach(w=>{const g=[stem(w)];SYN.forEach(set=>{if(set.some(x=>x===w||stem(x)===stem(w)))set.forEach(x=>g.push(stem(x)))});out.push([...new Set(g)])});
 SYN.forEach(set=>set.filter(x=>x.includes(' ')).forEach(x=>{if(q.includes(x))out.push(set.map(stem))}));return out}
let AIDX=null;
function askIndex(){if(AIDX)return AIDX;const I=[];const add=(kind,key,title,text,extra)=>I.push({kind,key,title,t:title.toLowerCase(),x:(text||'').toLowerCase(),extra});
 KG.nodes.forEach(n=>{const t=n.topic||{};add('Topic',n.id,n.title,[n.summary,t.why&&t.why.t,(t.blocks||[]).map(b=>b[0]).join(' ')].join(' '));
  (t.where||[]).forEach(r=>add('Task',n.id,r[0],[r[1],r[2]].join(' '),{code:r[1],app:r[2],node:n.id}));
  (t.config||[]).forEach(g=>g.rows.forEach(r=>add('Setup',n.id,r[0],[r[2],r[3],g.g].join(' '),{code:r[2],node:n.id})))});
 Object.entries(TC).forEach(([k,c])=>add('T-code',k,k+' '+c.t,c.what+' '+c.why,{code:k,full:1}));
 if(CATD){CATD.rows.forEach(r=>{if(!TC[r[0]])add('T-code',r[0],r[0]+' '+r[1],compOf(r[2])[1],{code:r[0]})});Object.entries(CATA).forEach(([f,a])=>add('Fiori app',f,f+' '+a[0],compOf(a[2])[1]+' '+a[1].join(' '),{app:f}))}
 SCN.forEach(sc=>add('Scenario',sc.id,sc.title,sc.situation||''));return AIDX=I}
const POP=(()=>{const P={};SCN.forEach(sc=>(sc.steps||[]).forEach(st=>tcSplit(st.tc||'').forEach(k=>{k=k.trim();if(k)P[k]=(P[k]||0)+2})));KG.nodes.forEach(n=>((n.topic||{}).where||[]).forEach(r=>tcSplit(r[1]).forEach(k=>{k=k.trim();if(k)P[k]=(P[k]||0)+1})));return P})();
const isCfg=k=>TC[k]&&/^Customising/.test((TC[k].changes[0]||['',''])[1]);
const INTENT=[[/\bpay\b|\bpayments?\b/i,{}],[/\b(pay|paying|payment)\b.*\b(supplier|vendor|creditor)s?\b|\b(supplier|vendor|creditor)s?\b.*\b(pay|paying|payment)\b/i,{'F110':9,'F-53':7}],[/\b(customer|debtor)s?\b.*\b(pay|payment|receive|receipt|collect)|\b(receive|collect|incoming)\b.*\bpayment/i,{'F-28':8}],[/\b(supplier|vendor)\b.*\binvoice|\binvoice\b.*\b(supplier|vendor)/i,{'MIRO':6,'FB60':6}],[/\bcustomer\b.*\binvoice|\binvoice\b.*\bcustomer/i,{'FB70':6}],[/\bgoods receipt\b|\breceive goods\b/i,{'MIGO':6}],[/\bsales order\b/i,{'VA01':5}],[/\bpurchase order\b/i,{'ME21N':5}],[/\bmrp\b/i,{'MD01N':6}]].filter(x=>Object.keys(x[1]).length);
const CONCEPTQ=/^\s*(what\s+(is|are|does)|what's|explain|define|meaning\s+of|difference\s+between|why\s+(is|do|does))\b/i;
function askSearch(q){const Q=q.trim();if(!Q)return[];const U=Q.toUpperCase(),terms=qTerms(Q);const I=askIndex();const R=[];
 for(const it of I){let s=0;if(it.key.toUpperCase()===U)s+=100;else if(it.kind==='T-code'&&it.key.toUpperCase().startsWith(U)&&U.length>2)s+=20;
  let all=true;for(const g of terms){let b=0;for(const w of g){if(w.length<2)continue;if(it.t.includes(w))b=Math.max(b,3);else if(it.x.includes(w))b=Math.max(b,1)}if(!b)all=false;s+=b}
  if(terms.length>1&&all)s*=1.6;if(!s)continue;{const tw=it.t.split(/[^a-z0-9]+/).filter(w=>w.length>2&&!STOP.has(w)&&w!==it.key.toLowerCase());const ex=tw.filter(w=>!terms.some(g=>g.some(x=>x.length>1&&(w.includes(x)||x.includes(stem(w)))))).length;s/=1+.18*ex}if(it.extra&&it.extra.full)s*=1.3;if(it.kind==='T-code'&&it.title.slice(it.key.length+1).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()===Q.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim())s+=15;if(it.kind==='T-code'){const k=it.key;if(isCfg(k)&&!/config|setup|setting|customi|define|img/i.test(Q))s*=.45;s+=Math.min(POP[k]||0,8)*.6;for(const [re,bo] of INTENT)if(re.test(Q)&&bo[k])s+=bo[k]}if(it.kind==='Setup'&&!/config|setup|setting|customi|define|img/i.test(Q))s*=.5;if(it.kind==='Topic')s*=CONCEPTQ.test(Q)?2.4:1.15;else if(CONCEPTQ.test(Q)&&it.kind==='T-code')s*=.6;if(it.kind==='Fiori app'||(it.kind==='T-code'&&!(it.extra&&it.extra.full)))s*=.85;R.push([s,it])}
 return R.sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
function askRender(){const q=$('askq').value;const R=askSearch(q);$('askn').textContent=q.trim()?`${R.length.toLocaleString()} matches`:'Try: pay a supplier · reverse a goods receipt · MIGO · F0842A · month-end close · create cost center';
 const OE=ECCM[q.trim().toUpperCase()],oh=OE?`<div class="best"><h3>Old ECC T-code</h3><span class="big"><button class="tc" data-tc="${esc(q.trim().toUpperCase())}">${esc(q.trim().toUpperCase())}</button></span>${eccBadge(OE.k||'replaced')} ${OE.to.length?'In S/4HANA use '+OE.to.map(x=>tcLink(x)).join(' ')+'. ':''}<div class="note">${esc(OE.t)}</div></div>`:'';
 if(!R.length){$('askbody').innerHTML=oh||(q.trim()?'<p>Nothing found. Try other words, or a T-code.</p>':'');return}
 const top=CONCEPTQ.test(q)&&R.slice(0,6).find(it=>it.kind==='Topic')||R[0];const best=OE?null:top.kind==='Topic'||top.kind==='Scenario'||top.kind==='Fiori app'?null:R.find(it=>it.kind==='T-code'||it.kind==='Task');let h=oh;
 if(!OE&&!best&&top.kind==='Topic')h+=`<div class="best"><h3>Best match</h3><button class="lk big" data-go="${esc(top.key)}">${esc(top.title)}</button><div>${esc(byId[top.key].summary||'')}</div></div>`;
 if(!OE&&!best&&top.kind==='Fiori app'&&CATA[top.key])h+=`<div class="best"><h3>Best match: a Fiori app</h3><span class="big"><button class="mini fa" data-app="${esc(top.key)}"><b>${esc(top.key)}</b></button></span> ${esc(CATA[top.key][0])}${CATA[top.key][1].length?`<div style="margin-top:6px">T-codes: ${CATA[top.key][1].slice(0,5).map(x=>tcLink(x)).join(' ')}</div>`:''}</div>`;
 if(!OE&&!best&&top.kind==='Scenario')h+=`<div class="best"><h3>Best match: a scenario</h3><button class="lk big" data-scn="${esc(top.key)}">${esc(top.title)}</button></div>`;
 if(best){const code=best.extra&&best.extra.code?tcSplit(best.extra.code)[0].trim():'';const nm=code&&(TC[code]?TC[code].t:CAT[code]?CAT[code].n:'');
  if(!code&&best.kind==='Task')h+=`<div class="best"><h3>Best match</h3><span class="big">${esc(best.title)}</span>${best.extra.node?`<div style="margin-top:6px"><button class="mini" data-go="${esc(best.extra.node)}">${esc(byId[best.extra.node].title)}</button></div>`:''}</div>`;
  if(code)h+=`<div class="best"><h3>Best match</h3><span class="big"><button class="tc" data-tc="${esc(code)}">${esc(code)}</button></span>${esc(best.kind==='Task'?best.title:nm)}${CATF[code]?`<div style="margin-top:6px">Fiori: ${fioriChips(code)}</div>`:''}${best.extra.node?`<div style="margin-top:6px"><button class="mini" data-go="${esc(best.extra.node)}">${esc(byId[best.extra.node].title)}</button></div>`:''}</div>`}
 const G={};R.slice(0,120).forEach(it=>(G[it.kind]=G[it.kind]||[]).push(it));
 const order=['T-code','Task','Fiori app','Topic','Scenario','Setup'];const lab={'T-code':'T-codes','Task':'Run steps','Fiori app':'Fiori apps','Topic':'Topics','Scenario':'Scenarios','Setup':'Setup steps'};
 h+='<div class="askg">'+order.filter(k=>G[k]).map(k=>`<h3>${lab[k]}</h3><ul>${G[k].slice(0,8).map(it=>{
  if(k==='T-code')return `<li><button class="tc" data-tc="${esc(it.key)}">${esc(it.key)}</button> ${esc(it.title.slice(it.key.length+1))}${CATF[it.key]?`<small>Fiori: ${CATF[it.key].slice(0,3).map(f=>esc(f+' '+CATA[f][0])).join(' · ')}</small>`:''}</li>`;
  if(k==='Fiori app')return `<li><button class="mini fa" data-app="${esc(it.key)}"><b>${esc(it.key)}</b></button> ${esc(CATA[it.key][0])}${CATA[it.key][1].length?`<small>T-codes: ${CATA[it.key][1].slice(0,5).map(esc).join(', ')}</small>`:''}</li>`;
  if(k==='Scenario')return `<li><button class="lk" data-scn="${esc(it.key)}">${esc(it.title)}</button></li>`;
  if(k==='Topic')return `<li><button class="lk" data-go="${esc(it.key)}">${esc(it.title)}</button><small>${esc(byId[it.key].summary||'')}</small></li>`;
  const ex=it.extra||{};return `<li>${esc(it.title)} ${ex.code?tcLink(ex.code):''}${ex.app?' · '+esc(ex.app):''}<small><button class="mini" data-go="${esc(ex.node)}">${esc(byId[ex.node].short||byId[ex.node].title)}</button></small></li>`}).join('')}</ul>`).join('')+'</div>';
 $('askbody').innerHTML=h}
function openAsk(q){$('askq').value=q||'';askRender();$('ask').classList.add('show');$('askq').focus();if(q)bud('listen','Found answers for “'+q.slice(0,24)+'”')}
let askT=0;$('askq').addEventListener('input',()=>{clearTimeout(askT);askT=setTimeout(askRender,140)});
$('askclose').onclick=()=>$('ask').classList.remove('show');
$('ask').addEventListener('click',e=>{if(e.target.id==='ask'){$('ask').classList.remove('show');return}const b=e.target.closest('button');if(!b)return;if(b.dataset.go){$('ask').classList.remove('show');tab='u';openTopic(b.dataset.go)}if(b.dataset.scn){$('ask').classList.remove('show');openScenario(b.dataset.scn)}});
// ---- Module cheat sheet (printable)
function csHTML(n){const t=n.topic||{};const codeCell=c=>c?tcSplit(c).map(x=>x.trim()).filter(x=>x&&!/^[\/,]$/.test(x)).map(x=>`<b>${esc(x)}</b>${CATF[x]?' <small>('+CATF[x].slice(0,2).map(esc).join(', ')+')</small>':''}`).join(', '):'';
 let h=`<h2 id="cst">${esc(n.title)} · cheat sheet</h2><p class="note">${esc(n.summary||'')} From ${esc(KG.meta.title||'')} ${esc(KG.meta.guideVersion||'')}. Fiori app IDs in brackets.</p>`;
 if(t.where&&t.where.length)h+=`<h3>Daily tasks</h3><table><thead><tr><th>Task</th><th>T-code</th><th>Fiori app</th></tr></thead><tbody>${t.where.map(r=>`<tr><td>${esc(r[0])}</td><td>${codeCell(r[1])}</td><td>${esc(r[2]||'')}</td></tr>`).join('')}</tbody></table>`;
 if(t.config&&t.config.length)h+=`<h3>Setup</h3><table><thead><tr><th>Step</th><th>T-code</th><th>What it decides</th></tr></thead><tbody>${t.config.flatMap(g=>g.rows).map(r=>`<tr><td>${esc(r[0])}</td><td>${codeCell(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table>`;
 const kt=(t.blocks||[]).filter(b=>/table/i.test(b[0]));if(kt.length)h+=`<h3>Key tables</h3>${kt.map(b=>`<p>${esc(b[1])}</p>`).join('')}`;
 const sc=scOf(n);if(sc.length)h+=`<h3>Scenarios to practise</h3><ul>${sc.map(s=>`<li>${esc(s.title)}</li>`).join('')}</ul>`;
 if(t.cat&&CATD)h+=`<p class="note">SAP's catalog has ${catCount(n.id).toLocaleString()} classic T-codes for this module (${esc(t.cat.join(', '))}); open "All T-codes in this module" on the Run tab.</p>`;return h}
function openCS(id){$('csbody').innerHTML=csHTML(byId[id]);$('cs').classList.add('show');$('csclose').focus()}
$('csclose').onclick=()=>$('cs').classList.remove('show');$('csprint').onclick=()=>window.print();$('cs').addEventListener('click',e=>{if(e.target.id==='cs')$('cs').classList.remove('show')});
document.addEventListener('click',e=>{const b=e.target.closest('button.csbtn');if(b){e.preventDefault();openCS(b.dataset.cs)}});
// ---- journeys
let raf=null;
function startJourney(id){journey=KG.flows.find(f=>f.id===id)||SFL.find(f=>f.id===id)||null;$('jlist').classList.remove('show');if(!journey){stopJourney();return}setMode('process',true);try{history.replaceState(null,'','#journey-'+id)}catch(e){}
 if(sel){sel=null;$('panel').classList.remove('open');document.body.classList.remove('po')}jstep=0;renderJourney();fitNodes(journey.steps.map(s=>s.node),1.4)}
function stopJourney(){journey=null;$('jcard').classList.remove('show');if(V3)V3.resize();playing=false;clearTimeout(ptimer);cancelAnimationFrame(raf);gP.innerHTML='';gJ.innerHTML='';$('jcard').classList.remove('show');document.body.classList.remove('jo');if(V3)V3.journey();highlight();if(!sel)fitAll();setMode('explore',true);if(!sel)try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function renderJourney(){const f=journey,st=f.steps[jstep];fresh();const n=byId[st.node];
 const post=st.post&&st.post.length?`<table><thead><tr><th>Debit</th><th>Credit</th></tr></thead><tbody>${st.post.map(p=>`<tr><td>${esc(p.dr)}</td><td>${esc(p.cr)}${fn(p.s)}</td></tr>`).join('')}</tbody></table>`:'';
 $('jcard').innerHTML=`<div class="top"><span class="jt">${esc(f.title)}</span><span class="cnt">Step ${jstep+1} of ${f.steps.length} · ${esc(n.title)}</span></div><h4>${esc(st.title)}</h4><p>${esc(st.what)}${fn(st.s)}</p>${st.doc?`<div class="doc">Document: ${esc(st.doc)}</div>`:''}${post}
 <div class="nav"><span class="dots">${f.steps.map((s,i)=>`<i class="${i===jstep?'on':''}"></i>`).join('')}</span><button id="jx">Close</button><button id="jt">Open topic</button><button id="jpl" aria-pressed="${playing}">${playing?'Pause':'Play'}</button><button id="jsp" class="speed" aria-label="Playback speed">${SPD[spd][0]}</button><button id="jp" ${jstep===0?'disabled':''}>Back</button><button id="jn" class="pri">${jstep===f.steps.length-1?'Finish':'Next'}</button></div>`;
 $('jcard').innerHTML=codeify($('jcard').innerHTML);$('jcard').classList.add('show');document.body.classList.add('jo');
 $('jx').onclick=stopJourney;$('jt').onclick=()=>openTopic(st.node,true);
 $('jp').onclick=()=>{playing=false;if(jstep>0){jstep--;renderJourney()}};$('jn').onclick=()=>{playing=false;if(jstep<f.steps.length-1){jstep++;renderJourney()}else{stopJourney();bud('happy','Journey complete!',3000);tone('done')}};
 $('jpl').onclick=()=>{playing=!playing;if(playing&&jstep===f.steps.length-1)jstep=0;renderJourney();$('jpl').focus()};
 $('jsp').onclick=()=>{spd=(spd+1)%SPD.length;renderJourney();$('jsp').focus()};
 clearTimeout(ptimer);if(playing)ptimer=setTimeout(()=>{if(!journey)return;if(jstep<journey.steps.length-1){jstep++;renderJourney()}else{playing=false;renderJourney()}},SPD[spd][1]);
 say(`${f.title}, step ${jstep+1} of ${f.steps.length}: ${st.title}`);
 highlight();animate();if(V3on)V3.resize();if(V3on)V3.focus([st.node,f.steps[Math.max(0,jstep-1)].node],st.node);wake(st.node)}
let playing=false,ptimer=null,spd=1;const SPD=[['Slow',9000],['Normal',6000],['Fast',3500]];
function animate(){cancelAnimationFrame(raf);gP.innerHTML='';gJ.innerHTML='';const st=journey.steps;if(V3)V3.journey(st.slice(0,jstep+1).map(s=>s.node));
 const a=pos[st[Math.max(0,jstep-1)].node],b=pos[st[jstep].node];
 for(let i=1;i<=jstep;i++){const p=pos[st[i-1].node],q=pos[st[i].node];if(p===q)continue;const l=document.createElementNS(NS,'line');l.setAttribute('class','jline');l.setAttribute('x1',p.x);l.setAttribute('y1',p.y);l.setAttribute('x2',q.x);l.setAttribute('y2',q.y);gJ.appendChild(l)}
 if(still()||a===b)return;
 const N=7,dots=[];for(let i=0;i<N;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('r','5');c.setAttribute('class','particle');gP.appendChild(c);dots.push(c)}
 const T=1500,t0=performance.now();
 const tick=t=>{dots.forEach((c,i)=>{const u=((Math.max(0,t-t0)/T+i/N)%1+1)%1;c.setAttribute('cx',a.x+(b.x-a.x)*u);c.setAttribute('cy',a.y+(b.y-a.y)*u);c.setAttribute('opacity',(Math.sin(u*Math.PI)*.85+.15).toFixed(2))});raf=requestAnimationFrame(tick)};
 raf=requestAnimationFrame(tick)}

reduce.addEventListener('change',()=>{if(journey)animate()});
$('jlbody').addEventListener('click',e=>{const b=e.target.closest('button[data-flow]');if(b)startJourney(b.dataset.flow)});
$('jlclose').onclick=()=>{$('jlist').classList.remove('show');if(!journey)setMode('explore',true)};

// ---- lens, jump, log, keys
function setLens(l){lens=l;$('lw').setAttribute('aria-pressed',String(l==='working'));$('ls').setAttribute('aria-pressed',String(l==='switching'));try{localStorage.setItem('sapkg-lens',l)}catch(e){}if(sel){const s=$('pbody').scrollTop;$('pbody').innerHTML=topicHTML(byId[sel]);$('pbody').scrollTop=s}}
$('lw').onclick=()=>setLens('working');$('ls').onclick=()=>setLens('switching');setLens(lens);
$('jump').addEventListener('change',e=>{const raw=e.target.value.trim(),q=raw.toLowerCase();if(!q)return;const n=KG.nodes.find(n=>n.title.toLowerCase()===q||n.id===q);e.target.value='';e.target.blur();if(n){openTopic(n.id);return}openAsk(raw)});
$('jump').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.dispatchEvent(new Event('change'))});
$('jump').addEventListener('input',e=>{const q=e.target.value.trim();if(q)bud('listen','Looking for “'+q.slice(0,24)+'”…');else bud('idle')});
$('jump').addEventListener('blur',()=>{if(BUD.el&&BUD.el.classList.contains('listen'))bud('idle')});
function offlineHTML(){const r=KG.meta.repo;return `<h3>Use it offline</h3><ul class="offl"><li><b>Keep a copy:</b> download the offline copy, unzip it and double-click <code>index.html</code>. Everything works with no internet: the map, search, practice, ledger and simulators.${r?` <a class="btn" href="https://github.com/${esc(r)}/archive/refs/heads/main.zip" target="_blank" rel="noopener">Download offline copy (ZIP)</a>`:''}</li><li><b>Install as an app:</b> open the guide's website${r?` (<a href="https://${esc(r.split('/')[0])}.github.io/${esc(r.split('/')[1])}/" target="_blank" rel="noopener">GitHub Pages</a>)`:''} in Chrome or Edge and choose <i>Install</i> from the address bar or menu, or <i>Add to Home screen</i> on a phone. It then opens without internet and updates itself when you are online.</li><li><b>Take your progress with you:</b> Settings › <i>Save backup file</i>, then <i>Restore from file</i> in the other copy or browser.</li></ul>`}
const ENGINE={v:'10.48.0',date:'2026-12-29',changes:['Close simulation: a closing cockpit for a month-end or year-end close. Phases open in order; posting tasks run the guide\'s scenario simulators and post into your practice ledger, some runs fail with a sourced common problem that you fix and rerun, status tasks show what they change, the trial balance check reads your ledger, and the close ends with a summary, the process map of your close and a Markdown runbook.','Study plan: pick a role path (FI consultant, MM/SD consultant, Solution architect) and 14 to 60 days. Each day gives one topic to read, its interview questions and a journal entry to build; every seventh day is a review day with a design case or process twin and a mock exam, and the last two days lead to a final mock exam. A calendar of days with today, done and missed days, catch-up links, a streak, automatic ticks from your progress elsewhere, and an .ics file for your own calendar.','Project simulation: run a practice S/4HANA project phase by phase (Prepare, Explore, Realize, Deploy, Run). Choose the transition path and modules; each phase lists tasks that open topics, design cases, the structure designer, setup groups, ledger challenges, process twins, mock exams and monitoring T-codes, with automatic ticks from your progress, and ends with a quality gate decision. A project health score and a go-live verdict; export the plan as Markdown.','Mind maps: every guide, every module and the Nebula home can be seen as a branching map. Module → topics → key ideas, process steps, T-codes, tables, setup, scenarios, watch-outs and connected topics. Open and close branches, find a word, tap a leaf to open that T-code card, table or topic, and download the map as a picture (SVG), a Markdown outline or OPML for mind-map apps. Open it from the Mind map button, from any topic, or with an address ending #mindmap or #mindmap-<module>.','Process map in the practice ledger: process mining on your own postings. Each scenario run is a case and each document an event; the map shows which step directly followed which and how many cases took each path, with reversals (rework) in red, variants with their share, headline numbers, details for any step, a filter by scenario and by path frequency, a generator for 20 practice runs of a scenario, and the map as an SVG download.','Source lists say when a source page is no longer online.','My progress: a mastery heatmap of every topic from your interview recall, challenges, mock exams and design cases, with weakest topics, role-path progress, and an option to colour the map by mastery.','Role paths in Learn mode (FI consultant, MM/SD consultant, Solution architect) that end in a mock exam.','Timed mock exams: scope, number of questions, time and pass mark; flag questions, navigate freely, then see the score by area, every answer with sources, and send the missed ones to interview practice.','Case lab: architect design cases. Pick an option, write your reasoning, then see how each option plays out, which decision drivers you covered and the sourced model answer with its risks. Answers are saved on this device; export any case as a decision record (Markdown).','Process twin: end-to-end processes that run one set of numbers through every stage across modules, with what-if inputs, each stage\'s T-code, tables, journal entry or reason nothing posts, running balances, what is left open at the end, and posting the whole case to the practice ledger as one run.','Structure designer: build an organizational structure (operating concern, controlling area, company, company codes, plants, storage locations, purchasing and sales organizations with sales areas), see it as a diagram and get it checked against the guide\'s sourced assignment rules. Each object type shows its configuration T-codes and tables. Saved on this device (included in the progress backup); the diagram exports as SVG.','Data model explorer: a Data model button and every table name open a table page with its fields, a link map (check tables from the data dictionary, plus tables that share fields in consecutive scenario steps), the T-codes and scenario steps that write it. Trace a document walks a scenario table by table and shows the fields that carry the link. Find a field lists every table that stores a technical field.','Offline and install: Settings has Save backup file and Restore from file, so all progress (interview schedule, ledger, challenge score, visited topics, corrections, settings) moves between browsers and copies. On the hosted site the guide can be installed as an app that opens without internet. About explains the three ways to use it offline.','Interview practice: new question type Tables and fields. Pick the table a scenario step writes (from the field values it stores), or the technical field name that holds a value in a table, with spaced repetition like the other questions.','T-code cards show where the data goes: the tables a transaction writes or reads, with technical field names and what each field holds.','Scenario steps show their full trail: the accounting entry of that step (or why there is none) and the tables and fields it writes.','New topic tab Build & extend: RICEFW examples, ABAP (released CDS views, clean core) and SAP BTP for the module.','T-code index: long codes such as FAA_CLOSE_FISC_YEARS or ACEPOSTINGRUN no longer run over their description; they wrap inside their column, at underscores where possible.','Interview "Why" explanations show their own sources when they have been checked; unchecked ones keep the unverified badge.','Phones: the Ask box now gets its own full-width row (it was squeezed into a small square), Run tables show the Fiori app under each task instead of in a hidden column, the practice ledger tabs scroll instead of being cut off, and area and galaxy names that would sit at the screen edge or on top of another name move to a free spot instead of disappearing.','Interview practice: type your answer before you see the model answer. The model answer is split into key points, the ones your words match are ticked, and a rating is suggested from how many you covered.','Ledger challenges: build the journal entry for a scenario step yourself (accounts, debit or credit, amounts) and get it checked line by line against the guide\'s simulator, with the correct entry, its sources and a score and streak.','Practice ledger: post any scenario simulator into your own sandbox ledger, then see the journal, a trial balance per currency, account line items with a running balance, and the paths your postings took. Reverse a document, and export everything as CSV or as an OCEL 2.0 event log for process-mining tools.','The page file is about half the size: the guide data is stored compressed and unpacked when the page opens.','Ask the guide: questions like "what is a company code" now lead to the topic that explains it; an exact task name ("create material") finds its T-code; run steps and Fiori apps can be the best match too.','Interview practice uses FSRS spaced repetition: rate each answer Again, Hard, Good or Easy, and each question comes back just before you would forget it. Set your interview date to see how much you are likely to remember on the day. Your earlier progress carries over.','Keyboard and screen reader: opening a window (About, Settings, T-code index, change log and others) moves focus into it, Tab stays inside, and closing returns you where you were. Escape now closes Settings and About even while a field is selected. Button labels now match their visible text.','Works fully offline: the 3D library (three.js, now r187) and the Manrope font are built into the page, so nothing loads from the internet. Connection lines are drawn together, which makes the 3D map lighter on phones.','Page code now built from separate source files with Vite and TypeScript into the same single offline page, with about 10% less code.','A renamed guide keeps your visited topics and saved corrections.','Interview practice: a short "Why" explanation under the model answer where one exists, marked unverified when it has not been checked against SAP.','Interview practice has S/4HANA questions: which T-code replaces an old code (XK01, MBSL, AB01…), and what is different in S/4HANA for MIGO, VA01, FS00, BP and more.','T-code cards show only what is different in S/4HANA; ECC-only labels removed.','ECC vs S/4HANA on T-code cards: a badge (same, changed, new, or not sourced yet) with a one-line note and its source, and the S/4HANA code to use where it changed.','Old ECC T-codes such as XK01 or AB01 open a card that names their S/4HANA replacement; type one in the T-code index or Ask the guide. The index has a new ECC vs S/4HANA filter.','Ask the guide understands common tasks better: "pay a supplier" now leads with the automatic payment run (F110) and manual outgoing payment (F-53), "customer payment" with F-28, supplier and customer invoices with MIRO, FB60 and FB70.','T-code drill in Interview mode: which leading T-code belongs to a Fiori app, and which T-code opens a launchpad tile (from SAP\'s Fiori apps library).','Content written from Claude\'s own SAP knowledge carries an "unverified" badge until it is checked against an SAP source.','Ask the guide: type a task in your own words ("pay a supplier", "reverse a goods receipt"), a T-code or a Fiori app ID in the search box. It answers with the best T-code, its Fiori apps, run steps, topics, scenarios and setup steps, all offline.','Cheat sheet per module: one printable page with daily tasks, T-codes with Fiori app IDs, setup steps, key tables and scenarios.','T-codes & Fiori: SAP\'s full catalog of classic T-codes and Fiori apps, searchable by module, with an Old → New translator (T-code to Fiori app and back).','Every T-code in the catalog opens a card; full cards show the launchpad name, module and Fiori apps.','Overview topics that have no screens of their own say so on the Understand tab and point to the topics where the work is done.','T-codes that contain a slash, such as V/08 or /IWFND/MAINT_SERVICE, are now recognised as one code and can open their card.','Posting simulators can show messages, such as a budget warning or a blocked posting, next to the entries.','Smarter 3D layout: areas spread evenly over a sphere, closely linked areas sit near each other, and spacing follows each area\'s size, so areas no longer overlap.','Area names never sit on top of each other; at the overview only area names show, topic names appear as you zoom in.','Tap an area name to fly to that area. In the Knowledge Nebula, tap a galaxy name to fly into that guide.','Where-you-are trail under the title: Knowledge Nebula › guide › area › topic, each part tappable.','Moving between the Nebula and a guide zooms out, then flies in; going back starts inside the galaxy you left.','Suggest a correction on any topic, T-code card or scenario: saved on your device, shown next to the original, and can be sent to the guide owner.'],prev6:['T-code cards: tap a highlighted T-code for what it does, how you run it, why, and what it changes (documents, ledgers, stock, Controlling, status).','Scenarios tab: business situations with steps, journal entries, a posting simulator with T-accounts, what changes in each module, common problems and an interview angle. Scenarios can play on the map.','T-code index: every T-code in the guide in one searchable list, filtered by area or by what it changes.','Accounting concept topics show how SAP carries each concept out.'],prev:['Fly-through camera: opening a topic swoops in and pulls back. Settings offers Overview, Chase and First person, plus Fast mode.','Lit routes: a signal travels along the connecting lines from the last topic to the next one, also on each journey step.','Deeper space: three drifting star layers, dust, a soft cloud behind each area and a glow around every topic.','Visited topics glow brighter on the 3D map and carry a tick in the area list. Progress is saved only on this device and can be reset in Settings.','A guide star reacts to searching, interview answers and finished areas. It never writes answers.','Optional short sounds (off by default), a 30 or 60 fps cap, and Space effects that follow your device’s reduced-motion setting.']};
$('logbody').innerHTML=`<p class="sub">Guide version ${esc(KG.meta.guideVersion)} · map engine ${ENGINE.v} · last updated ${esc(KG.meta.lastUpdated)}</p>`+KG.meta.changelog.map(c=>`<h3>${esc(c.version)} · ${esc(c.date)}</h3><ul>${c.changes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')+
 `<h3>Map engine ${ENGINE.v} · ${ENGINE.date}</h3><ul>${ENGINE.changes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Map engine 6.0.0 · 2026-12-14</h3><ul>${ENGINE.prev6.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Map engine 5.0.0 · 2026-12-13</h3><ul>${ENGINE.prev.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>How to read this guide</h3><ul><li>Every statement has a numbered source. Yellow numbers: ${esc(U.tier1)} (Tier 1); outlined numbers: ${esc(U.tier2)}.</li><li>Grey chips say which release or edition a statement is valid for.</li><li>Tier 4 sources are partner or analyst opinion and never the only source for a technical fact.</li><li>The Switching lens shows analogies to help orientation; they are not specifications.</li></ul>`;
$('logbtn').onclick=()=>{$('log').classList.add('show');$('logclose').focus()};
$('logclose').onclick=()=>$('log').classList.remove('show');
{const AB=KG.meta.about;var ABL=[].concat(AB&&typeof AB==='object'&&!Array.isArray(AB)?Object.values(AB):AB||[])}$('abtbody').innerHTML=ABL.map(x=>'<p>'+esc(x)+'</p>').join('')+offlineHTML();$('abtbtn').onclick=()=>{$('abt').classList.add('show');$('abtclose').focus()};$('abtclose').onclick=()=>$('abt').classList.remove('show');
$('log').addEventListener('click',e=>{if(e.target.id==='log')$('log').classList.remove('show')});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('fix').classList.contains('show')){$('fix').classList.remove('show');return}
 if(e.key==='Escape'&&['tcd','cs','tix','ask','led','dm','os','pt'].some(i=>$(i).classList.contains('show'))){const i=['tcd','cs','tix','ask','led','dm','os','pt'].find(i=>$(i).classList.contains('show'));$(i).classList.remove('show');return}
 if(e.key!=='Escape'&&e.target.matches('input,select,textarea'))return;
 if(e.key==='Escape'){if($('iv').classList.contains('show')||$('ln').classList.contains('show')){$('iv').classList.remove('show');$('ln').classList.remove('show');setMode('explore',true)}else if($('set').classList.contains('show'))$('set').classList.remove('show');else if($('jlist').classList.contains('show')){$('jlist').classList.remove('show');if(!journey)setMode('explore',true)}else if($('abt').classList.contains('show'))$('abt').classList.remove('show');else if($('log').classList.contains('show'))$('log').classList.remove('show');else if(sel)closeTopic();else if(journey)stopJourney()}

 if(V3on&&sel&&!journey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const nb=KG.edges.filter(x=>x.from===sel||x.to===sel).map(x=>x.from===sel?x.to:x.from);if(nb.length){const i=(nb.indexOf(V3.last)+(e.key==='ArrowRight'?1:-1)+nb.length)%nb.length;V3.last=nb[i];openTopic(nb[i])}}
 if(e.key==='Home'&&!journey){if(sel)closeTopic();else fitAll()}
 if(journey&&!sel){if(e.key==='ArrowRight'&&jstep<journey.steps.length-1){jstep++;renderJourney()}if(e.key==='ArrowLeft'&&jstep>0){jstep--;renderJourney()}}});

// ---- start
fitAll();
const h0=location.hash.slice(1),ht=h0.replace(/^topic-/,''),hj=h0.replace(/^journey-/,'');
if(/^mindmaps?(-|$)/.test(h0))setTimeout(()=>mmOpen(h0.includes('-')?'m:'+h0.slice(h0.indexOf('-')+1):'mm',true),60);else if(byId[ht])setTimeout(()=>openTopic(ht),60);else if(h0.startsWith('journey-')&&KG.flows.some(f=>f.id===hj))setTimeout(()=>startJourney(hj),60);
// ---- modes
const MODES={explore:'mExplore',process:'mProcess',learn:'mLearn',interview:'mInterview'};
function setMode(m,quiet){Object.entries(MODES).forEach(([k,id])=>$(id).setAttribute('aria-pressed',String(k===m)));
 if(quiet)return;say({explore:'Explore mode',process:'Process mode: pick a journey',learn:'Learn mode: pick an area',interview:'Interview practice'}[m]);
 ['jlist','ln','iv'].forEach(d=>$(d).classList.remove('show'));
 if(m!=='process'&&journey)stopJourney();if(m!=='learn'&&LRN){LRN=null}
 if(m!=='explore'&&sel&&m!=='learn')closeTopic();
 if(m==='process'){$('jlist').classList.add('show');const b=$('jlbody').querySelector('button');if(b)b.focus()}
 if(m==='learn'){$('ln').classList.add('show');const b=$('lnbody').querySelector('button');if(b)b.focus()}
 if(m==='interview'){ivRender();$('iv').classList.add('show');const b=$('ivgo')||$('ivclose');b.focus()}
try{history.replaceState(null,'',m==='learn'||m==='interview'?'#mode-'+m:location.pathname+location.search)}catch(e){}}
Object.entries(MODES).forEach(([k,id])=>$(id).onclick=()=>setMode(k));
if(!KG.flows.length)$('mProcess').hidden=true;
// ---- settings
const OPTS=[['v','Map view',[['3d','3D'],['flat','Flat']],'3D needs graphics support; the flat map always works.'],
 ['q','3D quality',[['auto','Auto'],['high','High'],['low','Low']],'Auto lowers detail if the map runs slowly.'],
 ['m','Motion',[['system','Follow my device'],['full','Full'],['reduced','Reduced']],'Reduced jumps instead of flying and stops journey animations.'],
 ['l','Topic names in 3D',[['near','Nearby only'],['all','All']],''],
 ['cam','Camera when you open a topic',[['overview','Overview'],['chase','Chase'],['fp','First person']],'Overview swoops in and pulls back. Chase follows the signal along the connecting lines. First person rides the lines.'],
 ['fast','Fast mode',[['off','Off'],['on','On']],'On skips the fly-through and moves straight to the topic.'],
 ['fx','Space effects',[['system','Follow my device'],['full','Full'],['reduced','Reduced']],'Stars, dust, area clouds and glow. Reduced turns them off and saves battery.'],
 ['fps','Frame rate',[['60','60 fps'],['30','30 fps']],'30 fps saves battery on phones and laptops.'],
 ['snd','Sound',[['off','Off'],['chime','Chime'],['soft','Soft'],['blip','Blip']],'Short tones when you arrive at a topic, answer a question or finish an area.'],
 ['bud','Guide star',[['on','Show'],['off','Hide']],'A small star that reacts to what you do. It does not write answers.']];
function setHTML(){$('setbody').innerHTML=OPTS.map(([k,t,os,h])=>`<fieldset><legend>${t}</legend><div class="opts">${os.map(([v,l])=>`<label><input type="radio" name="s-${k}" value="${v}" ${SET[k]===v?'checked':''}>${l}</label>`).join('')}</div>${h?`<p>${h}</p>`:''}</fieldset>`).join('')+`<fieldset><legend>Your progress</legend><p>You have visited ${KG.nodes.filter(n=>WOKE.has(n.id)).length} of ${KG.nodes.length} ${esc(U.itemWord||'topics')}. It is saved only on this device.</p><div class="opts"><button class="btn" id="wreset">Start again</button></div></fieldset><fieldset><legend>Back up or move all progress</legend><p>Saves everything in one file: interview schedule, practice ledger, challenge score, visited topics, corrections and settings. Restore it in any browser or copy of this guide, online or offline.</p><div class="opts"><button class="btn" id="bksave">Save backup file</button><button class="btn" id="bkload">Restore from file</button><input type="file" id="bkfile" accept=".json,application/json" hidden></div><p id="bkmsg" class="note" role="status"></p></fieldset><fieldset><legend>Your corrections</legend><p>${FIX.length} saved on this device. They show on the topics they belong to.</p>${FIX.length?'<div class="opts"><button class="btn" id="fixall">Copy all as text</button><button class="btn" id="fixclr">Delete all</button></div>':''}</fieldset>`+(V3fail?`<p>${esc(V3fail)}</p>`:'')}
$('setbody').addEventListener('click',e=>{if(e.target.id==='bksave'){let b;try{b=BK.collect(localStorage,document.title)}catch(err){$('bkmsg').textContent='This browser blocks saved progress here.';return}fileDL(BK.fileName(document.title),JSON.stringify(b,null,1),'application/json',t=>{$('bkmsg').textContent=t});return}
 if(e.target.id==='bkload'){$('bkfile').click();return}
 if(e.target.id==='fixall'){const t=FIX.map(fixText).join('\n\n----\n\n');try{navigator.clipboard.writeText(t).then(()=>say('Copied'))}catch(err){}return}
 if(e.target.id==='fixclr'){if(e.target.dataset.sure){FIX=[];fixSave();setHTML();fixRefresh()}else{e.target.dataset.sure='1';e.target.textContent='Tap again to delete all'}return}
 if(e.target.id==='wreset'){WOKE=new Set();wsave();if(V3)V3.wake();setHTML();if(sel){const s=$('pbody').scrollTop;$('pbody').innerHTML=topicHTML(byId[sel]);$('pbody').scrollTop=s}say('Progress cleared')}});
$('setbtn').onclick=()=>{setHTML();$('set').classList.add('show');$('setclose').focus()};
$('setclose').onclick=()=>$('set').classList.remove('show');
$('set').addEventListener('click',e=>{if(e.target.id==='set')$('set').classList.remove('show')});
$('setbody').addEventListener('change',e=>{if(e.target.id==='bkfile'){const f=e.target.files&&e.target.files[0];if(!f)return;f.text().then(t=>{const n=BK.restore(localStorage,t);$('bkmsg').textContent='Restored '+n+' saved items. Reloading…';setTimeout(()=>location.reload(),900)}).catch(err=>{$('bkmsg').textContent=(err&&err.message)||'Could not read the file.'});return}
 const k=e.target.name.slice(2);SET[k]=e.target.value;saveSet();if(k==='v')setView(SET.v);if(k==='bud')budShow();if(k==='snd')tone('arrive');if(V3){V3.quality();V3.fx();V3.kick()}if(journey)animate()});
budInit();
new MutationObserver(()=>document.body.classList.toggle('ivo',$('iv').classList.contains('show'))).observe($('iv'),{attributes:true,attributeFilter:['class']});
$('vtog').onclick=()=>{SET.v=V3on?'flat':'3d';saveSet();setView(SET.v)};
let V3fail='';
function note(t){const n=$('note3');n.textContent=t;n.classList.add('show');clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove('show'),6000)}
function setView(v){
 if(v==='3d'&&!V3){if(V3fail){note(V3fail);SET.v='flat'}else load3D();v='flat'}
 V3on=v==='3d'&&!!V3;document.body.classList.toggle('v3',V3on);$('vtog').textContent=V3on?'Flat':'3D';
 $('vtog').setAttribute('aria-label',V3on?'Switch to the flat map':'Switch to the 3D map');
 if(V3on){V3.resize();V3.journey(journey?journey.steps.slice(0,jstep+1).map(s=>s.node):null)}
 highlight();if(journey)fitNodes(journey.steps.map(s=>s.node),1.4);else if(sel)openTopic(sel,true);else fitAll()}
function load3D(){if(load3D.busy)return;load3D.busy=true;
 const t=document.createElement('canvas');let ok=false;try{ok=!!(window.WebGLRenderingContext&&(t.getContext('webgl')||t.getContext('experimental-webgl')))}catch(e){}
 if(!ok){V3fail='This device has no 3D graphics support, so the flat map is shown.';note(V3fail);return}
 try{init3D()}catch(e){console.error(e);V3fail='The 3D map could not start, so the flat map is shown.';note(V3fail)}}

// ---- 3D map
function init3D(){const T=THREE_LITE,cv=$('gl'),lab=$('labels');
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'});r.outputColorSpace=T.LinearSRGBColorSpace;r.setClearColor(0x0b1424,1);
 const scene=new T.Scene();scene.fog=new T.Fog(0x0b1424,170,420);
 const cam=new T.PerspectiveCamera(50,1,.5,2400);
 scene.add(new T.AmbientLight(0xffffff,.62*Math.PI));const dl=new T.DirectionalLight(0xffffff,.75*Math.PI);cam.add(dl);dl.position.set(.4,.8,1);scene.add(cam);
 const COL={};KG.clusters.forEach(c=>{COL[c.id]=c.color?c.color[1]:'#a3b1c2'});const CEN=KG.meta.centre||'';
 // layout (engine 6.1): areas spread evenly on a sphere, areas with many links between them pulled closer, spacing from each area's size
 const ORD=LIVE.slice().sort((a,b)=>(a.ico??99)-(b.ico??99)).map(c=>c.id),NC=ORD.length;
 const P={},cen={},RR={},clOf={};KG.nodes.forEach(n=>clOf[n.id]=n.cluster);
 ORD.forEach(id=>{const k=KG.nodes.filter(n=>n.cluster===id&&n.id!==CEN).length;RR[id]=8+4.2*Math.sqrt(Math.max(1,k-1))});
 const W={},wk=(a,b)=>a<b?a+'|'+b:b+'|'+a;KG.edges.forEach(e=>{const a=clOf[e.from],b=clOf[e.to];if(a&&b&&a!==b&&RR[a]&&RR[b])W[wk(a,b)]=(W[wk(a,b)]||0)+1});
 // a flat galaxy disc seen from above at an angle, so no area hides behind another
 const X=ORD.map((id,i)=>{const r=Math.sqrt(i+.5)*28,a=i*2.39996;return[Math.cos(a)*r,Math.sin(a)*r]}),ctr=CEN&&byId[CEN]?16:0;
 if(NC>1){const mw=Math.max(1,...Object.values(W));
  for(let it=0;it<900;it++){const F=X.map(()=>[0,0]),cool=1-it/900;
   for(let i=0;i<NC;i++){const ri=RR[ORD[i]];
    for(let j=i+1;j<NC;j++){const rj=RR[ORD[j]];let dx=X[i][0]-X[j][0],dz=X[i][1]-X[j][1];let d=Math.hypot(dx,dz)||.01;const w=(W[wk(ORD[i],ORD[j])]||0)/mw,need=(ri+rj)*1.4+18;
     let f=need*need/(d*d)*1.2-w*d/need*.9;if(d<need)f+=(need-d)/d*2;const fx=dx/d*f,fz=dz/d*f;F[i][0]+=fx;F[i][1]+=fz;F[j][0]-=fx;F[j][1]-=fz}
    const d0=Math.hypot(X[i][0],X[i][1])||.01,need0=ctr+ri+12;if(ctr&&d0<need0){F[i][0]+=X[i][0]/d0*(need0-d0);F[i][1]+=X[i][1]/d0*(need0-d0)}
    F[i][0]-=X[i][0]*.02;F[i][1]-=X[i][1]*.02}
   X.forEach((x,i)=>{const m=Math.hypot(F[i][0],F[i][1]),lim=6*cool+.4;const k=m>lim?lim/m:1;x[0]+=F[i][0]*k;x[1]+=F[i][1]*k})}
  for(let it=0;it<200;it++){let moved=false;for(let i=0;i<NC;i++)for(let j=i+1;j<NC;j++){const need=(RR[ORD[i]]+RR[ORD[j]])*1.35+16;let dx=X[i][0]-X[j][0],dz=X[i][1]-X[j][1],d=Math.hypot(dx,dz)||.01;
   if(d<need){const k=(need-d)/2/d;X[i][0]+=dx*k;X[i][1]+=dz*k;X[j][0]-=dx*k;X[j][1]-=dz*k;moved=true}}if(!moved)break}}
 const U3=X.map((x,i)=>new T.Vector3(x[0],Math.sin(i*1.7)*5,x[1]));const RAD=1;
 let RX=0;
 ORD.forEach((id,i)=>{const C=U3[i].clone().multiplyScalar(RAD);cen[id]=C;RX=Math.max(RX,C.length()+RR[id]);
  const ms=KG.nodes.filter(n=>n.cluster===id),hub=ms.find(n=>n.id===HUB[id])||ms[0],rest=ms.filter(n=>n!==hub&&n.id!==CEN);
  if(hub&&hub.id!==CEN)P[hub.id]=C.clone();
  const rr=RR[id],N=rest.length;
  rest.forEach((n,k)=>{const y=N>1?1-2*(k+.5)/N:0,rad=Math.sqrt(1-y*y),a=k*Math.PI*(3-Math.sqrt(5));P[n.id]=C.clone().add(new T.Vector3(Math.cos(a)*rad,y,Math.sin(a)*rad).multiplyScalar(rr))})});
 RX=Math.max(RX,60);
 if(CEN&&byId[CEN])P[CEN]=new T.Vector3(0,0,0);
 KG.nodes.forEach((n,i)=>{if(!P[n.id])P[n.id]=new T.Vector3(Math.cos(i)*30,Math.sin(i)*30,0)});
 // nodes: one mesh each, shape by type
 const GEO={module:new T.SphereGeometry(1,24,16),platform:new T.OctahedronGeometry(1.25,0),concept:new T.BoxGeometry(1.5,1.5,1.5)};
 const isHub=id=>Object.values(HUB).includes(id);
 const size=n=>n.id===CEN?5:isHub(n.id)?3.2:1.7+Math.min(deg[n.id]||0,6)*.22;
 const M={},L={};
 KG.nodes.forEach(n=>{const m=new T.Mesh(GEO[n.type]||GEO.module,new T.MeshLambertMaterial({color:COL[n.cluster]||'#a3b1c2',emissive:COL[n.cluster]||'#a3b1c2',emissiveIntensity:.28,transparent:true,opacity:1}));
  m.position.copy(P[n.id]);m.scale.setScalar(size(n));m.userData.id=n.id;scene.add(m);M[n.id]=m;
  const d=document.createElement('div');d.className='lb';d.textContent=n.short||n.title;lab.appendChild(d);L[n.id]=d});
 const CL={};LIVE.forEach(c=>{const d=document.createElement('div');d.className='lb cl';d.style.setProperty('--cc',COL[c.id]);d.textContent=c.title;d.title=c.link?'Enter '+c.title:'Show the '+c.title+' area';d.addEventListener('pointerdown',e=>e.stopPropagation());d.addEventListener('click',e=>{e.stopPropagation();areaGo(c.id)});lab.appendChild(d);CL[c.id]=d});
 // edges: line style by kind
 const KIND={flow:{c:'#86b4ff',o:.6},config:{c:'#ffb27a',o:.55,d:[1.6,1.1]},structure:{c:'#9fb0c8',o:.45,d:[.45,.9]},platform:{c:'#9fb0c8',o:.3}};
 // edges are merged: one draw call per line style (solid and each dash pattern), colour + alpha per vertex
 const EK=KG.edges.map(e=>e.bridge?{c:'#ffe27a',o:.95}:KIND[e.kind]||KIND.platform),ESLOT=[],ETC=new T.Color(),EGRP=new Map();
 EK.forEach((k,i)=>{const key=k.d?k.d.join(','):'-';if(!EGRP.has(key))EGRP.set(key,{k,ix:[]});EGRP.get(key).ix.push(i)});
 EGRP.forEach(({k,ix})=>{const pos=new Float32Array(ix.length*6),col=new Float32Array(ix.length*8);
  ix.forEach((ei,j)=>{const e=KG.edges[ei];P[e.from].toArray(pos,j*6);P[e.to].toArray(pos,j*6+3);ESLOT[ei]=[null,j*8]});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));const ca=new T.BufferAttribute(col,4);g.setAttribute('color',ca);
  const mat=k.d?new T.LineDashedMaterial({vertexColors:true,transparent:true,dashSize:k.d[0],gapSize:k.d[1]}):new T.LineBasicMaterial({vertexColors:true,transparent:true});
  const l=new T.LineSegments(g,mat);if(k.d)l.computeLineDistances();scene.add(l);ix.forEach(ei=>ESLOT[ei][0]=ca)});
 function edgeCol(i,c,o){const[ca,off]=ESLOT[i];ETC.set(c);for(let v=0;v<2;v++){const q=off+v*4;ca.array[q]=ETC.r;ca.array[q+1]=ETC.g;ca.array[q+2]=ETC.b;ca.array[q+3]=o}ca.needsUpdate=true}
 EK.forEach((k,i)=>edgeCol(i,k.c,k.o));
 // ---- space effects: star layers, dust, area clouds, glow halos (engine 5.0)
 const PH=innerWidth<=820;
 function radTex(sz,blobs){const c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d'),h=sz/2;
  if(!blobs){const gr=g.createRadialGradient(h,h,0,h,h,h);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.22,'rgba(255,255,255,.6)');gr.addColorStop(.55,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,sz,sz)}
  else{let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<blobs;i++){const a=rnd()*6.283,d=rnd()*h*.45,x=h+Math.cos(a)*d,y=h+Math.sin(a)*d,r=h*(.3+rnd()*.4);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,'+(.1+rnd()*.12).toFixed(2)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,sz,sz)}}
  const t=new T.CanvasTexture(c);return t}
 const GLOW=radTex(64),CLOUD=radTex(128,16);
 const halo=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:'#ffd84a',transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}));halo.visible=false;halo.renderOrder=1;scene.add(halo);
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const STARS=new T.Group();scene.add(STARS);
 const SL=[[620,PH?260:480,3.2,.012],[820,PH?200:340,4.4,.007],[1020,PH?120:220,6,.0035]].map(([R0,n,sz,sp])=>{const a=new Float32Array(n*3),col=new Float32Array(n*3),cc=new T.Color();
  for(let i=0;i<n;i++){const u=rnd()*2-1,th=rnd()*6.283,rr=Math.sqrt(1-u*u),R1=R0*(.9+rnd()*.2);a.set([Math.cos(th)*rr*R1,u*R1,Math.sin(th)*rr*R1],i*3);const w=rnd();cc.set(w<.15?'#ffd9a0':w<.35?'#a8c4ff':'#ffffff');cc.multiplyScalar(.55+rnd()*.45);col.set([cc.r,cc.g,cc.b],i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('color',new T.BufferAttribute(col,3));
  const pt=new T.Points(g,new T.PointsMaterial({size:sz,sizeAttenuation:false,map:GLOW,vertexColors:true,transparent:true,opacity:.9,depthWrite:false,fog:false,blending:T.AdditiveBlending}));pt.userData.sp=sp;pt.renderOrder=-3;STARS.add(pt);return pt});
 const DN=PH?110:240,da=new Float32Array(DN*3);for(let i=0;i<DN;i++){const u=rnd()*2-1,th=rnd()*6.283,rr=Math.sqrt(1-u*u),R1=40+rnd()*120;da.set([Math.cos(th)*rr*R1,u*R1*.8,Math.sin(th)*rr*R1],i*3)}
 const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(da,3));
 const DUST=new T.Points(dg,new T.PointsMaterial({size:1.6,map:GLOW,color:'#9fb8ff',transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending}));DUST.renderOrder=-2;scene.add(DUST);
 const CLOUDS=new T.Group();scene.add(CLOUDS);
 LIVE.forEach(c=>{for(let i=0;i<(PH?2:3);i++){const m=new T.Sprite(new T.SpriteMaterial({map:CLOUD,color:COL[c.id],transparent:true,opacity:.2+rnd()*.08,depthWrite:false,fog:false,blending:T.AdditiveBlending,rotation:rnd()*6.283}));
  const o=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(RR[c.id]*.6);m.position.copy(cen[c.id]).add(o);m.scale.setScalar(RR[c.id]*2.3+rnd()*RR[c.id]);m.userData.sp=(rnd()-.5)*.00012;m.renderOrder=-2;CLOUDS.add(m)}});
 if(CEN&&P[CEN]){const m=new T.Sprite(new T.SpriteMaterial({map:CLOUD,color:'#ffe9a8',transparent:true,opacity:.16,depthWrite:false,fog:false,blending:T.AdditiveBlending}));m.scale.setScalar(70);m.userData.sp=.00006;m.renderOrder=-2;CLOUDS.add(m)}
 // glow halo per topic; brighter once you have visited it ("woken")
 const G={},WK={};
 KG.nodes.forEach(n=>{const g=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:COL[n.cluster]||'#a3b1c2',transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}));g.position.copy(P[n.id]);g.scale.setScalar(size(n)*4.6);g.renderOrder=-1;scene.add(g);G[n.id]=g});
 const baseCol={};KG.nodes.forEach(n=>baseCol[n.id]=M[n.id].material.color.clone());
 let HM=null;const baseEm={};KG.nodes.forEach(n=>baseEm[n.id]=M[n.id].material.emissive.clone());
 function wake3(id,anim){const ids=id?[id]:KG.nodes.map(n=>n.id);ids.forEach(i=>{const w=WOKE.has(i),m=M[i].material;if(HM){const c=new T.Color(HEATC[HM[i]||0]);m.color.copy(c);m.emissive.copy(c);m.emissiveIntensity=HM[i]?.55:.12;G[i].userData.b=HM[i]?.62:.2;return}m.emissive.copy(baseEm[i]);m.emissiveIntensity=w?.5:.16;m.color.copy(baseCol[i]).multiplyScalar(w?1:.72);G[i].userData.b=w?.62:.2;if(anim&&w)WK[i]=performance.now()});kick()}
 function heat3(map){HM=map;wake3()}
 let lite=false;
 function fx(){const on=!fxOff();STARS.visible=on;DUST.visible=on&&!lite;CLOUDS.visible=on;KG.nodes.forEach(n=>G[n.id].visible=on);
  STARS.children[2].visible=!lite;CLOUDS.children.forEach((m,i)=>m.visible=!lite||i%2===0);kick()}
 // ---- route lighting: a signal runs along the connecting lines from where you were to where you go
 const ADJ={};KG.edges.forEach(e=>{(ADJ[e.from]=ADJ[e.from]||[]).push(e.to);(ADJ[e.to]=ADJ[e.to]||[]).push(e.from)});
 function routeIds(a,b){if(!a||a===b)return[b];const prev={[a]:null},q=[a];let found=false;
  for(let h=0;q.length&&!found&&h<4000;h++){const x=q.shift();for(const y of ADJ[x]||[]){if(y in prev)continue;prev[y]=x;if(y===b){found=true;break}q.push(y)}}
  if(!found)return[a,b];const out=[];for(let x=b;x!==null;x=prev[x])out.unshift(x);return out.length>6?[a,b]:out}
 const RMAX=64,rpos=new Float32Array(RMAX*3),rgeo=new T.BufferGeometry();rgeo.setAttribute('position',new T.BufferAttribute(rpos,3));rgeo.setDrawRange(0,0);
 const RLINE=new T.Line(rgeo,new T.LineBasicMaterial({color:'#ffe27a',transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending}));RLINE.frustumCulled=false;RLINE.renderOrder=2;scene.add(RLINE);
 const HEAD=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:'#fff3c4',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));HEAD.scale.setScalar(9);HEAD.visible=false;HEAD.renderOrder=3;scene.add(HEAD);
 const TRAIL=[];for(let i=0;i<12;i++){const t=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:'#ffd84a',transparent:true,opacity:.5*(1-i/12),depthWrite:false,blending:T.AdditiveBlending}));t.scale.setScalar(5.5*(1-i/16));t.visible=false;t.renderOrder=3;scene.add(t);TRAIL.push(t)}
 let RT=null,cur=null;
 function mkRoute(pts){const seg=[],cum=[0];let L=0;for(let i=1;i<pts.length;i++){const d=pts[i].distanceTo(pts[i-1]);seg.push(d);L+=d;cum.push(L)}return{pts,cum,L}}
 function at(rt,sDist,out){const s=Math.max(0,Math.min(rt.L,sDist));let i=1;while(i<rt.cum.length-1&&rt.cum[i]<s)i++;const a=rt.pts[i-1],b=rt.pts[i],l=rt.cum[i]-rt.cum[i-1]||1;return out.copy(a).lerp(b,(s-rt.cum[i-1])/l)}
 const tv=new T.Vector3(),tv2=new T.Vector3();
 function drawRoute(rt,s){let k=0;rt.pts.forEach((p,i)=>{if(rt.cum[i]<=s&&k<RMAX-1){rpos.set([p.x,p.y,p.z],k*3);k++}});at(rt,s,tv);rpos.set([tv.x,tv.y,tv.z],k*3);k++;rgeo.attributes.position.needsUpdate=true;rgeo.setDrawRange(0,k);
  HEAD.visible=s<rt.L;HEAD.position.copy(tv);TRAIL.forEach((t,i)=>{const ss=s-(i+1)*Math.min(3.2,rt.L/30);t.visible=s<rt.L&&ss>0;if(t.visible)at(rt,ss,t.position)})}

 const tgt=new T.Vector3(),sph={th:4.398,ph:.5,d:Math.max(160,RX*2.3)},MAXD=Math.max(520,RX*5);let vth=0,vph=0,tw=null,looping=false,last=null,frames=[],pr=1;
 const pw=()=>{const w=innerWidth;if(w<=820)return 0;return $('panel').classList.contains('open')?580:$('jcard').classList.contains('show')?450:0};
 function place(){sph.ph=Math.max(.15,Math.min(Math.PI-.15,sph.ph));sph.d=Math.max(14,Math.min(MAXD,sph.d));
  cam.position.set(tgt.x+sph.d*Math.sin(sph.ph)*Math.sin(sph.th),tgt.y+sph.d*Math.cos(sph.ph),tgt.z+sph.d*Math.sin(sph.ph)*Math.cos(sph.th));cam.lookAt(tgt)}
 function quality(){const dpr=devicePixelRatio||1,ph=innerWidth<=820;pr=SET.q==='low'?1:SET.q==='high'?Math.min(dpr,2):Math.min(dpr,ph?1.5:2);r.setPixelRatio(pr)}
 function resize(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;const o=pw(),jc=$('jcard'),hh=document.querySelector('header').offsetHeight,oy=innerWidth<=820&&jc.classList.contains('show')?(Math.min(jc.offsetHeight,h*.6)-hh)/2:-hh/2;if(o||oy)cam.setViewOffset(w,h,o/2,oy,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();kick()}
 const v=new T.Vector3();
 function labels(){const w=cv.clientWidth,h=cv.clientHeight;const OV=sph.d>RX*1.05;const near=SET.l==='all'?1e9:OV?0:Math.max(70,sph.d*.75);
  const RE=w-pw(),TOP=document.querySelector('header').offsetHeight,cand=[],box=[];
  // area names first, nearest first, never on top of each other
  const showCl=sph.d>RX*.5&&!HL.any,cls=[];
  const spot=(c,dy)=>{v.copy(cen[c.id]);v.y+=dy;v.project(cam);return{x:(v.x+1)/2*w,y:(1-v.y)/2*h,z:v.z}};
  LIVE.forEach(c=>{const d=CL[c.id],a=spot(c,RR[c.id]+4);if(!showCl||a.z>=1){d.style.display='none';return}const b2=spot(c,-RR[c.id]-4),m=spot(c,0);cls.push({d,z:a.z,opts:[a,b2,{x:m.x+RR[c.id]*900/Math.max(1,sph.d)*.5,y:m.y,z:m.z}]})});
  cls.sort((a,b)=>a.z-b.z).forEach(c=>{const d=c.d;d.style.display='block';d._w=d._w||d.offsetWidth||120;
   const cx=o=>({x:Math.min(Math.max(o.x,d._w/2+8),RE-d._w/2-8),y:o.y,z:o.z});const ok=[...c.opts,...c.opts.map(cx),...c.opts.flatMap(o=>[-18,18].map(dy=>cx({x:o.x,y:o.y+dy,z:o.z})))].find(o=>{const l=o.x-d._w/2-6,rr=o.x+d._w/2+6,t=o.y-13,b=o.y+13;return !(t<TOP||rr>RE-2||l<2||b>h-2||box.some(q=>l<q[2]&&rr>q[0]&&t<q[3]&&b>q[1]))});
   if(!ok){d.style.display='none';return}box.push([ok.x-d._w/2-6,ok.y-13,ok.x+d._w/2+6,ok.y+13]);d.style.transform=`translate(${ok.x}px,${ok.y}px) translate(-50%,-50%)`;d.classList.remove('dim')});
  KG.nodes.forEach(n=>{const d=L[n.id],m=M[n.id];v.copy(m.position).project(cam);const vis=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;
   const dist=cam.position.distanceTo(m.position);const want=vis&&(HL.any?HL.on.has(n.id)||n.id===hov:(n.id===hov||isHub(n.id)&&!OV||dist<near));
   if(!want){d.classList.remove('show');return}cand.push({n,d,dist,x:(v.x+1)/2*w,y:(1-v.y)/2*h+size(n)*900/Math.max(dist,1)*.9+6,p:n.id===HL.sel?0:n.id===hov?1:HL.on.has(n.id)?2:isHub(n.id)?3:4})});
  cand.sort((a,b)=>a.p-b.p||a.dist-b.dist);
  cand.forEach(c=>{const d=c.d;d.classList.add('show');d._w=d._w||d.offsetWidth||c.n.title.length*7;const l=c.x-d._w/2-4,rr=c.x+d._w/2+4,t=c.y-2,b=c.y+18;
   if(c.p>1&&(rr>RE-8||t<TOP||box.some(o=>l<o[2]&&rr>o[0]&&t<o[3]&&b>o[1]))){d.classList.remove('show');return}
   box.push([l,t,rr,b]);d.style.transform=`translate(${c.x}px,${c.y}px) translateX(-50%)`;d.classList.toggle('on',c.n.id===HL.sel)})}
 // journey path: tube along visited steps and a pulse on the latest leg
 let path=null,pulse=null,leg=null;
 function journey3(ids){if(path){scene.remove(path);path.geometry.dispose()}path=null;leg=null;if(pulse)pulse.visible=false;
  if(!ids||ids.length<1){kick();return}
  const pts=[];ids.forEach(id=>{const p=P[id];if(!pts.length||!pts[pts.length-1].equals(p))pts.push(p)});
  if(pts.length>1){const cp=new T.CurvePath();for(let i=1;i<pts.length;i++)cp.add(new T.LineCurve3(pts[i-1],pts[i]));
   path=new T.Mesh(new T.TubeGeometry(cp,Math.max(8,pts.length*12),.45,6,false),new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.85}));scene.add(path)}
  const a=P[ids[Math.max(0,ids.length-2)]],b=P[ids[ids.length-1]];
  if(!a.equals(b)){leg=[a,b];if(!pulse){pulse=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:'#ffffff',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pulse.scale.setScalar(6);pulse.renderOrder=3;scene.add(pulse)}pulse.visible=true;pulse.position.copy(b)}
  kick()}
 // highlight
 const HL={on:new Set(),eon:new Set(),sel:null,any:false};
 function hl(on,eon,s){HL.on=on;HL.eon=eon;HL.sel=s;HL.any=on.size>0;
  KG.nodes.forEach(n=>{const m=M[n.id],dm=HL.any&&!on.has(n.id);m.material.opacity=dm?.18:1;m.material.depthWrite=!dm;G[n.id].userData.dim=dm});
  EK.forEach((k,i)=>{if(eon.has(i))edgeCol(i,'#ffd84a',1);else edgeCol(i,k.c,HL.any?.07:k.o)});
  CLOUDS.children.forEach(m=>{if(m.userData.o===undefined)m.userData.o=m.material.opacity;m.material.opacity=m.userData.o*(HL.any?.35:1)});if(s&&M[s]){halo.visible=true;halo.position.copy(M[s].position);halo.scale.setScalar(size(byId[s])*7)}else halo.visible=false;kick()}
 // camera moves
 // tw: plain eased tween of target + distance. FT: fly-through (arc or ride along the route, then pull back)
 let FT=null;const look=new T.Vector3();
 function adopt(lk){tgt.copy(lk);const o=tv2.copy(cam.position).sub(tgt);sph.d=Math.max(14,o.length());sph.ph=Math.acos(Math.max(-1,Math.min(1,o.y/sph.d)));sph.th=Math.atan2(o.x,o.z)}
 function fly(to,d,dest){RT=null;
  if(still()){FT=null;tw=null;tgt.copy(to);sph.d=d;place();rgeo.setDrawRange(0,0);HEAD.visible=false;TRAIL.forEach(t=>t.visible=false);kick();return}
  const from=cur;if(dest)cur=dest;
  if(!dest||SET.fast==='on'){FT=null;tw={a:tgt.clone(),b:to.clone(),da:sph.d,db:d,t0:performance.now(),dur:dest?380:750};
   if(dest&&from&&from!==dest){RT=Object.assign(mkRoute(routeIds(from,dest).map(i=>P[i])),{t0:performance.now(),dur:450,hold:500})}kick();return}
  const B=P[dest];const ids=from&&from!==dest?routeIds(from,dest):null;const rt=mkRoute(ids?ids.map(i=>P[i]):[tgt.clone(),B.clone()]);
  const near=Math.max(40,size(byId[dest])*12);
  const ride=SET.cam!=='overview'&&rt.L>8;
  const dur=ride?Math.max(1300,Math.min(2800,rt.L*11)):1150;
  if(ids)RT=Object.assign(rt,{t0:performance.now(),dur:ride?dur+350:dur*.85,hold:900});
  FT={ride,rt,B:B.clone(),C:to.clone(),near,db:d,t0:performance.now(),dur,pull:650,
   a:tgt.clone(),da:sph.d,cp:cam.position.clone(),ctrl:tgt.clone().lerp(B,.5).add(new T.Vector3().setFromMatrixColumn(cam.matrix,1).multiplyScalar(Math.min(60,tgt.distanceTo(B)*.35)))};
  tw=null;kick()}
 const ez=u=>u<.5?2*u*u:1-((-2*u+2)**2)/2,ez3=u=>1-(1-u)**3;
 function stepFT(t){const f=FT,u=Math.min(1,(t-f.t0)/f.dur);
  if(u<1){if(!f.ride){const e=ez(u),a=f.a,b=f.B,c=f.ctrl,w=1-e;tgt.set(w*w*a.x+2*w*e*c.x+e*e*b.x,w*w*a.y+2*w*e*c.y+e*e*b.y,w*w*a.z+2*w*e*c.z+e*e*b.z);
    sph.d=f.da+(f.near-f.da)*ez3(u);place();return}
   // ride: chase sits behind and above the signal, first person rides just behind it
   const pre=Math.min(.22,420/f.dur),e=ez(u),sDist=e*f.rt.L,fp=SET.cam==='fp';
   const back=fp?13:Math.max(24,f.rt.L*.5),upk=fp?1.5:back*.4,ahead=fp?6:0;
   at(f.rt,sDist-back,tv);const up=tv2.set(0,1,0);const pos=tv.clone().addScaledVector(up,upk);
   const lk=at(f.rt,sDist+ahead,new T.Vector3());
   if(u<pre){const k=ez(u/pre);pos.lerpVectors(f.cp,pos,k);lk.lerpVectors(f.a,lk,k)}
   cam.position.copy(pos);cam.lookAt(lk);look.copy(lk);return}
  if(!f.pulled){f.pulled=true;f.t1=t;if(f.ride){adopt(f.B)}f.da2=sph.d;f.a2=tgt.clone();tone('arrive')}
  const v2=Math.min(1,(t-f.t1)/f.pull),e=ez(v2);tgt.lerpVectors(f.a2,f.C,e);sph.d=f.da2+(f.db-f.da2)*e;place();if(v2>=1)FT=null}
 function focus(ids,dest){const pts=ids.map(id=>P[id]).filter(Boolean);if(!pts.length)return;const c=new T.Vector3();pts.forEach(p=>c.add(p));c.multiplyScalar(1/pts.length);
  let rad=0;pts.forEach(p=>rad=Math.max(rad,p.distanceTo(c)));const asp=Math.min(1,cam.aspect||1),H=cv.clientHeight||1,eff=Math.max(.45,(H-document.querySelector('header').offsetHeight)/H);fly(c,Math.max(62,(rad*2.3+24)/Math.max(.55,asp)/eff),dest)}
 function home(){const ids=KG.nodes.map(n=>n.id);focus(ids)}
 const lastCam=new T.Matrix4();let lastFrame=0,lastT=0,labDirty=true;
 // render on demand: keep going while damping, tweens or the pulse move
 function kick(){labDirty=true;if(!looping){looping=true;last=null;requestAnimationFrame(loop)}}
 const amb=()=>V3on&&!fxOff()&&!still()&&!document.hidden;
 function loop(t){let busy=false;
  const cap=SET.fps==='30'?30:60;if(lastFrame&&t-lastFrame<1000/cap-4){requestAnimationFrame(loop);return}
  const dt=lastFrame?Math.min(100,t-lastFrame):16;lastFrame=t;
  if(FT){stepFT(t);busy=true}
  else{if(tw){const u=Math.min(1,(t-tw.t0)/tw.dur),e=ez(u);tgt.lerpVectors(tw.a,tw.b,e);sph.d=tw.da+(tw.db-tw.da)*e;if(u>=1)tw=null;busy=true}
   if(Math.abs(vth)>1e-4||Math.abs(vph)>1e-4){sph.th+=vth;sph.ph+=vph;vth*=.9;vph*=.9;busy=true}
   place()}
  if(leg&&pulse&&pulse.visible&&journey&&!still()){const u=(t%1600)/1600;pulse.position.lerpVectors(leg[0],leg[1],u);busy=true}
  if(RT){const u=Math.min(1,(t-RT.t0)/RT.dur);drawRoute(RT,ez(u)*RT.L);const fade=u>=1?1-(t-RT.t0-RT.dur)/RT.hold:1;RLINE.material.opacity=Math.max(0,fade);if(fade<=0){RT=null;rgeo.setDrawRange(0,0);HEAD.visible=false;TRAIL.forEach(x=>x.visible=false)}busy=true}
  // ambient motion
  STARS.position.copy(cam.position);
  if(amb()){SL.forEach(l=>l.rotation.y+=l.userData.sp*dt/1000);DUST.rotation.y+=.012*dt/1000;DUST.position.y=Math.sin(t/4000)*2;CLOUDS.children.forEach(m=>m.material.rotation+=m.userData.sp*dt);busy=true}
  KG.nodes.forEach((n,i)=>{const g=G[n.id],b=g.userData.b||.2;let o=b*(g.userData.dim?.12:1);if(amb()&&WOKE.has(n.id))o*=.86+.14*Math.sin(t/900+i);
   const w=WK[n.id];if(w!==undefined){const k=(t-w)/1100;if(k>=1)delete WK[n.id];else{o=Math.max(o,1-k*.5);g.scale.setScalar(size(n)*4.6*(1+1.6*Math.sin(Math.PI*k)));busy=true}}if(w!==undefined&&!WK[n.id])g.scale.setScalar(size(n)*4.6);g.material.opacity=o});
  scene.fog.near=Math.max(10,sph.d-60);scene.fog.far=sph.d+Math.max(240,RX*1.7);r.render(scene,cam);
  cam.updateMatrixWorld();if(labDirty||!lastCam.equals(cam.matrixWorld)){labels();lastCam.copy(cam.matrixWorld);labDirty=false}
  if(last!==null&&SET.q==='auto'){frames.push(t-last);if(frames.length>=60){const avg=frames.reduce((a,b)=>a+b,0)/frames.length;frames=[];const lim=cap===30?50:34;if(avg>lim&&pr>1){pr=Math.max(1,pr-.5);r.setPixelRatio(pr);resize()}else if(avg>lim&&!lite){lite=true;fx()}}}
  last=t;if(busy)requestAnimationFrame(loop);else{looping=false;frames=[];lastFrame=0}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
 // pointer: drag turns, two fingers pinch and pan, wheel zooms, tap picks the nearest topic on screen
 const pts=new Map();let moved=0,pinch=null,prev=null,hov=null;
 function pick(x,y){const b=cv.getBoundingClientRect(),w=b.width,h=b.height;let best=null,bd=1e9;
  KG.nodes.forEach(n=>{const m=M[n.id];if(HL.any&&!HL.on.has(n.id)&&m.material.opacity<.5&&!journey)return;v.copy(m.position).project(cam);if(v.z>1)return;
   const sx=(v.x+1)/2*w,sy=(1-v.y)/2*h,dd=Math.hypot(sx-x,sy-y),rad=Math.max(16,size(n)*900/Math.max(cam.position.distanceTo(m.position),1));if(dd<rad&&dd<bd){bd=dd;best=n.id}});return best}
 cv.addEventListener('pointerdown',e=>{e.stopPropagation();cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;prev={x:e.clientX,y:e.clientY,b:e.button,s:e.shiftKey};vth=vph=0;tw=null;if(FT){if(FT.ride&&!FT.pulled)adopt(look);FT=null}
  if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2}}});
 const panBy=(dx,dy)=>{const s=sph.d*.0016;const right=new T.Vector3().setFromMatrixColumn(cam.matrix,0),up=new T.Vector3().setFromMatrixColumn(cam.matrix,1);tgt.addScaledVector(right,-dx*s).addScaledVector(up,dy*s)};
 cv.addEventListener('pointermove',e=>{e.stopPropagation();if(!pts.has(e.pointerId)){if(e.pointerType==='mouse'){const b=cv.getBoundingClientRect();const id=pick(e.clientX-b.left,e.clientY-b.top);if(id!==hov){hov=id;cv.classList.toggle('hov',!!id);kick()}}return}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;sph.d*=pinch.d/d;panBy(mx-pinch.mx,my-pinch.my);pinch={d,mx,my};moved=99;kick();return}
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y;moved+=Math.abs(dx)+Math.abs(dy);prev.x=e.clientX;prev.y=e.clientY;if(moved<=5)return;
  if(prev.b===2||prev.s)panBy(dx,dy);else{vth=-dx*.005;vph=-dy*.005;sph.th+=vth;sph.ph+=vph}kick()});
 const up=e=>{e.stopPropagation();pts.delete(e.pointerId);if(pts.size<2)pinch=null;
  if(moved<=5&&e.type==='pointerup'&&pts.size===0){const b=cv.getBoundingClientRect();const id=pick(e.clientX-b.left,e.clientY-b.top);if(id){if(journey){const i=journey.steps.findIndex(s=>s.node===id);if(i>=0){playing=false;jstep=i;renderJourney();return}}openTopic(id)}}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();tw=null;if(FT){if(FT.ride&&!FT.pulled)adopt(look);FT=null}sph.d*=e.deltaY<0?.9:1.11;kick()},{passive:false});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();V3=null;V3fail='The 3D view stopped (the graphics context was lost), so the flat map is shown.';SET.v='flat';setView('flat');note(V3fail)});
 cv.tabIndex=0;
 function out(cb){FT=null;RT=null;tw={a:tgt.clone(),b:tgt.clone(),da:sph.d,db:Math.min(MAXD,sph.d*3.2),t0:performance.now(),dur:560};kick();setTimeout(cb,580)}
 function into(id,cb){if(!cen[id]){out(cb);return}FT=null;RT=null;tw={a:tgt.clone(),b:cen[id].clone(),da:sph.d,db:Math.max(14,RR[id]*.7),t0:performance.now(),dur:760};kick();setTimeout(cb,780)}
 V3={home,focus,hl,resize,kick,quality,out,into,journey:journey3,zoom:f=>{tw=null;FT=null;sph.d*=f;kick()},wake:wake3,heat:heat3,fx,last:null};if(MHEAT)setTimeout(applyHeat,0);
 // arriving from another page of the Nebula: start far out (or inside the galaxy you came from) and fly to the view
 try{const f=sessionStorage.getItem('kn-fly'),fr=sessionStorage.getItem('kn-from');sessionStorage.removeItem('kn-fly');sessionStorage.removeItem('kn-from');
  if(f&&!still()){if(f==='back'&&fr&&cen[fr]){tgt.copy(cen[fr]);sph.d=Math.max(14,RR[fr]*.7)}else sph.d=Math.min(MAXD,sph.d*3.2)}}catch(e){}
 quality();wake3();fx();place();setView('3d')}
if(SET.v==='3d')load3D();
// ---- question bank (interview practice): self-check questions plus T-code questions built from sourced rows
const hsh=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))|0;return (h>>>0).toString(36)};
const BANK=[];
KG.nodes.forEach(n=>((n.topic||{}).quiz||[]).forEach(q=>BANK.push({id:'q:'+n.id+':'+hsh(q[0]),k:'open',n:n.id,cl:n.cluster,q:q[0],a:q[1],s:q[2]||[]})));
SCN.forEach(s=>byId[s.node]&&(s.interview||[]).forEach(q=>BANK.push({id:'s:'+s.id+':'+hsh(q[0]),k:'open',n:s.node,cl:byId[s.node].cluster,q:q[0],a:q[1],s:s.s||[]})));
{const TC=/^[A-Z][A-Z0-9_]{1,}[A-Z0-9_.-]*$|^F[.-][0-9A-Z]+$/,rows=[];
 KG.nodes.forEach(n=>{const t=n.topic||{};(t.where||[]).forEach(r=>rows.push([n,r[0],r[1],r[4]]));(t.config||[]).forEach(g=>g.rows.forEach(r=>rows.push([n,r[0],r[2],r[5]])))});
 const byT={},byA={};rows.forEach(([n,a,t])=>{if(!t)return;const al=a.toLowerCase();(byT[t]=byT[t]||new Set()).add(al);(byA[al]=byA[al]||new Set()).add(t)});
 const seen=new Set();rows.forEach(([n,a,t,s])=>{if(!t||!TC.test(t)||seen.has(t))return;const al=a.toLowerCase();if(byT[t].size>1||byA[al].size>1)return;seen.add(t);
  BANK.push({id:'t:'+t,k:'tcode',n:n.id,cl:n.cluster,q:a,a:t,s:s||[]})});
 BANK.filter(b=>b.k==='tcode').forEach(b=>{const same=BANK.filter(x=>x.k==='tcode'&&x.a!==b.a&&x.cl===b.cl),pool=same.length>=3?same:BANK.filter(x=>x.k==='tcode'&&x.a!==b.a);b.pool=pool.map(x=>x.a)});
 if(CATD){const D=[];const home=k=>{const n=KG.nodes.find(n=>{const t=n.topic||{};return (t.where||[]).some(r=>tcSplit(r[1]).map(x=>x.trim()).includes(k))});return n||null};
  Object.entries(CATA).forEach(([f,a])=>{const k=a[1][0];if(!k||!KG.tcodes[k])return;const n=home(k);if(!n)return;D.push({id:'f:'+f,k:'tcode',n:n.id,cl:n.cluster,drill:1,qq:`Fiori app ${f} “${a[0]}”: which classic T-code does SAP name as its leading one?`,q:f+' '+a[0],a:k,s:[CATD.src]})});
  const seenL=new Set(D.map(x=>x.a));Object.keys(KG.tcodes).forEach(k=>{const r=CAT[k];if(!r||seenL.has(k))return;const n=home(k);if(!n)return;D.push({id:'l:'+k,k:'tcode',n:n.id,cl:n.cluster,drill:1,qq:`Which T-code opens the launchpad tile “${r.n.split(' / ')[0]}”?`,q:r.n,a:k,s:[CATD.src]})});
  D.forEach(b=>{b.pool=[...new Set(D.filter(x=>x.a!==b.a&&byId[x.n].cluster===byId[b.n].cluster).map(x=>x.a))];if(b.pool.length<3)b.pool=[...new Set(D.filter(x=>x.a!==b.a).map(x=>x.a))]});BANK.push(...D)}}
{const has=(x,k)=>tcSplit(x||'').map(y=>y.trim()).includes(k);const home=k=>KG.nodes.find(n=>{const t=n.topic||{};return (t.where||[]).some(r=>has(r[1],k))||(t.config||[]).some(g=>g.rows.some(r=>has(r[2],k)))})||null;
 const UJ=[],D=[];Object.entries(TC).forEach(([k,c])=>{const e=c.ecc;if(!e||!['changed','new'].includes(e.k))return;const n=home(k);if(!n)return;
  if(/universal journal \(ACDOCA\)/.test(e.t)&&!/^(In current|Classic)/.test(e.t)){UJ.push([k,n]);return}
  BANK.push({id:'e:'+k,k:'open',n:n.id,cl:n.cluster,q:`What is different in S/4HANA about ${k} (${c.t})?`,a:e.t,s:e.s||[]})});
 if(UJ.length>2){const n=UJ[0][1];BANK.push({id:'e:uj',k:'open',n:n.id,cl:n.cluster,q:`Where do the postings of ${UJ.slice(0,6).map(x=>x[0]).join(', ')} and other posting T-codes go in S/4HANA?`,a:TC[UJ[0][0]].ecc.t,s:TC[UJ[0][0]].ecc.s||[]})}
 Object.entries(ECCM).forEach(([o,e])=>{const k=e.to[0];if(!k||!(TC[k]||CAT[k]))return;const n=home(k)||byId[e.m==='log'?'mm':e.m==='people'?'hcm':'fi']||KG.nodes.find(x=>x.cluster===(e.m||'fin'));if(!n)return;
  D.push({id:'o:'+o,k:'tcode',n:n.id,cl:n.cluster,drill:1,qq:`In S/4HANA, which T-code do you use instead of the old code ${o}?`,q:o,a:k,s:e.s||[]})});
 const tgt=[...new Set(D.map(x=>x.a))];D.forEach(b=>{const same=BANK.filter(x=>x.k==='tcode'&&x.cl===b.cl&&x.a!==b.a).map(x=>x.a);b.pool=[...new Set([...tgt.filter(x=>x!==b.a&&x.slice(0,2)!==b.a.slice(0,2)),...same])]});BANK.push(...D)}
/* 10.30: tables & fields practice: which table a scenario step writes, which field holds a value */
if(KG.tables){const TBL=KG.tables,D=[],K=new Set(['MANDT','CLIENT','MANDANT','RCLNT']),has=(x,k)=>tcSplit(x||'').map(y=>y.trim()).includes(k);
 const homeTC=k=>KG.nodes.find(n=>{const t=n.topic||{};return (t.where||[]).some(r=>has(r[1],k))||(t.config||[]).some(g=>g.rows.some(r=>has(r[2],k)))})||null;
 const mean=(t,f)=>((TBL[t]&&TBL[t].f.find(x=>x[0]===f))||[])[1];
 SCN.forEach(s=>{const n=byId[s.node];if(!n)return;(s.steps||[]).forEach((st,i)=>{const r=(st.tb||[]).find(r=>TBL[r[0]]);if(!r)return;const keys=new Set(TBL[r[0]].key||[]);
  const fs=r[1].filter(f=>!K.has(f)&&!keys.has(f)&&mean(r[0],f)).slice(0,2);if(!fs.length)return;
  D.push({id:'tb:'+s.id+':'+i,k:'table',n:n.id,cl:n.cluster,qq:`Scenario “${s.title}”, step “${st.t}”${st.tc&&st.tc!=='none'?' ('+st.tc+')':''}: which table stores ${fs.map(f=>'“'+mean(r[0],f)+'”').join(' and ')}?`,q:TBL[r[0]].t,a:r[0],s:TBL[r[0]].s||[]})})});
 const tp=[...new Set(D.map(x=>x.a))];D.forEach(b=>{const same=[...new Set(D.filter(x=>x.cl===b.cl&&x.a!==b.a).map(x=>x.a))];b.pool=same.length>=3?same:tp.filter(x=>x!==b.a)});
 const used={};Object.entries(TC).forEach(([k,c])=>(c.tb||[]).forEach(r=>{if(!TBL[r[0]])return;(used[r[0]]=used[r[0]]||{fs:new Set(),k});r[2].forEach(f=>used[r[0]].fs.add(f))}));
 Object.entries(used).forEach(([t,u])=>{const n=homeTC(u.k);if(!n)return;const all=TBL[t].f.filter(x=>!K.has(x[0]));if(all.length<4)return;
  u.fs.forEach(f=>{const m=mean(t,f);if(!m||K.has(f))return;D.push({id:'tf:'+t+':'+f,k:'table',n:n.id,cl:n.cluster,qq:`In table ${t}, which field holds “${m}”?`,q:m+' ('+TBL[t].t+')',a:f,s:TBL[t].s||[],pool:all.map(x=>x[0]).filter(x=>x!==f&&mean(t,x)!==m)})})});
 BANK.push(...D)}
const DAY=864e5;
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()};
let IVS={};const ivMem={};
try{IVS=JSON.parse(localStorage.getItem('sapkg-iv')||'{}')||{}}catch(e){IVS=ivMem}
/* 9.4: progress moves from Leitner boxes to FSRS. Keep one copy of the old progress, untouched. */
try{if(!localStorage.getItem('sapkg-iv-leitner')&&Object.values(IVS).some(v=>v&&!v.f))localStorage.setItem('sapkg-iv-leitner',JSON.stringify(IVS))}catch(e){}
const IVDK='sapkg-ivday';let IVDAY='';try{IVDAY=localStorage.getItem(IVDK)||''}catch(e){}
const ivSave=()=>{try{localStorage.setItem('sapkg-iv',JSON.stringify(IVS))}catch(e){}};
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let IV={scope:'all',kind:'all',queue:[],cur:null,shown:false,picked:null,typed:'',ticks:null,ok:0,done:0,re:{}};
function ivPool(){return BANK.filter(b=>(IV.ids?IV.ids.has(b.n):(IV.scope==='all'||b.cl===IV.scope))&&(IV.kind==='all'||b.k===IV.kind))}
function ivStart(){const pool=ivPool(),t=today();const due=pool.filter(b=>SRS.isDue(IVS[b.id])).sort((x,y)=>(SRS.recall(IVS[x.id])??1)-(SRS.recall(IVS[y.id])??1)).slice(0,20),fresh=shuf(pool.filter(b=>!IVS[b.id])).slice(0,10);
 IV.queue=[...due,...fresh];/* reviews first, weakest first; then new ones */IV.ok=0;IV.done=0;IV.re={};ivNext()}
function ivNext(){IV.cur=IV.queue.shift()||null;IV.shown=false;IV.picked=null;IV.typed='';IV.ticks=null;if(IV.cur&&IV.cur.k!=='open')IV.opts=shuf([IV.cur.a,...shuf(IV.cur.pool.slice()).slice(0,3)]);ivRender();if(IV.cur)say('Question: '+(IV.cur.k!=='open'?(IV.cur.qq||U.codeQ+' '+IV.cur.q):IV.cur.q))}
function ivGrade(rate){const c=IV.cur,good=rate!=='again';IV.done++;bud(good?'happy':'sad',good?['Correct!','Nice one!','Well done!'][IV.done%3]:'Not yet. It will come back soon.',2200);tone(good?'good':'bad');
 if(good)IV.ok++;else{IV.re[c.id]=(IV.re[c.id]||0)+1;if(IV.re[c.id]<=2)IV.queue.splice(Math.min(4,IV.queue.length),0,c)}
 IVS[c.id]=SRS.review(IVS[c.id],SRS.RATING[rate]);ivSave();if(MHEAT)applyHeat()}
function ivFore(){if(!IVDAY)return'';const d=new Date(IVDAY+'T09:00:00').getTime();if(!(d>0))return'';const f=SRS.forecast(ivPool().map(b=>b.id),IVS,d);
 if(!f.practised)return`<p class="note">Practise a few questions and this shows how much you are likely to remember on that day.</p>`;
 return`<p class="ivfc">On ${esc(new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}))} you are likely to recall about <b>${Math.round(f.avg*100)}%</b> of the ${f.practised} question${f.practised===1?'':'s'} you have practised here. ${f.weak?`${f.weak===f.practised&&f.weak===1?'It is':f.weak+(f.weak===1?' is':' are')} below 90%: a session before then brings ${f.weak===1?'it':'them'} back up.`:(f.practised===1?'It is':'All are')+' at 90% or better.'}</p>`}
function ivRender(){const b=$('ivbody'),cls=LIVE.filter(c=>BANK.some(x=>x.cl===c.id)),sm=SRS.summary(ivPool().map(x=>x.id),IVS),dueN=ivPool().filter(x=>SRS.isDue(IVS[x.id])).length;fresh();
 let h=`<div class="ivf"><label>Area <select id="ivscope"><option value="all">All areas</option>${cls.map(c=>`<option value="${esc(c.id)}" ${IV.scope===c.id?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label>
 <label>Questions <select id="ivkind"><option value="all">All</option><option value="open" ${IV.kind==='open'?'selected':''}>Explain-it questions</option><option value="tcode" ${IV.kind==='tcode'?'selected':''}>${esc(U.codeKind)}</option>${BANK.some(x=>x.k==='table')?`<option value="table" ${IV.kind==='table'?'selected':''}>Tables and fields</option>`:''}</select></label></div>
 <div class="ivbx" aria-label="Your progress">${[[sm.fresh,'New'],[sm.learning,'Learning'],[sm.due,'Due today'],[sm.later,'Coming back'],[sm.strong,'Strong (3+ weeks)']].map(([n,l])=>`<span><b>${n}</b>${l}</span>`).join('')}</div>
 <div class="ivday"><label>Interview date <input type="date" id="ivday" value="${esc(IVDAY)}"></label>${ivFore()}</div>`;
 const c=IV.cur;
 if(!c){h+=IV.done?`<div class="ivcard"><h3>Session done</h3><p>${IV.ok} of ${IV.done} answers right. Each question comes back just before you are likely to forget it: sooner when it was hard, later when it was easy (FSRS spaced repetition).</p><button class="btn pri" id="ivgo">Start another session</button></div>`
  :`<div class="ivcard"><h3>Practise like an interview</h3><p>${dueN} questions are due and ${ivPool().filter(x=>!IVS[x.id]).length} are new. A session takes up to 20 due and 10 new questions. Answer out loud first, then check.</p><button class="btn pri" id="ivgo">Start session</button> <button class="btn" data-exopen="all">Timed mock exam</button></div>`}
 else{const n=byId[c.n],cl=clById[c.cl];
  h+=`<div class="ivcard" style="--cc:${cc(c.cl)}"><div class="kick"><i></i>${esc(cl?cl.title:'')} · ${esc(n.title)} · ${IV.queue.length} left</div>`;
  if(c.k==='open'){h+=`<h3>${esc(c.q)}</h3>`;
   const P=RC.keyPoints(c.a);if(IV.shown&&!IV.ticks)IV.ticks=IV.typed.trim()?RC.covered(IV.typed,P):P.map(()=>false);const sug=IV.shown?RC.suggest(IV.ticks):null;
   h+=IV.shown?`${IV.typed.trim()?`<div class="ivyou"><b>Your answer</b>${esc(IV.typed)}</div>`:''}<div class="ans"><b>Model answer</b>${esc(c.a)}${fn(c.s)}</div>${(w=>w?`<p class="ivwhy"><b>Why:</b> ${esc(typeof w==='string'?w:w.t)}${fn(typeof w==='string'?['RVW']:w.s)}</p>`:'')((KG.ivwhy||{})[c.q])}<fieldset class="ivpts"><legend>Key points ${IV.typed.trim()?'(ticked where your answer matches the words; change any tick)':'(tick the ones you covered)'}</legend>${P.map((p,i)=>`<label><input type="checkbox" data-pt="${i}" ${IV.ticks[i]?'checked':''}> ${esc(p)}</label>`).join('')}</fieldset><p class="note">${sug?`Suggested: <b>${{again:'Again',hard:'Hard',good:'Good'}[sug]}</b> (${IV.ticks.filter(Boolean).length} of ${P.length} point${P.length===1?'':'s'}). `:''}Be strict: choose Again if you missed a key point.</p><p class="note">How well did you know it? The time shows when the question comes back.</p><div class="ivnav ivrate">${(pv=>[['again','Again','missed a key point'],['hard','Hard','got it with effort'],['good','Good','knew it'],['easy','Easy','knew it at once']].map(([k,l,h])=>`<button class="btn${k===(sug||'good')?' pri':''}" data-rate="${k}" id="iv${k}" aria-label="${l}: ${h}, back in ${pv[k]}">${l}<small>${pv[k]}</small></button>`).join(''))(SRS.preview(IVS[c.id]))}</div>`:`<label class="sr" for="ivtype">Your answer</label><textarea id="ivtype" class="ivtype" rows="3" placeholder="Type your answer first (optional), then show the model answer">${esc(IV.typed||'')}</textarea><div class="ivnav"><button class="btn pri" id="ivshow">Show answer</button></div>`}
  else{h+=`<h3>${esc(c.qq||U.codeQ+' '+c.q)}</h3><div class="ivopts">${IV.opts.map(o=>`<button class="btn${IV.picked?o===c.a?' good':o===IV.picked?' bad':'':''}" data-opt="${esc(o)}" ${IV.picked?'disabled':''}><code>${esc(o)}</code></button>`).join('')}</div>`;
   if(IV.picked)h+=`<div class="ans"><b>${IV.picked===c.a?'Right':'Not quite'}</b><code>${esc(c.a)}</code>: ${esc(c.q)} (${esc(n.title)})${fn(c.s)}</div><div class="ivnav"><button class="btn" id="ivtopic">Open topic</button><button class="btn pri" id="ivnext">Next</button></div>`}
  h+=`</div>`}
 h+=`<details class="ivio"><summary>Save or move your progress</summary><p class="note">Progress stays in this browser only. Copy it to move it to another device, then paste it there.</p><div class="ivnav"><button class="btn" id="ivcopy">Copy progress</button><button class="btn" id="ivreset">${IV.rz?'Tap again to erase':'Reset progress'}</button></div><label class="sr" for="ivpaste">Paste progress</label><textarea id="ivpaste" rows="3" placeholder="Paste copied progress here"></textarea><div class="ivnav"><button class="btn" id="ivimp">Import (merge)</button></div><p class="note" id="ivmsg"></p></details>`;
 if(fnList.length)h+=`<h3>Sources</h3>${srcHTML()}`;
 b.innerHTML=codeify(h)}
$('ivbody').addEventListener('input',e=>{if(e.target.id==='ivtype')IV.typed=e.target.value});
$('ivbody').addEventListener('change',e=>{if(e.target.dataset.pt!=null&&IV.ticks){const i=+e.target.dataset.pt;IV.ticks[i]=e.target.checked;ivRender();$('ivbody').querySelector(`[data-pt="${i}"]`)?.focus();return}if(e.target.id==='ivday'){IVDAY=e.target.value;try{IVDAY?localStorage.setItem(IVDK,IVDAY):localStorage.removeItem(IVDK)}catch(x){}ivRender();$('ivday').focus();return}if(e.target.id==='ivscope'){IV.scope=e.target.value;IV.ids=null;IV.cur=null;IV.done=0;ivRender()}if(e.target.id==='ivkind'){IV.kind=e.target.value;IV.cur=null;IV.done=0;ivRender()}});
$('ivbody').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const id=t.id;
 if(id==='ivgo')ivStart();else if(id==='ivshow'){const ta=$('ivtype');if(ta)IV.typed=ta.value;IV.shown=true;ivRender();($('ivbody').querySelector('.ivrate .pri')||$('ivgood')).focus()}
 else if(t.dataset.rate){ivGrade(t.dataset.rate);ivNext()}
 else if(t.dataset.opt){IV.picked=t.dataset.opt;ivGrade(IV.picked===IV.cur.a?'good':'again');ivRender();say(IV.picked===IV.cur.a?'Right':'Not quite. The answer is '+IV.cur.a);$('ivnext').focus()}
 else if(id==='ivnext')ivNext();else if(id==='ivtopic'){const n=IV.cur.n;$('iv').classList.remove('show');setMode('explore',true);openTopic(n)}
 else if(id==='ivcopy'){const txt=JSON.stringify(IVS);const ok=()=>{$('ivmsg').textContent='Copied.'};try{navigator.clipboard.writeText(txt).then(ok,()=>{$('ivpaste').value=txt;$('ivmsg').textContent='Copy the text in the box above.'})}catch(x){$('ivpaste').value=txt;$('ivmsg').textContent='Copy the text in the box above.'}}
 else if(id==='ivreset'){if(IV.rz){IVS={};ivSave();IV.rz=false;IV.cur=null;IV.done=0}else{IV.rz=true;setTimeout(()=>{IV.rz=false},4000)}ivRender()}
 else if(id==='ivimp'){let inc;try{inc=JSON.parse($('ivpaste').value)}catch(x){$('ivmsg').textContent='That text is not saved progress.';return}const n=SRS.merge(IVS,inc);
  ivSave();ivRender();$('ivmsg').textContent=`Merged ${n} cards.`}});
if(!BANK.length)$('mInterview').hidden=true;
$('ivclose').onclick=()=>{$('iv').classList.remove('show');setMode('explore',true)};

// ---- practice ledger (9.6): post scenario simulators into a sandbox ledger (src/lib/ledger.js)
const LEDK='kn-ledger:'+document.title;let LED=LG.empty(),LT='j',LACC=null,LCLR=false;try{LED=LG.load(localStorage.getItem(LEDK))}catch(e){}
const ledSave=()=>{try{localStorage.setItem(LEDK,JSON.stringify(LED))}catch(e){}};
if(SCN.some(x=>x.sim))$('ledw').hidden=false;
function ledOpen(tab){if(tab)LT=tab;ledRender();$('led').classList.add('show')}
let DLNS=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(n=>{DLNS=n},()=>{})}catch(e){}
function ledDL(name,text,type){fileDL(name,text,type,t=>{const m=$('ledmsg');if(m)m.textContent=t})}
function fileDL(name,text,type,msg){msg=msg||(()=>{});
 if(DLNS){DLNS.save({filename:name,data:text}).then(()=>msg('Saved '+name+'.'),e=>msg(e&&e.code==='declined'?'Download cancelled.':'This view cannot save files. Open the guide from GitHub Pages or your own copy to download.'));return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();msg('Saved '+name+'.');setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
// ---- process map (11.3 follow-up): process mining on the practice ledger (src/lib/procmap.js)
let PMS='',PMMIN=1,PMSEL=null,PMGEN='';
const pmWrap=(t,n)=>{const w=t.split(' '),L=[''];for(const x of w){if((L[L.length-1]+' '+x).trim().length>n&&L[L.length-1])L.push(x);else L[L.length-1]=(L[L.length-1]+' '+x).trim()}return L.length>2?[L[0],L.slice(1).join(' ').slice(0,n-1)+'…']:L};
function pmSVG(G,P){const mx=Math.max(1,...G.edges.map(e=>e.n));let s=`<svg xmlns="http://www.w3.org/2000/svg" class="pmsvg" viewBox="0 0 ${P.W} ${P.H}" width="${P.W}" height="${P.H}" role="group" aria-label="Process map: ${G.nodes.length-2} steps, ${G.edges.length} paths"><defs><marker id="pmar" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6b7a90"/></marker></defs>`;
 for(const e of G.edges){const a=P.pos[e.from],b=P.pos[e.to];if(!a||!b)continue;const k=e.from+'\u0000'+e.to,w=(1.2+4*e.n/mx).toFixed(1);let d,lx,ly;
  if(P.back.has(k)||b.rank<=a.rank){const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x+b.w,y2=b.y+b.h/2,bx=Math.max(x1,x2)+40;d=`M${x1} ${y1}C${bx} ${y1} ${bx} ${y2} ${x2+2} ${y2}`;lx=bx-8;ly=(y1+y2)/2}
  else{const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y-2,my=(y1+y2)/2;d=`M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;lx=(x1+x2)/2+9;ly=my+4}
  s+=`<path d="${d}" fill="none" stroke="#6b7a90" stroke-opacity=".75" stroke-width="${w}"${P.back.has(k)?' stroke-dasharray="5 4"':''} marker-end="url(#pmar)"/><text x="${lx}" y="${ly}" font-size="11" fill="#55657a">${e.n}</text>`}
 for(const n of G.nodes){const p=P.pos[n.id];if(!p)continue;const se=n.id===PM.START||n.id===PM.END,L=se?[n.id]:pmWrap(n.id,26),on=PMSEL===n.id;
  s+=`<g class="pmn${n.rev?' rev':''}${se?' se':''}${on?' on':''}" data-pmn="${esc(n.id)}"${se?'':` tabindex="0" role="button" aria-pressed="${on}" aria-label="${esc(n.id)}: ${n.n} times"`}><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${se?22:8}" fill="${n.rev?'#fde8e4':se?'#e9eef5':'#eaf3ff'}" stroke="${on?'#0a6ed1':n.rev?'#c0392b':'#8aa0bb'}" stroke-width="${on?2.5:1.2}"/>`+L.map((t,i)=>`<text x="${p.x+p.w/2}" y="${p.y+(L.length===1?p.h/2+4:16+i*14)}" text-anchor="middle" font-size="12" fill="#1d2d3e">${esc(t)}</text>`).join('')+(se?'':`<text x="${p.x+p.w-6}" y="${p.y-4}" text-anchor="end" font-size="11" font-weight="700" fill="#1d2d3e">×${n.n}</text>`)+`</g>`}
 return s+'</svg>'}
function pmGenHTML(sims){return `<div class="ivcard"><h3>Generate practice runs</h3><p>Not enough cases to see patterns? Post 20 runs of one scenario with its amounts varied by up to 30% (rates, percentages and days stay as they are), and about one run in six with a document reversed. They go into your practice ledger like any other posting; Clear ledger on the Export tab removes them.</p><div class="ivnav"><label>Scenario <select id="pmgsc">${sims.map(x=>`<option value="${esc(x.id)}"${x.id===(PMGEN||PMS)?' selected':''}>${esc(x.title)}</option>`).join('')}</select></label><button class="btn" id="pmgen">Post 20 practice runs</button></div><p class="note" id="pmmsg"></p></div>`}
function pmHTML(){const SC=PM.scenarios(LED);if(!LED.docs.length)return `<div class="ivcard"><h3>No cases yet</h3><p>The process map is drawn from your own postings: post a scenario from its simulator, or generate practice runs below.</p></div>`+pmGenHTML(SCN.filter(x=>x.sim));if(PMS&&!SC.some(x=>x.scn===PMS))PMS='';const C=PM.cases(LED,PMS||undefined),st=PM.stats(C),G=PM.dfg(C,PMMIN),P=PM.layout(G),V=PM.variants(C),sims=SCN.filter(x=>x.sim);
 const pct=x=>Math.round(x*100)+'%';
 let h=`<p class="note">Process mining on your own postings: each scenario run is a case, each document an event, its step the activity. Arrows show which step directly followed which, with how many cases took that path. Red boxes are reversals (rework); dashed arrows go back to an earlier step. Export the event log (OCEL 2.0) on the Export tab to open it in a process-mining tool.</p>
 <div class="pmctl"><label>Scenario <select id="pmscn"><option value="">All scenarios (${SC.reduce((a,x)=>a+x.cases,0)} cases)</option>${SC.map(x=>`<option value="${esc(x.scn)}"${x.scn===PMS?' selected':''}>${esc(x.title)} (${x.cases})</option>`).join('')}</select></label>
 <label>Hide paths used by fewer than <select id="pmmin">${[1,2,3,5,10].map(n=>`<option${n===PMMIN?' selected':''}>${n}</option>`).join('')}</select> cases</label><button class="btn" id="pmsvgdl">Download map (SVG)</button></div>
 <div class="pmstats"><span><b>${st.cases}</b> cases</span><span><b>${st.events}</b> events</span><span><b>${st.activities}</b> steps</span><span><b>${st.variants}</b> variants</span><span><b>${st.perCase}</b> events per case</span><span class="${st.rework?'w':''}"><b>${st.rework}</b> with rework (${st.cases?pct(st.rework/st.cases):'0%'})</span></div>
 <div class="pmwrap">${pmSVG(G,P)}</div>`;
 if(PMSEL&&G.nodes.some(n=>n.id===PMSEL)){const n=G.nodes.find(x=>x.id===PMSEL),inn=G.edges.filter(e=>e.to===PMSEL),out=G.edges.filter(e=>e.from===PMSEL),docs=LED.docs.filter(d=>d.when===PMSEL&&(!PMS||d.scn===PMS));
  h+=`<div class="ivcard pmdet"><h3>${esc(PMSEL)}</h3><p>${n.n} time${n.n===1?'':'s'} in ${n.cases} case${n.cases===1?'':'s'}.</p>${inn.length?`<p><b>Came from:</b> ${inn.map(e=>esc(e.from)+' ('+e.n+')').join(', ')}</p>`:''}${out.length?`<p><b>Went to:</b> ${out.map(e=>esc(e.to)+' ('+e.n+')').join(', ')}</p>`:''}${docs.length?`<p class="note">Documents: ${docs.slice(0,12).map(d=>esc(d.no)).join(', ')}${docs.length>12?' and '+(docs.length-12)+' more':''}</p>`:''}</div>`}
 h+=`<h3>Variants</h3>`+V.slice(0,12).map(v=>`<div class="lsteps">${v.acts.map(x=>`<span${/^Reversal of /.test(x)?' class="rev"':''}>${esc(x)}</span>`).join('<i aria-hidden="true">→</i>')}<b>×${v.n} · ${pct(v.share)}</b></div>`).join('')+(V.length>12?`<p class="note">${V.length-12} more variants.</p>`:'');
 h+=pmGenHTML(sims);
 return h}
function pmGenerate(id){const sc=SCN.find(x=>x.id===id&&x.sim);if(!sc)return 0;let made=0,t=Date.now();
 for(const V of PM.practiceInputs(sc.sim,20)){let nos=[];try{nos=LG.post(LED,sc,V,t)}catch(e){}if(!nos.length)continue;made++;t+=nos.length*1000+1000;
  if(Math.random()<1/6){const no=nos[Math.floor(Math.random()*nos.length)];LG.reverse(LED,no,t);t+=1000}}
 if(made)ledSave();return made}
function ledRender(){document.querySelectorAll('#led [data-lt]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.lt===LT)});
 const D=LED.docs;let h='';
 if(LT==='c'){chRender();return}
 if(!D.length&&LT!=='x'&&LT!=='p'){$('ledbody').innerHTML=`<div class="ivcard"><h3>Nothing posted yet</h3><p>Open a topic's Scenarios tab, change the simulator numbers if you like, and press "Post to my practice ledger". Every entry becomes a numbered document here.</p><div class="ledempty">${SCN.filter(x=>x.sim).slice(0,6).map(x=>`<button class="btn" data-scn="${esc(x.id)}">${esc(x.title)}</button>`).join('')}</div></div>`;return}
 const runs=new Set(D.map(d=>d.run)).size;if(D.length)h+=`<p class="note">${D.length} document${D.length===1?'':'s'} from ${runs} scenario run${runs===1?'':'s'}.</p>`;
 if(LT==='j'){h+=[...D].reverse().map(d=>`<div class="ldoc${d.rev||d.revBy?' lrev':''}"><div class="lh"><b>${esc(d.no)}</b> ${esc(d.when)} <span class="note">· ${esc(d.title)} · ${esc(new Date(d.t).toLocaleString())}${d.rev?' · reverses '+esc(d.rev):''}${d.revBy?' · reversed by '+esc(d.revBy):''}</span>${!d.rev&&!d.revBy?`<button class="mini" data-lrev="${esc(d.no)}" aria-label="Reverse document ${esc(d.no)}">Reverse</button>`:''}</div>${jeHTML({when:d.cur?'Amounts in '+d.cur:'',lines:d.lines})}</div>`).join('')}
 else if(LT==='t'){const TB=LG.trialBalance(LED);for(const[cur,t]of Object.entries(TB)){const ok=Math.abs(t.dr-t.cr)<.005;
   h+=`<h3>Trial balance${cur?' ('+esc(cur)+')':''}</h3><table class="ltb"><thead><tr><th>Account</th><th>Debit</th><th>Credit</th><th>Balance</th></tr></thead><tbody>${t.rows.map(r=>`<tr${LACC&&LACC[0]===r.acct&&LACC[1]===cur?' class="on"':''}><td><button class="lk" data-lacc="${esc(r.acct)}" data-lcur="${esc(cur)}">${esc(r.acct)}</button></td><td>${amt(r.dr)}</td><td>${amt(r.cr)}</td><td>${r.bal?amt(Math.abs(r.bal))+(r.bal>0?' Dr':' Cr'):'0'}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${amt(t.dr)}</td><td>${amt(t.cr)}</td><td></td></tr></tbody></table><div class="bal ${ok?'ok':'no'}">${ok?'✓ Total debits equal total credits.':'Debits and credits differ.'}</div>`;
   if(LACC&&LACC[1]===cur){const LI=LG.lineItems(LED,LACC[0],cur);h+=`<h3>Line items: ${esc(LACC[0])}</h3><table class="ltb"><thead><tr><th>Document</th><th>Step</th><th>Debit</th><th>Credit</th><th>Running balance</th></tr></thead><tbody>${LI.map(x=>`<tr${x.rev?' class="lrev"':''}><td>${esc(x.no)}/${x.line}</td><td>${esc(x.when)}<small> ${esc(x.title)}</small></td><td>${x.dr?amt(x.dr):''}</td><td>${x.cr?amt(x.cr):''}</td><td>${amt(Math.abs(x.run))}${x.run>0?' Dr':x.run<0?' Cr':''}</td></tr>`).join('')}</tbody></table>`}}}
 else if(LT==='p'){h+=pmHTML()}
 else{h+=`<div class="ivcard"><h3>Export</h3><p>CSV has one row per journal line. The OCEL 2.0 file is an object-centric event log: each posting is an event linked to its journal entry, scenario run and accounts.</p><div class="ivnav"><button class="btn" id="ledcsv" ${D.length?'':'disabled'}>Download CSV</button><button class="btn" id="ledocel" ${D.length?'':'disabled'}>Download OCEL 2.0 (JSON)</button><button class="btn" id="ledclr" ${D.length?'':'disabled'}>${LCLR?'Tap again to clear':'Clear ledger'}</button></div><p class="note" id="ledmsg"></p></div>`}
 $('ledbody').innerHTML=h}
$('led').addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-pmn]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const id=g.dataset.pmn;PMSEL=PMSEL===id?null:id;ledRender();const f=[...document.querySelectorAll('#ledbody [data-pmn]')].find(x=>x.dataset.pmn===id);if(f)f.focus()}});
$('led').addEventListener('change',e=>{if(e.target.id==='pmscn'){PMS=e.target.value;PMSEL=null;ledRender()}else if(e.target.id==='pmmin'){PMMIN=+e.target.value;ledRender()}else if(e.target.id==='pmgsc')PMGEN=e.target.value});
$('ledbtn').onclick=()=>ledOpen();$('ledclose').onclick=()=>$('led').classList.remove('show');
$('led').addEventListener('click',e=>{const g=e.target.closest('[data-pmn]');if(g){PMSEL=PMSEL===g.dataset.pmn?null:g.dataset.pmn;ledRender();return}const b=e.target.closest('button');if(!b)return;
 if(b.dataset.lt){LT=b.dataset.lt;ledRender();return}
 if(b.id==='pmgen'){PMGEN=$('pmgsc').value;const n=pmGenerate(PMGEN);if(n){PMS=PMGEN;PMSEL=null;ledRender();const m=$('pmmsg');if(m)m.textContent='Posted '+n+' practice runs.';say('Posted '+n+' practice runs.')}else{const m=$('pmmsg');if(m)m.textContent='Nothing to post for this scenario.'}return}
 if(b.id==='pmsvgdl'){const C=PM.cases(LED,PMS||undefined),G=PM.dfg(C,PMMIN);fileDL('process-map.svg',pmSVG(G,PM.layout(G)),'image/svg+xml',t=>{say(t)});return}
 if(b.dataset.lrev){const r=LG.reverse(LED,b.dataset.lrev);if(r){ledSave();say('Reversed with document '+r);ledRender()}return}
 if(b.dataset.lacc){LACC=[b.dataset.lacc,b.dataset.lcur];ledRender();return}
 if(b.dataset.scn){const sc=SCN.find(x=>x.id===b.dataset.scn);if(sc){$('led').classList.remove('show');location.hash='topic-'+sc.node}return}
 if(b.id==='ledcsv')ledDL('practice-ledger.csv',LG.toCSV(LED),'text/csv');
 else if(b.id==='ledocel')ledDL('practice-ledger.ocel.json',JSON.stringify(LG.toOCEL(LED),null,1),'application/json');
 else if(b.id==='ledclr'){if(LCLR){LED=LG.empty();ledSave();LCLR=false;LACC=null}else{LCLR=true;setTimeout(()=>{LCLR=false},4000)}ledRender()}});
$('pbody').addEventListener('click',e=>{const b=e.target.closest('button[data-post],button[data-ledopen],button[data-chal]');if(!b)return;
 if(b.dataset.chal){const box=b.closest('.sim'),sc=SCN.find(x=>x.id===b.dataset.chal);const V={};if(box)box.querySelectorAll('[data-k]').forEach(i=>V[i.dataset.k]=+i.value);chNew(sc,V);ledOpen('c');return}
 if(b.dataset.ledopen){ledOpen('j');return}
 const box=b.closest('.sim'),sc=SCN.find(x=>x.id===b.dataset.post);if(!sc||!box)return;const V={};box.querySelectorAll('[data-k]').forEach(i=>V[i.dataset.k]=+i.value);
 let made=[];try{made=LG.post(LED,sc,V)}catch(err){}const n=box.querySelector('.simledn');
 if(!made.length){n.textContent='Nothing to post: check the numbers.';return}ledSave();
 const t=made.length===1?'Posted document '+made[0]+'.':`Posted documents ${made[0]} to ${made[made.length-1]}.`;n.textContent=t;say(t);bud('happy',t,2200)});

// ---- ledger challenges (9.7): build the journal entry yourself, checked against the scenario simulator
const CHK='kn-chal:'+document.title;let CHS={n:0,ok:0,streak:0,best:0},CH=null;try{CHS={...CHS,...JSON.parse(localStorage.getItem(CHK)||'{}')}}catch(e){}
const chSave=()=>{try{localStorage.setItem(CHK,JSON.stringify(CHS))}catch(e){}};
const CHPOOL=()=>SCN.filter(x=>x.sim&&CHL.steps(x,CHL.inputs(x)).length);
function chNew(sc,V,stepI){const pool=CHPOOL();sc=sc||pool[Math.floor(Math.random()*pool.length)];if(!sc)return;V=V&&Object.keys(V).length?V:CHL.inputs(sc);
 let st=[];try{st=CHL.steps(sc,V)}catch(e){}if(!st.length){V=CHL.inputs(sc);st=CHL.steps(sc,V)}if(!st.length){CH={sc,V,st:[],k:0,none:1};return}
 const k=stepI!=null?Math.min(stepI,st.length-1):0;CH={sc,V,st,k,choices:CHL.accountChoices(sc,SCN),rows:[['',0,0],['',0,0]],res:null,shown:false}}
function chTot(){const d=CH.rows.reduce((a,l)=>a+(+l[1]||0),0),c=CH.rows.reduce((a,l)=>a+(+l[2]||0),0);return[XF.round(d),XF.round(c)]}
function chTotHTML(){const[d,c]=chTot();return`Debits ${amt(d)} · Credits ${amt(c)} ${d||c?Math.abs(d-c)<.005?'<span class="okc">✓ balances</span>':'<span class="noc">does not balance yet</span>':''}`}
function chRender(){const b=$('ledbody');let h=`<p class="note">Read the situation, then post the journal entry for the step shown. It is checked against the guide's sourced simulator for that scenario. Score: ${CHS.ok} of ${CHS.n} right · streak ${CHS.streak} (best ${CHS.best}).</p>`;
 if(!CH){h+=`<div class="ivcard"><h3>Ledger challenge</h3><p>Pick a scenario or let the guide choose one. You choose the accounts, debit or credit, and the amounts.</p><div class="ivnav"><button class="btn pri" id="chgo">Random challenge</button><label class="chpick">Scenario <select id="chsel"><option value="">Choose…</option>${CHPOOL().map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('')}</select></label></div></div>`;b.innerHTML=h;return}
 const{sc,V,st,k}=CH;if(CH.none){b.innerHTML=h+`<div class="ivcard"><p>${esc(sc.title)} posts nothing with these numbers. Try another scenario.</p><button class="btn pri" id="chgo">Random challenge</button></div>`;return}
 const e=st[k],nums=sc.sim.inputs.map(i=>`<li>${esc(i.l)}: <b>${i.opts?esc((i.opts.find(o=>o[0]==V[i.k])||[0,V[i.k]])[1]):amt(V[i.k])}</b></li>`).join('');
 h+=`<div class="ivcard chc"><div class="kick"><i></i>${esc(sc.title)}${sc.cur?' · amounts in '+esc(sc.cur):''}</div><p>${esc(sc.situation||'')}</p><details class="chn" open><summary>Numbers for this challenge</summary><ul>${nums}</ul>${CH.scaled?'<p class="note">These numbers differ from the story above; use these.</p>':''}</details>
 <ol class="chst">${st.map((x,i)=>`<li class="${i===k?'on':i<k?'done':''}">${esc(x.when)}</li>`).join('')}</ol><h3>Post the entry for: ${esc(e.when)}</h3>
 <table class="ltb chg"><thead><tr><th>Account</th><th>Debit</th><th>Credit</th><th><span class="sr">Remove</span></th></tr></thead><tbody>${CH.rows.map((r,i)=>`<tr data-r="${i}"><td><select data-ca="${i}" aria-label="Account, line ${i+1}"><option value="">Choose account…</option>${CH.choices.map(a=>`<option ${r[0]===a?'selected':''}>${esc(a)}</option>`).join('')}</select></td><td><input type="number" step="any" min="0" inputmode="decimal" data-cd="${i}" value="${r[1]||''}" aria-label="Debit, line ${i+1}"></td><td><input type="number" step="any" min="0" inputmode="decimal" data-cc="${i}" value="${r[2]||''}" aria-label="Credit, line ${i+1}"></td><td>${CH.rows.length>1?`<button class="mini" data-cx="${i}" aria-label="Remove line ${i+1}">✕</button>`:''}</td></tr>`).join('')}</tbody></table>
 <div class="ivnav"><button class="btn" id="chadd">Add line</button><span class="note" id="chtot">${chTotHTML()}</span></div>
 <div class="ivnav"><button class="btn pri" id="chchk">Check my entry</button><button class="btn" id="chshow">Show the answer</button></div>`;
 if(CH.res||CH.shown){const r=CH.res;
  if(r)h+=`<div class="bal ${r.ok?'ok':'no'}">${r.ok?'✓ Correct: this is the entry the scenario posts.':'Not quite. See each account below.'}${r.ok||r.balanced?'':' Your debits and credits also differ.'}</div><ul class="chfb">${r.rows.map(x=>`<li class="${x.verdict==='right'?'okc':'noc'}">${esc(CHL.say(x,amt))}</li>`).join('')}</ul>`;
  h+=`<h3>The entry</h3>${jeHTML({when:e.when,lines:e.lines})}<p class="note">From the scenario "${esc(sc.title)}". Sources: ${(sc.s||[]).map(id=>{const S=KG.sources[id];if(!S)return'';return S.url&&/^https:\/\//.test(S.url)?`<a href="${esc(S.url)}" target="_blank" rel="noopener">${esc(S.label)}</a>`:esc(S.label)}).filter(Boolean).join('; ')||'see the scenario'}.</p>
  <div class="ivnav">${r&&r.ok&&!CH.posted?'<button class="btn" id="chpost">Post it to my ledger</button>':''}${CH.posted?`<span class="note">Posted as ${esc(CH.posted)}.</span>`:''}${k<st.length-1?'<button class="btn pri" id="chnext">Next step</button>':''}<button class="btn" id="chnum">Same step, new numbers</button><button class="btn" id="chgo">Another scenario</button><button class="lk" data-scn="${esc(sc.id)}">Open the scenario</button></div>`}
 h+=`</div>`;b.innerHTML=h}
$('led').addEventListener('input',e=>{if(!CH||!CH.rows)return;const t=e.target;let i;
 if((i=t.dataset.cd)!=null)CH.rows[+i][1]=+t.value||0;else if((i=t.dataset.cc)!=null)CH.rows[+i][2]=+t.value||0;else return;$('chtot').innerHTML=chTotHTML()});
$('led').addEventListener('change',e=>{const t=e.target;if(t.id==='chsel'&&t.value){chNew(SCN.find(x=>x.id===t.value));chRender();return}
 if(CH&&CH.rows&&t.dataset.ca!=null){CH.rows[+t.dataset.ca][0]=t.value;$('chtot').innerHTML=chTotHTML()}});
$('led').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||LT!=='c')return;const id=b.id;
 if(id==='chgo'){chNew();chRender();$('ledbody').querySelector('select,button')?.focus();return}
 if(!CH)return;
 if(id==='chadd'){CH.rows.push(['',0,0]);chRender();$('ledbody').querySelector(`[data-ca="${CH.rows.length-1}"]`)?.focus()}
 else if(b.dataset.cx!=null){CH.rows.splice(+b.dataset.cx,1);chRender()}
 else if(id==='chchk'){const r=CHL.check(CH.st[CH.k].lines,CH.rows);CH.res=r;CHS.n++;if(r.ok){CHS.ok++;CHS.streak++;CHS.best=Math.max(CHS.best,CHS.streak)}else CHS.streak=0;CHS.by=MS.tally(CHS.by||{},CH.sc.node,r.ok);chSave();
  bud(r.ok?'happy':'sad',r.ok?'Correct entry!':'Not quite. Check the notes.',2200);tone(r.ok?'good':'bad');chRender();say(r.ok?'Correct.':'Not quite. '+r.rows.filter(x=>x.verdict!=='right').map(x=>CHL.say(x,amt)).join(' '));$('ledbody').querySelector('.bal')?.scrollIntoView({block:'nearest'})}
 else if(id==='chshow'){CH.shown=true;if(!CH.res){CHS.n++;CHS.streak=0;CHS.by=MS.tally(CHS.by||{},CH.sc.node,false);chSave()}chRender()}
 else if(id==='chpost'){const e2=CH.st[CH.k];const no=LG.postLines(LED,CH.sc,e2.when,CH.rows.filter(l=>l[0]&&(l[1]||l[2])));if(no){CH.posted=no;ledSave();say('Posted as document '+no)}chRender()}
 else if(id==='chnext'){const{sc,V,k}=CH,sc0=CH.scaled;chNew(sc,V,k+1);CH.scaled=sc0;chRender()}
 else if(id==='chnum'){const{sc,k}=CH;const f=[0.5,1.5,2,2.5,3][Math.floor(Math.random()*5)];chNew(sc,CHL.inputs(sc,f),k);CH.scaled=true;chRender()}});

// ---- learn mode: guided path through an area, ending in its questions
let LRN=null;
$('lnbody').innerHTML=LIVE.filter(c=>c.learn&&c.learn.length).map(c=>`<button data-learn="${esc(c.id)}" style="--cc:${cc(c.id)}"><b>${esc(c.title)}</b><span>${c.learn.filter(i=>byId[i]).map(i=>esc(byId[i].short||byId[i].title)).join(' → ')}</span><small>${c.learn.length} topics · ${BANK.filter(b=>b.cl===c.id).length} questions</small></button>`).join('');
$('lnbody').addEventListener('click',e=>{const b=e.target.closest('button[data-learn]');if(b)learnGo(b.dataset.learn,0)});
const ROLES=(KG.roles||[]).map(r=>({...r,nodes:r.nodes.filter(i=>byId[i])})).filter(r=>r.nodes.length);
function roleGo(id,i){const r=ROLES.find(x=>x.id===id);if(!r)return;LRN={cl:byId[r.nodes[0]].cluster,ids:r.nodes,i:i||0,title:r.title,role:r.id};$('ln').classList.remove('show');$('ms').classList.remove('show');setMode('learn',true);tab='u';openTopic(r.nodes[i||0])}
if(ROLES.length){$('lnroles').hidden=false;$('lnrolebody').innerHTML=ROLES.map(r=>`<button data-role="${esc(r.id)}"><b>${esc(r.title)}</b><span>${esc(r.intro)}</span><small>${r.nodes.length} topics${(r.cases||[]).length?` · ${r.cases.length} design case${r.cases.length===1?'':'s'}`:''}${(r.twins||[]).length?` · ${r.twins.length} process twin${r.twins.length===1?'':'s'}`:''} · mock exam</small></button>`).join('');
 $('lnrolebody').addEventListener('click',e=>{const b=e.target.closest('button[data-role]');if(b)roleGo(b.dataset.role,0)})}
if(!LIVE.some(c=>c.learn&&c.learn.length))$('mLearn').hidden=true;
$('lnclose').onclick=()=>{$('ln').classList.remove('show');setMode('explore',true)};
function learnGo(cl,i){const ids=clById[cl].learn.filter(x=>byId[x]);LRN={cl,ids,i,title:clById[cl].title};$('ln').classList.remove('show');setMode('learn',true);tab='u';openTopic(ids[i])}
function learnBar(){if(!LRN||sel!==LRN.ids[LRN.i])return'';const n=LRN.ids.length;
 return `<div class="lbar" style="--cc:${cc(LRN.role?byId[LRN.ids[LRN.i]].cluster:LRN.cl)}"><span>${LRN.role?'Role path':'Learning'} ${esc(LRN.title)} · ${LRN.i+1} of ${n}</span><button class="btn" data-lrn="-1" ${LRN.i===0?'disabled':''}>Back</button><button class="btn pri" data-lrn="1">${LRN.i===n-1?(LRN.role?'Finish: take the mock exam':'Finish: check yourself'):'Next topic'}</button></div>`}
$('pbody').addEventListener('click',e=>{const b=e.target.closest('button[data-lrn]');if(!b||!LRN)return;const d=+b.dataset.lrn;
 if(d>0&&LRN.i===LRN.ids.length-1&&LRN.role){const r=LRN.role;LRN=null;closeTopic();setMode('explore',true);exOpen('r:'+r);return}
 if(d>0&&LRN.i===LRN.ids.length-1){const cl=LRN.cl;LRN=null;closeTopic();IV.scope=cl;IV.kind='all';IV.cur=null;IV.done=0;setMode('interview');return}
 LRN.i=Math.max(0,LRN.i+d);tab='u';openTopic(LRN.ids[LRN.i])},true);

if(h0==='mode-interview')setTimeout(()=>setMode('interview'),60);if(h0==='mode-learn')setTimeout(()=>setMode('learn'),60);

// Data model explorer (Plan 11.1): tables, check-table links, document trails from scenarios, field finder
let DMM=null;const DMV={tab:'t',t:'',sc:'',q:'',fq:''};
if(KG.tables&&Object.keys(KG.tables).length)$('dmw').hidden=false;
function dmOpen(o){DMM=DMM||DM.build(KG);if(o)Object.assign(DMV,o);dmRender();$('dm').classList.add('show');$('dmclose').focus()}
function dmBtn(t,extra){return `<button class="dmb" data-dm="${esc(t)}"><code>${esc(t)}</code>${extra?`<span>${esc(extra)}</span>`:''}</button>`}
function dmMap(n,nb){const W=600,H=300,cx=W/2,cy=H/2,L=nb.slice(0,14);
 const pts=L.map((x,i)=>{const a=-Math.PI/2+i*2*Math.PI/Math.max(L.length,1);return{x,X:cx+Math.cos(a)*240,Y:cy+Math.sin(a)*112}});
 return `<svg class="dmmap" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${pts.map(p=>`<line x1="${cx}" y1="${cy}" x2="${p.X.toFixed(1)}" y2="${p.Y.toFixed(1)}" class="${p.x.kinds.includes('trail')&&p.x.kinds.length===1?'dmt':'dmo'}"/>`).join('')}
 <g class="dmc"><rect x="${cx-58}" y="${cy-17}" width="116" height="34" rx="17"/><text x="${cx}" y="${cy+5}">${esc(n)}</text></g>
 ${pts.map(p=>`<g class="dmn" data-dm="${esc(p.x.t)}"><rect x="${(p.X-52).toFixed(1)}" y="${(p.Y-14).toFixed(1)}" width="104" height="28" rx="14"/><text x="${p.X.toFixed(1)}" y="${(p.Y+5).toFixed(1)}">${esc(p.x.t)}</text></g>`).join('')}</svg>
 <p class="note dmleg"><span class="dmo1"></span> check-table link (data dictionary) · <span class="dmt1"></span> same fields in consecutive scenario steps${nb.length>14?` · map shows 14 of ${nb.length}`:''}</p>`}
function dmTable(n){const M=DMM,T=M.T[n];if(!T)return'<p>Unknown table.</p>';fresh();const nb=DM.neighbors(M,n),ck=T.ck||{};
 const sec=(h,arr,f)=>arr&&arr.length?`<h3>${h}</h3><div class="dmrow">${arr.map(f).join('')}</div>`:'';
 const tr=nb.filter(x=>x.kinds.includes('trail'));
 return `<p><button class="btn" data-dmback="1">← All tables</button></p><div class="tbh dmh"><code>${esc(n)}</code><span>${esc(T.t)}</span>${fn(T.s)}</div>${T.note?`<p class="tbn">${esc(T.note)}</p>`:''}
 ${nb.length?dmMap(n,nb):'<p class="note">No links to other tables in this guide yet.</p>'}
 ${sec('Checks its values against',M.out[n],([f,c])=>dmBtn(c,'via '+f))}
 ${sec('Tables that check against it',M.inn[n],([t,f])=>dmBtn(t,'via '+f))}
 ${sec('Linked in scenarios',tr,x=>dmBtn(x.t,'shares '+x.via.slice(0,4).join(', ')))}
 <h3>Fields</h3><ul class="fld">${T.f.map(([f,m])=>`<li><code>${esc(f)}</code>${esc(m)}${(T.key||[]).includes(f)?' <i>key</i>':''}${ck[f]?` <button class="dmlink" data-dm="${esc(ck[f])}">→ ${esc(ck[f])}</button>`:''}</li>`).join('')}</ul>
 ${sec('T-codes that write or read it',M.writers[n],([c,t])=>`<button class="tc" data-tc="${esc(c)}"><code>${esc(c)}</code> ${esc(t)}</button>`)}
 ${M.steps[n]&&M.steps[n].length?`<h3>Scenario steps that store data here</h3><ul class="dmsteps">${M.steps[n].slice(0,40).map(([id,i,t,tc])=>{const sc=SCN.find(x=>x.id===id);return `<li><button class="dmlink" data-dmsc="${esc(id)}">${esc(sc?sc.title:id)}</button> · step ${i+1}: ${esc(t)}${tc?` <code>${esc(tc)}</code>`:''}</li>`}).join('')}</ul>${M.steps[n].length>40?`<p class="note">${M.steps[n].length-40} more steps.</p>`:''}`:''}<h3>Sources</h3>${srcHTML('dmsrc-')}`}
function dmCarry(L){const g=new Map();for(const l of L){const e=g.get(l.to)||{f:new Set(),from:new Set()};l.via.forEach(v=>e.f.add(v));e.from.add(l.from);g.set(l.to,e)}
 return [...g].map(([to,e])=>`↓ <b>${esc(to)}</b> refers back to ${esc([...e.from].join(', '))} by <code>${esc([...e.f].join(', '))}</code>`).join('<br>')}
function dmTrace(){const M=DMM;const id=DMV.sc||(M.scen[0]&&M.scen[0].id);const s=SCN.find(x=>x.id===id);
 let h=`<label class="dmlbl">Scenario <select id="dmsc">${M.scen.map(x=>`<option value="${esc(x.id)}"${x.id===id?' selected':''}>${esc(x.title)}</option>`).join('')}</select></label>`;
 if(!s)return h;const tr=DM.trailOf(s,M.T);
 h+=`<p class="note">${esc(s.situation||'')}</p><ol class="dmtrail">`+tr.map((x,i)=>`<li>${x.links.length?`<div class="dmcarry">${dmCarry(x.links)}</div>`:''}<b>${i+1}. ${esc(x.t)}</b>${x.tc?` <button class="tc" data-tc="${esc(x.tc)}"><code>${esc(x.tc)}</code></button>`:''}${x.tb.length?`<div class="dmrow">${x.tb.map(r=>dmBtn(r.t,r.f.slice(0,5).join(', '))).join('')}</div>`:'<div class="note">No table stored at this step.</div>'}</li>`).join('')+`</ol><p class="note">The ↓ lines show a record from an earlier step being referenced: the data dictionary says the field is checked against that table, or the field is the earlier table's own key and appears in the new table as a reference with the same meaning. The guide derives these lines from the tables listed for each step. <button class="dmlink" data-dmsc="${esc(s.id)}">Open the full scenario</button></p>`;return h}
function dmFind(){const r=DM.findField(DMM,DMV.fq);return `<input id="dmfq" type="search" placeholder="Technical field name, for example MATNR or EBELN" value="${esc(DMV.fq)}" autocomplete="off" aria-label="Field name">`+(DMV.fq?(r.length?r.map(([f,L])=>`<h3><code>${esc(f)}</code> · ${L.length} table${L.length>1?'s':''}</h3><div class="dmrow">${L.map(([t,m])=>dmBtn(t,m)).join('')}</div>`).join(''):'<p class="note">No table in this guide lists that field.</p>'):'<p class="note">Type a field to see every table in the guide that stores it.</p>')}
function dmList(){const q=DMV.q.trim().toLowerCase(),M=DMM;const L=M.names.filter(n=>!q||n.toLowerCase().includes(q)||M.T[n].t.toLowerCase().includes(q));
 return `<input id="dmq" type="search" placeholder="Table name or what it holds" value="${esc(DMV.q)}" autocomplete="off" aria-label="Search tables"><p class="note">${L.length} of ${M.names.length} tables · ${Object.values(M.out).reduce((a,x)=>a+x.length,0)} check-table links</p><div class="dmlist">${L.map(n=>dmBtn(n,M.T[n].t)).join('')}</div>`}
function dmRender(){document.querySelectorAll('#dm [data-dmt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dmt===DMV.tab)));
 $('dmbody').innerHTML=DMV.tab==='d'?dmTrace():DMV.tab==='f'?dmFind():DMV.t?dmTable(DMV.t):dmList();$('dm').querySelector('.box').scrollTop=0}
$('dmbtn').onclick=()=>dmOpen({tab:'t',t:''});$('dmclose').onclick=()=>$('dm').classList.remove('show');
document.addEventListener('click',e=>{const b=e.target.closest('[data-dm],[data-dmsc],[data-dmt],[data-dmback]');if(!b)return;
 if(b.dataset.dmt){DMV.tab=b.dataset.dmt;dmRender();return}
 if(b.dataset.dmback){DMV.t='';dmRender();return}
 if(b.dataset.dmsc){$('dm').classList.remove('show');openScenario(b.dataset.dmsc);return}
 if(b.dataset.dm){e.preventDefault();$('tcd').classList.remove('show');dmOpen({tab:'t',t:b.dataset.dm})}});
$('dm').addEventListener('input',e=>{if(e.target.id==='dmq'){DMV.q=e.target.value;const p=e.target.selectionStart;dmRender();const i=$('dmq');i.focus();i.setSelectionRange(p,p)}
 if(e.target.id==='dmfq'){DMV.fq=e.target.value;const p=e.target.selectionStart;dmRender();const i=$('dmfq');i.focus();i.setSelectionRange(p,p)}});
$('dm').addEventListener('change',e=>{if(e.target.id==='dmsc'){DMV.sc=e.target.value;dmRender()}});
// Structure designer (Plan 11.2): build an org structure, see the diagram, check it against sourced rules
const OSK='kn-org:'+document.title;let OSD=null;
if(KG.orgdesign)$('osw').hidden=false;
const OST=KG.orgdesign?Object.fromEntries(KG.orgdesign.types.map(t=>[t.k,t])):{};
function osSave(){try{localStorage.setItem(OSK,JSON.stringify(OSD))}catch(e){}}
function osOpen(){if(!OSD){let t=null;try{t=localStorage.getItem(OSK)}catch(e){}OSD=t?OD.load(t):OD.example()}osRender();$('os').classList.add('show');$('osclose').focus()}
function osSVG(standalone){const L=OD.layout(OSD),T=OST;const col={oc:'#8b5cf6',ca:'#0ea5e9',co:'#64748b',cc:'#2563eb',pl:'#16a34a',sl:'#65a30d',po:'#d97706',so:'#db2777'};
 const st=standalone?`<style>text{font:12px sans-serif;fill:#111}.n{font-size:10px;fill:#444}line{stroke:#888;stroke-width:1.5}line.b{stroke-dasharray:4 3}</style>`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="osmap" viewBox="0 0 ${L.w} ${L.h}" width="${L.w}" height="${L.h}" style="max-width:${L.w}px" role="img" aria-label="Diagram of the designed structure">${st}${standalone?`<rect width="100%" height="100%" fill="#fff"/>`:''}
 ${L.edges.map(e=>`<line x1="${e[0].toFixed(1)}" y1="${e[1]}" x2="${e[2].toFixed(1)}" y2="${e[3]}" class="${e[4]}"/>`).join('')}
 ${L.nodes.map(n=>`<g><rect x="${n.x.toFixed(1)}" y="${n.y}" width="${L.BW}" height="${L.BH}" rx="8" fill="${standalone?'#fff':'var(--panel)'}" stroke="${col[n.k]}" stroke-width="2"/><text x="${(n.x+8).toFixed(1)}" y="${n.y+16}">${esc((T[n.k]?T[n.k].n.split(' (')[0]:n.k).replace('Purchasing organization','Purch. org').replace('Sales organization','Sales org').replace('Controlling area','CO area').replace('Company code','Co. code').replace('Operating concern','Op. concern').replace('Storage location','Stor. loc.'))} <tspan font-weight="700">${esc(n.id)}</tspan></text><text class="n" x="${(n.x+8).toFixed(1)}" y="${n.y+31}">${esc(n.name.slice(0,20))}</text></g>`).join('')}</svg>`}
function osOpts(k,cur,blank){return (blank?`<option value="">(none)</option>`:'')+OSD[k].map(x=>`<option value="${esc(x.id)}"${x.id===cur?' selected':''}>${esc(x.id)} ${esc(x.name)}</option>`).join('')}
function osRow(k,x,i){const f=(n,l,w)=>`<label>${l}<input data-osf="${n}" data-osk="${k}" data-osi="${i}" value="${esc(x[n]||'')}" maxlength="${w||10}" size="${Math.min(w||10,14)}"></label>`;
 const sel=(n,l,from,blank)=>`<label>${l}<select data-osf="${n}" data-osk="${k}" data-osi="${i}">${osOpts(from,x[n],blank)}</select></label>`;
 const multi=(l)=>OSD.pl.length?`<fieldset class="osplants"><legend>${l}</legend>${OSD.pl.map(p=>`<label><input type="checkbox" data-osp="${esc(p.id)}" data-osk="${k}" data-osi="${i}"${(x.pl||[]).includes(p.id)?' checked':''}>${esc(p.id)}</label>`).join('')}</fieldset>`:'';
 let h=f('id','Code')+f('name','Name',40);
 if(k==='ca')h+=sel('oc','Operating concern','oc',1)+f('coa','Chart of accounts',4)+f('fyv','Fiscal year variant',2);
 if(k==='cc')h+=sel('ca','Controlling area','ca',1)+sel('co','Company','co',1)+f('coa','Chart of accounts',4)+f('fyv','Fiscal year variant',2)+f('cur','Currency',5);
 if(k==='pl')h+=sel('cc','Company code','cc',1);
 if(k==='sl')h+=sel('pl','Plant','pl',1);
 if(k==='po')h+=sel('cc','Company code (empty = central)','cc',1)+multi('Buys for plants');
 if(k==='so')h+=sel('cc','Company code','cc',1)+`<label>Sales areas (channel/division, comma separated)<input data-ossa="1" data-osk="${k}" data-osi="${i}" value="${esc((x.sa||[]).map(a=>a.join('/')).join(', '))}" maxlength="60" size="14"></label>`+multi('Delivers from plants');
 return `<div class="osrow">${h}<button class="btn" data-osdel="${k}:${i}" aria-label="Remove ${esc(OST[k].n)} ${esc(x.id)}">Remove</button></div>`}
function osRender(){fresh();const R=OD.check(OSD,KG.orgdesign.rules);const bad=R.filter(r=>!r.ok);const errs=bad.filter(r=>r.level==='error').length,warns=bad.filter(r=>r.level==='warn').length;
 let h=`<div class="opts"><button class="btn" data-osdo="ex">Load the example</button><button class="btn" data-osdo="clr">Start empty</button><button class="btn" data-osdo="svg">Export diagram (SVG)</button></div>`;
 h+=`<div class="osdiag">${osSVG(false)}</div><p class="note">Solid lines: assignments. Dashed: plants a purchasing or sales organization works for.</p>`;
 h+=`<h3>Checks: ${errs?`${errs} rule${errs>1?'s':''} broken`:'no broken rules'}${warns?`, ${warns} warning${warns>1?'s':''}`:''}</h3><ul class="oschk">`+R.filter(r=>r.rule.id!=='first'||r.always).map(r=>`<li class="${r.ok?(r.level==='info'?'osi':'osok'):r.level==='error'?'oserr':'oswarn'}"><span class="osic" aria-hidden="true">${r.ok?(r.level==='info'?'i':'✓'):r.level==='error'?'✗':'!'}</span><span class="vh">${r.ok?'Passed':r.level==='error'?'Broken rule':'Warning'}: </span>${esc(r.rule.t)}${fn(r.rule.s)}${r.items.length?`<ul>${r.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</li>`).join('')+`</ul>`;
 for(const t of KG.orgdesign.types){h+=`<details class="ossec"${OSD[t.k].length<4?' open':''}><summary>${esc(t.n)} <span class="note">(${OSD[t.k].length})</span></summary><p class="note">${esc(t.w)}${fn(t.s)}</p><p class="osref">${t.tc.length?`Configure: ${t.tc.map(c=>`<button class="tc" data-tc="${esc(c)}"><code>${esc(c)}</code></button>`).join(' ')} · `:''}Stored in: ${t.tb.map(([tb,n])=>`<button class="dmlink" data-dm="${esc(tb)}"><code>${esc(tb)}</code></button>${n?` <span class="note">${esc(n)}</span>`:''}`).join(', ')}</p>${OSD[t.k].map((x,i)=>osRow(t.k,x,i)).join('')}${OSD[t.k].length<20?`<button class="btn" data-osadd="${t.k}">Add ${esc(t.n.split(' (')[0].toLowerCase())}</button>`:''}</details>`}
 h+=`<h3>Sources</h3>${srcHTML('ossrc-')}`;
 const open=[...document.querySelectorAll('#osbody details.ossec')].map(d=>d.open);const sc=$('os').querySelector('.box').scrollTop;
 $('osbody').innerHTML=h;if(open.length)document.querySelectorAll('#osbody details.ossec').forEach((d,i)=>{d.open=open[i]});$('os').querySelector('.box').scrollTop=sc}
function osNewId(k){const base={oc:'OC',ca:'A',co:'G',cc:'',pl:'',sl:'',po:'',so:''}[k];let n=1;const has=id=>OSD[k].some(x=>x.id===id);let id;do{id=base+String(n*(k==='cc'||k==='pl'||k==='po'||k==='so'?1000:1)).padStart(k==='sl'?4:base?2:4,'0');n++}while(has(id)&&n<99);return id}
$('osbtn').onclick=()=>osOpen();$('osclose').onclick=()=>$('os').classList.remove('show');
document.addEventListener('click',e=>{const b=e.target.closest('[data-os]');if(b){e.preventDefault();osOpen()}});
$('os').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.osdo==='ex'){OSD=OD.example();osSave();osRender();return}
 if(b.dataset.osdo==='clr'){OSD=OD.empty();osSave();osRender();return}
 if(b.dataset.osdo==='svg'){fileDL('org-structure.svg',osSVG(true),'image/svg+xml',t=>say(t));return}
 if(b.dataset.osadd){const k=b.dataset.osadd;const x={id:osNewId(k),name:''};if(k==='po'||k==='so')x.pl=[];if(k==='so')x.sa=[];
  const first=(a)=>OSD[a][0]&&OSD[a][0].id;if(k==='ca')x.oc=first('oc')||'';if(k==='cc'){x.ca=first('ca')||'';x.co=first('co')||''}if(k==='pl')x.cc=first('cc')||'';if(k==='sl')x.pl=first('pl')||'';if(k==='so')x.cc=first('cc')||'';
  OSD[k].push(x);osSave();osRender();return}
 if(b.dataset.osdel){const [k,i]=b.dataset.osdel.split(':');OSD[k].splice(+i,1);osSave();osRender();return}});
$('os').addEventListener('change',e=>{const t=e.target,k=t.dataset.osk,i=+t.dataset.osi;if(!k||!OSD[k]||!OSD[k][i])return;const x=OSD[k][i];
 if(t.dataset.osf){const old=x[t.dataset.osf];const v=t.value.trim();x[t.dataset.osf]=t.dataset.osf==='id'?v.toUpperCase().slice(0,10):v;
  if(t.dataset.osf==='id'&&old&&old!==x.id){const ref={oc:[['ca','oc']],ca:[['cc','ca']],co:[['cc','co']],cc:[['pl','cc'],['po','cc'],['so','cc']],pl:[['sl','pl']]}[k]||[];ref.forEach(([a,f])=>OSD[a].forEach(y=>{if(y[f]===old)y[f]=x.id}));if(k==='pl')['po','so'].forEach(a=>OSD[a].forEach(y=>{y.pl=(y.pl||[]).map(p=>p===old?x.id:p)}))}}
 if(t.dataset.osp){const p=t.dataset.osp;x.pl=(x.pl||[]).filter(q=>q!==p);if(t.checked)x.pl.push(p)}
 if(t.dataset.ossa){x.sa=t.value.split(',').map(v=>v.trim()).filter(Boolean).map(v=>v.split('/').map(z=>z.trim().slice(0,2))).filter(a=>a.length===2&&a[0]&&a[1])}
 osSave();osRender()});
// Process twin (Plan 11.3): one set of inputs through a cross-module end-to-end process
const PTW=KG.twins||[];let PTI=PTW[0]?PTW[0].id:'',PTV={};
if(PTW.length)$('ptw').hidden=false;
function ptOpen(id){if(id)PTI=id;ptRender();$('pt').classList.add('show');$('ptclose').focus()}
function ptBal(b,only){const E=Object.entries(b).filter(([a,v])=>Math.abs(v)>=0.005&&(!only||only.has(a)));return E.length?`<ul class="ptbal">${E.map(([a,v])=>`<li><span>${esc(a)}</span><b>${amt(Math.abs(v))} ${v>0?'Dr':'Cr'}</b></li>`).join('')}</ul>`:'<p class="note">All balances are zero.</p>'}
function ptRender(){fresh();const tw=PTW.find(t=>t.id===PTI)||PTW[0];if(!tw){$('ptbody').innerHTML='';return}
 const V={...TW.defaults(tw),...(PTV[tw.id]||{})};const r=TW.run(tw,V),W=TW.warnings(tw,V),M=TW.margin(r),O=TW.open(r);
 const scs=Object.fromEntries(SCN.map(x=>[x.id,x]));
 let h=PTW.length>1?`<div class="ledtabs" role="group" aria-label="Processes">${PTW.map(t=>`<button class="btn" data-pti="${esc(t.id)}" aria-pressed="${t.id===tw.id}">${esc(t.title)}</button>`).join('')}</div>`:'';
 h+=`<p class="note">${esc(tw.intro)}${fn(tw.s)}</p><div class="sin ptin">${tw.inputs.map(i=>i.opts?`<label>${esc(i.l)}<select data-ptk="${esc(i.k)}">${i.opts.map(o=>`<option value="${o[0]}"${o[0]==V[i.k]?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`:`<label>${esc(i.l)}<input type="number" step="any" inputmode="decimal" data-ptk="${esc(i.k)}" value="${esc(V[i.k])}"></label>`).join('')}</div>`;
 h+=W.map(w=>`<p class="ptwarn" role="alert">${esc(w)}</p>`).join('');
 h+=`<div class="ptsum"><div><b>${r.docs}</b><span>journal entries</span></div>${M?`<div><b>${amt(M.m)}</b><span>revenue minus cost of goods sold</span></div>`:''}<div><b>${O.length}</b><span>accounts not zero at the end</span></div></div>`;
 h+=`<div class="ivnav"><button class="btn pri" id="ptpost">Post this case to my practice ledger</button><button class="btn" data-ledopen="1">Open ledger</button><button class="btn" id="ptreset">Reset the numbers</button><span class="note" id="ptmsg" aria-live="polite"></span></div>`;
 const seen=new Set();
 h+=`<ol class="pttl">`+r.stages.map((x,k)=>{const s=x.stage,sc=scs[s.ref[0]],st=sc&&sc.steps[s.ref[1]];x.ents.forEach(e=>e.lines.forEach(l=>seen.add(l[0])));const nd=byId[s.node];
  return `<li><div class="pthd"><span class="ptmod">${esc(nd?(nd.short||nd.title):s.node)}</span><b>${k+1}. ${esc(s.t)}</b>${s.tc?` <button class="tc" data-tc="${esc(s.tc)}"><code>${esc(s.tc)}</code></button>`:''}${fn(s.s)}</div>
  ${s.note?`<p class="note">${esc(s.note)}</p>`:''}
  ${x.ents.length?x.ents.map(e=>jeHTML({when:e.when,lines:e.lines})).join(''):`<div class="trail nje"><b>No accounting entry</b> ${esc((st&&st.nje)||'This step creates or changes a document but posts nothing.')}</div>`}
  ${st&&st.tb&&st.tb.length?`<div class="dmrow">${st.tb.map(t=>dmBtn(t[0],(t[1]||[]).slice(0,4).join(', '))).join('')}</div>`:''}
  ${x.ents.length?`<details class="ptafter"><summary>Balances after this stage</summary>${ptBal(x.bal,seen)}</details>`:''}</li>`}).join('')+`</ol>`;
 h+=`<h3>At the end</h3>${ptBal(r.bal)}${O.length?`<p class="note">Accounts that are not zero show what the process leaves behind: stock still held, profit and loss, tax to pay, or an item still open.</p>`:''}<p class="note">Scenario sources for each stage: open a stage's T-code or its tables, or the scenario itself: ${[...new Set(tw.stages.map(s=>s.ref[0]))].map(id=>`<button class="dmlink" data-dmsc="${esc(id)}">${esc(scs[id]?scs[id].title:id)}</button>`).join(', ')}.</p><h3>Sources</h3>${srcHTML('ptsrc-')}`;
 const sc=$('pt').querySelector('.box').scrollTop;$('ptbody').innerHTML=h;$('pt').querySelector('.box').scrollTop=sc}
$('ptbtn').onclick=()=>ptOpen();$('ptclose').onclick=()=>$('pt').classList.remove('show');
$('pt').addEventListener('change',e=>{const k=e.target.dataset.ptk;if(!k)return;const v=+e.target.value;if(!isFinite(v))return;(PTV[PTI]=PTV[PTI]||{})[k]=v;ptRender()});
$('pt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pti){PTI=b.dataset.pti;$('pt').querySelector('.box').scrollTop=0;ptRender();return}
 if(b.id==='ptreset'){delete PTV[PTI];ptRender();return}
 if(b.dataset.ledopen){$('pt').classList.remove('show');ledOpen('p');return}
 if(b.id==='ptpost'){const tw=PTW.find(t=>t.id===PTI);const r=TW.run(tw,{...TW.defaults(tw),...(PTV[PTI]||{})});const made=LG.postCase(LED,tw.id,tw.title,tw.cur,r.stages.flatMap(x=>x.ents));ledSave();$('ptmsg').textContent=made.length?`Posted ${made.length} documents as one case (${made[0]} to ${made[made.length-1]}).`:'Nothing to post.';return}});
// Architect case lab (Plan 11.4): design decisions with options, a written reasoning, rubric drivers and a sourced model answer
const CLC=KG.cases||[],CLK='kn-cases:'+document.title;let CLI=CLC[0]?CLC[0].id:'',CLA={};
try{CLA=CL.load(localStorage.getItem(CLK))}catch(x){}
if(CLC.length)$('clw').hidden=false;
function clSave(){try{localStorage.setItem(CLK,JSON.stringify(CLA))}catch(x){}}
function clOpen(id){if(id)CLI=id;clRender();$('cl').classList.add('show');$('clclose').focus()}
function clRender(){fresh();const cs=CLC.find(c=>c.id===CLI)||CLC[0];if(!cs){$('clbody').innerHTML='';return}
 const a=CLA[cs.id]||{},done=CLC.filter(c=>CLA[c.id]&&CLA[c.id].done).length,nd=byId[cs.node];
 let h=`<label class="clpick">Case <select id="clsel">${CLC.map(c=>`<option value="${esc(c.id)}"${c.id===cs.id?' selected':''}>${CLA[c.id]&&CLA[c.id].done?'✓ ':''}${esc(c.title)}</option>`).join('')}</select></label> <span class="note">${done} of ${CLC.length} answered</span>`;
 h+=`<div class="clcase"><p class="clmeta"><span class="ptmod">${esc(nd?(nd.short||nd.title):cs.node)}</span> ${esc(cs.level||'')} ${(cs.v||[]).map(v=>`<span class="chip">${esc(v)}</span>`).join(' ')}</p><h3>${esc(cs.title)}</h3><p>${esc(cs.context)}${fn(cs.s)}</p><p><b>${esc(cs.ask)}</b></p>`;
 h+=`<fieldset class="clopts"><legend>Your decision</legend>${cs.options.map((o,i)=>`<label class="clopt${a.done?' fit'+o.fit:''}"><input type="radio" name="clopt" value="${i}"${a.pick===i?' checked':''}${a.done?' disabled':''}> <span>${esc(o.t)}${a.done?`<small><b>${esc(CL.fitLabel(o.fit))}.</b> ${esc(o.out)}</small>`:''}</span></label>`).join('')}</fieldset>`;
 if(!a.done){h+=`<label class="sr" for="clwhy">Your reasoning</label><textarea id="clwhy" class="ivtype" rows="4" placeholder="Why this option? Name the facts that decide it and what it means for the project.">${esc(a.why||'')}</textarea><div class="ivnav"><button class="btn pri" id="clgo"${a.pick==null?' disabled':''}>Check my decision</button><span class="note" id="clmsg" aria-live="polite">${a.pick==null?'Pick an option to check your decision.':''}</span></div>`}
 else{const r=CL.score(cs,a.pick,a.why);
  h+=`<p class="clverd fit${r.fit}" role="status">${esc(CL.verdict(r))}</p>${a.why?`<div class="ivyou"><b>Your reasoning</b>${esc(a.why)}</div>`:''}`;
  h+=`<fieldset class="ivpts"><legend>Decision drivers (ticked where your reasoning uses their words: ${r.covered} of ${cs.drivers.length})</legend>${cs.drivers.map((d,i)=>`<label><input type="checkbox" disabled ${r.ticks[i]?'checked':''}> ${esc(d)}</label>`).join('')}</fieldset>`;
  h+=`<div class="ans"><b>Model answer</b>${esc(cs.model)}${fn(cs.s)}</div>`;
  if((cs.risks||[]).length)h+=`<h4>Risks to watch</h4><ul>${cs.risks.map(x=>`<li><b>${esc(x[0])}:</b> ${esc(x[1])}</li>`).join('')}</ul>`;
  h+=`<div class="ivnav"><button class="btn pri" id="cladr">Export decision record</button><button class="btn" id="clagain">Try again</button>${CLC.length>1?'<button class="btn" id="clnext">Next case</button>':''}<button class="btn" data-clsc="${esc(cs.ref)}">Open the scenario</button><span class="note" id="clmsg" aria-live="polite"></span></div>`}
 h+=`</div><h3>Sources</h3>${srcHTML('clsrc-')}`;
 $('clbody').innerHTML=h}
$('clbtn').onclick=()=>clOpen();$('clclose').onclick=()=>$('cl').classList.remove('show');
document.addEventListener('click',e=>{const b=e.target.closest('[data-cl]');if(b){e.preventDefault();clOpen(b.dataset.cl)}});
$('cl').addEventListener('change',e=>{const t=e.target;
 if(t.id==='clsel'){CLI=t.value;$('cl').querySelector('.box').scrollTop=0;clRender();$('clsel').focus();return}
 if(t.name==='clopt'){const a=CLA[CLI]=CLA[CLI]||{};a.pick=+t.value;clSave();const g=$('clgo');if(g)g.disabled=false;const m=$('clmsg');if(m)m.textContent=''}});
$('cl').addEventListener('input',e=>{if(e.target.id==='clwhy'){(CLA[CLI]=CLA[CLI]||{}).why=e.target.value.slice(0,4000);clSave()}});
$('cl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const cs=CLC.find(c=>c.id===CLI);
 if(b.id==='clgo'){const a=CLA[CLI]||{};if(a.pick==null)return;a.done=1;clSave();clRender();$('cl').querySelector('.clverd')?.scrollIntoView({block:'nearest'});$('cladr')?.focus();return}
 if(b.id==='clagain'){const a=CLA[CLI]||{};delete a.done;clSave();clRender();$('clwhy')?.focus();return}
 if(b.id==='clnext'){const i=CLC.findIndex(c=>c.id===CLI);CLI=CLC[(i+1)%CLC.length].id;$('cl').querySelector('.box').scrollTop=0;clRender();$('clsel').focus();return}
 if(b.id==='cladr'){const src=cs.s.filter(k=>KG.sources[k]).map(k=>[k,KG.sources[k].label,KG.sources[k].url||'']);fileDL(`decision-${cs.id}.md`,CL.adr(cs,CLA[CLI],new Date().toISOString().slice(0,10),src),'text/markdown',t=>{const m=$('clmsg');if(m)m.textContent=t});return}
 if(b.dataset.clsc){$('cl').classList.remove('show');openScenario(b.dataset.clsc);return}});

// My progress (Plan 11.5): mastery heatmap, role-path progress, weakest topics; timed mock exams
const MSK='kn-heat:'+document.title,TSK='kn-test:'+document.title,EXK='kn-exam:'+document.title;
let TEST={},EXH=[];try{TEST=JSON.parse(localStorage.getItem(TSK)||'{}')||{};EXH=JSON.parse(localStorage.getItem(EXK)||'[]')||[]}catch(x){}
if(!Array.isArray(EXH))EXH=[];
const msPut=(k,v)=>{try{localStorage.setItem(k,v)}catch(x){}};
function msStats(){const tests={};[CHS.by||{},TEST].forEach(T=>Object.entries(T).forEach(([k,v])=>{if(!Array.isArray(v))return;const r=tests[k]=tests[k]||[0,0];r[0]+=+v[0]||0;r[1]+=+v[1]||0}));
 const cases={};CLC.forEach(c=>{const a=CLA[c.id];if(a&&a.done&&c.options[a.pick])MS.tally(cases,c.node,c.options[a.pick].fit===2)});
 return MS.topics(KG.nodes.map(n=>n.id),{bank:BANK,IVS,recall:x=>SRS.recall(x),tests,cases,seen:WOKE})}
function applyHeat(){const st=MHEAT?msStats():null,map=st?Object.fromEntries(Object.entries(st).map(([k,o])=>[k,o.lv])):null;
 document.body.classList.toggle('mheat',!!map);gN.querySelectorAll('.node[data-id]').forEach(g=>{if(map)g.style.setProperty('--hc',HEATC[map[g.dataset.id]||0]);else g.style.removeProperty('--hc')});
 if(V3&&V3.heat)V3.heat(map)}
const pct=x=>Math.round((x||0)*100)+'%';
function msOpen(){msRender();$('ms').classList.add('show');$('msclose').focus()}
function msRender(){fresh();const st=msStats(),all=KG.nodes.map(n=>n.id),cnt=[0,0,0,0,0];all.forEach(i=>cnt[st[i].lv]++);
 let h=`<div class="ptsum"><div><b>${pct(MS.average(st,all))}</b><span>overall mastery</span></div>${[4,3,2,1].map(l=>`<div><b>${cnt[l]}</b><span>${esc(MS.LEVELS[l].toLowerCase())}</span></div>`).join('')}</div>`;
 h+=`<p class="note">Mastery combines what you have done on this device: interview questions weighted by how well you are likely to recall them now, ledger challenges and mock exam answers, and design cases answered with the best option. Topics you only visited count as started.</p>`;
 h+=`<div class="msleg" aria-label="Legend">${MS.LEVELS.map((l,i)=>`<span><i style="background:${HEATC[i]}"></i>${esc(l)}</span>`).join('')}</div><label class="msmap"><input type="checkbox" id="msmap"${MHEAT?' checked':''}> Colour the map by mastery</label>`;
 h+=`<div class="ivnav"><button class="btn pri" data-exopen="all">Take a mock exam</button>${EXH.length?`<span class="note">Last exam: ${EXH[0].pct}% (${esc(EXH[0].title)})</span>`:''}</div>`;
 const wk=MS.weakest(st,6);if(wk.length)h+=`<h3>Weakest topics</h3><div class="alist">${wk.map(i=>`<button data-msgo="${esc(i)}">${esc(byId[i].short||byId[i].title)} · ${pct(st[i].m)}</button>`).join('')}</div><div class="ivnav"><button class="btn" id="msprac">Practise these topics</button></div>`;
 if(ROLES.length)h+=`<h3>Role paths</h3><ul class="msroles">${ROLES.map(r=>{const m=MS.average(st,r.nodes),nx=r.nodes.findIndex(i=>st[i].lv<3);return `<li><b>${esc(r.title)}</b><span class="msbar" role="img" aria-label="${pct(m)} mastered"><i style="width:${pct(m)}"></i></span><span>${pct(m)}</span><button class="btn" data-roleat="${esc(r.id)}:${nx<0?0:nx}">${nx<0?'Review the path':nx===0?'Start the path':'Continue at '+esc(byId[r.nodes[nx]].short||byId[r.nodes[nx]].title)}</button><button class="btn" data-exopen="r:${esc(r.id)}">Mock exam</button></li>`}).join('')}</ul>`;
 h+=`<h3>Every topic</h3>`+LIVE.map(c=>{const ids=KG.nodes.filter(n=>n.cluster===c.id).map(n=>n.id);if(!ids.length)return'';
  return `<div class="msrow"><div class="mshd" style="--cc:${cc(c.id)}"><b>${esc(c.title)}</b><span>${pct(MS.average(st,ids))}</span></div><div class="msgrid">${ids.map(i=>{const o=st[i],t=`${byId[i].title}: ${MS.LEVELS[o.lv]}${o.m!=null?' ('+pct(o.m)+')':''}. Questions practised ${o.q.practised} of ${o.q.n}${o.t.n?`, tests ${o.t.ok} of ${o.t.n} right`:''}${o.k.n?`, cases ${o.k.best} of ${o.k.n} best fit`:''}.`;
   return `<button class="mscell lv${o.lv}" style="--hc:${HEATC[o.lv]}" data-msgo="${esc(i)}" title="${esc(t)}"><span>${esc(byId[i].short||byId[i].title)}</span><small>${o.m!=null?pct(o.m):'·'}</small><b class="sr">${esc(t)}</b></button>`}).join('')}</div></div>`}).join('');
 $('msbody').innerHTML=h}
if(BANK.length)$('msw').hidden=false;$('msbtn').onclick=()=>msOpen();$('msclose').onclick=()=>$('ms').classList.remove('show');
$('ms').addEventListener('change',e=>{if(e.target.id==='msmap'){MHEAT=e.target.checked;msPut(MSK,MHEAT?'1':'0');applyHeat();say(MHEAT?'The map shows mastery':'The map shows areas')}});
$('ms').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.msgo){$('ms').classList.remove('show');tab='u';openTopic(b.dataset.msgo);return}
 if(b.id==='msprac'){IV.ids=new Set(MS.weakest(msStats(),6));IV.kind='all';IV.cur=null;IV.done=0;$('ms').classList.remove('show');setMode('interview');return}
 if(b.dataset.roleat){const [r,i]=b.dataset.roleat.split(':');roleGo(r,+i);return}
 if(b.dataset.exopen){$('ms').classList.remove('show');exOpen(b.dataset.exopen);return}});
if(MHEAT)setTimeout(applyHeat,0);

// Timed mock exam
let EXS={scope:'all',n:20,min:30,pass:70};
const exIds=sc=>sc.startsWith('r:')?new Set((ROLES.find(r=>r.id===sc.slice(2))||{nodes:[]}).nodes):sc.startsWith('c:')?new Set(KG.nodes.filter(n=>n.cluster===sc.slice(2)).map(n=>n.id)):null;
const exTitle=sc=>sc.startsWith('r:')?((ROLES.find(r=>r.id===sc.slice(2))||{}).title||'Role path'):sc.startsWith('c:')?((clById[sc.slice(2)]||{}).title||'Area'):'All areas';
function exOpen(scope){if(scope&&!EXS.qs)EXS.scope=scope;exRender();$('ex').classList.add('show');$('exclose').focus()}
function exLeft(){return EXS.end?(EXS.end-Date.now())/1000:0}
function exTick(){if(!EXS.qs||EXS.res)return;const l=exLeft(),t=$('extime');if(t)t.textContent=EX.clock(l)+' left';
 if(!EXS.warn5&&l<=300&&EXS.min>5){EXS.warn5=1;say('5 minutes left')}if(!EXS.warn1&&l<=60){EXS.warn1=1;say('1 minute left')}if(l<=0)exSubmit()}
function exStart(){const ids=exIds(EXS.scope);const qs=EX.build(BANK,{ids,n:EXS.n,text:b=>b.qq||(U.codeQ+' '+b.q)});if(!qs.length){say('No questions in this scope');return}
 Object.assign(EXS,{qs,ans:Array(qs.length).fill(null),flag:new Set(),i:0,start:Date.now(),end:Date.now()+EXS.min*60000,res:null,confirm:0,warn5:0,warn1:0,title:exTitle(EXS.scope)});
 clearInterval(EXS.timer);EXS.timer=setInterval(exTick,1000);exRender();$('ex').querySelector('input[name=exo]')?.focus()}
function exSubmit(){if(!EXS.qs||EXS.res)return;clearInterval(EXS.timer);const r=EX.score(EXS.qs,EXS.ans);EXS.res=r;const secs=Math.round((Math.min(Date.now(),EXS.end)-EXS.start)/1000);
 Object.entries(r.byNode).forEach(([k,[n,ok]])=>{const t=TEST[k]=TEST[k]||[0,0];t[0]+=n;t[1]+=ok});msPut(TSK,JSON.stringify(TEST));
 EXH.unshift({d:new Date().toISOString().slice(0,10),scope:EXS.scope,title:EXS.title,n:r.n,ok:r.ok,pct:r.pct,pass:EXS.pass,secs});EXH=EXH.slice(0,20);msPut(EXK,JSON.stringify(EXH));
 EXS.secs=secs;if(MHEAT)applyHeat();exRender();say(`Exam submitted: ${r.pct}%. ${r.pct>=EXS.pass?'Passed':'Not passed'}.`);$('ex').querySelector('.box').scrollTop=0}
function exRender(){fresh();const b=$('exbody');let h='';
 if(!EXS.qs){const cls=LIVE.filter(c=>BANK.some(x=>x.cl===c.id));
  h=`<p class="note">Certification-style practice: timed, multiple choice, no feedback until you submit. Questions come only from this guide's sourced question bank; concept questions become multiple choice with answers from other questions as distractors.</p>
  <div class="sin exset"><label>Scope<select id="exscope"><option value="all">All areas</option>${ROLES.length?`<optgroup label="Role paths">${ROLES.map(r=>`<option value="r:${esc(r.id)}"${EXS.scope==='r:'+r.id?' selected':''}>${esc(r.title)}</option>`).join('')}</optgroup>`:''}<optgroup label="Areas">${cls.map(c=>`<option value="c:${esc(c.id)}"${EXS.scope==='c:'+c.id?' selected':''}>${esc(c.title)}</option>`).join('')}</optgroup></select></label>
  <label>Questions<select id="exn">${[10,20,40,80].map(n=>`<option${EXS.n===n?' selected':''}>${n}</option>`).join('')}</select></label>
  <label>Minutes<input type="number" id="exmin" min="1" max="300" value="${EXS.min}"></label>
  <label>Pass mark %<input type="number" id="expass" min="1" max="100" value="${EXS.pass}"></label></div>
  <div class="ivnav"><button class="btn pri" id="exgo">Start the exam</button></div>`;
  if(EXH.length)h+=`<h3>Your recent exams</h3><table class="ltb"><thead><tr><th>Date</th><th>Scope</th><th>Score</th><th>Result</th></tr></thead><tbody>${EXH.slice(0,10).map(x=>`<tr><td>${esc(x.d)}</td><td>${esc(x.title)}</td><td>${x.ok} of ${x.n} (${x.pct}%)</td><td>${x.pct>=x.pass?'Passed':'Not passed'}</td></tr>`).join('')}</tbody></table>`}
 else if(!EXS.res){const q=EXS.qs[EXS.i],n=EXS.qs.length,un=EXS.ans.filter(a=>a==null).length;
  h=`<div class="exbar"><span><b>${esc(EXS.title)}</b> · question ${EXS.i+1} of ${n}</span><span id="extime" class="extime" role="timer">${EX.clock(exLeft())} left</span></div>
  <fieldset class="clopts exq"><legend>${esc(q.q)}</legend>${q.opts.map((o,k)=>`<label class="clopt"><input type="radio" name="exo" value="${k}"${EXS.ans[EXS.i]===o?' checked':''}> <span>${esc(o)}</span></label>`).join('')}</fieldset>
  <label class="msmap"><input type="checkbox" id="exflag"${EXS.flag.has(EXS.i)?' checked':''}> Flag for review</label>
  <div class="ivnav"><button class="btn" id="exprev"${EXS.i===0?' disabled':''}>Previous</button><button class="btn pri" id="exnext"${EXS.i===n-1?' disabled':''}>Next</button><button class="btn" id="exsub">Submit</button></div>
  ${EXS.confirm?`<div class="ptwarn" role="alert">${un} question${un===1?' is':'s are'} not answered${EXS.flag.size?` and ${EXS.flag.size} flagged`:''}. <button class="btn pri" id="exsub2">Submit anyway</button> <button class="btn" id="exkeep">Keep going</button></div>`:''}
  <nav class="exnav" aria-label="Questions">${EXS.qs.map((x,k)=>`<button data-exi="${k}" class="${EXS.ans[k]!=null?'ans':''}${EXS.flag.has(k)?' flag':''}"${k===EXS.i?' aria-current="true"':''} aria-label="Question ${k+1}${EXS.ans[k]!=null?', answered':''}${EXS.flag.has(k)?', flagged':''}">${k+1}</button>`).join('')}</nav>
  <p class="note">${n-un} answered · ${EXS.flag.size} flagged. The exam submits itself when the time runs out.</p>`}
 else{const r=EXS.res,ok=r.pct>=EXS.pass;
  h=`<div class="ptsum"><div><b>${r.pct}%</b><span>${r.ok} of ${r.n} right</span></div><div><b>${ok?'Passed':'Not passed'}</b><span>pass mark ${EXS.pass}%</span></div><div><b>${EX.clock(EXS.secs)}</b><span>time used of ${EXS.min} min</span></div></div>
  <h3>By area</h3><table class="ltb"><thead><tr><th>Area</th><th>Right</th></tr></thead><tbody>${Object.entries(r.byCl).sort((a,b)=>a[1][1]/a[1][0]-b[1][1]/b[1][0]).map(([c,[n,k]])=>`<tr><td>${esc((clById[c]||{}).title||c)}</td><td>${k} of ${n} (${Math.round(k/n*100)}%)</td></tr>`).join('')}</tbody></table>
  <div class="ivnav">${r.wrong.length?`<button class="btn pri" id="exsched"${EXS.sched?' disabled':''}>${EXS.sched?'Added to interview practice':`Send the ${r.wrong.length} I missed to interview practice`}</button>`:''}<button class="btn" id="exnew">New exam</button><button class="btn" data-msopen="1">My progress</button></div>
  <h3>Every question</h3><ol class="exrev">${EXS.qs.map((q,k)=>{const a=EXS.ans[k],good=a===q.a;return `<li class="${good?'okc':'noc'}"><b>${esc(q.q)}</b><div>${good?'✓ ':'✗ '}Your answer: ${a==null?'<i>not answered</i>':esc(a)}</div>${good?'':`<div>Correct: ${esc(q.a)}</div>`}<div class="note">${esc((byId[q.n]||{}).title||'')}${fn(q.s)}</div></li>`}).join('')}</ol><h3>Sources</h3>${srcHTML('exsrc-')}`}
 b.innerHTML=h}
$('exclose').onclick=()=>$('ex').classList.remove('show');
$('ex').addEventListener('change',e=>{const t=e.target;
 if(t.id==='exscope')EXS.scope=t.value;else if(t.id==='exn'){EXS.n=+t.value;EXS.min=Math.round(EXS.n*1.5);const m=$('exmin');if(m)m.value=EXS.min}
 else if(t.id==='exmin')EXS.min=Math.max(1,Math.min(300,+t.value||1));else if(t.id==='expass')EXS.pass=Math.max(1,Math.min(100,+t.value||70));
 else if(t.name==='exo'&&EXS.qs&&!EXS.res){EXS.ans[EXS.i]=EXS.qs[EXS.i].opts[+t.value];EXS.confirm=0;const nb=$('ex').querySelector(`[data-exi="${EXS.i}"]`);if(nb){nb.classList.add('ans');nb.setAttribute('aria-label',`Question ${EXS.i+1}, answered${EXS.flag.has(EXS.i)?', flagged':''}`)}}
 else if(t.id==='exflag'&&EXS.qs){t.checked?EXS.flag.add(EXS.i):EXS.flag.delete(EXS.i);exRender();$('exflag').focus()}});
$('ex').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const go=i=>{EXS.i=i;EXS.confirm=0;exRender();$('ex').querySelector('.box').scrollTop=0;$('ex').querySelector('input[name=exo]')?.focus()};
 if(b.id==='exgo')exStart();else if(b.id==='exnext')go(EXS.i+1);else if(b.id==='exprev')go(EXS.i-1);else if(b.dataset.exi)go(+b.dataset.exi);
 else if(b.id==='exsub'){if(EXS.ans.some(a=>a==null)||EXS.flag.size){EXS.confirm=1;exRender();$('exsub2').focus()}else exSubmit()}
 else if(b.id==='exsub2')exSubmit();else if(b.id==='exkeep'){EXS.confirm=0;exRender()}
 else if(b.id==='exnew'){EXS.qs=null;EXS.res=null;EXS.sched=0;exRender();$('exgo').focus()}
 else if(b.id==='exsched'){EXS.res.wrong.forEach(k=>{const q=EXS.qs[k];IVS[q.id]=SRS.review(IVS[q.id],SRS.RATING.again)});ivSave();EXS.sched=1;exRender();say('Added to interview practice')}
 else if(b.dataset.msopen){$('ex').classList.remove('show');msOpen()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-exopen]');if(b&&!$('ms').contains(b)){e.preventDefault();exOpen(b.dataset.exopen)}});

// ---- mind maps (10.44): the guide as a branching tree per module (src/lib/mindmap.js)
let MMT=null,MMR='mm',MMO=new Set(),MMQ='',MMH=new Set();
const mmTree=()=>MMT||(MMT=MM.build(KG));
if(KG.nodes.length)$('mmw').hidden=false;
function mmDefault(id){const r=MM.find(mmTree(),id)||mmTree();MMR=r.id;MMO=new Set([r.id]);if(r.kind!=='module')r.kids.forEach(k=>MMO.add(k.id))}
function mmOpen(id,fromHash){mmDefault(id||'mm');MMQ='';MMH=new Set();mmRender();$('mm').classList.add('show');$('mmclose').focus();
 if(!fromHash)try{history.replaceState(null,'','#mindmap'+(MMR==='mm'?'':'-'+MMR.slice(2)))}catch(e){}}
const mmLum=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return 0;const v=[0,2,4].map(i=>{const x=parseInt(m[1].slice(i,i+2),16)/255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
function mmSVG(R,L,forFile){const by=new Map(L.items.map(i=>[i.n.id,i]));let s=`<svg xmlns="http://www.w3.org/2000/svg" class="mmsvg" viewBox="0 0 ${L.W} ${L.H}" width="${L.W}" height="${L.H}"${forFile?'':` role="group" aria-label="Mind map: ${esc(R.label)}"`} font-family="Manrope, system-ui, sans-serif">`;
 for(const it of L.items){if(!it.parent)continue;const p=it.parent,x1=p.x+p.w,y1=p.y,x2=it.x,y2=it.y,mx=(x1+x2)/2;s+=`<path d="M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}" fill="none" stroke="${esc(it.n.color||'#8aa0bb')}" stroke-opacity=".7" stroke-width="${it.depth<=2?2.2:1.4}"/>`}
 for(const it of L.items){const n=it.n,c=n.color||'#5b6b80',k=n.kind,h=k==='root'?30:k==='module'?26:22,y=it.y-h/2,hit=MMH.has(n.id);
  const fill=k==='root'?'#1d2d3e':k==='module'?c:k==='topic'?'#ffffff':hit?'#fff3bf':'none',tc=k==='root'||k==='module'&&mmLum(c)<.18?'#ffffff':'#1d2d3e',fs=k==='root'?15:k==='module'?13.5:k==='group'?12:12.5,fw=k==='root'||k==='module'||k==='group'?700:k==='topic'?600:500;
  const ex=it.kids?` aria-expanded="${it.open}"`:'',lab=n.label+(it.kids&&!it.open?` (${it.kids})`:'');
  s+=`<g class="mmn mm-${k}${hit?' hit':''}" data-mmn="${esc(n.id)}"${forFile?'':` tabindex="0" role="button"${ex} aria-label="${esc(lab)}${n.act&&!it.kids?', opens':''}"`}>`;
  if(k!=='item'&&k!=='group'||hit)s+=`<rect x="${it.x}" y="${y}" width="${it.w}" height="${h}" rx="${h/2}" fill="${fill}"${k==='topic'?` stroke="${esc(c)}" stroke-width="1.6"`:''}/>`;
  else s+=`<line x1="${it.x}" y1="${it.y+h/2-2}" x2="${it.x+it.w-14}" y2="${it.y+h/2-2}" stroke="${esc(c)}" stroke-opacity=".5" stroke-width="1"/>`;
  s+=`<text x="${it.x+12}" y="${it.y+4.5}" font-size="${fs}" font-weight="${fw}" fill="${tc}">${esc(n.label)}</text>`;
  if(it.kids&&!forFile)s+=`<circle cx="${it.x+it.w+8}" cy="${it.y}" r="7" fill="#ffffff" stroke="${esc(c)}" stroke-width="1.4"/><text x="${it.x+it.w+8}" y="${it.y+4}" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2d3e">${it.open?'−':'+'}</text>`;
  else if(it.kids)s+=`<circle cx="${it.x+it.w+8}" cy="${it.y}" r="3" fill="${esc(c)}"/>`;
  s+='</g>'}
 return s+'</svg>'}
function mmRender(){const T=mmTree(),R=MM.find(T,MMR)||T,L=MM.layout(R,MMO),mods=T.kids;
 $('mmt').textContent=R.kind==='module'?'Mind map: '+R.label:'Mind map';
 let h=`<div class="mmctl"><label>Map <select id="mmsel"><option value="mm"${MMR==='mm'?' selected':''}>${KG.clusters.some(c=>c.link)?`Whole Nebula (${mods.length} guides)`:`Whole guide (${mods.length} modules)`}</option>${mods.map(m=>`<option value="${esc(m.id)}"${m.id===MMR?' selected':''}>${esc(m.label)}</option>`).join('')}</select></label>
 <label>Find <input id="mmq" type="search" value="${esc(MMQ)}" placeholder="T-code, table, idea…" autocomplete="off"></label>
 <button class="btn" id="mmall">Open all branches</button><button class="btn" id="mmfold">Fold</button></div>
 <p class="note" id="mmmsg">${MMQ?`${MMH.size} match${MMH.size===1?'':'es'} for “${esc(MMQ)}”.`:`${MM.count(R)-1} branches and leaves in this map.`}</p>
 <div class="mmwrap">${mmSVG(R,L)}</div>
 <div class="ivnav"><button class="btn" id="mmsvg">Download picture (SVG)</button><button class="btn" id="mmmd">Download outline (Markdown)</button><button class="btn" id="mmopml">Download for mind-map apps (OPML)</button></div>`;
 $('mmbody').innerHTML=h;const w=document.querySelector('#mmbody .mmwrap'),r0=L.items[0];if(w&&r0&&!MMQ)w.scrollTop=Math.max(0,r0.y-w.clientHeight/2)}
function mmFocus(id){const f=[...document.querySelectorAll('#mmbody [data-mmn]')].find(x=>x.dataset.mmn===id);if(f)f.focus()}
function mmAct(n){const a=n.act;if(!a)return;
 if(a.t==='card'){openCard(a.v);return}
 if(a.t==='table'){dmOpen({tab:'t',t:a.v});return}
 $('mm').classList.remove('show');
 if(a.t==='url'){location.href=a.v;return}
 if(a.t==='topic'){openTopic(a.v);if(a.tab)setTimeout(()=>{const b=document.querySelector(`[data-tab="${a.tab}"]`);if(b)b.click()},80)}}
function mmHit(id){const n=MM.find(mmTree(),id);if(!n)return;if(n.kids.length){MMO.has(id)?MMO.delete(id):MMO.add(id);mmRender();mmFocus(id)}else mmAct(n)}
$('mmbtn').onclick=()=>mmOpen(sel&&byId[sel]?'m:'+byId[sel].cluster:'mm');
$('mmclose').onclick=()=>{$('mm').classList.remove('show');if(/^#mindmap/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-mm]');if(b){e.preventDefault();mmOpen(b.dataset.mm)}});
$('mm').addEventListener('click',e=>{const g=e.target.closest('[data-mmn]');if(g){mmHit(g.dataset.mmn);return}const b=e.target.closest('button');if(!b)return;
 const R=MM.find(mmTree(),MMR)||mmTree(),name=(R.label||'mind-map').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 if(b.id==='mmall'){const w=n=>{if(n.kids.length){MMO.add(n.id);n.kids.forEach(w)}};w(R);mmRender()}
 else if(b.id==='mmfold'){mmDefault(MMR);MMQ='';MMH=new Set();mmRender()}
 else if(b.id==='mmsvg'){const all=new Set(MMO);fileDL(name+'-mind-map.svg',mmSVG(R,MM.layout(R,all),true),'image/svg+xml',t=>{$('mmmsg').textContent=t})}
 else if(b.id==='mmmd')fileDL(name+'-mind-map.md',MM.toMarkdown(R),'text/markdown',t=>{$('mmmsg').textContent=t});
 else if(b.id==='mmopml')fileDL(name+'-mind-map.opml',MM.toOPML(R),'text/x-opml',t=>{$('mmmsg').textContent=t})});
$('mm').addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-mmn]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();mmHit(g.dataset.mmn)}});
$('mm').addEventListener('change',e=>{if(e.target.id==='mmsel'){mmDefault(e.target.value);MMQ='';MMH=new Set();mmRender();try{history.replaceState(null,'','#mindmap'+(MMR==='mm'?'':'-'+MMR.slice(2)))}catch(_){}}});
let MMTO=null;$('mm').addEventListener('input',e=>{if(e.target.id!=='mmq')return;clearTimeout(MMTO);MMTO=setTimeout(()=>{MMQ=e.target.value;const R=MM.find(mmTree(),MMR)||mmTree(),r=MM.search(R,MMQ);MMH=r.hits;if(MMQ.trim())r.open.forEach(x=>MMO.add(x));mmRender();const q=$('mmq');q.focus();q.setSelectionRange(q.value.length,q.value.length)},250)});

// ---- project simulation (10.46): an S/4HANA project phase by phase with SAP Activate (src/lib/project.js)
const PJP=KG.project,PJK='kn-proj:'+document.title;let PJ=null,PJV=0,PJPICK=null,PJSET={path:'greenf',mods:['fin','ctrl']};
try{PJ=PJL.load(localStorage.getItem(PJK))}catch(e){}
if(PJP)$('pjw').hidden=false;
const pjSave=()=>{try{localStorage.setItem(PJK,JSON.stringify(PJ))}catch(e){}};
const PJCTX={orgOk:()=>{let t=null;try{t=localStorage.getItem(OSK)}catch(e){}if(!t)return false;const R=OD.check(OD.load(t),KG.orgdesign.rules);return !R.some(r=>!r.ok&&r.level==='error')},
 caseDone:id=>!!(CLA[id]&&CLA[id].done),twinDone:id=>LED.docs.some(d=>d.scn===id),
 unitDone:mo=>Object.entries(CHS.by||{}).some(([k,v])=>byId[k]&&byId[k].cluster===mo&&Array.isArray(v)&&+v[1]>0),
 examDone:sc=>EXH.some(e=>e.scope===sc&&e.pct>=e.pass)};
function pjOpen(){if(PJ)PJV=Math.min(PJ.ph,PJP.phases.length-1);pjRender();$('pj').classList.add('show');$('pjclose').focus()}
function pjRender(){fresh();const b=$('pjbody');let h='';
 if(!PJ){h+=`<p class="note">${esc(PJP.intro)}</p><fieldset class="pjset"><legend>Transition path</legend>${PJP.paths.map(p=>`<label><input type="radio" name="pjpath" value="${esc(p.id)}"${PJSET.path===p.id?' checked':''}> ${esc(p.t)} <button class="lk" data-pjtopic="${esc(p.node)}">what is it?</button></label>`).join('')}</fieldset>
  <fieldset class="pjset"><legend>Modules in scope</legend>${PJP.modules.filter(m=>clById[m]).map(m=>`<label><input type="checkbox" name="pjmod" value="${esc(m)}"${PJSET.mods.includes(m)?' checked':''}> ${esc(clById[m].title)}</label>`).join('')}</fieldset>
  <div class="ivnav"><button class="btn pri" id="pjstart"${PJSET.mods.length?'':' disabled'}>Start the project</button></div><h3>Sources</h3><p class="note">Phase descriptions restate the guide's SAP Activate topic${fn(PJP.s)}; every task opens content that carries its own sources.</p>${srcHTML('pjsrc-')}`;
  b.innerHTML=h;return}
 const H=PJL.health(KG,PJ,PJCTX),path=PJP.paths.find(p=>p.id===PJ.path),fin=PJL.finished(KG,PJ);
 h+=`<p class="pjhead"><b>${esc(path?path.t:PJ.path)}</b> · ${PJ.mods.map(m=>esc((clById[m]||{}).title||m)).join(', ')}</p>
 <div class="pjhealth"><span>Project health</span><div class="pjbar" role="meter" aria-label="Project health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${H.h}"><i style="width:${H.h}%" class="${H.h>=80?'g':H.h>=60?'a':'r'}"></i></div><b>${H.h}</b></div>
 <ol class="pjsteps">${PJP.phases.map((ph,i)=>`<li><button data-pjph="${i}" aria-current="${i===PJV?'step':'false'}" class="${ph.id in PJ.gates?'done':''}${i===PJ.ph&&!fin?' cur':''}"${i>PJ.ph?' disabled':''}>${ph.id in PJ.gates?'✓ ':''}${esc(ph.t)}</button></li>`).join('')}</ol>`;
 if(fin&&PJV>=PJP.phases.length){h+=pjEndHTML(H)}
 else{const ph=PJP.phases[PJV],its=PJL.items(KG,ph,PJ),dn=its.filter(it=>PJL.isDone(it,PJ,PJCTX)),req=its.filter(it=>!it.opt),rd=req.filter(it=>PJL.isDone(it,PJ,PJCTX));
  h+=`<div class="pjph"><h3>${esc(ph.t)}</h3><p>${esc(ph.what)}${fn(PJP.s.slice(0,1))}</p><p class="note">${dn.length} of ${its.length} tasks done${req.length!==its.length?` (${rd.length} of ${req.length} required)`:''}. Ticks with ⚙ are checked for you from your progress elsewhere in the guide.</p>`;
  let g=null;h+='<ul class="pjtasks">';
  its.forEach(it=>{if(it.group!==g){g=it.group;if(g)h+=`</ul><h4>${esc(g)}</h4><ul class="pjtasks">`}const d=PJL.isDone(it,PJ,PJCTX),au=it.auto&&!PJ.done[it.key]&&d;
   h+=`<li class="${d?'ok':''}"><label><input type="checkbox" data-pjk="${esc(it.key)}"${d?' checked':''}${au?' disabled':''}> <span>${esc(it.t)}${it.opt?' <small>(optional)</small>':''}${au?' <small>⚙ done</small>':''}</span></label> <button class="mini" data-pjgo="${esc(it.key)}">Open</button></li>`});
  h+='</ul>';
  const cs=(KG.cases||[]).find(c=>c.id===ph.gate),gd=ph.id in PJ.gates;
  if(cs){h+=`<div class="pjgate"><h4>Quality gate: ${esc(cs.title)}</h4><p>${esc(cs.context)}${fn(cs.s)}</p><p><b>${esc(cs.ask)}</b></p><fieldset class="clopts"><legend>Gate decision</legend>${cs.options.map((o,i)=>`<label class="clopt${gd?' fit'+o.fit:''}"><input type="radio" name="pjopt" value="${i}"${(gd?PJ.gates[ph.id]:PJPICK)===i?' checked':''}${gd?' disabled':''}> <span>${esc(o.t)}${gd?`<small><b>${esc(CL.fitLabel(o.fit))}.</b> ${esc(o.out)}</small>`:''}</span></label>`).join('')}</fieldset>`;
   if(!gd){const open=req.length-rd.length;h+=`<div class="ivnav"><button class="btn pri" id="pjgate"${PJPICK==null?' disabled':''}>Decide and close ${esc(ph.t)}</button><span class="note" id="pjmsg" aria-live="polite">${open?`${open} required task${open===1?'':'s'} still open: each costs ${-PJL.SKIP_POINTS} health points when you close the phase.`:'All required tasks done.'}</span></div>`}
   else{const o=cs.options[PJ.gates[ph.id]];h+=`<p class="clverd fit${o.fit}" role="status">${esc(CL.fitLabel(o.fit))}: ${PJL.GATE_POINTS[o.fit]>0?'+':''}${PJL.GATE_POINTS[o.fit]} health.</p><div class="ans"><b>Model answer</b>${esc(cs.model)}${fn(cs.s)}</div>`;
    h+=`<div class="ivnav">${PJV<PJP.phases.length-1?`<button class="btn pri" data-pjph="${PJV+1}">Go to ${esc(PJP.phases[PJV+1].t)}</button>`:`<button class="btn pri" id="pjend">See the go-live verdict</button>`}</div>`}
   h+='</div>'}
  h+='</div>'}
 h+=`<div class="ivnav"><button class="btn" id="pjmd">Export project plan (Markdown)</button><button class="btn" id="pjnew">${PJNEW?'Tap again to start over':'Start a new project'}</button><span class="note" id="pjmsg2" aria-live="polite"></span></div><h3>Sources</h3>${srcHTML('pjsrc-')}`;
 b.innerHTML=h}
let PJNEW=false;
function pjEndHTML(H){const v=PJL.verdict(H.h);return `<div class="pjph"><h3>Go-live verdict: ${esc(v)}</h3><p>Project health ${H.h} of 100. The score is a rule of this practice simulation, not an SAP measure.</p><ul>${H.log.map(x=>`<li>${esc(x[0])}: ${x[1]==='gate'?'gate decision':`${x[3]} required task${x[3]===1?'':'s'} left open`} <b>${x[2]>0?'+':''}${x[2]}</b></li>`).join('')}</ul><p>Weak spots to practise: open My progress for your weakest topics, or redo a gate in the Case lab.</p></div>`}
function pjAct(it){const a=it.act;if(!a)return;
 if(a.t==='card'){openCard(a.v);return}
 if(a.t==='case'){clOpen(a.v);return}
 if(a.t==='org'){osOpen();return}
 if(a.t==='twin'){ptOpen(a.v);return}
 if(a.t==='exam'){exOpen(a.v);return}
 if(a.t==='mm'){mmOpen(a.v);return}
 if(a.t==='chal'){const sc=SCN.filter(s=>s.sim&&byId[s.node]&&byId[s.node].cluster===a.v&&(s.sim.entries||[]).some(e=>!e.msg));const p=sc[Math.floor(Math.random()*sc.length)];if(p){chNew(p);ledOpen('c')}return}
 $('pj').classList.remove('show');
 if(a.t==='topic'){openTopic(a.v);if(a.tab)setTimeout(()=>{const b=document.querySelector(`#pbody [data-tab="${a.tab}"]`);if(b)b.click()},80)}}
$('pjbtn').onclick=()=>pjOpen();$('pjclose').onclick=()=>$('pj').classList.remove('show');
$('pj').addEventListener('change',e=>{const x=e.target;
 if(x.name==='pjpath'){PJSET.path=x.value}
 else if(x.name==='pjmod'){PJSET.mods=[...document.querySelectorAll('#pj input[name=pjmod]:checked')].map(i=>i.value);const s=$('pjstart');if(s)s.disabled=!PJSET.mods.length}
 else if(x.name==='pjopt'){PJPICK=+x.value;const g=$('pjgate');if(g)g.disabled=false}
 else if(x.dataset.pjk){if(x.checked)PJ.done[x.dataset.pjk]=1;else delete PJ.done[x.dataset.pjk];pjSave();pjRender();const f=[...document.querySelectorAll('#pj [data-pjk]')].find(i=>i.dataset.pjk===x.dataset.pjk);if(f)f.focus()}});
$('pj').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pjtopic){$('pj').classList.remove('show');openTopic(b.dataset.pjtopic);return}
 if(b.id==='pjstart'){PJ=PJL.fresh(PJSET.path,PJSET.mods);PJV=0;PJPICK=null;pjSave();pjRender();say('Project started: Prepare phase');return}
 if(b.dataset.pjph){PJV=+b.dataset.pjph;if(PJV>PJ.ph)PJ.ph=PJV;PJPICK=null;pjSave();pjRender();$('pj').querySelector('.box').scrollTop=0;return}
 if(b.dataset.pjgo){const ph=PJP.phases[PJV],it=PJL.items(KG,ph,PJ).find(x=>x.key===b.dataset.pjgo);if(it)pjAct(it);return}
 if(b.id==='pjgate'&&PJPICK!=null){const ph=PJP.phases[PJV];PJ.gates[ph.id]=PJPICK;PJPICK=null;if(PJV===PJ.ph&&PJ.ph<PJP.phases.length-1)PJ.ph++;pjSave();pjRender();say(ph.t+' closed');return}
 if(b.id==='pjend'){PJV=PJP.phases.length;pjRender();return}
 if(b.id==='pjmd'){fileDL('project-plan.md',PJL.toMarkdown(KG,PJ,PJCTX),'text/markdown',t=>{const m=$('pjmsg2');if(m)m.textContent=t});return}
 if(b.id==='pjnew'){if(PJNEW){PJ=null;PJNEW=false;try{localStorage.removeItem(PJK)}catch(x){}pjRender()}else{PJNEW=true;pjRender();setTimeout(()=>{PJNEW=false},4000)}return}});

// Daily study plan (10.47): a role path spread over days, with review and exam days, ticks from progress elsewhere.
const SPK='kn-plan:'+document.title;let SP=null,SPV=null,SPNEW=false,SPSET={role:(ROLES[0]||{}).id,days:30};
try{SP=SPL.load(localStorage.getItem(SPK));if(SP&&!ROLES.some(r=>r.id===SP.role))SP=null}catch(e){}
if(ROLES.length)$('spw').hidden=false;
const spSave=()=>{try{localStorage.setItem(SPK,JSON.stringify(SP))}catch(e){}};
const SPCTX={caseDone:PJCTX.caseDone,twinDone:PJCTX.twinDone,examDone:PJCTX.examDone,
 chalDone:id=>{const v=(CHS.by||{})[id];return Array.isArray(v)&&+v[1]>0}};
const spDays=()=>SPL.build(KG,SP.role,SP.days);
const spDate=t=>new Date(t).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
function spOpen(){if(SP){const n=SPL.dayNo(SP);SPV=Math.max(1,Math.min(SP.days,n))}spRender();$('sp').classList.add('show');$('spclose').focus()}
function spRender(){fresh();const b=$('spbody');let h='';
 if(!SP){h+=`<p class="note">Pick a role path and how many days you have. Each day gives you one topic to read, its questions to practise and, where the guide has one, a journal entry to build. Every seventh day is a review day, and the last two days prepare you for a final mock exam. Tasks tick themselves when you do them elsewhere in the guide.</p>
  <fieldset class="pjset"><legend>Role path</legend>${ROLES.map(r=>`<label><input type="radio" name="sprole" value="${esc(r.id)}"${SPSET.role===r.id?' checked':''}> ${esc(r.title)} <small>(${r.nodes.length} topics)</small></label>`).join('')}</fieldset>
  <div class="sin"><label>Days<select id="spdays">${[14,21,30,45,60].map(d=>`<option value="${d}"${SPSET.days===d?' selected':''}>${d} days</option>`).join('')}</select></label></div>
  <div class="ivnav"><button class="btn pri" id="spstart">Start today</button></div>`;b.innerHTML=h;return}
 const D=spDays(),ro=ROLES.find(r=>r.id===SP.role),now=SPL.dayNo(SP),done=D.filter(d=>SPL.dayDone(d,SP,SPCTX)).length,stk=SPL.streak(D,SP,Date.now(),SPCTX);
 const missed=D.filter(d=>d.n<now&&!SPL.dayDone(d,SP,SPCTX)).map(d=>d.n);
 h+=`<p class="pjhead"><b>${esc(ro.title)}</b> · ${now<1?'starts '+esc(spDate(SP.start)):now>SP.days?'plan period over':`day ${now} of ${SP.days}`} · ${done} of ${SP.days} days done · streak ${stk} day${stk===1?'':'s'}</p>
 <div class="pjhealth"><span>Plan progress</span><div class="pjbar" role="meter" aria-label="Plan progress" aria-valuemin="0" aria-valuemax="${SP.days}" aria-valuenow="${done}"><i style="width:${Math.round(100*done/SP.days)}%" class="g"></i></div><b>${Math.round(100*done/SP.days)}%</b></div>`;
 if(missed.length)h+=`<p class="note">Catch up: ${missed.slice(0,8).map(n=>`<button class="lk" data-spday="${n}">day ${n}</button>`).join(', ')}${missed.length>8?` and ${missed.length-8} more`:''}.</p>`;
 h+=`<ol class="spcal" aria-label="Plan days">${D.map(d=>{const ok=SPL.dayDone(d,SP,SPCTX),cls=[ok?'ok':d.n<now?'miss':'',d.n===now?'today':'',d.kind].join(' ');
  return `<li><button data-spday="${d.n}" class="${cls}" aria-current="${d.n===SPV?'date':'false'}" aria-label="Day ${d.n}${d.kind!=='topic'?' '+d.kind:''}${ok?', done':''}">${ok?'✓':d.kind==='review'?'↻':d.kind==='exam'?'★':d.n}</button></li>`}).join('')}</ol>`;
 const d=D[SPV-1];if(d){const dn=d.items.filter(it=>SPL.isDone(it,SP,SPCTX)).length;
  h+=`<div class="pjph"><h3>Day ${d.n}${d.n===now?' (today)':''}: ${d.kind==='review'?'review day':d.kind==='exam'?'exam preparation':esc((byId[d.nodes[0]]||{}).title||'')}</h3><p class="note">${esc(spDate(SPL.dateOf(SP,d.n)))} · ${dn} of ${d.items.length} tasks done. Ticks with ⚙ come from your progress elsewhere in the guide.</p><ul class="pjtasks">`;
  d.items.forEach(it=>{const ok=SPL.isDone(it,SP,SPCTX),au=it.auto&&!SP.done[it.key]&&ok;
   h+=`<li class="${ok?'ok':''}"><label><input type="checkbox" data-spk="${esc(it.key)}"${ok?' checked':''}${au?' disabled':''}> <span>${esc(it.t)}${au?' <small>⚙ done</small>':''}</span></label> <button class="mini" data-spgo="${esc(it.key)}">Open</button></li>`});
  h+='</ul>';if(dn===d.items.length&&d.n<SP.days)h+=`<div class="ivnav"><button class="btn pri" data-spday="${d.n+1}">Look at day ${d.n+1}</button></div>`;h+='</div>'}
 h+=`<div class="ivnav"><button class="btn" id="spics">Add to my calendar (.ics)</button><button class="btn" id="spnew">${SPNEW?'Tap again to start over':'Start a new plan'}</button><span class="note" id="spmsg" aria-live="polite"></span></div>`;
 b.innerHTML=h}
function spAct(it){const a=it.act;if(!a)return;
 if(a.t==='case'){clOpen(a.v);return}
 if(a.t==='twin'){ptOpen(a.v);return}
 if(a.t==='exam'){exOpen(a.v);return}
 if(a.t==='chal'){const sc=SCN.find(s=>s.id===a.v);if(sc){chNew(sc);ledOpen('c')}return}
 $('sp').classList.remove('show');
 if(a.t==='iv'||a.t==='weak'){IV.ids=new Set(a.t==='iv'?a.v:MS.weakest(msStats(),6));IV.kind='all';IV.cur=null;IV.done=0;setMode('interview');return}
 if(a.t==='topic')openTopic(a.v)}
$('spbtn').onclick=()=>spOpen();$('spclose').onclick=()=>$('sp').classList.remove('show');
$('sp').addEventListener('change',e=>{const x=e.target;
 if(x.name==='sprole')SPSET.role=x.value;
 else if(x.id==='spdays')SPSET.days=+x.value;
 else if(x.dataset.spk){if(x.checked)SP.done[x.dataset.spk]=1;else delete SP.done[x.dataset.spk];spSave();spRender();const f=[...document.querySelectorAll('#sp [data-spk]')].find(i=>i.dataset.spk===x.dataset.spk);if(f)f.focus()}});
$('sp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='spstart'&&SPSET.role){SP=SPL.fresh(SPSET.role,SPSET.days);SPV=1;spSave();spRender();say('Study plan started: day 1');return}
 if(b.dataset.spday){SPV=+b.dataset.spday;spRender();const c=$('sp').querySelector(`[data-spday="${SPV}"].today,.spcal [data-spday="${SPV}"]`);if(c)c.focus();return}
 if(b.dataset.spgo){const it=(spDays()[SPV-1]||{items:[]}).items.find(x=>x.key===b.dataset.spgo);if(it)spAct(it);return}
 if(b.id==='spics'){fileDL('study-plan.ics',SPL.toICS(spDays(),SP,document.title),'text/calendar',t=>{const m=$('spmsg');if(m)m.textContent=t});return}
 if(b.id==='spnew'){if(SPNEW){SP=null;SPNEW=false;try{localStorage.removeItem(SPK)}catch(x){}spRender()}else{SPNEW=true;spRender();setTimeout(()=>{SPNEW=false},4000)}return}});

// Close simulation (10.48): a closing cockpit over KG.close; postings go to the practice ledger.
const CZP=KG.close,CZK='kn-close:'+document.title;let CZS=null,CZMODE='month',CZNEW=false,CZLAST=null;
try{CZS=CZ.load(localStorage.getItem(CZK))}catch(e){}
if(CZP)$('czw').hidden=false;
const czSave=()=>{try{localStorage.setItem(CZK,JSON.stringify(CZS))}catch(e){}};
function czOpen(){czRender();$('cz').classList.add('show');$('czclose').focus()}
const czIcon={waiting:'○',ready:'▶',error:'⚠',done:'✓'};
function czEntHTML(ents,cur){return ents.map(e=>`<table class="ltb czent"><caption>${esc(e.when)}</caption><thead><tr><th>Account</th><th>Debit</th><th>Credit</th></tr></thead><tbody>${e.lines.map(l=>`<tr><td>${esc(l[0])}</td><td>${l[1]?esc(amt(l[1])):''}</td><td>${l[2]?esc(amt(l[2])):''}</td></tr>`).join('')}</tbody></table>`).join('')}
function czRender(){fresh();const b=$('czbody');let h='';
 if(!CZS){h+=`<p class="note">${esc(CZP.intro)}</p><fieldset class="pjset"><legend>Which close?</legend><label><input type="radio" name="czmode" value="month"${CZMODE==='month'?' checked':''}> Month-end close</label><label><input type="radio" name="czmode" value="year"${CZMODE==='year'?' checked':''}> Year-end close (adds stock valuation, regrouping and the year-end steps)</label></fieldset>
  <div class="ivnav"><button class="btn pri" id="czstart">Start the close</button></div><p class="note">${esc(CZP.note||'')}${fn(CZP.s)}</p><h3>Sources</h3>${srcHTML('czsrc-')}`;b.innerHTML=h;return}
 const P=CZ.phases(KG,CZS),op=CZ.openPhase(KG,CZS),S=CZ.summary(KG,CZS),fin=CZ.finished(KG,CZS);
 h+=`<p class="pjhead"><b>${CZS.mode==='year'?'Year-end':'Month-end'} close</b> · ${S.done} of ${S.tasks} tasks done · ${S.docs} document${S.docs===1?'':'s'} posted · ${S.incidents} incident${S.incidents===1?'':'s'} · amounts ×${CZS.f}</p>
 <div class="pjhealth"><span>Close progress</span><div class="pjbar" role="meter" aria-label="Close progress" aria-valuemin="0" aria-valuemax="${S.tasks}" aria-valuenow="${S.done}"><i style="width:${Math.round(100*S.done/S.tasks)}%" class="g"></i></div><b>${Math.round(100*S.done/S.tasks)}%</b></div>`;
 if(fin)h+=`<div class="pjph czfin" role="status"><h3>Period closed</h3><p>All ${S.tasks} tasks done${S.mins?` in ${S.mins} min`:''}, ${S.docs} documents posted to your practice ledger, ${S.incidents} incident${S.incidents===1?'':'s'} fixed on the way.</p><div class="ivnav"><button class="btn pri" id="czled">See the postings in the practice ledger</button><button class="btn" id="czpm">Process map of the close</button></div></div>`;
 P.forEach((p,i)=>{const st=i<op?'done':i===op?'cur':'wait';
  h+=`<section class="czph ${st}"><h3>${i+1}. ${esc(p.t)} <small>${st==='done'?'✓ done':st==='cur'?'open now':'waits for step '+i}</small></h3><p class="note">${esc(p.what)}${fn(p.s)}</p><ul class="pjtasks cztasks">`;
  p.tasks.forEach(t=>{const s=CZ.status(KG,CZS,t.id),x=CZS.st[t.id]||{},sc=t.sc?SCN.find(z=>z.id===t.sc):null,card=t.tc?KG.tcodes[t.tc]:null;
   h+=`<li class="cz-${s}"><div class="czrow"><span class="czi" aria-hidden="true">${czIcon[s]}</span><span class="czt">${esc(t.t)} ${t.tc?`<button class="tc" data-cztc="${esc(t.tc)}">${esc(t.tc)}</button>`:''}${t.app?`<small>${esc(t.app)}</small>`:''}${t.s?fn(t.s):''}</span>
    ${s==='ready'?`<button class="mini pri" data-czrun="${esc(t.id)}">Run</button>`:s==='waiting'?`<span class="note">waiting</span>`:s==='done'?`<span class="note">done</span>`:''}</div>`;
   if(s==='error'&&sc){const e=sc.errors[x.inc]||sc.errors[0];h+=`<div class="czinc" role="alert"><b>Run failed: ${esc(e[0])}</b><p>${esc(e[1])}${fn(sc.s)}</p><button class="mini" data-czfix="${esc(t.id)}">Fixed, run again</button></div>`}
   if(s==='done'){if(t.kind==='post'&&sc){const ents=CZ.entries(KG,CZS,t);h+=`<details class="czdet"${CZLAST===t.id?' open':''}><summary>${x.docs&&x.docs.length?`Documents ${esc(x.docs.join(', '))}`:'Posted'} · from scenario “${esc(sc.title)}”</summary>${czEntHTML(ents)}<p class="note">Sources of these entries${fn(sc.s)}</p></details>`}
    else if(t.kind==='check'){const TB=LG.trialBalance(LED),cs=Object.entries(TB);h+=`<p class="note">Practice ledger trial balance: ${cs.length?cs.map(([c,v])=>`${esc(c||'amounts')} debit ${esc(amt(XF.round(v.dr)))} = credit ${esc(amt(XF.round(v.cr)))} ${Math.abs(v.dr-v.cr)<.005?'✓ balanced':'✗ out of balance'}`).join(' · '):'no postings yet'}.</p>`}
    else if(card&&card.changes){h+=`<p class="note">${card.changes.map(c=>esc(c[0]+': '+c[1])).join(' ')}${fn(card.s)}</p>`}}
   h+='</li>'});
  h+='</ul></section>'});
 h+=`<div class="ivnav"><button class="btn" id="czmd">Export the runbook (Markdown)</button><button class="btn" id="cznew">${CZNEW?'Tap again to start over':'Start a new close'}</button><span class="note" id="czmsg" aria-live="polite"></span></div><p class="note">${esc(CZP.note||'')}</p><h3>Sources</h3>${srcHTML('czsrc-')}`;
 b.innerHTML=h}
$('czbtn').onclick=()=>czOpen();$('czclose').onclick=()=>$('cz').classList.remove('show');
$('cz').addEventListener('change',e=>{if(e.target.name==='czmode')CZMODE=e.target.value});
$('cz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='czstart'){CZS=CZ.fresh(CZMODE);CZLAST=null;czSave();czRender();say('Close started');return}
 if(b.dataset.cztc){openCard(b.dataset.cztc);return}
 if(b.dataset.czrun){const id=b.dataset.czrun,t=CZ.findTask(KG,id),r=CZ.run(KG,CZS,id);
  if(r.ok){let docs=[];if(t.kind==='post'){const sc=SCN.find(z=>z.id===t.sc);docs=r.ents.length?LG.postCase(LED,sc.id,'Close: '+sc.title,sc.cur,r.ents):[];ledSave()}
   CZ.done(KG,CZS,id,docs);CZLAST=id;say(t.t+': done'+(docs.length?', documents '+docs.join(', '):''))}
  else if(r.incident)say('Run failed: '+r.incident[0]);
  czSave();czRender();const f=$('cz').querySelector(`[data-czfix="${id}"]`)||$('cz').querySelector('[data-czrun]')||$('czmd');if(f)f.focus();return}
 if(b.dataset.czfix){const id=b.dataset.czfix;CZ.fix(CZS,id);czSave();czRender();const f=$('cz').querySelector(`[data-czrun="${id}"]`);if(f)f.focus();return}
 if(b.id==='czled'){$('cz').classList.remove('show');ledOpen('j');return}
 if(b.id==='czpm'){$('cz').classList.remove('show');ledOpen('p');return}
 if(b.id==='czmd'){fileDL('close-runbook.md',CZ.toMarkdown(KG,CZS),'text/markdown',t=>{const m=$('czmsg');if(m)m.textContent=t});return}
 if(b.id==='cznew'){if(CZNEW){CZS=null;CZNEW=false;try{localStorage.removeItem(CZK)}catch(x){}czRender()}else{CZNEW=true;czRender();setTimeout(()=>{CZNEW=false},4000)}return}});

}
// Install as an app: only on the hosted site (https or localhost) where tools/pwa.py wrote manifest.webmanifest and sw.js.
// A guide inside the Nebula site finds them two folders up. Files opened from disk skip this and still work offline.
try{const L=location;if('serviceWorker' in navigator&&(L.protocol==='https:'||(L.protocol==='http:'&&/^(localhost|127\.0\.0\.1)$/.test(L.hostname)))&&!/(^|\.)claude\.ai$|claudeusercontent/.test(L.hostname)){
 const tryAt=bases=>{if(!bases.length)return;const b=bases[0];fetch(b+'manifest.webmanifest',{method:'HEAD',cache:'no-store'}).then(r=>{if(!r.ok)return tryAt(bases.slice(1));const l=document.createElement('link');l.rel='manifest';l.href=b+'manifest.webmanifest';document.head.appendChild(l);return navigator.serviceWorker.register(b+'sw.js')}).catch(()=>tryAt(bases.slice(1)))};
 tryAt(['','../../'])}}catch(e){}

