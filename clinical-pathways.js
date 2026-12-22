(()=>{'use strict';
const data=window.DRxPathwayData;if(!data)return;
const $=id=>document.getElementById(id);
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const dialog=$('term-dialog');let selection='htn',opened=false,lastTerm=null,mode='guided',trail=[];
function showTerm(key,trigger){const t=data.terms[key];if(!t)return;lastTerm=trigger;$('term-title').textContent=key+' · '+t.title;const c=$('term-content');c.replaceChildren(el('p','',t.description));for(const [label,value] of [['Përdorimi',t.use],['Kujdes / kundërindikacione',t.safety],['Monitorimi',t.monitor]]){c.append(el('div','term-label',label),el('p','',value));}if(t.examples.length){c.append(el('div','term-label','Shembuj të substancave aktive'));const links=el('div','druglinks');for(const name of t.examples){const a=el('a','',name+' ↗');a.href='/index.html?q='+encodeURIComponent(name);links.append(a)}c.append(links,el('p','meta','Hap kërkimin në regjistrin e DRx. Disponueshmëria, dozat dhe produktet nuk janë konfirmuar në këtë modul.'));}c.append(el('p','meta','Shpjegim draft · Kontrollo SmPC-në dhe udhëzuesin.'));if(!dialog.open)dialog.showModal();}
$('close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>lastTerm?.focus());
function rich(text){const p=el('p');for(const part of text.split(/(\{\w+\})/g)){const match=part.match(/^\{(\w+)\}$/);if(match&&data.terms[match[1]]){const key=match[1],b=el('button','term',key+' ⓘ');b.type='button';b.title=data.terms[key].title;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',key+': '+data.terms[key].title);b.addEventListener('click',()=>showTerm(key,b));p.append(b)}else p.append(document.createTextNode(part));}return p;}
function renderGraph(p){const byId=new Map(p.nodes.map(n=>[n.id,n]));function build(id,ancestry=[]){if(ancestry.includes(id))throw Error('Cyclic graph');const n=byId.get(id);if(!n)throw Error('Unknown node');const wrap=el('div','step'),card=el('section','node '+n.kind);card.append(el('h3','',n.title),rich(n.body));wrap.append(card);const children=p.edges.filter(e=>e.from===id);if(children.length){const group=el('div','branches'+(children.length>1?' split':''));for(const e of children){const branch=el('div','branch'),arrow=el('div','edge');if(e.label)arrow.append(el('span','edge-label',e.label));const icon=el('span','arrow','↓');icon.setAttribute('aria-hidden','true');arrow.append(icon);branch.append(arrow,build(e.to,[...ancestry,id]));group.append(branch)}wrap.append(group)}return wrap;}const flow=el('div','flow');flow.append(build(p.root));return flow;}
function renderGuided(p){
 const byId=new Map(p.nodes.map(n=>[n.id,n]));
 if(!trail.length)trail=[p.root];
 const flow=el('div','flow'),current=trail[trail.length-1],node=byId.get(current);
 if(!node)throw Error('Unknown node');
 const nav=el('div','druglinks');
 const back=el('button','preview','← Kthehu një hap');back.type='button';back.disabled=trail.length<2;
 back.addEventListener('click',()=>{trail.pop();refreshStep()});
 const reset=el('button','preview','Rifillo');reset.type='button';reset.disabled=trail.length<2;
 reset.addEventListener('click',()=>{trail=[p.root];refreshStep()});
 nav.append(back,reset);flow.append(nav,el('p','meta','Hapi '+trail.length+' · Demonstrim edukativ'));
 const card=el('section','node '+node.kind),heading=el('h3','',node.title);heading.id='guided-step';heading.tabIndex=-1;
 card.append(heading,rich(node.body));flow.append(card);
 const children=p.edges.filter(e=>e.from===current);
 if(children.length){
  const group=el('div','branches');
  for(const edge of children){const b=el('button','preview',edge.label||'Vazhdo ↓');b.type='button';b.addEventListener('click',()=>{if(trail.includes(edge.to))return;trail.push(edge.to);refreshStep()});group.append(b);}
  flow.append(group);
 }else{flow.append(el('p','meta','Fundi i kësaj dege demonstrative. Mund të kthehesh ose të rifillosh.'));}
 return flow;
}
function refreshStep(){drawDetail();$('guided-step')?.focus();}
function drawDetail(){const item=data.catalog.find(x=>x.id===selection),p=data.pathways[selection],d=$('detail');d.replaceChildren();if(!item)return;const h=el('h2','',item.title);h.id='path-title';d.append(h,el('p','meta',item.icd+' · '+item.category+' · Draft'));if(!p){d.append(el('p','empty','Algoritmi ende nuk është hartuar dhe nuk është i disponueshëm për përdorim klinik.'));return;}d.append(el('p','meta',p.population),el('p','rule','Material demonstrues, jo rekomandim aktiv. '+p.localAlignment));if(!opened){const b=el('button','preview','Shiko diagramin demonstrues ↓');b.type='button';b.addEventListener('click',()=>{opened=true;drawDetail();$('path-title').tabIndex=-1;$('path-title').focus()});d.append(b)}else{const modes=el('div','druglinks');for(const [value,label] of [['guided','Hap pas hapi'],['full','Diagrami i plotë']]){const b=el('button','preview',label);b.type='button';b.setAttribute('aria-pressed',String(mode===value));b.disabled=mode===value;b.addEventListener('click',()=>{mode=value;drawDetail();if(mode==='guided')$('guided-step')?.focus();else $('path-title')?.focus()});modes.append(b)}d.append(modes,mode==='guided'?renderGuided(p):renderGraph(p));const source=el('div','source');source.append(el('strong','','Burimi i draftit · '+p.source.version));const link=el('a','',p.source.title);link.href=p.source.url;link.target='_blank';link.rel='noopener noreferrer';source.append(link,el('p','',p.source.sections),el('p','','Kontrolli i burimit: '+p.sourceCheckedAt+' · Rishikimi klinik: në pritje.'));d.append(source)}}
function drawList(){const q=normalize($('search').value),category=$('category').value;const items=data.catalog.filter(x=>(!category||x.category===category)&&normalize(x.title+' '+x.icd+' '+x.category).includes(q));$('count').textContent=items.length+' diagnoza · '+items.filter(x=>data.pathways[x.id]).length+' demonstrime · 0 të miratuara';const c=$('catalog');c.replaceChildren();if(!items.length)c.append(el('p','empty','Nuk u gjet asnjë algoritëm.'));for(const item of items){const b=el('button','item');b.type='button';b.setAttribute('aria-current',String(item.id===selection));b.append(el('strong','',item.title),el('small','',item.icd+' · '+(data.pathways[item.id]?'Demonstrim':'Në përgatitje')));b.addEventListener('click',()=>{selection=item.id;opened=false;trail=[];mode='guided';drawList();drawDetail();$('path-title').tabIndex=-1;$('path-title').focus();if(matchMedia('(max-width:740px)').matches)$('path-title').scrollIntoView({block:'start'})});c.append(b)}}
for(const category of [...new Set(data.catalog.map(x=>x.category))].sort()){$('category').append(new Option(category,category))}$('search').addEventListener('input',drawList);$('category').addEventListener('change',drawList);
$('theme').addEventListener('click',()=>{const root=document.documentElement;const dark=root.dataset.theme==='dark'||(!root.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);root.dataset.theme=dark?'light':'dark';});
drawList();drawDetail();
})();