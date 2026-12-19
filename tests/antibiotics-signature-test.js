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
 assert.equal(line(clari,7),'Merr 1 tabletë nga goja, 2 herë në ditë, për 7 ditë.');
 assert.equal(line(clari,5),'');
 const metro=plan('Anaerobex','500 mg','Trikomoniazë');
 assert(metro.choose);
 assert.deepEqual(metro.options.map(o=>o.label),['Gra','Burra']);
 assert.equal(line(metro,7),line(clari,7));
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
 assert.equal(line(cef,3),'Jepi 2,5 mL nga goja, 3 herë në ditë, për 3 ditë.');
 const combo=plan('Betamox','(250 mg+62.5 mg)/5 ml','Otit media akut',patient(7,22));
 assert(combo.choose);
 assert.match(line(combo,6),/5 mL.+3 herë/);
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
 for(const patch of [{status:'Suspended'},{route:'IV'},{strength:'250 mg'},{form:'Modified-release tablet'},{substanceId:'x'},{issues:'check'}]){
  assert(!sig.plan({...context,item:{...context.item,products:[{...p,...patch}]}},core)?.options);
 }
 assert(!sig.plan({...context,url:''},core));
 assert(!sig.plan({...context,lines:[['1–4 vjeç','250 mg në 24 orë','3 herë/ditë','5 ditë']]},core)?.options);
 assert(!plan('TRIDOX','40 mg/5 ml','Faringjit',patient(4,18))?.options);
 assert(!plan('PiYELOSEPTYL','25 mg/5 ml','Cistit akut',patient(4,18))?.options);
 assert(!plan('CLAREM 500','500 mg','Sinusit akut bakterial',null,{pregnancy:'pregnancy'})?.options);
 assert(plan('CLAREM 500','500 mg','Sinusit akut bakterial',null,{pregnancy:''}).statusNeeded);
 assert(!plan('Anaerobex','500 mg','Amebiazë intestinale akute')?.options);
 assert.doesNotMatch(fs.readFileSync(require.resolve('../antibiotiket-signature'),'utf8'),/localStorage|sessionStorage|fetch\(|postMessage|console\.|innerHTML/);
});
test('the review matrix covers every quick-reference indication, including the four exceptions',()=>{
 const {rows,report}=require('../scripts/audit-antibiotic-signatures').audit();
 assert.equal(report,fs.readFileSync(require.resolve('../docs/antibiotics-signature.md'),'utf8'));
 assert.deepEqual(rows.filter(r=>!r.count).map(r=>r.substance).sort(),['Metronidazole',...Array(3).fill('Phenoxymethylpenicillin')]);
 assert.equal(new Set(rows.map(r=>r.indication)).size,19);
});
