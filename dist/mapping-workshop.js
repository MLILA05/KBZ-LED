/* KBZ Mapping Workshop 10.5.0. GPL-3.0-or-later; see LICENSE and NOTICE. */
(()=>{'use strict';
const by=id=>document.getElementById(id), app=by('app'), left=by('left'), bar=by('bar'), ws=by('kbz-workspace');
if(!app||!left||!bar||!ws)return;
const panels=[...left.querySelectorAll(':scope > details')];
if(panels.length!==5){console.warn('Mapping Workshop: unexpected panel structure; leaving original layout available.');return;}
const mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,fn,cls)=>{const b=mk('button',text,cls);b.type='button';b.addEventListener('click',fn);return b};
const stages=[
 {name:'Canvas',desc:'Choose a cabinet, set the wall size and position it.',links:[['Cabinet model','[data-k=preset]'],['Wall size','[data-k=cols]'],['Position','[data-k=ox]'],['Test pattern','[data-tp=cv]']]},
 {name:'Wiring',desc:'Configure the processor, data routes and power distribution.',links:[['Processor','[data-k=proc]'],['Data wiring','[data-k=wmode]'],['Power','[data-dact=dadd]']]},
 {name:'Animation',desc:'Configure build sequences, effects and animation exports.',links:[]},
 {name:'Output',desc:'Review output settings, export your map or send it live.',links:[]},
 {name:'Labels',desc:'Prepare cable labels. If no label options appear, first configure data or power routes in Wiring.',links:[]}
];
let active=0, all=false, more=false, inspector=false;
const nav=mk('nav',null,'mw-nav');nav.setAttribute('aria-label','Mapping workflow');const list=mk('div',null,'mw-steps');const hint=mk('p',null,'mw-hint');const quick=mk('div',null,'mw-quick');const mode=btn('All settings',()=>{all=!all;render()},'mw-all');mode.setAttribute('aria-pressed','false');nav.append(list,hint,quick,mode);left.insertBefore(nav,panels[0]);
const steps=stages.map((s,i)=>{const b=btn('',()=>{active=i;all=false;if(i===1)inspector=!app.classList.contains('no-eng');render();left.scrollTop=0;},'mw-step');b.append(mk('span',String(i+1).padStart(2,'0'),'mw-num'),mk('span',s.name));list.append(b);return b});
function reveal(selector){if(selector==='[data-k=wmode]'&&left.querySelector('[data-k=proc]')?.value==='None'){selector='[data-k=proc]';hint.textContent='Choose a processor first, then open Data wiring.';}let e=left.querySelector(selector);if(!e)return;let d=e.closest('details');while(d&&left.contains(d)){d.open=true;d=d.parentElement.closest('details')};requestAnimationFrame(()=>{e.scrollIntoView({block:'nearest',behavior:'instant'});});}
const title=ws.querySelector('.kbz-w-title');if(title)title.textContent='Mapping Workshop';const sub=ws.querySelector('.kbz-w-sub');if(sub)sub.textContent='ULTIMATE 3D / 15.0.0';
const controls=ws.querySelector('.kbz-w-controls');const header=mk('div',null,'mw-head-actions');
const inspectorBtn=btn('Inspector',()=>{const show=!(inspector&&!app.classList.contains('no-eng'));if(show&&app.classList.contains('no-eng')){bar.querySelector('[data-a=engtog]')?.click();}inspector=show;renderInspector();},'mw-inspect');
const moreBtn=btn('More tools',()=>{more=!more;renderBar();},'mw-more');
header.append(inspectorBtn,moreBtn);controls.append(header);
const projectBar=by('kbz68-tabs');if(projectBar){const toggle=btn('Project options',()=>{const open=projectBar.classList.toggle('mw-project-expanded');toggle.setAttribute('aria-expanded',String(open));refit();},'mw-project-toggle');toggle.setAttribute('aria-expanded','false');projectBar.append(toggle);}
const always=new Set(['newc','psave','popen','undom','fit','dwtog','pwtog','npat','png','pdf']);
const perStage=[new Set(['ctr']),new Set(['phtog','binder']),new Set(['bldgo','dvdgo','glgo']),new Set(['ndi','share','binder','lyrm','rxmlm']),new Set(['binder'])];
for(const e of bar.children){const a=e.matches('[data-a]')?e.dataset.a:e.querySelector(':scope > button[data-a]')?.dataset.a;if(a)e.dataset.mwAction=a;}
function refit(){requestAnimationFrame(()=>{if(typeof kbzRefreshView==='function')kbzRefreshView(true);});}
function renderInspector(){app.classList.toggle('mw-inspector-off',!inspector);inspectorBtn.setAttribute('aria-pressed',String(inspector&&!app.classList.contains('no-eng')));refit();}
function renderBar(){bar.classList.toggle('mw-more-open',more);for(const e of bar.children){const a=e.dataset.mwAction;const visible=more||!a||always.has(a)||perStage[active].has(a);e.classList.toggle('mw-extra',!visible);}
 moreBtn.textContent=more?'Fewer tools':'More tools';moreBtn.setAttribute('aria-expanded',String(more));if(typeof ddClose==='function')ddClose();refit();}
function render(){panels.forEach((p,i)=>{p.classList.toggle('mw-inactive',!all&&i!==active);if(!all&&i===active)p.open=true});steps.forEach((b,i)=>{b.setAttribute('aria-pressed',String(!all&&i===active));if(!all&&i===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});hint.textContent=all?'All original mapping settings are available.':stages[active].desc;mode.textContent=all?'Guided settings':'All settings';mode.setAttribute('aria-pressed',String(all));quick.replaceChildren();if(!all)for(const [label,sel] of stages[active].links){if(left.querySelector(sel))quick.append(btn(label,()=>reveal(sel)));}if(!all&&active===4)quick.append(btn('Configure wiring',()=>steps[1].click()));if(!all&&active===1){for(const [label,id] of [['Smart engineering','kbz71-open'],['Routing planner','kbzp-open'],['Intelligent engineering','kbz-intelligent-menu']])if(by(id))quick.append(btn(label,()=>by(id).click()));}renderBar();renderInspector();}
// Keep original engineering visibility controls coherent with the independent layout toggle.
bar.addEventListener('click',e=>{if(e.target.closest('[data-a=engtog]')){setTimeout(()=>{inspector=!app.classList.contains('no-eng');renderInspector()},0);}});
// Preserve original canvas nodes, actions, project controls and all existing modal launchers.
app.classList.add('mw-layout');render();const currentCanvas=by('cvCtl')?.closest('details');if(currentCanvas)currentCanvas.open=true;
window.kbzMappingWorkshop1002={stage:()=>stages[active].name,select:i=>{if(Number.isInteger(i)&&i>=0&&i<stages.length)steps[i].click()},all:()=>all};
})();
