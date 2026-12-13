'use strict';
const assert = require('node:assert/strict');
const {group, selection, needsReview, familyFor} = require('../atc-substance-families');
const {facets, filterRows} = require('../lib/registry-column-data');
const model = require('../registry-column-model');
const names = require('../registry-substance-normalization');

function verify(rows) {
  const entries = [];
  let page;
  do {
    page = facets(rows, 'substance', '', entries.length, true);
    entries.push(...page.values);
  } while (page.hasMore);
  const options = group(entries);
  const seen = new Set();
  for (const option of options) {
    for (const item of [option, ...option.forms || []]) {
      const columnFilters = JSON.stringify(selection(item));
      const results = filterRows(rows,{columnFilters},{});
      assert.equal(results.length, item.count, item.name);
      if (item !== option) continue;
      for (const row of results) {
        assert(!seen.has(row), 'Duplicate in two groups: ' + row.activeSubstance);
        seen.add(row);
      }
    }
    if (option.forms) {
      assert.equal(option.forms.reduce((n,f) => n + f.count,0),option.count);
      assert.equal(filterRows(rows,{columnFilters:selection(option,true)},{}).length,option.count);
    }
  }
  assert.equal(seen.size, rows.filter(row => row.activeSubstance).length);
  return options;
}

const rows = (...values) => values.map(activeSubstance => ({activeSubstance,atc:'A02BC02'}));
const sample = rows('Pantoprazole sodium', 'Pantoprazol', 'Pantoprazole sodium sesquilhydrate',
  'Pantoprazole sodium sesquihydrate', 'Pantoprazole sodium sesquihydrate*', 'Pantoprazole sodium BP',
  'Pantoprazole sodium sesquihydrate; Equivalent to Pantoprazole; Macrogol 400',
  'Pantoprazole; Unlisted component', 'Pantoprazole sodium derivative', 'Esomeprazole', 'Omeprazole', '');
const options = verify(sample);
assert.equal(options.length,5);
const panto = options.find(x => x.name === 'Pantoprazole');
assert.equal(panto.count,7);
assert.equal(panto.forms.length,6);
assert(!selection(panto).substance.values.includes('Pantoprazole'));
assert.equal(names.canonicalName('Pantoprazole sodium'), 'Pantoprazole sodium');
assert(!model.matches({activeSubstance:'Pantoprazole sodium'},'substance',{mode:'include',values:['Pantoprazole']}));

const mixed = verify(rows('Diclofenac sodium','Diclofenac potassium','Sodium diclofenac','Diclofenac sodium; Heparin sodium',
  'Metformin','Metformin hcl','Metformin hydrochloride','Sitagliptin; Metformin hydrochloride','Metformin hcl; Sitagliptin hcl',
  'Insulin aspart','Insulin glargine','Insulin degludec','Insulin degludec; Insulin aspart','Prednisolone','Prednisone',
  'Trastuzumab','Trastuzumab emtansine','Potassium chloride','Sodium chloride'));
assert.deepEqual(mixed.filter(x=>x.forms).map(x=>[x.name,x.count]), [
  ['Diclofenac',3],['Metformin',3],['Metformin + Sitagliptin',2],
]);
assert.equal(mixed.length,14);

const orders = verify(rows(
  'Amoxicillin; Clavulanic acid', 'Clavulanic acid; Amoxicillin', 'Clavulanate + amoxicilin',
  'Potassium clavulanate; Amoxicillin trihydrate', 'Amoxicillin/Clavulanate', 'Amoxicillin',
  'Clavulanic acid', 'Amoxicillin; Clavulanic acid; Third', 'Amoxicillin; Amoxicillin; Clavulanic acid',
  'Amlodipine; Valsartan; Hydrochlorothiazide', 'Hydrochlorothiazide + Amlodipine + Valsartan',
  'Amlodipine; Valsartan', 'Valsartan and Amlodipine',
));
assert.deepEqual(orders.filter(x=>x.forms).map(x=>[x.name,x.count]), [
  ['Amlodipine + Valsartan',2], ['Amlodipine + Valsartan + Hydrochlorothiazide',2],
  ['Amoxicillin + Clavulanic acid',5],
]);
assert.equal(orders.length,7);
const salts = verify(rows('Sodium chloride; Calcium chloride; Potassium chloride',
  'Calcium chloride dihydrate, potassium chloride, sodium chloride', 'Sodium chloride, unknown modifier'));
assert.equal(salts.length,2);
assert.equal(salts.find(x=>x.forms).count,2);

const novel = verify(rows(
  'Beta; Alpha; Gamma', 'Gamma + Beta + Alpha', 'Alpha; Gamma; Beta',
  'Alpha; Beta', 'Beta+Alpha', 'Alpha', 'Beta', 'Alpha; Alpha; Beta',
  'Alpha (one; two); Beta', 'Beta; Alpha (one; two)', 'Beta; Alpha (two; one)',
  'Alpha (one; Beta', 'Beta; Alpha (one', 'Alpha; ; Beta',
));
assert.deepEqual(novel.filter(x=>x.forms).map(x=>[x.name,x.count]), [
  ['Alpha (one; two) + Beta',2], ['Alpha + Beta',2], ['Alpha + Beta + Gamma',3],
]);
assert.equal(novel.length,10);

// These mixtures need no hand-written combination heading. Even one spelling
// on file must be searchable with the ingredients in the opposite order.
const unlisted = [
  ['Losartan potassium; Hydrochlorothiazide', 'Hydrochlorothiazide/Losartan', 'Hydrochlorothiazide, Losartan potassium'],
  ['Olmesartan medoxomil; Amlodipine besilate; Hydrochlorothiazide', 'Hydrochlorothiazide + Amlodipine + Olmesartan medoxomil'],
  ['Diclofenac sodium; Paracetamol', 'Paracetamol + Diclofenac'],
  ['Abacavir; Lamivudine', 'Lamivudine/Abacavir'],
  ['Amylmetacresol; 2,4-Dichlorobenzyl alcohol', 'Amylmetacresol + 2,4-Dichlorobenzyl alcohol'],
  ['Alpha (1/2); Beta 25 mg/g', 'Beta 25 mg/g + Alpha (1/2)'],
  ['Alpha; Beta "aquos"', 'Beta "aquos" + Alpha'],
];
for (const [original, ...variants] of unlisted) {
  const [only] = verify(rows(original));
  assert.equal(only.name,names.canonicalName(original));
  assert(!only.forms);
  for (const variant of variants) assert.equal(familyFor(names.canonicalName(variant))?.name,only.family.name,variant);
  const options = verify(rows(original,...variants,original + '; Other',original + '; Other; Other'));
  assert.equal(options.length,3);
  assert.equal(options.find(x=>x.forms).count,1+variants.length);
}
assert.equal(familyFor('Ramipril; Amlodipine besilate2) (Amlodipine free base)').name, familyFor('Amlodipine + Ramipril').name);
assert.equal(familyFor('Live attenuated oka/merck varicella virus'),undefined);
assert.equal(familyFor('Syrup 25 mg/ml'),undefined);
assert.equal(familyFor('Alpha (one; two)'),undefined);
assert.equal(verify(rows('Losartan; Hydrochlorothiazide', 'Hydrochlorothiazide; Losartan unknown salt',
  'Hydrochlorothiazide; Losartan; Amlodipine','Losartan','Hydrochlorothiazide')).length,5);

const ambiguous = verify([
  {atc:'J01CA04',activeSubstance:'Amoxicillin'},
  {atc:'J01CA04',activeSubstance:'Amoxicillin trihydrate'},
  {atc:'J01CR02',activeSubstance:'Amoxicillin'},
  {atc:'J01CR02',activeSubstance:'Amoxicillin; Clavulanic acid'},
  {atc:'J01CR02',activeSubstance:'Amoxicillin trihydrate; Potassium clavulanate'},
  {atc:'N02BE01',activeSubstance:'Paracetamol'},
  {atc:'N02BE51',activeSubstance:'Paracetamol'},
]);
assert.equal(ambiguous.filter(x=>x.reviewCode).length,2);
assert(needsReview('AMOXICILLIN','J01CR02'));
assert(!needsReview('Amoxicillin; Clavulanic acid','J01CR02'));
assert(!needsReview('Paracetamol','N02BE01'));
assert.equal(ambiguous.find(x=>x.name === 'Amoxicillin' && x.forms).count,2);
assert.equal(ambiguous.find(x=>x.name === 'Amoxicillin + Clavulanic acid').count,2);
assert.equal(facets(sample,'substance').values[0].byAtc,undefined);
assert.equal(facets(sample,'atc','',0,true).values[0].byAtc,undefined);

async function checkGateway() {
  const gateway = require('../api/drug-search');
  const registry = require('../api/registry');
  const data = require('../lib/registry-column-data');
  const original = {authorized:registry.authorized, snapshot:data.facetSnapshot};
  registry.authorized = async () => true;
  data.facetSnapshot = async () => ['J01CA04','J01CR02','J01CA04','A02BC02'].map((atc,i) => ({
    activeSubstance:'Amoxicillin', atc, approvedPopulation:i === 2 ? 'Pediatric only' : 'Adult only',
  }));
  try {
    for (const byAtc of ['1','0']) {
      const response = {setHeader(){},status(code){this.code=code;return this;},json(body){this.body=body;return this;}};
      const query = {view:'registry-facets',column:'substance',atc:'J01',byAtc,
        columnFilters:JSON.stringify({population:{mode:'include',values:['Vetëm të rritur']}})};
      await gateway({method:'GET',query},response);
      assert.equal(response.code,200);
      const [entry] = response.body.values;
      assert.equal(entry.count,2);
      assert.deepEqual(entry.byAtc,byAtc === '1' ? {J01CA04:1, J01CR02:1} : undefined);
    }
  } finally {
    registry.authorized = original.authorized;
    data.facetSnapshot = original.snapshot;
  }
}
checkGateway().then(() => console.log('ATC navigation, exact filters, variant totals, mixtures, ambiguous codes and gateway passed.'))
  .catch(error => { console.error(error); process.exitCode=1; });
