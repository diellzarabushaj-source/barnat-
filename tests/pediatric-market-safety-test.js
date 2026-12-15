'use strict';
const assert=require('node:assert/strict');
const market=require('../lib/pediatric-market-catalog');
const server=require('../lib/pediatric-common-calculate-handler');
const clinicalAudit=require('../data/pediatric-clinical-audit-v1.json');
const original=JSON.stringify(clinicalAudit);
const reference=market.withMarket({
  ...require('../data/pediatric-common-drugs-reference.json'),
  weightAgeDefaults:require('../data/pediatric-weight-age-defaults.json'),
  clinicalAudit,
},require('./fixtures/pediatric-market-products-20261016'));
assert.equal(JSON.stringify(clinicalAudit),original,'Do not rewrite the frozen clinical source.');
const drugs=reference.marketCatalog.drugs;
const revision=server.revisionOf(reference);
const variants=name=>drugs.find(d=>d.name===name).forms.flatMap(f=>f.variants);
function liquid(name,mgML) {
  return variants(name).find(v=>v.schemes.length && v.form.route==='oral'
    && v.concentration.value/v.concentration.perML===mgML);
}
function dose(name,v,index,weight,age,ageUnit='year',overrides={}) {
  return server.calculate(reference,{referenceRevision:revision,drugName:name,variantId:v.id,optionIndex:index,
    weight,age,ageUnit,ageConfirmed:true,safetyConfirmed:true,...overrides});
}
const para=liquid('Paracetamol',24);
const par=(...args)=>dose('Paracetamol',para,para.schemes[0].index,...args);
const ibu=liquid('Ibuprofen',20);
const ib=(scheme,...args)=>dose('Ibuprofen',ibu,ibu.schemes[scheme].index,...args);
function limits(result,min,max,day){
  assert.equal(result.error,undefined);
  assert.deepEqual([result.doseMin,result.doseMax,result.dailyCap],[min,max,day]);
}
limits(par(12,2),180,180,720);
assert.equal(par(12,2).selectedMeasure.max,7.5);
limits(par('3,5',20,'day'),35,35,140);
limits(par('4',45,'day'),60,60,240);
limits(par(90,14),1000,1000,4000);
assert.equal(par(4,1,'month').exactDaysRequired,true);
assert.equal(par(12,2,'year',{safetyConfirmed:false}).needsSafetyConfirmation,true);
assert.equal(par(12,2,'year',{ageConfirmed:false}).needsAgeConfirmation,true);
assert.ok(par(12,2,'year',{referenceRevision:'old'}).error);
for(const w of ['12,','1.','12kg',-2,Infinity,0,151,{},'1e1'])assert.ok(par(w,2).error);
assert.ok(par(3.5,'6.5','day').error);
assert.ok(par(12,'1,').error);
assert.ok(ib(0,5,5,'month').error);
assert.ok(ib(0,6,3,'month').error);
limits(ib(0,6,4,'month'),30,60,180);
limits(ib(0,60,11),300,400,1200);
limits(ib(1,60,11),300,300,1200);
limits(ib(1,20,6),100,150,600);
limits(ib(0,30,13),200,300,900);
assert.ok(ib(1,61,11).limitConflict);
assert.ok(ib(0,81,11).limitConflict);
assert.equal(ib(0,30,9,'year',{safetyConfirmed:false}).needsSafetyConfirmation,true);
for(const age of [4,11,12,17])for(let w=6;w<=100;w+=0.5)for(const count of [3,4]){
  const r=ib(count-3,w,age);
  if(r.error) {
    assert.ok(r.limitConflict && (age<12?w*5:200)>Math.min(400,1200/count,30*w/count));
  } else {
    assert.ok(r.perDoseMax<=400 && r.perDoseMax*count<=Math.min(1200,30*w)+1e-8);
    assert.ok(r.perDoseMin>0 && r.perDoseMin<=r.perDoseMax);
  }
}
const co='Amoxicillin + Clavulanic';
const co4=variants(co).find(v=>v.concentration.value===125 && v.concentration.basis==='amoxicillin|ratio:4' && v.schemes.length);
const split=dose(co,co4,co4.schemes[0].index,12,1);
limits(split,240,480,480);
assert.deepEqual([split.split,split.perDoseMin,split.perDoseMax,split.selectedMeasure.period],[3,80,160,'dose']);
const iv=variants('Paracetamol').find(v=>v.form.route==='injectable'&&v.concentration.containerML===10&&v.schemes.length);
assert.equal(dose('Paracetamol',iv,iv.schemes[0].index,8,1).selectedMeasure.min,6);
assert.ok(dose('Paracetamol',iv,para.schemes[0].index,8,1).error);
const patients=[[0,3],[7,3.5],[21,4],[28,4],[65,6],[100,6],[180,9],[365,10],[730,12],[1095,14],
  [1500,16],[2000,20],[2500,25],[3000,28],[3500,35],[4000,40],[4500,50],[5500,55],[6250,75],[6500,95],[18,65,'year']];
let blocked=0,checks=0;
for(const {name} of drugs)for(const v of variants(name)){
  if(!v.schemes.length){
    assert.ok(dose(name,v,0,12,2).error,name);
    blocked++;
  }
  for(const s of v.schemes){
    let matched=false;
    for(const [age,weight,unit='day'] of patients){
      const result=dose(name,v,s.index,weight,age,unit);
      checks++;
      if(result.error)continue;
      matched=true;
      const m=result.selectedMeasure;
      assert.ok(Number.isFinite(result.doseMax)&&result.doseMax>=result.doseMin&&result.doseMin>0,name);
      if(m.error)continue; // No rounding to a whole tablet or guessing reconstitution.
      assert.ok(Number.isFinite(m.max)&&m.max>=m.min&&m.min>0,name);
      assert.equal(m.period,result.perDoseMax!=null?'dose':result.dosePeriod,name);
    }
    assert.ok(matched,name+' '+v.label+' '+s.label);
  }
}
assert.deepEqual([checks,blocked],[8379,201]);
console.log('Pediatric AKKPM oral limits, route isolation, '+checks+' boundary checks and '+blocked+' restricted variants passed.');
