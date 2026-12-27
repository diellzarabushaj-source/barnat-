/* In-memory reference filters only. Neither an age estimate nor a calculator. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_PATIENT=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const child='Fëmijë / adoleshentë',neonate='Të porsalindur';
 // Match the documented labels of the existing reference tables explicitly.
 // Months are completed months. Upper limits are exclusive. Unknown labels fail closed.
 const bands=new Map([
  ['1–2 muaj',[1,3]],['1–11 muaj',[1,12]],['3–11 muaj',[3,12]],
  ['1 muaj–1 vjeç',[1,24]],['1 muaj–11 vjeç',[1,144]],['3 muaj–11 vjeç',[3,144]],
  ['2 muaj–12 vjeç',[2,156]],['1–4 vjeç',[12,60]],['1–5 vjeç',[12,72]],
  ['2–9 vjeç',[24,120]],['5–11 vjeç',[60,144]],['6–11 vjeç',[72,144]],
  ['5–15 vjeç',[60,192]],['5–17 vjeç',[60,216]],['8–11 vjeç',[96,144]],
  ['8–17 vjeç',[96,216]],['10–17 vjeç',[120,216]],['12–15 vjeç',[144,192]],
  ['12–17 vjeç',[144,216]],['13–17 vjeç',[156,216]],['≥2 vjeç',[24,216]]
 ]);
 const weights=new Map([
  ['<8 kg',kg=>kg<8],['8–11 kg',kg=>kg>=8&&kg<=11],['12–19 kg',kg=>kg>=12&&kg<=19],
  ['20–29 kg',kg=>kg>=20&&kg<=29],['30–40 kg',kg=>kg>=30&&kg<=40]
 ]);
 function matches(label,months,kg){
  const [age,weight,extra]=label.split(' · '),range=bands.get(age);
  if(!range||extra!==undefined||!(months>=range[0]&&months<range[1]))return false;
  if(!weight||['Çlirim i modifikuar','Çlirim i zakonshëm'].includes(weight))return true;
  return weights.get(weight)?.(kg)===true;
 }
 function readChild(population,age,unit,weight){
  if(population!==child&&population!==neonate)return null;
  const invalid=message=>({ready:false,message,allows:()=>false,select:()=>[]});
  if(population===neonate)return invalid('Për të porsalindurit kërkohet protokoll neonatal. Dozat e fëmijëve nuk zbatohen.');
  const rawKg=weight.trim().replace(',','.'),kg=Number(rawKg);
  if(!age.trim()||!rawKg)return invalid('Shëno moshën dhe peshën për të parë referencën.');
  if(!/^\d{1,3}(\.\d{1,3})?$/.test(rawKg)||kg<=0||kg>300)return invalid('Kontrollo peshën në kg.');
  if(!/^\d{1,3}$/.test(age.trim()))return invalid('Shëno moshën me numër të plotë. Për foshnja përdor muajt.');
  if(!['years','months'].includes(unit))return invalid('Zgjidh njësinë e moshës.');
  const months=Number(age)*(unit==='years'?12:1);
  if(months<1)return invalid(unit==='years'?'Për moshën nën një vjeç, zgjidh muajt.':'Nën një muaj kërkohet vlerësim specialistik.');
  if(months>=216)return invalid('Për moshën 18 vjeç e lart zgjidh të rriturit.');
  function allows(profile){
   if(profile.population!==child)return months>=192&&profile.populations?.includes(child)===true&&
    ['cystitis-women-nonpregnant','pyelonephritis-oral-nonpregnant'].includes(profile.id);
   if(['cystitis-child','pyelonephritis-child'].includes(profile.id))return months>=3&&months<192;
   return true;
  }
  function select(lines,profile){
   if(profile&&!allows(profile))return [];
   if(profile&&profile.population!==child)return lines;
   if(profile?.id==='impetigo-child-local')return lines;
   return lines.filter(([label])=>matches(label,months,kg));
  }
  const label=Number(age)+(unit==='months'?' muaj':' vjeç')+' · '+String(kg).replace('.',',')+' kg';
  return {ready:true,months,kg,label,allows,select,message:''};
 }
 function presentations(items,filters,core){
  const groups=new Map();
  for(const item of items){
   if(core.excludedByAllergy(item,filters.allergies))continue;
   for(const p of item.products){
    if(core.reviewReason(p)||!core.productInView(item,p,filters))continue;
    const brand=p.brand.trim(),id=item.id+'|'+brand;
    if(!groups.has(id))groups.set(id,{id,brand,item,products:[]});
    groups.get(id).products.push(p);
   }
  }
  return [...groups.values()].sort((a,b)=>a.brand.localeCompare(b.brand,'sq'));
 }
 function mount({view,core,render,filters,choices,selectionState}){
  const get=id=>view.querySelector('#abx'+id),age=get('ChildAge'),unit=get('AgeUnit'),weight=get('ChildWeight');
  const brand=get('ProductBrand'),form=get('ProductForm'),strength=get('ProductStrength'),pack=get('ProductPack');
  const picker=window.DRX_ABX_SUBSTANCES.mount({view,brand,form,strength,core,onChoose:selectVariant});
  const fields=[brand,form,strength,pack],switches=view.querySelectorAll('[data-population]');
  function clearProduct(from=0){for(const node of fields.slice(from))node.value='';}
  function clearChild(){age.value='';weight.value='';unit.value='years';}
  let removed=false,available=[],pending=null;
  function reset(){picker.close();removed=false;clearChild();clearProduct();}
  function options(select,list,title,auto=false){
   const prev=select.value,signature=JSON.stringify([title,list]);
   if(select._signature!==signature){
    select._signature=signature;
    const fragment=document.createDocumentFragment();
    fragment.append(new Option(title,''));
    let parent=fragment;
    for(const [id,label,section] of list){
     if(section&&parent.label!==section){
      parent=document.createElement('optgroup');
      parent.label=section;
      fragment.append(parent);
     }
     parent.append(new Option(label,id));
    }
    select.replaceChildren(fragment);
   }
   select.disabled=!list.length;
   select.value=list.some(([id])=>id===prev)?prev:auto&&list.length===1?list[0][0]:'';
  }
  const pregnancy=get('Pregnancy'),more=get('MoreContext'),pregnancyField=get('PregnancyField');
  let previousPopulation,showContext=false;
  function syncContext(pop,patient){
   // Never infer pregnancy from age. Discard stale answers on a population switch.
   if(previousPopulation!==pop){
    filters.pregnancy=pregnancy.value='';
    previousPopulation=pop;
    showContext=false;
   }
   const readyChild=pop===child&&patient.ready;
   const eligible=pop==='Të rritur'||readyChild;
   // An unfinished pediatric form cannot expose a reference. Keep an explicit
   // answer during weight edits, and restore it only when the form is complete.
   filters.pregnancy=eligible?pregnancy.value:'';
   const needsConfirmation=readyChild&&core.choiceProfiles(choices,filters.indication,pop)
    .some(profile=>profile.nonPregnantOnly&&patient.allows(profile));
   // Age only affects whether the optional field starts expanded.
   const optional=readyChild&&patient.months<120&&!showContext&&!pregnancy.value;
   more.textContent=needsConfirmation?'Konfirmo statusin':'+ Kontekst shtesë';
   more.hidden=!optional;
   pregnancyField.hidden=pregnancy.disabled=!eligible||optional;
   pregnancyField.parentElement.classList.toggle('abx-allergy-only',!eligible);
  }
  more.addEventListener('click',()=>{
   showContext=true;
   syncContext(filters.population,filters.patient);
   pregnancy.focus();
  });
  function syncChild(){
   const pop=filters.population,isBaby=pop===neonate,pediatric=pop===child||isBaby;
   for(const b of switches)b.setAttribute('aria-pressed',String(b.dataset.population===pop));
   get('PopulationText').textContent=isBaby?'Neonatë':'Të gjithë';
   get('PopulationMore').classList.toggle('is-active',!pop||isBaby);
   get('ChildFields').hidden=!pediatric;
   for(const el of [age,weight]){
    el.required=pop===child;
    el.closest('label').hidden=isBaby;
   }
   get('AgeUnitField').hidden=isBaby;get('DayUnit').hidden=!isBaby;
   const patient=readChild(pop,age.value,unit.value,weight.value);
   // A visual hint only. Never write an inferred value to the age control.
   const guide=get('AgeGuide'),map=window.DRxPediatricWeightAge;
   const hint=pop===child&&!age.value&&map&&/^\d{1,3}([.,]\d{1,3})?$/.test(weight.value.trim())
    ?map.infer(weight.value,map.DEFAULT_MAP):null;
   guide.hidden=!(hint?.bandKeys?.length&&hint.maxMonths!=null);
   guide.textContent=guide.hidden?'':'Orientim nga tabela e peshës: '+hint.label+'. Për dozimin shëno moshën reale.';
   syncContext(pop,patient);
   get('ChildHint').textContent=patient?.message||'';
   get('ChildHint').hidden=!patient?.message;
   return patient;
  }
  function linkedProducts(){
   const items=new Map();
   for(const {item,products} of available){
    if(!items.has(item.id))items.set(item.id,{...item,products:[]});
    items.get(item.id).products.push(...products);
   }
   return [...items.values()].map(item=>({item,products:item.products}));
  }
  function selectLinked(id){
   const g=available.find(g=>g.products.some(p=>p.id===id));
   if(!g)return false;
   const product=g.products.find(p=>p.id===id);
   selectVariant(g.id,product);
   return pack.value===id;
  }
  function selectVariant(brandId,variant){
   clearProduct();
   brand.value=brandId;
   pending=variant;
   try{render();}finally{pending=null;}
  }
  let clinicalKey;
  function sync(items){
   filters.patient=syncChild();
   const key=JSON.stringify([filters.indication,filters.population,filters.patient?.months,filters.patient?.kg]);
   if(key!==clinicalKey){
    picker.close();
    clearProduct();
    removed=false;
    clinicalKey=key;
   }
   const ready=filters.indication&&filters.population&&(!filters.patient||filters.patient.ready);
   const groups=(ready||!filters.indication)?presentations(items,filters,core):[],counts=new Map();
   const linked=new Set(),states=new Map();
   if(filters.population&&filters.indication&&(!filters.patient||filters.patient.ready)){
    const context={...filters,picked:true,incomplete:false};
    for(const g of groups)for(const product of g.products){
     const state=selectionState({...g.item,products:[product]},context);
     states.set(product.id,state);
     if(state.linked)linked.add(product.id);
    }
   }
   available=groups.map(g=>({...g,products:g.products.filter(p=>linked.has(p.id))})).filter(g=>g.products.length);
   // A brand may include both matched and unmatched strengths. Always let the
   // clinician pick the exact presentation even when only one has a reference.
   function sections(entries){
    if(!entries.some(e=>e[2]))return entries.map(([id,label])=>[id,label]);
    return entries.sort((a,b)=>Number(b[2])-Number(a[2])).map(([id,label,match])=>
     [id,label,match?'Me referencë për përzgjedhjen':'Të tjera nga regjistri']);
   }
   for(const g of groups)counts.set(g.brand,(counts.get(g.brand)||0)+1);
   // A filter change must never silently replace a previously chosen presentation.
   const changed=brand.value&&!groups.some(g=>g.id===brand.value&&g.products.some(p=>
    (!form.value||p.formLabel===form.value)&&(!strength.value||p.strength===strength.value)&&(!pack.value||p.id===pack.value)));
   if(changed){removed=true;clearProduct();}
   else if(brand.value)removed=false;
   const nextStep=!filters.population?'Zgjidh grupmoshën':filters.population===neonate?'Kërkohet protokoll neonatal':'Plotëso të dhënat e pacientit';
   options(brand,sections(groups.map(g=>[g.id,counts.get(g.brand)>1?g.brand+' · '+g.item.name+' · '+g.item.atc:g.brand,
    g.products.some(p=>linked.has(p.id))])),
    groups.length?'Zgjidh produktin':!ready?nextStep:'Pa produkt të përputhshëm');
   const group=groups.find(g=>g.id===brand.value);
   picker.sync(groups,linked,group,states);
   let products=group?.products||[];
   const values=key=>sections([...new Set(products.map(p=>p[key]))].map(v=>
    [v,key==='strength'?window.DRX_ABX_STRENGTH.describe(v,group.item,products[0]).text:v,products.some(p=>p[key]===v&&linked.has(p.id))]));
   options(form,values('formLabel'),'Zgjidh formën',true);
   if(pending)form.value=pending.formLabel;
   if(form.value)products=products.filter(p=>p.formLabel===form.value);
   options(strength,form.value?values('strength'):[],'Zgjidh fortësinë',true);
   if(pending)strength.value=pending.strength;
   if(strength.value)products=products.filter(p=>p.strength===strength.value);
   const packs=strength.value?products.map(p=>[p.id,[p.packaging,p.registration,'#'+p.sourceRow].join(' · ')]):[];
   options(pack,packs,'Zgjidh paketimin',true);
   if(pending?.id)pack.value=pending.id;
   get('PackField').hidden=packs.length<2;
   if(pack.value)products=products.filter(p=>p.id===pack.value);
   get('ClearProduct').hidden=!group;
   get('ProductPicker').classList.toggle('has-brand',Boolean(group));
   get('NewPatient').hidden=!(filters.population||filters.indication||group||filters.allergies.length||filters.pregnancy);
   filters.picked=Boolean(group);
   filters.incomplete=Boolean(group&&!pack.value);
   const facts=get('ProductFacts'),p=pack.value&&products[0];
   if(facts.dataset.pack!==(p?.id||'')){
    facts.dataset.pack=p?.id||'';
    facts.hidden=!p;
    facts.open=false;
    const dl=facts.querySelector('dl');
    dl.replaceChildren();
    if(p)for(const [label,value] of [
     ['Përbërja',p.activeIngredient],['Forma dhe fortësia',[p.formLabel,p.strength].join(' · ')],
     ['Rruga për verifikim',p.route],['Paketimi',p.packaging],['Prodhuesi',p.manufacturer],
     ['Mbajtësi i autorizimit',p.authorizationHolder],['Autorizimi',p.registration],['ATC',p.atc],['Burimi','AKPPM · '+p.sourceTab+' · rreshti '+p.sourceRow]
    ]){
     const dt=document.createElement('dt'),dd=document.createElement('dd');
     dt.textContent=label;dd.textContent=value||'Nuk figuron në regjistër';
     dl.append(dt,dd);
    }
   }
   const note=get('ProductNote');
   if(ready&&!groups.length){
    note.hidden=false;
    note.textContent=(removed?'Produkti u hoq. ':'')+'Nuk u gjet produkt për këtë indikacion, grupmoshë dhe filtra. Kontrollo përzgjedhjen.';
    return items;
   }
   if(!ready&&!group&&!removed){
    note.hidden=Boolean(filters.indication&&!groups.length);
    note.textContent=!filters.indication?'Zgjidh indikacionin.':!filters.population?'Zgjidh grupmoshën.':'Plotëso të dhënat e pacientit.';
    return items;
   }
   note.hidden=(!group&&!removed)||Boolean(p&&ready);
   note.textContent=group?[group.item.atc,
    !form.value?'Zgjidh formën':!strength.value?'Zgjidh fortësinë':!pack.value?'Zgjidh paketimin':
     !filters.indication?'Zgjidh indikacionin për signaturën':!filters.population?'Zgjidh grupmoshën për signaturën':''].filter(Boolean).join(' · '):
    removed?'Produkti u hoq sepse nuk përputhet me filtrat e rinj.':'';
   return group?[{...group.item,products}]:items;
  }
  for(const button of switches)button.addEventListener('click',()=>{
   const select=get('CatalogPopulation');
   if(select.value===button.dataset.population)return;
   select.value=button.dataset.population;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  });
  for(const el of [age,weight])el.addEventListener('input',()=>render());
  unit.addEventListener('change',()=>{age.value='';render();age.focus()});
  fields.forEach((field,index)=>field.addEventListener('change',()=>{clearProduct(index+1);render();}));
  get('ClearProduct').addEventListener('click',()=>{clearProduct();render();get('SubstanceTrigger').focus()});
  return {sync,clearChild,reset,linkedProducts,selectLinked};
 }
 return Object.freeze({readChild,presentations,mount});
});
