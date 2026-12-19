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
 function amount(p,kind,dose){
  const strength=compact(p.strength);
  if(kind==='liquid'){
   const ml=liquids[p.atc]?.[strength]?.[dose];
   return ml?ml+' mL':'';
  }
  if(kind==='sachet'&&dose==='3 g'&&(strength==='3g'||(p.id==='PRD-f35c822208f08d'&&strength==='3.g')))return '1 qese';
  const n=units[strength]?.[dose];
  if(!n)return '';
  if(kind==='tablet')return n===1?'1 tabletë':n+' tableta';
  if(kind==='capsule')return n===1?'1 kapsulë':n+' kapsula';
  return '';
 }
 // Each alternative keeps its own amount, frequency and course. A choice
 // remains explicit even when only one alternative fits the presentation.
 function variants(p,kind,line){
  const [band,dose,freq,course]=line;
  const single=freq==='dozë e vetme'&&course==='';
  const days=single?[0]:courses[course];
  if(!days)return [];
  const option=(dose,freqLabel=freq,choose=false)=>{
   const quantity=amount(p,kind,dose),frequency=times[freqLabel];
   if(!quantity||!frequency)return null;
   return {quantity,frequency,days,choose,label:dose+' · '+frequency};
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
  if(p.atc==='J01XD01'&&dose==='500 mg ose 750 mg')return [option('500 mg',freq,true)].filter(Boolean);
  const fixed=option(dose);
  if(fixed&&['Gra','Burra'].includes(band))fixed.label=band;
  return fixed?[fixed]:[];
 }
 // ZITHROMAX label §2.3, table 6: printed example weights only. No
 // interpolation, nearest-weight matching or transfer to another concentration.
 const azithroExamples=new Map([[8,'2,5'],[17,'5'],[25,'7,5'],[33,'10'],[40,'12,5']]);
 function plan(context,core){
  if(!context)return null;
  const {item,filters,lines,route,profile,row,population,url}=context;
  const {patient,indication,pregnancy}=filters;
  if(!filters.picked||filters.incomplete||!indication||!item.conditionIds.includes(indication)||
   ![adult,child].includes(filters.population)||item.products.length!==1||!lines.length||
   core.excludedByAllergy(item,filters.allergies)||!/^https:\/\//.test(url))return null;
  const pediatric=filters.population===child;
  if(pediatric?(!patient?.ready||patient.select(lines,profile).length!==lines.length):patient||population!==adult)return null;
  const p=item.products[0],kind=presentation(p),strength=compact(p.strength);
  if(!p.id||!p.registration||p.status!=='Active'||p.substanceId!==item.id||p.atc!==item.atc||
   drugCodes[item.id]!==p.atc||[p.clinicalStatus,item.clinicalStatus].some(s=>/^bllokuar/i.test(s))||
   route!==p.route||core.reviewReason(p)||core.productCaution(p,indication)||!core.productInView(item,p,filters))return null;
  if(profile&&(!profile.conditionIds.includes(indication)||row.substanceId!==item.id||!core.referenceMatchesProduct(row,p)))return null;
  if(row?.context&&row.context!==pregnancy)return pregnancy?null:{statusNeeded:true};
  if((profile?.nonPregnantOnly&&pregnancy!=='nonpregnant')||(!profile&&pregnancy==='pregnancy'))return null;
  if(p.atc==='J01CE02')return {reason:'Fortësia është në IU dhe doza në mg. Verifiko barasvlerën në dokumentin e produktit.'};
  if(!kind&&/ml/i.test(p.strength))return {reason:'Verifiko formën dhe përqendrimin pas përgatitjes.'};
  if(!kind||(kind==='topical')!==(route==='TOP'))return {reason:route==='TOP'?
   'Verifiko përqendrimin e preparatit për lëkurë.':unsupported};
  if(pediatric&&kind==='liquid'){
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
   const quantity=azithroExamples.get(patient.kg)+' mL';
   return {pediatric,kind,suspension:true,choose:true,options:[{quantity,frequency:times['1 herë/ditë'],days:[5],
    label:'DailyMed · tabela 6 · '+patient.kg+' kg · '+quantity}]};
  }
  const options=lines.flatMap(line=>variants(p,kind,line));
  if(!options.length)return {reason:lines.some(l=>l[1].includes('/kg'))?byWeight:
   kind==='liquid'?'Për këtë përqendrim mungon një vëllim i verifikuar për marrje.':unsupported};
  return {pediatric,kind,options,choose:options.length>1||lines.length>1||options[0].choose===true,
   suspension:kind==='liquid'&&/suspension/i.test(p.form)};
 }
 function sentence(plan,option,days){
  if(!plan?.options?.includes(option)||!option.days.includes(days))return '';
  const verb=plan.pediatric?'Jepi':'Merr';
  if(option.topical)return 'Aplikoje në lëkurën e prekur '+option.frequency+' për '+days+' ditë.';
  if(plan.kind==='sachet')return 'Trete përmbajtjen e 1 qeseje në ujë dhe pije menjëherë, një herë të vetme.';
  if(option.single)return verb+' '+option.quantity+' nga goja, vetëm një herë.';
  if(option.first)return 'Ditën e parë, '+verb.toLowerCase()+' '+option.first+' njëherësh. Nga dita 2 deri në ditën '+days+', '+verb.toLowerCase()+' '+option.next+' 1 herë në ditë.';
  return verb+' '+option.quantity+' nga goja, '+option.frequency+', për '+days+' ditë.';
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
   add(slot,'p',draft.reason,'abx-sig-reason');
   return;
  }
  slot.className='abx-signature';
  add(slot,'div','Signatura · për verifikim','abx-sig-label');
  const {options,choose}=draft;
  let option=choose?null:options[0],duration=null;
  function buttons(parent,title,values,label,select){
   const field=add(parent,'fieldset','','abx-sig-field');
   add(field,'legend',title);
   for(const value of values){
    const button=add(field,'button',label(value));
    button.type='button';
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click',()=>{
     for(const b of field.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
     select(value);
    });
   }
  }
  if(choose)buttons(slot,options.length===1?'Konfirmo skemën fikse':'Zgjidh skemën',options,o=>o.label,
   selected=>{if(selected===option)return;option=selected;refreshCourse();});
  const coursesBox=add(slot,'div','');
  const output=add(slot,'p','','abx-sig-text');
  output.setAttribute('role','status');
  const tip=add(slot,'p','','abx-sig-tip');
  function update(){
   output.textContent=sentence(draft,option,duration);
   output.hidden=!output.textContent;
   tip.hidden=output.hidden||draft.kind!=='liquid';
   tip.textContent=tip.hidden?'':(draft.suspension?'Tunde shishen para çdo doze. ':'')+'Mat sasinë me shiringë orale të shkallëzuar në mL.';
  }
  function refreshCourse(){
   coursesBox.replaceChildren();
   duration=option?.days.length===1?option.days[0]:null;
   if(option&&duration===null)buttons(coursesBox,'Zgjidh kohëzgjatjen',option.days,n=>n+' ditë',n=>{duration=n;update();});
   update();
  }
  refreshCourse();
 }
 return Object.freeze({plan,sentence,mount});
});
