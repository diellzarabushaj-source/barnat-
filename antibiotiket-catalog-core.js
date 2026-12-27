(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DRX_ANTIBIOTIC_CATALOG_CORE=api;})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('sq').replace(/\s+/g,' ').trim();
 const sortText=(a,b)=>String(a).localeCompare(String(b),'sq');
 const routeMatches=(product,route)=>!route||Boolean(product.route)&&(route==='Parenterale — për verifikim'?product.route.startsWith('PARENTERAL'):route==='Injeksion — për verifikim'?product.route.includes('injeksion'):product.route.split(' / ').some(x=>x===route||x.startsWith(route+' (')));
 // A family filter is a conservative screen. It does not diagnose allergy.
 // Use the full composition, not just a combination's main ATC or first ingredient.
 const allergyFamilies=Object.freeze([
  ['penicillin','Penicilinat',/cillin|cilin[ae]?|penicil|mecillinam|sultamicil|tazobactam/],
  ['cephalosporin','Cefalosporinat',/\b(?:cef|ceph)[a-z]+/],
  ['macrolide','Makrolidët',/azithrom|clarithrom|erythrom|roxithrom|midecamycin/],
  ['quinolone','Kinolonët / fluorokinolonët',/floxacin/],
  ['sulfonamide','Sulfonamidet dhe trimetoprimi',/sulfa(?:diazine|methoxazole)|trimethoprim/],
  ['tetracycline','Tetraciklinat',/tetracyclin|doxycyclin|minocyclin|tigecyclin/],
  ['aminoglycoside','Aminoglikozidet',/gentamicin|gentamycin|neomycin|tobramycin|amikacin/],
  ['carbapenem','Karbapenemët',/penem/],
  ['lincosamide','Linkozamidet',/clindamycin|lincomycin/],
  ['imidazole','Nitroimidazolet',/metronidazol|ornidazol|tinidazol/],
  ['nitrofuran','Nitrofuranet',/nitrofur|furazolidon|furazidin|nifuratel|nifuroxazide/],
  ['fosfomycin','Fosfomicina',/fosfomycin|fosfomicin/],
  ['glycopeptide','Glikopeptidët',/vancomycin|teicoplanin/],
  ['polymyxin','Polimiksinat',/polymyxin|colistin|colistimethate/],
  ['phenicol','Amfenikolët',/chloramphenicol/],
  ['rifamycin','Rifamicinat',/rifampicin|rifaximin|rifamycin/],
  ['fusidic','Acidi fusidik',/fusidic|fusidate/],
  ['mupirocin','Mupirocina',/mupirocin/],
  ['oxazolidinone','Oxazolidinonet',/linezolid/],
  ['polypeptide','Polipeptidet lokale',/tyrothricin|bacitracin/],
  ['quinoline','Derivatet e kinolinës',/clioquinol/]
 ].map(([id,label,pattern])=>Object.freeze({id,label,pattern})));
 const betaFamilies=['penicillin','cephalosporin','carbapenem'];
 const hasBetaFilter=ids=>ids.some(id=>betaFamilies.includes(id));
 const familiesByItem=new WeakMap();
 function allergyGroups(item){
  if(familiesByItem.has(item))return familiesByItem.get(item);
  const text=normalize([item.name,...(item.products||[]).map(p=>p.activeIngredient)].join(' '));
  const ids=allergyFamilies.filter(f=>item.subgroup===f.label||f.pattern.test(text)).map(f=>f.id);
  if(item.group==='Beta-Laktamët'||hasBetaFilter(ids)||[item.atc,...(item.products||[]).map(p=>p.atc)].some(code=>/^J01[CD]/i.test(code)))ids.push('beta');
  familiesByItem.set(item,Object.freeze(ids));return ids;
 }
 function excludedByAllergy(item,ids=[]){
  if(!ids.length)return false;
  const groups=allergyGroups(item);
  return !groups.length || (groups.includes('beta')&&hasBetaFilter(ids)) || ids.some(id=>groups.includes(id));
 }
 function compatibleChoice(row,item,filters){
  return compatibleProducts(row,item,filters).length>0;
 }
 function compatibleProducts(row,item,filters){
  if(!item||(row.substanceId&&row.substanceId!==item.id)||excludedByAllergy(item,filters.allergies))return [];
  return item.products.filter(p=>
   referenceMatchesProduct(row,p,filters.route)&&(!filters.form||filters.form===p.formLabel));
 }
 function filterAntibiotics(antibiotics,filters={},selected=[]){
  const chosen=new Set(selected),term=normalize(filters.search);
  return (Array.isArray(antibiotics)?antibiotics:[]).filter(item=>{
   if(!item.products?.length)return false;
   if(excludedByAllergy(item,filters.allergies))return false;
   if(filters.group&&item.group!==filters.group)return false;
   if(filters.subgroup&&item.subgroup!==filters.subgroup)return false;
   if(filters.generation&&item.generation!==filters.generation)return false;
   if(filters.indication&&!(item.conditionIds||[]).includes(filters.indication))return false;
   if(filters.population&&!(item.populations||[]).includes(filters.population))return false;
   if(!item.products.some(p=>productInView(item,p,filters)))return false;
   if(filters.selectedOnly&&!chosen.has(item.id))return false;
   if(!term)return true;
   return normalize([item.name,item.atc,item.group,item.subgroup,...item.indications,...item.products.filter(p=>productInView(item,p,filters)).flatMap(p=>[p.brand,p.activeIngredient,p.form,p.strength,p.registration])].join(' ')).includes(term);
  }).sort((a,b)=>sortText(a.name,b.name)||sortText(a.atc,b.atc));
 }
 function readSelected(raw,allowedIds){let parsed;try{parsed=JSON.parse(raw||'[]');}catch{return [];}const allowed=new Set(allowedIds);return Array.isArray(parsed)?[...new Set(parsed.filter(x=>typeof x==='string'&&allowed.has(x)))]:[];}
 // Phase 1 is reference-only. Neither favorites nor imported statuses can enable math.
 const isCalculatorApproved=()=>false;
 // Review overlays do not edit source identifiers, pack sizes or clinical approvals.
 function reviewReason(product){
  const conflicts=[product.issues];
  if(product.registration==='PMA-181/20/03/2017')conflicts.push('I njëjti numër figuron për cefaleksinë dhe kloramfenikol. Verifiko autorizimin te AKPPM.');
  if(/\d\s+\d/.test(product.strength||''))conflicts.push('Fortësia ka shifra të ndara në eksport. Kontrollo dokumentin origjinal.');
  return conflicts.filter(Boolean).join(' ')||(/^bllokuar/i.test(product.clinicalStatus)?'Kërkohet verifikim klinik.':'');
 }
 function sourceFormMatches(sourceForm,productForm){
  const source=normalize(sourceForm),product=normalize(productForm);if(!source)return true;if(!product)return false;
  // A solution is not an unrestricted oral presentation. Check explicit
  // solution-only references before the broader form families.
  if(source==='solucion oral'&&!/oral solution|solution for oral/.test(product))return false;
  // A specific preparation in the source needs the same qualifier in
  // the registry. The short label (e.g. "Kapsulë") loses that distinction.
  if(source==='kapsule e forte'&&!/\bhard\b/.test(product))return false;
  if(source==='tablete e veshur me film'&&!/\bfilm[- ]coated\b/.test(product))return false;
  if(source==='tablete e veshur'&&!/\bcoated\b/.test(product))return false;
  if(['pika okulare, solucion','solucion otik'].includes(source)&&!product.includes('solution'))return false;
  if(source==='pika okulare, suspension'&&!(product.includes('drops')&&product.includes('suspension')))return false;
  const kinds=[/krem|cream/,/pomad|ointment/,/tablet/,/kapsul|capsul/,/suspens/,/ovul|pessary/,/pika|drops/,/xhel|gel/,/pulber|powder|pluhur/,/granul/];
  const ss=kinds.filter(r=>r.test(source)),pp=kinds.filter(r=>r.test(product));if(ss.length&&!ss.some(r=>pp.includes(r)))return false;
  const delayed=/te vonuar|delayed[- ]release|\bdr\b/;
  if(delayed.test(source)!==delayed.test(product))return false;
  const extended=/zgjatur|extended|modified|prolonged|sustained|retard|\bxr\b|\ber\b/;
  if(extended.test(source)!==extended.test(product))return false;
  return true;
 }
 // Cross-checks of the imported references. These are display restrictions,
 // not changes to the source sheet or approvals of a local presentation.
 const tridox={
  title:'TRIDOX · ALIMS, pika 4.2',url:'https://www.alims.gov.rs/doc_file/lekovi/smpc/515-01-04606-21-001.pdf',
  comparison:'DailyMed',other:'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=edf589b2-f796-4522-a5e6-2bd0a833922f',
  reason:'TRIDOX 40 mg/5 mL ka udhëzime të veçanta për moshën, dozën dhe maksimumin. Kontrollo dokumentin e autorizuar në Kosovë.'
 };
 const piyelo={
  title:'PiYELOSEPTYL · Biofarma, pika 4.2',url:'https://www.biofarma.com.tr/upload/Piyeloseptyl-Oral-Suspansiyon-100-ml_KUB.pdf',
  comparison:'NICE NG109',other:'https://www.nice.org.uk/guidance/ng109/chapter/Recommendations',
  reason:'Për PiYELOSEPTYL 25 mg/5 mL burimet ndryshojnë për moshën dhe kohëzgjatjen. Kontrollo dokumentin vendor dhe funksionin renal.'
 };
 const cephalexin={reason:'Teksti aktual i Mayo Clinic nuk konfirmon të gjitha hollësitë e kësaj skeme.'};
 const holds=new Map([
  ['M054',cephalexin],['M055',cephalexin],['M056',cephalexin],
  ['M093',tridox],['M096',tridox],['M194',piyelo],['M195',piyelo]
 ]);
 const regimenHold=ref=>holds.get(ref.id);
 // An erythromycin pregnancy alternative does not establish safety of the estolate salt.
 function isEstolate(p){
  return p.atc==='J01FA01'&&(/\bestolat(?:e)?\b/i.test(p.activeIngredient||'')||
   ['PRD-03cd1357c8fd4d','PRD-c1435af00ed445'].includes(p.id));
 }
 function productCaution(product,condition){
  if(product.id==='PRD-97b1b539b39f5e'&&['COND-25908ace4baa','COND-bd436d732d5c','COND-767d04d32fbb'].includes(condition))return tridox;
  if(product.id==='PRD-10c2ec08dafd4d'&&['COND-8a91311af40c','COND-f5f958e42eeb','COND-47f8c083c9d8'].includes(condition))return piyelo;
  return null;
 }
 const compact=value=>normalize(value).replace(/\s/g,'');
 function registeredStrength(product){
  const strength=compact(product.strength);
  // Kosovo price list entry 54. Only this granule registration uses “3.g”.
  if(strength==='3.g'&&product.id==='PRD-f35c822208f08d'&&product.atc==='J01XX01'&&product.formLabel==='Granula')return '3g';
  return strength;
 }
 function legacyPresentationMatches(ref,product){
  const source=normalize(ref.form||ref.formulation),strength=registeredStrength(product);
  if(!source)return true;
  const brand=normalize(product.brand);
  if(source.includes('oracea')&&!/\boracea\b/.test(brand))return false;
  if(source.includes('pce®')&&!/\bpce\b/.test(brand))return false;
  // “tabletë DS / tabletë / suspension” explicitly includes regular tablets.
  if(/^tablete ds(?:$| \/ suspension$)/.test(source)){
   if(/suspens/i.test(product.form))return source.includes('suspension')&&strength==='(200mg+40mg)/5ml';
   return product.atc==='J01EE01'&&/tablet/i.test(product.form)&&(
    (product.id==='PRD-a7af059566dc99'&&strength==='800mg+160mg')||
    (product.id==='PRD-0b6286cbb06ab9'&&strength==='160mg+800mg'));
  }
  // Match an explicit mass or concentration in the archive as a whole.
  // Do not fill missing units or transfer a reference between concentrations.
  const specified=source.match(/\b\d+(?:[.,]\d+)?\s*(?:mg|g)\b(?:\s*\/\s*(?:\d+(?:[.,]\d+)?\s*)?ml\b)?/g);
  if(specified&&(specified.length!==1||compact(specified[0])!==strength))return false;
  if(ref.id==='M193'&&strength!=='100mg')return false;
  if(product.id==='PRD-97b1b539b39f5e'){
   const ids=ref.legacyIds?.length?ref.legacyIds:[ref.id];
   if(ids.every(id=>['M088','M090','M091','M092','M094','M095','M097'].includes(id)))return false;
  }
  return true;
 }
 function referenceMatchesProduct(ref,product,selectedRoute=''){
  if(product.status!=='Active'||reviewReason(product))return false;
  if(ref.substanceId&&product.substanceId&&ref.substanceId!==product.substanceId)return false;
  // For eye/ear drops the pack supports two routes, but each indication
  // belongs only to its own source route. Unverified routes are not evidence.
  if(selectedRoute&&(!routeMatches(product,selectedRoute)||!(ref.route||'').split(' / ').includes(selectedRoute)))return false;
  if(Array.isArray(ref.presentations)){
   const strength=registeredStrength(product);
   if(!ref.presentations.some(p=>sourceFormMatches(p.form,product.form)&&(!p.strengthExact||strength===normalize(p.strengthExact).replace(/\s/g,''))&&(!p.strengthPrefix||strength===p.strengthPrefix||strength.startsWith(p.strengthPrefix+'('))))return false;
  }else{
   if(!sourceFormMatches(ref.form||ref.formulation,product.form))return false;
   if((ref.legacyIds?.length||/^M\d{3}$/.test(ref.id))&&!legacyPresentationMatches(ref,product))return false;
  }
  const s=ref.route||'',p=product.route||'';
  if(s==='PO')return p==='PO';
  // A possible injection route in an export note cannot establish IV or IM use.
  if(s.startsWith('PARENTERAL'))return false;
  if(/IV|IM/.test(s))return s.split(' / ').some(r=>(r==='IV'||r==='IM')&&routeMatches(product,r));
  if(s.startsWith('TOP'))return p.startsWith('TOP');
  return ['OPH','OTIC','NASAL','VAG','INH','PR','OROMUC'].some(r=>s.includes(r)&&p.split(' / ').some(x=>x===r));
 }
 // The source describes cystitis specifically. Keep broad UTI indexing in
 // the archive, but never use it for a dose or a product-level match.
 function sourceScope(ref){
  if(!['M257','M258','M259'].includes(ref.id)&&!ref.legacyIds?.some(id=>['M257','M258','M259'].includes(id)))return ref;
  return {...ref,conditionIds:ref.conditionIds.filter(id=>id==='COND-9b80e9faaf82')};
 }
 function productInView(item,p,filters={}){
  if(p.status!=='Active'||!routeMatches(p,filters.route)||filters.form&&filters.form!==p.formLabel)return false;
  if(!filters.population&&!filters.indication)return true;
  return !item.indicationReferences||item.indicationReferences.some(r=>
   (!filters.indication||sourceScope(r).conditionIds.includes(filters.indication))&&
   (!filters.population||r.populations.includes(filters.population))&&referenceMatchesProduct(r,p,filters.route));
 }
 function matchingRegimens(item,filters={}){return (item.regimens||[]).map(sourceScope).filter(r=>r.conditionIds.length&&item.products.some(p=>referenceMatchesProduct(r,p,filters.route)&&(!filters.form||p.formLabel===filters.form))&&(!filters.indication||r.conditionIds.includes(filters.indication))&&(!filters.population||r.populations.includes(filters.population)));}
 function withChoiceReferences(items,choiceData,conditions){
  const names=new Map(conditions.map(c=>[c.id,c.name])),sources=new Map((choiceData.sources||[]).map(s=>[s.id,s]));
  return items.map(item=>{
   const extra=[];
   for(const p of choiceData.profiles||[])for(const [index,row]of p.rows.entries()){
    const s=sources.get(p.sourceId);if(row.substanceId!==item.id||!s||!item.products.some(product=>referenceMatchesProduct(row,product)))continue;
    extra.push({id:p.id+'-'+index,sourceId:s.id,url:s.url,readDate:s.readDate,conditionIds:p.conditionIds.filter(id=>names.has(id)),route:row.route,form:row.form,presentations:row.presentations,population:p.label,populations:p.populations||[p.population],originalText:p.label+' · '+row.note,note:p.note,calculatorApproved:false,origin:'Renditja e udhëzimit; pa dozë'});
   }
   const refs=[...item.indicationReferences.map(sourceScope).map(r=>{
    if(r.populations.length)return r;
    // Only the reviewed adult indications from these monographs.
    const adult=['SRC-d81588db969c','SRC-fb42636da3e3','SRC-51247cbe3845','SRC-72105c7e2128'].includes(r.sourceId)||
     ['SRC-247e87165186','SRC-3bb686a6ae0f'].includes(r.sourceId)&&r.conditionIds.every(id=>id==='COND-7ae6d1c06d58')||
     r.sourceId==='SRC-1752c6d9e780'&&r.conditionIds.every(id=>id==='COND-e1d8e413cb73')||
     r.sourceId==='SRC-728568175c42'&&r.conditionIds.every(id=>['COND-55b8e61f5dba','COND-1ed77111c3e4','COND-b34e5bdb58ae'].includes(id))||
     r.sourceId==='SRC-db735017a435'&&r.conditionIds.every(id=>['COND-8c37c186481b','COND-272a5b4200f4'].includes(id))||
     r.sourceId==='SRC-c0617711056f'&&r.conditionIds.every(id=>['COND-ca767834f301','COND-8a91311af40c','COND-adb900d9abca'].includes(id));
    return adult?{...r,populations:['Të rritur']}:r;
   }),...extra];
   const ids=[...new Set(refs.filter(r=>!r.legacyIds?.length||item.products.some(p=>referenceMatchesProduct(r,p))).flatMap(r=>r.conditionIds))];
   return {...item,indicationReferences:refs,conditionIds:ids,indications:ids.map(id=>names.get(id)),populations:[...new Set([...item.populations,...refs.flatMap(r=>r.populations)])]};
  });
 }
 const choiceProfiles=(choices,conditionId,population='')=>(choices.profiles||[]).filter(p=>p.conditionIds.includes(conditionId)&&(!population||(p.populations||[p.population]).includes(population)));
 function calculatorState(item,{conditionId='',productId='',regimenId=''}={}){
  const product=item.products.find(p=>p.id===productId),regimen=item.regimens.find(r=>r.id===regimenId),reasons=[];
  if(!conditionId)reasons.push('Zgjidh indikacionin konkret.');
  if(!product)reasons.push('Zgjidh produktin dhe fortësinë konkrete.');
  if(!regimen)reasons.push('Mungon skema Mayo e përzgjedhur për këtë indikacion dhe produkt.');
  if(/^bllokuar/i.test(item.clinicalStatus)||/^bllokuar/i.test(product?.clinicalStatus||'')||/^bllokuar/i.test(regimen?.qaStatus||''))reasons.push('Bllokuar — kërkohet rishikim klinik.');
  if(regimen&&(regimenHold(regimen)||!sourceScope(regimen).conditionIds.includes(conditionId)||!product||regimen.route!==product.route||!referenceMatchesProduct(regimen,product)))reasons.push('Skema nuk përputhet saktësisht me indikacionin, rrugën dhe formën e produktit.');
  if(product&&!product.registryVerifiedAt)reasons.push('Mungon verifikimi lokal i produktit dhe përqendrimit.');
  if(!isCalculatorApproved(regimen))reasons.push('Llogaritja nuk është miratuar klinikisht.');
  return {enabled:false,result:null,reasons,product,regimen};
 }
 return Object.freeze({isEstolate,sourceScope,regimenHold,productCaution,allergyFamilies,hasBetaFilter,allergyGroups,excludedByAllergy,compatibleChoice,compatibleProducts,filterAntibiotics,readSelected,isCalculatorApproved,normalize,routeMatches,reviewReason,productInView,matchingRegimens,sourceFormMatches,referenceMatchesProduct,withChoiceReferences,choiceProfiles,calculatorState});
});
