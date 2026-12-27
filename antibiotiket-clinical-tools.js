(function(root){
 'use strict';
 function create({core,all,choices,conditions,esc,link}){
  const protocolData=root.DRX_ANTIBIOTIC_PROTOCOLS,calculate=root.DRX_ANTIBIOTIC_DOSE_ENGINE.createApprovedCalculator(protocolData.approvedBindings),results=new Map();
  const activeConditions=new Map(),drafts=new Map(),profiles=new Map(),byId=new Map(all.map(a=>[a.id,a])),sources=new Map(choices.sources.map(s=>[s.id,s]));
  const workspaces=new Map();
  const doses=root.DRX_ABX_DOSE_REFERENCES?.create({core,choices,esc,link,conditions});
  const cardDose=(profile,row,item,filters)=>doses?.card(profile,row,item,filters)||'';
  function catalogDose(item,filters,capture){
   return doses?.summary(item,filters,filters.picked?undefined:profiles.get(filters.indication),false,capture)||'';
  }
  const tierNames={first:'Zgjedhja e parë',second:'Zgjedhja e dytë',alternative:'Alternativa'};
  function filteredChoices(filters,visible,profile,heading,picker){
   const source=sources.get(profile.sourceId);
   const selected=filters.pregnancy||'';
   const problem=profile.nonPregnantOnly&&selected!=='nonpregnant';
   const options=problem?[]:profile.rows.filter(row=>{
    const item=visible.get(row.substanceId);
    return item&&core.compatibleChoice(row,item,filters)&&
     (!doses||doses.productsFor(profile,row,item,filters).length>0)&&
     (!filters.patient||doses?.lookup(profile,row,item,filters))&&
     (!selected||!row.context||row.context===selected);
   });
   const groups=Object.entries(tierNames).map(([tier,title])=>{
    const matches=options.filter(r=>r.tier===tier);
    if(!matches.length)return '';
    const cards=matches.map(row=>{
     const item=visible.get(row.substanceId);
     const candidates=doses?.productsFor(profile,row,item,filters)||core.compatibleProducts(row,item,filters);
     const products=filters.patient?candidates.filter(p=>doses.lookup(profile,row,{...item,products:[p]},filters)):candidates;
     const versions=products.map(p=>'<div><b>'+esc(p.brand)+'</b> · '+esc(p.strength)+' · '+esc(p.formLabel)+'</div>').join('');
     const qualifier=row.context==='pregnancy'?'Vetëm në shtatzëni':row.context==='nonpregnant'?'Jo në shtatzëni':'';
     return '<li><div class="abx-match-title"><b>'+esc(item.name)+'</b>'+(qualifier?'<small>'+qualifier+'</small>':'')+
      '</div><span class="abx-choice-route">'+esc(row.route+' · '+row.form)+'</span>'+
      (row.note?'<p>'+esc(row.note)+'</p>':'')+
      cardDose(profile,row,item,filters)+(products.length?'<details class="abx-choice-products"><summary>Shih produktet ('+products.length+')</summary><div>'+versions+'</div></details>':'')+'</li>';
    }).join('');
    return '<section class="abx-choice-tier is-'+tier+'"><h3>'+title+'</h3><ul>'+cards+'</ul></section>';
   }).join('');
   const confirm=!filters.population?'Zgjidh grupmoshën te Pacienti për të konfirmuar statusin e shtatzënisë.':
    'Ky profil kërkon që të përjashtohet shtatzënia. Konfirmo statusin te Pacienti.';
   const reason=problem?(selected?'Ky profil përjashton shtatzëninë. Verifiko udhëzimin për shtatzëni.':confirm):
    'Asnjë opsion me produkt të përshtatshëm nuk përputhet me profilin dhe filtrat. Kontrollo udhëzimin ose këshillohu me mikrobiologun.';
   return '<section class="abx-choice-panel abx-filtered-options" aria-label="Opsionet sipas udhëzimit">'+heading+picker+
    '<p class="abx-choice-context">'+esc(profile.note)+'</p>'+
    (groups||'<p class="abx-no-match">'+reason+'</p>')+
    '<div class="abx-choice-source">'+link(source.url,source.type)+'<span>Kontrollo moshën, shtatzëninë, funksionin renal, ndërveprimet dhe rezistencën lokale. Produktet figurojnë në eksportin e AKPPM. Stoku nuk dihet.</span></div></section>';
  }
  function renderChoices(filters,visibleRows){
   if(!filters.indication)return '';
   const available=core.choiceProfiles(choices,filters.indication,filters.population);
   const pp=filters.patient?available.filter(p=>filters.patient.allows(p)):available,title=conditions.get(filters.indication)||'';
   const screened=Boolean(filters.allergies?.length||filters.pregnancy||filters.patient);
   const heading='<div class="abx-choice-heading"><div><span class="abx-catalog-eyebrow">'+(screened?'OPSIONET SIPAS UDHËZIMIT':'RENDITJA SIPAS INDIKACIONIT')+'</span><h2>'+esc(title)+'</h2></div><span class="abx-catalog-pill">Referencë · pa miratim lokal</span></div>';
   if(!pp.length&&filters.indication==='COND-e3d467e6cec5'&&root.DRX_ABX_DOSE_REFERENCES)return '<section class="abx-choice-panel">'+heading+'<p class="abx-specialist">'+esc(root.DRX_ABX_DOSE_REFERENCES.footAdvice)+' '+link(sources.get('CHOICE-NG19')?.url,'NICE NG19')+'</p></section>';
   if(filters.patient&&!filters.patient.ready)return '';
   if(filters.patient&&!pp.length&&available.length)return '<section class="abx-choice-panel">'+heading+'<p class="abx-no-match">Mosha nuk mbulohet nga kjo skemë. Kërko këshillë specialistike.</p></section>';
   if(!pp.length)return '<section class="abx-choice-panel" aria-label="Renditja sipas indikacionit">'+heading+'<p class="abx-section-note">Mungon renditje burimore për këtë indikacion dhe popullatë. Lista më poshtë nuk nënkupton zgjedhje të parë, të dytë ose alternativë.</p></section>';
   const current=profiles.get(filters.indication),profile=pp.find(p=>p.id===current)||(pp.length===1&&!pp[0].confirm?pp[0]:null);
   const picker=screened&&pp.length===1&&!pp[0].confirm?'<p class="abx-profile-label">'+esc(profile.label)+'</p>':'<label class="abx-choice-population">Konteksti i udhëzimit<select data-choice-profile="'+esc(filters.indication)+'"><option value="">Zgjidh popullatën dhe kontekstin</option>'+pp.map(p=>'<option value="'+esc(p.id)+'" '+(p===profile?'selected':'')+'>'+esc(p.label)+'</option>').join('')+'</select></label>';
   if(!profile)return '<section class="abx-choice-panel" aria-label="Renditja sipas indikacionit">'+heading+picker+'<p class="abx-section-note">'+esc(pp.length===1?pp[0].note:'Zgjidh grupmoshën dhe gjendjen klinike për të parë opsionet.')+'</p></section>';
   const visible=new Map((visibleRows||core.filterAntibiotics(all,filters)).map(a=>[a.id,a]));
   if(screened)return filteredChoices(filters,visible,profile,heading,picker);
   const source=sources.get(profile.sourceId);
   const groups=Object.entries(tierNames).map(([tier,label])=>{
    const rows=profile.rows.filter(r=>r.tier===tier);
    const cards=rows.map(row=>{const hit=visible.get(row.substanceId),item=hit||byId.get(row.substanceId),compatible=item?.products.some(p=>core.referenceMatchesProduct(row,p));if(!compatible)return '<li class="abx-choice-unavailable"><b>'+esc(item?.name||row.sourceSubstance||'Antibiotiku i burimit')+'</b><span class="abx-choice-route">'+esc(row.route+' · '+row.form)+'</span><p>Pa produkt të përputhshëm për këtë rrugë/formë në eksportin AKPPM.</p>'+(row.note?'<p>'+esc(row.note)+'</p>':'')+'<small>Nuk shtohet në katalog dhe nuk zëvendësohet automatikisht.</small></li>';
     const shown=hit&&core.compatibleChoice(row,item,filters)&&(!doses||doses.productsFor(profile,row,item,filters).length>0);return '<li><b>'+esc(item.name)+'</b><span class="abx-choice-route">'+esc(row.route+' · '+row.form)+'</span>'+(row.note?'<p>'+esc(row.note)+'</p>':'')+(shown?cardDose(profile,row,item,filters)+'<button type="button" data-choice-open="'+esc(item.id)+'">Shiko antibiotikun <span aria-hidden="true">↗</span></button>':'<p class="abx-choice-filtered">Nuk përputhet me filtrat aktualë.</p>')+'</li>';}).join('');
    return '<section class="abx-choice-tier is-'+tier+'"><h3><span aria-hidden="true">'+(tier==='first'?'01':tier==='second'?'02':'03')+'</span>'+label+'</h3><ul>'+(cards||'<li class="abx-choice-empty">'+esc(tier==='second'?profile.secondNote||'Burimi nuk specifikon zgjedhje të dytë.':'Burimi nuk specifikon alternativë për këtë kontekst.')+'</li>')+'</ul></section>';
   }).join('');
   return '<section class="abx-choice-panel" aria-label="Renditja sipas indikacionit">'+heading+picker+'<div class="abx-choice-grid">'+groups+'</div><p class="abx-choice-context">'+esc(profile.note)+'</p><div class="abx-choice-source">'+link(source.url,source.type)+'<span>Burimi lexuar më '+esc(source.readDate)+' · nuk përbën përzgjedhje automatike për pacientin</span></div></section>';
  }
  const draftKey=(id,conditionId)=>id+'::'+(conditionId||'');
  function draftFor(item,conditionId){const key=draftKey(item.id,conditionId);let draft=drafts.get(key);if(!draft){draft={conditionId:conditionId||'',productId:'',regimenId:'',age:'',ageUnit:'years',weight:'',crcl:'',dialysis:''};drafts.set(key,draft);}activeConditions.set(item.id,conditionId||'');return draft;}
  function eventDraft(container){const id=container.dataset.calculator,conditionId=container.dataset.calculatorCondition??activeConditions.get(id)??'';return drafts.get(draftKey(id,conditionId));}
  function patientFor(d,selected){return {productId:d.productId,conditionId:d.conditionId,route:selected?.route,ageYears:d.age===''?NaN:d.ageUnit==='years'?Number(d.age):d.ageUnit==='months'?Number(d.age)/12:NaN,weightKg:d.weight===''?NaN:Number(d.weight),crclMlMin:d.crcl===''?NaN:Number(d.crcl),dialysis:d.dialysis==='no'?false:d.dialysis==='yes'?true:undefined};}
  function releasedSource(item,conditionId,product,source){
   const id=source?.modelBindingId,b=protocolData.approvedBindings[id];
   if(!product||core.reviewReason(product)||!source||!calculate.isReleased(id)||[item.clinicalStatus,product.clinicalStatus,source.qaStatus].some(s=>/^bllokuar/i.test(s||'')))return false;
   const norm=s=>core.normalize(s).replace(/\s/g,'');
   return b.productId===product.id&&b.conditionId===conditionId&&b.sourceId===source.sourceId&&b.sourceVersion===source.sourceVersion&&b.route===source.route&&core.routeMatches(product,b.route)&&norm(b.form)===norm(product.form)&&norm(b.strength)===norm(product.strength);
  }
  function calculatorAvailable(item,conditionId){return item.products.some(p=>protocolData.candidates(item,conditionId,p,core).some(s=>releasedSource(item,conditionId,p,s)));}
  function stateFor(item,d){const state=protocolData.workspaceState(item,d,core);if(releasedSource(item,d.conditionId,state.product,state.selected)){const assessed=calculate.assess(state.selected.modelBindingId,patientFor(d,state.selected));return {...state,...assessed};}return state;}
  function statusHtml(state){return '<strong>'+(state.enabled?'Gati për llogaritje':'Plotëso të dhënat')+'</strong><p>'+(state.enabled?'Skema dhe produkti kanë miratim të dokumentuar.':'Kontrollo moshën, peshën dhe fushat e kërkuara.')+'</p>'+(state.reasons.length?'<details><summary>Detajet ('+state.reasons.length+')</summary><ul>'+state.reasons.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul></details>':'');}
  function refreshStatus(container,item,d){results.delete(draftKey(item.id,d.conditionId));if(typeof container.querySelector!=='function')return;const state=stateFor(item,d),status=container.querySelector('[data-calc-status]'),button=container.querySelector('[data-calculate]'),output=container.querySelector('[data-calc-result]');if(status)status.innerHTML=statusHtml(state);if(button)button.disabled=!state.enabled;if(output)output.replaceChildren();}
  const ageUnits={years:'Vite',months:'Muaj',days:'Ditë'};
  const weightApplies=(item,product)=>(product?[product]:item.products).some(p=>p.route==='PO'||/IV|IM|PARENTERAL|INH/.test(p.route));
  // Source alternatives must not be interpolated. Keep this presentation
  // formatter out of the eligibility checks and the calculation engine.
  function regimenInfo(r){
   const format=n=>String(n).replace('.',',');
   const range=(min,max,alternatives)=>format(min)+(max!=null&&max!==min?(alternatives?' ose ':'–')+format(max):'');
   const daily=/\/(?:ditë|24h)$/.test(r.doseUnit||'');
   const label=daily?'Doza totale në 24 orë':'Doza referencë';
   const dose=r.doseMin==null?'Nuk specifikohet':range(r.doseMin,r.doseMax,r.id==='M195'&&r.doseMin===5&&r.doseMax===7)+' '+(r.doseUnit||'');
   const duration=r.daysMin==null&&r.daysMax==null?'':range(r.daysMin??r.daysMax,r.daysMax,r.id==='M125'&&r.daysMin===10&&r.daysMax===14)+' ditë';
   const interval=['M192','M194'].includes(r.id)&&r.interval==='q6h'?'4 herë/ditë':r.id==='M140'&&r.interval==='q6h'&&daily?'Në 4 doza të barabarta, çdo 6 orë':
    (r.interval||'').replace(/\bq(\d+(?:–\d+)?)h\b/g,'çdo $1 orë').replace(/^q7 ditë$/,'çdo 7 ditë');
   return {label,dose,interval,duration,summary:[dose,interval,duration].filter(Boolean).join(' · ')};
  }
  function sourceWarning(r){
   const hold=core.regimenHold(r);
   if(hold)return '<li class="abx-catalog-regimen"><b>'+esc(r.id)+' · Kërkon verifikim</b>'+
    '<p class="abx-dose-context">'+esc([r.population,r.formulation].filter(Boolean).join(' · '))+'</p><p class="abx-dose-block-reason">'+esc(hold.reason)+'</p>'+
    link(r.mayoUrl,'Mayo Clinic')+(hold.url?' · '+link(hold.url,hold.title):'')+
    (hold.other?' · '+link(hold.other,hold.comparison):'')+'</li>';
   return '';
  }
  function regimenCaution(r){
   if(['M007','M124','M125','M126'].includes(r.id))return '<p class="abx-regimen-note">Për H. pylori, verifiko ndjeshmërinë ndaj klaritromicinës para përdorimit. '+
    link('https://gi.org/wp-content/uploads/2025/01/ACG-Hpylori-Guidelines-Highlights-2024-FINAL.pdf.pdf','ACG 2024')+'</p>';
   if(['M191','M192','M193'].includes(r.id))return '<p class="abx-regimen-note">Vetëm për infeksion të poshtëm urinar. Shmang në dyshim për pielonefrit ose sepsë urinare. Kontrollo funksionin renal. '+
    link('https://www.gov.uk/drug-safety-update/nitrofurantoin-now-contraindicated-in-most-patients-with-an-estimated-glomerular-filtration-rate-egfr-of-less-than-45-ml-min-1-73m2','MHRA')+'</p>';
   return '';
  }
  function renderCalculator(item,conditionId){
   workspaces.set(item.id,item);
   const d=draftFor(item,conditionId);
   if(d.productId&&!item.products.some(p=>p.id===d.productId)){
    d.productId='';d.regimenId='';results.delete(draftKey(item.id,conditionId));
   }
   let state=stateFor(item,d);const previous=results.get(draftKey(item.id,conditionId));if(previous?.status==='blocked')state={...state,enabled:false,reasons:previous.reasons};const product=state.product;
   const regimens=state.available;
   const routes=[...new Set(item.products.map(p=>p.route))];
   const conflict=product&&core.productCaution(product,conditionId);
   const products=routes.map(route=>'<optgroup label="'+esc(route)+'">'+item.products.filter(p=>p.route===route).map(p=>'<option value="'+esc(p.id)+'" '+(p.id===d.productId?'selected':'')+' title="'+esc(p.form)+'">'+esc(p.brand+' · '+p.strength+' · '+p.formLabel+(/modified|extended|prolonged|sustained/i.test(p.form)?' (MR)':''))+'</option>').join('')+'</optgroup>').join('');
   const label='Kalkulatori për '+item.name;
   const chosen=state.selected;
   const regimenPicker=!conflict&&regimens.length>1?'<label class="abx-calc-wide">Skema e dozimit<select data-calc-field="regimenId"><option value="">Zgjidh skemën e burimit</option>'+regimens.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===d.regimenId?'selected':'')+'>'+esc(r.sourceKind+' · '+r.population+' · '+(/^bllokuar/i.test(r.qaStatus)?'Bllokuar':regimenInfo(r).summary))+'</option>').join('')+'</select></label>':'';
   const renal=item.id==='ABX-7f2058bb1770'?'<label>CrCl (ml/min)<input type="number" min="0" max="250" step="any" inputmode="decimal" autocomplete="off" data-calc-field="crcl" value="'+esc(d.crcl)+'" placeholder="Nëse dihet"></label><label>Dializë<select data-calc-field="dialysis"><option value="">Nuk dihet</option><option value="no" '+(d.dialysis==='no'?'selected':'')+'>Jo</option><option value="yes" '+(d.dialysis==='yes'?'selected':'')+'>Po</option></select></label>':'';
   const ref=chosen&&!/^bllokuar/i.test(chosen.qaStatus)?regimenInfo(chosen):null;
   const sourceCard=conflict?'<div class="abx-regimen-note">'+esc(conflict.reason)+' '+link(conflict.url,conflict.title)+' · '+link(conflict.other,conflict.comparison)+'</div>':ref?'<details class="abx-calculator-source"><summary>Skema dhe burimi · '+esc(chosen.sourceKind)+'</summary><p><b>'+esc(ref.label)+'</b> '+esc(ref.summary)+'</p>'+regimenCaution(chosen)+'<p>'+esc(chosen.population)+' · '+esc(chosen.route)+'</p><p>'+esc(chosen.note||'')+'</p>'+link(chosen.sourceUrl,chosen.sourceLabel)+'<p>Vetëm referencë; jo rezultat i llogaritur për pacientin.</p></details>':product?'<p class="abx-section-note">'+(regimens.length?'Zgjidh skemën e burimit.':'Ky produkt ende nuk ka skemë numerike të lidhur për këtë indikacion.')+'</p>':'';
   const productInfo=product?'<details class="abx-calc-product-details"><summary>Detajet e produktit</summary><dl class="abx-calc-product"><div><dt>Forma</dt><dd>'+esc(product.form)+'</dd></div><div><dt>Fortësia</dt><dd>'+esc(product.strength)+'</dd></div><div><dt>Rruga</dt><dd>'+esc(product.route)+'</dd></div><div><dt>MA / RMA</dt><dd>'+esc(product.registration)+'</dd></div></dl></details>':'';
   if(!releasedSource(item,conditionId,product,chosen)){
    const hasConflict=[item.clinicalStatus,product?.clinicalStatus,chosen?.qaStatus].some(s=>/^bllokuar/i.test(s||''));
    const message=hasConflict?'Bllokuar — kërkohet rishikim klinik.':conditionId?'Llogaritja do të shfaqet pas miratimit klinik të skemës.':'Zgjidh indikacionin më sipër për të parë dozimin.';
    const reference=conditionId?'<details class="abx-dose-reference" '+(d.referenceOpen?'open':'')+'><summary>Produktet dhe burimet</summary><div class="abx-calculator-grid"><label class="abx-calc-wide">Produkti dhe fortësia<select data-calc-field="productId"><option value="">Zgjidh produktin konkret</option>'+products+'</select></label>'+regimenPicker+'</div>'+productInfo+sourceCard+'<details class="abx-calc-audit"><summary>Verifikimi</summary><ul>'+state.reasons.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul></details></details>':'';
    return '<section class="abx-detail-section abx-dose-pending" aria-label="Dozimi për '+esc(item.name)+'" data-calculator="'+esc(item.id)+'" data-calculator-condition="'+esc(conditionId||'')+'"><div class="abx-dose-pending-heading"><h3>Dozimi për '+esc(item.name)+'</h3><span class="abx-dose-pending-badge">'+(hasConflict?'Kërkon rishikim':'Në përgatitje')+'</span></div>'+(conditionId?'<p class="abx-dose-pending-indication">'+esc(conditions.get(conditionId))+'</p>':'')+'<p class="abx-dose-pending-note">'+message+'</p>'+reference+'</section>';
   }
   const age='<div class="abx-age-field"><label for="calc-age-'+esc(item.id)+'">Mosha</label><div class="abx-age-entry"><input id="calc-age-'+esc(item.id)+'" type="number" inputmode="decimal" min="0" step="any" autocomplete="off" data-calc-field="age" value="'+esc(d.age)+'" placeholder="P.sh. 8"><select aria-label="Njësia e moshës për '+esc(item.name)+'" data-calc-field="ageUnit">'+Object.entries(ageUnits).map(([unit,name])=>'<option value="'+unit+'" '+(d.ageUnit===unit?'selected':'')+'>'+name+'</option>').join('')+'</select></div></div>';
   const weight=weightApplies(item,product)?'<label>Pesha (kg)<input type="number" inputmode="decimal" min="0.1" max="350" step="any" autocomplete="off" data-calc-field="weight" value="'+esc(d.weight)+'" placeholder="P.sh. 25"></label>':'<p class="abx-calc-local-note">Formë lokale — ky panel nuk përllogarit dozë nga kg.</p>';
   const output=results.get(draftKey(item.id,conditionId));const resultHtml=output?.status==='calculated'?'<strong>'+esc(output.result.perDoseMg)+' mg për dozë</strong><span>Çdo '+esc(output.result.intervalHours)+' orë · '+esc(output.result.dailyMg)+' mg / 24 orë</span>':'';
   return '<section class="abx-detail-section abx-personal-calculator" aria-label="'+esc(label)+'" data-calculator="'+esc(item.id)+'" data-calculator-condition="'+esc(conditionId||'')+'"><h3><span>04</span> '+esc(label)+' <small>'+esc(state.selected?.modelBindingId?'Skemë e miratuar':'Në verifikim')+'</small></h3><p class="abx-section-note">Indikacioni: <b>'+esc(conditions.get(conditionId)||'Zgjidhe më sipër')+'</b>. Produkti dhe skema përzgjidhen veçmas. Fushat ruhen vetëm gjatë përdorimit të kësaj faqeje.</p><div class="abx-calculator-grid"><label class="abx-calc-wide">Produkti dhe fortësia<select data-calc-field="productId"><option value="">Zgjidh produktin konkret</option>'+products+'</select></label>'+regimenPicker+age+weight+renal+'</div>'+productInfo+sourceCard+'<div class="abx-calculator-status" data-calc-status role="status">'+statusHtml(state)+'</div><button class="abx-calculate-button" data-calculate type="button" '+(!state.enabled?'disabled':'')+'>Llogarit dozën</button><div class="abx-calc-result" data-calc-result role="status">'+resultHtml+'</div><p class="abx-section-note">Pa rezultat numerik derisa të verifikohen skema, rruga, forma, përqendrimi dhe produkti.</p></section>';
  }
  function handleInput(event){
   const field=event.target?.dataset?.calcField,container=event.target?.closest('[data-calculator]');if(!container||!['age','weight','crcl'].includes(field))return false;
   const d=eventDraft(container),item=workspaces.get(container.dataset.calculator);if(!d||!item)return false;const state=stateFor(item,d);if(!releasedSource(item,d.conditionId,state.product,state.selected))return false;d[field]=event.target.value;refreshStatus(container,item,d);return true;
  }
  function handleChange(event){
   const conditionId=event.target?.dataset?.choiceProfile;if(conditionId){const value=event.target.value;if(!value)profiles.delete(conditionId);else if(core.choiceProfiles(choices,conditionId).some(p=>p.id===value))profiles.set(conditionId,value);return true;}
   const field=event.target?.dataset?.calcField,container=event.target?.closest('[data-calculator]');if(!container||!['productId','regimenId','ageUnit','dialysis'].includes(field))return false;
   const item=workspaces.get(container.dataset.calculator),d=item?eventDraft(container):null;if(!d)return false;
   if(['ageUnit','dialysis'].includes(field)){const state=stateFor(item,d);if(!releasedSource(item,d.conditionId,state.product,state.selected))return false;}
   results.delete(draftKey(item.id,d.conditionId));
   if(field==='dialysis'){if(!['','no','yes'].includes(event.target.value))return false;d.dialysis=event.target.value;return true;}
   if(field==='ageUnit'){if(!Object.hasOwn(ageUnits,event.target.value))return false;d.ageUnit=event.target.value;d.age='';return true;}
   if(field==='productId'){if(event.target.value&&!item.products.some(p=>p.id===event.target.value))return false;d.productId=event.target.value;d.regimenId='';d.referenceOpen=true;if(!weightApplies(item,item.products.find(p=>p.id===d.productId)))d.weight='';}
   else {const product=item.products.find(p=>p.id===d.productId);if(event.target.value&&!protocolData.candidates(item,d.conditionId,product,core).some(r=>r.id===event.target.value))return false;d.regimenId=event.target.value;d.referenceOpen=true;}
   return true;
  }
  function handleCalculate(event){const button=event.target?.closest('[data-calculate]'),container=button?.closest('[data-calculator]');if(!container)return false;const item=workspaces.get(container.dataset.calculator),d=item?eventDraft(container):null;if(!d)return false;const state=stateFor(item,d);if(state.enabled)results.set(draftKey(item.id,d.conditionId),calculate(state.selected.modelBindingId,patientFor(d,state.selected)));return true;}
  function missingReason(item,filters){
   return doses?.missingReason(item,filters)||'Pa skemë për këtë përzgjedhje. Kontrollo burimin.';
  }
  // Monograph excerpts for review only. Never pass these to the signature engine.
  const monographSources=new Map((root.DRX_ANTIBIOTIC_CATALOG?.sources||[]).map(s=>[s.id,s.url]));
  function monograph(item,filters){
   const p=item.products[0],id=filters.indication;
   if(!p||item.products.length!==1||!filters.picked||filters.incomplete||filters.patient||
    filters.population!=='Të rritur'||!['','nonpregnant'].includes(filters.pregnancy??'')||
    p.substanceId!==item.id||p.atc!==item.atc||!p.registration||!p.activeIngredient||!p.strength||
    /^bllokuar/i.test(item.clinicalStatus)||core.excludedByAllergy(item,filters.allergies)||
    !core.productInView(item,p,filters))return null;
   const strength=p.strength.trim().toLowerCase().replace(/\s/g,'');
   const matches=(source,atc,form,allowed)=>item.atc===atc&&p.formLabel===form&&allowed.includes(strength)&&
    item.indicationReferences.some(r=>r.sourceId===source&&r.url===monographSources.get(source)&&/^https:\/\//.test(r.url)&&
     r.substanceId===item.id&&r.conditionIds.includes(id)&&r.populations.includes(filters.population)&&
     core.referenceMatchesProduct(r,p,filters.route));
   const strep=['COND-8c37c186481b','COND-272a5b4200f4'].includes(id);
   const renal='Vetëm me funksion renal normal dhe patogjen të ndjeshëm.';
   if(filters.pregnancy==='nonpregnant'&&matches('SRC-35467931bdb9','J01CA04','Kapsulë',['500mg'])&&
    p.form==='Capsule, hard'&&/^amoxicillin(?: trihydrate)?$/i.test(p.activeIngredient)){
    if(id==='COND-f2488c3b7e58')
     return ['500 mg–1 g nga goja','çdo 8 orë','14 ditë (10–21)',
      'Vetëm faza e hershme e sëmundjes Lyme, ≥40 kg. '+renal+' Nuk vlen për fazën e vonshme me përfshirje sistemike.'];
    if(id==='COND-0d3eea5d8274')
     return ['2 g nga goja','dozë e vetme','30–60 minuta para procedurës',
      'Vetëm për profilaksi të endokarditit, ≥40 kg dhe funksion renal normal. Konfirmo rrezikun kardiak dhe indikacionin e procedurës sipas protokollit.'];
   }
   if(matches('SRC-798a7548f95d','J01DC02','Tabletë',['250mg','500mg'])){
    const lyme=id==='COND-fbef03f46730';
    const high=lyme||['COND-b79e6949387c','COND-ed153e16743d'].includes(id);
    if(!high&&!strep&&!['COND-09ff5a5ec8e3','COND-9b80e9faaf82','COND-28d70f14443e','COND-9537f4ba28fe'].includes(id))return null;
    if(!high&&strength==='500mg')return null;
    return [high?'500 mg':'250 mg','2 herë në ditë',lyme?'14 ditë (10–21)':'zakonisht 7 ditë (5–10)',
     'Cefuroksim aksetil nga goja pas ushqimit, ≥40 kg. '+renal+' Tableta dhe suspensioni nuk zëvendësohen mg për mg.'];
   }
   if(strep&&matches('SRC-db735017a435','J01DD08','Tabletë',['400mg']))
    return ['400 mg nga goja','1 herë në ditë','të paktën 10 ditë','Vetëm për S. pyogenes. '+renal];
   if(matches('SRC-c0617711056f','J01DB05','Kapsulë',['500mg'])&&
    ['COND-ca767834f301','COND-8a91311af40c','COND-adb900d9abca'].includes(id)){
    const scope=id==='COND-8a91311af40c'?'Vetëm cistit ose pielonefrit i pakomplikuar. ':
     id==='COND-ca767834f301'?'Vetëm bronkopneumoni ose pneumoni bakteriale. ':'Vetëm infeksion i lëkurës ose i indeve të buta sipas monografisë. ';
    return ['1000 mg nga goja','2 herë në ditë','edhe 2–3 ditë pas qetësimit të simptomave akute ose konfirmimit të eradikimit',
     scope+'Mbi 40 kg. '+renal+' Këto ditë shtesë nuk janë kohëzgjatja totale.'];
   }
   if(matches('SRC-72105c7e2128','S01AE07','Pika okulare',['0.5%','5mg/1ml','5mg/ml'])&&id==='COND-7ae6d1c06d58')
    return ['1 pikë në syrin e prekur','3 herë në ditë','7 ditë','Vetëm për konjuktivit bakterial nga mikroorganizma të ndjeshëm.'];
   if(matches('SRC-51247cbe3845','S01AA13','Pika okulare',['1%(10.18mg/g)'])&&id==='COND-7ae6d1c06d58')
    return ['1 pikë në syrin e prekur','2 herë në ditë','vazhdo të paktën 48 orë pas normalizimit të syrit','Vetëm për pika okulare viskoze 1% dhe bakter të ndjeshëm. Regjistri nuk konfirmon viskozitetin. Verifiko dokumentin vendor.'];
   if(id==='COND-81141d4b6e24'&&p.id==='PRD-8facc020aeb3f4'&&p.form==='Ear/eye drops, solution'&&
    matches('SRC-4dd03f5b7e55','S01AE05','Pika sy / vesh',['0.5%']))
    return ['1–2 pika në syrin e prekur','ditët 1–2 çdo 2 orë gjatë zgjimit, deri në 8 herë në ditë. Ditët 3–5 nga 4 herë në ditë','zakonisht 5 ditë',
     'Vetëm për infeksion bakterial të jashtëm të syrit nga baktere të ndjeshme. Konfirmo solucionin okular 5 mg/mL. Nuk vlen për veshin ose për ulçerë të kornesë.'];
   if(id==='COND-00af28dd85d3'&&filters.pregnancy==='nonpregnant'&&p.form==='Eye drops, suspension'&&
    matches('SRC-b50acfa39fe8','S01CA01','Pika okulare',['(1mg+3mg)/1ml','(3mg+1mg)/1ml','3mg/ml+1mg/ml'])&&
    (strength==='(1mg+3mg)/1ml'?/^Dexamethasone, Tobramycin$/i:/^Tobramycin.*?, Dexamethasone$/i).test(p.activeIngredient))
    return ['1 pikë në qesen konjuktivale','çdo 4–6 orë gjatë zgjimit','14 ditë, maksimumi 24 ditë',
     'Vetëm për kirurgjinë e kataraktit, sipas okulistit. Tunde suspensionin. Shpeshtësia ulet gradualisht sipas përmirësimit. Kontrollo presionin intraokular dhe përjashto infeksionet e kundërindikuara.'];
   if(matches('SRC-3af5a312626b','J01XX08','Solucion për infuzion',['2mg/1ml','2mg/ml'])&&
    ['COND-ac1bda029a48','COND-63dfd289a42f','COND-e4dfad5bf4c5'].includes(id))
    return ['600 mg IV me infuzion për 30–120 minuta','2 herë në ditë','10–14 ditë radhazi',
     'Vetëm në spital me specialist për baktere Gram-pozitive të ndjeshme. '+
     (id==='COND-e4dfad5bf4c5'?'Për infeksion të komplikuar të lëkurës ose indeve të buta kërkohet konfirmim mikrobiologjik. ':'')+
     'Nuk mbulon Gram-negativët. Kontrollo hemogramën dhe ndërveprimet, përfshirë barnat serotonergjike.'];
   if(id==='COND-f81748b5da49'&&matches('SRC-d81588db969c','S02AA30','Pika otike',['(0.2+1.0)%w/v']))
    return ['3 pika në veshin e prekur','2 herë në ditë','7 ditë','Vetëm për suspension otik me daulle të paprekur. Tunde para përdorimit. Jo në sy.'];
   if(id==='COND-7ae6d1c06d58'&&matches('SRC-247e87165186','S01AE03','Pika okulare',['0.3%']))
    return ['1–2 pika në syrin e prekur','çdo 2 orë ditët 1–2, pastaj çdo 4 orë ditët 3–7','7 ditë','Vetëm gjatë zgjimit. Nuk vlen për ulçerë korneale.'];
   if(id==='COND-7ae6d1c06d58'&&matches('SRC-3bb686a6ae0f','S01AE01','Pika okulare',['3mg/1ml']))
    return ['1–2 pika në syrin e prekur','çdo 2–4 orë ditët 1–2, pastaj 4 herë në ditë ditët 3–7','7 ditë','Vetëm për konjuktivit bakterial. Nuk vlen për ulçerë korneale.'];
   if(id==='COND-e1d8e413cb73'&&matches('SRC-1752c6d9e780','A07AA11','Tabletë',['200mg']))
    return ['200 mg nga goja','3 herë në ditë','3 ditë','Vetëm për diarre të udhëtarit nga E. coli joinvazive, pa ethe ose gjak në feçe.'];
   if(filters.pregnancy==='nonpregnant'&&matches('SRC-728568175c42','P01AB02','Tabletë',['500mg'])){
    const note='Merret me ushqim. Shmang alkoolin gjatë trajtimit dhe për 3 ditë pas tij. Verifiko gjidhënien dhe ndërveprimet.';
    if(id==='COND-55b8e61f5dba'||id==='COND-1ed77111c3e4')
     return ['2 g nga goja','dozë e vetme','vetëm një marrje',note+(id==='COND-55b8e61f5dba'?' Trajto njëkohësisht partnerët.':'')];
    if(id==='COND-b34e5bdb58ae')return ['2 g nga goja','1 herë në ditë','2 ditë','Alternativë e veçantë për gra jashtë shtatzënisë. '+note];
   }
   if(id==='COND-9b099e2df466'&&filters.pregnancy==='nonpregnant'&&matches('SRC-fb42636da3e3','D10AF51','Xhel',['(1+0.025)%w/w']))
    return ['Sasi sa një kokërr bizele për gjithë fytyrën','1 herë në mbrëmje','rivlerësim brenda 12 javësh','Mos përdor në shtatzëni ose kur planifikohet shtatzënia. Kontrollo kontracepsionin, gjidhënien dhe kundërindikacionet për tretinoinën.'];
   if(id==='COND-9b099e2df466'&&filters.pregnancy==='nonpregnant'&&p.form==='Cream'&&matches('SRC-df3ca52967d6','D10AF05','Krem',['1%']))
    return ['Shtresë e hollë mbi lezionet e akneve','në mëngjes dhe para gjumit','deri në 8 javë',
     'Vetëm për akne inflamatore të lehta ose mesatare, në lëkurë të pastër dhe të thatë. Shmang sytë, mukozat dhe fashat okluzive. Mos e përdor gjatë gjidhënies.'];
   return null;
  }
  // Foreign labels for comparison in the directory only. No link grants a dose.
  const comparisonSources={
    "ABX-cd13553c8e48": [
      [
        "AMIKACIN SULFATE injection, solution",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f260ff2a-76a0-4672-9516-91c344b67890#section-10"
      ]
    ],
    "ABX-936a7ac10699": [
      [
        "AVYCAZ- ceftazidime, avibactam powder, for solution",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d9c2803f-dc9c-4b19-b4a3-8303bc8c15fd#section-2"
      ]
    ],
    "ABX-fe65813a95d5": [
      [
        "CEFPODOXIME PROXETIL tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=ce5646cb-a450-4c2c-8499-6ecf71b12b0e"
      ]
    ],
    "ABX-b4ceb09237d0": [
      [
        "CEFUROXIME AXETIL tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4d06a816-4e82-4327-950d-82ba83015227#section-2"
      ]
    ],
    "ABX-7d622091477f": [
      [
        "CIPROFLOXACIN tablet, coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=acb03e72-ce94-58c5-e053-2a95a90a683a#section-2"
      ]
    ],
    "ABX-a92902b63e9f": [
      [
        "CLARITHROMYCIN tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1cb8a78a-0f07-49e8-a23e-a77628006209#section-2"
      ]
    ],
    "ABX-b734e689c527": [
      [
        "CLEOCIN- clindamycin phosphate suppository",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3db26227-208d-4fdd-8426-1d9be5cda9b4#section-11"
      ]
    ],
    "ABX-27abfb4932b6": [
      [
        "CLINDAMYCIN HYDROCHLORIDE capsule",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=9e68cb17-73d9-8a00-e053-2995a90a517f#section-10"
      ]
    ],
    "ABX-ed30f0edf429": [
      [
        "ZIFEX DUO 500 mg/200 mg",
        "https://www.anm.ro/_/_RCP/RCP_13024_28.02.20.pdf"
      ],
      [
        "MECLON 500 mg/100 mg",
        "https://www.anm.ro/_/_RCP/RCP_11858_31.05.19.pdf"
      ],
      [
        "MECLODIN",
        "https://www.anm.ro/_/_RCP/RCP_14319_08.03.22.pdf"
      ]
    ],
    "ABX-975b152cd1bc": [
      [
        "Zotinar N",
        "https://atral.pt/wp-content/uploads/2023/05/Zotinar-N-1-mg-g3-mg-g-creme.pdf"
      ]
    ],
    "ABX-6ba3b90f3334": [
      [
        "DOXYCYCLINE HYCLATE capsule",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=045c1a20-4fe5-49b1-ad43-d92464e42ec7#section-9"
      ]
    ],
    "ABX-55f693743948": [
      [
        "FOSFOMYCIN TROMETHAMINE granule, for solution",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=36bca22f-49ea-42ce-926b-035c42eb6038#section-9"
      ]
    ],
    "ABX-aaac41811586": [
      [
        "Dafurag max · vetëm tabletë 100 mg",
        "https://www.aflofarm.eu/media/produkt_zalaczniki/dafurag-max-ulotka-Ot.pdf"
      ]
    ],
    "ABX-453bbd17e6e1": [
      [
        "LEVOFLOXACIN tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=794d69ae-5e24-49c5-a9ba-096e9128e8ca#section-2"
      ]
    ],
    "ABX-9669707eecd5": [
      [
        "METRONIDAZOLE tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=26aaf15d-33b6-5aa1-e063-6394a90aab58#section-10"
      ],
      [
        "Metronidazole 500 mg film-coated tablets",
        "https://www.medicines.org.uk/emc/product/13016/smpc#POSOLOGY"
      ]
    ],
    "ABX-2fb7209a0c85": [
      [
        "METRONIDAZOLE tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=26aaf15d-33b6-5aa1-e063-6394a90aab58#section-10"
      ],
      [
        "Metronidazole 500 mg film-coated tablets",
        "https://www.medicines.org.uk/emc/product/13016/smpc#POSOLOGY"
      ]
    ],
    "ABX-e557b290fbfa": [
      [
        "MINOCYCLINE HYDROCHLORIDE tablet",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e1771cc1-a91a-436c-801a-1c915ca25c6a#section-10"
      ]
    ],
    "ABX-7c6c067db7a7": [
      [
        "Bactroban Nasal Ointment 2%",
        "https://www.medicines.org.uk/emc/product/1155/smpc#POSOLOGY"
      ]
    ],
    "ABX-b53e37fb2262": [
      [
        "Nitrofurantoin · monohydrate/macrocrystals, kapsulë",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=249123fe-4100-4d2e-b75c-c0e2819c7b5d#section-10"
      ]
    ],
    "ABX-3673e68de5e7": [
      [
        "PENICILLIN V POTASSIUM tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e73087af-d485-42e2-8821-51d906e3eeaf#section-9"
      ]
    ],
    "ABX-44156f3a0d8c": [
      [
        "PIPERACILLIN AND TAZOBACTAM injection",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d56a4cee-865c-4604-a3be-9cae7e06288c#section-2"
      ]
    ],
    "ABX-4063420c4f32": [
      [
        "XIFAXAN- rifaximin tablet",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7afafa63-3236-4212-9589-045db6b01c0b#section-2"
      ]
    ],
    "ABX-2956854c4d87": [
      [
        "Arrow Roxithromycin · 4.2",
        "https://www.medsafe.govt.nz/profs/datasheet/a/ArrowRoxithromycintab.pdf"
      ]
    ],
    "ABX-15699217069b": [
      [
        "SULFAMETHOXAZOLE AND TRIMETHOPRIM tablet",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=266e9076-7235-f8d6-e063-6394a90a4a7f#section-9"
      ]
    ],
    "ABX-de5cdc732863": [
      [
        "TIGECYCLINE injection, powder, lyophilized, for solution",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6e9a34af-8dee-4ba2-9157-2f5cb46958a9#section-2"
      ]
    ],
    "ABX-4486e6f21f32": [
      [
        "TINIDAZOLE tablet, film coated",
        "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=f55bcc41-2e8d-4ee5-9993-05c7d86f2d2c#section-2"
      ]
    ]
  };
  function indicationDocuments(item,indication,filters={}){
   if(!item.conditionIds.includes(indication)||core.excludedByAllergy(item,filters.allergies))return '';
   // General comparison labels are indexed by ingredient alone. With a
   // narrower selection, link only the matching source records instead.
   if(filters.picked||filters.population||filters.form||filters.route||filters.search)
    return documentLinks(item,{...filters,indication});
   const links=new Map();
   for(const [label,url] of comparisonSources[item.id]||[])links.set(url,link(url,label));
   for(const r of item.indicationReferences){
    if(!r.url||!r.conditionIds.includes(indication)||r.url.includes('it.alfasigma.com/'))continue;
    if(links.size&&/mcforms[.]mayo|www[.]mayoclinic|medsafe[.]govt|aflofarm[.]eu/.test(r.url))continue;
    const label=r.url.includes('nice.org.uk')?'NICE':r.url.includes('medicines.org.uk')?'SmPC · 4.2':
     r.url.includes('dailymed')?'DailyMed':r.url.includes('mayoclinic')?'Mayo Clinic':r.form||'Dokumenti burimor';
    links.set(r.url,link(r.url+(label==='SmPC · 4.2'?'#POSOLOGY':''),label));
   }
   return [...links.values()].filter(Boolean).join(' · ');
  }
  function documentLinks(item,filters){
   const links=new Map();
   for(const r of item.indicationReferences||[]){
    if(!r.url||!r.conditionIds.includes(filters.indication)||
     filters.population&&!r.populations.includes(filters.population)||
     !item.products.some(p=>(!filters.form||p.formLabel===filters.form)&&core.referenceMatchesProduct(r,p,filters.route)))continue;
    const url=r.url;
    let label='Dokumenti i produktit',anchor='';
    if(url.includes('nice.org.uk/'))label='NICE';
    if(url.includes('www.medicines.org.uk/')){label='SmPC · dozimi, pika 4.2';anchor='#POSOLOGY';}
    if(url.includes('dailymed.nlm.nih.gov/')){label='DailyMed · dozimi';anchor='#:~:text=DOSAGE%20AND%20ADMINISTRATION';}
    if(url.includes('www.mayoclinic.org/')){label='Mayo Clinic · përdorimi';anchor='#:~:text=Dosing';}
    if(url.includes('mcforms.mayo.edu/'))label='Arkiv 2012 · jo për dozimin aktual';
    if(!url.includes('it.alfasigma.com/'))links.set(url,link(url+(url.includes('#')?'':anchor),label));
   }
   return [...links.values()].filter(Boolean).join(' · ');
  }
  function sourceLink(item,filters){
   if(core.excludedByAllergy(item,filters.allergies))return '';
   const conflict=doses?.productConflict(item,filters);
   if(conflict)return link(conflict.url,conflict.title)+' · '+link(conflict.other,conflict.comparison);
   const profiles=core.choiceProfiles(choices,filters.indication,filters.population);
   const source=profiles.find(p=>(!filters.patient||filters.patient.allows(p))&&p.rows.some(r=>
    r.substanceId===item.id&&core.compatibleChoice(r,item,filters)));
   const entry=sources.get(source?.sourceId);
   return entry?link(entry.url,'Hap '+entry.type.split(' · ')[0]):documentLinks(item,filters);
  }
  function reviewContext(item,filters){
   const notes=new Set();
   for(const profile of core.choiceProfiles(choices,filters.indication,filters.population)){
    for(const row of profile.rows){
     if(row.substanceId!==item.id||!doses?.lookup(profile,row,item,filters))continue;
     notes.add([tierNames[row.tier],row.note||profile.label].filter(Boolean).join(' · '));
    }
   }
   return '<p>'+esc([...notes].join(' ')||'Verifiko kufizimet e indikacionit në dokumentin e produktit.')+'</p>';
  }
  const hasReference=(item,filters)=>Boolean(doses?.summary(item,filters,undefined,true));
  // Evaluate the selected registration, never another strength of the same brand.
  function selectionState(item,filters){
   const p=item.products[0];
   const profiles=core.choiceProfiles(choices,filters.indication,filters.population)
    .filter(profile=>!filters.patient||filters.patient.allows(profile));
   const rows=profiles.flatMap(profile=>profile.rows.filter(r=>r.substanceId===item.id&&
    core.compatibleProducts(r,item,filters).length).map(row=>({profile,row})));
   const eczema=profiles.some(profile=>profile.id.startsWith('eczema-'));
   const note=eczema?'Pa shenja sistemike, antibiotikët nuk jepen rutinë për ekzemën e infektuar. Vlerëso përhapjen dhe rëndesën.':'';
   if(core.isEstolate(p)&&(rows.some(({row})=>row.context==='pregnancy')||filters.pregnancy==='pregnancy')){
    const reason=filters.pregnancy==='nonpregnant'?
     'Alternativa me eritromicinë në këtë udhëzim vlen për shtatzëni. Nuk përputhet me statusin e zgjedhur.':
     'Kjo kapsulë përmban eritromicinë estolat. Për shkak të rrezikut për mëlçinë në shtatzëni, skema e eritromicinës nuk zbatohet automatikisht për këtë kripë.';
    return {label:'Kontrollo kripën',title:'Kufizim për eritromicinën estolat',reason,note,
     evidence:link('https://pubmed.ncbi.nlm.nih.gov/21610/','Studimi për estolatin')};
   }
   const applies=({profile,row},pregnancy)=>doses.lookup(profile,row,item,{...filters,pregnancy});
   if(!filters.pregnancy&&rows.length&&!rows.some(({row,profile})=>!row.context&&!profile.nonPregnantOnly&&applies({row,profile},''))){
    const candidate=rows.find(pair=>applies(pair,'pregnancy')||applies(pair,'nonpregnant'));
    if(candidate){
     const {row,profile}=candidate;
     const preview=doses.doxyReference(profile,row,item,filters);
     if(row.context||profile.nonPregnantOnly)return {label:'Kërkon statusin',
      title:preview?'Doza dhe kohëzgjatja · referencë për të rritur':'Konfirmo statusin e shtatzënisë',
      preview,scope:preview?profile.note:'',
      reason:profile.nonPregnantOnly?'Udhëzimi kërkon përjashtimin e shtatzënisë.':
       row.note||'Kontrollo kushtet e udhëzimit.',
      note,needsStatus:true};
    }
   }
   if(hasReference(item,filters))return {linked:true,label:'Me referencë'};
   const conflict=doses.productConflict(item,filters);
   const facts=!conflict&&!rows.length&&monograph(item,filters);
   if(facts)return {label:'Monografi',title:'Doza dhe kohëzgjatja · referencë për të rritur',facts,
    reason:'Referencë nga monografia e huaj. Verifiko produktin vendor, alergjitë, shtatzëninë dhe kundërindikacionet para përdorimit.'};
   // A status-dependent monograph can be discovered without assuming the
   // patient's status. Do not return its contents until the user confirms.
   if(!filters.pregnancy&&!conflict&&!rows.length&&monograph(item,{...filters,pregnancy:'nonpregnant'}))
    return {label:'Kërkon statusin',title:'Konfirmo statusin e shtatzënisë',needsStatus:true,monographOnly:true,
     reason:'Kjo referencë për të rritur shfaqet vetëm jashtë shtatzënisë. Nuk gjeneron signaturë.'};
   const mismatch=filters.pregnancy&&rows.some(pair=>applies(pair,filters.pregnancy==='pregnancy'?'nonpregnant':'pregnancy'));
   return {label:mismatch?'Jashtë profilit':'Vetëm të dhëna',title:conflict?'Pa dozë të përputhshme':
    mismatch?'Skema nuk vlen për këtë profil':'Të dhënat e produktit',reason:missingReason(item,filters),note};
  }
  const presentationAges=(item,filters)=>doses?.presentationAges(item,filters)||'';
  return {indicationDocuments,regimenInfo,regimenCaution,sourceWarning,catalogDose,missingReason,sourceLink,reviewContext,selectionState,hasReference,presentationAges,renderChoices,renderCalculator,calculatorAvailable,handleInput,handleChange,handleCalculate,clearDrafts(keepProfile=false){if(!keepProfile)profiles.clear();drafts.clear();workspaces.clear();activeConditions.clear();results.clear();}};
 }
 root.DRX_ANTIBIOTIC_CLINICAL_TOOLS={create};
})(typeof window==='object'?window:globalThis);
