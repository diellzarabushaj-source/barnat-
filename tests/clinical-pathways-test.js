'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const core = require('../clinical-pathways-core');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../clinical-pathways-data'),'utf8'),context);
const data = context.window.DRxPathwayData;
const nice = data.pathways.nice = require('../clinical-pathways-ng136');
const esc = data.pathways.esc;
const entry = data.catalog.find(i=>i.id==='htn');

for (const [g,count] of [[esc,50],[nice,209]]) test(g.id+' all paths terminate with references',()=>{
  const nodes = core.compile(data,g), seen = new Set();
  function visit(id) {
    const n = nodes.get(id);
    seen.add(n.id);
    assert.ok(n.refs.every(r=>core.reference(g,r).startsWith('https://')));
    if (n.kind==='urgent') assert.equal(n.next.length,0);
    if (g.id==='nice') for (const r of n.refs) {
      const [,section,num] = r.split('.').map(Number);
      assert.ok(num>=1 && num<=[0,8,13,3,52,3][section]);
    }
    return n.next.length ? n.next.reduce((sum,e)=>sum+visit(e.to),0) : 1;
  }
  assert.equal(visit(g.root),count);
  assert.equal(seen.size,g.nodes.length);
  assert.equal(core.approved(entry,g),false);
  assert.throws(()=>core.compile(data,{...g,edges:[...g.edges,{from:g.root,to:g.root,label:'loop'}]}));
  assert.throws(()=>core.compile(data,{...g,edges:g.edges.slice(1)}));
});
test('NICE and ESC thresholds and out-of-office methods remain separate',()=>{
  const n=core.compile(data,nice), e=core.compile(data,esc);
  assert.match(e.get('start').body,/≥110/);
  assert.match(n.get('severe').body,/≥120/);
  assert.match(core.term(data,nice,'HBPM').body,/Përjashtoni ditën e parë/);
  assert.match(core.term(data,esc,'HBPM').body,/të gjitha matjeve/);
  assert.equal(n.get('organs').next.find(x=>x.label==='Pa rezultat').to,'pending');
  assert.equal(n.get('pending').next.length,0);
  assert.equal(e.get('labs').next.length,0);
  assert.equal(n.get('potassium').next.find(x=>x.label.startsWith('>')).to,'blocker');
  assert.equal(n.get('potassium').next.find(x=>x.label.startsWith('≤')).to,'spirono');
  assert.equal(core.match(entry,'I10','Kardiologji'),true);
  assert.equal(core.match(entry,'I10','Pediatri'),false);
});
test('no approval inherited by a draft or stale version',()=>{
  const stamp={status:'approved',reviewedAt:'2026-12-23',reviewedBy:'fixture'};
  const g={...nice,...stamp,reviewUntil:'2027-01-31',reviewedVersion:nice.source.version};
  assert.ok(core.approved(stamp,g,'2026-12-24'));
  assert.ok(!core.approved(entry,g,'2026-12-24'));
  assert.ok(!core.approved(stamp,g,'2027-02-01'));
  assert.ok(!core.approved(stamp,{...g,reviewedVersion:'old'},'2026-12-24'));
});
test('drug references and exact formulation evidence',async()=>{
  assert.equal(Object.keys(data.meds).length,9);
  for (const m of Object.values(data.meds)) {
    assert.match(m.url,/^https:\/\/www\.medicines\.org\.uk\/emc\/product\/\d+\/smpc$/);
    for (const k of ['start','max','contra','interactions','frequency','duration','monitor','renal','hepatic','pediatric','form','date']) assert.ok(m[k]?.trim());
  }
  assert.doesNotMatch(data.meds.C03DA01.start,/mg/);
  const atc='C03BA11', row={atc,activeSubstance:'Indapamide',pdid:'4436',tradeName:'RAWEL® SR',strength:'1.5 mg',form:'Prolonged-release tablet',qualityStatus:'published'};
  assert.equal(await core.verifiedRow(data,atc,row),1911);
  for (const patch of [{form:'Tablet'},{atc:'C09AA05'},{strength:'5 mg'},{tradeName:'Other'},{qualityStatus:'draft'},{pdid:'0'},{activeSubstance:'Indapamide + Other'}])
    assert.equal(await core.verifiedRow(data,atc,{...row,...patch}),null);
});
vm.runInNewContext(fs.readFileSync(require.resolve('../clinical-pathways-sheet'),'utf8'),context);
for (const g of [esc,nice]) test(g.id+' one caption per node and only hypertension medicines',()=>{
  const layout=context.window.DRxSheets[g.id];
  const ids=Array.from(g.nodes,n=>n.id).sort();
  assert.deepEqual(Array.from(layout.rows.flat()).sort(),ids);
  assert.deepEqual(Object.keys(layout.caption).sort(),ids);
  for (const caption of Object.values(layout.caption)) {
    assert.ok(caption.trim());
    for (const token of core.tokens(caption)) if(token.key) assert.ok(core.term(data,g,token.key)?.url,token.key);
  }
  assert.doesNotMatch(JSON.stringify([layout,g.nodes]),/ARNI|C09DX04|sacubitril/i);
  for (const key of layout.examples) assert.ok(data.meds[core.term(data,g,key).atc]);
});
test('dose, frequency, indication boundaries and exact combination evidence',async()=>{
  const samples=Object.values(data.meds).map(m=>[m.atc,(m.example||m.study).amount,(m.example||m.study).times]);
  assert.deepEqual(samples,[
    ['C09AA02','5 mg',1],['C09AA05','2,5 mg',1],['C09CA01','50 mg',1],['C08CA01','5 mg',1],['C03BA11','1,5 mg',1],
    ['C03DA01','25–50 mg',1],['C02CA04','1 mg',1],['C07AB07','5 mg',1],['C09DX04','49/51 mg',2]
  ]);
  assert.match(data.meds.C03DA01.study.url,/00257-3$/);
  const atc='C09DX04', m=data.meds[atc];
  assert.match(m.indication,/HFrEF/);
  assert.match(m.interactions,/36 orë/);
  assert.equal(Object.keys(data.ks.index[atc]).length,6);
  const row={atc,activeSubstance:'Sacubitril/Valsartan',pdid:'3427',tradeName:'ENTRESTO',strength:'49 mg+51 mg',form:'Film coated tablet',qualityStatus:'published'};
  assert.equal(await core.verifiedRow(data,atc,row),2475);
  for(const activeSubstance of ['Sacubitril','Valsartan','Sacubitril/Valsartan + Other'])
    assert.equal(await core.verifiedRow(data,atc,{...row,activeSubstance}),null);
});
test('direct, unique guides link in the clinical sidebar before scripts run',()=>{
  for (const page of 'index.html icd.html klasifikimi.html medlex.html librat-mjekesore.html dozologjia.html antibiotiket.html protokollet.html urgjencat.html recetat.html analizat.html medical-hub.html sistemi.html'.split(' ')) {
    const html=fs.readFileSync(require.resolve('../'+page),'utf8');
    const links=html.match(/href="\/clinical-pathways.html"/g);
    assert.equal(links?.length,1,page);
    const i=html.indexOf(links[0]);
    assert.ok(html.lastIndexOf('/protokollet.html',i)>=0 && html.indexOf('/urgjencat.html',i)>i,page);
  }
});

const ng17 = require('../clinical-pathways-ng17');
const dm1 = data.catalog.find(x=>x.id==='dm1');
test('E10 is a separate draft with a complete, connected and referenced sheet',()=>{
  assert.equal(dm1.guides[0],ng17.id);
  for (const q of ['E10','type 1 diabetes','diabeti tip 1','T1DM']) assert.equal(core.match(dm1,q,'Endokrinologji'),true);
  assert.equal(core.match(dm1,'E11',''),false);
  assert.equal(core.approved(dm1,ng17),false);
  const nodes=core.compile(data,ng17);
  const ids=[...nodes.keys()].sort();
  assert.deepEqual(ng17.sheet.rows.flat().sort(),ids);
  assert.deepEqual(Object.keys(ng17.sheet.caption).sort(),ids);
  for(const n of nodes.values()){
    assert.ok(ng17.sheet.caption[n.id]);
    for(const ref of n.refs) assert.match(core.reference(ng17,ref),/^https:\/\/www\.(nice\.org\.uk|nhs\.uk|medicines\.org\.uk)\//);
    if (n.kind==='urgent') assert.equal(n.next.length,0);
    if (n.kind==='decision') assert.ok(n.next.length>=2);
  }
  assert.throws(()=>core.compile(data,{...ng17,links:{}}));
  assert.equal(core.reference(ng17,'1.9.11'),ng17.source.url+'#ng17-1_9_11');
  assert.equal(core.term(data,ng17,'ACEi'),undefined);
  assert.equal(core.term(data,nice,'basal'),undefined);
  assert.doesNotMatch(JSON.stringify(ng17),/Entresto|ARNI|HFrEF|ng136|hipertension/i);
});
test('acute E10 branches never advance to routine insulin dosing',()=>{
  const nodes=core.compile(data,ng17);
  const go=(id,label)=>nodes.get(id).next.find(e=>e.label===label).to;
  assert.equal(go('triage','Dyshim për DKA'),'hospital');
  assert.equal(go('swallow','Jo'),'rescue');
  assert.equal(go('swallow','Po'),'oral');
  assert.equal(go('risk','Po'),'contact');
  for (const key of ['hospital','contact','rescue','oral']) assert.equal(nodes.get(key).next.length,0);
  assert.match(nodes.get('rescue').body,/Asgjë nga goja.*1 mg në muskul.*10 minutash/);
  assert.match(nodes.get('oral').body,/10–15/);
  assert.match(nodes.get('goals').body,/5–7.*4–7.*90.*5–9/);
  assert.match(ng17.sheet.note,/totale.*0,5–1,0.*të gjitha insulinat.*nuk është dozë fillestare/);
  assert.match(nodes.get('regimen').body,/\{basal.*\+.*\{bolus/);
  assert.deepEqual(ng17.sheet.examples,['basal','ultra','bolus','glucagon']);
  for (const k of ng17.sheet.examples){
    const m=ng17.meds[core.term(data,ng17,k).atc];
    for(const field of ['form','indication','start','max','duration','frequency','renal','hepatic','pediatric','contra','interactions','monitor','date','url']) assert.ok(m[field]?.trim());
    assert.ok(m.example.schedule);
    if (k!=='glucagon') assert.doesNotMatch(m.example.amount,/\d/);
  }
});
test('E10 checks local evidence for the exact substance, product, strength and form',async()=>{
  for (const [atc,activeSubstance,pdid,tradeName,strength,index] of [
    ['A10AE04','Insulin Glargine','7020','Semglee','100 Units/ml',3733],
    ['A10AB05','Insulin aspart','844','NovoRapid Flex Pen','100 U/1 ml',2510],
    ['A10AE06','Insulin degludec','878','Tresiba','100 U/ml',2514]
  ]) {
    const row={atc,activeSubstance,pdid,tradeName,strength,form:'Solution for injection',qualityStatus:'published'};
    assert.equal(await core.verifiedRow(data,atc,row),index);
    for(const patch of [{strength:'300 Units/ml'},{activeSubstance:'Insulin lispro'},{qualityStatus:'draft'},{tradeName:'Other'},{form:'Solution for infusion'}])
      assert.equal(await core.verifiedRow(data,atc,{...row,...patch}),null);
  }
  assert.equal(data.ks.index.H04AA01,undefined);
});
test('directory covers each specialty and diagnosis once and keeps the source order intact',()=>{
  const ids=data.catalog.map(i=>i.id);
  const all=core.directory(data.catalog);
  assert.equal(all.length,ids.length);
  assert.equal(new Set(all.map(i=>i.icd)).size,ids.length);
  const chapters=[...new Set(all.map(i=>i.category))];
  assert.equal(chapters.length,10);
  assert.deepEqual(chapters.flatMap(c=>Array.from(core.directory(data.catalog,'',c),i=>i.id)).sort(),Array.from(ids).sort());
  assert.deepEqual(Array.from(core.directory(data.catalog,'','','diagram'),i=>i.icd),['E10','I10']);
  assert.equal(core.directory(data.catalog,'tip 2','Endokrinologji','pending').length,1);
  assert.equal(core.directory(data.catalog,'E10','Kardiologji').length,0);
  assert.equal(core.directory(data.catalog,'urgjence').length,4);
  assert.equal(core.directory(data.catalog,'e panjohur').length,0);
  assert.equal(core.directory(data.catalog,'','','diagram',()=>false).length,0);
  assert.deepEqual(data.catalog.map(i=>i.id),ids);
});

const map = require('../clinical-pathways-map');
const sheetOf = context.window.DRxSheets;
const layouts = [[esc,sheetOf.esc],[nice,sheetOf.nice],[ng17,ng17.sheet]];
for (const [g,layout] of layouts) test(g.id+' mind map keeps every step and link, without overlaps',()=>{
  const ids=layout.branches.flatMap(b=>b.nodes);
  assert.deepEqual(Array.from(ids).sort(),Array.from(g.nodes,n=>n.id).sort());
  const parts=layout.branches.map(b=>map.structure(b,g.edges));
  const inner=parts.flatMap(p=>p.inner);
  for (const part of parts) {
    assert.deepEqual([...part.order].sort(),Array.from(part.branch.nodes).sort());
    part.order.forEach((id,i)=>{ if (part.parent[id]) assert.ok(part.order.indexOf(part.parent[id])<i); });
  }
  // Closed cards, open cards and one very tall card.
  const title=new Map(g.nodes.map(n=>[n.id,n.title.length]));
  for (const size of [id=>({w:204,h:50+22*Math.ceil(title.get(id)/20)}),()=>({w:312,h:280}),id=>({w:312,h:id===ids[2]?900:90})]) {
    const plan=map.arrange(parts,{w:220,h:110},(id,pill)=>pill?{w:130,h:46}:size(id),{w:1200,h:900});
    const boxes=[...Object.entries(plan.boxes),...Object.entries(plan.pills),['hub',plan.hub]];
    assert.equal(Object.keys(plan.boxes).length,g.nodes.length);
    boxes.forEach(([a,p],i)=>{
      assert.ok(p.x+plan.dx>=0 && p.y+plan.dy>=0 && p.x+plan.dx+p.w<=plan.w+1 && p.y+plan.dy+p.h<=plan.h+1,a);
      for (const [b,q] of boxes.slice(i+1)) assert.ok(p.x>=q.x+q.w || q.x>=p.x+p.w || p.y>=q.y+q.h || q.y>=p.y+p.h,a+' × '+b);
    });
    const drawn=plan.wires.filter(w=>w.from).map(w=>w.from+'>'+w.to);
    assert.deepEqual(drawn.sort(),Array.from(inner,e=>e.from+'>'+e.to).sort());
    assert.equal(plan.wires.filter(w=>w.trunk).length,parts.length);
    assert.ok(plan.wires.every(w=>!/NaN|undefined/.test(w.d)));
    const known=map.arrange(parts,{w:220,h:110},(id,pill)=>pill?{w:130,h:46}:size(id),{w:1200,h:900},2);
    assert.equal(known.right,2);
  }
  assert.ok(g.edges.length>inner.length);
});
test('E10 short text keeps every number of the full text and adds none',()=>{
  const numbers=text=>[...new Set(core.tokens(text).map(t=>t.label).join('').match(/\d+(?:,\d+)?/g) || [])].sort();
  for (const n of ng17.nodes) {
    const full=numbers(n.body+' '+(n.details || '')+' '+n.title), short=numbers(ng17.sheet.caption[n.id]);
    assert.deepEqual(short.filter(x=>!full.includes(x)),[],n.id);
    assert.deepEqual(numbers(n.body).filter(x=>!short.includes(x) && !numbers(n.title).includes(x)),[],n.id);
  }
});
test('hypertension short text adds no number and keeps those of the full text',()=>{
  const numbers=text=>[...new Set(core.tokens(text).map(t=>t.label).join('').match(/\d+(?:,\d+)?/g) || [])];
  // Written out as words in the full text, or repeated from the question that leads to the step.
  const known={esc:{severe:['1'],prompt:['1'],outside:['140','90']},nice:{}};
  for (const [g,layout] of layouts.slice(0,2)) for (const n of g.nodes) {
    const full=numbers(n.body+' '+(n.details || '')+' '+n.title), short=numbers(layout.caption[n.id]);
    const differs=[...short.filter(x=>!full.includes(x)),...numbers(n.body).filter(x=>!short.includes(x) && !numbers(n.title).includes(x))];
    assert.deepEqual(differs,known[g.id][n.id] || [],g.id+' '+n.id);
  }
});
test('every medicine group names one example from its own formulary',async()=>{
  for (const [classes,meds] of [[data.classes,data.meds],[ng17.classes,ng17.meds]]) for (const [key,c] of Object.entries(classes)) {
    assert.ok(c.eg,key);
    const m=meds[c.atc];
    // The example beside the name is the medicine whose dose opens. The Albanian spelling differs in c and x.
    const plain=text=>text.toLowerCase().replaceAll('x','ks').replaceAll('c','k');
    assert.ok(plain([m.name,m.source].join(' ')).includes(plain(c.eg).slice(0,6)),key);
    if (c.also) assert.ok(meds[c.also]);
  }
  assert.equal(data.classes.ACEi.eg,'enalapril');
  assert.equal(data.classes.ARB.eg,'losartan');
  assert.equal(core.same('Spironolaktoni','spironolakton'),true);
  assert.equal(core.same('ARB','losartan'),false);
  const row={atc:'C09AA02',activeSubstance:'Enalapril maleate',pdid:'4286',tradeName:'ENALAPRIL',strength:'5 mg',form:'Tablet',qualityStatus:'published'};
  assert.equal(await core.verifiedRow(data,'C09AA02',row),2863);
  assert.equal(await core.verifiedRow(data,'C09AA02',{...row,activeSubstance:'enalapril; hydrochlorothiazide'}),null);
});
test('insulin dosing: every row is explained, referenced and adds up',()=>{
  const d=ng17.sheet.dosing;
  const items=[...d.lines.items,...d.day.figures,d.meal.item,d.adjust.item,...d.cases.items];
  assert.equal(new Set(items.map(i=>i.id)).size,items.length);
  for (const i of items) {
    assert.ok(i.title && i.more.length && i.refs.length,i.id);
    for (const r of i.refs) assert.match(core.reference(ng17,r) || '',/^https:\/\/(www\.(nice\.org\.uk|nhs\.uk|medicines\.org\.uk)|pmc\.ncbi\.nlm\.nih\.gov|mydiabetesmyway\.scot\.nhs\.uk)\//,i.id+' '+r);
    for (const [head,text] of i.more) {
      assert.ok(head.trim() && text.trim());
      for (const t of core.tokens(text)) if (t.key) assert.ok(core.term(data,ng17,t.key)?.url,t.key);
    }
    assert.ok((i.short || '').length<70,i.id);
  }
  assert.deepEqual(d.lines.items.map(i=>i.id),['first','second','pump','third','emergency']);
  const {basal,meal}=d.day.doses, total=70*0.5;
  assert.equal(basal+3*meal,total);
  assert.equal(basal,Math.floor(total/2));
  const ratio=Math.round(500/total), factor=Math.round(100/total);
  const [food,high,sum]=d.meal.item.sum.map(x=>Number(x[0]));
  assert.deepEqual([ratio,factor,food,high,sum],[14,3,70/ratio,(13-7)/factor,food+high]);
  const text=JSON.stringify(d);
  assert.match(text,/Levemir \(detemir\): mos e fillo/);
  assert.match(text,/nuk ka renditje zyrtare/);
  assert.match(d.note,/Nuk janë dozë për një pacient/);
  assert.doesNotMatch(text,/hipertension|ACEi/i);
});
test('first view: every branch says in full sentences what its own steps say',()=>{
  const numbers=text=>core.tokens(text).map(t=>t.label).join('').match(/\d+(?:[,/]\d+)*(?:–\d+)?/g) || [];
  for (const [graph,layout] of layouts) {
    const nodes=core.compile(data,graph);
    for (const branch of layout.branches) {
      assert.ok(branch.brief,branch.id);
      assert.ok(core.tokens(branch.brief).map(t=>t.label).join('').length<=190,graph.id+' '+branch.id);
      for (const line of branch.brief.split('\n')) assert.match(line,/^[^a-zë].*[.?]$/,line);
      for (const t of core.tokens(branch.brief)) if (t.key) assert.ok(core.term(data,graph,t.key),t.key);
      // A number of the short text stands in a step of the branch, so the two cannot drift apart.
      const said=branch.nodes.map(id=>nodes.get(id).body+' '+(nodes.get(id).details || '')+' '+nodes.get(id).title+' '+layout.caption[id]).join(' ')+' '+JSON.stringify(layout.dosing || '');
      for (const n of numbers(branch.brief)) for (const part of n.split('/')) assert.ok(said.includes(part),graph.id+' '+branch.id+' '+n);
    }
    for (const id of Object.keys(layout.heads)) assert.ok(nodes.has(id),id);
    for (const label of Object.keys(layout.labels)) assert.ok(graph.edges.some(e=>e.label===label),label);
    // A question keeps being a question: the answers on its arrows stay true.
    for (const n of graph.nodes) if (n.next?.some?.(e=>e.label==='Po') || graph.edges.some(e=>e.from===n.id && e.label==='Po')) assert.match(layout.heads[n.id] || n.title,/\?$/,n.id);
  }
});
test('medicines step by step: known steps, one example each, a next step for every failure',()=>{
  for (const [graph,layout] of layouts) {
    const nodes=core.compile(data,graph), meds=graph.meds || data.meds, dosing=layout.dosing;
    const items=dosing ? new Set([...dosing.lines.items,dosing.adjust.item].map(i=>i.id)) : null;
    layout.ladder.steps.forEach((step,i,all)=>{
      if (step.open) assert.ok(items.has(step.open),step.open);
      else {
        for (const id of [step.node,...step.refs || []]) assert.ok(nodes.has(id),id);
        for (const [,text] of step.more) for (const t of core.tokens(text)) if (t.key) assert.ok(core.term(data,graph,t.key),t.key);
      }
      for (const group of step.give) for (const key of group) {
        const c=core.term(data,graph,key), m=meds[c.atc];
        assert.ok(c.eg && (m.example || m.study).amount,key);
      }
      if (step.who) assert.equal(step.who.length,step.give.length);
      if (i<all.length-1) assert.ok(step.ask && step.yes && step.no,step.title);
      else assert.ok(step.end && !step.ask);
    });
  }
  // The dose shown for a group is the dose of the medicine that is named.
  for (const layout of [layouts[0][1],layouts[1][1]]) for (const step of layout.ladder.steps) for (const key of step.give.flat()) {
    const c=data.classes[key], names={losartan:'Losartan',amlodipinë:'Amlodipine',indapamid:'Indapamide',spironolakton:'Spironolactone',bisoprolol:'Bisoprolol',doksazosin:'Doxazosin'};
    assert.equal(data.meds[c.atc].name,names[c.eg],key);
  }
});
test('text is split into one thought per line without losing a word',()=>{
  const words=text=>text.replace(/[•\s]+/g,' ').trim();
  for (const [,layout] of layouts) for (const text of Object.values(layout.caption)) {
    const lines=core.lines(text);
    assert.ok(lines.length);
    assert.equal(words(lines.map(l=>l.text).join(' ')),words(text));
  }
});
