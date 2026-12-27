/* Albanian draft of one already eligible reference. These are fixed presentation
 * equivalents, not a calculator. Do not parse arbitrary dose prose or prescribe
 * from an ATC code, an ingredient name, a weight or an unverified package total.
 * Sources and the per-indication coverage matrix are in docs/antibiotics-signature.md.
 */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_SIGNATURE=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const child='Fëmijë / adoleshentë',adult='Të rritur';
 const drugCodes={
  'ABX-631701ffbd23':'J01CA04','ABX-44714d68344a':'J01CR02','ABX-a3341b80bcb5':'J01FA10',
  'ABX-346ae7a7e243':'J01DB01','ABX-fe65813a95d5':'J01DD13','ABX-7d622091477f':'J01MA02',
  'ABX-a92902b63e9f':'J01FA09','ABX-6ba3b90f3334':'J01AA02','ABX-339dc2bc5e63':'J01FA01',
  'ABX-55f693743948':'J01XX01','ABX-e209e94fc581':'D06AX01','ABX-9669707eecd5':'J01XD01',
  'ABX-d7685aa3e0f9':'D06AX09','ABX-b53e37fb2262':'J01XE01','ABX-3673e68de5e7':'J01CE02'
 };
 const courses={'3 ditë':[3],'5 ditë':[5],'7 ditë':[7],'10 ditë':[10],
  '5–7 ditë':[5,6,7],'7–10 ditë':[7,8,9,10],'5–10 ditë':[5,6,7,8,9,10]};
 const times={'1 herë/ditë':'1 herë në ditë','2 herë/ditë':'2 herë në ditë',
  '3 herë/ditë':'3 herë në ditë','4 herë/ditë':'4 herë në ditë','çdo 12 orë':'çdo 12 orë'};
 // Only these exact concentration / fixed single-dose pairs. Never divide
 // a daily total, convert IU, round a volume or interpolate a weight band.
 const liquids={
  'J01CA04':{'125mg/5ml':{'125 mg':'5','250 mg':'10','500 mg':'20'},
             '250mg/5ml':{'125 mg':'2,5','250 mg':'5','500 mg':'10'}},
  'J01DB01':{'250mg/5ml':{'125 mg':'2,5','250 mg':'5','500 mg':'10'}},
  'J01FA09':{'250mg/5ml':{'62,5 mg':'1,25','125 mg':'2,5','187,5 mg':'3,75','250 mg':'5'}},
  'J01FA01':{'250mg/5ml':{'250 mg':'5','500 mg':'10','1 000 mg':'20'}},
  'J01CR02':{'(250mg+62.5mg)/5ml':{'5 mL':'5'}}
 };
 const units={
  '50mg':{'50 mg':1},'100mg':{'100 mg':1,'200 mg':2},'200mg':{'200 mg':1},
  '250mg':{'250 mg':1,'500 mg':2,'1 000 mg':4},
  '500mg':{'500 mg':1,'1 000 mg':2,'2 g':4},
  '500mg+125mg':{'500/125 mg':1},'500mg/125mg':{'500/125 mg':1}
 };
 const unsupported='Verifiko fortësinë dhe formën. Nuk supozohet ndarja e tabletës ose hapja e kapsulës.';
 const byWeight='Doza varet nga pesha. Verifiko sasinë për një marrje para se ta shkruash në mL.';
 const compact=value=>value.toLowerCase().replace(/\s/g,'');
 function presentation(p){
  if(/^(?:film coated |coated )?tablet$/i.test(p.form))return 'tablet';
  if(/^capsule(?:, hard|, soft)?$/i.test(p.form))return 'capsule';
  if(p.atc==='J01XE01'&&p.form==='Modified release capsule, hard'&&compact(p.strength)==='100mg')return 'capsule';
  if(p.atc==='J01XX01'&&/^granules(?: for oral solution)?$/i.test(p.form)&&/\bsachets?\b/i.test(p.packaging))return 'sachet';
  if(p.atc!=='J01XX01'&&/^(?:powder for |granules for )?oral (?:suspension|solution)$/i.test(p.form))return 'liquid';
  if(['D06AX01','D06AX09'].includes(p.atc)&&/^(cream|ointment)$/i.test(p.form))return 'topical';
  return '';
 }
 function perDose(p,kind,dose){
  const strength=compact(p.strength);
  if(kind==='liquid'){
   const ml=liquids[p.atc]?.[strength]?.[dose];
   return ml?Number(ml.replace(',','.')):0;
  }
  if(kind==='sachet'&&dose==='3 g'&&(strength==='3g'||(p.id==='PRD-f35c822208f08d'&&strength==='3.g')))return 1;
  return ['tablet','capsule'].includes(kind)?units[strength]?.[dose]||0:0;
 }
 function formatAmount(kind,n){
  if(!Number.isFinite(n)||n<=0)return '';
  const value=String(n).replace('.',',');
  if(kind==='liquid')return value+' mL';
  if(kind==='sachet'&&n===1)return '1 qese';
  if(kind==='tablet')return n===1?'1 tabletë':value+' tableta';
  if(kind==='capsule')return n===1?'1 kapsulë':value+' kapsula';
  return '';
 }
 function amount(p,kind,dose){
  return formatAmount(kind,perDose(p,kind,dose));
 }
 // An interval needs independent support for the selected oral presentation.
 // A count of administrations per day, by itself, never implies clock times.
 function interval(p,kind,option,context){
  const {profile,filters}=context;
  if(!profile||p.route!=='PO'||!option.size)return;
  const {frequency,dose}=option;
  const isAdult=filters.population===adult;
  const emc=(id,type='smpc')=>'https://www.medicines.org.uk/emc/product/'+id+'/'+type;
  const strength=compact(p.strength);
  if(frequency===times['3 herë/ditë']){
   if(isAdult&&p.atc==='J01CA04'&&dose==='500 mg'&&['cap-adult-low','copd-adult-oral'].includes(profile.id))
    return {hours:8,url:emc(kind==='liquid'?(strength==='125mg/5ml'?10892:10891):526)};
   if(p.atc==='J01CR02'){
    if(isAdult&&kind==='tablet'&&dose==='500/125 mg'&&['sinus-adult','pyelonephritis-oral-nonpregnant'].includes(profile.id))
     return {hours:8,url:'https://www.northernlincolnshireapc.nhs.uk/wp-content/uploads/2022/06/Antibiotic-Formulary-Prescribing-Advice-Adult-V9.1.pdf#page=16'};
    if(!isAdult&&kind==='liquid'&&strength==='(250mg+62.5mg)/5ml'&&dose==='5 mL'&&
      filters.patient.months>=72&&filters.patient.months<144)return {hours:8,url:emc(279)};
   }
   if(p.atc==='J01DB01'){
    const age=filters.patient?.months;
    if(isAdult?dose==='500 mg':kind==='liquid'&&strength==='250mg/5ml'&&age>=12&&age<144&&
      dose===(age<60?'125 mg':'250 mg'))return {hours:8,url:emc(551)};
   }
  }
  if(isAdult&&frequency===times['2 herë/ditë']){
   if(p.atc==='J01FA09'&&kind==='tablet'&&['250 mg','500 mg'].includes(dose))
    return {hours:12,url:emc(strength==='250mg'?4358:4357,'pil')};
   if(p.atc==='J01XE01'&&p.form==='Modified release capsule, hard'&&dose==='100 mg')
    return {hours:12,url:'https://www.nhs.uk/medicines/nitrofurantoin/how-and-when-to-take-nitrofurantoin/'};
   if(p.atc==='J01MA02'&&kind==='tablet'&&dose==='500 mg'&&profile.id==='pyelonephritis-oral-nonpregnant')
    return {hours:12,url:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=888dc7f9-ad9c-4c00-8d50-8ddfd9bd27c0'};
  }
 }
 // Each alternative keeps its own amount, frequency and course. A choice
 // remains explicit even when only one alternative fits the presentation.
 function variants(p,kind,line){
  const [band,dose,freq,course]=line;
  const single=freq==='dozë e vetme'&&course==='';
  const days=single?[0]:courses[course];
  if(!days)return [];
  const option=(dose,freqLabel=freq,choose=false)=>{
   const size=perDose(p,kind,dose),quantity=formatAmount(kind,size),frequency=times[freqLabel];
   if(!quantity||!frequency)return null;
   return {quantity,size,dose,frequency,days,choose,label:dose+' · '+frequency};
  };
  if(single){
   const quantity=amount(p,kind,dose);
   return quantity?[{quantity,days,label:band,single:true}]:[];
  }
  if(kind==='topical'&&dose==='2% · aplikim në lëkurë'&&freq==='3 herë/ditë'&&course==='5 ditë'&&
   ['2%','2%(20mg/g)','20mg/1g'].includes(compact(p.strength)))return [{topical:true,frequency:times[freq],days}];
  if(p.atc==='J01AA02'&&dose==='200 mg ditën 1, pastaj 100 mg'&&freq==='1 herë/ditë'&&compact(p.strength)==='100mg'&&['tablet','capsule'].includes(kind))
   return [{first:amount(p,kind,'200 mg'),next:amount(p,kind,'100 mg'),days}];
  if(p.atc==='J01FA10'&&dose==='500 mg ditën 1, pastaj 250 mg ditët 2–5'&&freq==='1 herë/ditë'&&course==='5 ditë'&&kind==='tablet'&&compact(p.strength)==='250mg')
   return [{first:'2 tableta',next:'1 tabletë',days}];
  if(p.atc==='J01CR02'&&dose==='5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL'&&freq==='3 herë/ditë')
   return [option('5 mL',freq,true)].filter(Boolean);
  if(p.atc==='J01DB01'){
   if(dose==='12,5 mg/kg për dozë ose 125 mg'&&freq==='2 herë/ditë')return [option('125 mg',freq,true)].filter(Boolean);
   if(freq==='në ditë'&&['125 mg','250 mg'].some(x=>dose==='12,5 mg/kg për dozë × 2 ose '+x+' × 3'))
    return [option(dose.includes('125 mg')?'125 mg':'250 mg','3 herë/ditë',true)].filter(Boolean);
   if(freq==='2 ose 3 herë/ditë'&&dose==='500 mg')return [option(dose,'2 herë/ditë',true),option(dose,'3 herë/ditë',true)].filter(Boolean);
  }
  if(p.atc==='J01FA01'&&dose==='250–500 mg × 4 ose 500–1 000 mg × 2'&&freq==='në ditë')
   return [option('250 mg','4 herë/ditë',true),option('500 mg','4 herë/ditë',true),
    option('500 mg','2 herë/ditë',true),option('1 000 mg','2 herë/ditë',true)].filter(Boolean);
  if(['250–500 mg','250 mg ose 500 mg'].includes(dose))return [option('250 mg',freq,true),option('500 mg',freq,true)].filter(Boolean);
  const fixed=option(dose);
  if(fixed&&['Gra','Burra'].includes(band))fixed.label=band;
  return fixed?[fixed]:[];
 }
 // ZITHROMAX label §2.3, table 6: printed example weights only. No
 // interpolation, nearest-weight matching or transfer to another concentration.
 const azithroExamples=new Map([[8,'2,5'],[17,'5'],[25,'7,5'],[33,'10'],[40,'12,5']]);
 // Adult foreign references, restricted to the selected Kosovo registration.
 // The IU courses are independent of NICE. Never transform the mg line, infer
 // tablet divisibility from a score, or promote these examples to a release.
 const ospenSmPC='https://medikamente.basg.gv.at/documents/15535__DOTC_FACH_INFO.pdf';
 const anaerobexSmPC='https://medikamente.basg.gv.at/documents/16494__DOTC_FACH_INFO.pdf';
 const sinusIU='https://www.sundhed.dk/sundhedsfaglig/information-til-praksis/hovedstaden/almen-praksis/patientbehandling/laegemidler/antibiotikavejledning/a04-oevre-luftveje-og-oerer/akut-sinuitis/';
 const gasIU='https://koroun.nil.gov.pl/wp-content/uploads/2026/02/Rekomendacje%20GDO_2025%20strona.pdf#page=39';
 const mgOnly={reason:'Ky produkt është në IU. Nuk bëhet konvertim nga mg. Kontrollo dokumentin e produktit.'};
 function matchesPack(p,maker,ingredient){
  return p.form==='Film coated tablet'&&p.route==='PO'&&p.manufacturer===maker&&
   p.authorizationHolder===maker&&p.activeIngredient===ingredient;
 }
 function ospen(p,context){
  const {profile,filters,url}=context;
  if(filters.population!==adult||!matchesPack(p,'Sandoz GmbH, Austria','Phenoxymethylpenicillin Potassium')||
    p.packaging!=='Box containing 3 blisters x 10 film coated tablets (30 tablets)')return mgOnly;
  const sinus=profile?.id==='sinus-adult'&&filters.indication==='COND-09ff5a5ec8e3'&&
   url==='https://www.nice.org.uk/guidance/ng79/chapter/Recommendations'&&
   p.id==='PRD-cdbddb5d0df4f9'&&p.registration==='MA-0130/17/06/2022'&&
   p.brand==='OSPEN 1.0 - Filmtabletten'&&p.strength==='1000000 IU';
  const throat=profile?.id==='throat-adult'&&['COND-8c37c186481b','COND-272a5b4200f4'].includes(filters.indication)&&
   url==='https://www.nice.org.uk/guidance/ng84/chapter/Recommendations'&&
   p.id==='PRD-99b5d0f64d91fa'&&p.registration==='MA-0131/17/06/2022'&&
   p.brand==='OSPEN 1.5 - Filmtabletten'&&p.strength==='1500000 IU';
  if(!sinus&&!throat)return mgOnly;
  if(filters.pregnancy!=='nonpregnant')return filters.pregnancy?mgOnly:{statusNeeded:true};
  // SmPC 4.2: at least 25,000 IU/kg/day. Fixed example filter only.
  // GAS uses the 3 million IU/day end of recommendation 4. No weight-based dose.
  const iu=sinus?{
   source:sinusIU,name:'Sundhed.dk · sinusit',upper:160,
   scope:'Vetëm për sinusit akut bakterial të pakomplikuar. SmPC kërkon edhe 3 ditë pas zhdukjes së simptomave. Kontrollo kohëzgjatjen.',
   schedule:'1 000 000 IU për marrje · 4 herë në ditë · 5 ditë',
   check:'Verifikova indikacionin dhe kohëzgjatjen në dokumentin vendor.'
  }:{
   source:gasIU,name:'KOROUN · rekomandimi 4',upper:120,
   scope:'Për S. pyogenes të konfirmuar. Burimi jep 2–3 milionë IU në ditë.',
   schedule:'1 500 000 IU për marrje · çdo 12 orë · 10 ditë',
   check:'Konfirmoj S. pyogenes dhe skemën me 3 milionë IU në ditë.'
  };
  return {pediatric:false,kind:'tablet',iu,options:[{quantity:'1 tabletë',size:1,frequency:sinus?times['4 herë/ditë']:times['çdo 12 orë'],
   days:sinus?[5]:[10]}]};
 }
 function amoeba(p,context){
  const {filters,url,lines}=context;
  if(filters.population!==adult||p.id!=='PRD-89a12748febeb3'||p.registration!=='RMA-03582/10/01/2024'||
   p.brand!=='Anaerobex'||p.strength!=='500 mg'||p.packaging!=='14 film coated tablets'||
   !matchesPack(p,'G.L. Pharma GmbH, Austria','metronidazole')||
   url!=='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4920fcf7-5ceb-46e9-82e0-dc508900bb91'||lines.length!==1)return null;
  const intestinal=filters.indication==='COND-075123aad6a9'&&lines[0].join('|')==='Dizenteri amebike akute|750 mg|3 herë/ditë|5–10 ditë';
  const hepatic=filters.indication==='COND-3ffcfb4f7160'&&lines[0].join('|')==='Absces amebik hepatik|500 mg ose 750 mg|3 herë/ditë|5–10 ditë';
  if(!intestinal&&!hepatic)return null;
  if(filters.pregnancy!=='nonpregnant')return filters.pregnancy?null:{statusNeeded:true};
  const fixed={frequency:times['3 herë/ditë'],days:courses['5–10 ditë']};
  const options=[{...fixed,size:1.5,quantity:'1 tabletë e gjysmë',label:'750 mg · 1½ tableta',split:true}];
  if(hepatic)options.unshift({...fixed,size:1,quantity:'1 tabletë',label:'500 mg · 1 tabletë'});
  return {pediatric:false,kind:'tablet',options,choose:hepatic};
 }
 function weightMatches(iu,weight){
  const raw=String(weight??'').trim().replace(',','.');
  return /^\d{1,3}(?:\.\d{1,3})?$/.test(raw)&&Number(raw)>40&&Number(raw)<=iu.upper;
 }
 // Frozen coverage of the source tables at c31d9ca. Adding a formulation or
 // changing a regimen requires explicit review. No brand or maker in these keys.
 const rules={
  'D06AX01':{"forms":[["TOP","Ointment","2%"],["TOP","Cream","2%(20mg/g)"],["TOP","Cream","2%"]],
   "scopes":{
    "impetigo-adult-local|COND-67fc8d258802|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["","2% · aplikim në lëkurë","3 herë/ditë","5 ditë"]]]},
    "impetigo-child-local|COND-67fc8d258802|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["","2% · aplikim në lëkurë","3 herë/ditë","5 ditë"]]]}}},
  'D06AX09':{"forms":[["TOP","Ointment","2%"]],
   "scopes":{
    "impetigo-adult-local|COND-67fc8d258802|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["","2% · aplikim në lëkurë","3 herë/ditë","5 ditë"]]]},
    "impetigo-child-local|COND-67fc8d258802|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["","2% · aplikim në lëkurë","3 herë/ditë","5 ditë"]]]}}},
  'J01AA02':{"forms":[["PO","Capsule, hard","100mg"],["PO","Coated tablet","100mg"],["PO","Film coated tablet","100mg"],["PO","Tablet","100mg"],["PO","Capsule","100mg"]],
   "scopes":{
    "sinus-adult|COND-09ff5a5ec8e3|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","5 ditë"]]]},
    "sinus-child|COND-09ff5a5ec8e3|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["12–17 vjeç","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","5 ditë"]]]},
    "cap-adult-low|COND-63dfd289a42f|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","5 ditë"]]]},
    "cap-child-nonsevere|COND-63dfd289a42f|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["12–17 vjeç","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","5 ditë"]]]},
    "cellulitis-adult-oral|COND-b015f7e5d777|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations","rows":[[["","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","5–7 ditë"]]]},
    "copd-adult-oral|COND-ed153e16743d|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng114/chapter/Recommendations","rows":[[["","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","5 ditë"]]]},
    "diabetic-foot-mild|COND-e3d467e6cec5|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng19/chapter/Recommendations","rows":[[["","200 mg ditën 1, pastaj 100 mg","1 herë/ditë","7 ditë"]]]}}},
  'J01CA04':{"forms":[["PO","Powder for oral suspension","250mg/5ml"],["PO","Powder for oral solution","250mg/5ml"],["PO","Granules for oral solution","125mg/5ml"],["PO","Powder for oral suspension","125mg/5ml"],["PO","Capsule, hard","500mg"],["PO","Tablet","500mg"],["PO","Capsule","500mg"],["PO","Capsule","250mg"],["PO","Capsule, soft","500mg"],["PO","Capsule, hard","250mg"]],
   "scopes":{
    "aom-child|COND-b79e6949387c|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng91/chapter/Recommendations","rows":[[["1–11 muaj","125 mg","3 herë/ditë","5–7 ditë"]],[["1–4 vjeç","250 mg","3 herë/ditë","5–7 ditë"]],[["5–17 vjeç","500 mg","3 herë/ditë","5–7 ditë"]]]},
    "cap-adult-low|COND-63dfd289a42f|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["","500 mg","3 herë/ditë","5 ditë"]]]},
    "cap-child-nonsevere|COND-63dfd289a42f|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["1–2 muaj","125 mg","3 herë/ditë","5 ditë"]],[["3–11 muaj","125 mg","3 herë/ditë","3 ditë"]],[["1–4 vjeç","250 mg","3 herë/ditë","3 ditë"]],[["5–11 vjeç","500 mg","3 herë/ditë","3 ditë"]],[["12–17 vjeç","500 mg","3 herë/ditë","5 ditë"]]]},
    "cystitis-child|COND-f5f958e42eeb|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["3–11 muaj","125 mg","3 herë/ditë","3 ditë"]],[["1–4 vjeç","250 mg","3 herë/ditë","3 ditë"]],[["5–15 vjeç","500 mg","3 herë/ditë","3 ditë"]]]},
    "copd-adult-oral|COND-ed153e16743d|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng114/chapter/Recommendations","rows":[[["","500 mg","3 herë/ditë","5 ditë"]]]},
    "cystitis-child|COND-47f8c083c9d8|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["3–11 muaj","125 mg","3 herë/ditë","3 ditë"]],[["1–4 vjeç","250 mg","3 herë/ditë","3 ditë"]],[["5–15 vjeç","500 mg","3 herë/ditë","3 ditë"]]]}}},
  'J01CE02':{"forms":[["PO","Film coated tablet","1500000iu"],["PO","Film coated tablet","1000000iu"]],
   "scopes":{
    "throat-adult|COND-8c37c186481b|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["","500 mg × 4 ose 1 000 mg × 2","në ditë","5–10 ditë"]]]},
    "sinus-adult|COND-09ff5a5ec8e3|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["","500 mg","4 herë/ditë","5 ditë"]]]},
    "throat-adult|COND-272a5b4200f4|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["","500 mg × 4 ose 1 000 mg × 2","në ditë","5–10 ditë"]]]}}},
  'J01CR02':{"forms":[["PO","Powder for oral suspension","(250mg+62.5mg)/5ml"],["PO","Film coated tablet","500mg/125mg"],["PO","Film coated tablet","500mg+125mg"]],
   "scopes":{
    "sinus-child|COND-09ff5a5ec8e3|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["6–11 vjeç","5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL","3 herë/ditë","5 ditë"]],[["12–17 vjeç","500/125 mg","3 herë/ditë","5 ditë"]]]},
    "sinus-adult|COND-09ff5a5ec8e3|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["","500/125 mg","3 herë/ditë","5 ditë"]]]},
    "aom-child|COND-b79e6949387c|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng91/chapter/Recommendations","rows":[[["6–11 vjeç","5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL","3 herë/ditë","5–7 ditë"]],[["12–17 vjeç","500/125 mg","3 herë/ditë","5–7 ditë"]]]},
    "cellulitis-child-oral|COND-b015f7e5d777|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations","rows":[[["6–11 vjeç","5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL","3 herë/ditë","5–7 ditë"]],[["12–17 vjeç","500/125 mg","3 herë/ditë","5–7 ditë"]]]},
    "pyelonephritis-child|COND-11cde143207a|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["6–11 vjeç","5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL","3 herë/ditë","7–10 ditë"]],[["12–15 vjeç","500/125 mg","3 herë/ditë","7–10 ditë"]]]},
    "pyelonephritis-oral-nonpregnant|COND-11cde143207a|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["","500/125 mg","3 herë/ditë","7–10 ditë"]]]},
    "pyelonephritis-oral-nonpregnant|COND-11cde143207a|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["","500/125 mg","3 herë/ditë","7–10 ditë"]]]}}},
  'J01DB01':{"forms":[["PO","Capsule, soft","500mg"],["PO","Capsule, soft","250mg"],["PO","Granules for oral suspension","250mg/5ml"],["PO","Capsule, hard","500mg"]],
   "scopes":{
    "pyelonephritis-oral-nonpregnant|COND-11cde143207a|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["","500 mg","2 ose 3 herë/ditë","7–10 ditë"]]]},
    "pyelonephritis-child|COND-11cde143207a|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["12–15 vjeç","500 mg","2 ose 3 herë/ditë","7–10 ditë"]],[["3–11 muaj","12,5 mg/kg për dozë ose 125 mg","2 herë/ditë","7–10 ditë"]],[["1–4 vjeç","12,5 mg/kg për dozë × 2 ose 125 mg × 3","në ditë","7–10 ditë"]],[["5–11 vjeç","12,5 mg/kg për dozë × 2 ose 250 mg × 3","në ditë","7–10 ditë"]]]},
    "pyelonephritis-oral-nonpregnant|COND-11cde143207a|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["","500 mg","2 ose 3 herë/ditë","7–10 ditë"]]]},
    "cystitis-child|COND-f5f958e42eeb|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["12–15 vjeç","500 mg","2 herë/ditë","3 ditë"]],[["3–11 muaj","12,5 mg/kg për dozë ose 125 mg","2 herë/ditë","3 ditë"]],[["1–4 vjeç","12,5 mg/kg për dozë × 2 ose 125 mg × 3","në ditë","3 ditë"]],[["5–11 vjeç","12,5 mg/kg për dozë × 2 ose 250 mg × 3","në ditë","3 ditë"]]]},
    "cystitis-child|COND-47f8c083c9d8|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["12–15 vjeç","500 mg","2 herë/ditë","3 ditë"]],[["3–11 muaj","12,5 mg/kg për dozë ose 125 mg","2 herë/ditë","3 ditë"]],[["1–4 vjeç","12,5 mg/kg për dozë × 2 ose 125 mg × 3","në ditë","3 ditë"]],[["5–11 vjeç","12,5 mg/kg për dozë × 2 ose 250 mg × 3","në ditë","3 ditë"]]]}}},
  'J01DD13':{"forms":[["PO","Film coated tablet","200mg"],["PO","Film coated tablet","100mg"]],
   "scopes":{
    "|COND-767d04d32fbb|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e","rows":[[["","200 mg","çdo 12 orë","10 ditë"]]]},
    "|COND-767d04d32fbb|Fëmijë / adoleshentë":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e","rows":[[["13–17 vjeç","200 mg","çdo 12 orë","10 ditë"]]]},
    "|COND-25908ace4baa|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e","rows":[[["","100 mg","çdo 12 orë","5–10 ditë"]]]},
    "|COND-25908ace4baa|Fëmijë / adoleshentë":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e","rows":[[["13–17 vjeç","100 mg","çdo 12 orë","5–10 ditë"]]]},
    "|COND-bd436d732d5c|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e","rows":[[["","100 mg","çdo 12 orë","5–10 ditë"]]]},
    "|COND-bd436d732d5c|Fëmijë / adoleshentë":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e","rows":[[["13–17 vjeç","100 mg","çdo 12 orë","5–10 ditë"]]]}}},
  'J01FA01':{"forms":[["PO","Capsule","250mg"],["PO","Powder for oral suspension","250mg/5ml"],["PO","Film coated tablet","500mg"],["PO","Capsule, hard","500mg"],["PO","Granules for oral solution","250mg/5ml"],["PO","Capsule, hard","250mg"]],
   "scopes":{
    "aom-child|COND-b79e6949387c|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng91/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5–7 ditë"]]]},
    "sinus-adult|COND-09ff5a5ec8e3|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5 ditë"]]]},
    "sinus-child|COND-09ff5a5ec8e3|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5 ditë"]]]},
    "throat-adult|COND-8c37c186481b|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5 ditë"]]]},
    "throat-child|COND-8c37c186481b|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5 ditë"]]]},
    "throat-adult|COND-272a5b4200f4|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5 ditë"]]]},
    "throat-child|COND-272a5b4200f4|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg × 4 ose 500–1 000 mg × 2","në ditë","5 ditë"]]]},
    "cap-adult-low|COND-63dfd289a42f|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["","500 mg","4 herë/ditë","5 ditë"]]]},
    "cap-child-nonsevere|COND-63dfd289a42f|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["8–11 vjeç","250–500 mg","4 herë/ditë","3 ditë"]],[["12–17 vjeç","250–500 mg","4 herë/ditë","5 ditë"]]]},
    "cellulitis-adult-oral|COND-b015f7e5d777|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations","rows":[[["","500 mg","4 herë/ditë","5–7 ditë"]]]},
    "cellulitis-child-oral|COND-b015f7e5d777|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg","4 herë/ditë","5–7 ditë"]]]},
    "impetigo-adult-oral|COND-67fc8d258802|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["","250–500 mg","4 herë/ditë","5 ditë"]]]},
    "impetigo-child-oral|COND-67fc8d258802|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg","4 herë/ditë","5 ditë"]]]},
    "eczema-adult-oral|COND-9307454d8680|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng190/chapter/Recommendations","rows":[[["","250–500 mg","4 herë/ditë","5–7 ditë"]]]},
    "eczema-child-oral|COND-9307454d8680|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng190/chapter/Recommendations","rows":[[["8–17 vjeç","250–500 mg","4 herë/ditë","5–7 ditë"]]]},
    "diabetic-foot-mild|COND-e3d467e6cec5|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng19/chapter/Recommendations","rows":[[["","500 mg","4 herë/ditë","7 ditë"]]]}}},
  'J01FA09':{"forms":[["PO","Film coated tablet","250mg"],["PO","Film coated tablet","500mg"],["PO","Granules for oral suspension","250mg/5ml"]],
   "scopes":{
    "cap-adult-low|COND-63dfd289a42f|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","5 ditë"]]]},
    "cap-child-nonsevere|COND-63dfd289a42f|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng250/chapter/Recommendations","rows":[[["12–17 vjeç","250–500 mg","2 herë/ditë","5 ditë"]],[["3 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","3 ditë"]],[["3 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","3 ditë"]],[["3 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","3 ditë"]],[["3 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","3 ditë"]]]},
    "aom-child|COND-b79e6949387c|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng91/chapter/Recommendations","rows":[[["12–17 vjeç","250–500 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5–7 ditë"]]]},
    "sinus-adult|COND-09ff5a5ec8e3|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","5 ditë"]]]},
    "sinus-child|COND-09ff5a5ec8e3|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng79/chapter/Recommendations","rows":[[["12–17 vjeç","250 mg ose 500 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5 ditë"]]]},
    "throat-adult|COND-8c37c186481b|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["","250–500 mg","2 herë/ditë","5 ditë"]]]},
    "throat-child|COND-8c37c186481b|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["12–17 vjeç","250–500 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5 ditë"]]]},
    "throat-adult|COND-272a5b4200f4|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["","250–500 mg","2 herë/ditë","5 ditë"]]]},
    "throat-child|COND-272a5b4200f4|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng84/chapter/Recommendations","rows":[[["12–17 vjeç","250–500 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5 ditë"]]]},
    "cellulitis-adult-oral|COND-b015f7e5d777|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","5–7 ditë"]]]},
    "cellulitis-child-oral|COND-b015f7e5d777|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng141/chapter/Recommendations","rows":[[["12–17 vjeç","250–500 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5–7 ditë"]]]},
    "impetigo-adult-oral|COND-67fc8d258802|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["","250 mg","2 herë/ditë","5 ditë"]]]},
    "impetigo-child-oral|COND-67fc8d258802|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng153/chapter/Recommendations","rows":[[["12–17 vjeç","250 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5 ditë"]]]},
    "eczema-adult-oral|COND-9307454d8680|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng190/chapter/Recommendations","rows":[[["","250 mg","2 herë/ditë","5–7 ditë"]]]},
    "eczema-child-oral|COND-9307454d8680|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng190/chapter/Recommendations","rows":[[["12–17 vjeç","250 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 8–11 kg","62,5 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 12–19 kg","125 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 20–29 kg","187,5 mg","2 herë/ditë","5–7 ditë"]],[["1 muaj–11 vjeç · 30–40 kg","250 mg","2 herë/ditë","5–7 ditë"]]]},
    "copd-adult-oral|COND-ed153e16743d|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng114/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","5 ditë"]]]},
    "diabetic-foot-mild|COND-e3d467e6cec5|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng19/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","7 ditë"]]]}}},
  'J01FA10':{"forms":[["PO","Powder for oral suspension","200mg/5ml"],["PO","Film coated tablet","250mg"],["PO","Granules for oral suspension","200mg/5ml"]],
   "scopes":{
    "|COND-25908ace4baa|Fëmijë / adoleshentë":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45","rows":[[["≥2 vjeç","12 mg/kg për dozë · maksimumi 500 mg/ditë","1 herë/ditë","5 ditë"]]]},
    "|COND-25908ace4baa|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45","rows":[[["","500 mg ditën 1, pastaj 250 mg ditët 2–5","1 herë/ditë","5 ditë"]]]},
    "|COND-bd436d732d5c|Fëmijë / adoleshentë":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45","rows":[[["≥2 vjeç","12 mg/kg për dozë · maksimumi 500 mg/ditë","1 herë/ditë","5 ditë"]]]},
    "|COND-bd436d732d5c|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45","rows":[[["","500 mg ditën 1, pastaj 250 mg ditët 2–5","1 herë/ditë","5 ditë"]]]}}},
  'J01MA02':{"forms":[["PO","Film coated tablet","500mg"],["PO","Film coated tablet","250mg"]],
   "scopes":{
    "pyelonephritis-oral-nonpregnant|COND-11cde143207a|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","7 ditë"]]]},
    "pyelonephritis-oral-nonpregnant|COND-11cde143207a|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng111/chapter/Recommendations","rows":[[["","500 mg","2 herë/ditë","7 ditë"]]]}}},
  'J01XD01':{"forms":[["PO","Film coated tablet","500mg"]],
   "scopes":{
    "|COND-075123aad6a9|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4920fcf7-5ceb-46e9-82e0-dc508900bb91","rows":[[["Dizenteri amebike akute","750 mg","3 herë/ditë","5–10 ditë"]]]},
    "|COND-3ffcfb4f7160|Të rritur":{"url":"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4920fcf7-5ceb-46e9-82e0-dc508900bb91","rows":[[["Absces amebik hepatik","500 mg ose 750 mg","3 herë/ditë","5–10 ditë"]]]},
    "|COND-55b8e61f5dba|Të rritur":{"url":"https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm","rows":[[["Gra","500 mg","2 herë/ditë","7 ditë"],["Burra","2 g","dozë e vetme",""]]]}}},
  'J01XE01':{"forms":[["PO","Modified release capsule, hard","100mg"],["PO","Capsule","50mg"]],
   "scopes":{
    "cystitis-women-nonpregnant|COND-f5f958e42eeb|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["Çlirim i modifikuar","100 mg","2 herë/ditë","3 ditë"]],[["Çlirim i zakonshëm · kur mungon forma e modifikuar","50 mg","4 herë/ditë","3 ditë"]]]},
    "cystitis-child|COND-f5f958e42eeb|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["12–15 vjeç · Çlirim i modifikuar","100 mg","2 herë/ditë","3 ditë"]],[["12–15 vjeç · Çlirim i zakonshëm","50 mg","4 herë/ditë","3 ditë"]]]},
    "cystitis-women-nonpregnant|COND-f5f958e42eeb|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["Çlirim i modifikuar","100 mg","2 herë/ditë","3 ditë"]],[["Çlirim i zakonshëm · kur mungon forma e modifikuar","50 mg","4 herë/ditë","3 ditë"]]]},
    "cystitis-women-nonpregnant|COND-47f8c083c9d8|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["Çlirim i modifikuar","100 mg","2 herë/ditë","3 ditë"]],[["Çlirim i zakonshëm · kur mungon forma e modifikuar","50 mg","4 herë/ditë","3 ditë"]]]},
    "cystitis-child|COND-47f8c083c9d8|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["12–15 vjeç · Çlirim i modifikuar","100 mg","2 herë/ditë","3 ditë"]],[["12–15 vjeç · Çlirim i zakonshëm","50 mg","4 herë/ditë","3 ditë"]]]},
    "cystitis-women-nonpregnant|COND-47f8c083c9d8|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["Çlirim i modifikuar","100 mg","2 herë/ditë","3 ditë"]],[["Çlirim i zakonshëm · kur mungon forma e modifikuar","50 mg","4 herë/ditë","3 ditë"]]]}}},
  'J01XX01':{"forms":[["PO","Granules for oral solution","3g"],["PO","Granules for oral solution","3.g"],["PO","Granules","3g"]],
   "scopes":{
    "cystitis-women-nonpregnant|COND-f5f958e42eeb|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["","3 g","dozë e vetme",""]]]},
    "cystitis-women-nonpregnant|COND-f5f958e42eeb|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["","3 g","dozë e vetme",""]]]},
    "cystitis-women-nonpregnant|COND-47f8c083c9d8|Të rritur":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["","3 g","dozë e vetme",""]]]},
    "cystitis-women-nonpregnant|COND-47f8c083c9d8|Fëmijë / adoleshentë":{"url":"https://www.nice.org.uk/guidance/ng109/chapter/Recommendations","rows":[[["","3 g","dozë e vetme",""]]]}}}
 };
 function plan(context,core){
  const draft=buildDraft(context,core);
  if(!draft?.options)return draft;
  const {item,profile,filters,lines,url}=context,p=item.products[0];
  const rule=rules[p.atc];
  const scope=rule?.scopes[[profile?.id||'',filters.indication,filters.population].join('|')];
  if(!scope||scope.url!==url||!scope.rows.some(rows=>JSON.stringify(rows)===JSON.stringify(lines))||
   !rule.forms.some(([route,form,strength])=>route===p.route&&form===p.form&&strength===compact(p.strength)))
   return {reason:'Skema ose forma nuk përputhet me referencën e kontrolluar për këtë substancë. Verifiko burimin.'};
  // The adjunct DailyMed/CDC references are excluded during pregnancy. An
  // unknown status can show the reference, but cannot authorize a draft.
  if(!profile&&!filters.pregnancy)return {statusNeeded:true};
  return draft;
 }
 function buildDraft(context,core){
  if(!context)return null;
  const {item,filters,lines,route,profile,row,population,url}=context;
  if(!filters||!Array.isArray(lines)||!lines.length||
   !lines.every(line=>Array.isArray(line)&&line.length===4&&line.every(field=>typeof field==='string')))return null;
  const {patient,indication,pregnancy}=filters;
  if(!filters.picked||filters.incomplete||!indication||!item?.conditionIds?.includes(indication)||
   ![adult,child].includes(filters.population)||item.products?.length!==1||
   !['','nonpregnant','pregnancy'].includes(pregnancy??'')||!/^https:\/\//.test(url))return null;
  const p=item.products[0];
  if(!p||![p.id,p.registration,p.activeIngredient,p.strength,p.form,p.route].every(s=>typeof s==='string'&&s.trim())||
   core.excludedByAllergy(item,filters.allergies))return null;
  if(profile){
   if(!row||!profile.rows?.includes(row)||profile.population!==population||profile.route!==route||
    !profile.conditionIds?.includes(indication)||row.substanceId!==item.id||!core.referenceMatchesProduct(row,p))return null;
  }else if(row||population!==filters.population)return null;
  const pediatric=filters.population===child;
  if(pediatric){
   if(!patient?.ready||!Number.isInteger(patient.months)||patient.months<1||patient.months>=216||
    !Number.isFinite(patient.kg)||patient.kg<=0||patient.kg>300||
    typeof patient.select!=='function'||patient.select(lines,profile)?.length!==lines.length)return null;
  }else if(patient||population!==adult)return null;
  const kind=presentation(p),strength=compact(p.strength);
  if(p.status!=='Active'||p.substanceId!==item.id||p.atc!==item.atc||
   drugCodes[item.id]!==p.atc||[p.clinicalStatus,item.clinicalStatus].some(s=>/^bllokuar/i.test(s))||
   route!==p.route||core.reviewReason(p)||core.productCaution(p,indication)||!core.productInView(item,p,filters))return null;
  // A dose line captured for a liquid must never be reused with a solid.
  // Keep the same older-child bands as pediatricLines in the reference layer.
  if(population===child&&['tablet','capsule'].includes(kind)&&
   !lines.every(([band])=>/^(?:8|12|13)–(?:11|15|17) vjeç/.test(band)))return null;
  if(core.isEstolate(p)&&(row?.context==='pregnancy'||pregnancy!=='nonpregnant'))return null;
  if(row?.context&&row.context!==pregnancy)return pregnancy?null:{statusNeeded:true};
  if((profile?.nonPregnantOnly&&pregnancy!=='nonpregnant')||(!profile&&pregnancy==='pregnancy'))return null;
  if(p.atc==='J01CE02')return ospen(p,context);
  if(p.atc==='J01XD01'&&['COND-075123aad6a9','COND-3ffcfb4f7160'].includes(indication))
   return amoeba(p,context)||{reason:unsupported};
  if(!kind&&/ml/i.test(p.strength))return {reason:'Verifiko formën dhe përqendrimin pas përgatitjes.'};
  if(!kind||(kind==='topical')!==(route==='TOP'))return {reason:route==='TOP'?
   'Verifiko përqendrimin e preparatit për lëkurë.':unsupported};
  // Reject a fixed age-band example outside the comparison label's daily
  // range. Never use these checks to compute or rescale a patient dose.
  if(pediatric&&p.atc==='J01CA04'){
   const daily={'125 mg':375,'250 mg':750,'500 mg':1500}[lines[0][1]],kg=patient.kg;
   if(lines.length!==1||lines[0][2]!=='3 herë/ditë'||!daily)return null;
   if(kg<40?(daily>90*kg||daily<20*kg):daily!==1500)
    return {reason:'Skema sipas moshës nuk përputhet me peshën. Verifiko dozën sipas kg para përdorimit.',
     source:strength==='125mg/5ml'?'https://www.medicines.org.uk/emc/product/10892/smpc':'https://www.medicines.org.uk/emc/product/10891/smpc'};
  }
  if(pediatric&&kind==='liquid'){
   if(p.atc==='J01CR02'&&strength==='(250mg+62.5mg)/5ml'&&(patient.kg<12.5||patient.kg>37.5))
    return {reason:'Skema fikse e këtij suspensioni nuk përputhet me peshën. Verifiko dozën sipas kg.',
     source:'https://www.medicines.org.uk/emc/product/279/smpc'};
   if(p.atc==='J01FA09'&&(patient.months<6||patient.months>=144))return {reason:'Kontrollo kufijtë e moshës për këtë suspension të klaritromicinës.'};
   if(p.atc==='J01CR02'&&patient.kg>=40)return {reason:'Në peshë ≥40 kg, kontrollo formën dhe skemën në dokumentin e produktit.'};
  }
  if(pediatric&&kind==='tablet'&&p.atc==='J01CR02'&&patient.kg<25)return {reason:'Nën 25 kg, kontrollo një formë të përshtatshme. Kjo tabletë nuk ndahet automatikisht.'};
  if(p.atc==='J01XE01'&&!(kind==='capsule'&&((p.form==='Capsule'&&strength==='50mg')||
   (p.form==='Modified release capsule, hard'&&strength==='100mg'))))return null;
  if(pediatric&&p.atc==='J01FA10'&&kind==='liquid'&&strength==='200mg/5ml'&&
   patient.months>=24&&azithroExamples.has(patient.kg)&&['COND-25908ace4baa','COND-bd436d732d5c'].includes(indication)&&
   url==='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=db52b91e-79f7-4cc1-9564-f2eee8e31c45'&&
   lines.length===1&&lines[0].join('|')==='≥2 vjeç|12 mg/kg për dozë · maksimumi 500 mg/ditë|1 herë/ditë|5 ditë'){
   const size=Number(azithroExamples.get(patient.kg).replace(',','.')),quantity=formatAmount(kind,size);
   return {pediatric,kind,suspension:true,choose:true,options:[{quantity,size,frequency:times['1 herë/ditë'],days:[5],
    label:'DailyMed · tabela 6 · '+patient.kg+' kg · '+quantity}]};
  }
  const options=lines.flatMap(line=>variants(p,kind,line));
  if(!options.length)return {reason:lines.some(l=>l[1].includes('/kg'))?byWeight:
   kind==='liquid'?'Për këtë përqendrim mungon një vëllim i verifikuar për marrje.':unsupported};
  // Do not transfer a generic three-times-daily regimen to registrations
  // with unresolved product-specific frequency. Never infer a BID regimen.
  if(p.atc==='J01CR02'&&kind==='tablet'&&options.some(o=>o.frequency===times['3 herë/ditë'])&&
   ['PRD-b51610e6d2d9cd','PRD-5854bf0099f4b9','PRD-8695f7da8412f6'].includes(p.id)){
   return {frequencyConflict:true,reason:'Verifiko sa herë në ditë merret ky produkt. Skema e përgjithshme nuk është konfirmuar për këtë paketim.',
    source:p.id==='PRD-b51610e6d2d9cd'?'https://deva.com.tr/uploads/product_files/4n6JFoPs66rn3MgxVqwf.pdf':null};
  }
  for(const option of options)option.timing=interval(p,kind,option,context);
  return {pediatric,kind,options,choose:options.length>1||lines.length>1||options[0].choose===true,
   suspension:kind==='liquid'&&/suspension/i.test(p.form)};
 }
 function sentence(plan,option,days,checks={}){
  if(!plan?.options?.includes(option)||!option.days.includes(days))return '';
  if(plan.iu&&(!weightMatches(plan.iu,checks.weight)||checks.confirmIU!==true))return '';
  if(option.split&&checks.confirmSplit!==true)return '';
  const verb=plan.pediatric?'Jepi':'Merr';
  if(option.topical)return 'Aplikoje në lëkurën e prekur '+option.frequency+' për '+days+' ditë.';
  if(plan.kind==='sachet')return 'Trete përmbajtjen e 1 qeseje në ujë dhe pije menjëherë, një herë të vetme.';
  if(option.single)return verb+' '+option.quantity+' nga goja, vetëm një herë.';
  if(option.first)return 'Ditën e parë, '+verb.toLowerCase()+' '+option.first+' njëherësh. Nga dita 2 deri në ditën '+days+', '+verb.toLowerCase()+' '+option.next+' 1 herë në ditë.';
  const when=option.timing?'çdo '+option.timing.hours+' orë':option.frequency;
  return verb+' '+option.quantity+' nga goja, '+when+', për '+days+' ditë.';
 }
 const administrations={'1 herë në ditë':1,'2 herë në ditë':2,'3 herë në ditë':3,'4 herë në ditë':4,'çdo 12 orë':2};
 function summary(plan,option,days,checks){
  const instruction=sentence(plan,option,days,checks);
  if(!instruction)return null;
  // Use only the selected fixed equivalent. A single or changing course has
  // no uniform daily total. Never sum a package, a dose range or an mg/kg line.
  const count=administrations[option.frequency];
  const total=option.size&&count?formatAmount(plan.kind,option.size*count):'';
  return {instruction,daily:total?'Gjithsej '+total+' në ditë.':'',timingUrl:option.timing?.url||''};
 }

 // The choices belong to this rendered card only. Replacing it on any patient,
 // indication, package or allergy change also discards the previous draft.
 function mount(slot,context,core){
  const draft=plan(context,core);
  if(!draft)return;
  function add(parent,tag,text,cls){
   const node=document.createElement(tag);
   if(cls)node.className=cls;
   node.textContent=text;
   parent.appendChild(node);
   return node;
  }
  if(draft.statusNeeded){
   const button=add(slot,'button','Për signaturën, plotëso statusin e shtatzënisë','abx-sig-context');
   button.type='button';
   button.addEventListener('click',()=>{
    const more=document.getElementById('abxMoreContext');
    if(!more.hidden)more.click();
    document.getElementById('abxPregnancy').focus();
   });
   return;
  }
  if(draft.reason){
   const note=add(slot,'p',draft.reason+' ','abx-sig-reason');
   if(draft.source)cite(note,draft.source,'SmPC krahasues');
   const reference=slot.nextElementSibling;
   if(draft.frequencyConflict&&reference?.matches('[data-combination-reference]')){
    const details=add(slot,'details','','abx-dose-limits');
    add(details,'summary','Skema e përgjithshme për substancën');
    details.appendChild(reference);
   }
   return;
  }
  const {options,choose,iu}=draft;
  let option=choose?null:options[0],duration=null,checks={};
  const mg=slot.nextElementSibling;
  if(iu&&!mg?.matches('[data-mg-reference]'))return;
  const card=add(slot,'div','','abx-signature');
  add(card,'div','Signatura · për verifikim','abx-sig-label');
  function cite(parent,href,name){
   const a=add(parent,'a',name+' ↗');
   a.href=href;
   a.target='_blank';
   a.rel='noopener noreferrer';
  }
  function checkbox(parent,title,onChange){
   const label=add(parent,'label','','abx-sig-check');
   const input=add(label,'input','');
   input.type='checkbox';
   input.autocomplete='off';
   add(label,'span',title);
   input.addEventListener('change',()=>{onChange(input.checked);update();});
   return input;
  }
  function buttons(parent,title,values,label,select,active){
   const field=add(parent,'fieldset','','abx-sig-field');
   add(field,'legend',title);
   for(const value of values){
    const button=add(field,'button',label(value));
    button.type='button';
    button.setAttribute('aria-pressed',String(active===value));
    button.addEventListener('click',()=>{
     for(const b of field.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
     select(value);
    });
   }
   return field;
  }
  if(iu){
   // Keep the two independently sourced courses mutually exclusive.
   const tabs=buttons(slot,'Burimi i dozës',['NICE në mg','Skema në IU'],x=>x,selected=>{
    const show=selected==='Skema në IU';
    if(show===mg.hidden)return;
    card.hidden=!show;
    mg.hidden=show;
    checks={};
    weight.value='';
    confirm.checked=false;
    confirm.disabled=true;
    hint.textContent='';
    update();
   },'NICE në mg');
   slot.prepend(tabs);
   card.hidden=true;
   const grid=add(card,'div','','abx-iu-grid');
   const evidence=add(grid,'div','');
   const inputs=add(grid,'div','');
   add(evidence,'strong',iu.schedule,'abx-sig-schedule');
   add(evidence,'p',iu.scope+' Pa konvertim nga mg.','abx-sig-info');
   const sources=add(evidence,'div','','abx-sig-links');
   cite(sources,iu.source,iu.name);
   cite(sources,ospenSmPC,'SmPC · Austri');
   add(evidence,'p','Verifiko dokumentin vendor dhe funksionin renal. Në anuri kërkohet përshtatje.','abx-sig-info');
   const field=add(inputs,'label','','abx-sig-weight');
   add(field,'span','Pesha e matur (kg)');
   const weight=add(field,'input','');
   weight.type='text';
   weight.inputMode='decimal';
   weight.autocomplete='off';
   weight.placeholder='kg';
   const hint=add(inputs,'p','','abx-sig-info');
   hint.setAttribute('role','status');
   const confirm=checkbox(inputs,iu.check,checked=>{checks.confirmIU=checked;});
   confirm.disabled=true;
   weight.addEventListener('input',()=>{
    checks={weight:weight.value};
    confirm.checked=false;
    confirm.disabled=!weightMatches(iu,weight.value);
    hint.textContent=confirm.disabled&&weight.value?'Shembulli vlen vetëm për peshë mbi 40 kg dhe deri në '+iu.upper+' kg. Kontrollo skemën individuale.':'';
    update();
   });
  }
  if(choose)buttons(card,options.length===1?'Konfirmo skemën fikse':'Zgjidh skemën',options,o=>o.label,
   selected=>{if(selected===option)return;option=selected;refreshCourse();});
  const coursesBox=add(card,'div','');
  // Keep the strength beside the sentence even when the heading has scrolled away.
  const product=context.item.products[0];
  const strengthLabel=window.DRX_ABX_STRENGTH.describe(product.strength,context.item,product).text;
  const identity=add(card,'p',product.brand+' · '+strengthLabel.replace(/(\d)(?=(\d{3})+ IU$)/g,'$1 '),'abx-sig-product');
  const instructions=add(card,'div','','abx-sig-instructions');
  instructions.setAttribute('role','status');
  instructions.setAttribute('aria-atomic','true');
  const output=add(instructions,'p','','abx-sig-text');
  const daily=add(instructions,'p','','abx-sig-daily');
  const timing=add(card,'div','','abx-sig-timing');
  const tip=add(card,'p','','abx-sig-tip');
  function update(){
   const result=summary(draft,option,duration,checks);
   output.textContent=result?.instruction||'';
   daily.textContent=result?.daily||'';
   daily.hidden=!daily.textContent;
   timing.replaceChildren();
   timing.hidden=!result?.timingUrl;
   if(result?.timingUrl)cite(timing,result.timingUrl,'Burimi i intervalit');
   identity.hidden=output.hidden=!result;
   tip.hidden=output.hidden||(!iu&&draft.kind!=='liquid');
   tip.textContent=tip.hidden?'':iu?'Merre 1 orë para ushqimit me një gotë ujë.':
    (draft.suspension?'Tunde shishen para çdo doze. ':'')+'Mat sasinë me shiringë orale të shkallëzuar në mL.';
  }
  function refreshCourse(){
   coursesBox.replaceChildren();
   checks={};
   duration=option?.days.length===1?option.days[0]:null;
   if(option?.split){
    const note=add(coursesBox,'p','Anaerobex 500 mg · Austri · ','abx-sig-info');
    cite(note,anaerobexSmPC,'SmPC · §3');
    checkbox(coursesBox,'Fletëudhëzimi vendor lejon ndarjen në dy doza të barabarta.',checked=>{checks.confirmSplit=checked;});
   }
   if(option&&duration===null)buttons(coursesBox,'Zgjidh kohëzgjatjen',option.days,n=>n+' ditë',n=>{duration=n;update();}).classList.add('abx-sig-days');
   update();
  }
  refreshCourse();
 }
 return Object.freeze({plan,sentence,summary,mount});
});
