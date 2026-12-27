'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const core=require('../antibiotiket-catalog-core');
const {readChild}=require('../antibiotiket-patient');
const signature=require('../antibiotiket-signature');
globalThis.DRX_ABX_DOSE_REFERENCES=require('../antibiotiket-dose-references');
globalThis.DRX_ANTIBIOTIC_DOSE_ENGINE=require('../antibiotiket-dose-engine');
require('../antibiotiket-catalog-data');
require('../antibiotiket-choices-data');
require('../antibiotiket-protocols');
require('../antibiotiket-clinical-tools');
const data=globalThis.DRX_ANTIBIOTIC_CATALOG,choices=globalThis.DRX_ANTIBIOTIC_CHOICES;
const all=core.withChoiceReferences(data.antibiotics,choices,data.conditions);
const options={core,all,choices,esc:String,link:url=>url,conditions:new Map(data.conditions.map(c=>[c.id,c.name]))};
const tools=globalThis.DRX_ANTIBIOTIC_CLINICAL_TOOLS.create(options);
const child='Fëmijë / adoleshentë';
const filters=(indication,extra={})=>({picked:true,population:'Të rritur',pregnancy:'nonpregnant',indication,...extra});
function pack(brand,strength){
 const matches=p=>p.brand===brand&&(!strength||p.strength.trim()===strength);
 const base=all.find(a=>a.products.some(matches));
 assert(base,brand);
 return {...base,products:[base.products.find(matches)]};
}
function patch(item,fields){return {...item,products:[{...item.products[0],...fields}]};}

test('adult excerpts use the matching label, indication and registration without authorizing a draft',()=>{
 const examples=[
  [pack('ALMACIN ®','500 mg'),'COND-f2488c3b7e58','13501/smpc',['500 mg–1 g nga goja','çdo 8 orë','14 ditë (10–21)'],/faza e hershme/],
  [pack('ALMACIN ®','500 mg'),'COND-0d3eea5d8274','13501/smpc',['2 g nga goja','dozë e vetme','30–60 minuta para procedurës'],/rrezikun kardiak/],
  [pack('Levoximed','0.5 %'),'COND-81141d4b6e24','10520/smpc',['1–2 pika në syrin e prekur','ditët 1–2 çdo 2 orë gjatë zgjimit, deri në 8 herë në ditë. Ditët 3–5 nga 4 herë në ditë','zakonisht 5 ditë'],/Nuk vlen për veshin/],
  [pack('DexaTobrom'),'COND-00af28dd85d3','15924/smpc',['1 pikë në qesen konjuktivale','çdo 4–6 orë gjatë zgjimit','14 ditë, maksimumi 24 ditë'],/sipas okulistit/],
  [pack('AKNEFLOKS'),'COND-9b099e2df466','64291.html',['Shtresë e hollë mbi lezionet e akneve','në mëngjes dhe para gjumit','deri në 8 javë'],/gjidhënies/]
 ];
 for(const [item,id,source,regimen,scope] of examples){
  const f=filters(id),state=tools.selectionState(item,f);
  assert.deepEqual(state.facts.slice(0,3),regimen);
  assert.match(state.facts[3],scope);
  assert(tools.sourceLink(item,f).includes(source));
  assert(!state.linked);
  assert.equal(tools.catalogDose(item,f,()=>assert.fail('A monograph cannot supply a signature')),'');
  for(const override of [{pregnancy:'pregnancy'},{population:child},{allergies:core.allergyGroups(item)},
   {incomplete:true},{form:'Unknown'},{route:'IV'},{picked:false}]){
   assert(!tools.selectionState(item,{...f,...override}).facts);
  }
  for(const override of [{registration:''},{substanceId:'other'},{atc:'other'},{strength:'?'},{form:'Modified release tablet'},{status:'Inactive'}]){
   assert(!tools.selectionState(patch(item,override),f).facts);
  }
  for(const override of [{url:'https://example.invalid'},{populations:[child]}]){
   const different={...item,indicationReferences:item.indicationReferences.map(r=>({...r,...override}))};
   assert(!tools.selectionState(different,f).facts);
  }
 }
});

test('ocular, oral and skin excerpts do not transfer to another formulation or component order',()=>{
 const eye=filters('COND-81141d4b6e24');
 assert(!tools.selectionState(pack('Levoximed','500 mg'),eye).facts);
 assert(!tools.selectionState(pack('Levoximed','0.5 %'),{...eye,route:'OTIC'}).facts);
 assert(tools.selectionState(pack('Levoximed','0.5 %'),{...eye,route:'OPH'}).facts);
 const cataract=filters('COND-00af28dd85d3');
 for(const item of [pack('TOBRADEX'),pack('ToboDexin','3 mg/ml+1 mg/ml')])assert(tools.selectionState(item,cataract).facts);
 assert(!tools.selectionState(pack('ToboDexin','(3 mg+1 mg)/1 g'),cataract).facts);
 assert(!tools.selectionState(patch(pack('DexaTobrom'),{activeIngredient:'Tobramycin, Dexamethasone'}),cataract).facts);
 for(const p of [pack('Moxtid®','500 mg'),pack('Amoxi-Denk','500 mg'),pack('Moxtid®','250 mg')])
  assert(!tools.selectionState(p,filters('COND-f2488c3b7e58')).facts);
 const pending=tools.selectionState(pack('AKNEFLOKS'),filters('COND-9b099e2df466',{pregnancy:''}));
 assert(pending.needsStatus&&pending.monographOnly);
 assert(!pending.facts&&!pending.linked);
 assert.match(tools.selectionState(pack('VALDOCEF','500 mg'),filters('COND-8a91311af40c')).facts[3],/i pakomplikuar/);
 assert.match(tools.selectionState(pack('LINEZAN'),filters('COND-e4dfad5bf4c5')).facts[3],/konfirmim mikrobiologjik/);
});

test('an incomplete selection or mismatched source cannot expose a numerical regimen',()=>{
 const item=pack('CLAREM 500'),f=filters('COND-09ff5a5ec8e3');
 assert(tools.selectionState(item,{...f,pregnancy:''}).needsStatus);
 assert(tools.selectionState(pack('DOVICIN'),{...f,pregnancy:''}).preview);
 assert(tools.hasReference(item,f));
 for(const extra of [{pregnancy:'unknown'},{population:child},{population:''},{incomplete:true},
  {patient:readChild(child,'7','years','25')}]){
  assert.equal(tools.catalogDose(item,{...f,...extra}),'');
 }
 assert.equal(tools.catalogDose({...item,products:[...item.products,...item.products]},f),'');
 for(const override of [{registration:''},{activeIngredient:''},{atc:'other'},{substanceId:'other'}])
  assert.equal(tools.catalogDose(patch(item,override),f),'');
 const changed=structuredClone(choices);
 changed.sources.find(s=>s.id==='CHOICE-NG79').url='https://www.nice.org.uk/guidance/ng91/chapter/Recommendations';
 const references=globalThis.DRX_ABX_DOSE_REFERENCES.create({...options,choices:changed});
 assert.equal(references.summary(item,f),'');
});

test('fixed source amounts remain readable without implying a divisible tablet',()=>{
 for(const [item,indication] of [[pack('Amoxi-Denk','1000 mg'),'COND-63dfd289a42f'],
  [pack('Ciflosin','750 mg'),'COND-11cde143207a'],[pack('TRIDOX','200 mg'),'COND-25908ace4baa']]){
  const contexts=[],html=tools.catalogDose(item,filters(indication),ctx=>contexts.push(ctx));
  assert.match(html,/Mos e ndaj/);
  assert.equal(contexts.length,1);
  assert(!signature.plan(contexts[0],core)?.options);
 }
 const tablet=tools.catalogDose(pack('TRIDOX','100 mg'),filters('COND-25908ace4baa'));
 assert.match(tablet,/ce5646cb-a450-4c2c-8499-6ecf71b12b0e/);
 assert.match(tablet,/Tabletat merren me ushqim/);
 assert.match(tablet,/insuficiencë renale të rëndë ose hemodializë/);
 assert.doesNotMatch(tablet,/Mos e ndaj|edf589b2/);
 assert.equal(tools.catalogDose(pack('TRIDOX','40 mg/5 ml'),filters('COND-25908ace4baa')),'');
});
