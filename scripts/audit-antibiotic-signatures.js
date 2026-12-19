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
 const rows=[],profiles=new Set(),products=new Set();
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
     assert(!core.reviewReason(product)&&!core.productCaution(product,indication));
     assert.equal(context.route,product.route);
     assert(!product.calculatorApproved);
     if(draft.options.length>1)assert(draft.choose);
     for(const option of draft.options){
      assert(option.days.length);
      for(const day of option.days){
       const sentence=signature.sentence(draft,option,day);
       assert(sentence&&!/undefined|NaN|null|\/kg|ose |–/.test(sentence),sentence);
       assert.equal(sentence.includes(' mL'),draft.kind==='liquid');
       assert.equal(sentence.includes('vetëm një herë')||sentence.includes('një herë të vetme'),day===0);
       if(day>0)assert(sentence.includes('për '+day+' ditë')||sentence.includes('ditën '+day+','));
      }
      assert.equal(signature.sentence(draft,option,99),'');
     }
     kinds[patient?1:0].add(draft.kind);
     products.add(product.id);
     eligible.add(product.id);
    });
   }
  }
  rows.push({indication:data.conditions.find(c=>c.id===indication).name,substance:base.name,kinds,count:eligible.size});
 }
 assert.equal(rows.length,54);
 assert.equal(profiles.size,21);
 const labels={tablet:'tabletë',capsule:'kapsulë',liquid:'mL',sachet:'qese',topical:'lëkurë'};
 const describe=set=>[...set].sort().map(k=>labels[k]).join(', ')||'—';
 const pairs=rows.filter(r=>r.count).length;
 const summary=pairs+' nga '+rows.length+' çifte me të paktën një formulim të mundshëm, '+products.size+' produkte të ndryshme.';
 const report=['# Signatura e antibiotikëve · 19 dhjetor 2026','',
  summary,'',
  'U kontrollua secili kombinim i listës së shpejtë për çdo produkt të lidhur. Testi përfshin të rritur, 21 shembuj pediatrikë dhe të dy statuset e shtatzënisë. Kolonat tregojnë rastet ku të paktën një skemë jep tekst. Nuk garantojnë se çdo produkt ose çdo pacient në atë grup ka udhëzim. Shenja “—” tregon se mungon formulimi i gatshëm në këta shembuj. Kjo nuk përcakton kundërindikacion ose miratim klinik.','',
  '| Indikacioni | Substanca | Të rritur | Fëmijë / adoleshentë | Produkte |','|---|---|---|---|---:|',
  ...rows.sort((a,b)=>a.indication.localeCompare(b.indication,'sq')||a.substance.localeCompare(b.substance,'sq'))
   .map(r=>'| '+[r.indication,r.substance,...r.kinds.map(describe),r.count].join(' | ')+' |'),'',
  '## Kufijtë dhe burimet','',
  'Teksti për verifikim plotëson [referencën për secilin indikacion](antibiotics-verification-20261219.md). Mjeku përcakton nëse zbatohet profili klinik dhe zgjedh kohëzgjatjen ose variantin kur ka disa mundësi. Nuk zgjidhet automatikisht një skaj i intervalit. Për skemat me interval doze, ndërfaqja ofron vetëm vlerat e skajeve që përputhen me formën. Për skemat me alternativë sipas peshës, mjeku duhet të zgjedhë shprehimisht variantin fiks për të parë fjalinë.','',
  '- Shfaqen njësi të plota. Nuk ndahet tableta dhe nuk këmbehen IU me mg. Kur burimi jep vetëm 750 mg dhe mungon kombinimi i njësive të plota, ose kur fortësia nuk është në njësinë e kërkuar, shfaqet arsyeja.',
  '- Vëllimet për doza fikse vijnë nga çifte të shënuara më parë. Kontrollo përqendrimin pas përgatitjes. Shih [amoksicilinë 125](https://www.medicines.org.uk/emc/product/10892/smpc) dhe [250](https://www.medicines.org.uk/emc/product/10891/smpc), [cefaleksinë](https://www.medicines.org.uk/emc/product/9145/smpc), [klaritromicinë](https://www.medicines.org.uk/emc/product/4359/smpc), [eritromicinë](https://www.medicines.org.uk/emc/product/4518/smpc), [amoksicilinë me acid klavulanik në suspension](https://www.medicines.org.uk/emc/product/4237/smpc) dhe [tabletë](https://www.medicines.org.uk/emc/product/4078/smpc). Për fosfomicinën shih [fletëudhëzimin](https://www.medicines.org.uk/emc/product/7329/pil).',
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
