/* NICE tables read 2026-12-16. Display-only regimens, never inputs to the calculator.
 * No dose is inherited by ATC, generic name, drug class or a related diagnosis.
 * A line is [age or formulation constraint, quantity per administration, frequency, course].
 */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_DOSE_REFERENCES=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const adult='Të rritur',child='Fëmijë / adoleshentë';
 const twice='2 herë/ditë',three='3 herë/ditë',four='4 herë/ditë';
 const fixed=(amount,freq,course,age='')=>[[age,amount,freq,course]];
 const doxy=(course,age='')=>fixed('200 mg ditën 1, pastaj 100 mg','1 herë/ditë',course,age);
 const eryth=(course,age='')=>fixed('250–500 mg × 4 ose 500–1 000 mg × 2','në ditë',course,age);
 const amox=days=>[
  ['1–11 muaj','125 mg',three,days],['1–4 vjeç','250 mg',three,days],['5–17 vjeç','500 mg',three,days]
 ];
 const clariBands=(days,start='1 muaj')=>[
  [start+'–11 vjeç · <8 kg','7,5 mg/kg për dozë',twice,days],
  [start+'–11 vjeç · 8–11 kg','62,5 mg',twice,days],
  [start+'–11 vjeç · 12–19 kg','125 mg',twice,days],
  [start+'–11 vjeç · 20–29 kg','187,5 mg',twice,days],
  [start+'–11 vjeç · 30–40 kg','250 mg',twice,days]
 ];
 const childClari=(days,teen='250–500 mg')=>[...clariBands(days),['12–17 vjeç',teen,twice,days]];
 const penV=(days,alternative)=>[
  ['1–11 muaj','62,5 mg','125 mg'],['1–5 vjeç','125 mg','250 mg'],
  ['6–11 vjeç','250 mg','500 mg'],['12–17 vjeç','500 mg','1 000 mg']
 ].map(([age,a,b])=>alternative?[age,a+' × 4 ose '+b+' × 2','në ditë',days]:[age,a,four,days]);
 const childFluclox=days=>[
  ['1 muaj–1 vjeç','62,5–125 mg',four,days],['2–9 vjeç','125–250 mg',four,days],['10–17 vjeç','250–500 mg',four,days]
 ];
 const skinChild=(days,teen)=>({
  flucloxacillin:childFluclox(days),clarithromycin:childClari(days,teen),
  erythromycin:fixed('250–500 mg',four,days,'8–17 vjeç')
 });
 const skinAdult=days=>({
  flucloxacillin:fixed('500 mg',four,days),clarithromycin:fixed('250 mg',twice,days),
  erythromycin:fixed('250–500 mg',four,days)
 });
 const topical=()=>({fusidic:fixed('2% · aplikim në lëkurë',three,'5 ditë'),mupirocin:fixed('2% · aplikim në lëkurë',three,'5 ditë')});
 const throatNote='5 ditë mund të mjaftojnë për simptomat. 10 ditë mund të rrisin mundësinë e eradikimit mikrobiologjik.';
 const short='5 ditë',skin='5–7 ditë',upper='7–10 ditë';
 const childEryth=days=>eryth(days,'8–17 vjeç');
 // Never map 125/31 or 250/62 to a different amoxicillin:clavulanate ratio.
 const strength=p=>p.strength.toLowerCase().replace(/[\s()]/g,'').replace(/,/g,'.');
 const pair=(a,b)=>p=>[a+'mg+'+b+'mg',a+'mg/'+b+'mg'].includes(strength(p));
 const hasLiquid=(a,b)=>p=>strength(p)===a+'mg+'+b+'mg/5ml'&&/suspens/i.test(p.form);
 function coamoxChild(products,course,pyelo=false){
  const lines=[];
  if(products.some(hasLiquid('125','31.25'))){
   lines.push([pyelo?'3–11 muaj':'1–11 muaj','0,25 mL/kg për dozë · 125/31,25 mg në 5 mL',three,course],
    ['1–5 vjeç','5 mL ose 0,25 mL/kg për dozë · 125/31,25 mg në 5 mL',three,course]);
  }
  if(products.some(hasLiquid('250','62.5')))lines.push(['6–11 vjeç','5 mL ose 0,15 mL/kg për dozë · 250/62,5 mg në 5 mL',three,course]);
  const solid=['250','500'].filter(mg=>products.some(pair(mg,'125'))).map(mg=>mg+'/125 mg');
  if(solid.length)lines.push([pyelo?'12–15 vjeç':'12–17 vjeç',solid.join(' ose '),three,course]);
  return lines;
 }
 const coamoxAdult=days=>products=>products.some(pair('500','125'))?fixed('500/125 mg',three,days):[];
 const nitro=(products,pediatric=false)=>{
  const lines=[],age=pediatric?'12–15 vjeç · ':'';
  if(pediatric&&products.some(p=>strength(p)==='25mg/5ml'&&/suspens/i.test(p.form)))lines.push(['3 muaj–11 vjeç','750 mikrogramë/kg për dozë',four,'3 ditë']);
  if(products.some(p=>strength(p)==='100mg'&&/modified release/i.test(p.form)))lines.push([age+'Çlirim i modifikuar','100 mg',twice,'3 ditë']);
  if(products.some(p=>strength(p)==='50mg'&&!/modified|extended/i.test(p.form)))lines.push([age+'Çlirim i zakonshëm'+(pediatric?'':' · kur mungon forma e modifikuar'),'50 mg',four,'3 ditë']);
  return lines;
 };
 const childCefalexin=(days,pyelo)=>[
  ['3–11 muaj','12,5 mg/kg për dozë ose 125 mg',twice,days],
  ['1–4 vjeç','12,5 mg/kg për dozë × 2 ose 125 mg × 3','në ditë',days],
  ['5–11 vjeç','12,5 mg/kg për dozë × 2 ose 250 mg × 3','në ditë',days],
  ['12–15 vjeç','500 mg',pyelo?'2 ose 3 herë/ditë':twice,days]
 ];
 // Profile, source table and exact substance must all agree.
 const tables={
  'diabetic-foot-mild':['NG19',1,{
   flucloxacillin:fixed('500 mg–1 g',four,'7 ditë'),
   clarithromycin:fixed('500 mg',twice,'7 ditë'),
   doxycycline:doxy('7 ditë'),erythromycin:fixed('500 mg',four,'7 ditë')
  }],
  'aom-child':['NG91',1,{amoxicillin:amox(skin),coamoxiclav:p=>coamoxChild(p,skin),clarithromycin:childClari(skin),erythromycin:childEryth(skin)}],
  'sinus-adult':['NG79',1,{penicillin:fixed('500 mg',four,short),coamoxiclav:coamoxAdult(short),
   clarithromycin:fixed('500 mg',twice,short),doxycycline:doxy(short),erythromycin:eryth(short)}],
  'sinus-child':['NG79',2,{penicillin:penV(short,false),coamoxiclav:p=>coamoxChild(p,short),
   clarithromycin:childClari(short,'250 mg ose 500 mg'),doxycycline:doxy(short,'12–17 vjeç'),erythromycin:childEryth(short)}],
  'throat-adult':['NG84',1,{penicillin:fixed('500 mg × 4 ose 1 000 mg × 2','në ditë','5–10 ditë'),
   clarithromycin:fixed('250–500 mg',twice,short),erythromycin:eryth(short)}],
  'throat-child':['NG84',2,{penicillin:penV('5–10 ditë',true),clarithromycin:childClari(short),erythromycin:childEryth(short)}],
  'cap-adult-low':['NG250',1,{amoxicillin:fixed('500 mg',three,short),clarithromycin:fixed('500 mg',twice,short),
   doxycycline:doxy(short),erythromycin:fixed('500 mg',four,short)}],
  'cap-child-nonsevere':['NG250',2,{
   amoxicillin:[['1–2 muaj','125 mg',three,short],['3–11 muaj','125 mg',three,'3 ditë'],['1–4 vjeç','250 mg',three,'3 ditë'],
    ['5–11 vjeç','500 mg',three,'3 ditë'],['12–17 vjeç','500 mg',three,short]],
   clarithromycin:[['1–2 muaj · <8 kg','7,5 mg/kg për dozë',twice,short],...clariBands('3 ditë','3 muaj'),['12–17 vjeç','250–500 mg',twice,short]],
   doxycycline:doxy(short,'12–17 vjeç'),erythromycin:[['8–11 vjeç','250–500 mg',four,'3 ditë'],['12–17 vjeç','250–500 mg',four,short]]
  }],
  'cystitis-women-nonpregnant':['NG109',1,{nitrofurantoin:p=>nitro(p),fosfomycin:fixed('3 g','dozë e vetme','')}],
  'cystitis-child':['NG109',4,{nitrofurantoin:p=>nitro(p,true),cefalexin:childCefalexin('3 ditë',false),
   amoxicillin:[['3–11 muaj','125 mg',three,'3 ditë'],['1–4 vjeç','250 mg',three,'3 ditë'],['5–15 vjeç','500 mg',three,'3 ditë']]}],
  'pyelonephritis-oral-nonpregnant':['NG111',1,{cefalexin:fixed('500 mg','2 ose 3 herë/ditë',upper),
   coamoxiclav:coamoxAdult(upper),ciprofloxacin:fixed('500 mg',twice,'7 ditë')}],
  'pyelonephritis-child':['NG111',3,{cefalexin:childCefalexin(upper,true),coamoxiclav:p=>coamoxChild(p,upper,true)}],
  'cellulitis-adult-oral':['NG141',1,{flucloxacillin:fixed('500 mg–1 g',four,skin),clarithromycin:fixed('500 mg',twice,skin),
   doxycycline:doxy(skin),erythromycin:fixed('500 mg',four,skin)}],
  'cellulitis-child-oral':['NG141',2,{...skinChild(skin,'250–500 mg'),coamoxiclav:p=>coamoxChild(p,skin)}],
  'impetigo-adult-local':['NG153',1,topical()],
  'impetigo-child-local':['NG153',2,topical()],
  'impetigo-adult-oral':['NG153',1,skinAdult(short)],
  'impetigo-child-oral':['NG153',2,skinChild(short,'250 mg')],
  'eczema-adult-oral':['NG190',1,skinAdult(skin)],
  'eczema-child-oral':['NG190',2,skinChild(skin,'250 mg')],
  'copd-adult-oral':['NG114',1,{amoxicillin:fixed('500 mg',three,short),doxycycline:doxy(short),clarithromycin:fixed('500 mg',twice,short)}]
 };
 const footAdvice='Nën 18 vjeç kërko këshillë specialistike për antibiotikun. NICE NG19, pika 1.6.9.';
 function qualifier(profile,key,products){
  const notes=[];
  if(profile.id==='diabetic-foot-mild'&&key==='doxycycline')notes.push('Sipas vlerësimit klinik, doza e mirëmbajtjes mund të rritet deri në 200 mg/ditë.');
  if(key==='penicillin'&&products.some(p=>/\bIU\b/i.test(p.strength)))notes.push('Udhëzimi jep mg. Produktet në IU kërkojnë kontroll të ekuivalencës në dokumentin e produktit. Nuk bëhet konvertim.');
  if(profile.id.startsWith('throat-')&&key==='penicillin')notes.push(throatNote);
  if(profile.id==='cap-child-nonsevere')notes.push('3 ditë vetëm në moshën 3 muaj–11 vjeç, pa komplikime ose sëmundje bazë. Vlerëso stabilitetin klinik.');
  if(profile.id.startsWith('impetigo-'))notes.push('Sipas rëndesës dhe numrit të lezioneve, deri në 7 ditë pas rivlerësimit.');
  if(key==='clarithromycin'&&/^(impetigo|eczema)-/.test(profile.id))notes.push('Në infeksion të rëndë, vetëm për moshën ≥12 vjeç, mund të nevojiten 500 mg dy herë në ditë.');
  if(key==='coamoxiclav'&&profile.population===child){
   if(!products.some(hasLiquid('125','31.25')))notes.push('Për moshën nën 6 vjeç mungon përputhja me 125/31,25 mg në 5 mL.');
   notes.push('Mos transfero vëllimin te një përqendrim tjetër.');
  }
  if(key==='clarithromycin'&&profile.population===child)notes.push('Për peshë jashtë intervaleve të tabelës, verifiko dozën në burimin pediatrik.');
  if(profile.id==='cystitis-child'&&key==='nitrofurantoin'&&products.some(p=>p.id==='PRD-10c2ec08dafd4d'))
   notes.push('Kohëzgjatja e NICE ndryshon nga ajo e prodhuesit të PiYELOSEPTYL. Mos e zbato këtë skemë automatikisht për atë produkt.');
  if(key==='ciprofloxacin')notes.push('Vetëm kur alternativat e zakonshme janë të papërshtatshme. Rrezik efektesh të rënda, të zgjatura ose të pakthyeshme.');
  return notes.join(' ');
 }
 // Additional foreign labels / guidance. These do not add a therapy ranking.
 const dailyMed='https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=';
 const pharynx=['COND-25908ace4baa','COND-bd436d732d5c'];
 const cefpodoxime=dailyMed+'edf589b2-f796-4522-a5e6-2bd0a833922f';
 const cefpodoximeTablets=dailyMed+'ce5646cb-a450-4c2c-8499-6ecf71b12b0e';
 const metronidazole=dailyMed+'4920fcf7-5ceb-46e9-82e0-dc508900bb91';
 const amoeba='Për amebiazë invazive duhet ndjekur edhe me një agjent luminal. Kjo dozë paraqet vetëm fazën me metronidazol.';
 const adjuncts=[
  {drug:'ABX-a3341b80bcb5',ids:pharynx,url:dailyMed+'db52b91e-79f7-4cc1-9564-f2eee8e31c45',
   limit:'Vetëm si linjë e dytë për faringjit ose tonsilit bakterial nga S. pyogenes i ndjeshëm. Verifiko rezistencën dhe rrezikun për zgjatje të QT.',
   adults:fixed('500 mg ditën 1, pastaj 250 mg ditët 2–5','1 herë/ditë',short),
   children:fixed('12 mg/kg për dozë · maksimumi 500 mg/ditë','1 herë/ditë',short,'≥2 vjeç')},
  {drug:'ABX-fe65813a95d5',ids:pharynx,url:cefpodoxime,
   limit:'Vetëm për faringjit ose tonsilit nga S. pyogenes i ndjeshëm. Kontrollo funksionin renal para përdorimit.',
   adults:fixed('100 mg','çdo 12 orë','5–10 ditë'),
   children:[['2 muaj–12 vjeç','5 mg/kg për dozë · maksimumi 100 mg/dozë dhe 200 mg/ditë','çdo 12 orë','5–10 ditë'],
    ['13–17 vjeç','100 mg','çdo 12 orë','5–10 ditë']]},
  {drug:'ABX-fe65813a95d5',ids:['COND-767d04d32fbb'],url:cefpodoxime,
   limit:'Vetëm sinusit maksilar akut bakterial. Kontrollo funksionin renal.',
   adults:fixed('200 mg','çdo 12 orë','10 ditë'),
   children:[['2 muaj–12 vjeç','5 mg/kg për dozë · maksimumi 200 mg/dozë dhe 400 mg/ditë','çdo 12 orë','10 ditë'],
    ['13–17 vjeç','200 mg','çdo 12 orë','10 ditë']]},
  {drug:'ABX-9669707eecd5',ids:['COND-075123aad6a9'],url:metronidazole,limit:amoeba,
   adults:fixed('750 mg',three,'5–10 ditë','Dizenteri amebike akute')},
  {drug:'ABX-9669707eecd5',ids:['COND-3ffcfb4f7160'],url:metronidazole,limit:amoeba,
   adults:fixed('500 mg ose 750 mg',three,'5–10 ditë','Absces amebik hepatik')},
  {drug:'ABX-9669707eecd5',ids:['COND-8d3bd7a39461'],url:metronidazole,limit:amoeba,
   children:fixed('35–50 mg/kg në 24 orë','ndaj totalin ditor në 3 doza','10 ditë','Dozë totale ditore')},
  {drug:'ABX-9669707eecd5',ids:['COND-55b8e61f5dba'],url:'https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm',
   limit:'Trajtim fillestar. Vlerëso dhe trajto partnerët. Rastet persistente kërkojnë rivlerësim.',
   adults:[['Gra','500 mg',twice,'7 ditë'],['Burra','2 g','dozë e vetme','']]}
 ];
 // Conservative display guard. A solid presentation alone does not establish
 // suitability of an infant dose, a split tablet or a weight-based preparation.
 const hasOralLiquid=products=>products.some(p=>/suspens|oral solution|syrup|solution for oral/i.test(p.form));
 const matchesIdentity=(item,p)=>p.substanceId===item.id&&p.atc===item.atc&&
  !/^bllokuar/i.test(item.clinicalStatus)&&[p.id,p.registration,p.activeIngredient,p.strength,p.form].every(s=>typeof s==='string'&&s.trim());
 // Leave the original comparison visible, but distinguish a dose in the
 // source from a whole unit of the selected pack. Never infer a split.
 function solidWarning(item,filters,lines){
  if(!filters.picked||item.products.length!==1)return '';
  const p=item.products[0];
  if(!/tablet/i.test(p.form))return '';
  const size=strength(p);
  const mismatch=(['1g','1000mg','750mg'].includes(size)&&lines.some(line=>line[1]==='500 mg'))||
   (size==='200mg'&&lines.some(line=>line[1]==='100 mg'))||
   (size==='500mg'&&lines.some(line=>line[1]==='250 mg'||line[1].includes('pastaj 250 mg')))||
   (size==='400mg'&&p.atc==='J01XD01');
  return mismatch?'Fortësia e tabletës nuk përputhet me të gjitha dozat e referencës. Mos e ndaj pa konfirmim në dokumentin e produktit.':'';
 }
 function pediatricLines(lines,products){
  if(hasOralLiquid(products))return lines;
  return lines.filter(([age])=>/^(?:8|12|13)–(?:11|15|17) vjeç/.test(age));
 }
 function create({core,choices,esc,link}){
  const keys=new Map(Object.entries(choices.drugIds||{}).map(([k,id])=>[id,k]));
  const sources=new Map(choices.sources.map(s=>[s.id,s]));
  // In the reference library a source can be read independently. Never
  // transfer a conflicting foreign label to the selected patient or product.
  function productConflict(item,filters){
   if(!item||filters.incomplete||core.excludedByAllergy(item,filters.allergies))return null;
   const pp=item.products.filter(p=>core.routeMatches(p,filters.route)&&(!filters.form||p.formLabel===filters.form));
   if(pp.length!==1)return null;
   return core.productCaution(pp[0],filters.indication);
  }
  function productsFor(profile,row,item,filters){
   const products=core.compatibleProducts(row,item,filters).filter(p=>matchesIdentity(item,p)&&
    !(core.isEstolate(p)&&(row.context==='pregnancy'||filters.pregnancy==='pregnancy'))&&
    (!(filters.picked||filters.patient)||!core.productCaution(p,filters.indication)));
   if(keys.get(item?.id)!=='coamoxiclav')return products;
   return products.filter(p=>pair('500','125')(p)||(profile.population===child&&
    (pair('250','125')(p)||hasLiquid('125','31.25')(p)||hasLiquid('250','62.5')(p))));
  }
  function lookup(profile,row,item,filters={}){
   const table=tables[profile.id],key=keys.get(item?.id),source=sources.get(profile.sourceId);
   if(filters.incomplete||!['','nonpregnant','pregnancy'].includes(filters.pregnancy??'')||
    !table||!source||!key||row.substanceId!==item.id||profile.sourceId!=='CHOICE-'+table[0]||
    !profile.rows.includes(row)||!profile.conditionIds.includes(filters.indication)||
    !(profile.populations||[profile.population]).includes(filters.population||profile.population)||
    profile.route!==row.route||source.url!=='https://www.nice.org.uk/guidance/'+table[0].toLowerCase()+'/chapter/Recommendations')return null;
   if(filters.picked&&row.context&&!filters.pregnancy)return null;
   if(filters.pregnancy&&row.context&&row.context!==filters.pregnancy)return null;
   if((filters.patient||filters.picked)&&row.context==='pregnancy'&&!filters.pregnancy)return null;
   if(profile.nonPregnantOnly&&(filters.pregnancy==='pregnancy'||((filters.patient||filters.picked||filters.allergies?.length)&&!filters.pregnancy)))return null;
   const products=productsFor(profile,row,item,filters);
   const spec=table[2][key];
   if(!products.length||!spec)return null;
   const sourceLines=typeof spec==='function'?spec(products):spec;
   const compatible=profile.population===child&&row.route==='PO'?pediatricLines(sourceLines,products):sourceLines;
   const lines=filters.patient?filters.patient.select(compatible,profile):compatible;
   if(!lines.length)return null;
   return {lines,source,table:table[1],note:[solidWarning(item,filters,lines),qualifier(profile,key,products),compatible.length<sourceLines.length?
    'Për zgjedhjen aktuale mungon forma e lëngshme. Shfaqen vetëm intervalet e moshës më të madhe. Verifiko fortësinë dhe aftësinë për gëlltitje.':''].filter(Boolean).join(' ')};
  }
  function presentationAges(item,filters){
   if(filters.population!==child||filters.incomplete||core.excludedByAllergy(item,filters.allergies))return '';
   // Age guidance for an exact strength is limited to formulation-specific tables.
   if(!['coamoxiclav','nitrofurantoin'].includes(keys.get(item.id)))return '';
   for(const profile of core.choiceProfiles(choices,filters.indication,child)){
    if(profile.population!==child)continue;
    for(const row of profile.rows){
     const reference=lookup(profile,row,item,{...filters,patient:null});
     if(!reference)continue;
     const ages=[...new Set(reference.lines.map(([label])=>label.split(' · ')[0]).filter(Boolean))];
     if(ages.length)return reference.source.id.replace('CHOICE-','NICE ')+' · '+ages.join(', ');
    }
   }
   return '';
  }
  function missingReason(item,filters){
   const fallback='Nuk ka skemë të lidhur për këtë produkt, indikacion dhe grupmoshë. Verifiko dokumentin e produktit.';
   if(core.excludedByAllergy(item,filters.allergies)||filters.incomplete)return fallback;
   const conflict=productConflict(item,filters);
   if(conflict)return conflict.reason;
   if(filters.patient&&filters.indication==='COND-e3d467e6cec5')return footAdvice;
   const band=presentationAges(item,filters);
   if(band)return 'Mosha e shënuar është jashtë intervalit të udhëzimit për këtë formë dhe fortësi. '+band+'.';
   const pp=core.choiceProfiles(choices,filters.indication,filters.population);
   for(const profile of pp){
    if(filters.patient&&!filters.patient.allows(profile))continue;
    for(const row of profile.rows){
     if(row.substanceId!==item.id)continue;
     const candidates=core.compatibleProducts(row,item,filters);
     if(!candidates.length)continue;
     if((filters.pregnancy&&row.context&&row.context!==filters.pregnancy)||(profile.nonPregnantOnly&&filters.pregnancy==='pregnancy'))
      return 'Kjo skemë nuk përputhet me statusin e shtatzënisë.';
     if(!productsFor(profile,row,item,filters).length){
      if(keys.get(item.id)==='coamoxiclav'&&candidates.length===1&&/^\d+(\.\d+)?(mg|g)$/.test(strength(candidates[0])))
       return 'Regjistri jep vetëm fortësinë totale. Pa sasinë e secilit përbërës nuk mund të konfirmohet doza për këtë produkt.';
      return 'Udhëzimi nuk jep një skemë të lidhur me këtë formë dhe fortësi. Verifiko përqendrimin në dokumentin e produktit.';
     }
     if(row.context==='pregnancy'&&!filters.pregnancy)return 'Kjo skemë vlen vetëm për shtatzëni. Plotëso fushën e shtatzënisë.';
     if(profile.nonPregnantOnly&&!filters.pregnancy)return 'Kjo skemë kërkon përjashtimin e shtatzënisë. Plotëso fushën e shtatzënisë.';
     if(filters.patient?.ready&&profile.population===child&&row.route==='PO'&&!hasOralLiquid(candidates))
      return 'Për këtë moshë dhe peshë nuk ka referencë të lidhur me formën e zgjedhur. Kontrollo format e tjera në regjistër.';
     if(filters.patient?.ready&&lookup(profile,row,item,{...filters,patient:null}))
      return 'Mosha ose pesha është jashtë intervaleve të udhëzimit për këtë formë. Kontrollo burimin.';
    }
   }
   return fallback;
  }
  // Display only the published adult oral alternative. No patient status,
  // signature plan or chosen duration is derived from this reference.
  function doxyReference(profile,row,item,filters){
   if(!filters.picked||filters.incomplete||filters.patient||filters.population!==adult||
      !['','nonpregnant'].includes(filters.pregnancy)||profile.confirm||
      profile.population!==adult||row.context!=='nonpregnant'||row.tier!=='alternative'||
      item.id!==choices.drugIds.doxycycline||item.products.length!==1)return '';
   const p=item.products[0];
   if(p.atc!=='J01AA02'||p.route!=='PO'||p.substanceId!==item.id||!p.registration||
      !['Capsule, hard','Capsule','Coated tablet','Film coated tablet','Tablet'].includes(p.form)||
      strength(p)!=='100mg'||core.reviewReason(p)||core.productCaution(p,filters.indication)||
      !core.productInView(item,p,filters)||core.excludedByAllergy(item,filters.allergies))return '';
   const source=lookup(profile,row,item,{...filters,picked:false});
   if(source?.lines.length!==1)return '';
   const [age,dose,frequency,course]=source.lines[0];
   if(age||dose!=='200 mg ditën 1, pastaj 100 mg'||frequency!=='1 herë/ditë'||
      !['5 ditë','5–7 ditë'].includes(course))return '';
   return '<div class="abx-doxy-course" data-doxy-reference>'+
    '<div><span>Dita 1</span><strong>200 mg njëherësh</strong></div>'+
    '<div><span>Nga dita 2</span><strong>100 mg një herë në ditë</strong></div>'+
    '<div><span>Gjithsej, përfshirë ditën e parë</span><strong>'+esc(course)+'</strong></div></div>';
  }
  function doseBody(result){
   const {lines,note}=result;
   const content=lines.map(([age,dose,freq,course])=>
    '<div class="abx-dose-line">'+(age?'<span class="abx-age">'+esc(age)+'</span>':'')+
    '<div><strong>'+esc(dose)+'</strong> <span>'+esc(freq)+'</span>'+(course?' <span class="abx-course">'+esc(course)+'</span>':'')+'</div></div>'
   ).join('');
   return (lines.length>3?'<details class="abx-age-bands"><summary>Dozat sipas moshës dhe peshës</summary>'+content+'</details>':content)+
    (note?'<div class="abx-regimen-note">'+esc(note)+'</div>':'');
  }
  function card(profile,row,item,filters){
   const result=lookup(profile,row,item,filters);
   if(!result)return '<div class="abx-regimen-note">Pa skemë që përputhet me formën dhe përqendrimin.</div>';
   return '<div class="abx-card-dose">'+doseBody(result)+(profile.id==='diabetic-foot-mild'?'<div class="abx-regimen-note">'+esc(footAdvice)+'</div>':'')+'</div>';
  }
  function group(title,content,pediatric=false){
   return '<section class="abx-age-column'+(pediatric?' is-pediatric':'')+'"><h4>'+esc(title)+'</h4>'+content+'</section>';
  }
  // Only the selected product pane requests a draft. The callback receives
  // the same eligible source lines as the reference directly beside it.
  function draftSlot(capture,item,filters,source){
   if(!capture||!filters.picked||filters.incomplete||!filters.population||item.products.length!==1)return '';
   capture({item,filters,...source});
   return '<div data-signature-slot></div>';
  }
  function labelGroups(item,filters,capture){
   if(filters.pregnancy==='pregnancy')return [];
   const ref=adjuncts.find(entry=>entry.drug===item.id&&entry.ids.includes(filters.indication));
   if(!ref)return [];
   const blocks=[];
   for(const [pop,sourceLines] of [[adult,ref.adults],[child,ref.children]]){
    if(!sourceLines||filters.population&&filters.population!==pop)continue;
    const products=item.indicationReferences.filter(r=>r.conditionIds.includes(filters.indication)&&r.route==='PO'&&r.populations.includes(pop))
     .flatMap(r=>core.compatibleProducts(r,item,filters))
     .filter(p=>matchesIdentity(item,p)&&/tablet|suspens/i.test(p.form)&&!/(extended|modified|prolonged)[- ]release/i.test(p.form))
     .filter(p=>ref.url!==cefpodoxime||/suspens/i.test(p.form)||p.form==='Film coated tablet'&&['100mg','200mg'].includes(strength(p)))
     .filter(p=>!core.productCaution(p,filters.indication)||(!filters.patient&&!filters.picked&&item.products.length>1&&!filters.form));
    const eligible=pop===child?pediatricLines(sourceLines,products):sourceLines;
    const lines=filters.patient?filters.patient.select(eligible):eligible;
    if(!products.length||!lines.length)continue;
    // The suspension label is not the source for a film-coated tablet.
    const tablets=ref.url===cefpodoxime&&products.every(p=>p.form==='Film coated tablet');
    const url=tablets?cefpodoximeTablets:ref.url;
    const source=tablets?'DailyMed · tableta të veshura me film':url.startsWith(dailyMed)?'DailyMed · etiketë e SHBA':'CDC · trajtimi';
    const renal=ref.url===cefpodoxime?' Këto intervale nuk vlejnë në insuficiencë renale të rëndë ose hemodializë.':'';
    const limit=ref.limit+renal+(tablets?' Tabletat merren me ushqim.':'');
    const second=ref.url===metronidazole?link('https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/travelers-diarrhea.html','CDC · faza luminale'):'';
    const discrepancy=products.map(p=>core.productCaution(p,filters.indication)).find(Boolean);
    const warning=discrepancy&&pop===child?'<div class="abx-regimen-note">'+esc(discrepancy.reason)+' '+link(discrepancy.url,discrepancy.title)+'</div>':'';
    blocks.push(group(pop,warning+'<div class="abx-dose-route">Nga goja · referencë</div><div class="abx-regimen-note">'+esc(limit)+'</div>'+
     draftSlot(capture,item,filters,{lines,population:pop,url,route:'PO'})+doseBody({lines,note:solidWarning(item,filters,lines)})+'<div class="abx-dose-cite">'+link(url,source)+' '+second+'</div>',pop===child));
   }
   return blocks;
  }
  function summary(item,filters,selection,checkOnly=false,capture){
   if(filters.incomplete||filters.patient&&!filters.patient.ready||!filters.indication||core.excludedByAllergy(item,filters.allergies))return '';
   if(!['','nonpregnant','pregnancy'].includes(filters.pregnancy??'')||
    filters.picked&&(![adult,child].includes(filters.population)||item.products.length!==1||
     (filters.population===child)!==Boolean(filters.patient)))return '';
   const pp=core.choiceProfiles(choices,filters.indication,filters.population);
   const blocks=[],seen=new Set();
   for(const profile of pp){
    if(selection&&profile.id!==selection||filters.patient&&!filters.patient.allows(profile))continue;
    for(const row of profile.rows){
     if(row.substanceId!==item.id||seen.has(profile.id))continue;
     const result=lookup(profile,row,item,filters);
     if(!result)continue;
     if(checkOnly)return true;
     seen.add(profile.id);
     const pediatric=profile.population===child,under18=profile.populations?.includes(child);
     const heading=pediatric?'Fëmijë dhe adoleshentë':under18?'Nga 16 vjeç':'Të rritur';
     const tiers={first:'Zgjedhja e parë',second:'Zgjedhja e dytë',alternative:'Alternativë'};
     const restrictions=profile.rows.filter(r=>r.substanceId===item.id).map(r=>
      filters.picked?[tiers[r.tier],r.note].filter(Boolean).join(' · '):r.note).filter(Boolean);
     const context=row.context==='pregnancy'?'Vetëm në shtatzëni':row.context==='nonpregnant'||profile.nonPregnantOnly?'Jo në shtatzëni':'';
     const route=row.route==='TOP'?'Në lëkurë':'Nga goja';
     const restrictionsHtml='<div class="abx-regimen-note">'+esc([...new Set(restrictions)].join(' '))+'</div>';
     const slot=draftSlot(capture,item,filters,{lines:result.lines,population:profile.population,profile,row,route:row.route,url:result.source.url});
     const schedule=doxyReference(profile,row,item,filters);
     const sourceBody=(schedule||doseBody(result))+'<div class="abx-dose-cite">'+link(result.source.url,'NICE '+tables[profile.id][0]+' · tabela '+result.table)+'</div>';
     const sourceView=slot&&item.atc==='J01CE02'?'<div data-mg-reference>'+sourceBody+'</div>':
      slot&&item.atc==='J01CR02'?'<div data-combination-reference>'+sourceBody+'</div>':sourceBody;
     const details='<div class="abx-dose-route">'+esc([/ · (oral|PO|TOP|lëkurë)/.test(profile.label)?'':route,context].filter(Boolean).join(' · '))+'</div>'+
      (filters.picked?restrictionsHtml:'')+slot+sourceView+
      (filters.picked?'':restrictionsHtml);
     const label=esc(profile.label);
     const caution='<div class="abx-regimen-note">'+esc(profile.note)+'</div>';
     const gated=profile.confirm&&selection!==profile.id;
     const view=gated?'<details class="abx-dose-confirm"><summary>'+label+' · Shih dozën</summary>'+caution+details+'</details>':
      '<div class="abx-regimen-context">'+label+'</div>'+details+'<details class="abx-dose-limits"><summary>Kufizimet</summary>'+caution+'</details>';
     blocks.push(group(heading,view,pediatric));
     if(profile.id==='diabetic-foot-mild')blocks.push(group('Fëmijë dhe adoleshentë','<div class="abx-specialist">'+esc(footAdvice)+'</div>',true));
    }
   }
   if(!blocks.length&&!selection)blocks.push(...labelGroups(item,filters,capture));
   if(!blocks.length)return '';
   return '<div class="abx-dose-grid">'+blocks.join('')+'</div>';
  }
  return Object.freeze({lookup,doxyReference,card,summary,productsFor,missingReason,presentationAges,productConflict});
 }
 return Object.freeze({create,footAdvice});
});
