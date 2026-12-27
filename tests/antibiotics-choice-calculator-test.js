'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs');
const core=require('../antibiotiket-catalog-core');
globalThis.DRX_ABX_DOSE_REFERENCES=require('../antibiotiket-dose-references');
require('../antibiotiket-catalog-data');require('../antibiotiket-choices-data');globalThis.DRX_ANTIBIOTIC_DOSE_ENGINE=require('../antibiotiket-dose-engine');require('../antibiotiket-protocols');require('../antibiotiket-clinical-tools');
const data=globalThis.DRX_ANTIBIOTIC_CATALOG,choices=globalThis.DRX_ANTIBIOTIC_CHOICES;
const original=JSON.stringify(data),all=core.withChoiceReferences(data.antibiotics,choices,data.conditions);
const get=name=>all.find(a=>a.name===name),condition=name=>data.conditions.find(c=>c.name===name).id;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tools=()=>globalThis.DRX_ANTIBIOTIC_CLINICAL_TOOLS.create({core,all,choices,conditions:new Map(data.conditions.map(c=>[c.id,c.name])),esc,link:(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>'});
test('choice references have exact sources, bounded populations and no fabricated doses or approvals',()=>{
 assert.equal(choices.profiles.length,21);
 assert.equal(new Set(choices.profiles.flatMap(p=>p.conditionIds)).size,13);
 for(const p of choices.profiles){assert(p.conditionIds.every(id=>data.conditions.some(c=>c.id===id)));assert(choices.sources.some(s=>s.id===p.sourceId&&/^https:\/\/www\.nice\.org\.uk\/guidance\/ng\d+\/chapter\/Recommendations$/.test(s.url)));assert.equal(p.calculatorApproved,false);assert.equal(p.localApproval,null);for(const r of p.rows){if(r.substanceId)assert(all.some(a=>a.id===r.substanceId));else{assert(r.sourceSubstance);assert(!all.some(a=>a.name===r.sourceSubstance));}assert(['first','second','alternative'].includes(r.tier));assert(['PO','TOP'].includes(r.route));assert(!('dose' in r));}}
 assert.equal(core.choiceProfiles(choices,condition('Otit media akut'),'Të rritur').length,0);
 const childDoxy=choices.profiles.find(p=>p.id==='cap-child-nonsevere').rows.find(r=>r.substanceId==='ABX-6ba3b90f3334');assert.match(childDoxy.note,/12–17/);assert.match(childDoxy.note,/alergji/);assert.match(childDoxy.note,/jo në shtatzëni/);
 const cap=core.choiceProfiles(choices,condition('Pneumoni e fituar në komunitet'));assert(cap.every(p=>!p.rows.some(r=>r.tier==='second')));assert(cap.every(p=>p.secondNote));
});
test('choice indications enrich only compatible catalog identities without changing products or Mayo regimens',()=>{
 assert.equal(JSON.stringify(data),original);assert.equal(all.length,135);assert.equal(all.flatMap(a=>a.products).length,660);
 for(const a of all){const before=data.antibiotics.find(b=>b.id===a.id);assert.deepEqual(a.products,before.products);assert.deepEqual(a.regimens,before.regimens);}
 const sinus=condition('Sinusit akut bakterial');assert(core.filterAntibiotics(all,{indication:sinus}).some(a=>a.name==='Phenoxymethylpenicillin'));
 assert(core.filterAntibiotics(all,{indication:sinus}).some(a=>a.name==='Clarithromycin'));
 const conflict=all.find(a=>a.name==='Amoxicillin'&&a.atc==='J01CR02');assert(!conflict.indicationReferences.some(r=>r.sourceId.startsWith('CHOICE-')));
 const iv=core.filterAntibiotics(all,{indication:sinus,route:'IV'});assert(!iv.some(a=>a.name==='Phenoxymethylpenicillin'));
});
test('uncovered indications, missing second choices and filtered products never acquire an invented rank',()=>{
 const t=tools();assert.equal(t.renderChoices({}),'');
 const unknown=t.renderChoices({indication:condition('Infeksion nga Helicobacter pylori')});assert.match(unknown,/Mungon renditje burimore/);assert(!unknown.includes('abx-choice-tier'));
 const throat=t.renderChoices({indication:condition('Faringjit streptokoksik'),population:'Të rritur'});assert.match(throat,/Zgjedhja e parë/);assert.match(throat,/Zgjedhja e dytë/);assert.match(throat,/Burimi nuk cakton antibiotik të dytë rutinë/);assert.match(throat,/Alternativa/);
 const filtered=t.renderChoices({indication:condition('Sinusit akut bakterial'),population:'Të rritur',route:'IV'});assert(!filtered.includes('data-choice-open='));assert.match(filtered,/Nuk përputhet me filtrat aktualë/);
});
test('every per-antibiotic calculator remains blocked, including forged approval flags and mismatched route or formulation',()=>{
 for(const a of all){const state=core.calculatorState(a);assert.equal(state.enabled,false);assert.equal(state.result,null);assert(state.reasons.length);}
 const a=get('Amoxicillin'),p=a.products.find(p=>p.route==='PO'),r=a.regimens.find(r=>r.id==='M006');
 const selection={conditionId:r.conditionIds[0],productId:p.id,regimenId:r.id};assert.equal(core.calculatorState(a,selection).enabled,false);
 const forged={...a,products:[{...p,registryVerifiedAt:'2026-11-02',clinicalStatus:'MIRATUAR'}],regimens:[{...r,calculatorApproved:true,qaStatus:'MIRATUAR'}]};assert.equal(core.calculatorState(forged,selection).enabled,false);
 const wrong={...forged,products:[{...forged.products[0],route:'IV'}]};assert(core.calculatorState(wrong,selection).reasons.some(r=>r.includes('nuk përputhet')));
 const xr={...forged,products:[{...forged.products[0],form:'Modified-release tablet'}]};assert(core.calculatorState(xr,selection).reasons.some(r=>r.includes('nuk përputhet')));
 const blocked=all.find(a=>/^Bllokuar/.test(a.clinicalStatus));assert(core.calculatorState(blocked).reasons.some(r=>r.startsWith('Bllokuar')));
});
test('unapproved workspaces show a compact reference card and never collect patient inputs',()=>{
 const t=tools(),a=get('Amoxicillin'),id=condition('Infeksion nga Helicobacter pylori');
 t.renderCalculator(a,id);const event={target:{dataset:{calcField:'weight'},value:'25',closest:()=>({dataset:{calculator:a.id}})}};
 assert.equal(t.handleInput(event),false);
 for(const item of all)for(const conditionId of item.conditionIds){const html=t.renderCalculator(item,conditionId);assert.equal(t.calculatorAvailable(item,conditionId),false);assert.match(html,/abx-dose-pending/);assert.doesNotMatch(html,/<input|data-calculate|data-calc-field="(?:age|ageUnit|weight|crcl|dialysis)"/);assert(!html.includes('Llogaritja është e bllokuar'));}
 t.clearDrafts();
 const code=fs.readFileSync(require.resolve('../antibiotiket-clinical-tools'),'utf8');assert.doesNotMatch(code,/localStorage|sessionStorage|fetch\(|XMLHttpRequest|postMessage|console\./);
 const html=t.renderCalculator(a,id);assert.match(html,/Produktet dhe burimet/);assert.doesNotMatch(html,/abx-dose-reference" open/);
});
test('urinary choices preserve exact release/strength and unavailable monotherapies stay outside the catalog',()=>{
 const p=choices.profiles.find(p=>p.id==='cystitis-women-nonpregnant'),nitro=p.rows.find(r=>r.substanceId===get('Nitrofurantoin').id);
 const product=(form,strength)=>({status:'Active',route:'PO',form,strength});
 assert(core.referenceMatchesProduct(nitro,product('Modified release capsule','100 mg')));
 assert(core.referenceMatchesProduct(nitro,product('Capsule','50 mg')));
 for(const pp of [product('Modified release capsule','50 mg'),product('Capsule','100 mg'),product('Tablet','100 mg'),product('Oral suspension','25 mg/5 ml')])assert(!core.referenceMatchesProduct(nitro,pp));
 const fos=p.rows.find(r=>r.substanceId===get('Fosfomycin').id);assert(core.referenceMatchesProduct(fos,product('Granules','3 g')));assert(!core.referenceMatchesProduct(fos,product('Tablet','3 g')));assert(!core.referenceMatchesProduct(fos,product('Granules','3.g')));
 const trim=p.rows.find(r=>r.sourceSubstance==='Trimethoprim');assert.equal(trim.substanceId,null);
 const cotrim=all.find(a=>a.name==='Sulfamethoxazole + Trimethoprim');assert(!cotrim.indicationReferences.some(r=>r.id.startsWith(p.id)));
 const t=tools(),html=t.renderChoices({indication:condition('Cistit akut i pakomplikuar'),population:'Të rritur'});assert.match(html,/Trimethoprim/);assert.match(html,/Pivmecillinam/);assert(!html.includes('data-choice-open="'+cotrim.id+'"'));
 assert(core.choiceProfiles(choices,condition('Cistit akut i pakomplikuar'),'Fëmijë / adoleshentë').some(x=>x.id===p.id));assert.match(p.label,/≥16/);
});
test('skin choices do not turn injectable, nasal, eye or steroid combination products into dermal/oral substitutes',()=>{
 const p=choices.profiles.find(p=>p.id==='impetigo-adult-local'),mup=p.rows.find(r=>r.substanceId===get('Mupirocin').id),fus=p.rows.find(r=>r.substanceId===get('Fusidic acid').id);
 assert(core.referenceMatchesProduct(mup,{status:'Active',route:'TOP',form:'Ointment',strength:'2 %'}));
 assert(!core.referenceMatchesProduct(mup,{status:'Active',route:'NASAL',form:'Nasal ointment',strength:'2 %'}));
 assert(!core.referenceMatchesProduct(fus,{status:'Active',route:'TOP',form:'Cream',strength:'12 %'}));
 assert(!core.referenceMatchesProduct(fus,{status:'Active',route:'TOP',form:'Cream',strength:'20 mg'}));
 const fluclox=get('Flucloxacillin');assert(!fluclox.indicationReferences.some(r=>r.id.startsWith('cellulitis-adult-oral')));
 const html=tools().renderChoices({indication:condition('Celulit bakterial'),population:'Të rritur'});assert.match(html,/Flucloxacillin/);assert.match(html,/Pa produkt të përputhshëm/);assert(!html.includes('data-choice-open="'+fluclox.id+'"'));
 for(const a of all.filter(a=>a.atc==='R01AX06'||a.atc==='S01AA13'||a.name.includes('Hydrocortisone')))assert(!a.indicationReferences.some(r=>r.id.startsWith('impetigo-adult-local')));
});
test('local and systemic reference cards have no age, weight, renal or inactive calculation controls',()=>{
 const t=tools();for(const a of [get('Amoxicillin'),all.find(a=>a.name==='Mupirocin'&&a.atc==='D06AX09')]){const html=t.renderCalculator(a,a.conditionIds[0]);assert.doesNotMatch(html,/<input|data-calculate/);assert.match(html,/Në përgatitje/);}
});
test('each antibiotic-indication pair owns a separate workspace and drafts do not cross indications',()=>{
 const t=tools(),a=get('Amoxicillin'),first=condition('Infeksion nga Helicobacter pylori'),second=condition('Otit media akut');
 t.renderCalculator(a,first);t.handleChange({target:{dataset:{calcField:'productId'},value:a.products[0].id,closest:()=>({dataset:{calculator:a.id,calculatorCondition:first}})}});
 assert(!t.renderCalculator(a,second).includes('value="'+a.products[0].id+'" selected'));assert(t.renderCalculator(a,first).includes('value="'+a.products[0].id+'" selected'));
 const coverage=globalThis.DRX_ANTIBIOTIC_PROTOCOLS.coverage(all);assert.equal(coverage.length,all.reduce((n,a)=>n+a.conditionIds.length,0));assert.equal(new Set(coverage.map(c=>c.id)).size,coverage.length);assert(coverage.every(c=>!c.clinicalApproved));
});
test('the Qilu SmPC is never applied to CEFIN, other indications, strengths or inactive records',()=>{
 const catalog=globalThis.DRX_ANTIBIOTIC_PROTOCOLS,a=get('Ceftazidime'),id=condition('Infeksione urinare të komplikuara'),qilu=a.products.find(p=>p.brand==='CEFTAZIDIMA QILU'),cefin=a.products.find(p=>p.brand==='CEFIN');
 const choices=catalog.candidates(a,id,qilu,core);assert.equal(choices.length,1);assert.equal(choices[0].sourceKind,'SmPC');assert.equal(choices[0].sourceVersion,'2025-10');assert.equal(choices[0].doseMin,1);assert.equal(choices[0].doseMax,2);assert.equal(choices[0].daysMin,null);
 assert.equal(catalog.candidates(a,id,cefin,core).length,0);assert.equal(catalog.candidates(a,condition('Meningjit bakterial'),qilu,core).length,0);
 assert.equal(catalog.candidates(a,id,{...qilu,strength:'2 g'},core).length,0);assert.equal(catalog.candidates(a,id,{...qilu,status:'Suspended'},core).length,0);
 const state=catalog.workspaceState(a,{conditionId:id,productId:qilu.id,regimenId:'',crcl:'40'},core);assert.equal(state.enabled,false);assert.equal(state.result,null);assert(state.reasons.some(r=>r.includes('insuficiencën renale')));assert.equal(Object.keys(catalog.approvedBindings).length,0);
});

// Isolated, synthetic release fixtures exercise the future approved UI without
// adding a clinical approval to the production registry or modifying patient data.
function releasedFixture(overrides={}){
 const product={id:'TEST-PRODUCT',status:'Active',brand:'SYNTHETIC TEST',route:'PO',form:'Tablet',formLabel:'Tabletë',strength:'125 mg',registration:'TEST-MA',registryVerifiedAt:'2026-11-02'},item={id:'TEST-ABX',name:'SYNTHETIC TEST',products:[product],clinicalStatus:'Reviewed test fixture'};
 const base={productId:product.id,route:'PO',form:product.form,strength:product.strength,sourceId:'TEST-SOURCE',sourceVersion:'fixture-v1',protocolId:'TEST-PROTOCOL',minAgeYears:2,maxAgeYears:80,minWeightKg:5,maxWeightKg:150,model:{kind:'fixed',doseMg:125,intervalHours:12},approval:{status:'approved',reviewer:'SYNTHETIC TEST FIXTURE',reviewedAt:'2026-11-02',sourceVersion:'fixture-v1',productVerified:true,routeVerified:true,formVerified:true,concentrationVerified:true}};
 const registry=Object.fromEntries(['TEST-A','TEST-B'].map(id=>[id,{...base,conditionId:id,...overrides}]));
 const candidates=(a,id,p)=>p&&['TEST-A','TEST-B'].includes(id)?[{id,modelBindingId:id,sourceId:'TEST-SOURCE',sourceVersion:'fixture-v1',sourceKind:'Synthetic test',sourceUrl:'https://example.invalid/test',sourceLabel:'Synthetic fixture',doseMin:125,doseMax:125,doseUnit:'mg/dozë',interval:'q12h',population:'Synthetic test only',route:'PO'}]:[];
 const protocolData={approvedBindings:registry,candidates,workspaceState(a,d){const p=a.products.find(p=>p.id===d.productId),available=candidates(a,d.conditionId,p);return {enabled:false,product:p,available,selected:available[0],reasons:['Synthetic test']};}};
 const sandbox={DRX_ANTIBIOTIC_PROTOCOLS:protocolData,DRX_ANTIBIOTIC_DOSE_ENGINE:require('../antibiotiket-dose-engine')};
 require('node:vm').runInNewContext(fs.readFileSync(require.resolve('../antibiotiket-clinical-tools'),'utf8'),sandbox);
 const t=sandbox.DRX_ANTIBIOTIC_CLINICAL_TOOLS.create({core,all:[item],choices:{sources:[]},conditions:new Map([['TEST-A','Synthetic A'],['TEST-B','Synthetic B']]),esc,link:(u,s)=>s});
 const event=(conditionId,field,value)=>({target:{dataset:{calcField:field},value,closest:()=>({dataset:{calculator:item.id,calculatorCondition:conditionId}})}});
 const select=id=>{t.renderCalculator(item,id);t.handleChange(event(id,'productId',product.id));};
 return {t,item,event,select};
}
test('only a complete reviewed binding shows a patient form; stale or mismatched releases stay compact',()=>{
 for(const override of [{approval:null},{sourceVersion:'stale'},{form:'Other form'},{strength:'250 mg'},{sourceId:'Other source'},{model:null},{model:{kind:'fixed',doseMg:125,intervalHours:12,maxDoseMg:100}},{model:{kind:'fixed',doseMg:125,intervalHours:12,maxDailyMg:200}}]){const {t,item,select}=releasedFixture(override);select('TEST-A');assert.equal(t.calculatorAvailable(item,'TEST-A'),false);assert.doesNotMatch(t.renderCalculator(item,'TEST-A'),/<input|data-calculate/);}
 const {t,item,select}=releasedFixture();assert(t.calculatorAvailable(item,'TEST-A'));assert.doesNotMatch(t.renderCalculator(item,'TEST-A'),/<input/);select('TEST-A');assert.match(t.renderCalculator(item,'TEST-A'),/data-calc-field="age"/);
});
test('released synthetic forms retain separate drafts, clear changed age units and calculate through the same gate',()=>{
 const {t,item,event,select}=releasedFixture();select('TEST-A');t.handleInput(event('TEST-A','age','8'));t.handleInput(event('TEST-A','weight','25'));
 select('TEST-B');assert.match(t.renderCalculator(item,'TEST-B'),/data-calc-field="weight" value=""/);assert.match(t.renderCalculator(item,'TEST-A'),/data-calc-field="weight" value="25"/);
 t.handleChange(event('TEST-A','ageUnit','months'));assert.match(t.renderCalculator(item,'TEST-A'),/data-calc-field="age" value=""/);assert.match(t.renderCalculator(item,'TEST-A'),/value="months" selected/);
 t.handleChange(event('TEST-A','ageUnit','years'));t.handleInput(event('TEST-A','age','8'));
 const container={dataset:{calculator:item.id,calculatorCondition:'TEST-A'}},button={closest:()=>container};t.handleCalculate({target:{closest:()=>button}});assert.match(t.renderCalculator(item,'TEST-A'),/125 mg për dozë/);
 t.clearDrafts();assert.doesNotMatch(t.renderCalculator(item,'TEST-A'),/<input|125 mg për dozë/);
});

test('allergy screening covers all 135 identities, related beta-lactams and combination ingredients',()=>{
 const smart=require('../antibiotiket-smart-search');
 const filters={allergies:['penicillin']};
 assert.equal(core.allergyFamilies.length,21);
 assert.equal(all.filter(a=>core.allergyGroups(a).includes('penicillin')).length,11);
 assert(all.every(a=>core.allergyGroups(a).some(id=>id!=='beta')));
 assert.equal(core.filterAntibiotics(all,filters).length,105);
 for(const id of ['penicillin','cephalosporin','carbapenem']){
  const kept=core.filterAntibiotics(all,{allergies:[id]});
  assert.equal(kept.length,105);
  assert(!kept.some(a=>a.group==='Beta-Laktamët'||/^J01[CD]/.test(a.atc)));
 }
 for(const search of ['ALMACIN','Amoxicillin','Ceftriaxone','Meropenem','J01CR02']){
  const state={...filters,search};
  assert.equal(smart.filterAntibiotics(all,state,[],core).length,0,search);
  assert.deepEqual(smart.suggestions(all,state,[],core),[],search);
 }
 assert.deepEqual(core.filterAntibiotics(all,{...filters,selectedOnly:true},[get('Amoxicillin').id]),[]);
 assert(core.excludedByAllergy({name:'Unclassified',products:[]},filters.allergies));
 assert(core.excludedByAllergy({name:'Combination',products:[{activeIngredient:'Clavulanate + amoxicillin'}]},filters.allergies));
 for(const [name,ids] of [
  ['Ciprofloxacin + Ornidazole',['quinolone','imidazole']],
  ['Bacitracin + Neomycin',['polypeptide','aminoglycoside']],
  ['Neomycin + Nystatin + Polymyxin B',['polymyxin','aminoglycoside']],
  ['Bismuth subcitrate potassium + Metronidazole + Tetracycline',['imidazole','tetracycline']]
 ])for(const id of ids)assert(core.excludedByAllergy(get(name),[id]),name);
});
test('filtered guidance uses only compatible products and keeps the source tier and population',()=>{
 const t=tools(),state={indication:condition('Sinusit akut bakterial'),population:'Të rritur',allergies:['penicillin'],pregnancy:'nonpregnant'};
 const panel=t.renderChoices(state);
 assert.match(panel,/NICE NG79/);assert.match(panel,/Clarithromycin/);assert.match(panel,/Doxycycline/);
 assert.doesNotMatch(panel,/Erythromycin|Amoxicillin|Phenoxymethylpenicillin|is-first|is-second|data-calculate/);
 const preg=t.renderChoices({...state,pregnancy:'pregnancy'});
 assert.match(preg,/Erythromycin/);assert.doesNotMatch(preg,/Clarithromycin|Doxycycline/);
 const multi=t.renderChoices({...state,allergies:['penicillin','macrolide']});
 assert.match(multi,/Doxycycline/);assert.doesNotMatch(multi,/Clarithromycin|Erythromycin/);
 for(const empty of [t.renderChoices(state,[]),t.renderChoices({...state,route:'IV'}),t.renderChoices({...state,allergies:['penicillin','macrolide','tetracycline']})]){
  assert.match(empty,/Asnjë opsion/);assert.doesNotMatch(empty,/abx-choice-products/);
 }
 const uti={...state,indication:condition('Cistit akut i pakomplikuar')};
 assert.doesNotMatch(t.renderChoices(uti),/Trimethoprim|Sulfamethoxazole|Pivmecillinam/i);
 assert.doesNotMatch(t.renderChoices({...uti,pregnancy:'pregnancy'}),/abx-choice-products/);
 assert.match(t.renderChoices({...state,indication:condition('Infeksion nga Helicobacter pylori')}),/Mungon renditje burimore/);
 for(const name of ['Impetigo','Celulit bakterial']){
  if(name==='Impetigo')t.handleChange({target:{dataset:{choiceProfile:condition(name)},value:'impetigo-child-oral'}});
  const child=t.renderChoices({...state,indication:condition(name),population:'Fëmijë / adoleshentë'});
  assert.match(child,/1 muaj–17 vjeç/);assert.match(child,/Clarithromycin/);
  assert.doesNotMatch(child,/Doxycycline|Erythromycin|Flucloxacillin|is-first/);
 }
});

test('restricted oral profiles need explicit context and never infer eligibility from the diagnosis alone',()=>{
 const t=tools();
 for(const id of ['eczema-adult-oral','eczema-child-oral','diabetic-foot-mild','copd-adult-oral']){
  const profile=choices.profiles.find(p=>p.id===id);
  const state={indication:profile.conditionIds[0],population:profile.population,allergies:['penicillin'],pregnancy:'nonpregnant'};
  assert.doesNotMatch(t.renderChoices(state),/abx-choice-products/);
  t.handleChange({target:{dataset:{choiceProfile:state.indication},value:id}});
  const html=t.renderChoices(state);
  assert.match(html,/Clarithromycin/);
  assert.doesNotMatch(html,/Flucloxacillin|Amoxicillin|is-second/);
  if(id==='copd-adult-oral')assert.doesNotMatch(t.renderChoices({...state,pregnancy:'pregnancy'}),/abx-choice-products/);
  t.clearDrafts();assert.doesNotMatch(t.renderChoices(state),/abx-choice-products/);
 }
});

const reference=globalThis.DRX_ABX_DOSE_REFERENCES.create({core,choices,esc,link:(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>'});
const profileById=id=>choices.profiles.find(p=>p.id===id);
function lookupDose(profileId,key,filters={}){
 const profile=profileById(profileId),row=profile.rows.find(r=>r.substanceId===choices.drugIds[key]);
 return reference.lookup(profile,row,all.find(a=>a.id===row.substanceId),{indication:profile.conditionIds[0],...filters});
}
test('all 21 NICE profiles have matched dose references only for available presentations',()=>{
 let matched=0;
 for(const p of choices.profiles)for(const r of p.rows){
  const item=all.find(a=>a.id===r.substanceId);
  const ref=reference.lookup(p,r,item,{indication:p.conditionIds[0]});
  if(!ref){assert(!item||item.name==='Flucloxacillin',p.id);continue;}
  matched++;
  assert(ref.lines.length>0);assert.equal(ref.source.id,p.sourceId);
  assert(ref.lines.every(line=>line.length===4&&line[1]&&line[2]&&(line[3]||line[2]==='dozë e vetme')));
  assert.equal(reference.lookup(p,r,item,{indication:'OTHER'}),null);
  assert.equal(reference.lookup(p,r,item,{indication:p.conditionIds[0],route:'IV'}),null);
  assert.equal(reference.lookup(p,r,{...item,products:item.products.map(pr=>({...pr,status:'Inactive'}))},{indication:p.conditionIds[0]}),null);
  assert.equal(reference.lookup(p,r,item,{indication:p.conditionIds[0],allergies:core.allergyGroups(item)}),null);
 }
 assert.equal(matched,66);
 const covered=all.flatMap(item=>item.conditionIds.filter(indication=>reference.summary(item,{indication})).map(id=>[item.id,id]));
 assert.equal(covered.length,54);
 assert.equal(new Set(covered.map(r=>r[1])).size,19);
 assert.equal(JSON.stringify(data),original);
});
test('NG19 mild diabetic foot never borrows an adult dose for under-18s',()=>{
 const name='diabetic-foot-mild',p=profileById(name),f={indication:p.conditionIds[0]};
 assert.deepEqual(lookupDose(name,'clarithromycin').lines,[['','500 mg','2 herë/ditë','7 ditë']]);
 assert.deepEqual(lookupDose(name,'erythromycin').lines,[['','500 mg','4 herë/ditë','7 ditë']]);
 assert.deepEqual(lookupDose(name,'doxycycline').lines,[['','200 mg ditën 1, pastaj 100 mg','1 herë/ditë','7 ditë']]);
 assert.equal(lookupDose(name,'erythromycin',{pregnancy:'nonpregnant'}),null);
 for(const drug of ['clarithromycin','doxycycline'])assert.equal(lookupDose(name,drug,{pregnancy:'pregnancy'}),null);
 const pediatric={...f,population:'Fëmijë / adoleshentë'};
 assert.match(tools().renderChoices(pediatric),/këshillë specialistike/);
 const topical=all.find(a=>a.atc==='D10AF02'&&a.name==='Erythromycin');
 assert.equal(reference.summary(topical,f,name),'');
 for(const item of ['clarithromycin','doxycycline','erythromycin'].map(key=>all.find(a=>a.id===choices.drugIds[key]))){
  assert.equal(reference.summary(item,pediatric),'');
  assert.match(reference.summary(item,f,name),/Nën 18 vjeç kërko këshillë/);
 }
});
test('child intervals, liquid concentrations, course and dose units remain distinct',()=>{
 const pneumonia=lookupDose('cap-child-nonsevere','clarithromycin').lines;
 assert.deepEqual(pneumonia[0],['1–2 muaj · <8 kg','7,5 mg/kg për dozë','2 herë/ditë','5 ditë']);
 assert.equal(pneumonia[1][3],'3 ditë');assert.equal(pneumonia.at(-1)[3],'5 ditë');
 assert.equal(lookupDose('sinus-child','doxycycline').lines[0][0],'12–17 vjeç');
 const liquid=lookupDose('aom-child','coamoxiclav',{form:'Suspension oral'});
 assert.equal(liquid.lines.length,1);
 assert.match(liquid.lines[0][1],/0,15 mL\/kg për dozë · 250\/62,5 mg në 5 mL/);
 assert.equal(lookupDose('sinus-adult','coamoxiclav',{form:'Suspension oral'}),null);
 assert.equal(lookupDose('cystitis-child','nitrofurantoin',{form:'Suspension oral'}).lines[0][1],'750 mikrogramë/kg për dozë');
 assert.equal(lookupDose('cystitis-child','nitrofurantoin',{pregnancy:'pregnancy'}),null);
 const metro=all.find(a=>a.id==='ABX-9669707eecd5'),indication=condition('Amebiazë');
 // MEZYL 125 mg/5 ml cannot satisfy the archived 100 mg/ml suspension.
 assert.equal(reference.summary(metro,{indication}),'');
 const regimen=core.matchingRegimens(metro,{indication}).find(r=>r.id==='M270');
 assert.equal(tools().regimenInfo(regimen).dose,'35–50 mg/kg/ditë');
 assert.equal(tools().regimenInfo(regimen).label,'Doza totale në 24 orë');
 assert.equal(reference.summary(metro,{indication,route:'IV'}),'');
 assert.equal(reference.summary(metro,{indication,allergies:['imidazole']}),'');
 assert.equal(reference.summary(get('Amoxicillin'),{indication:condition('Infeksion nga Helicobacter pylori')}),'');
});

test('NG141 oral co-amoxiclav stays conditional on no penicillin allergy and the exact concentration',()=>{
 const profile='cellulitis-child-oral';
 const ref=lookupDose(profile,'coamoxiclav',{form:'Suspension oral'});
 assert.equal(ref.source.id,'CHOICE-NG141');
 assert.deepEqual(ref.lines,[['6–11 vjeç','5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL','3 herë/ditë','5–7 ditë']]);
 assert.equal(lookupDose(profile,'coamoxiclav',{allergies:['penicillin']}),null);
 assert.equal(lookupDose('cellulitis-adult-oral','clarithromycin',{allergies:['macrolide']}),null);
 assert.match(lookupDose('throat-child','penicillin').note,/Nuk bëhet konvertim/);
 assert.deepEqual(lookupDose('aom-child','amoxicillin',{form:'Tabletë'}),null);
 assert.deepEqual(lookupDose('cap-child-nonsevere','clarithromycin',{form:'Tabletë'}).lines,
  [['12–17 vjeç','250–500 mg','2 herë/ditë','5 ditë']]);
});
test('brand, clinical indication and route must match the same presentation in both panels',()=>{
 const smart=require('../antibiotiket-smart-search');
 const query=(search,filters={})=>smart.filterAntibiotics(all,{scope:'product',search,...filters},[],core);
 const before=JSON.stringify(data);
 assert.deepEqual(query('E-Mox').map(a=>a.name),['Amoxicillin']);
 assert.equal(query('E-Mox',{route:'PO'}).length,0);
 assert.equal(query('ALMACIN 1000').length,0);
 assert.equal(query('CLAREM 500')[0].products.length,1);
 assert.equal(query('KLACID LA',{indication:condition('Sinusit akut bakterial')}).length,0);
 const filters={indication:condition('Sinusit akut bakterial'),population:'Të rritur'};
 const t=tools();
 for(const brand of ['Betamox Plus','PANKLAV','KLACID LA']){
  const [item]=query(brand);assert(item);assert.equal(item.products.length,1);
  assert.equal(reference.summary(item,filters),'');
  for(const f of [filters,{...filters,allergies:['macrolide'],pregnancy:'nonpregnant'}]){
   assert.doesNotMatch(t.renderChoices(f,[item]),/abx-card-dose|data-choice-open=|abx-choice-products/);
  }
 }
 assert.match(t.renderChoices(filters,query('CLAREM 500')),/abx-card-dose/);
 assert.equal(JSON.stringify(data),before);
});
test('the product review overlay keeps separate packs and isolates disputed authorizations and malformed strengths',()=>{
 const products=all.flatMap(a=>a.products);
 const conflicts=products.filter(p=>p.registration==='PMA-181/20/03/2017');
 assert.equal(new Set(conflicts.map(p=>p.atc)).size,2);
 assert(conflicts.every(p=>core.reviewReason(p).includes('autorizimin')));
 const packs=products.filter(p=>p.registration==='RMA-3119/16/11/2022');
 assert.equal(new Set(packs.map(p=>p.packaging)).size,2);
 assert(!packs.some(core.reviewReason));
 assert.match(core.reviewReason(products.find(p=>p.brand==='PANKLAV')),/shifra/);
 assert.equal(products.filter(core.reviewReason).length,27);
 for(const p of products.filter(core.reviewReason)){
  assert(!core.referenceMatchesProduct({route:p.route,form:p.form},p));
 }
 const route=(ref,route)=>core.referenceMatchesProduct({route:ref},{status:'Active',route});
 assert(!route('IV','IM'));assert(!route('IM','IV'));
 assert(!route('IM','PARENTERAL — IV/IM për verifikim'));
 assert(route('IV / IM','IV (infuzion)'));assert(route('IM','IM'));
 assert(!core.sourceFormMatches('tabletë','Unknown'));
 assert(!core.sourceFormMatches('tabletë','Delayed release tablet'));
});

test('the catalog coverage and product reconciliation report match this release',()=>{
 require('node:child_process').execFileSync(process.execPath,[require.resolve('../scripts/audit-antibiotics-coverage'),'--check']);
});

const {readChild,presentations}=require('../antibiotiket-patient');
const kids='Fëmijë / adoleshentë';
const childContext=(age,weight,unit='years')=>({
 population:kids,patient:readChild(kids,age,unit,weight)
});
test('patient filter requires explicit completed age and measured kg, without inferring, rounding or persisting them',()=>{
 assert.equal(readChild('Të rritur','','years',''),null);
 assert.equal(readChild('','','years',''),null);
 for(const [age,weight,unit] of [['','12'],['3',''],['0','7'],['3','0'],['3','-12'],['3','0,'],['3','1e2'],
  ['4','12,5kg'],['3.5','12'],['18','65'],['216','44','months'],['2','9','days'],['2','5000']]){
  const ctx=childContext(age,weight,unit);
  assert.equal(ctx.patient.ready,false);
  assert.equal(lookupDose('aom-child','amoxicillin',ctx),null);
 }
 assert.equal(readChild('Të porsalindur','16','years','3.2').ready,false);
 assert.equal(childContext('3','12,5').patient.kg,12.5);
 assert.equal(childContext('11','7.125','months').patient.months,11);
 assert.deepEqual(childContext('5','18').patient.select([['unknown'],['5–11 vjeç · unknown']]),[]);
 const script=fs.readFileSync(require.resolve('../antibiotiket-patient'),'utf8');
 assert.doesNotMatch(script,/localStorage|sessionStorage|fetch\(|XMLHttpRequest|postMessage|console\./);
});
test('NICE bands track age and weight independently and retain only the original matched reference',()=>{
 for(const [months,label] of [[1,'1–11 muaj'],[11,'1–11 muaj'],[12,'1–4 vjeç'],[59,'1–4 vjeç'],[60,'5–17 vjeç'],[215,'5–17 vjeç']]){
  const result=lookupDose('aom-child','amoxicillin',childContext(String(months),'15','months'));
  assert.deepEqual(result.lines.map(l=>l[0]),[label]);
 }
 for(const [kg,dose] of [['7.9','7,5 mg/kg për dozë'],['8','62,5 mg'],['11','62,5 mg'],['12,5','125 mg'],['20','187,5 mg'],['40','250 mg']]){
  const ref=lookupDose('aom-child','clarithromycin',childContext('4',kg));
  assert.deepEqual(ref.lines.map(l=>l[1]),[dose]);
 }
 for(const kg of ['11.5','19.6','29,9','40.1'])assert.equal(lookupDose('aom-child','clarithromycin',childContext('4',kg)),null);
 assert.equal(lookupDose('aom-child','amoxicillin',{...childContext('3','12'),form:'Tabletë'}),null);
 assert.equal(lookupDose('aom-child','amoxicillin',{...childContext('3','12'),allergies:['penicillin']}),null);
 assert.equal(lookupDose('aom-child','clarithromycin',{...childContext('3','12'),pregnancy:'pregnancy'}),null);
});
test('age-limited and nonpregnant urinary profiles do not cross the 3 month or 16 year boundaries',()=>{
 const ctx=months=>({...childContext(String(months),'40','months'),pregnancy:'nonpregnant'});
 assert.equal(lookupDose('cystitis-child','nitrofurantoin',ctx(2)),null);
 assert.equal(lookupDose('cystitis-child','nitrofurantoin',ctx(3)),null);
 assert.equal(lookupDose('cystitis-child','cefalexin',ctx(2)),null);
 assert.ok(lookupDose('cystitis-child','cefalexin',ctx(3)));
 assert.equal(lookupDose('cystitis-child','nitrofurantoin',childContext('6','22')),null);
 for(const [p,older,drug] of [['cystitis-child','cystitis-women-nonpregnant','nitrofurantoin'],['pyelonephritis-child','pyelonephritis-oral-nonpregnant','cefalexin']]){
  assert.ok(lookupDose(p,drug,ctx(191)));
  assert.equal(lookupDose(p,drug,ctx(192)),null);
  assert.equal(lookupDose(older,drug,ctx(191)),null);
  assert.ok(lookupDose(older,drug,ctx(192)));
  assert.equal(lookupDose(older,drug,{...ctx(192),pregnancy:'pregnancy'}),null);
 }
});
test('brand selection keeps AKPPM identity and the exact co-amoxiclav ratio',()=>{
 const options=presentations(all,{},core).flatMap(g=>g.products);
 assert.deepEqual(options.map(p=>p.id).sort(),all.flatMap(a=>a.products).filter(p=>p.status==='Active'&&!core.reviewReason(p)).map(p=>p.id).sort());
 const f={...childContext('7','22'),indication:condition('Otit media akut'),picked:true};
 const groups=presentations(core.filterAntibiotics(all,f),f,core);
 const brand=name=>{const g=groups.find(x=>x.brand===name);return {...g.item,products:g.products};};
 const normal=brand('Betamox'),other=brand('Betamox Plus 400');
 assert.match(reference.summary(normal,f),/250\/62,5/);
 assert.equal(reference.summary(other,f),'');
 assert.equal(reference.presentationAges(other,f),'');
 assert.equal(reference.presentationAges(normal,f),'NICE NG91 · 6–11 vjeç');
 const younger={...f,...childContext('3','12,5')};
 assert.equal(reference.summary(normal,younger),'');
 assert.match(reference.missingReason(normal,younger),/6–11 vjeç/);
 assert.doesNotMatch(reference.missingReason(normal,younger),/mL|mg/);
 assert.equal(reference.summary(normal,{...f,incomplete:true}),'');
 assert.equal(reference.summary(normal,{...f,...childContext('7','')}),'');
 assert.equal(presentations([normal],{...f,allergies:['penicillin']},core).length,0);
});

test('AKPPM substance rows preserve every eligible registration, ATC identity and combination',()=>{
 const {organize}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core);
 const rows=organize(groups,new Set(),'',core.normalize);
 const names=rows.map(r=>r.name);
 assert.equal(names.length,new Set(groups.map(g=>g.item.name)).size);
 assert.equal(names.length,new Set(names).size);
 const products=rows.flatMap(row=>row.choices.flatMap(c=>{
  assert.equal(c.group.item.name,row.name);
  return c.group.products.map(p=>p.id);
 }));
 assert.deepEqual(products.sort(),all.flatMap(a=>a.products).filter(p=>p.status==='Active'&&!core.reviewReason(p)).map(p=>p.id).sort());
 const find=name=>rows.find(r=>r.name===name).choices;
 assert(new Set(find('Ciprofloxacin').map(c=>c.group.item.atc)).size>1);
 assert(find('Fusidic acid').some(c=>c.name==='Fusiderm'));
 assert(!find('Fusidic acid').some(c=>c.name==='Fusiderm H'));
 assert(find('Fusidic acid + Hydrocortisone').some(c=>c.name==='Fusiderm H'));
 assert(find('Amoxicillin').every(c=>!c.name.includes('AMOKLAVIN')));
 assert(find('Amoxicillin + Clavulanic acid').some(c=>c.name==='AMOKLAVIN BID'));
});
test('AKPPM search filters children locally and never restores an excluded product',()=>{
 const {organize}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core);
 const linked=new Set(groups.find(g=>g.brand==='CLAREM 500').products.map(p=>p.id));
 const query=term=>organize(groups,linked,term,core.normalize);
 assert.equal(query('')[0].name,'Clarithromycin');
 assert.equal(query('')[0].choices[0].name,'CLAREM 500');
 const results=query('  250   clAREM ');
 assert.deepEqual(results.map(r=>r.name),['Clarithromycin']);
 assert.deepEqual(results[0].choices.map(c=>c.name),['CLAREM 250']);
 assert.equal(results[0].linked,false);
 assert(query('J01FA09').some(r=>r.name==='Clarithromycin'));
 const filtered=presentations(all,{allergies:['macrolide']},core);
 assert.deepEqual(organize(filtered,linked,'CLAREM',core.normalize),[]);
});

test('a profile that needs confirmation points to the age group before a hidden pregnancy field',()=>{
 const filters={indication:condition('Cistit akut'),allergies:['penicillin']};
 const t=tools();
 t.handleChange({target:{dataset:{choiceProfile:filters.indication},value:'cystitis-women-nonpregnant'}});
 assert.match(t.renderChoices(filters),/Zgjidh grupmoshën te Pacienti/);
 assert.match(t.renderChoices({...filters,population:'Të rritur'}),/Konfirmo statusin te Pacienti/);
 assert.match(t.renderChoices({...filters,...childContext('3','12')}),/Konfirmo statusin te Pacienti/);
 assert.match(t.renderChoices({...filters,population:'Të rritur',pregnancy:'pregnancy'}),/Ky profil përjashton shtatzëninë/);
});

test('form and strength sublists partition every eligible pack while retaining raw AKPPM values',()=>{
 const {organize,variants}=require('../antibiotiket-substances');
 const {query}=require('../antibiotiket-strength');
 const groups=presentations(all,{},core),registered=groups.flatMap(g=>g.products);
 const linked=new Set(registered.filter((_,n)=>n%3===0).map(p=>p.id));
 const rows=organize(groups,linked,'',core.normalize),seen=[];
 for(const row of rows){
  for(const form of variants(row.choices,'formLabel',linked)){
   const strengths=variants(form.choices,'strength',linked);
   assert.equal(strengths.length,new Set(strengths.map(t=>t.name)).size);
   for(const strength of strengths){
    assert.equal(strength.linked,strength.choices.some(c=>c.linked));
    const aliases=new Set([strength.name,...strength.choices.map(c=>c.group.products[0].strength)]);
    const searches=[...aliases].map(value=>[value,query(value)]);
    for(const {group,linked:match} of strength.choices){
     assert.equal(group.item.name,row.name);
     assert.equal(match,group.products.some(p=>linked.has(p.id)));
     assert.equal(new Set(group.products.map(p=>p.strength)).size,1);
     for(const p of group.products){
      for(const [value,search] of searches)assert(search.matches?.(p.strength,group.item,p),row.name+' '+value+' → '+p.strength);
      assert.equal(p.formLabel,form.name);
      assert.equal(p.brand.trim(),group.brand);
      assert(group.item.products.includes(p));
      seen.push(p.id);
     }
    }
   }
  }
 }
 assert.deepEqual(seen.sort(),registered.map(p=>p.id).sort());
});
test('the picker scopes references and multi-term searches to one form and strength',()=>{
 const {organize,variants}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core);
 const pack=groups.find(g=>g.brand==='Amoxi-Denk').products.find(p=>p.strength==='500 mg');
 const linked=new Set([pack.id]);
 const search=q=>organize(groups,linked,q,core.normalize);
 const [form]=variants(search('Amoxi-Denk')[0].choices,'formLabel',linked);
 const strengths=variants(form.choices,'strength',linked);
 assert.deepEqual(strengths.map(s=>[s.name,s.linked]),[['500 mg',true],['1000 mg',false]]);
 assert.equal(search('amoxi-denk 1000mg')[0].linked,false);
 assert.deepEqual(search('amoxi-denk 500 1000'),[]);
 assert.deepEqual(search('ALMACIN ® kapsulë 250mg'),[]);
 const tablet=variants(search('J01FA09')[0].choices,'formLabel',linked).find(x=>x.name==='Tabletë');
 const options=variants(tablet.choices,'strength',linked);
 assert.deepEqual(options.map(s=>s.name),['250 mg','500 mg']);
 const brands=options[1].choices.map(c=>c.name);
 assert(brands.includes('CLAREM 500')&&brands.includes('DEKLARIT')&&!brands.includes('CLAREM 250'));
});

test('equivalent g and mg values share the same heading without losing brands or changing source strengths',()=>{
 const {organize,variants}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core),linked=new Set();
 const rowFor=(drug,form,search='')=>{
  const parent=organize(groups,linked,search,core.normalize).find(s=>s.name===drug);
  const match=variants(parent.choices,'formLabel',linked).find(f=>f.name===form);
  return variants(match.choices,'strength',linked);
 };
 const tablets=rowFor('Amoxicillin','Tabletë');
 assert.deepEqual(tablets.map(s=>[s.name,s.alias,s.choices.length]),[['500 mg',undefined,1],['1000 mg','1 g',12]]);
 const names=tablets[1].choices.map(c=>c.name);
 for(const q of ['1g','1 gr','1 G','1000 mg','1000mg']){
  const found=rowFor('Amoxicillin','Tabletë','Amoxicillin '+q);
  assert.equal(found.length,1);
  assert.deepEqual(found[0].choices.map(c=>c.name),names);
 }
 assert.equal(rowFor('Ceftriaxone','Pluhur për infuzion').find(s=>s.name==='2000 mg').choices.length,4);
 const iv=rowFor('Ceftriaxone','Pluhur për injeksion');
 assert.equal(iv.find(s=>s.name==='500 mg').choices.length,2);
 assert.equal(iv.find(s=>s.name==='1000 mg').choices.length,15);
 assert(iv.some(s=>s.name==='1 g/10 ml')&&iv.some(s=>s.name==='1000 mg/vial'));
 assert.equal(JSON.stringify(data),original);
});
test('strength comparison preserves concentrations, unit types, explicit components and exact decimal precision',()=>{
 const {describe,query}=require('../antibiotiket-strength');
 const key=value=>describe(value).key;
 for(const [a,b] of [['1 G','1000mg'],['0.50 g','500 mg'],['2.25 g','2250 mg'],['0.000123 g','0.123 mg'],
  ['4 g + 0.5 g','4g+500mg'],['1g/10 mL','1000 mg/10 ml'],['1g/vial','1000 mg/Vial']])assert.equal(key(a),key(b));
 for(const other of ['1 mg','1 mcg','1 gr','1000 IU','1000 mg/5 ml','1000 mg/vial','1 %','875 mg+125 mg','1.00001 g'])assert.notEqual(key('1 g'),key(other));
 assert.notEqual(key('1g/10 ml'),key('100 mg/ml'));
 assert.notEqual(key('4g+500mg'),key('500mg+4g'));
 assert.notEqual(key('4g+500mg'),key('4.5g'));
 assert(query('0,5g').matches('500 mg'));
 assert(!query('1g').matches('10 mg/1 g'));
 assert(!query('1g').matches('11 g'));
});
test('the catalog and the picker return the same equivalent tablet registrations and retain allergy filters',()=>{
 const smart=require('../antibiotiket-smart-search');
 const ids=(search,extra={})=>smart.filterAntibiotics(all,{search,form:'Tabletë',...extra},[],core)
  .filter(a=>a.name==='Amoxicillin').flatMap(a=>a.products.map(p=>p.id)).sort();
 const expected=ids('Amoxicillin 1000 mg');
 assert.equal(expected.length,12);
 for(const unit of ['1g','1 gr','1 g','1gr','1000mg'])assert.deepEqual(ids('Amoxicillin '+unit),expected);
 assert.deepEqual(ids('Amoxicillin 1 g',{allergies:['penicillin']}),[]);
 assert.deepEqual(ids('Amoxicillin 1g',{route:'IV'}),[]);
 // The disputed J01CR02 combination is excluded from numeric equivalence.
 assert.equal(ids('Amoxicillin 0.5g').length,1);
 assert.deepEqual(ids('Amoxicillin 0.5g'),ids('Amoxicillin 500mg'));
 assert.deepEqual(ids('Betaklav 0.5g'),[]);
 assert.equal(ids('Amoxi-Denk 1g',{scope:'product'}).length,1);
});

test('catalog and picker compare the entire concentration and preserve the source product',()=>{
 const smart=require('../antibiotiket-smart-search'),{organize}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core);
 const ids=rows=>rows.map(p=>p.id).sort();
 function compare(query){
  const picker=organize(groups,new Set(),query,core.normalize).flatMap(row=>row.choices.flatMap(c=>c.group.products));
  const catalog=smart.filterAntibiotics(all,{search:query},[],core).flatMap(a=>a.products);
  assert.deepEqual(ids(picker),ids(catalog),query);
  return picker;
 }
 const registered=groups.flatMap(g=>g.products);
 const target=registered.filter(p=>p.strength==='125 mg/5 ml');
 assert.equal(target.length,7);
 for(const query of ['125 mg/5 ml','125mg/5mL','0,125 g / 5 ml','0.125gr/5ml']){
  assert.deepEqual(ids(compare(query)),ids(target));
 }
 assert.deepEqual(ids(compare('Amoksicilin 125mg/5ml')),ids(target.filter(p=>p.brand==='Moxtid®')));
 const perMl=compare('3 mg/ml');
 assert.equal(perMl.length,8);
 assert(perMl.every(p=>p.strength.trim()==='3 mg/1 ml'));
 assert.deepEqual(ids(compare('1000 mg/3,5 ml')),ids(compare('1g/3.5ml')));
 for(const [count,queries] of [
  [7,['400 mg + 57 mg/5 ml','400mg/57mg/5ml','(400mg+57mg)/5ml']],
  [3,['Fosfomycin 3.g','Fosfomycin 3 g','Fosfomycin 3000mg']],
  [6,['500mg/125mg','500 mg + 125 mg']],
  [15,['875 mg/125 mg','875 mg+125mg','0.875g+0.125g']],
  [4,['Krem 0.1%+0.1%','Krem 1 mg/g+1 mg/g','Krem (1 mg+1 mg)/1 g','Krem 0,1 % + 0,1 %']],
  [3,['Pomadë (0.5mg+1mg)/g','Pomadë 0.05%+0.1%']],
  [4,['4 g/0.5 g','4g+500mg']]
 ]){
  const expected=ids(compare(queries[0]));
  assert.equal(expected.length,count,queries[0]);
  for(const term of queries.slice(1))assert.deepEqual(ids(compare(term)),expected,term);
 }
 assert.equal(compare('0.3%').length,6);
 for(const invalid of ['500 mg/5 ml','500mg//ml','3 mg/100 ml','57mg+400mg/5ml','125mg+125mg/5ml']){
  assert.deepEqual(compare(invalid),[],invalid);
 }
 for(const term of ['POLGYL 0.5%','KLAVUNAT BID 1000mg','Lendacin 1g','Moxtid® 125 mg/5 ml']){
  assert(compare(term).length>0,term);
 }
 assert.deepEqual(ids(compare('Lendacin 1000 mg')),ids(compare('Lendacin 1g')));
 assert.deepEqual(ids(compare('Lendacin 1gr')),ids(compare('Lendacin 1g')));
 assert.deepEqual(compare('KLAVUNAT BID 1000mg').map(p=>p.strength),['875 mg+125 mg']);
 assert(!compare('1000 mg').some(p=>p.brand==='KLAVUNAT BID 1000mg'));
 for(const [search,filters] of [['125mg/5ml',{route:'IV'}],['KLAVUNAT BID 1000mg',{allergies:['penicillin']}],
  ['Moxtid® 125 mg/5 ml',{form:'Tabletë'}],['3 mg/ml',{selectedOnly:true}]]){
  assert.deepEqual(smart.filterAntibiotics(all,{search,...filters},[],core),[]);
 }
 assert.equal(JSON.stringify(data),original);
});

test('every eligible registry strength remains searchable including literal-only labels',()=>{
 const {query}=require('../antibiotiket-strength');
 for(const {products} of presentations(all,{},core))for(const p of products){
  assert(query(p.strength).matches?.(p.strength),p.strength);
 }
});

test('exact ingredient searches exclude similar names even after narrowing the route or patient filters',()=>{
 const smart=require('../antibiotiket-smart-search'),{organize}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core);
 for(const name of ['Amoxicillin','Ampicillin','Ofloxacin','Levofloxacin','Norfloxacin','Erythromycin','Tetracycline']){
  const hits=smart.filterAntibiotics(all,{search:name},[],core);
  const names=[...new Set(hits.map(i=>i.name))].sort();
  assert(names.includes(name));
  assert(names.every(n=>n.split(' + ').includes(name)),name);
  // The catalog retains flagged entries for review. The picker excludes them.
  const eligible=[...new Set(presentations(hits,{},core).map(g=>g.item.name))].sort();
  assert.deepEqual(organize(groups,new Set(),name,core.normalize).map(r=>r.name).sort(),eligible);
  assert.deepEqual(smart.suggestions(all,{search:name},[],core).filter(s=>s.kind==='Substancë'&&!names.includes(s.value)),[]);
 }
 const filtered={search:'Ofloxacin',route:'IV'};
 assert.deepEqual(smart.filterAntibiotics(all,filtered,[],core),[]);
 assert.deepEqual(organize(presentations(all,filtered,core),new Set(),filtered.search,core.normalize),[]);
 assert(smart.filterAntibiotics(all,{search:'cefaleksinë'},[],core).some(a=>a.name==='Cefalexin'));
});

test('each reviewed notation has one strength row and preserves the exact product behind it',()=>{
 const {organize,variants}=require('../antibiotiket-substances');
 const groups=presentations(all,{},core),linked=new Set(['PRD-a18e69ecaf6695']);
 const rows=organize(groups,linked,'',core.normalize);
 function strengths(name,form){
  const substance=rows.find(r=>r.name===name);
  const branch=variants(substance.choices,'formLabel',linked).find(f=>f.name===form);
  const options=variants(branch.choices,'strength',linked);
  return Object.fromEntries(options.map(o=>[o.name,o.choices.length]));
 }
 assert.deepEqual(strengths('Fosfomycin','Granula'),{'3 g':3});
 assert.deepEqual(strengths('Amoxicillin + Clavulanic acid','Tabletë'),{'500 mg+125 mg':6,'875 mg+125 mg':15,'1000 mg':2});
 assert.deepEqual(strengths('Betamethasone + Gentamicin','Krem'),{'(0.5 mg+1 mg)/1 g':1,'(1 mg+1 mg)/1 g':4});
 assert.deepEqual(strengths('Silver sulfadiazine','Krem'),{'10 mg/1 g':6});
 assert.deepEqual(strengths('Betamethasone + Fusidic acid','Krem'),{'2%+0.1%':3});
 const [steroid]=organize(groups,linked,'Krem 1mg/g+1mg/g',core.normalize);
 const [selected]=steroid.choices.filter(c=>c.linked);
 assert.equal(selected.name,'Sterozinil');
 assert.equal(selected.group.products[0].strength,'0.1%+0.1%');
 assert.equal(JSON.stringify(data),original);
});

test('strength aliases require the right combination, denominator and percentage basis',()=>{
 const {describe,query}=require('../antibiotiket-strength');
 const pair=get('Betamethasone + Gentamicin'),cream={formLabel:'Krem'};
 const key=(value,item=pair,product=cream)=>describe(value,item,product).key;
 assert.notEqual(key('0.1%+0.1%',pair,{formLabel:'Pika okulare'}),key('(1 mg+1 mg)/1 g'));
 assert.notEqual(key('0.1%+0.1%',{name:'Other + Pair'}),key('(1 mg+1 mg)/1 g'));
 assert.notEqual(key('1 mg/g+1 mg/ml'),key('1 mg/g+1 mg/g'));
 assert.notEqual(key('1 mg/g+1 mg/g'),key('1 mg/ml+1 mg/ml'));
 assert.notEqual(key('500 mg/125 mg'),key('500 mg+125 mg'));
 assert.notEqual(key('1 % (10.18mg/g)',get('Silver sulfadiazine')),key('10 mg/g'));
 assert.notEqual(key('0.3 g'),key('3.g'));
 assert(!query('1000 mg').matches('875mg/125mg',get('Amoxicillin + Clavulanic acid'),{formLabel:'Tabletë'}));
 assert(!query('400mg/57mg').matches('(400mg+57mg)/5ml',get('Amoxicillin + Clavulanic acid'),{formLabel:'Suspension oral'}));
 assert(!query('1 mg/g+1 mg/g').matches('0.1%+0.1%',pair,{formLabel:'Pika okulare'}));
});

test('source options retain alternatives, full ranges, course length and daily-dose context',()=>{
 const formatter=tools().regimenInfo;
 const ref=id=>formatter(all.flatMap(a=>a.regimens).find(r=>r.id===id));
 assert.equal(ref('M125').duration,'10 ose 14 ditë');
 assert.equal(ref('M195').summary,'5 ose 7 mg/kg/ditë · 4 doza të barabarta/ditë');
 assert.equal(ref('M195').label,'Doza totale në 24 orë');
 assert.equal(ref('M140').summary,'15–20 mg TMP/kg/ditë · Në 4 doza të barabarta, çdo 6 orë · 14–21 ditë');
 assert.equal(formatter({id:'another',doseMin:5,doseMax:7,doseUnit:'mg/dozë',interval:'q8h',daysMin:10,daysMax:14}).summary,'5–7 mg/dozë · çdo 8 orë · 10–14 ditë');
 assert.equal(JSON.stringify(data),original);
});

test('legacy references require the actual brand, oral form, concentration or DS components',()=>{
 const byId=id=>all.flatMap(a=>a.regimens).find(r=>r.id===id);
 const matches=(id,p)=>core.referenceMatchesProduct(byId(id),p);
 for(const id of ['M114','M115','M232','M233','M263','M264','M181','M182','M186','M187','M279','M280','M281','M283','M284','M285','M205']){
  const drug=all.find(a=>a.regimens.some(r=>r.id===id));
  assert(!drug.products.some(p=>matches(id,p)),id);
  const ref=drug.indicationReferences.find(r=>r.legacyIds?.includes(id));
  assert(ref&&!drug.products.some(p=>core.referenceMatchesProduct(ref,p)),id);
 }
 const tablet=get('Azithromycin').products.find(p=>p.formLabel==='Tabletë');
 assert(matches('M114',{...tablet,strength:'600 mg'}));
 assert(!matches('M114',{...tablet,strength:'600 mg/5 ml'}));
 const nitro=get('Nitrofurantoin').products.find(p=>p.formLabel==='Suspension oral');
 assert(matches('M196',nitro));
 assert(matches('M205',{...nitro,strength:'50 mg/5 ml'}));
 const cotrim=get('Sulfamethoxazole + Trimethoprim');
 assert.deepEqual(cotrim.products.filter(p=>matches('M149',p)).map(p=>p.brand).sort(),['BACTRE®','Trimoks Fort']);
 assert(!cotrim.products.some(p=>matches('M151',p)&&p.strength.includes('400 mg')));
 assert(!matches('M149',{...cotrim.products.find(p=>p.brand==='Trimoks Fort'),strength:'960 mg'}));
 const fos=get('Fosfomycin');
 const uti=condition('Infeksione urinare');
 assert(!core.filterAntibiotics([fos],{indication:uti}).length);
 assert(!core.matchingRegimens(fos,{indication:uti}).length);
 for(const p of fos.products){
  assert(core.referenceMatchesProduct(profileById('cystitis-women-nonpregnant').rows.find(r=>r.substanceId===fos.id),p));
  assert(!globalThis.DRX_ANTIBIOTIC_PROTOCOLS.candidates(fos,uti,p,core).length);
 }
 assert.equal(JSON.stringify(data),original);
});

test('suspension source conflicts never supply a patient, picker shortcut or archived product dose',()=>{
 const t=tools();
 for(const [name,diagnosis,drug,source] of [
  ['Cefpodoxime','Faringjit','TRIDOX','ALIMS'],['Cefpodoxime','Tonsilit','TRIDOX','ALIMS'],
  ['Cefpodoxime','Sinusit bakterial','TRIDOX','ALIMS'],
  ['Nitrofurantoin','Cistit akut','PiYELOSEPTYL','Biofarma'],
  ['Nitrofurantoin','Infeksione urinare','PiYELOSEPTYL','Biofarma']
 ]){
  const a=get(name),p=a.products.find(p=>p.brand===drug&&p.formLabel==='Suspension oral');
  const item={...a,products:[p]},indication=condition(diagnosis);
  const filters={...childContext('6','20'),indication,pregnancy:'nonpregnant',picked:true};
  assert.equal(t.hasReference(item,filters),false);
  assert.equal(t.catalogDose(item,filters),'');
  assert(t.missingReason(item,filters).includes(drug));
  assert(t.sourceLink(item,filters).includes(source));
  assert.deepEqual(globalThis.DRX_ANTIBIOTIC_PROTOCOLS.candidates(a,indication,p,core),[]);
  assert(!a.products.filter(other=>other.formLabel==='Tabletë').some(other=>core.productCaution(other,indication)));
 }
 for(const id of ['M054','M055','M056','M093','M096','M194','M195']){
  const r=all.flatMap(a=>a.regimens).find(r=>r.id===id);
  assert(core.regimenHold(r));
  assert(!t.sourceWarning(r).includes('abx-dose-facts'));
 }
 assert(t.regimenCaution({id:'M125'}).includes('gi.org'));
 assert(t.regimenCaution({id:'M192'}).includes('gov.uk'));
});

test('co-trimoxazole in the two reviewed tablet strengths is searchable in both orders',()=>{
 const {organize,variants}=require('../antibiotiket-substances');
 const a=get('Sulfamethoxazole + Trimethoprim'),groups=presentations([a],{},core),set=new Set();
 const rows=q=>organize(groups,set,q,core.normalize)[0].choices;
 const form=variants(rows(''),'formLabel',set).find(r=>r.name==='Tabletë');
 assert.deepEqual(variants(form.choices,'strength',set).map(r=>[r.name,r.choices.length]),[['400 mg+80 mg',3],['800 mg+160 mg',2]]);
 for(const [a,b] of [['160mg+800mg','800mg+160mg'],['80mg+400mg','400mg+80mg']]){
  assert.deepEqual(rows(a).map(c=>c.group.id),rows(b).map(c=>c.group.id));
 }
});

test('adult monographs require matched presentations and never authorize individual signatures',()=>{
 const api=tools(),pairs=new Set();
 for(const base of all)for(const indication of base.conditionIds)for(const product of base.products){
  const filters={indication,population:'Të rritur',pregnancy:'nonpregnant',picked:true,allergies:[]};
  if(!core.productInView(base,product,filters))continue;
  const item={...base,products:[product]},state=api.selectionState(item,filters);
  if(!state.facts)continue;
  pairs.add(base.id+'/'+indication);
  assert.equal(state.facts.length,4);
  assert(state.facts.every(Boolean));
  assert(!state.linked);
  assert.match(api.sourceLink(item,filters),/https:\/\//);
  assert(!api.selectionState(item,{...filters,pregnancy:'pregnancy'}).facts);
  assert(!api.selectionState(item,{...filters,population:'Fëmijë / adoleshentë'}).facts);
  assert(!api.selectionState({...item,products:[{...product,strength:'?'}]},filters).facts);
 }
 assert.equal(pairs.size,32);
});

test('every indication pair has a directory source without crossing to another substance',()=>{
 const api=tools();
 let pairs=0;
 for(const item of all){
  for(const id of item.conditionIds){
   const html=api.indicationDocuments(item,id);
   assert.match(html,/href="https:\/\//,item.name+' '+id);
   assert.doesNotMatch(html,/data-signature|data-calculate/);
   pairs++;
  }
  assert.equal(api.indicationDocuments(item,'unknown'),'');
 }
 assert.equal(pairs,332);
});

test('directory documents respect the exact route, form, population and allergy constraints',()=>{
 const api=tools();
 const base=all.find(a=>a.atc==='S01AE01');
 const item={...base,products:base.products.filter(p=>p.brand==='UNIFLOX')};
 const eye=condition('Konjuktivit bakterial'),ear=condition('Otit ekstern bakterial');
 const links=(indication,filters)=>api.indicationDocuments(item,indication,filters);
 assert.match(links(eye,{route:'OPH'}),/827684c036d9/);
 assert.match(links(ear,{route:'OTIC'}),/2995a90a0f91/);
 assert.equal(links(eye,{route:'OTIC'}),'');
 assert.equal(links(ear,{route:'OPH'}),'');
 assert.equal(links(eye,{form:'Tabletë'}),'');
 assert.equal(links(eye,{population:'Të porsalindur'}),'');
 assert.equal(links(eye,{allergies:['quinolone']}),'');
 assert.equal(api.sourceLink(item,{indication:eye,route:'OTIC'}),'');
 const cef=get('Cefpodoxime');
 assert.doesNotMatch(api.indicationDocuments(cef,condition('Faringjit'),{form:'Suspension oral'}),/ce5646cb/);
});
