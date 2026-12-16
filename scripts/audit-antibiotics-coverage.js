'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sha256=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex');
const core=require('../antibiotiket-catalog-core');
require('../antibiotiket-catalog-data');
require('../antibiotiket-choices-data');
require('../antibiotiket-protocols');
const catalog=globalThis.DRX_ANTIBIOTIC_CATALOG,choices=globalThis.DRX_ANTIBIOTIC_CHOICES;
const items=core.withChoiceReferences(catalog.antibiotics,choices,catalog.conditions);
const products=items.flatMap(a=>a.products);
const raw=fs.readFileSync(path.resolve(__dirname,'../data/antibiotics/sheet-snapshot-2026-11-02.json'));
const snapshot=JSON.parse(raw);
const doses=require('../antibiotiket-dose-references').create({core,choices,esc:String,link:url=>url});
const label=id=>catalog.conditions.find(c=>c.id===id).name;
const pending=products.filter(core.reviewReason);
const output=path.resolve(__dirname,'../docs/antibiotics-verification-20261216.md');
const uniq=arr=>[...new Set(arr)];
const tableRow=fields=>'| '+fields.map(v=>String(v).replace(/\|/g,'\\|').replace(/\s+/g,' ').trim()).join(' | ')+' |';
function audit(){
 assert.equal(snapshot.spreadsheetId,catalog.sourceSheet.split('/').at(-2));
 assert.equal(uniq(products.map(p=>p.id)).length,660);
 assert.equal(items.length,135);
 assert.equal(pending.length,27);
 assert.equal(products.filter(p=>p.registryVerifiedAt||p.calculatorApproved).length,0);
 assert.equal(Object.keys(globalThis.DRX_ANTIBIOTIC_PROTOCOLS.approvedBindings).length,0);
 const legacy=[...items.flatMap(i=>i.regimens),...catalog.audit.unmatchedMayo];
 assert.equal(legacy.length,290);
 assert.equal(uniq(legacy.map(r=>r.id)).length,290);
 assert(legacy.every(r=>!r.calculatorApproved));
 const blocked=legacy.filter(r=>/^bllokuar/i.test(r.qaStatus)).length;
 const families=core.allergyFamilies;
 for(const family of families){
  const filtered=new Set(core.filterAntibiotics(items,{allergies:[family.id]}).map(i=>i.id));
  for(const item of items){
   const groups=core.allergyGroups(item);
   assert(groups.length);
   const beta=groups.includes('beta')&&['penicillin','cephalosporin','carbapenem'].includes(family.id);
   assert.equal(filtered.has(item.id),!groups.includes(family.id)&&!beta);
   if(!filtered.has(item.id))for(const indication of item.conditionIds){
    assert.equal(doses.summary(item,{indication,allergies:[family.id]}),'');
   }
  }
 }
 const coverage=[],pairs=[],used=[],review=[];
 for(const item of items){
  const adults=[],children=[];
  for(const indication of item.conditionIds){
   const html=doses.summary(item,{indication});
   if(!html)continue;
   assert(html.includes('abx-dose-line')&&html.includes('https://'));
   const numeric=population=>doses.summary(item,{indication,population}).includes('abx-dose-line');
   const adult=numeric('Të rritur'),child=numeric('Fëmijë / adoleshentë');
   const teen=choices.profiles.some(p=>p.conditionIds.includes(indication)&&p.population==='Të rritur'&&
    p.populations?.includes('Fëmijë / adoleshentë')&&p.rows.some(r=>r.substanceId===item.id&&doses.lookup(p,r,item,{indication})));
   if(adult)adults.push(indication);
   if(child)children.push(indication);
   used.push(indication);
   assert(adult||child);
   const sources=uniq([...html.matchAll(/https:\/\/[A-Za-z0-9./?=_&-]+/g)].map(m=>m[0]));
   pairs.push(tableRow([item.name,label(indication),adult?'Po':'—',child?(teen?'Shih moshën¹':'Po'):'—',
    sources.map(url=>'['+(url.match(/guidance\/(ng\d+)/)?.[1]?.toUpperCase()||(url.includes('dailymed')?'DailyMed':'CDC'))+']('+url+')').join(' · ')]));
  }
  const quarantined=item.products.filter(core.reviewReason);
  for(const p of quarantined){
   assert(!core.referenceMatchesProduct({form:p.form,route:p.route},p));
   review.push(tableRow([p.sourceRow,p.brand,p.strength,p.registration,core.reviewReason(p)]));
  }
  coverage.push(tableRow([item.name,item.atc,item.products.length,quarantined.length,item.conditionIds.length,adults.length,children.length]));
 }
 assert.equal(pairs.length,55);
 const total=uniq(used).length;
 const linked=items.filter(x=>x.conditionIds.length).length;
 const cells=[...snapshot.sheets.map(s=>s.rows),snapshot.legacyMayo].reduce((sum,rows)=>sum+rows.length*rows[0].length,0);
 assert.equal(cells,47680);
 return [
  '# Antibiotikët në DRx · kontrolli i 16 dhjetorit 2026','',
  '**Dozat janë referenca të burimeve. Asnjë produkt nuk ka miratim klinik lokal për llogaritje automatike.**',
  '',
  '## Çfarë u kontrollua','',
  '- Krahasimi vetëm për lexim i fletëve Antibiotiket, Produktet, Indikacionet, Burimet, Fjalori indikacioneve dhe Dozimi Mayo me kopjen e 02.11.2026 dha 47 680 qeliza të njëjta. Te Mayo titujt e kolonave fillojnë në rreshtin 4. U krahasuan vlerat e shfaqura, me qelizat bosh të njëvlershme. Skripti lokal kontrollon kopjen dhe aplikacionin. Krahasimi i drejtpërdrejtë me Google Sheets është kryer veçmas.',
  '- SHA-256 i kopjes së krahasuar është `'+sha256(raw)+'`.',
  '- '+items.length+' kontekste të substancës dhe kodit ATC, '+products.length+' produkte aktive sipas eksportit dhe '+catalog.audit.historicalProducts.length+' vetëm historike. Asnjë produkt nuk ka datë të konfirmuar të verifikimit në regjistrin aktual të AKPPM.',
  '- '+linked+' kontekste kanë të paktën një indikacion me formë dhe rrugë të përputhshme. Për '+(items.length-linked)+' të tjera nuk shfaqet një lidhje e tillë. Janë '+pairs.length+' çifte me dozë në listë për '+total+' nga '+catalog.conditions.length+' indikacionet e fjalorit.',
  '- U krahasuan skemat e paraqitura në '+choices.profiles.length+' profile me tabelat përkatëse të NICE dhe referencat shtesë me DailyMed dhe CDC. Për ceftazidimën Qilu 1 g u kontrollua veçmas [SmPC i AEMPS, seksioni 4.2](https://cima.aemps.es/cima/dochtml/ft/83901/FT_83901.html). Ky profil nuk transferohet te CEFIN.',
  '- Nga '+legacy.length+' rreshtat historikë të Mayo, '+blocked+' janë të bllokuar dhe '+(legacy.length-blocked)+' në rishikim. Krahasimi me fletën nuk vërteton vlefshmërinë klinike të këtyre skemave. Vlerat numerike të bllokuara nuk shfaqen si doza.',
  '- U kontrolluan '+items.length*families.length+' kombinime të filtrave të alergjisë me katalogun. Filtri i beta-laktamëve është konservator. Nuk kontrollohen të gjithë eksipientët, lloji i reaksionit ose ndërveprimet e pacientit. [CDC](https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm).',
  '',
  '## Dozat e dukshme në listë','',
  '“Po” tregon të paktën një skemë të kufizuar nga mosha, indikacioni, forma ose konteksti i burimit. Shenja “—” tregon mungesën e një doze të lidhur. Nuk shpreh kundërindikacion. Asnjë rresht nuk garanton disponueshmëri në Kosovë.',
  '',
  '¹ Për disa profile urinare kufiri është 16 vjeç. Referencat nga 16 vjeç nuk zbatohen automatikisht për moshat më të vogla. Për këmbën diabetike nën 18 vjeç kërkohet këshillë specialistike sipas NG19 pika 1.6.9.',
  '',
  '| Substanca | Indikacioni | Të rritur | Fëmijë ose adoleshentë | Burimet |','|---|---|---|---|---|',...pairs,'',
  '## Produkte të përjashtuara nga lidhja me dozën','',
  'Në eksport 25 produkte kishin paqartësi. U izoluan edhe cefaleksina me numër të përbashkët me kloramfenikolin dhe PANKLAV me fortësi të shkruar në mënyrë të paqartë. [Lista e çmimeve e MSh 2025, rreshtat 285 dhe 315](https://msh.rks-gov.net/wp-content/uploads/2025/04/Vendi67762598.2976.pdf) përsërit të njëjtin numër për dy barna. Kërkohet konfirmim nga regjistri aktual dhe dokumenti origjinal i produktit. CEFEXEL 400 mg me të njëjtin numër ka dy paketime të ndryshme, me 5 dhe 10 kapsula. Të dyja ruhen.',
  '',
  '| Rreshti | Produkti | Fortësia në eksport | MA/RMA | Arsyeja |','|---|---|---|---|---|',...review,'',
  '## Mbulimi për çdo substancë dhe ATC','',
  'Dy kolonat e fundit numërojnë indikacionet me të paktën një dozë në listë për atë grupmoshë. Një indikacion mund të hyjë në të dyja kolonat.',
  '',
  '| Substanca | ATC | Produkte | Për verifikim | Indikacione të lidhura | Të rritur | Fëmijë ose adoleshentë |','|---|---|---:|---:|---:|---:|---:|',...coverage,'',
  'Rikontrollo raportin me `node scripts/audit-antibiotics-coverage.js --check`. Përditësoje vetëm pas rishikimit të burimeve dhe ndryshimeve në katalog.',''
 ].join('\n');
}
const report=audit();
if(process.argv.includes('--check')){
 if(fs.readFileSync(output,'utf8')!==report)throw Error('Antibiotic coverage differs from the reviewed snapshot.');
}else fs.writeFileSync(output,report);
console.log('Antibiotics coverage checked for 135 contexts, 660 products, 55 dose pairs and 21 allergy filters.');
