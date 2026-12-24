'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const core = require('../clinical-pathways-core');
const acute = require('../clinical-pathways-acute');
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
test('combination products match the price list only as the whole combination',async()=>{
  for (const [atc,activeSubstance,pdid,tradeName,strength,form,index,part] of [
    ['R03AK07','budesonide; formoterol fumarate dihydrate','','Symbicort Turbuhaler','(160 mcg+4.5 mcg)/1 dose','Inhalation powder',453,'budesonide'],
    ['R03AL04','Indacaterol maleate; Glycopyrronium bromide','3461','Ultibro Breezhaler','110 mcg+50 mcg','Inhalation powder, hard capsule',2502,'Indacaterol maleate'],
    ['R03AL09','Beclometasone dipropionate anhydrous; Formoterol fumarate dehydrate; Glycopyrronium bromide','3254','TRIMBOW','(87 mcg+5 mcg+9 mcg)/1 dose','Pressurised inhalation, solution',918,'Formoterol fumarate dehydrate; Glycopyrronium bromide'],
    ['J01EE01','Sulfamethoxazole; Trimethoprim','1659','Bactrim','400 mg + 80 mg','Tablet',1481,'Trimethoprim'],
    ['J01EE01','Trimethoprim; Sulfamethoxazole','334','Trimoks Fort','160 mg+800 mg','Tablet',459,'Sulfamethoxazole']
  ]) {
    const row={atc,activeSubstance,pdid,tradeName,strength,form,qualityStatus:'published'};
    assert.equal(await core.verifiedRow(data,atc,row),index,tradeName);
    for (const patch of [{activeSubstance:part},{activeSubstance:activeSubstance+'; ibuprofen'},{strength:'1 mg'},{form:'Syrup'},{tradeName:'Other'},{qualityStatus:'draft'}])
      assert.equal(await core.verifiedRow(data,atc,{...row,...patch}),null,tradeName+' '+JSON.stringify(patch));
  }
});
test('the price list rows are those whose strength and form fit the dose of the example',async()=>{
  for (const [atc,activeSubstance,pdid,tradeName,strength,form,index] of [
    ['R03AC02','Salbutamol (as sulphate)','3540','SALBUTAMOL ALDO-UNION 100','100 mcg/dose','Pressurised inhalation, suspension',2054],
    ['R03BB04','Tiotropium bromide','8576','BRONTIO','18 mcg','Inhalation powder, hard capsule',1163],
    ['R03DC03','Montelukast sodium equivalent to montelukast','3204','MONLAST 10MG','10 mg','Film coated tablet',572],
    ['H02AB06','PREDNISOLONE','3523','ADELCORT','5 mg','Tablet',93],
    ['J01XE01','Nitrofurantoin','1307','Nifuran','50 mg','Capsule',3462],
    ['J01XX01','fosfomycin trometamol','601','urocare','3 g','Granules',1227],
    ['J01DB01','Cefalexin monohydrate','142','CEFALEXIN ALKALOID ®','500 mg','Capsule, hard',291],
    ['J01MA02','ciprofloxacin','146','CITERAL ®','500 mg','Film coated tablet',287],
    ['J01CA04','Amoxicillin trihydrate','31','ALMACIN ®','500 mg','Capsule, hard',329],
    ['J01AA02','Doxycycline Hyclate','8672','Monodoks','100 mg','Capsule',1100],
    ['J01FA10','Azithromycin','3640','Hemomycin','250 mg','Capsule, hard',1731],
    ['R05CB03','Carbocisteine Micronized','113','BRONLES','375 mg','Capsule, hard',303],
    ['N07BA01','Nicotine','896','Nicorette Freshmint','2 mg','Medicated chewing-gum',2243],
    ['G03CA04','estriol','6823','Ovestin','0.5mg','Pessary',3539],
    ['R03DX05','Omalizumab','3462','Xolair','150 mg','Powder and solvent for solution for injection',2504]
  ]) {
    const row={atc,activeSubstance,pdid,tradeName,strength,form,qualityStatus:'published'};
    assert.equal(await core.verifiedRow(data,atc,row),index,tradeName);
    assert.equal(await core.verifiedRow(data,atc,{...row,activeSubstance:activeSubstance+'; other'}),null,tradeName);
  }
  // Another strength or form has another schedule: 100 mg nitrofurantoin tablets, 500 mg azithromycin, children's syrup, nebuliser solution.
  for (const [atc,pdid] of [['J01XE01','4015'],['J01XE01','611'],['J01FA10','64'],['J01EE01','4261'],['R05CB03','115'],['R03AC02','2877'],['R03AK07','2869'],['J01MA02','568']])
    assert.equal(data.ks.index[atc][pdid],undefined,atc+' '+pdid);
});
test('inhalers and antibiotics: the group is written with its example, the longest group first',()=>{
  for (const [text,expected] of [
    ['Jep ICS/formoterol, LABA/LAMA/ICS, LABA/LAMA ose LABA/ICS.','Jep ICS/formoterol (Symbicort), LABA/LAMA/ICS (Trimbow), LABA/LAMA (Ultibro) ose LABA/ICS (Symbicort).'],
    ['SABA, SAMA, LAMA, LABA, ICS dhe LTRA','SABA (salbutamol), SAMA (ipratropium), LAMA (tiotropium), LABA (formoterol), ICS (budezonid) dhe LTRA (montelukast)'],
    ['Jep kortikosteroid. Kortikosteroidin mos e zgjat.','Jep kortikosteroid (prednizolon). Kortikosteroidin (prednizolon) mos e zgjat.'],
    ['Penicilina, tetraciklinë, makrolidin, cefalosporinën, kinoloni, aminoglikozid.','Penicilina (amoksicilinë), tetraciklinë (doksiciklinë), makrolidin (azitromicinë), cefalosporinën (cefaleksinë), kinoloni (ciprofloksacinë), aminoglikozid (gentamicinë).'],
    ['Mukolitiku dhe estrogjen vaginal','Mukolitiku (karbocisteinë) dhe estrogjen vaginal (estriol)'],
    ['Shqyrto bar biologjik. Bari biologjik ose sulfonamidi?','Shqyrto bar biologjik (omalizumab). Bari biologjik (omalizumab) ose sulfonamidi (ko-trimoksazol)?'],
    // Another medicine of the group, and the substance itself, stay as written.
    ['Makrolid (klaritromicinë) ose cefalosporinë (ceftriakson), pastaj nitrofurantoinë.','Makrolid (klaritromicinë) ose cefalosporinë (ceftriakson), pastaj nitrofurantoinë.']
  ]) assert.equal(core.say(data,nice,text),expected);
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
  assert.deepEqual(Object.keys(ng17.sheet.caption).sort(),ids);
  for(const n of nodes.values()){
    assert.ok(ng17.sheet.caption[n.id]);
    for(const ref of n.refs) assert.match(core.reference(ng17,ref),/^https:\/\/(www\.(nice\.org\.uk|nhs\.uk|medicines\.org\.uk|diabetes\.org\.uk)|pmc\.ncbi\.nlm\.nih\.gov|mydiabetesmyway\.scot\.nhs\.uk)\//,n.id+' '+ref);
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
const ng28 = require('../clinical-pathways-ng28');
const dm2 = data.catalog.find(x=>x.id==='dm2');
const step=id=>core.compile(data,ng28).get(id);
test('E11 is a separate draft with a complete, connected and referenced sheet',()=>{
  assert.equal(dm2.guides[0],ng28.id);
  for (const q of ['E11','type 2 diabetes','diabeti tip 2','T2DM']) assert.equal(core.match(dm2,q,'Endokrinologji'),true);
  assert.equal(core.match(dm2,'E10',''),false);
  assert.equal(core.match(dm1,'E11',''),false);
  assert.equal(core.approved(dm2,ng28),false);
  const nodes=core.compile(data,ng28), ids=[...nodes.keys()].sort();
  assert.deepEqual(Object.keys(ng28.sheet.caption).sort(),ids);
  for (const n of nodes.values()) {
    for (const ref of n.refs) assert.match(core.reference(ng28,ref),/^https:\/\/(www\.(nice\.org\.uk|nhs\.uk|medicines\.org\.uk|gov\.uk|diabetes\.org\.uk)|pmc\.ncbi\.nlm\.nih\.gov)\//,n.id+' '+ref);
    if (n.kind==='urgent') assert.equal(n.next.length,0);
    if (n.kind==='decision') assert.ok(n.next.length>=2);
  }
  assert.throws(()=>core.compile(data,{...ng28,links:{}}));
  // One page per chapter: the link opens the page where the recommendation stands.
  for (const [ref,chapter] of [['1.5.7','Blood-glucose-management'],['1.13.1','Initial-medicines'],['1.20.2','How-to-introduce-medicines'],['1.24.6','Reviewing-medicines'],['1.25.1','Further-medication'],['1.33.1','Insulin-based-treatments'],['1.43.3','Complications']])
    assert.equal(core.reference(ng28,ref),'https://www.nice.org.uk/guidance/ng28/chapter/'+chapter+'#ng28-'+ref.replaceAll('.','_'));
  assert.equal(core.reference(ng28,'1.99.1'),null);
  assert.equal(core.term(data,ng28,'ACEi'),undefined);
  assert.equal(core.term(data,nice,'metformin'),undefined);
});
test('E11 keeps emergencies, comorbidities and unsafe combinations apart',()=>{
  const go=(id,label)=>step(id).next.find(e=>e.label===label).to;
  assert.equal(go('triage','Shenja të rënda'),'hospital');
  assert.equal(go('swallow','Jo'),'rescue');
  assert.equal(go('type','Po'),'type1');
  for (const id of ['hospital','rescue','type1','vision']) assert.equal(step(id).next.length,0);
  assert.match(step('hospital').body,/ketonet.*pothuajse normale/);
  // Other diseases are asked for before the first medicine.
  assert.deepEqual(step('other').next.map(e=>e.to).sort(),['first','frail','heart','kidney','weight']);
  assert.match(step('first').body,/500 mg me darkën.*\n.*2000 mg.*\neGFR nën 30\? Mos e jep/);
  assert.match(step('kidney').body,/30–44.*1000 mg.*\neGFR 20–29: pa metforminë.*25 mg.*\neGFR nën 20/);
  assert.match(step('heart').body,/0,25 mg në javë për 4 javë, pastaj 0,5 mg.*\n.*1 mg/);
  assert.match(written(ng28,step('add').body),/Merr GLP-1 RA \(Ozempic\) ose GIP\/GLP-1 RA \(Mounjaro\)\? Mos e jep/);
  assert.match(written(ng28,step('add2').body),/Glitazoni \(pioglitazon\) nuk jepet në insuficiencë kardiake/);
  assert.match(step('insulin').body,/Vazhdo metforminën.*\nNdale barnat që jepeshin vetëm për glukozën/);
  assert.match(step('response').body,/48 mmol\/mol \(6,5%\).*\n.*53 mmol\/mol \(7%\)/);
  assert.doesNotMatch(JSON.stringify([ng28.sheet.flow,acute.ng28]),/ARNI|Entresto/);
  for (const m of Object.values(ng28.meds)) for (const field of ['form','indication','start','max','duration','frequency','renal','hepatic','pediatric','contra','interactions','monitor','date','url']) assert.ok(m[field]?.trim(),m.atc+' '+field);
  assert.deepEqual(ng28.sheet.examples.map(k=>core.term(data,ng28,k).atc).sort(),Object.keys(ng28.meds).sort());
});
test('E11 doses agree between the steps, the special cases and the monographs',()=>{
  const d=ng28.sheet.dosing, items=[...d.cases.items,...d.day.figures];
  assert.equal(new Set(items.map(i=>i.id)).size,items.length);
  // A special case stands in one place: a box of the flowchart opens it, or the list under it does.
  const opened=new Set(boxes(ng28.sheet).map(b=>b.open));
  for (const i of d.cases.items) assert.notEqual(d.list.includes(i.id),opened.has(i.id),i.id);
  for (const i of items) {
    assert.ok(i.title && i.more.length && i.refs.length,i.id);
    assert.ok(written(ng28,i.short || '').length<=90,i.id);
    for (const r of i.refs) assert.match(core.reference(ng28,r) || '',/^https:\/\//,i.id+' '+r);
    for (const [head,text] of i.more) {
      assert.ok(head.trim() && text.trim());
      for (const t of core.tokens(text)) if (t.key) assert.ok(core.term(data,ng28,t.key)?.url,t.key);
    }
  }
  const text=id=>written(ng28,JSON.stringify(items.find(i=>i.id===id)));
  // 80 kg: 0,1–0,2 units per kg hold the fixed start of 10 units, and each step adds 2.
  const start=Number(d.day.figures[0].value), raise=Number(d.day.figures[1].value);
  assert.ok(start>=80*0.1 && start<=80*0.2);
  assert.match(text('startDose'),/80 kg × 0,1 = 8 njësi\. 80 kg × 0,2 = 16 njësi/);
  for (const n of [start,start+raise]) assert.match(text('raise'),new RegExp(n+' njësi, glukoza në mëngjes [\\d,]+ mmol/L: kalo në '+(n+raise)));
  assert.equal(ng28.meds.A10AE04.example.amount,start+' njësi');
  assert.equal(d.day.doses,undefined);
  assert.match(d.note,/Nuk është dozë për një pacient/);
  // The kidney table repeats the monographs.
  assert.match(text('renal'),/eGFR 30–44.*1000 mg.*50 mg/);
  assert.match(ng28.meds.A10BA02.renal,/30–44: maksimumi 1000 mg.*<30: e kundërindikuar/);
  assert.match(ng28.meds.A10BH01.renal,/30–44: 50 mg.*<30 ose dializë: 25 mg/);
  assert.match(ng28.meds.A10BK03.renal,/<20: mos e fillo/);
  assert.match(text('together'),/GLP-1 RA \(Ozempic\) ose GIP\/GLP-1 RA \(Mounjaro\) me DPP-4i \(sitagliptinë\)/);
  assert.match(text('hf'),/Glitazoni \(pioglitazon\), sepse/);
});
test('E11 checks local evidence for modified-release products of the named examples',async()=>{
  for (const [atc,activeSubstance,pdid,tradeName,strength,form,index] of [
    ['A10BA02','metformin hydrochloride','751','GLUCOPHAGE XR','500 mg','Prolonged-release tablet',2367],
    ['A10BK03','Empagliflozin','770','ZINOVIA','10 mg','Film coated tablet',3186],
    ['A10BB09','Gliclazide','1691','Diab MR','30 mg','Modified-release tablet',3102],
    ['A10BJ06','Semaglutide','837','Ozempic','0.25 mg','Solution for injection',2517]
  ]) {
    const row={atc,activeSubstance,pdid,tradeName,strength,form,qualityStatus:'published'};
    assert.equal(await core.verifiedRow(data,atc,row),index,tradeName);
    for (const patch of [{strength:'5 mg'},{form:'Tablet'},{activeSubstance:activeSubstance+'; sitagliptin'},{qualityStatus:'draft'}])
      assert.equal(await core.verifiedRow(data,atc,{...row,...patch}),null,tradeName);
  }
  // Immediate-release metformin has another schedule and is not offered for the XR example.
  assert.equal(data.ks.index.A10BA02['747'],undefined);
});
const ng245 = require('../clinical-pathways-ng245');
const ng115 = require('../clinical-pathways-ng115');
const ng109 = require('../clinical-pathways-ng109');
const card=['form','indication','start','max','duration','frequency','renal','hepatic','pediatric','contra','interactions','monitor','date','url'];
for (const [g,id,icd,chapter,queries,other] of [
  [ng245,'asthma','J45','Pulmologji',['J45','astma','asthma','bronkiale'],'J44'],
  [ng115,'copd','J44','Pulmologji',['J44','COPD','SPOK','bronkit kronik','emfizema'],'J45'],
  [ng109,'uti','N39.0','Infektologji',['N39.0','infeksionet urinare','cistit','pielonefrit','UTI'],'J45']
]) test(icd+' is a separate draft with a complete, connected and referenced sheet',()=>{
  const item=data.catalog.find(x=>x.id===id);
  assert.deepEqual(Array.from(item.guides),[g.id]);
  for (const q of queries) assert.equal(core.match(item,q,chapter),true,q);
  assert.equal(core.match(item,other,''),false);
  assert.equal(core.approved(item,g),false);
  assert.equal(g.status,'draft');
  assert.match(g.localAlignment,/Nuk u gjet protokoll i Kosovës/);
  const nodes=core.compile(data,g);
  assert.deepEqual(Object.keys(g.sheet.caption).sort(),[...nodes.keys()].sort());
  for (const n of nodes.values()) {
    for (const ref of n.refs) assert.match(core.reference(g,ref) || '',/^https:\/\/(www\.(nice\.org\.uk|gov\.uk|medicines\.org\.uk|sign\.ac\.uk)|goldcopd\.org|uroweb\.org|pmc\.ncbi\.nlm\.nih\.gov)\//,n.id+' '+ref);
    if (n.kind==='urgent' || n.kind==='end') assert.equal(n.next.length,0,n.id);
    if (n.kind==='decision') assert.ok(n.next.length>=2,n.id);
  }
  assert.throws(()=>core.compile(data,{...g,links:{}}));
  assert.equal(core.reference(g,'1.1.1'),'https://www.nice.org.uk/guidance/'+g.id+'/chapter/Recommendations#'+g.id+'-1_1_1');
  assert.equal(core.reference(g,'NICE 9.9'),null);
  // Its own formulary: nothing comes from hypertension or diabetes, and every card is shown in the table.
  for (const key of ['ACEi','metformin','basal']) assert.equal(core.term(data,g,key),undefined);
  assert.deepEqual([...new Set(g.sheet.examples.map(k=>core.term(data,g,k).atc))].sort(),Object.keys(g.meds).sort());
  for (const m of Object.values(g.meds)) {
    for (const field of card) assert.ok(m[field]?.trim(),m.atc+' '+field);
    assert.ok(m.example.amount && m.example.schedule && m.example.note,m.atc);
    assert.match(m.url,/^https:\/\/www\.medicines\.org\.uk\/emc\/product\/\d+\/smpc$/);
    assert.ok(Object.values(g.links).includes(m.url),m.atc);
  }
  // Special cases: each stands in one place, is short, explained and referenced.
  const d=g.sheet.dosing, items=[...d.cases.items,...d.day.figures], opened=new Set(boxes(g.sheet).map(b=>b.open));
  assert.equal(new Set(items.map(i=>i.id)).size,items.length);
  for (const i of d.cases.items) assert.notEqual(d.list.includes(i.id),opened.has(i.id),i.id);
  assert.ok(d.list.every(id=>items.some(i=>i.id===id)));
  for (const i of items) {
    assert.ok(i.title && i.more.length && i.refs.length,i.id);
    assert.ok(written(g,i.short || '').length<=90,i.id+': '+written(g,i.short));
    for (const r of i.refs) assert.match(core.reference(g,r) || '',/^https:\/\//,i.id+' '+r);
    for (const [head,text] of i.more) {
      assert.ok(head.trim() && text.trim());
      for (const t of core.tokens(text)) if (t.key) assert.ok(core.term(data,g,t.key)?.url,t.key);
    }
  }
  assert.match(d.note,/Nuk është dozë për një pacient/);
});
// The parts of a guide a physician acts on, as the page writes them.
const acts=(g,id)=>written(g,JSON.stringify(id ? core.compile(data,g).get(id) : [g.nodes,g.sheet.flow,g.sheet.dosing,acute[g.id]]));
const goes=(g,id,label)=>core.compile(data,g).get(id).next.find(e=>e.label===label)?.to;
const treatment=g=>Array.from(g.sheet.flow)[1].steps;
const casesOf=(g,id)=>written(g,JSON.stringify(g.sheet.dosing.cases.items.find(i=>i.id===id)));
const laneOf=(g,id)=>acute[g.id].lanes.find(l=>l.id===id);
const chipsOf=(g,id)=>[...all(laneOf(g,id).steps)].flatMap(b=>b.chips || []).map(c=>c.join(' '));
test('J45 needs one objective test, and SABA never stands without ICS',()=>{
  assert.equal(goes(ng245,'crisis','Po'),'attack');
  assert.equal(goes(ng245,'crisis','Jo'),'history');
  // The history alone confirms nothing. Only a positive test leads to the diagnosis.
  const into=[...core.compile(data,ng245).values()].filter(n=>n.next.some(e=>e.to==='confirmed')).map(n=>n.id);
  assert.deepEqual(into,['blood','spiro','peak','challenge']);
  for (const [id,label] of [['blood','Po'],['spiro','Po'],['peak','Po'],['challenge','Pozitiv']]) assert.equal(goes(ng245,id,label),'confirmed',id);
  assert.match(acts(ng245,'blood'),/50 ppb/);
  assert.match(acts(ng245,'spiro'),/12% ose më shumë dhe të paktën 200 ml/);
  assert.match(acts(ng245,'peak'),/2 herë në ditë, për 2 javë.*20%/);
  // Every step of the ladder carries an inhaled corticosteroid.
  const steps=treatment(ng245).filter(b=>b.step), carried=b=>[...(b.give || []).flat().map(k=>ng245.classes[k].label),...(b.chips || []).map(c=>c[0])].join(' ');
  for (const b of steps) assert.match(carried(b),/ICS/,b.title);
  assert.match(acts(ng245,'needed'),/Mos jep SABA \(salbutamol\) pa ICS \(budezonid\)/);
  assert.match(casesOf(ng245,'sabaOnly'),/ICS\/formoterol \(Symbicort\) 1 inhalim kur ka simptoma/);
  assert.doesNotMatch(acts(ng245),/(hiq|ndale) ICS/i);
  // Frequent symptoms start with the second step, and the ladder goes up one step at a time.
  assert.equal(goes(ng245,'severity','Po'),'low');
  assert.equal(goes(ng245,'severity','Jo'),'needed');
  assert.deepEqual(['needed','low','moderate','ltra','triple'].filter(id=>!steps.some(b=>b.nodes.includes(id))),[]);
  assert.equal(goes(ng245,'markers','Po'),'biologic');
  assert.equal(goes(ng245,'markers','Jo'),'ltra');
  // Montelukast comes with its warning, on the page and in the explanation.
  const ltra=steps.find(b=>b.nodes.includes('ltra'));
  assert.match(ltra.say,/Ndale menjëherë/);
  assert.match(JSON.stringify(ltra.more),/vetëvrasje/);
  assert.match(casesOf(ng245,'avoid'),/Mos e jep në astmë/);
  assert.match(casesOf(ng245,'pregnant'),/vazhdojnë njësoj/);
});
test('J45 doses agree between the steps, the worked example, the card and the emergency',()=>{
  const steps=treatment(ng245).filter(b=>b.step), m=ng245.meds;
  assert.equal(m.R03AK07.example.amount,'1 inhalim');
  assert.deepEqual(steps.slice(1,3).map(b=>b.chips[0][1]),['1 inhalim, 2 herë në ditë','2 inhalime, 2 herë në ditë']);
  const [daily,extra,sum]=ng245.sheet.dosing.day.figures.map(f=>Number(f.value));
  assert.equal(daily,2*1);
  assert.equal(daily+extra,sum);
  assert.ok(sum<=8);
  assert.match(m.R03AK07.max,/6 inhalime njëherësh.*8.*12/);
  // 200 µg budesonide a puff: 400 µg a day is the low dose, 800 µg the moderate one.
  assert.match(acts(ng245),/2 × 200 µg = 400 µg/);
  assert.match(acts(ng245),/4 × 200 µg = 800 µg/);
  const lane=JSON.stringify(acute.ng245);
  for (const p of ['40 mg ÷ 5 mg = '+40/5+' tableta','2 g = '+2/0.5+' ml','0,5 mg ÷ 0,25 mg = '+0.5/0.25+' ampula']) assert.ok(lane.includes(p),p);
  assert.match(acts(ng245,'peak'),/500 − 400 = 100.*100 ÷ 450 = 22%/);
  assert.equal(Math.round(100/450*100),22);
});
test('oxygen: 94–98% in asthma, 88–92% in COPD, never the other way round',()=>{
  const oxygen=(g,id)=>all(laneOf(g,id).steps).flatMap(b=>b.chips || []).find(c=>c[0]==='Oksigjen')[1];
  assert.match(oxygen(ng245,'attack'),/94–98%/);
  assert.match(oxygen(ng115,'flare'),/88–92%/);
  // With a normal PaCO₂ the target rises, but not for whoever was ventilated before or lives with a low SpO₂.
  assert.match(written(ng115,JSON.stringify(laneOf(ng115,'flare'))),/Synimi bëhet 94–98%\.\\nMbetet 88–92% kur ka pasur më parë nevojë për ventilim, ose kur SpO₂ e zakonshme është nën 94%/);
  // Magnesium is never given undiluted into a vein.
  assert.match(written(ng245,JSON.stringify(laneOf(ng245,'attack'))),/Holloje gjithmonë në 20% ose më pak, p\.sh\. në 100 ml NaCl 0,9%/);
  assert.doesNotMatch(JSON.stringify([ng245.nodes,ng245.sheet,acute.ng245]),/88–92/);
  for (const g of [ng245,ng115]) assert.match(acts(g,g===ng245 ? 'attack' : 'exacerbation'),g===ng245 ? /94–98%/ : /88–92%/);
  // The nebuliser of a COPD patient runs on air, that of an asthma attack on oxygen.
  assert.match(JSON.stringify(acute.ng115),/me ajër, jo me oksigjen/);
  assert.match(JSON.stringify(acute.ng245),/Me oksigjen/);
});
test('J44 needs spirometry, and ICS only with eosinophils or asthma',()=>{
  assert.equal(goes(ng115,'flare','Po'),'exacerbation');
  assert.equal(goes(ng115,'spirometry','Nën 0,7'),'tests');
  assert.equal(goes(ng115,'spirometry','0,7 ose më shumë'),'notcopd');
  assert.equal(goes(ng115,'asthma','Po'),'labaics');
  assert.equal(goes(ng115,'asthma','Jo'),'reliever');
  const steps=treatment(ng115).filter(b=>b.step);
  assert.deepEqual(steps.map(b=>b.give.flat().at(-1)),['saba','dual','triple','macro']);
  // ICS raises the risk of pneumonia, so the threshold stands on the box and in the explanation.
  const triple=steps[2];
  assert.match(written(ng115,JSON.stringify([triple.say,triple.side])),/100\/µl/);
  assert.match(acts(ng115,'triple'),/nën 100\/µl\? Mos jep ICS \(budezonid\)/);
  assert.match(acts(ng115,'triple'),/pneumoni/);
  assert.doesNotMatch(written(ng115,JSON.stringify([steps[0],steps[1]])),/ICS/);
  // Azithromycin only after ECG, sputum and CT, and only without smoking.
  for (const part of [/nuk pi duhan/,/EKG/,/[Ss]putum/,/CT/,/3 herë në javë/]) assert.match(acts(ng115,'azithro'),part);
  assert.match(casesOf(ng115,'ltot'),/7,3 kPa.*15 orë/);
  assert.match(casesOf(ng115,'ltot'),/pi duhan\? Mos/);
  assert.match(casesOf(ng115,'heart'),/Beta-bllokuesi \(bisoprolol\)/);
});
test('J44 doses agree between the steps, the worked example, the card and the emergency',()=>{
  const m=ng115.meds, [tablets,days,sum]=ng115.sheet.dosing.day.figures.map(f=>Number(f.value));
  assert.equal(m.H02AB06.example.amount,'30 mg');
  assert.equal(tablets,30/5);
  assert.equal(days,5);
  assert.equal(tablets*days,sum);
  assert.deepEqual(ng115.sheet.dosing.day.signs,['×','=']);
  assert.ok(chipsOf(ng115,'flare').some(c=>c.startsWith('Kortikosteroid (prednizolon) 30 mg')));
  assert.ok(JSON.stringify(acute.ng115).includes('30 mg ÷ 5 mg = '+30/5+' tableta'));
  assert.ok(chipsOf(ng115,'flare').some(c=>/amoksicilinë\) 500 mg, 3 herë në ditë/.test(c)));
  assert.ok(chipsOf(ng115,'flare').some(c=>/doksiciklinë\) 200 mg.*100 mg/.test(c)));
  assert.equal(m.J01CA04.example.amount,'500 mg');
  assert.equal(m.R03AL04.example.amount,'1 kapsulë');
  assert.equal(m.R03AL09.example.amount,'2 inhalime');
  assert.equal(ng245.meds.R03AL09.example.amount,'2 inhalime');
});
test('N39.0 asks for fever first, and treats bacteria without symptoms only in pregnancy',()=>{
  assert.equal(goes(ng109,'fever','Po'),'pyelo');
  assert.equal(goes(ng109,'fever','Jo'),'who');
  assert.deepEqual(core.compile(data,ng109).get('who').next.map(e=>e.to).sort(),['catheter','man','older','pregnant','vaginal']);
  assert.equal(goes(ng109,'vaginal','Po'),'sti');
  assert.equal(goes(ng109,'signs','2 ose 3'),'cystitis');
  assert.equal(goes(ng109,'signs','1 ose asnjë'),'dipstick');
  assert.equal(goes(ng109,'dipstick','Të gjitha negative'),'unlikely');
  assert.match(acts(ng109,'unlikely'),/Mos jep antibiotik/);
  assert.match(acts(ng109,'older'),/Mos bëj shirit/);
  assert.match(casesOf(ng109,'silent'),/vetëm në shtatzëni/);
  for (const id of ['pregnant','man','older','catheter']) assert.match(acts(ng109,id),/[Uu]rinokultur/,id);
});
test('N39.0 nitrofurantoin stays out of weak kidneys, birth, pyelonephritis and prostatitis',()=>{
  const m=ng109.meds;
  assert.match(m.J01XE01.renal,/eGFR <45: e kundërindikuar/);
  assert.match(acts(ng109,'first'),/eGFR nën 45\? Mos e jep/);
  assert.match(acts(ng109,'pregnant'),/afër lindjes/);
  assert.match(casesOf(ng109,'pregnant'),/afër lindjes.*cefaleksinë/);
  for (const id of ['pyelo','prostate']) {
    assert.ok(!chipsOf(ng109,id).some(c=>/nitrofurantoin|fosfomicin/i.test(c)),id);
    assert.match(JSON.stringify(laneOf(ng109,id)),/[Mm]os jep nitrofurantoinë/,id);
  }
  // A quinolone is the last choice of pyelonephritis, and prostatitis is the only place where it comes first.
  assert.match(JSON.stringify(laneOf(ng109,'pyelo')),/vetëm kur antibiotikët e tjerë nuk përshtaten/);
  assert.ok(!treatment(ng109).some(b=>/ciprofloksacin|kinolon/i.test(JSON.stringify([b.title,b.give,b.chips]))));
  assert.match(m.J01MA02.contra,/tizanidin/);
  // Ko-trimoxazole raises potassium together with the common blood pressure medicines.
  assert.match(casesOf(ng109,'together'),/ACEi \(enalapril\).*ARB \(losartan\).*MRA \(spironolakton\)/);
  assert.match(casesOf(ng109,'pregnant'),/[Kk]o-trimoksazol/);
});
test('N39.0 doses agree between the steps, the worked example, the card and the emergency',()=>{
  const m=ng109.meds, kg=80, [caps,days,sum]=ng109.sheet.dosing.day.figures.map(f=>Number(f.value));
  assert.deepEqual([m.J01XE01.example.amount,m.J01XX01.example.amount,m.J01DB01.example.amount,m.J01MA02.example.amount],['50 mg','3 g','500 mg','500 mg']);
  assert.match(m.J01XE01.example.schedule,/4 herë në ditë/);
  assert.equal(caps,4);
  assert.equal(caps*days,sum);
  assert.match(written(ng109,JSON.stringify(ng109.sheet.dosing.day)),new RegExp('4 × 7 = '+4*7));
  const steps=treatment(ng109).filter(b=>b.step);
  assert.deepEqual(steps.map(b=>b.give.flat()),[['nitro'],['fosfo'],['ceph','sulfa']]);
  const lane=JSON.stringify(laneOf(ng109,'pyelo'));
  for (const p of ['5 mg × '+kg+' kg = '+5*kg+' mg','7 mg × '+kg+' kg = '+7*kg+' mg','4 × 250 ml = '+4*250+' ml']) assert.ok(lane.includes(p),p);
  assert.match(lane,/Mos e përziej me Ringer/);
  assert.ok(chipsOf(ng109,'prostate').some(c=>/ciprofloksacinë\) 500 mg, 2 herë në ditë/.test(c)));
});
test('directory covers each specialty and diagnosis once and keeps the source order intact',()=>{
  const ids=data.catalog.map(i=>i.id);
  const all=core.directory(data.catalog);
  assert.equal(all.length,ids.length);
  assert.equal(new Set(all.map(i=>i.icd)).size,ids.length);
  const chapters=[...new Set(all.map(i=>i.category))];
  assert.equal(chapters.length,10);
  assert.deepEqual(chapters.flatMap(c=>Array.from(core.directory(data.catalog,'',c),i=>i.id)).sort(),Array.from(ids).sort());
  assert.deepEqual(Array.from(core.directory(data.catalog,'','','diagram'),i=>i.icd),['J45','J44','E10','E11','I10','N39.0']);
  assert.equal(core.directory(data.catalog,'tip 2','Endokrinologji','pending').length,0);
  assert.equal(core.directory(data.catalog,'E10','Kardiologji').length,0);
  assert.equal(core.directory(data.catalog,'urgjence').length,4);
  assert.equal(core.directory(data.catalog,'e panjohur').length,0);
  assert.equal(core.directory(data.catalog,'','','diagram',()=>false).length,0);
  assert.deepEqual(data.catalog.map(i=>i.id),ids);
});

const sheetOf = context.window.DRxSheets;
const layouts = [[esc,sheetOf.esc],[nice,sheetOf.nice],...[ng17,ng28,ng245,ng115,ng109].map(g=>[g,g.sheet])];
const all = steps => Array.from(steps).flatMap(b=>[b,...b.side || []]);
function boxes(layout) { return Array.from(layout.flow).flatMap(part=>all(part.steps)); }
const lanes = part => part.lanes.flatMap(l=>[...all(l.steps),...l.organs?.items || []]);
const dosingItems = d => [...d?.lines?.items || [],d?.adjust?.item,d?.meal?.item,...d?.cases.items || []].filter(Boolean);
const label = text => core.tokens(text).map(t=>t.label).join('');
// How the page writes a text: the wording of the tokens, and an example behind every medicine group.
const written = (g,text) => core.say(data,g,text);
// The clinical values of a text. The digit in the name of a group, for example SGLT2i or GLP-1 RA, is none.
const values = text => label(text).replace(/SGLT2|DPP-4|GLP-1/g,'').match(/\d+(?:,\d+)?/g) || [];
const address = (g,r) => Array.isArray(r) ? r[1] : core.reference(g,r);
for (const [g,layout] of layouts) test(g.id+' flowchart: every step has a box, every question has both answers',()=>{
  const nodes=core.compile(data,g), items=new Set(dosingItems(layout.dosing).map(i=>i.id)), flow=Array.from(layout.flow);
  assert.deepEqual(flow.map(p=>p.id),['diagnosis','treatment']);
  assert.deepEqual([...new Set(boxes(layout).flatMap(b=>b.nodes || []))].sort(),[...nodes.keys()].sort());
  assert.equal(flow[0].steps[0].type,'start');
  assert.notEqual(flow[1].steps.at(-1).type,'ask');
  for (const b of boxes(layout)) {
    assert.match(b.type,/^(start|ask|do|med|ok|care|red|end)$/,b.title);
    // Short full sentences, so the box is understood without a click. Measured as the page writes them, with the examples.
    const say=written(g,b.say || '');
    assert.ok(written(g,b.title).length<=36,b.title);
    assert.ok(say.length<=185 && say.split('\n').every(line=>line.length<=120),b.title);
    for (const line of say.split('\n').filter(Boolean)) assert.match(line,/^(?:[^a-zë]|eGFR).*[.?:]$/,b.title+': '+line);
    for (const t of core.tokens([b.say,...(b.more || []).flat()].join(' '))) if (t.key) assert.ok(core.term(data,g,t.key),t.key);
    if (b.go) assert.ok(b.go==='acute' || acute[g.id].lanes.some(l=>'acute-'+l.id===b.go),b.go);
    else if (b.type!=='start') assert.ok(b.nodes?.length || b.more?.length || b.open || b.item,b.title);
    if (b.open) assert.ok(items.has(b.open),b.open);
    if (b.item) assert.ok(acute.items[b.item],b.item);
    if (b.guide) assert.ok(data.catalog.find(i=>i.icd===b.guide[1])?.guides?.length,b.guide[1]);
    if (b.who) assert.equal(b.who.length,b.give.length);
    for (const r of b.refs || []) assert.match(address(g,r) || '',/^https:\/\//,b.title+' '+r);
  }
  for (const part of flow) for (const b of part.steps) {
    if (b.type!=='ask') { assert.equal(b.down,undefined,b.title); continue; }
    assert.match(b.title,/\?$/);
    assert.match(b.down,/^(Po|Jo)$/,b.title);
    // The other answer leads aside. A box without an answer is a remark and asks its own question.
    const aside=b.side.filter(s=>s.when);
    assert.ok(aside.length && aside.every(s=>s.when===(b.down==='Po' ? 'Jo' : 'Po')),b.title);
    for (const s of b.side) if (!s.when) assert.match(s.title,/\?/,b.title);
  }
});
test('medicines step by step: one named example with its dose, then the question whether it works',()=>{
  const steps={esc:5,nice:4,ng17:4,ng28:6,ng245:5,ng115:4,ng109:3};
  for (const [g,layout] of layouts) {
    const meds=g.meds || data.meds, list=Array.from(Array.from(layout.flow)[1].steps);
    assert.equal(list.filter(b=>b.step).length,steps[g.id],g.id);
    list.forEach((b,i)=>{
      if (!b.step) return;
      // Every numbered step but the last is followed by "is the goal reached", with "go on" for yes.
      const next=list[i+1];
      if (next.step) {
        // The one exception: the second medicine of type 2 diabetes does not wait for a result.
        assert.equal(g.id,'ng28');
        assert.match(next.say,/^Mos e prit HbA1c/);
      } else if (list.slice(i+1).some(x=>x.step)) {
        assert.equal(next.type,'ask',b.title);
        assert.equal(next.down,'Jo');
        // A single dose is finished when it works.
        assert.match(next.side[0].title,b.give?.flat()[0]==='fosfo' ? /^Mjafton kaq$/ : /^Vazhdo njësoj$/,b.title);
      }
    });
    for (const b of boxes(layout)) for (const key of [...(b.give || []).flat(),...b.added ? [b.added] : []]) {
      const c=core.term(data,g,key), m=meds[c.atc];
      assert.ok(c.eg && (m.example || m.study).amount,key);
    }
  }
  // The dose shown for a group is the dose of the medicine that is named.
  const names={losartan:'Losartan',amlodipinë:'Amlodipinë',indapamid:'Indapamid',spironolakton:'Spironolakton',bisoprolol:'Bisoprolol',doksazosin:'Doksazosin'};
  for (const [,layout] of layouts.slice(0,2)) for (const key of boxes(layout).flatMap(b=>(b.give || []).flat())) {
    const c=data.classes[key];
    assert.equal(data.meds[c.atc].name,names[c.eg],key);
  }
});
test('a number in a box stands in the explanation that the box opens',()=>{
  const numbers=text=>values(text.replace(/(\d)\.(\d)/g,'$1,$2'));
  for (const [g,layout] of layouts) {
    const nodes=core.compile(data,g), items=new Map(dosingItems(layout.dosing).map(i=>[i.id,i]));
    const told=b=>JSON.stringify([(b.open ? items.get(b.open) : b.item ? acute.items[b.item] : b).more || '',(b.nodes || []).map(id=>{
      const n=nodes.get(id);
      return [n.title,n.body,n.details || '',layout.caption[id]];
    }),b.go ? acute[g.id] : '']);
    // The number of a step ("hapi 2") is a place in the chart, not a clinical value.
    const shown=b=>[b.title,b.say,b.aim,...(b.chips || []).flat()].filter(Boolean).join(' ').replace(/hapi \d/g,'');
    const check=(b,question,where)=>{
      const own=b.nodes || b.more || b.open || b.item, said=numbers(told(own ? b : question));
      for (const n of numbers(shown(b))) assert.ok(said.includes(n),where+' · '+b.title+': '+n);
    };
    for (const steps of [...Array.from(layout.flow,p=>p.steps),...acute[g.id].lanes.flatMap(l=>[l.steps,l.organs?.items || []])])
      for (const b of steps) for (const x of all([b])) if (x.type!=='start') check(x,b,g.id);
  }
});
test('the guides treat: no text sends the patient away instead of telling what to do',()=>{
  const away=/(^|[^a-zë])(dërgoj?e|dërgoji|refero(je|ji|ni)?|ambulanc[a-zë]*|thirr(ni)? (urgjencën|194|112))(?![a-zë])/i;
  for (const [g,layout] of layouts) for (const text of [JSON.stringify([g.nodes,g.classes,layout.caption,layout.heads,layout.flow,layout.dosing]),JSON.stringify(acute[g.id])]) assert.doesNotMatch(text,away,g.id);
  assert.match('Refero po atë ditë.',away);
  assert.doesNotMatch(JSON.stringify(acute.items)+JSON.stringify(data.terms || data.glossary || ''),away);
});
test('emergencies: treatment in order with doses, sources and a calculation that adds up',()=>{
  assert.deepEqual(Object.fromEntries(layouts.map(([g])=>[g.id,acute[g.id].lanes.map(l=>l.id)])),
    {esc:['pressure'],nice:['pressure'],ng17:['hypo','dka','sick'],ng28:['hypo','dka','hhs'],ng245:['attack'],ng115:['flare'],ng109:['pyelo','prostate']});
  for (const [g] of layouts) for (const l of acute[g.id].lanes) {
    for (const b of all(l.steps)) if (b.more || b.refs) assert.ok(b.more?.length && b.refs?.length,b.title);
    for (const b of l.steps) if (b.type==='ask') {
      assert.match(b.title,/\?$/);
      // An answer without its own text opens the text of its question.
      assert.ok(b.more?.length && b.refs?.length,b.title);
    } else if (b.type!=='start') assert.ok(b.more?.length && b.refs?.length,b.title);
    for (const b of lanes({lanes:[l]})) {
      for (const [name,address] of b.refs || []) { assert.ok(name); assert.match(address,/^https:\/\/(www\.(nice\.org\.uk|nhs\.uk|medicines\.org\.uk|diabetes\.org\.uk|gov\.uk|sign\.ac\.uk)|pmc\.ncbi\.nlm\.nih\.gov|mydiabetesmyway\.scot\.nhs\.uk|doi\.org|goldcopd\.org|uroweb\.org)\//,b.title); }
      for (const [head,text] of b.more || []) assert.ok(head.trim() && text.trim(),b.title);
      assert.ok(written(g,b.say || '').length<=125,b.title);
    }
    for (const o of l.organs?.items || []) assert.ok(o.aim && o.chips.length && o.more.length && o.refs.length,o.title);
  }
  const lane=id=>JSON.stringify([...acute.ng17.lanes,...acute.ng28.lanes].find(l=>l.id===id)), kg=80;
  const says=(id,...parts)=>parts.forEach(p=>assert.ok(lane(id).includes(p),id+': '+p));
  says('dka','0,1 × 80 kg = '+kg*0.1+' njësi në orë','pra '+kg*0.05+' njësi për 80 kg','Për 80 kg janë '+kg*0.15+'–'+kg*0.3+' njësi','Për 80 kg janë '+kg*0.5+'–'+kg*0.6+' njësi');
  says('hhs','2 × 145 + 40 + 15 = '+(2*145+40+15)+' mOsm/kg','80 kg × 100 ml = '+kg*100/1000+' litra','0,05 × 80 kg = '+kg*0.05+' njësi në orë','Për 80 kg janë '+kg*0.1+' njësi në orë');
  says('sick','17 + 6 + 6 + 6 = '+(17+6+6+6)+' njësi','10% e 35 është 3,5','20% e 35 është '+35*0.2+' njësi');
  // Low potassium comes before insulin, and low glucose is never treated with insulin.
  const order=acute.ng17.lanes[1].steps.map(b=>b.title);
  assert.ok(order.indexOf('Fillo lëngjet')<order.indexOf('Sa është kaliumi?') && order.indexOf('Sa është kaliumi?')<order.indexOf('Fillo insulinën në venë'));
  const organs=JSON.stringify(acute.esc.lanes[0].organs);
  for (const p of ['20 µg/min = '+20*60/100+' ml në orë','10 µg/min = '+10*60/100+' ml në orë','Për 80 kg janë '+kg*0.25+'–'+kg*0.5+' mg']) assert.ok(organs.includes(p),p);
  assert.doesNotMatch(JSON.stringify([acute.esc,acute.nice]),/(?<!nifedipinë\) )nën gjuhë|ARNI|Entresto/i);
  assert.doesNotMatch(JSON.stringify(acute.ng17),/hipertension|empagliflozinë.*rifillo menjëherë/i);
});
test('E10 short text keeps every number of the full text and adds none',()=>{
  const numbers=text=>[...new Set(values(text))].sort();
  for (const n of ng17.nodes) {
    const full=numbers(n.body+' '+(n.details || '')+' '+n.title), short=numbers(ng17.sheet.caption[n.id]);
    assert.deepEqual(short.filter(x=>!full.includes(x)),[],n.id);
    assert.deepEqual(numbers(n.body).filter(x=>!short.includes(x) && !numbers(n.title).includes(x)),[],n.id);
  }
});
test('hypertension short text adds no number and keeps those of the full text',()=>{
  const numbers=text=>[...new Set(values(text))];
  // Written out as words in the full text, or repeated from the question that leads to the step.
  const known={esc:{severe:['1'],prompt:['1'],outside:['140','90']},nice:{}};
  for (const [g,layout] of layouts.slice(0,2)) for (const n of g.nodes) {
    const full=numbers(n.body+' '+(n.details || '')+' '+n.title), short=numbers(layout.caption[n.id]);
    const differs=[...short.filter(x=>!full.includes(x)),...numbers(n.body).filter(x=>!short.includes(x) && !numbers(n.title).includes(x))];
    assert.deepEqual(differs,known[g.id][n.id] || [],g.id+' '+n.id);
  }
});
test('every medicine group names one example from its own formulary',async()=>{
  const formularies=[[data.classes,data.meds],...[ng17,ng28,ng245,ng115,ng109].map(g=>[g.classes,g.meds])];
  for (const [classes,meds] of formularies) for (const [key,c] of Object.entries(classes)) {
    assert.ok(c.eg && c.label,key);
    const m=meds[c.atc];
    // The example beside the group is the medicine whose dose opens, spelled the same on its card, or its brand.
    assert.ok(m.name.toLowerCase()===c.eg || m.source.startsWith(c.eg),key+': '+m.name);
    if (c.also) assert.ok(meds[c.also]);
    // The brand stands beside the group already, so the line under the medicine does not start with it again.
    assert.ok(!m.example?.note?.startsWith(c.eg+','),key+': '+m.example?.note);
  }
  // No medicine card without a group, because the group stands in its title.
  for (const [classes,meds] of formularies) for (const atc of Object.keys(meds)) assert.ok(Object.values(classes).some(c=>[c.atc,c.also].includes(atc)),atc);
  // What must never be missed stands in the short explanation too.
  assert.equal(written(esc,data.classes.ACEi.care),'Jo në shtatzëni. Jo bashkë me ARB (losartan).');
  assert.equal(written(esc,data.classes.ARB.care),'Jo në shtatzëni. Jo bashkë me ACEi (enalapril).');
  assert.match(data.classes.ARNI.care,/insuficiencë kardiake.*jo për hipertension/);
  assert.equal(data.classes.ACEi.eg,'enalapril');
  assert.equal(data.classes.ARB.eg,'losartan');
  assert.equal(core.same('Spironolaktoni','spironolakton'),true);
  assert.equal(core.same('ARB','losartan'),false);
  const row={atc:'C09AA02',activeSubstance:'Enalapril maleate',pdid:'4286',tradeName:'ENALAPRIL',strength:'5 mg',form:'Tablet',qualityStatus:'published'};
  assert.equal(await core.verifiedRow(data,'C09AA02',row),2863);
  assert.equal(await core.verifiedRow(data,'C09AA02',{...row,activeSubstance:'enalapril; hydrochlorothiazide'}),null);
});
test('a medicine group is written with a medicine everybody knows, every time',()=>{
  assert.equal(written(esc,'Mos kombino {ACEi} me ARB. Kollë nga ACEi? Kalo në ARB.'),'Mos kombino ACEi (enalapril) me ARB (losartan). Kollë nga ACEi (enalapril)? Kalo në ARB (losartan).');
  assert.equal(written(esc,'{TZD|Diuretiku} jepet në mëngjes. Pastaj beta-bllokuesi.'),'Diuretiku (indapamid) jepet në mëngjes. Pastaj beta-bllokuesi (bisoprolol).');
  // Another medicine of the group keeps its place, and nothing is said twice.
  assert.equal(written(esc,'Jep CCB (nifedipinë) 20 mg ose {ARB} (valsartan).'),'Jep CCB (nifedipinë) 20 mg ose ARB (valsartan).');
  assert.equal(written(esc,'Jep alfa/beta-bllokues (labetalol).'),'Jep alfa/beta-bllokues (labetalol).');
  assert.equal(written(ng28,'Jep {metformin|metforminë XR}, pastaj SGLT2i.'),'Jep metforminë XR, pastaj SGLT2i (empagliflozinë).');
  assert.equal(written(ng28,'GIP/GLP-1 RA ose GLP-1 RA'),'GIP/GLP-1 RA (Mounjaro) ose GLP-1 RA (Ozempic)');
  // The card speaks of its own example. Behind another medicine of the group it would show a wrong dose.
  const keys=text=>core.parts(data,esc,text).filter(p=>p.key).map(p=>p.label+' '+p.eg);
  assert.deepEqual(keys('{MRA} (eplerenon) jepet në vend të {MRA}. CCB (nifedipinë) jo, CCB (amlodipinë) po.'),['MRA spironolakton','CCB amlodipinë']);
  // Diabetes has no card for these groups. The example stands there all the same.
  assert.equal(written(ng28,'Jep ARB ose ACEi.'),'Jep ARB (losartan) ose ACEi (enalapril).');
  assert.equal(core.term(data,ng28,'ARB'),undefined);
  assert.equal(written(ng17,'Insulina bazale nuk ndalet.'),'Insulina bazale (Semglee) nuk ndalet.');
  // The example of a word is the example of the card that opens.
  for (const [,key,eg] of core.groups) for (const g of [esc,ng17,ng28,ng245,ng115,ng109]) {
    const c=key && core.term(data,g,key);
    if (c) assert.equal(c.eg,eg,g.id+' '+key);
  }
});
// Everything a reader can meet in a guide: steps, boxes, doses, emergencies, terms and medicine cards.
const hidden=new Set(['id','refs','nodes','type','url','atc','also','source','chapter','kind','go','open','item','guide','give','added','down','when','links','list','name','form','group']);
const texts=(x,where='')=>typeof x==='string' ? [[where,x]] : !x || typeof x!=='object' ? []
  : Object.entries(x).flatMap(([k,v])=>hidden.has(k) ? [] : texts(v,where+'/'+(v?.id || v?.title || k)));
const everything=(g,layout)=>[...texts({steps:g.nodes,caption:layout.caption,heads:layout.heads,flow:layout.flow,dosing:layout.dosing || {},acute:acute[g.id],items:acute.items}),
  ...texts(g.id==='nice' ? data.terms : g.terms,'terms'),...Object.entries(g.classes || data.classes).map(([k,c])=>['classes/'+k,c.body+' '+(c.care || '')])];
// Words for a group. Each has to be followed by its example.
const unnamed=text=>text.match(/(?<![\p{L}/-])(?:(?:ACEi|ARB|CCB|MRA|ARNI|SGLT2i?|DPP-4i?|(?:GIP\/)?GLP-1(?: RA|(?! RA))|(?:alfa\/beta|alfa|beta)-bllokues\p{L}*|sulfonilure\p{L}*|glitazon\p{L}*|NSAID|antiinflamator\p{L}*|kortikosteroid\p{L}*|statin\p{L}*|benzodiazepin\p{L}*|nitrat\p{L}*|opioid\p{L}*|insulin(?:ë|a|ën|ës) (?:bazale|(?:e|të|së) shpejt\p{L}*)|bar\p{L}* biologjik\p{L}*|(?:penicilin|tetraciklin|makrolid|cefalosporin|kinolon|sulfonamid|aminoglikozid|mukolitik)\p{L}*|estrogjen\p{L}* vaginal)(?![\p{L}-]| \()|(?:LABA\/LAMA\/ICS|LABA\/LAMA|LABA\/ICS|ICS\/formoterol|SABA|SAMA|LAMA|LABA|ICS|LTRA)(?![\p{L}/-]| \()|(?:diuretik|heparin|insulinave)\p{L}*(?![^().;:?\n]*\()|bazal(?:ja|en|es)(?!\p{L}| \()|(?:të shpejtën|e shpejta)(?!\p{L}))/giu) || [];
// Medicines that stand as an example. On the page they come behind their group: ARB (losartan).
const examples=/(?<!\p{L})(losartan|enalapril|ramipril|captopril|amlodipin|nifedipin|nikardipin|indapamid|furosemid|spironolakton|eplerenon|bisoprolol|doksazosin|urapidil|fentolamin|labetalol|nitroglicerin|morfin|diazepam|enoksaparin|empagliflozin|dapagliflozin|sitagliptin|gliklazid|pioglitazon|ozempic|mounjaro|ibuprofen|atorvastatin|symbicort|foster|trimbow|ultibro|salbutamol|ipratropium|tiotropium|budezonid|montelukast|omalizumab|prednizolon|hidrokortizon|karbocistein|nicorette|timolol|amoksicilin|doksiciklin|azitromicin|klaritromicin|cefaleksin|ceftriakson|ciprofloksacin|gentamicin|ko-trimoksazol|estriol)\p{L}*/giu;
const bare=(text,own='')=>[...text.matchAll(examples)].filter(m=>!/\([^()]*$/.test(text.slice(0,m.index)) && m[1].toLowerCase()!==own).map(m=>m[0]);
test('the wording checks find a group without example and a medicine without group',()=>{
  assert.deepEqual(unnamed('Jep ARB. Pastaj SGLT2i (empagliflozinë), diuretik ose beta-bllokuesin. Rrite bazalen.'),['ARB','diuretik','beta-bllokuesin','bazalen']);
  assert.deepEqual(unnamed('ARB (losartan), diuretik të ansës (furosemid), alfa/beta-bllokues (labetalol)'),[]);
  assert.deepEqual(bare('Losartani është ARB (losartan). Jep furosemid.'),['Losartani','furosemid']);
  assert.deepEqual(unnamed('Jep LABA/LAMA/ICS, SABA, LABA/ICS (Symbicort) ose ICS/formoterol. Makrolidi, cefalosporinë (ceftriakson), bar biologjik.'),['LABA/LAMA/ICS','SABA','ICS/formoterol','Makrolidi','bar biologjik']);
  assert.deepEqual(bare('Jep Symbicort ose penicilinë (amoksicilinë). Nitrofurantoinë. Ceftriakson.'),['Symbicort','Ceftriakson']);
});
for (const [g,layout] of layouts) test(g.id+' names every medicine as group and example: ARB (losartan)',()=>{
  const found=[];
  for (const [where,text] of everything(g,layout)) {
    const t=written(g,text), wrong=[...unnamed(t),...bare(t)];
    if (wrong.length) found.push(where+': '+wrong.join(', '));
  }
  // A medicine card speaks of itself by name or brand. Every other medicine comes with its group.
  for (const m of Object.values(g.meds || data.meds)) for (const [where,text] of texts(m)) {
    const own=(m.name.toLowerCase().replaceAll('x','ks').match(/^\p{L}{5}/u) || [''])[0], t=written(g,text);
    const wrong=[...unnamed(t),...bare(t).filter(n=>!n.toLowerCase().startsWith(own) && !m.source.startsWith(n))];
    if (wrong.length) found.push('medicine '+m.name+where+': '+wrong.join(', '));
  }
  assert.deepEqual(found,[]);
});
test('an answer beside the question says how to go on when the treatment is not over',()=>{
  const beside=(steps,title)=>[...steps].flatMap(b=>b.side || []).find(b=>b.title===title && b.when);
  for (const [steps,title] of [[laneOf(ng115,'flare').steps,'Jep oksigjen me kujdes'],[laneOf(ng115,'flare').steps,'Jep antibiotik, 5 ditë'],[laneOf(ng109,'prostate').steps,'Vendos kateter']])
    assert.match(beside(steps,title).say,/[Vv]azhdo me hapat poshtë\.$/,title);
  assert.match(beside(ng245.sheet.flow[0].steps,'Është astmë').say,/Vazhdo te inhalatori dhe plani\.$/);
});
test('a pregnant woman and a man see their medicine with its dose in the box',()=>{
  const side=title=>[...ng109.sheet.flow[0].steps].flatMap(b=>b.side || []).find(b=>b.title===title);
  assert.equal(JSON.stringify(side('Shtatzënë?').give),'[["nitro"]]');
  assert.match(side('Shtatzënë?').say,/^7 ditë\. Merr urinokulturë para barit\. Afër lindjes jep cefalosporinë\.$/);
  assert.equal(JSON.stringify(side('Burrë?').give),'[["sulfa"]]');
  assert.match(side('Burrë?').say,/^7 ditë\. Merr urinokulturë para barit\.$/);
});
test('a medicine given into a vein never borrows the example that is taken by mouth',()=>{
  const oral=/\((?:cefaleksin|amoksicilin|prednizolon|doksiciklin|nitrofurantoin|losartan|enalapril|amlodipin|indapamid|spironolakton|metformin)\p{L}*\)/u;
  const wrong=t=>t.split(/[.;:?\n]|, | ose /).filter(c=>/në venë|Ringer/.test(c) && oral.test(c));
  assert.deepEqual(wrong('Cefalosporina (cefaleksinë) në venë'),['Cefalosporina (cefaleksinë) në venë']);
  assert.deepEqual(wrong('Kortikosteroid (prednizolon) 40 mg nga goja, ose kortikosteroid (hidrokortizon) 100 mg në venë.'),[]);
  const found=[];
  for (const [g,layout] of layouts) for (const [where,text] of everything(g,layout)) for (const c of wrong(written(g,text))) found.push(where+': '+c);
  assert.deepEqual(found,[]);
});
test('a use outside the SmPC is said beside its dose, not only on the card of the medicine',()=>{
  const said='NICE e lejon, por ky përdorim nuk është në SmPC.';
  const step=ng115.sheet.flow.flatMap(l=>[...l.steps]).find(b=>b.title==='Shto makrolid');
  assert.ok(step.more.find(([head])=>head==='Sa jepet')[1].endsWith(said));
  const again=JSON.stringify(ng109.sheet).match(/"Pas menopauzës","([^"]+)"/);
  assert.ok(again[1].endsWith(said));
  for (const [g,atc] of [[ng115,'J01FA10'],[ng109,'G03CA04']]) assert.match(g.meds[atc].indication,/ky përdorim nuk është në SmPC/);
});
test('the medicines of a box are written as rows of known groups',()=>{
  // The page cannot draw anything else and would show no flowchart at all.
  for (const [g,layout] of layouts) for (const b of boxes(layout)) for (const row of b.give || []) {
    assert.ok(Array.isArray(row) || typeof row!=='string',b.title+': '+row);
    for (const key of row) assert.ok(core.term(data,g,key)?.atc,b.title+': '+key);
  }
});
test('every medicine of a step shows its group first',()=>{
  // Only what is no group of medicines stands alone.
  const single=/^(NaCl 0,9%|Glukozë 20%|Magnez sulfat|Oksigjen)$/;
  for (const [g,layout] of layouts) for (const b of [...boxes(layout),...acute[g.id].lanes.flatMap(l=>[...all(l.steps),...l.organs?.items || []])]) {
    for (const [name] of b.chips || []) assert.ok(single.test(name) || /^.+ \([^()]+\)$/.test(name),b.title+': '+name);
    for (const key of (b.give || []).flat()) assert.ok(core.term(data,g,key).label,key);
  }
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
  assert.deepEqual(d.lines.items.map(i=>i.id),['first','second','pump','third']);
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
test('text is split into one thought per line without losing a word',()=>{
  // An example belongs to its sentence, also when it starts with a capital letter.
  assert.deepEqual(core.lines('Jep barna nga goja, p.sh. ARB dhe CCB. Pastaj kontrollo.').map(l=>l.text),['Jep barna nga goja, p.sh. ARB dhe CCB.','Pastaj kontrollo.']);
  assert.deepEqual(core.lines('Zgjidh bar tjetër, p.sh. {dpp4|DPP-4i}.').map(l=>l.text),['Zgjidh bar tjetër, p.sh. {dpp4|DPP-4i}.']);
  const words=text=>text.replace(/[•\s]+/g,' ').trim();
  for (const [,layout] of layouts) for (const text of Object.values(layout.caption)) {
    const lines=core.lines(text);
    assert.ok(lines.length);
    assert.equal(words(lines.map(l=>l.text).join(' ')),words(text));
  }
});
