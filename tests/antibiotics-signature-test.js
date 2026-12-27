'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs');
const core=require('../antibiotiket-catalog-core');
const {readChild}=require('../antibiotiket-patient');
const sig=require('../antibiotiket-signature');
require('../antibiotiket-catalog-data');
require('../antibiotiket-choices-data');
const data=globalThis.DRX_ANTIBIOTIC_CATALOG,choices=globalThis.DRX_ANTIBIOTIC_CHOICES;
const refs=require('../antibiotiket-dose-references').create({core,choices,esc:String,link:u=>u});
const all=core.withChoiceReferences(data.antibiotics,choices,data.conditions);
const child='Fëmijë / adoleshentë',adult='Të rritur';
const patient=(age,weight,unit='years')=>readChild(child,String(age),unit,String(weight));
function select(brand,strength,diagnosis,kid=null,extra={}){
 const indication=data.conditions.find(c=>c.name===diagnosis).id;
 const match=p=>p.brand===brand&&p.strength.trim()===strength;
 const base=all.find(i=>i.products.some(match));
 assert(base,brand+' '+strength);
 const item={...base,products:[base.products.find(match)]};
 const filters={picked:true,patient:kid,population:kid?child:adult,indication,allergies:[],pregnancy:'nonpregnant',...extra};
 const contexts=[];
 refs.summary(item,filters,undefined,false,c=>contexts.push(c));
 assert(contexts.length<=1);
 return contexts[0];
}
const plan=(...args)=>sig.plan(select(...args),core);
const line=(plan,days,index=0)=>sig.sentence(plan,plan?.options?.[index],days);
test('fixed tablets, changing schedules, single doses and separated context choices',()=>{
 const clari=plan('CLAREM 500','500 mg','Infeksion i këmbës diabetike pa osteomielit shoqërues');
 assert.equal(line(clari,7),'Merr 1 tabletë nga goja, çdo 12 orë, për 7 ditë.');
 assert.equal(line(clari,5),'');
 const metro=plan('Anaerobex','500 mg','Trikomoniazë');
 assert(metro.choose);
 assert.deepEqual(metro.options.map(o=>o.label),['Gra','Burra']);
 assert.equal(line(metro,7),'Merr 1 tabletë nga goja, 2 herë në ditë, për 7 ditë.');
 assert.equal(line(metro,0,1),'Merr 4 tableta nga goja, vetëm një herë.');
 assert.equal(line(metro,7,1),'');
 assert.equal(line(metro,0),'');
 const doxy=all.find(i=>i.atc==='J01AA02').products.find(p=>p.formLabel==='Kapsulë'&&p.strength==='100 mg');
 assert.equal(line(plan(doxy.brand,'100 mg','Sinusit akut bakterial'),5),'Ditën e parë, merr 2 kapsula njëherësh. Nga dita 2 deri në ditën 5, merr 1 kapsulë 1 herë në ditë.');
 for(const brand of ['BERNY','urocare','Rebetyn']){
  assert.match(line(plan(brand,brand==='Rebetyn'?'3.g':'3 g','Cistit akut'),0),/1 qeseje/);
 }
 assert.match(line(plan('Fusindac','2 %','Impetigo',patient(3,13)),5),/lëkurën e prekur 3 herë/);
});
test('oral volume follows fixed source dose, age, strength and duration with no inferred split',()=>{
 const amox=(kid,diagnosis='Otit media akut')=>plan('ALMACIN ®','250 mg/5 ml',diagnosis,kid);
 assert.equal(line(amox(patient(3,14)),7),'Jepi 5 mL nga goja, 3 herë në ditë, për 7 ditë.');
 assert.equal(line(amox(patient(3,14)),3),'');
 assert.match(line(amox(patient(5,19)),5),/10 mL/);
 assert.match(line(amox(patient(10,9,'months')),6),/2,5 mL/);
 assert.match(line(amox(patient(3,14),'Pneumoni e fituar në komunitet'),3),/5 mL/);
 assert.equal(line(amox(patient(3,14),'Pneumoni e fituar në komunitet'),7),'');
 assert.match(line(plan('Moxtid®','125 mg/5 ml','Otit media akut',patient(3,14)),7),/10 mL/);
 const cef=plan('CEF®','250 mg/5 ml','Cistit akut',patient(3,13));
 assert(cef.choose);
 assert.equal(line(cef,3),'Jepi 2,5 mL nga goja, çdo 8 orë, për 3 ditë.');
 const combo=plan('Betamox','(250 mg+62.5 mg)/5 ml','Otit media akut',patient(7,22));
 assert(combo.choose);
 assert.match(line(combo,6),/5 mL.+çdo 8 orë/);
 assert(!plan('Betamox','(250 mg+62.5 mg)/5 ml','Otit media akut',patient(7,42))?.options);
 assert(!plan('Amoxi-Denk','1000 mg','Pneumoni e fituar në komunitet')?.options);
});
test('pediatric weight tables are discrete, never rounded, estimated or reused for another formulation',()=>{
 const clari=kg=>plan('KLAMER','250 mg/5 ml','Otit media akut',patient(3,kg));
 for(const [kg,qty] of [[8,'1,25'],[12,'2,5'],[20,'3,75'],[30,'5']])assert(line(clari(kg),5).includes('Jepi '+qty+' mL'));
 for(const kg of [7,11.5,19.5,29.9,41,'','0','-1'])assert(!clari(kg)?.options);
 assert(!plan('KLAMER','250 mg/5 ml','Otit media akut',patient(4,8,'months'))?.options);
 const azi=kg=>plan('AZITRE','200 mg/5 ml','Tonsilit',patient(8,kg));
 assert(azi(25).choose);
 assert.match(line(azi(25),5),/7,5 mL/);
 for(const kg of [24.99,25.01,35,42])assert(!azi(kg)?.options);
 assert(!plan('Hemomycin','100 mg/5 ml','Tonsilit',patient(8,25))?.options);
});
test('no draft survives a contraindication, incomplete selection, missing source, unsupported release or source disagreement',()=>{
 const params=['ALMACIN ®','250 mg/5 ml','Otit media akut',patient(3,12)];
 const context=select(...params),p=context.item.products[0];
 for(const f of [{picked:false},{incomplete:true},{allergies:['penicillin']},{patient:null},{population:adult}])assert(!plan(...params,f)?.options);
 for(const patch of [{status:'Suspended'},{route:'IV'},{strength:'250 mg'},{form:'Modified-release tablet'},{substanceId:'x'},{issues:'check'},
  {strength:null},{registration:' '},{activeIngredient:''},{clinicalStatus:'Bllokuar'}]){
  assert(!sig.plan({...context,item:{...context.item,products:[{...p,...patch}]}},core)?.options);
 }
 assert(!sig.plan({...context,url:''},core));
 assert(!sig.plan({...context,lines:[['1–4 vjeç','250 mg në 24 orë','3 herë/ditë','5 ditë']]},core)?.options);
 for(const lines of [null,[],[null],[[null,'250 mg','3 herë/ditë','5 ditë']]])assert.equal(sig.plan({...context,lines},core),null);
 assert(!plan('TRIDOX','40 mg/5 ml','Faringjit',patient(4,18))?.options);
 assert(!plan('PiYELOSEPTYL','25 mg/5 ml','Cistit akut',patient(4,18))?.options);
 assert.equal(line(plan('Anaerobex','500 mg','Amebiazë intestinale akute'),5),'');
 assert.doesNotMatch(fs.readFileSync(require.resolve('../antibiotiket-signature'),'utf8'),/localStorage|sessionStorage|fetch\(|postMessage|console\.|innerHTML/);
});
test('a restricted NICE row cannot bypass the status check with a missing or stale context',()=>{
 const args=['CLAREM 500','500 mg','Sinusit akut bakterial',null];
 const context=select(...args);
 assert(sig.plan(context,core).options);
 // The lookup does not capture an ineligible row, even before the signature check.
 for(const pregnancy of ['pregnancy',''])assert.equal(select(...args,{pregnancy}),undefined);
 const filters={...context.filters,pregnancy:''};
 assert.deepEqual(sig.plan({...context,filters},core),{statusNeeded:true});
 assert.equal(sig.plan({...context,filters:{...filters,pregnancy:'pregnancy'}},core),null);
 for(const row of [undefined,{...context.row,context:''}])assert.equal(sig.plan({...context,row,filters},core),null);
});
test('adjunct references do not give instructions before pregnancy status is known',()=>{
 for(const args of [
  ['AZITRO','250 mg','Faringjit',null],['AZITRE','200 mg/5 ml','Tonsilit',patient(8,25)],
  ['TRIDOX','100 mg','Tonsilit',null],['Anaerobex','500 mg','Trikomoniazë',null]
 ]){
  assert.deepEqual(plan(...args,{pregnancy:''}),{statusNeeded:true});
  assert(!plan(...args,{pregnancy:'pregnancy'})?.options);
  assert(!plan(...args,{pregnancy:'unknown'})?.options);
  assert(plan(...args,{pregnancy:'nonpregnant'}).options);
 }
});
test('cefpodoxime tablets only accept a tablet reference in the reviewed age bands',()=>{
 const suspension='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edf589b2-f796-4522-a5e6-2bd0a833922f';
 for(const [indication,strength] of [['Faringjit','100 mg'],['Tonsilit','100 mg'],['Sinusit bakterial','200 mg']]){
  assert(!plan('TRIDOX',strength,indication,patient(12,45))?.options);
  for(const kid of [null,patient(13,48)]){
   const context=select('TRIDOX',strength,indication,kid);
   assert.match(context.url,/ce5646cb-a450-4c2c-8499-6ecf71b12b0e$/);
   assert(sig.plan(context,core).options);
   assert(!sig.plan({...context,url:suspension},core)?.options);
  }
 }
});
test('a pediatric liquid row cannot be reused for a capsule or an invalid patient',()=>{
 const context=select('ALMACIN ®','250 mg/5 ml','Otit media akut',patient(3,14));
 const product=all.find(i=>i.id===context.item.id).products.find(p=>p.id==='PRD-4b6fea3bcdf776');
 assert.equal(product.form,'Capsule');
 assert.equal(sig.plan({...context,item:{...context.item,products:[product]}},core),null);
 assert.equal(sig.plan({...context,population:adult},core),null);
 for(const patch of [{months:0},{months:216},{months:4.5},{kg:0},{kg:NaN},{kg:301},{select:undefined}]){
  const filters={...context.filters,patient:{...context.filters.patient,...patch}};
  assert.equal(sig.plan({...context,filters},core),null);
 }
 assert(plan('HICONCIL ®','250 mg','Pneumoni e fituar në komunitet',patient(12,40)).options);
 // The 16+ urinary table is deliberately shared with older adolescents.
 for(const age of [16,17])assert(plan('BERNY','3 g','Cistit akut',patient(age,60)).options);
});
test('the review matrix covers every quick-reference indication, including conditional product-specific examples',()=>{
 const {rows,report}=require('../scripts/audit-antibiotic-signatures').audit();
 assert.equal(report,fs.readFileSync(require.resolve('../docs/antibiotics-signature.md'),'utf8'));
 assert.equal(rows.filter(r=>r.count).length,54);
 assert.equal(rows.filter(r=>r.kinds[0].has('iu')).length,3);
 assert.equal(new Set(rows.map(r=>r.indication)).size,19);
});

test('amoxicillin comparison ranges can only suppress a fixed example',()=>{
 const otitis=(age,kg)=>plan('ALMACIN ®','250 mg/5 ml','Otit media akut',patient(age,kg));
 for(const [age,kg] of [[3,8.333],[3,37.501],[6,14],[6,16.666],[3,41]]){
  const draft=otitis(age,kg);
  assert(!draft.options);
  assert.match(draft.reason,/peshën/);
 }
 for(const [age,kg] of [[3,8.334],[3,37.5],[6,16.667],[12,40]])assert(otitis(age,kg).options);
 const combo=kg=>plan('Betamox','(250 mg+62.5 mg)/5 ml','Otit media akut',patient(7,kg));
 for(const kg of [12.49,37.501,40])assert(!combo(kg).options);
 for(const kg of [12.5,37.5])assert(combo(kg).options);
});
test('adult Ospen instructions use distinct IU sources, exact packs and explicit eligibility',()=>{
 const gas=['OSPEN 1.5 - Filmtabletten','1500000 IU','Faringjit streptokoksik'];
 const sinus=['OSPEN 1.0 - Filmtabletten','1000000 IU','Sinusit akut bakterial'];
 for(const args of [gas,[gas[0],gas[1],'Tonsilit streptokoksik'],sinus]){
  const ctx=select(...args),draft=sig.plan(ctx,core),p=ctx.item.products[0];
  const day=args===sinus?5:10,max=args===sinus?160:120;
  const line=(weight,confirmIU=true,days=day)=>sig.sentence(draft,draft.options[0],days,{weight,confirmIU});
  for(const w of ['','-1',40,'1e2',max+0.001,'70 kg','70..1'])assert.equal(line(w),'');
  assert.equal(line(70,false),'');
  assert.equal(line(70,true,day===5?10:5),'');
  for(const w of ['40,001',70,max])assert.match(line(w),args===sinus?/4 herë.+5 ditë/:/çdo 12 orë.+10 ditë/);
  for(const patch of [{registration:'x'},{manufacturer:'x'},{activeIngredient:'x'},{strength:'500 mg'},{packaging:'x'},{id:'x'}]){
   assert(!sig.plan({...ctx,item:{...ctx.item,products:[{...p,...patch}]}},core)?.options);
  }
  assert(!sig.plan({...ctx,url:'https://example.test'},core)?.options);
  assert(!plan(...args,patient(14,49))?.options);
  for(const extra of [{allergies:['penicillin']},{pregnancy:'pregnancy'},{pregnancy:''}])assert(!plan(...args,null,extra)?.options);
 }
 assert(!plan(gas[0],gas[1],sinus[2])?.options);
 assert(!plan(sinus[0],sinus[1],gas[2])?.options);
 assert(!plan('OSPEN ® 1500',gas[1],gas[2])?.options);
});
test('equal halves are confined to the verified reference pair and exact Anaerobex presentation',()=>{
 const ctx=select('Anaerobex','500 mg','Amebiazë intestinale akute'),p=ctx.item.products[0];
 const draft=sig.plan(ctx,core),option=draft.options[0];
 assert.equal(sig.sentence(draft,option,7),'');
 assert.equal(sig.sentence(draft,option,7,{confirmIU:true}),'');
 assert.equal(sig.sentence(draft,option,11,{confirmSplit:true}),'');
 assert.match(sig.sentence(draft,option,5,{confirmSplit:true}),/1 tabletë e gjysmë/);
 for(const patch of [{registration:'x'},{brand:'x'},{id:'x'},{form:'Tablet'},{strength:'400 mg'},{packaging:'x'},{manufacturer:'x'}]){
  assert(!sig.plan({...ctx,item:{...ctx.item,products:[{...p,...patch}]}},core)?.options);
 }
 assert(!sig.plan({...ctx,lines:[['','750 mg','3 herë/ditë','5–10 ditë']]},core)?.options);
 assert(!sig.plan({...ctx,url:'https://example.test'},core)?.options);
});

test('fixed totals are per day, independent of the chosen course length or tablets per dose',()=>{
 const draft=plan('DUOCLAV','500 mg+125 mg','Pielonefrit akut');
 const [o]=draft.options;
 const r=sig.summary(draft,o,7);
 assert.equal(r.instruction,'Merr 1 tabletë nga goja, çdo 8 orë, për 7 ditë.');
 assert.equal(r.daily,'Gjithsej 3 tableta në ditë.');
 assert.match(r.timingUrl,/northernlincolnshireapc/);
 assert.equal(sig.summary(draft,o,10).daily,r.daily);
 for(const d of [null,0,5,11])assert.equal(sig.summary(draft,o,d),null);
 assert.equal(sig.summary(draft,{...o},7),null);
 const two=plan('CLAREM 250','250 mg','Infeksion i këmbës diabetike pa osteomielit shoqërues');
 const double=sig.summary(two,two.options[0],7);
 assert.match(double.instruction,/2 tableta.+çdo 12 orë/);
 assert.equal(double.daily,'Gjithsej 4 tableta në ditë.');
 const mr=plan('Magromag','100 mg','Cistit akut');
 assert.equal(sig.summary(mr,mr.options[0],3).daily,'Gjithsej 2 kapsula në ditë.');
 assert.match(line(mr,3),/çdo 12 orë/);
 const adultAmox=plan('Amoxi-Denk','500 mg','Pneumoni e fituar në komunitet');
 assert.match(line(adultAmox,5),/çdo 8 orë/);
 for(const brand of ['AMOKLAVIN BID','AMOKSIKLAV® 2X','MOXTIKLAV-BID']){
  const unresolved=plan(brand,'500 mg+125 mg','Pielonefrit akut');
  assert.match(unresolved.reason,/sa herë në ditë/);
  assert.equal(sig.summary(unresolved,null,7),null);
 }
});
test('volumes remain exact, daily frequency alone never sets clock hours, and single doses have no daily total',()=>{
 const amox=plan('ALMACIN ®','250 mg/5 ml','Otit media akut',patient(10,9,'months'));
 assert.deepEqual(sig.summary(amox,amox.options[0],7),{
  instruction:'Jepi 2,5 mL nga goja, 3 herë në ditë, për 7 ditë.',daily:'Gjithsej 7,5 mL në ditë.',timingUrl:''
 });
 const clari=plan('KLAMER','250 mg/5 ml','Otit media akut',patient(3,8));
 assert.equal(sig.summary(clari,clari.options[0],5).daily,'Gjithsej 2,5 mL në ditë.');
 const metro=plan('Anaerobex','500 mg','Trikomoniazë');
 assert.equal(sig.summary(metro,metro.options[1],0).daily,'');
 assert.equal(sig.summary(metro,metro.options[0],7).timingUrl,'');
 const split=plan('Anaerobex','500 mg','Amebiazë intestinale akute');
 assert.equal(sig.summary(split,split.options[0],7),null);
 assert.equal(sig.summary(split,split.options[0],7,{confirmSplit:true}).daily,'Gjithsej 4,5 tableta në ditë.');
});
