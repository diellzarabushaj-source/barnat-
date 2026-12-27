'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const core=require('../antibiotiket-catalog-core');
const smart=require('../antibiotiket-smart-search');
require('../antibiotiket-catalog-data');
const data=globalThis.DRX_ANTIBIOTIC_CATALOG;
const all=data.antibiotics;
const byName=name=>all.find(a=>a.name===name);
const {presentations}=require('../antibiotiket-patient');
const {organize}=require('../antibiotiket-substances');
const ids=products=>products.map(p=>p.id).sort();
const catalog=(search,filters={})=>smart.filterAntibiotics(all,{...filters,search},[],core).flatMap(i=>i.products);
const picker=(search,filters={})=>organize(presentations(all,filters,core),new Set(),search,core.normalize)
 .flatMap(r=>r.choices.flatMap(c=>c.group.products));

test('registration searches preserve the authorization prefix, duplicate packs and patient exclusions',()=>{
 for(const search of [catalog,picker]){
  const packs=search('rma-3119/16/11/2022');
  assert.equal(packs.length,2);
  assert.equal(new Set(packs.map(p=>p.packaging)).size,2);
  assert.deepEqual(ids(search('RMA-3119')),ids(packs));
  assert.deepEqual(search('MA-3119/16/11/2022'),[]);
  assert.deepEqual(search('RMA-3119',{route:'IV'}),[]);
  assert.deepEqual(search('RMA-3119',{allergies:['cephalosporin']}),[]);
  assert.deepEqual(search('MA-0131/17/06/2022').map(p=>p.brand),['OSPEN 1.5 - Filmtabletten']);
 }
 const disputed='PMA-181/20/03/2017';
 assert.equal(catalog(disputed).length,2);
 assert(catalog(disputed).every(core.reviewReason));
 assert.deepEqual(picker(disputed),[]);
});

test('both searches recognize grouped IU, paired mg and whole volume constraints without inferring a dose',()=>{
 for(const [term,full,count] of [
  ['Ospen 1 500 000 IU','Ospen 1500000 IU',2],
  ['500/125 mg','500 mg+125 mg',6],
  ['875 + 125 mg','875 mg+125 mg',15],
  ['400/57 mg/5 ml','(400 mg+57 mg)/5 ml',7],
  ['125 mg 5 ml','125 mg/5.0 ml',7]
 ]){
  const expected=ids(catalog(full));
  assert.equal(expected.length,count);
  assert.deepEqual(ids(catalog(term)),expected);
  assert.deepEqual(ids(picker(term)),expected);
 }
 for(const search of [catalog,picker]){
  const five=search('5 ml');
  assert(five.length&&five.every(p=>/\/\s*5\s*ml\s*$/i.test(p.strength)));
  assert.deepEqual(ids(search('5ml')),ids(five));
  assert.deepEqual(search('400/57 mg/10 ml'),[]);
  assert.deepEqual(search('125/500 mg'),[]);
  assert.deepEqual(search('Ospen 1 500 000 mg'),[]);
  const names=search('Gentamicin 0,1%').map(p=>p.brand);
  assert(names.includes('Gentamicin')&&names.includes('GENTAMICIN 0.1%'));
 }
});
test('ranked exact name wins, preserving the actual registry items',()=>{
 const hits=smart.filterAntibiotics(all,{search:'amoxicillin'},[],core);
 assert(hits.length>0);
 assert.equal(hits[0].name,'Amoxicillin');
 assert(hits.every(a=>all.includes(a)));
});
test('Albanian accent and transliteration spelling, mild typo tolerance',()=>{
 assert.equal(smart.fold('Infeksionet e fytit në Pejë'),'infeksionet e fytit ne peje');
 assert.equal(smart.filterAntibiotics(all,{search:'amoksicilin'},[],core)[0]?.name,'Amoxicillin');
 assert.equal(smart.filterAntibiotics(all,{search:'amoxcillin'},[],core)[0]?.name,'Amoxicillin');
 assert(smart.filterAntibiotics(all,{search:'ceftriakson'},[],core).some(a=>a.name==='Ceftriaxone'));
});
test('product name, ATC and AND-of-tokens search only indexed fields',()=>{
 assert.deepEqual(smart.filterAntibiotics(all,{search:'ALMACIN'},[],core).map(x=>x.name),['Amoxicillin','Amoxicillin + Clavulanic acid']);
 const c=byName('Ceftriaxone');
 assert(c&&smart.filterAntibiotics(all,{search:c.atc},[],core).includes(c));
 assert(smart.filterAntibiotics(all,{search:'amoxicillin cistit'},[],core).every(x=>x.name.toLowerCase().includes('amoxicillin')));
 assert.equal(smart.filterAntibiotics(all,{search:'amoxicillin completely-invented-diagnosis'},[],core).length,0);
});
test('clinical group, indication, route, form, population and personal selection still use core',()=>{
 const filters={search:'amoxicillin',group:'Beta-Laktamët',subgroup:'Penicilinat',route:'PO',form:'Tabletë'};
 const hits=smart.filterAntibiotics(all,filters,[],core);
 assert(hits.length>0);
 assert(hits.every(a=>core.filterAntibiotics(all,{...filters,search:''},[]).includes(a)));
 const synthetic={id:'test',name:'Example',group:'X',subgroup:'Y',atc:'J99',conditionIds:['c'],indications:['Cistit'],populations:['Të rritur'],products:[
  {status:'Active',route:'PO',formLabel:'Tabletë',brand:'Example'},
  {status:'Active',route:'IV',formLabel:'Solucion për infuzion',brand:'Example'}
 ]};
 assert.equal(smart.filterAntibiotics([synthetic],{search:'example',route:'PO',form:'Solucion për infuzion'},[],core).length,0);
 assert.deepEqual(smart.filterAntibiotics([synthetic],{search:'example',selectedOnly:true},['test'],core).map(a=>a.id),['test']);
});
test('suggestions are sourced exclusively from real records',()=>{
 const s=smart.suggestions(all,{search:'ceftri'},[],core);
 assert(s.some(x=>x.value==='Ceftriaxone'));
 assert(s.every(x=>['Substancë','ATC','Produkt','Indikacion në burim'].includes(x.kind)));
 assert(s.length<=6);
});
test('facet counts derive from the same filter core, without changing any recommendation',()=>{
 const list=smart.optionCounts(all,{search:'amoxicillin'},[],core,'group',['Beta-Laktamët','Jo-Beta-Laktamët']);
 assert.equal(list.length,2);
 assert(list[0].count>0);
 assert.equal(list[0].count,core.filterAntibiotics(smart.filterAntibiotics(all,{search:'amoxicillin'},[],core),{group:'Beta-Laktamët'},[]).length);
});
test('UI uses approved local Stripe shell and is accessible without third-party CDNs',()=>{
 const html=fs.readFileSync(path.join(root,'antibiotiket.html'),'utf8');
 const js=fs.readFileSync(path.join(root,'antibiotiket-smart-ui.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'antibiotiket-smart-ui.css'),'utf8');
 assert.match(html,/\/antibiotiket-smart-search\.js\?v=/);
 assert.match(html,/\/antibiotiket-smart-ui\.js\?v=/);
 assert.match(html,/\/antibiotiket-smart-ui\.css\?v=/);
 assert(html.indexOf('/antibiotiket-smart-search.js')<html.indexOf('/antibiotiket-catalog.js'));
 assert(html.indexOf('/antibiotiket-catalog.js')<html.indexOf('/antibiotiket-smart-ui.js'));
 assert(html.indexOf('/antibiotiket-smart-ui.css')<html.indexOf('/drx-dashboard-stripe.css'));
 assert.match(js,/abxSmartSuggestions/);
 assert.match(js,/aria-autocomplete/);
 assert.match(js,/abxActiveFilterChips/);
 assert.match(js,/addEventListener\('keydown'/);
 assert.match(js,/requestAnimationFrame/);
 assert.match(css,/@media\(max-width:460px\)/);
 assert.doesNotMatch(html,/https:\/\/fonts\.googleapis\.com|cdn\.tailwindcss\.com/);
 assert.doesNotThrow(()=>new Function(js));
});


test('search scopes separate substances, brand products and source indications',()=>{
 const c=byName('Ceftriaxone');
 assert(c);
 assert(smart.filterAntibiotics(all,{search:'Ceftriaxone',scope:'substance'},[],core).includes(c));
 assert(smart.filterAntibiotics(all,{search:'Cistit',scope:'indication'},[],core).length>0);
 assert.equal(smart.filterAntibiotics(all,{search:'Cistit',scope:'substance'},[],core).length,0);
 assert(smart.filterAntibiotics(all,{search:'ALMACIN',scope:'product'},[],core).some(a=>a.name==='Amoxicillin'));
 assert.equal(smart.filterAntibiotics(all,{search:'ALMACIN',scope:'indication'},[],core).length,0);
});
test('multiword suggestions match a single real record, with no made-up suggestions',()=>{
 const picks=smart.suggestions(all,{search:'amoxicillin clavulanic'},[],core,10);
 assert(picks.some(x=>x.value==='Amoxicillin + Clavulanic acid'));
 assert(!picks.some(x=>!x.value.toLowerCase().includes('amoxicillin')&&!x.value.toLowerCase().includes('clavulanic')));
 assert.equal(smart.suggestions(all,{search:'completely-fabricated-antibiotic'},[],core).length,0);
});
test('Albanian connecting words and licensed medical synonyms do not bypass clinical core',()=>{
 const generic=smart.filterAntibiotics(all,{search:'amoksiklav'},[],core);
 assert(generic.some(x=>x.name==='Amoxicillin + Clavulanic acid'));
 const cist=smart.filterAntibiotics(all,{search:'cistit ne'},[],core);
 const base=smart.filterAntibiotics(all,{search:'cistit'},[],core);
 assert.deepEqual(cist.map(x=>x.id),base.map(x=>x.id));
 assert.equal(smart.filterAntibiotics(all,{search:'amoksiklav',route:'IV',form:'Tabletë'},[],core).length,0);
});
test('search scope UI is functional and keyboard-accessible',()=>{
 const js=fs.readFileSync(path.join(root,'antibiotiket-smart-ui.js'),'utf8');
 const css=fs.readFileSync(path.join(root,'antibiotiket-smart-ui.css'),'utf8');
 const catalog=fs.readFileSync(path.join(root,'antibiotiket-catalog.js'),'utf8');
 assert.match(js,/data-abx-scope-tab="product"/);
 assert.match(js,/data-abx-scope-tab="indication"/);
 assert.match(js,/aria-pressed/);
 assert.match(js,/event\.key==='Enter'/);
 assert.match(js,/setScope\(/);
 assert.match(catalog,/scope:view\.dataset\.searchScope/);
 assert.match(css,/\.abx-smart-scopes/);
 assert.match(css,/min-height:44px/);
});

test('commercial names stay literal, and matched source fields appear in result context',()=>{
 const synthetic={
  id:'coamoxiclav-test',
  name:'Amoxicillin + Clavulanic acid',
  atc:'J01CR02',
  group:'Beta-Laktamët',subgroup:'Penicilinat',
  indications:['Cistit'],conditionIds:['cistit'],populations:[],
  products:[{status:'Active',brand:'Amoxiclav',route:'PO',form:'Tabletë',formLabel:'Tabletë',activeIngredient:'Amoxicillin + Clavulanic acid',strength:'500 mg / 125 mg'}]
 };
 assert.equal(smart.filterAntibiotics([synthetic],{search:'Amoxiclav',scope:'product'},[],core).length,1);
 assert.deepEqual(smart.matchContext(synthetic,'Amoxiclav','product'),{scope:'product',label:'Amoxiclav'});
 assert.deepEqual(smart.matchContext(synthetic,'Cistit','indication'),{scope:'indication',label:'Cistit'});
 assert.equal(smart.filterAntibiotics([synthetic],{search:'Cistit',scope:'substance'},[],core).length,0);
});
