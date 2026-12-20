'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const core=require('../antibiotiket-catalog-core');
const signature=require('../antibiotiket-signature');
const {readChild}=require('../antibiotiket-patient');
require('../antibiotiket-catalog-data');
require('../antibiotiket-choices-data');
const data=globalThis.DRX_ANTIBIOTIC_CATALOG,choices=globalThis.DRX_ANTIBIOTIC_CHOICES;
const refs=require('../antibiotiket-dose-references').create({core,choices,esc:String,link:url=>url});
const items=core.withChoiceReferences(data.antibiotics,choices,data.conditions);
const child='Fëmijë / adoleshentë',adult='Të rritur';
const samples=[[1,4],[2,5],[3,6],[6,7],[10,8],[12,10],[24,12],[36,15],[48,17],[60,19],
 [72,20],[84,25],[96,29],[108,30],[120,33],[132,40],[144,40],[156,45],[180,54],[192,55],[204,60]];
const contexts=[null,...samples.map(([age,kg])=>readChild(child,String(age),'months',String(kg)))];
function audit(){
 const rows=[],profiles=new Set(),products=new Set(),dailyProducts=new Set(),timedProducts=new Set();
 for(const base of items)for(const indication of base.conditionIds){
  if(!refs.summary(base,{indication}))continue;
  const kinds=[new Set(),new Set()],eligible=new Set();
  for(const product of base.products){
   const item={...base,products:[product]};
   if(!core.productInView(item,product,{indication}))continue;
   for(const patient of contexts)for(const pregnancy of ['nonpregnant','pregnancy']){
    const filters={indication,population:patient?child:adult,patient,pregnancy,picked:true,allergies:[]};
    refs.summary(item,filters,undefined,false,context=>{
     if(context.profile)profiles.add(context.profile.id);
     const draft=signature.plan(context,core);
     if(!draft?.options)return;
     // Simulate stale tables and a different trade name for the same presentation.
     const changedRows=context.lines.map(([band,dose,freq,course])=>[band,dose,freq,'99 ditë']);
     assert(!signature.plan({...context,lines:changedRows},core)?.options);
     assert(!signature.plan({...context,url:'https://example.invalid/'},core)?.options);
     if(!draft.iu&&!draft.options.some(o=>o.split)){
      const alias={...product,brand:'Test',manufacturer:'Test',authorizationHolder:'Test'};
      const renamed=signature.plan({...context,item:{...item,products:[alias]}},core);
      assert.deepEqual(renamed?.options,draft.options,product.id);
     }
     assert(!core.reviewReason(product)&&!core.productCaution(product,indication));
     assert.equal(context.route,product.route);
     assert(!product.calculatorApproved);
     if(draft.options.length>1)assert(draft.choose);
     for(const option of draft.options){
      assert(option.days.length);
      for(const day of option.days){
       const checks={};
       if(draft.iu||option.split){
        assert.equal(signature.sentence(draft,option,day),'');
        assert.equal(signature.summary(draft,option,day),null);
        assert.equal(patient,null);
        assert.equal(pregnancy,'nonpregnant');
        if(draft.iu)Object.assign(checks,{weight:'70',confirmIU:true});
        if(option.split)checks.confirmSplit=true;
       }
       const sentence=signature.sentence(draft,option,day,checks);
       const result=signature.summary(draft,option,day,checks);
       assert.equal(result.instruction,sentence);
       if(option.single||option.topical||option.first){
        assert.equal(result.daily,'');
        assert.equal(result.timingUrl,'');
       }else{
        const count={'1 herë në ditë':1,'2 herë në ditë':2,'3 herë në ditë':3,'4 herë në ditë':4,'çdo 12 orë':2}[option.frequency];
        assert(count&&option.size>0);
        assert.equal(result.daily.split(' ')[1],String(option.size*count).replace('.',','));
        assert.equal(result.daily.includes('mL'),draft.kind==='liquid');
        dailyProducts.add(product.id);
        if(result.timingUrl){
         assert.match(result.timingUrl,/^https:\/\//);
         assert([2,3].includes(count));
         assert(sentence.includes('çdo '+(count===3?8:12)+' orë'));
        }else assert(sentence.includes(option.frequency));
        if(sentence.includes(' orë'))timedProducts.add(product.id);
       }
       assert(sentence&&!/undefined|NaN|null|\/kg|ose |–/.test(sentence),sentence);
       assert.equal(sentence.includes(' mL'),draft.kind==='liquid');
       assert.equal(sentence.includes('vetëm një herë')||sentence.includes('një herë të vetme'),day===0);
       if(day>0)assert(sentence.includes('për '+day+' ditë')||sentence.includes('ditën '+day+','));
      }
      assert.equal(signature.sentence(draft,option,99),'');
      assert.equal(signature.summary(draft,option,99),null);
     }
     kinds[patient?1:0].add(draft.iu?'iu':draft.options.some(o=>o.split)?'checkedTablet':draft.kind);
     products.add(product.id);
     eligible.add(product.id);
    });
   }
  }
  rows.push({indication:data.conditions.find(c=>c.id===indication).name,substance:base.name,kinds,count:eligible.size});
 }
 // Test both registered strengths and a hypothetical change of trade name.
 const registrations=items.flatMap(item=>item.products);
 assert.equal(registrations.length,660);
 for(const product of registrations){
  for(const field of ['brand','registration','activeIngredient','strength','formLabel','packaging','route'])
   assert(product[field]?.trim(),product.id+' '+field);
  if(core.isEstolate(product))assert(!products.has(product.id));
 }
 assert.equal(registrations.filter(core.isEstolate).length,2);
 assert(core.isEstolate({atc:'J01FA01',activeIngredient:'Erythromycin estolate',brand:'Test'}));
 assert.equal(rows.length,54);
 assert.equal(profiles.size,21);
 const labels={iu:'tabletë në IU¹',checkedTablet:'tabletë²',tablet:'tabletë',capsule:'kapsulë',liquid:'mL',sachet:'qese',topical:'lëkurë'};
 const describe=set=>[...set].sort().map(k=>labels[k]).join(', ')||'—';
 const pairs=rows.filter(r=>r.count).length;
 const summary=pairs+' nga '+rows.length+' çifte me të paktën një formulim të mundshëm, '+products.size+' produkte të ndryshme.';
 const report=['# Signatura e antibiotikëve · 20 dhjetor 2026','',
  summary,'',
  'Dy kapsulat me eritromicinë estolat përjashtohen nga alternativat për shtatzëni. [NICE NG190](https://www.nice.org.uk/guidance/ng190/chapter/Recommendations) përmend eritromicinën në shtatzëni me alergji ndaj penicilinës. [McCormack dhe bashkëpunëtorët](https://pubmed.ncbi.nlm.nih.gov/21610/) raportuan rritje të enzimave hepatike me estolatin gjatë një trajtimi gjashtëjavor. Ky kufizim parandalon transferimin automatik të skemës. Studimi nuk përcakton rrezikun e një kure të shkurtër.',
  '',
  'Rrjedha është indikacioni, pacienti, produkti dhe signatura. Orientimi nga pesha përdor tabelën lokale vetëm për ilustrim. Nuk plotëson moshën dhe nuk hyn në llogaritje. Ndryshimi i kontekstit të pacientit heq produktin e zgjedhur.',
  '',
  'Rregullat e signaturës mbulojnë 15 kode ATC dhe ruajnë kombinimet e tabelave të versionit c31d9ca. Për çdo shtesë kontrollo burimin, indikacionin, popullatën, formën, rrugën dhe fortësinë. Krahaso edhe kushtet e produktit vendor. Testet e përputhjes nuk zëvendësojnë verifikimin klinik.',
  '',
  'U kontrollua secili kombinim i listës së shpejtë për çdo produkt të lidhur. Testi përfshin të rritur, 21 shembuj pediatrikë dhe të dy statuset e shtatzënisë. Kolonat tregojnë rastet ku të paktën një skemë jep tekst. Nuk garantojnë se çdo produkt ose çdo pacient në atë grup ka udhëzim. Shenja “—” tregon se mungon formulimi i gatshëm në këta shembuj. Kjo nuk përcakton kundërindikacion ose miratim klinik.','',
  '| Indikacioni | Substanca | Të rritur | Fëmijë / adoleshentë | Produkte |','|---|---|---|---|---:|',
  ...rows.sort((a,b)=>a.indication.localeCompare(b.indication,'sq')||a.substance.localeCompare(b.substance,'sq'))
   .map(r=>'| '+[r.indication,r.substance,...r.kinds.map(describe),r.count].join(' | ')+' |'),'',
  '## Sasia për marrje dhe totali ditor','',
  'Në skenarët e testuar, '+dailyProducts.size+' produkte shfaqin një total ditor dhe '+timedProducts.size+' kanë të paktën një shembull me interval në orë. Totali përfshin vetëm sasinë e një marrjeje fikse të shumëzuar me numrin e marrjeve brenda ditës. Nuk jepet total i njëjtë për doza të vetme, trajtime lokale ose skema që ndryshojnë gjatë trajtimit.','',
  'Oraret plotësojnë vetëm frekuencën e një skeme ekzistuese. Burimi i intervalit shfaqet pranë signaturës. Për shembull, [amoksicilina te fëmijët](https://www.medicinesforchildren.org.uk/wp-content/uploads/sites/8/2020/10/Amoxicillin-for-bacterial-infections.pdf) mund të merret në mëngjes, pasdite dhe para gjumit. Tri marrje në ditë nuk përcaktojnë vetvetiu një interval prej tetë orësh.','',
  '- Për intervalin tetorësh shih [amoksicilinën për të rritur](https://www.medicines.org.uk/emc/product/526/smpc), [amoksicilinën me acid klavulanik, doza standarde orale për të rritur](https://www.northernlincolnshireapc.nhs.uk/wp-content/uploads/2022/06/Antibiotic-Formulary-Prescribing-Advice-Adult-V9.1.pdf#page=16), [suspensionin 250/62,5 mg në 5 mL](https://www.medicines.org.uk/emc/product/279/smpc) dhe [cefaleksinën](https://www.medicines.org.uk/emc/product/551/smpc). Zbatohen vetëm për skemat e përcaktuara në kod, kur përputhen doza, forma dhe frekuenca.',
  '- Për intervalin 12-orësh te të rriturit shih [klaritromicinën 250 mg](https://www.medicines.org.uk/emc/product/4358/pil) dhe [500 mg](https://www.medicines.org.uk/emc/product/4357/pil), [nitrofurantoinën me çlirim të modifikuar](https://www.nhs.uk/medicines/nitrofurantoin/how-and-when-to-take-nitrofurantoin/) dhe [ciprofloksacinën](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=888dc7f9-ad9c-4c00-8d50-8ddfd9bd27c0). Intervalet e dhëna drejtpërdrejt në skemë ruhen.',
  '- [DEVA, AMOKLAVIN BID 625 mg, $4.2](https://deva.com.tr/uploads/product_files/4n6JFoPs66rn3MgxVqwf.pdf) jep një frekuencë që ndryshon nga skema e përgjithshme me tri marrje. Për këtë produkt dhe dy regjistrimet me frekuencë ende të pasqaruar AMOKSIKLAV® 2X dhe MOXTIKLAV-BID me 500/125 mg, signatura me tri marrje nuk shfaqet. Asnjë skemë tjetër nuk nxirret nga emri tregtar.','',
  '## Kufijtë dhe burimet','',
  'Teksti për verifikim plotëson [referencën për secilin indikacion](antibiotics-verification-20261219.md). Mjeku përcakton nëse zbatohet profili klinik dhe zgjedh kohëzgjatjen ose variantin kur ka disa mundësi. Nuk zgjidhet automatikisht një skaj i intervalit. Për skemat me interval doze, ndërfaqja ofron vetëm vlerat e skajeve që përputhen me formën. Për skemat me alternativë sipas peshës, mjeku duhet të zgjedhë shprehimisht variantin fiks për të parë fjalinë.','',
  'Për rastet e kushtëzuara testi simulon verifikimet e mjekut dhe kontrollon që teksti të mos shfaqet pa to. Të dhënat e paketimit dhe numrat e autorizimit janë krahasuar me [listën e AKPPM](https://akppm.rks-gov.net/CMS/Medias/Lista%20zyrtare%20e%20cmimeve%20te%20produkteve%20medicinale.pdf), faqet 52 dhe 102. Kjo listë nuk zëvendëson dokumentin vendor të produktit.','',
  '- ¹ Vetëm për të rritur jashtë shtatzënisë. Për sinusit akut bakterial, Ospen 1.0 MA-0130/17/06/2022 lidhet me [udhëzimin danez](https://www.sundhed.dk/sundhedsfaglig/information-til-praksis/hovedstaden/almen-praksis/patientbehandling/laegemidler/antibiotikavejledning/a04-oevre-luftveje-og-oerer/akut-sinuitis/). Për faringjit ose tonsilit të konfirmuar nga S. pyogenes, Ospen 1.5 MA-0131/17/06/2022 lidhet vetëm me variantin 3 milionë IU në ditë të [rekomandimit polak 4](https://koroun.nil.gov.pl/wp-content/uploads/2026/02/Rekomendacje%20GDO_2025%20strona.pdf#page=39). Këto janë skema më vete në IU, pa konvertim nga NICE. [SmPC austriak $4.2](https://medikamente.basg.gv.at/documents/15535__DOTC_FACH_INFO.pdf) specifikon minimumin 25 000 IU/kg në ditë. Për këta shembuj të pandryshueshëm filtri pranon përkatësisht mbi 40 deri në 160 kg ose mbi 40 deri në 120 kg. Kufijtë vlejnë vetëm për shembullin e shfaqur. Kontrollo funksionin renal, indikacionin vendor dhe kohëzgjatjen. SmPC përmend edhe vazhdimin tri ditë pas zhdukjes së simptomave dhe të paktën dhjetë ditë për streptokokun beta-hemolitik.',
  '- ² Vetëm për Anaerobex RMA-03582/10/01/2024 të G.L. Pharma, 500 mg × 14. [SmPC austriak $3 dhe $4.2](https://medikamente.basg.gv.at/documents/16494__DOTC_FACH_INFO.pdf) dokumenton ndarjen në doza të barabarta. Për variantin 750 mg të [DailyMed](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4920fcf7-5ceb-46e9-82e0-dc508900bb91) mjeku duhet ta kontrollojë këtë veçmas te fletëudhëzimi vendor. Nuk zbatohet për tabletat e tjera. Në amebiazën invazive kjo përfaqëson vetëm fazën me metronidazol.',
  '- Për otit, pneumoni të fituar në komunitet dhe cistit, skemat fikse të amoksicilinës te fëmijët nën 40 kg nuk shfaqen nëse nuk përputhen me intervalin krahasues 20–90 mg/kg në ditë. Nga 40 kg mbahet vetëm varianti 500 mg tri herë. Për suspensionin 250/62,5 mg në 5 mL, skema fikse e fëmijëve 6–11 vjeç kufizohet nga intervali krahasues 20–60 mg/kg në ditë i komponentit amoksicilinë. Këto kontrolle mund vetëm të ndalojnë tekstin, nuk japin doza të reja.',
  '- Vëllimet për doza fikse vijnë nga çifte të shënuara më parë. Kontrollo përqendrimin pas përgatitjes. Shih [amoksicilinë 125](https://www.medicines.org.uk/emc/product/10892/smpc) dhe [250](https://www.medicines.org.uk/emc/product/10891/smpc), [cefaleksinë](https://www.medicines.org.uk/emc/product/9145/smpc), [klaritromicinë](https://www.medicines.org.uk/emc/product/4359/smpc), [eritromicinë](https://www.medicines.org.uk/emc/product/4518/smpc), [amoksicilinë me acid klavulanik në suspension](https://www.medicines.org.uk/emc/product/279/smpc) dhe [tabletë](https://www.medicines.org.uk/emc/product/4078/smpc). Për fosfomicinën shih [fletëudhëzimin](https://www.medicines.org.uk/emc/product/7329/pil).',
  '- Për azitromicinën në faringjit ose tonsilit, [DailyMed, tabela 6](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45) përmban shembuj të rrumbullakosur për 200 mg/5 mL. Vetëm pesha e njëjtë me rreshtin e tabelës mund të shfaqë shembullin për konfirmim. Pesha nuk rrumbullakohet dhe nuk bëhet interpolim.',
  '- Dokumentet e huaja shërbejnë për krahasim. Asnjë formulim nuk verifikon produktin vendor ose aktivizon kalkulatorin. Të dhënat e pacientit dhe zgjedhjet nuk ruhen.','',
  'Kontrolli mund të përsëritet me `node scripts/audit-antibiotic-signatures.js --check`.',''
 ].join('\n');
 return {report,summary,rows};
}
if(require.main===module){
 const file=path.join(__dirname,'../docs/antibiotics-signature.md');
 const {report,summary}=audit();
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),report);
 else fs.writeFileSync(file,report);
 console.log(summary);
}
module.exports={audit};
