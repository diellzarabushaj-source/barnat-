'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.attrs={};this.value='';this.textContent='';this.open=false;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,f){this.listeners[k]=f;}
 click(){if(!this.disabled)this.listeners.click?.();}
 focus(){}
 scrollIntoView(){}
 showModal(){this.open=true;}
 close(){this.open=false;this.listeners.close?.();}
}
const ids=new Map(['term-dialog','term-title','term-content','close','detail','search','category','count','catalog','theme'].map(id=>[id,new Element('div')]));
function flatten(n){return [n,...n.children.flatMap(flatten)];}
function findId(id){return ids.get(id)||[...ids.values()].flatMap(flatten).find(n=>n.id===id);}
const context={window:{},document:{getElementById:findId,createElement:tag=>new Element(tag),createTextNode:text=>Object.assign(new Element('#text'),{textContent:text}),documentElement:{dataset:{}}},Option:class extends Element{constructor(label,value){super('option');this.textContent=label;this.value=value;}},matchMedia:()=>({matches:false})};
vm.createContext(context);
vm.runInContext(read('clinical-pathways-data.js'),context);
const data=context.window.DRxPathwayData;
for(const p of Object.values(data.pathways)){
 assert.equal(p.status,'draft');assert.equal(p.reviewedAt,null);assert.equal(p.reviewedBy,null);
 const nodes=new Map(p.nodes.map(n=>[n.id,n]));assert.equal(nodes.size,p.nodes.length);assert(nodes.has(p.root));
 const reached=new Set();
 function visit(id,anc=[]){assert(nodes.has(id));assert(!anc.includes(id),'cycle');reached.add(id);for(const edge of p.edges.filter(e=>e.from===id))visit(edge.to,[...anc,id]);}
 for(const e of p.edges){assert(nodes.has(e.from));assert(nodes.has(e.to));}
 visit(p.root);assert.equal(reached.size,nodes.size);
}
vm.runInContext(read('clinical-pathways.js'),context);
const detail=()=>flatten(ids.get('detail'));
const button=label=>{const b=detail().find(n=>n.tag==='button'&&n.textContent===label);assert(b,label);return b;};
button('Shiko diagramin demonstrues ↓').click();
assert.equal(findId('guided-step').textContent,'TA në intervalin e hipertensionit');
assert.equal(button('← Kthehu një hap').disabled,true);
button('Vazhdo ↓').click();assert.equal(findId('guided-step').textContent,'Dyshim për dëmtim akut organor?');
button('Po').click();assert.equal(findId('guided-step').textContent,'Vlerësim urgjent / spital');
button('← Kthehu një hap').click();button('Jo').click();
assert.equal(findId('guided-step').textContent,'Hipertension i konfirmuar?');
button('Rifillo').click();assert.equal(findId('guided-step').textContent,'TA në intervalin e hipertensionit');
button('Diagrami i plotë').click();assert(detail().some(n=>n.textContent==='Hapi 3 · Titro kombinimin'));
button('Hap pas hapi').click();assert(findId('guided-step'));
const other=flatten(ids.get('catalog')).find(n=>n.tag==='button'&&n.children.some(c=>c.textContent==='Diabeti mellitus tip 2'));assert(other);other.click();assert(!findId('guided-step'));assert(detail().some(n=>n.textContent.includes('nuk është i disponueshëm')));
console.log('Clinical pathways draft graph and guided navigation passed.');
