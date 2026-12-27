(function(){
 'use strict';
 const data=window.DRX_ANTIBIOTIC_CATALOG,core=window.DRX_ANTIBIOTIC_CATALOG_CORE,column=document.querySelector('.abx-column');
 if(!data||!core||!column)return;
 const choices=window.DRX_ANTIBIOTIC_CHOICES||{sources:[],profiles:[]};
 const all=core.withChoiceReferences(data.antibiotics,choices,data.conditions),allowed=new Set(all.map(a=>a.id)),byId=new Map(all.map(a=>[a.id,a])),sources=new Map([...data.sources,...choices.sources].map(s=>[s.id,s])),conditions=new Map(data.conditions.map(c=>[c.id,c.name]));
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safe=url=>/^https:\/\//i.test(String(url||''))?String(url):'';
 const link=(url,label)=>safe(url)?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' <span aria-hidden="true">↗</span></a>':'';
 const clinicalTools=window.DRX_ANTIBIOTIC_CLINICAL_TOOLS.create({core,all,choices,conditions,esc,link});
 const sortConditions=values=>[...new Set(values)].sort((a,b)=>(conditions.get(a)||'').localeCompare(conditions.get(b)||'','sq'));
 const sorted=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sq'));
 const defaults={search:'',group:'',subgroup:'',indication:'',route:'',form:'',population:'',selectedOnly:false};
 const filters={...defaults,allergies:[],pregnancy:''};let selected=[],storageKey='',authReady=false;const expanded=new Set(),doseConditions=new Map();
 const view=document.createElement('section');view.id='antibioticsCatalog';view.className='abx-catalog';view.setAttribute('aria-label','Katalogu i antibiotikëve');
 view.innerHTML=`
 <header class="abx-catalog-heading">
  <div class="abx-heading-content">
   <div class="abx-heading-topline">
    <span class="abx-heading-symbol" aria-hidden="true">Rx</span>
    <span class="abx-catalog-eyebrow">DRx <span class="abx-heading-divider">/</span> Biblioteka klinike</span>
   </div>
   <h1>Antibiotikët<span class="abx-title-dot">.</span></h1>
  </div>
  <div class="abx-heading-metrics" aria-label="Madhësia e katalogut">
    <div class="abx-heading-meta"><b>${all.length}</b><span>Substanca<br>në katalog</span></div>
    <div class="abx-heading-meta"><b>${all.reduce((total,a)=>total+a.products.filter(p=>p.status==='Active').length,0)}</b><span>Produkte aktive<br>në eksport</span></div>
  </div>
 </header>
 <div class="abx-catalog-workspace" aria-label="Kërkimi dhe filtrat e antibiotikëve"><div class="abx-catalog-searchbar"><label class="abx-catalog-search"><span class="sr-only">Kërko substancë, indikacion, produkt ose ATC</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="abxCatalogSearch" placeholder="Kërko substancë, infeksion, produkt ose ATC…" autocomplete="off"></label><button type="button" class="abx-filter-toggle" id="abxFilterToggle" aria-expanded="false" aria-controls="abxFilterPanel">Filtrat <span class="abx-caret" aria-hidden="true"></span></button></div>
 <section class="abx-patient" aria-label="Filtrat e pacientit">
  <section class="abx-indication" style="grid-column:1/-1;min-width:0;padding:14px var(--pad) 20px" aria-labelledby="abxIndicationTitle">
   <div class="abx-start abx-section-bar"><h2 id="abxIndicationTitle"><span class="abx-step" aria-hidden="true">1</span>Indikacioni</h2><p id="abxGuide">Zgjidh diagnozën nga lista ose kërko sipas emrit.</p></div>
   <div class="abx-diagnosis">
    <label class="abx-diagnosis-selection"><span id="abxDiagnosisText" aria-hidden="true"></span><select id="abxCatalogIndication" aria-labelledby="abxIndicationTitle" aria-describedby="abxGuide" autocomplete="off"></select></label>
    <button id="abxFindIndication" type="button" aria-label="Kërko indikacionin" aria-haspopup="dialog" aria-controls="abxIndicationPicker" hidden>
     <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    </button>
   </div>
  </section>
  <section class="abx-person" aria-labelledby="abxPersonTitle">
   <div class="abx-section-bar">
    <h2 id="abxPersonTitle"><span class="abx-step" aria-hidden="true">2</span>Pacienti</h2>
    <button id="abxNewPatient" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/></svg>Pacient i ri</button>
   </div>
  <div class="abx-patient-header">
   <div class="abx-patient-switch" role="group" aria-label="Grupmosha">
    <label id="abxPopulationMore"><span id="abxPopulationText">Të gjithë</span> <span class="abx-caret" aria-hidden="true"></span>
     <select id="abxCatalogPopulation" aria-label="Të gjitha grupmoshat" autocomplete="off"></select>
    </label>
    <button type="button" data-population="Të rritur" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1"/></svg>Të rritur</button>
    <button type="button" data-population="Fëmijë / adoleshentë" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 0 1 16 0 2.8 2.8 0 0 1 0 6 8.5 8.5 0 0 1-16 0 2.8 2.8 0 0 1 0-6ZM12 3c-4 4 1 6 2 3M9 15q3 3 6 0M9 11h.1M15 11h.1"/></svg>Fëmijë</button>
   </div>
  </div>
  <div id="abxChildFields" hidden>
   <label>Pesha <span class="abx-unit"><input id="abxChildWeight" type="text" inputmode="decimal" placeholder="p.sh. 12,5" autocomplete="off" aria-describedby="abxChildHint"><b>kg</b></span></label>
   <label>Mosha <span class="abx-unit"><input id="abxChildAge" type="text" inputmode="numeric" placeholder="p.sh. 3" autocomplete="off" aria-describedby="abxChildHint"><b id="abxDayUnit" hidden>ditë</b></span></label>
   <label id="abxAgeUnitField">Njësia<select id="abxAgeUnit" autocomplete="off"><option value="years">Vjeç</option><option value="months">Muaj</option></select></label>
   <small id="abxAgeGuide" style="grid-column:1/-1" hidden></small>
   <span id="abxChildHint" role="status"></span>
  </div>
  <div class="abx-patient-row">
   <div class="abx-allergy-field"><span>Alergjitë</span>
    <button type="button" id="abxAllergyToggle" aria-label="Zgjidh alergjitë" aria-expanded="false" aria-controls="abxAllergyPanel">
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2 3.5 6v5q0 7 8.5 11 8.5-4 8.5-11V6Z"/><path d="M12 7.8v4.6m0 3.4v.2"/></svg>
     <span id="abxAllergyLabel">Zgjidh</span><span class="abx-caret" aria-hidden="true"></span>
    </button>
   </div>
   <button id="abxMoreContext" type="button" aria-controls="abxPregnancyField" hidden>+ Kontekst shtesë</button>
   <label id="abxPregnancyField" hidden>Shtatzënia<select id="abxPregnancy" autocomplete="off" disabled><option value="">E panjohur</option><option value="nonpregnant">Jo / s’zbatohet</option><option value="pregnancy">Po</option></select></label>
  </div>
  <div id="abxAllergyPanel" hidden>
   <div class="abx-allergy-tools">
    <input type="search" id="abxAllergySearch" autocomplete="off" aria-label="Kërko grupin ose barin që shkaktoi alergjinë" placeholder="P.sh. penicilinë, Amoxicillin, ALMACIN…">
    <button type="button" id="abxAllergyClear">Hiq alergjitë</button>
   </div>
   <div class="abx-family-grid" role="group" aria-label="Grupet e antibiotikëve">
    ${core.allergyFamilies.map(f=>`<label><input type="checkbox" autocomplete="off" data-abx-allergy value="${f.id}"><span>${esc(f.label)}</span></label>`).join('')}
   </div>
   <p id="abxAllergyEmpty" hidden>Grupi nuk u gjet. Kontrollo emrin ose substancën. Kërkimi vetë nuk përjashton barna.</p>
   <div class="abx-allergy-actions"><span>Zgjidh një ose disa grupe. Filtri vepron menjëherë.</span><button type="button" id="abxAllergyDone">Shih rezultatet</button></div>
  </div>
  <aside id="abxAllergySummary" hidden>
   <div class="abx-safety-head"><strong id="abxExclusions" role="status"></strong></div>
   <p id="abxBetaNote" hidden>Për siguri fshihen të gjithë beta-laktamët. Rreziku i kryqëzuar ndryshon sipas barit dhe reaksionit. ${link('https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm','CDC')}</p>
   <p id="abxReaction">Verifiko reaksionin dhe përbërësit. Rreziku nuk përjashtohet. Pas anafilaksisë, SJS/TEN ose DRESS kërko vlerësim specialistik.</p>
   <div class="abx-context-row">

    <div id="abxChooseInfection"><span>Zgjidh infeksionin për të parë opsionet</span>
     ${[['sinus-adult','Sinusit'],['aom-child','Otit'],['cystitis-women-nonpregnant','Cistit'],['cap-adult-low','Pneumoni']].map(([id,label])=>{const condition=choices.profiles.find(p=>p.id===id)?.conditionIds[0];return condition?`<button type="button" data-abx-condition="${esc(condition)}">${label}</button>`:'';}).join('')}
    </div>
   </div>
  </aside>
  </section>
  <section id="abxProductPicker" aria-labelledby="abxPickTitle">
   <div class="abx-section-bar">
    <h2 id="abxPickTitle"><span class="abx-step" aria-hidden="true">3</span>Substanca dhe produkti</h2>
    <button type="button" id="abxClearProduct" hidden>Hiq produktin</button>
   </div>
   <div class="abx-pick-grid">
    <div class="abx-full abx-substance-field">
     <label id="abxSubstanceLabel" for="abxSubstanceTrigger"><span>Substanca aktive <span class="abx-source">AKPPM</span></span></label>
     <button type="button" id="abxSubstanceTrigger" aria-labelledby="abxSubstanceLabel abxSubstanceText" aria-haspopup="dialog" aria-controls="abxSubstancePicker" aria-expanded="false">
      <span id="abxSubstanceText">Zgjidh substancën aktive</span>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
     </button>
     <select id="abxProductBrand" aria-label="Produkti AKPPM" autocomplete="off" hidden></select>
    </div>
    <label class="abx-variant">Forma<select id="abxProductForm" autocomplete="off" disabled></select></label>
    <label class="abx-variant">Fortësia<select id="abxProductStrength" autocomplete="off" disabled></select></label>
    <label id="abxPackField" hidden>Paketimi<select id="abxProductPack" autocomplete="off" disabled></select></label>
   </div>
   <details id="abxProductFacts" hidden><summary>Të dhënat e produktit · AKPPM</summary><dl></dl></details>
   <p id="abxProductNote" role="status" hidden></p>
   <button type="button" id="abxRecoverProducts" hidden></button>
  </section>
  <div id="abxPickedResult" tabindex="-1" aria-live="polite" hidden></div>
 </section>
 <div id="abxFilterPanel" hidden><div class="abx-catalog-controls">
 <label>Grupi kryesor<select id="abxCatalogGroup"></select></label><label>Nëngrupi<select id="abxCatalogSubgroup"></select></label><label>Rruga<select id="abxCatalogRoute"></select></label><label>Forma<select id="abxCatalogForm"></select></label>
 </div><div class="abx-filter-foot"><button type="button" id="abxCatalogReset" class="abx-catalog-reset">Pastro filtrat e kërkimit</button></div></div></div>
 <button id="abxShowCatalog" type="button" aria-controls="abxCatalogDirectory" aria-expanded="false" hidden></button>
 <div id="abxCatalogDirectory">
 <details id="abxIndicationSources" hidden><summary>Burimet e dozimit sipas indikacionit</summary>
  <p>Dokumente për krahasim. Kontrollo në origjinal indikacionin, grupmoshën, rrugën dhe fortësinë. Lista nuk përcakton terapi për pacientin.</p>
  <ul></ul>
 </details>
 <div class="abx-catalog-toolbar"><div class="abx-catalog-list-tabs"><span class="abx-list-label">Katalogu</span><label class="abx-catalog-checklabel"><input type="checkbox" id="abxCatalogOnlySelected">Lista ime <span id="abxCatalogSelectedCount">0</span></label></div><span id="abxCatalogCount" role="status" aria-live="polite"></span></div>
 <div class="abx-catalog-reference-note"><span class="abx-info-symbol" aria-hidden="true">i</span><p>${Object.keys(window.DRX_ANTIBIOTIC_PROTOCOLS.approvedBindings).length?'Llogaritja lejohet vetëm për skemat dhe produktet me miratim të dokumentuar.':'Dozat janë referencë. Verifikimi klinik dhe llogaritja automatike ende nuk janë miratuar.'}</p><details><summary>Çfarë u kontrollua?</summary><p>Eksporti i 02.11.2026 u krahasua me fletët burimore më 16.12.2026. Nga ${all.flatMap(a=>a.products).length} produkte, ${all.flatMap(a=>a.products).filter(core.reviewReason).length} kanë paqartësi dhe përjashtohen nga lidhja me dozën. Verifiko regjistrimin aktual, fletëudhëzimin dhe përshtatshmërinë për pacientin.</p></details></div>
 <div class="abx-catalog-list" id="abxCatalogRows" role="list" aria-label="Lista e antibiotikëve"></div>
 </div>
 <footer class="abx-catalog-footer"><span>${all.flatMap(a=>a.products).filter(p=>p.status==='Active').length} produkte aktive në eksportin Products.xlsx · importuar më 02.11.2026</span><span>${link(data.sourceSheet,'Tabela dhe burimet')} · ${link(data.akppmRegistry,'AKPPM')}</span></footer><p id="abxStorageStatus" class="abx-catalog-storage" role="status">Lista ime ruhet për llogarinë tënde në këtë shfletues.</p>`;
 const $=id=>view.querySelector('#'+id),body=$('abxCatalogRows');
 const patient=window.DRX_ABX_PATIENT.mount({view,core,render,filters,choices,selectionState:clinicalTools.selectionState});
 const indications=data.conditions.filter(c=>all.some(a=>a.conditionIds.includes(c.id)));

 // Stable diagnosis IDs keep clinical matching independent of the display order.
 const indicationSystems=[
  ['Rrugët urinare',[
   'COND-39ae09435e1b', // Bakteriuri asimptomatike në shtatzëni
   'COND-9b80e9faaf82', // Cistit
   'COND-f5f958e42eeb', // Cistit akut
   'COND-47f8c083c9d8', // Cistit akut i pakomplikuar
   'COND-fcc6397c7213', // Infeksione të rrugëve të poshtme urinare
   'COND-8a91311af40c', // Infeksione urinare
   'COND-a0e2f0c60ab2', // Infeksione urinare të komplikuara
   'COND-771e927638fa', // Infeksione urinare të pakomplikuara
   'COND-28d70f14443e', // Pielonefrit
   'COND-11cde143207a', // Pielonefrit akut
   'COND-caf9cba7c45f', // Pielonefrit akut i pakomplikuar
   'COND-4a86a651e3a1', // Profilaksi e infeksioneve urinare
  ]],
  ['Frymëmarrja dhe mushkëritë',[
   'COND-27d5c41b4a3a', // Absces pulmonar
   'COND-c67276dc02b2', // Bronkit
   'COND-13abe1b79dc0', // Empiemë pleurale
   'COND-caffaec34e6a', // Infeksion pulmonar kronik nga Pseudomonas aeruginosa në fibrozë cistike
   'COND-1b02e7a78dfc', // Infeksione bakteriale respiratore
   'COND-0eaf6efe007e', // Infeksione bakteriale të rrugëve të poshtme respiratore
   'COND-87464e4a3bfc', // Infeksione bronkopulmonare në fibrozë cistike
   'COND-ed153e16743d', // Përkeqësim akut i sëmundjes pulmonare obstruktive kronike
   'COND-8eb3e565474d', // Përkeqësim bakterial i bronkitit kronik
   'COND-092f09f43d76', // Pertusis — trajtim / profilaksi
   'COND-ca767834f301', // Pneumoni
   'COND-30b2f5912d5d', // Pneumoni anaerobe
   'COND-63dfd289a42f', // Pneumoni e fituar në komunitet
   'COND-0efedd927700', // Pneumoni e lidhur me ventilimin
   'COND-c4f82c934406', // Pneumoni nga Pneumocystis jirovecii
   'COND-ac1bda029a48', // Pneumoni spitalore
   'COND-72071c459f76', // Profilaksi e pneumonisë nga Pneumocystis jirovecii
  ]],
  ['Veshi, hunda dhe fyti',[
   'COND-0c96c80579e9', // Ekzemë e kanalit të jashtëm të veshit me infeksion sekondar
   'COND-25908ace4baa', // Faringjit
   'COND-8c37c186481b', // Faringjit streptokoksik
   'COND-e3fb6be5f955', // Infeksion / kolonizim nazal nga Staphylococcus aureus
   'COND-f81748b5da49', // Otit ekstern akut bakterial
   'COND-75f33d9e631c', // Otit ekstern bakterial
   'COND-b79e6949387c', // Otit media akut
   'COND-9742eee703e6', // Otit media akut me tuba timpanostomie
   'COND-79edf3d2b1eb', // Otit media bakterial
   'COND-2234145d63d9', // Otit media supurativ kronik me perforim timpanik
   'COND-09ff5a5ec8e3', // Sinusit akut bakterial
   'COND-c241e2e9010f', // Sinusit akut maksilar
   'COND-767d04d32fbb', // Sinusit bakterial
   'COND-bd436d732d5c', // Tonsilit
   'COND-272a5b4200f4', // Tonsilit streptokoksik
  ]],
  ['Goja dhe dhëmbët',[
   'COND-35249e25b6d2', // Absces dentar me celulit përhapës
  ]],
  ['Lëkura dhe indet e buta',[
   'COND-9b099e2df466', // Akne vulgaris
   'COND-b015f7e5d777', // Celulit bakterial
   'COND-53aa67256232', // Dermatozë inflamatore me infeksion bakterial sekondar
   'COND-380d81138a25', // Dermatozë me superinfeksion bakterial ose fungal
   'COND-d57399333098', // Djegie me infeksion bakterial
   'COND-9307454d8680', // Ekzemë / dermatit me infeksion bakterial sekondar
   'COND-57ccaef6f5f1', // Folikulit sipërfaqësor bakterial
   'COND-67fc8d258802', // Impetigo
   'COND-e3d467e6cec5', // Infeksion i këmbës diabetike pa osteomielit shoqërues
   'COND-f5aad36700ee', // Infeksion i plagës së djegies së shkallës II–III
   'COND-e4dfad5bf4c5', // Infeksione të komplikuara të lëkurës dhe indeve të buta
   'COND-adb900d9abca', // Infeksione të lëkurës dhe indeve të buta
   'COND-9537f4ba28fe', // Infeksione të pakomplikuara të lëkurës
   'COND-d91960cae282', // Kafshim kafshe me infeksion bakterial
   'COND-aff1eb29c376', // Kujdes postoperator dermatologjik — trajtim ndihmës
   'COND-27ec10acfad8', // Pickim insekti me infeksion bakterial sekondar
   'COND-7a3562e97481', // Plagë me infeksion bakterial sekondar
   'COND-2bc71cc05128', // Rozacea
  ]],
  ['Sytë',[
   'COND-f217cfc28ea3', // Blefarit bakterial
   'COND-cbe08de505a1', // Blefarokonjuktivit bakterial
   'COND-81141d4b6e24', // Infeksione bakteriale të jashtme okulare
   'COND-b1380c24edc8', // Inflamacion okular me infeksion bakterial ose rrezik infeksioni
   'COND-8ee96da807f4', // Keratit bakterial
   'COND-8adc009bf674', // Keratokonjuktivit bakterial
   'COND-00af28dd85d3', // Kirurgji e kataraktit — inflamacion / profilaksi e infeksionit
   'COND-b4930c74e241', // Konjuktivit akut bakterial
   'COND-7ae6d1c06d58', // Konjuktivit bakterial
   'COND-d9573b3b4359', // Ulçerë korneale bakteriale
  ]],
  ['Tretja dhe barku',[
   'COND-3ffcfb4f7160', // Absces amebik i mëlçisë
   'COND-70b01f46dd60', // Absces intraabdominal
   'COND-8d3bd7a39461', // Amebiazë
   'COND-075123aad6a9', // Amebiazë intestinale akute
   'COND-9238e07f74d3', // Diarre akute pa shenja invazive
   'COND-14f94f823ec3', // Diarre e udhëtarit
   'COND-e1d8e413cb73', // Diarre e udhëtarit nga Escherichia coli
   'COND-2477eedacf54', // Diarre nga Clostridioides difficile
   'COND-c3bbedb2fe9a', // Enterit nga Campylobacter
   'COND-017645244013', // Enterokolit stafilokoksik
   'COND-fe149202966f', // Ethe enterike
   'COND-7e4be5db3a24', // Ethe tifoide / paratifoide
   'COND-1ed77111c3e4', // Giardiazë
   'COND-5cfd2011a444', // Infeksion nga Helicobacter pylori
   'COND-3375fe3967eb', // Infeksione intraabdominale
   'COND-1f5d049ee782', // Infeksione intraabdominale të komplikuara
   'COND-599ade466fb4', // Infeksione të rrugëve biliare
   'COND-1a4c180f603f', // Kriptit — lehtësim simptomatik
   'COND-1b629d9a79e3', // Parandalim i encefalopatisë hepatike
   'COND-1a2964a77a99', // Peritonit bakterial
   'COND-8effa24522ec', // Peritonit i lidhur me dializën peritoneale
   'COND-2f899333858e', // Proktit — lehtësim simptomatik
   'COND-a3b7b58277f8', // Sëmundje hemorroidale — dhimbje / kruarje anale
   'COND-12832da56021', // Sindromë e zorrës së irritueshme me diarre
  ]],
  ['Gjinekologjia dhe obstetrika',[
   'COND-dda275633492', // Absces tuboovarian jogonokoksik
   'COND-c77dcf13ee34', // Endometrit bakterial
   'COND-f696f3ee545f', // Infeksione gjinekologjike bakteriale
   'COND-d1c693f27ece', // Infeksione intrapartum / postpartum
   'COND-8718e617091b', // Sëmundje inflamatore pelvike
   'COND-27035b29de6c', // Vaginit / cervicit bakterial
   'COND-198cf19ab012', // Vaginit / cervicit nga Mycoplasma ose Chlamydia në infeksione të përziera
   'COND-da93473420b8', // Vaginit bakterial
   'COND-e7f8813db37d', // Vaginit i përzier
   'COND-df546ce5508d', // Vaginit jospecifik nga patogjenë të ndjeshëm
   'COND-5384b90424ca', // Vaginit mikotik
   'COND-b1a4e27d058b', // Vaginit nga Candida në infeksione të përziera
   'COND-643baae5f957', // Vaginit nga Trichomonas
   'COND-574228b8b0e9', // Vaginit nga Trichomonas në infeksione të përziera
   'COND-b34e5bdb58ae', // Vaginozë bakteriale
   'COND-79135bbd5cfd', // Vulvovaginit nga Candida
  ]],
  ['Infeksionet gjenitale dhe IST',[
   'COND-837b3c3c1195', // Epididimit bakterial
   'COND-0962f25b7d34', // Gonorre
   'COND-996fd972330c', // Gonorre e pakomplikuar
   'COND-5532f7faa4c1', // Infeksione urogjenitale bakteriale
   'COND-cf6ca6364e74', // Infeksione urogjenitale nga Mycoplasma / Chlamydia / Ureaplasma
   'COND-15b4b7750df7', // Prostatit akut bakterial
   'COND-fd8e0b98c625', // Prostatit bakterial
   'COND-6de0b4e805f7', // Sifiliz
   'COND-a8a90aa5c1ed', // Sifiliz primar
   'COND-55b8e61f5dba', // Trikomoniazë
   'COND-f28761555f2c', // Uretrit jogonokoksik
  ]],
  ['Kockat dhe kyçet',[
   'COND-8399c72487ed', // Infeksion i artikulacionit protetik
   'COND-217f7bc7d895', // Infeksione të kockave dhe artikulacioneve
   'COND-948f37262d34', // Osteomielit
  ]],
  ['Zemra dhe gjaku',[
   'COND-8a20bb0b87e8', // Bakteremi
   'COND-bb269cd0cb13', // Endokardit infektiv
   'COND-15b72497fad7', // Endokardit streptokoksik i valvulës natyrore
   'COND-7dd70edf039c', // Neutropeni febrile — trajtim empirik
   'COND-0d3eea5d8274', // Profilaksi e endokarditit
   'COND-25e847548eec', // Profilaksi e rikthimit të etheve reumatike
   'COND-6dd3da814c5a', // Profilaksi primare e etheve reumatike
   'COND-93b30fb240e2', // Septicemi bakteriale
  ]],
  ['Sistemi nervor',[
   'COND-b91cd6e5aa15', // Meningjit bakterial
   'COND-4e38a51186dd', // Meningjit bakterial akut
   'COND-a63f9cf13388', // Ventrikulit bakterial
  ]],
  ['Infeksione të tjera dhe profilaksi',[
   'COND-3b7bfa1efb13', // Difteri — trajtim / profilaksi
   'COND-4130a3563f62', // Infeksion nga Mycobacterium avium complex
   'COND-be82cd4a409c', // Infeksione nga Enterococcus faecium rezistent ndaj vancomycinës
   'COND-c19e0b1df567', // Murtajë
   'COND-404773b26d0a', // Profilaksi e antraksit pas ekspozimit
   'COND-f36c104e9a06', // Profilaksi e infeksionit nga Mycobacterium avium complex
   'COND-0f237ba60790', // Profilaksi e malaries
   'COND-a949790258e5', // Profilaksi perioperative e infeksionit kirurgjikal
   'COND-f2488c3b7e58', // Sëmundja Lyme
   'COND-fbef03f46730', // Sëmundja Lyme në fazën e hershme
  ]],
 ];
 function options(id,values,placeholder,current=''){
  const node=$(id);node.replaceChildren();const first=document.createElement('option');first.value='';first.textContent=placeholder;node.append(first);
  if(id==='abxCatalogIndication'){
   const remaining=new Map(values.map(v=>[v.id,v.name]));
   function appendGroup(label,ids){
    const group=document.createElement('optgroup');
    group.label=label;
    for(const key of ids){
     if(!remaining.has(key))continue;
     group.append(new Option(remaining.get(key),key));
     remaining.delete(key);
    }
    if(group.childElementCount)node.append(group);
   }
   for(const [label,ids] of indicationSystems)appendGroup(label,ids);
   if(remaining.size)appendGroup('Të tjera',[...remaining.keys()]);
  }else for(const value of values)node.append(new Option(value.name??value,value.id??value));
  node.value=current;
 }
 function refreshSubgroups(){const vals=sorted(all.filter(a=>!filters.group||a.group===filters.group).map(a=>a.subgroup));if(!vals.includes(filters.subgroup))filters.subgroup='';options('abxCatalogSubgroup',vals,'Të gjithë nëngrupet',filters.subgroup);}
 function doseFacts(r){
  const {label,dose,interval,duration}=clinicalTools.regimenInfo(r);
  const facts=[[label,dose],['Frekuenca',interval],['Kohëzgjatja',duration]];
  return '<dl class="abx-dose-facts">'+facts.map(([title,value])=>'<div><dt>'+esc(title)+'</dt><dd>'+esc(value||'Nuk specifikohet')+'</dd></div>').join('')+'</dl>';
 }
 const presentation=(item,p)=>window.DRX_ABX_STRENGTH.describe(p.strength,item,p);
 // SMX and TMP are listed in opposite orders across the two source records.
 function componentLabel(p){
  if(p.atc!=='J01EE01')return '';
  const strength=p.strength.replace(/\s/g,'').toLowerCase();
  if((p.id==='PRD-0b6286cbb06ab9'&&strength==='160mg+800mg')||
     (p.id==='PRD-a7af059566dc99'&&strength==='800mg+160mg')){
   return 'Sulfamethoxazole 800 mg + Trimethoprim 160 mg';
  }
  return '';
 }
 function formSummary(item,products){
  const forms=new Map();
  for(const p of products){
   const info=presentation(item,p);
   const id=p.formLabel+'|'+info.key;
   if(!forms.has(id))forms.set(id,p.formLabel+' '+info.text);
  }
  return sorted([...forms.values()]).slice(0,2);
 }
 function clinicalBadge(status){const blocked=String(status).startsWith('Bllokuar')||String(status).startsWith('BLLOKUAR');return '<span class="abx-catalog-pill '+(blocked?'is-missing':'')+'">'+(blocked?'Bllokuar — kërkohet rishikim klinik':'Pa miratim klinik lokal')+'</span>';}
 function sourceDetails(ref){const s=sources.get(ref.sourceId);return '<div class="abx-reference-source">'+link(ref.url,s?.type||'Burimi')+'<span>'+(ref.readDate?'Lexuar: '+esc(ref.readDate):'Referencë e trashëguar · pa riverifikim')+'</span></div><p class="abx-source-limit">'+esc(s?.note||ref.note)+'</p>';}
 function detail(a){
  const refs=a.indicationReferences.filter(r=>(!filters.indication||r.conditionIds.includes(filters.indication))&&(!filters.population||r.populations.includes(filters.population))&&a.products.some(p=>core.referenceMatchesProduct(r,p,filters.route)&&(!filters.form||p.formLabel===filters.form)));
  const conditionIds=sortConditions(refs.flatMap(r=>r.conditionIds).filter(id=>!filters.indication||id===filters.indication));
  const ind=conditionIds.length?conditionIds.map(id=>{const rr=refs.filter(r=>r.conditionIds.includes(id));return '<li class="abx-indication"><strong>'+esc(conditions.get(id))+'</strong><button type="button" class="abx-indication-calc" data-use-condition="'+esc(id)+'" data-substance="'+esc(a.id)+'">'+(clinicalTools.calculatorAvailable(a,id)?'Hap kalkulatorin':'Shiko dozimin')+'</button><span>'+esc(sorted(rr.map(r=>r.route)).join(' · '))+'</span><details><summary>Burimi dhe kufizimet</summary>'+rr.map(r=>'<div class="abx-indication-ref"><p>'+esc(r.originalText)+'</p><p class="abx-source-context">'+esc([r.form,r.population].filter(Boolean).join(' · '))+'</p>'+sourceDetails(r)+'</div>').join('')+'</details></li>';}).join(''):'<li class="abx-subtle-empty">Mungon indikacioni specifik i verifikuar për këtë përzgjedhje.</li>';
  const pp=a.products.filter(p=>core.productInView(a,p,filters));
  const products=pp.map(p=>'<article class="abx-catalog-product"><div><b>'+esc(p.brand)+'</b>'+clinicalBadge(core.reviewReason(p)?'Bllokuar':p.clinicalStatus)+'</div><p class="abx-product-strength">'+esc(componentLabel(p)||p.strength)+' <span>· '+esc(p.formLabel)+'</span></p><dl><div><dt>Substanca</dt><dd>'+esc(componentLabel(p)?p.activeIngredient+' · '+p.strength+' (si në eksport)':p.activeIngredient)+'</dd></div><div><dt>Prodhuesi</dt><dd>'+esc(p.manufacturer||'I paspecifikuar')+'</dd></div><div><dt>Mbajtësi i autorizimit</dt><dd>'+esc(p.authorizationHolder||'I paspecifikuar')+'</dd></div><div><dt>Forma origjinale</dt><dd>'+esc(p.form)+'</dd></div><div><dt>Rruga</dt><dd>'+esc(p.route)+' <small>e nxjerrë nga forma; për verifikim</small></dd></div><div><dt>Paketimi</dt><dd>'+esc(p.packaging||'I paspecifikuar')+'</dd></div><div><dt>MA / RMA</dt><dd>'+esc(p.registration)+'</dd></div><div><dt>Burimi</dt><dd>Products.xlsx · '+esc(p.sourceTab)+' · rreshti '+p.sourceRow+'</dd></div><div><dt>Verifikimi online</dt><dd>'+esc(p.registryVerifiedAt||'Mungon verifikimi')+'</dd></div></dl>'+(core.reviewReason(p)?'<p class="abx-product-issue">'+esc(core.reviewReason(p))+'</p>':'')+'</article>').join('');
  // Free-text multi-drug protocols cannot be screened reliably at ingredient level.
  if(filters.allergies.length||filters.pregnancy||filters.patient||filters.picked)return '<div class="abx-catalog-detail"><section class="abx-detail-section"><h3>Produktet në AKPPM <small>'+pp.length+' produkte</small></h3><p class="abx-section-note">Vetëm përbërësit aktivë të katalogut filtrohen. Skemat me kombinime nuk kontrollohen automatikisht. Verifiko fletëudhëzimin dhe disponueshmërinë.</p><div class="abx-catalog-product-list">'+products+'</div></section></div>';
  const eligible=core.matchingRegimens(a,filters),doseIds=filters.indication?[filters.indication]:sortConditions([...conditionIds,...eligible.flatMap(r=>r.conditionIds)]);const chosen=filters.indication||(doseIds.includes(doseConditions.get(a.id))?doseConditions.get(a.id):doseIds.length===1?doseIds[0]:'');const regimens=chosen?eligible.filter(r=>r.conditionIds.includes(chosen)):[];const chooser=doseIds.length>1?'<label class="abx-dose-selector">Indikacioni për skemën dhe kalkulatorin<select data-dose-condition="'+esc(a.id)+'"><option value="">Zgjidh infeksionin konkret</option>'+doseIds.map(id=>'<option value="'+esc(id)+'" '+(id===chosen?'selected':'')+'>'+esc(conditions.get(id))+'</option>').join('')+'</select></label>':'';
  const doses=regimens.map(r=>core.regimenHold(r)?clinicalTools.sourceWarning(r):/^bllokuar/i.test(r.qaStatus)?
   '<li class="abx-catalog-regimen">'+clinicalBadge(r.qaStatus)+'<p class="abx-dose-block-reason">'+esc(r.id+' · '+r.qaReason)+'</p>'+link(r.mayoUrl,'Mayo Clinic')+'</li>':
   '<li class="abx-catalog-regimen"><header><div><span class="abx-dose-id">'+esc(r.id)+' · '+esc(r.sourceType)+'</span><h4>'+esc(conditions.get(chosen))+'</h4></div>'+clinicalBadge(r.qaStatus)+'</header><p class="abx-dose-original">'+esc(r.originalIndication)+'</p><p class="abx-dose-context">'+esc(r.population||'Popullata nuk specifikohet')+' <span>·</span> '+esc(r.route)+' <span>·</span> '+esc(r.formulation)+'</p>'+clinicalTools.regimenCaution(r)+doseFacts(r)+(r.note?'<p class="abx-dose-note">'+esc(r.note)+'</p>':'')+'<div class="abx-dose-source">'+link(r.mayoUrl,'Mayo Clinic')+'<details><summary>Kufizimet dhe kontrolli</summary><p><b>Teksti i indikacionit në skemë:</b> '+esc(r.originalIndication)+'</p><p><b>Maksimumi:</b> '+(r.maxDaily!=null?esc(r.maxDaily)+' mg/24 h':'Nuk specifikohet')+'</p><p><b>Statusi i auditit:</b> '+esc(r.qaStatus)+'</p><p>'+esc(r.qaReason)+'</p><p>Kalkulatori: JO. Burimet e skemave të trashëguara kërkojnë riverifikim.</p></details></div></li>').join('');
  return '<div class="abx-catalog-detail"><section class="abx-detail-section"><h3><span>01</span> Indikacionet specifike <small>Referencë</small></h3><ul class="abx-indications">'+ind+'</ul></section><details class="abx-detail-section"><summary><h3><span>02</span> Produktet në AKPPM <small>'+pp.length+' produkte</small></h3></summary><p class="abx-section-note">Produkte aktive sipas eksportit. Verifiko regjistrimin aktual dhe disponueshmërinë në barnatore.</p><div class="abx-catalog-product-list">'+products+'</div></details><section class="abx-detail-section"><h3><span>03</span> Dozimi sipas Mayo Clinic <small>Vetëm referencë</small></h3><p class="abx-section-note">Çdo infeksion dhe skemë ruhet veçmas. Pa llogaritje automatike.</p>'+chooser+'<ul class="abx-catalog-regimens">'+(doses||'<li class="abx-subtle-empty">Mungon skemë Mayo me indikacion specifik për këtë përzgjedhje. Nuk caktohet dozë me supozim.</li>')+'</ul></section>'+clinicalTools.renderCalculator({...a,products:a.products.filter(p=>!core.reviewReason(p)&&core.routeMatches(p,filters.route)&&(!filters.form||p.formLabel===filters.form)),regimens:eligible},chosen)+'</div>';
 }
 function inlineDose(item,ids){
  if(!ids.length||filters.picked||filters.patient&&!filters.patient.ready)return '';
  const chosen=filters.indication||(ids.includes(doseConditions.get(item.id))?doseConditions.get(item.id):ids.length===1?ids[0]:'');
  const menu=ids.length>1?'<label class="abx-inline-picker"><span>Doza sipas indikacionit</span>'+
   '<select data-inline-condition="'+esc(item.id)+'" aria-label="Indikacioni për '+esc(item.name)+'"><option value="">Zgjidh indikacionin</option>'+
   ids.map(id=>'<option value="'+esc(id)+'"'+(id===chosen?' selected':'')+'>'+esc(conditions.get(id))+'</option>').join('')+'</select></label>':'';
  const reference=chosen?clinicalTools.catalogDose(item,{...filters,indication:chosen}):'';
  if(!menu&&!reference&&!filters.indication)return '';
  const conflict=chosen&&!reference&&item.products.length===1&&core.productCaution(item.products[0],chosen);
  const fallback=chosen&&!reference?'<div class="abx-inline-empty">'+
   (conflict?esc(conflict.reason)+' '+link(conflict.url,conflict.title):filters.allergies.length?'Nuk ka dozë të konfirmuar për këtë përzgjedhje. Kontrollo profilin dhe burimin.':
    'Pa dozë të lidhur me udhëzimin për këtë përzgjedhje. Shih burimet te detajet.')+'</div>':'';
  return '<div class="abx-inline-dose">'+menu+reference+fallback+'</div>';
 }
 function reviewOptions(sameDrug){
  let alternatives=patient.linkedProducts();
  if(sameDrug){
   // No substitution. Show only an exact registration with its own draft
   // for this indication, ingredient, route, population and allergy history.
   alternatives=alternatives.filter(({item})=>item.id===sameDrug.id).map(({item,products})=>{
    const matching=products.filter(p=>{
     if(p.id===sameDrug.products[0].id||p.route!==sameDrug.products[0].route)return false;
     let supported=false;
     clinicalTools.catalogDose({...item,products:[p]},filters,c=>{
      if(window.DRX_ABX_SIGNATURE.plan(c,core)?.options)supported=true;
     });
     return supported;
    });
    return {item,products:matching};
   }).filter(g=>g.products.length);
   if(!alternatives.length)return '';
  }
  if(!alternatives.length&&(filters.search||filters.route||filters.form||filters.group||filters.subgroup||filters.selectedOnly))
   return '<button type="button" class="abx-back-indication" data-relax-search>Pastro kufizimet e kërkimit</button>';
  if(!alternatives.length)return '<button type="button" class="abx-back-indication" data-back-indication>Shih indikacionin pa produkt</button>';
  const total=alternatives.reduce((sum,g)=>sum+g.products.length,0);
  const heading=sameDrug?'E njëjta substancë · '+total+(total===1?' produkt me signaturë':' produkte me signaturë'):
   'Referenca të tjera për indikacionin ('+total+')';
  return '<details id="abxReferenceOptions"><summary>'+heading+'</summary>'+
   '<p>Kontrollo kushtet e udhëzimit para zgjedhjes. Produktet nuk janë zëvendësime të barasvlershme.</p>'+
   alternatives.map(({item,products})=>'<section><h3>'+esc(item.name)+'</h3>'+clinicalTools.reviewContext(item,filters)+
    products.map(p=>'<button type="button" data-pick-reference="'+esc(p.id)+'"><span><b>'+esc(p.brand)+'</b> · '+esc(p.formLabel)+' · '+esc(presentation(item,p).text)+
     (products.filter(other=>other.brand===p.brand&&other.formLabel===p.formLabel&&presentation(item,other).key===presentation(item,p).key).length>1?
      '<small>'+esc([p.packaging,p.registration,'#'+p.sourceRow].join(' · '))+'</small>':'')+'</span><strong>Zgjidh</strong></button>').join('')+'</section>').join('')+'</details>';
 }
 $('abxPickedResult').addEventListener('click',event=>{
  if(event.target.closest('[data-confirm-status]')){
   if($('abxPregnancyField').hidden)$('abxMoreContext').click();
   $('abxPregnancy').focus();
   $('abxPregnancy').scrollIntoView({block:'center'});
   return;
  }
  if(event.target.closest('[data-relax-search]')){$('abxCatalogReset').click();$('abxPickedResult').focus();return;}
  if(event.target.closest('[data-back-indication]')){$('abxClearProduct').click();return;}
  const button=event.target.closest('[data-pick-reference]');
  if(!button||!patient.selectLinked(button.dataset.pickReference))return;
  const result=$('abxPickedResult');
  result.focus({preventScroll:true});
  result.scrollIntoView({block:'nearest'});
 });
 let lastReference='';
 function render(){
  $('abxChooseInfection').hidden=Boolean(filters.indication);
  const activeFilters=['group','subgroup','route','form'].filter(k=>filters[k]).length+Number(Boolean(view.dataset.searchScope&&view.dataset.searchScope!=='all'));
  $('abxFilterToggle').innerHTML='Filtrat'+(activeFilters?' <b>'+activeFilters+'</b>':'')+' <span class="abx-caret" aria-hidden="true"></span>';
  const matches=window.DRX_ANTIBIOTIC_SMART_SEARCH?window.DRX_ANTIBIOTIC_SMART_SEARCH.filterAntibiotics(all,{...filters,scope:view.dataset.searchScope||'all'},selected,core):core.filterAntibiotics(all,filters,selected);
  const visible=patient.sync(matches);
  const picked=filters.picked?visible[0]:null;
  $('abxCatalogCount').textContent=visible.length+' nga '+all.length+' rezultate';$('abxCatalogSelectedCount').textContent=selected.filter(id=>!core.excludedByAllergy(byId.get(id),filters.allergies)).length;
  const specific=picked&&filters.indication;
  view.classList.toggle('has-patient-context',Boolean(filters.population||filters.indication||filters.picked||filters.pregnancy||filters.allergies.length));
  if(specific&&!filters.incomplete&&filters.patient&&!filters.patient.ready){
   const band=clinicalTools.presentationAges(picked,filters);
   if(band)$('abxProductNote').textContent+=' · '+band;
  }
  const result=$('abxPickedResult');
  result.hidden=!specific||!filters.population||filters.incomplete||Boolean(filters.patient&&!filters.patient.ready);
  // UI-only actions (opening the directory, expanding details) must not
  // erase a course. Any change in clinical context invalidates it immediately.
  const guide=$('abxGuide');
  guide.hidden=!result.hidden;
  const diagnosis=$('abxCatalogIndication').selectedOptions[0];
  $('abxDiagnosisText').textContent=diagnosis.textContent;
  guide.textContent=filters.indication?diagnosis.parentElement.label:'Zgjidh diagnozën nga lista ose kërko sipas emrit.';
  const recover=$('abxRecoverProducts');
  recover.hidden=!filters.indication||!filters.population||Boolean(filters.patient&&!filters.patient.ready)||!$('abxSubstanceTrigger').disabled;
  if(!recover.hidden){
   const restricted=Boolean(filters.search||filters.selectedOnly||filters.form||filters.route||filters.group||filters.subgroup);
   recover.dataset.action=restricted?'reset':'indication';
   recover.textContent=restricted?'Pastro filtrat e kërkimit':'Ndrysho indikacionin';
  }
  const referenceKey=result.hidden?'':JSON.stringify([filters.indication,filters.population,filters.patient?.label,
   filters.pregnancy,filters.allergies,filters.route,filters.form,picked.id,picked.products[0].id]);
  const refreshReference=!referenceKey||referenceKey!==lastReference||!result.querySelector('.abx-signature');
  if(refreshReference)result.replaceChildren();
  lastReference='';
  if(specific){
   if(!result.hidden&&refreshReference){
    const drafts=[];
    const state=clinicalTools.selectionState(picked,filters);
    const reference=state.linked?clinicalTools.catalogDose(picked,filters,context=>drafts.push(context)):'';
    const missing=state.reason||clinicalTools.missingReason(picked,filters);
    const patientLabel=filters.patient?.label||filters.population;
    const head='<div class="abx-outcome-head"><h2><span class="abx-step" aria-hidden="true">4</span>'+
     '<span data-outcome-title>'+(reference?'Doza sipas udhëzimit':esc(state.title||'Të dhënat e produktit'))+'</span></h2><span class="abx-recap">'+esc(patientLabel)+'</span></div>';
    const context=esc(conditions.get(filters.indication))+' · '+esc(picked.products[0].brand)+' · '+esc(picked.products[0].formLabel)+' · '+esc(componentLabel(picked.products[0])||presentation(picked,picked.products[0]).text);
    const content=reference?reference+'<small>Referencë pa miratim lokal. Nuk llogaritet doza individuale.</small>':
     '<div class="abx-gap">'+
     (state.facts?'<div class="abx-dose-line" data-monograph><div><strong>'+esc(state.facts[0])+'</strong> · '+esc(state.facts[1])+' · <strong>'+esc(state.facts[2])+'</strong></div></div><p>'+esc(state.facts[3])+'</p>':'')+
     (state.preview?'<p class="abx-doxy-warning"><strong>Vetëm jashtë shtatzënisë.</strong> Statusi është i panjohur. Konfirmoje para se të përdorësh skemën.</p>'+
       state.preview+'<p>'+esc(state.scope)+'</p>':'')+
     '<p>'+esc(missing)+'</p>'+
     (state.note?'<p>'+esc(state.note)+'</p>':'')+
     (state.needsStatus?'<button class="abx-sig-context" type="button" data-confirm-status>Konfirmo statusin për '+(state.monographOnly?'referencën':'signaturën')+'</button>':'')+
     clinicalTools.sourceLink(picked,filters)+(state.evidence||'')+'</div>'+(state.needsStatus||state.facts?'':reviewOptions());
    result.innerHTML='<section class="abx-picked-result'+(reference||state.needsStatus||state.facts?'':' is-unmatched')+'">'+head+
     '<div class="abx-case">'+context+'</div>'+content+'</section>';
    const slots=result.querySelectorAll('[data-signature-slot]');
    slots.forEach((slot,index)=>window.DRX_ABX_SIGNATURE?.mount(slot,drafts[index],core));
    if(result.querySelector('.abx-signature')){
     result.querySelector('[data-outcome-title]').textContent='Signatura dhe doza';
     for(const panel of result.querySelectorAll('.abx-dose-confirm')){
      if(panel.querySelector('.abx-signature,.abx-sig-context'))panel.querySelector('summary').append(' dhe signaturën');
     }
    }
    if(slots.length===1&&slots[0].querySelector('.abx-sig-reason')){
     const choices=reviewOptions(picked);
     if(choices)slots[0].insertAdjacentHTML('beforeend',choices);
    }
   }
  }
  lastReference=referenceKey;
  // A catalog match is not a therapeutic alternative, particularly during pregnancy.
  // Keep the reference directory opt-in throughout the indication workflow.
  const guided=Boolean(filters.indication&&(filters.population||!filters.search||filters.allergies.length||specific));
  if(filters.patient&&filters.indication==='COND-e3d467e6cec5'){
   const hint=$('abxChildHint');
   hint.hidden=false;
   hint.textContent=[filters.patient.message,window.DRX_ABX_DOSE_REFERENCES.footAdvice].filter(Boolean).join(' ');
  }
  const index=$('abxIndicationSources');
  // Directory citations must follow the same products as the list, even for a
  // brand search, a specific registration or an item removed from the saved list.
  const indexKey=filters.indication?JSON.stringify([filters.indication,filters.population,filters.route,filters.form,filters.picked,Boolean(filters.search),
   visible.map(a=>a.products.map(p=>p.id))]):'';
  if(index.dataset.key!==indexKey){
   index.dataset.key=indexKey;
   index.open=false;
   const entries=filters.indication?visible.map(item=>{
     const links=clinicalTools.indicationDocuments(item,filters.indication,filters);
     return links?'<li><strong>'+esc(item.name)+'</strong> · '+links+'</li>':'';
    }).filter(Boolean):[];
   index.hidden=!entries.length;
   index.querySelector('ul').innerHTML=entries.join('');
  }
  $('abxShowCatalog').hidden=!guided;
  $('abxCatalogDirectory').hidden=guided&&!directoryOpen;
  $('abxShowCatalog').setAttribute('aria-expanded',String(!$('abxCatalogDirectory').hidden));
  $('abxShowCatalog').textContent=($('abxCatalogDirectory').hidden?'Hap':'Mbyll')+' katalogun ('+visible.length+')'+(filters.pregnancy==='pregnancy'?' · pa vlerësim për shtatzëninë':'');
  view.querySelector('.abx-list-label').textContent=filters.allergies.length?'Katalogu · referencë':'Katalogu';
  if(!visible.length){
   const noIndicationMatch=filters.indication&&!activeFilters&&!filters.selectedOnly&&!filters.search;
   const action=noIndicationMatch?'<button type="button" data-clear-indication>Ndrysho indikacionin</button>':
    '<button type="button" data-reset>Pastro filtrat e kërkimit</button>';
   body.innerHTML='<div class="abx-catalog-empty"><strong>Nuk u gjetën rezultate</strong><p>'+
    (noIndicationMatch?'Nuk u gjet produkt për këtë indikacion dhe grupmoshë.':'Kontrollo kërkimin dhe filtrat e zgjedhur.')+'</p>'+action+'</div>';
   return;
  }
  body.innerHTML=visible.map(a=>{const open=expanded.has(a.id),ids=filters.indication?[filters.indication]:sortConditions(a.indicationReferences.filter(r=>(!filters.population||r.populations.includes(filters.population))&&a.products.some(p=>core.referenceMatchesProduct(r,p,filters.route)&&(!filters.form||p.formLabel===filters.form))).flatMap(r=>r.conditionIds)),ind=ids.slice(0,3).map(id=>conditions.get(id)),formProducts=a.products.filter(p=>core.productInView(a,p,filters)),forms=formSummary(a,formProducts);
   const context=window.DRX_ANTIBIOTIC_SMART_SEARCH?.matchContext?.(a,filters.search,view.dataset.searchScope||'all');
   const hit=context?'<p class="abx-search-hit"><span>'+esc(context.scope==='product'?'Përputhje në produkt:':'Përputhje në indikacion:')+'</span><strong>'+esc(context.label)+'</strong></p>':'';
   return '<article class="abx-catalog-item" role="listitem" data-antibiotic-id="'+esc(a.id)+'"><div class="abx-catalog-item-row"><label class="abx-catalog-item-check"><input type="checkbox" data-id="'+esc(a.id)+'" aria-label="Shto '+esc(a.name)+' në Listën time" '+(selected.includes(a.id)?'checked':'')+' '+(!authReady?'disabled':'')+'></label><div class="abx-catalog-item-copy"><div class="abx-catalog-title-line"><strong class="abx-catalog-name">'+esc(a.name)+'</strong><span class="abx-catalog-atc">'+esc(a.atc)+'</span></div><p class="abx-catalog-taxonomy">'+esc(a.group)+' <span>›</span> '+esc(a.subgroup)+(a.generation?' <span>·</span> '+esc(/^[IV]+$/.test(a.generation)?'Gjenerata '+a.generation:a.generation):'')+'</p>'+hit+'<p class="abx-catalog-summary">'+(ind.length?esc(ind.join(' · '))+(ids.length>3?' <span class="abx-more-count">+'+(ids.length-3)+'</span>':''):'<span class="abx-missing-indication">Indikacioni specifik kërkon verifikim</span>')+'</p><p class="abx-catalog-forms">'+esc(forms.join(' · '))+' <span>'+formProducts.length+(formProducts.length===1?' produkt':' produkte')+'</span></p></div><div class="abx-catalog-item-actions">'+clinicalBadge(formProducts.length&&formProducts.every(core.reviewReason)?'Bllokuar':a.clinicalStatus)+'<button type="button" class="abx-catalog-details-button" data-detail="'+esc(a.id)+'" aria-controls="detail-'+esc(a.id)+'" aria-expanded="'+open+'">'+(open?'Mbyll detajet':'Shiko detajet')+' <span aria-hidden="true">'+(open?'−':'↗')+'</span></button></div></div>'+inlineDose(a,ids)+'<div id="detail-'+esc(a.id)+'" '+(!open?'hidden':'')+'>'+(open?detail(a):'')+'</div></article>';
  }).join('');
 }
 // Health context lives only in this tab. Clearing a search never removes an allergy.
 let directoryOpen=false;
 $('abxShowCatalog').addEventListener('click',()=>{
  directoryOpen=!directoryOpen;$('abxCatalogDirectory').hidden=!directoryOpen;render();
 });
 const allergyInputs=[...view.querySelectorAll('[data-abx-allergy]')];
 const familyIndex=core.allergyFamilies.map(f=>core.normalize([f.label,...all
  .filter(a=>core.allergyGroups(a).includes(f.id))
  .flatMap(a=>[a.name,...a.products.flatMap(p=>[p.brand,p.activeIngredient])])].join(' ')));
 function searchAllergies(){
  const term=core.normalize($('abxAllergySearch').value).replace(/^penec/i,'penic').replace(/^penicill?in[eas]?$/,'penicilin');
  allergyInputs.forEach((input,i)=>{input.parentElement.hidden=Boolean(term&&!familyIndex[i].includes(term));});
  $('abxAllergyEmpty').hidden=allergyInputs.some(input=>!input.parentElement.hidden);
 }
 function toggleAllergies(open){
  $('abxAllergyPanel').hidden=!open;
  $('abxAllergyToggle').setAttribute('aria-expanded',String(open));
  $('abxAllergySearch').value='';searchAllergies();
  if(!open)$('abxAllergyToggle').focus({preventScroll:true});
  if(open&&window.matchMedia('(max-width:720px)').matches)$('abxAllergyToggle').scrollIntoView({block:'start'});
 }
 function updatePatient(){
  directoryOpen=false;
  const picked=allergyInputs.filter(input=>input.checked);
  filters.allergies=picked.map(input=>input.value);
  const active=Boolean(picked.length),names=picked.map(input=>input.nextElementSibling.textContent);
  filters.pregnancy=$('abxPregnancy').disabled?'':$('abxPregnancy').value;
  view.classList.toggle('has-allergies',active);
  $('abxAllergyLabel').textContent=active?names[0]+(picked.length>1?' +'+(picked.length-1):''):'Zgjidh';
  $('abxAllergyToggle').setAttribute('aria-label',active?'Alergjitë · '+names.join(', '):'Zgjidh alergjitë');
  $('abxAllergySummary').hidden=!active;
  $('abxReaction').hidden=!active;
  $('abxAllergyClear').disabled=!active;
  $('abxBetaNote').hidden=!core.hasBetaFilter(filters.allergies);
  const count=all.filter(a=>core.excludedByAllergy(a,filters.allergies)).length;
  $('abxExclusions').textContent=active?names.join(' · ')+' — '+count+' nga '+all.length+' të përjashtuara':'';
  clinicalTools.clearDrafts();expanded.clear();doseConditions.clear();
  render();view.dispatchEvent(new Event('abx:patient'));
 }
 function clearPatient(){
  $('abxPregnancy').value='';
  allergyInputs.forEach(input=>{input.checked=false;});
  toggleAllergies(false);patient.reset();filters.population=$('abxCatalogPopulation').value='';
  filters.indication=$('abxCatalogIndication').value='';updatePatient();$('abxCatalogReset').click();
 }
 $('abxRecoverProducts').addEventListener('click',event=>{
  if(event.currentTarget.dataset.action==='reset'){
   $('abxCatalogReset').click();
   if(!$('abxSubstanceTrigger').disabled){$('abxSubstanceTrigger').focus();return;}
  }
  $('abxCatalogIndication').focus();
 });
 $('abxAllergyToggle').addEventListener('click',()=>toggleAllergies($('abxAllergyPanel').hidden));
 $('abxAllergyDone').addEventListener('click',()=>{
  toggleAllergies(false);
  if(filters.allergies.length)$('abxAllergySummary').scrollIntoView({block:'start'});
 });
 $('abxAllergySearch').addEventListener('input',searchAllergies);
 $('abxAllergyPanel').addEventListener('keydown',e=>{if(e.key==='Escape')toggleAllergies(false);});
 $('abxAllergyClear').disabled=true;
 $('abxAllergyClear').addEventListener('click',()=>{allergyInputs.forEach(input=>{input.checked=false;});updatePatient();});
 $('abxNewPatient').addEventListener('click',clearPatient);
 for(const input of [...allergyInputs,$('abxPregnancy')])input.addEventListener('change',updatePatient);
 $('abxChooseInfection').addEventListener('click',event=>{
  const id=event.target.closest('[data-abx-condition]')?.dataset.abxCondition;
  if(!id)return;
  const node=$('abxCatalogIndication');node.value=id;node.dispatchEvent(new Event('change',{bubbles:true}));
 });
 function reset(){
  directoryOpen=false;clinicalTools.clearDrafts();doseConditions.clear();expanded.clear();
  for(const key of ['search','group','subgroup','route','form','selectedOnly'])filters[key]=defaults[key];
  for(const id of ['abxCatalogSearch','abxCatalogGroup','abxCatalogRoute','abxCatalogForm'])$(id).value='';
  $('abxCatalogOnlySelected').checked=false;refreshSubgroups();render();
 }
 function save(){if(!storageKey)return;try{localStorage.setItem(storageKey,JSON.stringify(selected));$('abxStorageStatus').textContent='Lista ime ruhet për llogarinë tënde në këtë shfletues.';}catch{$('abxStorageStatus').textContent='Ruajtja në shfletues nuk është e disponueshme; përzgjedhja vlen për këtë sesion.';}}
 function adoptSelectionAccount(p){if(p?.authenticated!==true)return;const owner=p.authUser?.id||p.user?.email;if(!owner)return;const nextKey='drx.antibiotics.selected.v2:'+encodeURIComponent(String(owner).toLowerCase());if(authReady&&storageKey===nextKey)return;if(authReady)clearPatient();clinicalTools.clearDrafts();storageKey=nextKey;try{selected=core.readSelected(localStorage.getItem(storageKey),[...allowed]);}catch{selected=[];}authReady=true;render();}
 window.addEventListener('pageshow',event=>{if(event.persisted)clearPatient();});
 window.addEventListener('medindex:auth-ready',event=>adoptSelectionAccount(event.detail));
 window.DRX_ANTIBIOTIC_AUTH_READY?.then(adoptSelectionAccount);
 window.addEventListener('medindex:auth-failed',()=>{clinicalTools.clearDrafts();selected=[];storageKey='';authReady=false;clearPatient();});
 body.addEventListener('input',event=>clinicalTools.handleInput(event));
 body.addEventListener('change',event=>{if(clinicalTools.handleChange(event)){render();return;}const inline=event.target?.dataset?.inlineCondition;const doseId=inline||event.target?.dataset?.doseCondition;if(doseId){doseConditions.set(doseId,event.target.value);render();view.querySelector((inline?'[data-inline-condition="':'[data-dose-condition="')+doseId+'"]')?.focus({preventScroll:true});return;}const id=event.target?.dataset?.id;if(!allowed.has(id)||!authReady)return;selected=event.target.checked?[...new Set([...selected,id])]:selected.filter(x=>x!==id);save();render();});
 body.addEventListener('click',event=>{if(clinicalTools.handleCalculate(event)){render();return;}const use=event.target.closest('[data-use-condition]');if(use&&byId.get(use.dataset.substance)?.conditionIds.includes(use.dataset.useCondition)){doseConditions.set(use.dataset.substance,use.dataset.useCondition);render();view.querySelector('[data-calculator="'+use.dataset.substance+'"]')?.scrollIntoView({block:'center'});return;}if(event.target.closest('[data-clear-indication]')){
   const select=$('abxCatalogIndication');select.value='';select.dispatchEvent(new Event('change',{bubbles:true}));select.focus();return;
  }
  if(event.target.closest('[data-reset]')){$('abxCatalogReset').click();return;}const button=event.target.closest('button[data-detail]');if(!button||!byId.has(button.dataset.detail))return;const id=button.dataset.detail;if(expanded.has(id))expanded.delete(id);else expanded.add(id);render();view.querySelector('button[data-detail="'+id+'"]')?.focus({preventScroll:true});});
 $('abxCatalogSearch').addEventListener('input',e=>{filters.search=e.target.value;render();});
 for(const [name,id]of Object.entries({group:'abxCatalogGroup',subgroup:'abxCatalogSubgroup',indication:'abxCatalogIndication',route:'abxCatalogRoute',form:'abxCatalogForm',population:'abxCatalogPopulation'}))$(id).addEventListener('change',e=>{filters[name]=e.target.value;if(name==='population')patient.clearChild();if(name==='indication'||name==='population'){directoryOpen=false;clinicalTools.clearDrafts();expanded.clear();doseConditions.clear();}if(name==='group')refreshSubgroups();render();});
 $('abxCatalogOnlySelected').addEventListener('change',e=>{filters.selectedOnly=e.target.checked;render();});$('abxCatalogReset').addEventListener('click',reset);
 const filterToggle=$('abxFilterToggle'),panel=$('abxFilterPanel');
 function showFilters(open){panel.hidden=!open;filterToggle.setAttribute('aria-expanded',String(open));}
 filterToggle.addEventListener('click',()=>showFilters(panel.hidden));
 panel.addEventListener('keydown',event=>{if(event.key==='Escape'){showFilters(false);filterToggle.focus();}});
 panel.addEventListener('click',event=>{if(event.target.closest('[data-close-filters]')){showFilters(false);filterToggle.focus();}});
 $('abxCatalogReset').addEventListener('click',()=>showFilters(false));
 options('abxCatalogGroup',['Beta-Laktamët','Jo-Beta-Laktamët'],'Të gjitha grupet');
 options('abxCatalogIndication',indications,'Zgjidh indikacionin');
 options('abxCatalogRoute',sorted(all.flatMap(a=>a.routes)),'Të gjitha rrugët');options('abxCatalogForm',sorted(all.flatMap(a=>a.forms)),'Të gjitha format');options('abxCatalogPopulation',sorted(all.flatMap(a=>a.populations)),'Të gjitha grupmoshat');
 refreshSubgroups();render();column.append(view);
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
})();
