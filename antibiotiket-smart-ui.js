/* DRx Antibiotics — accessible search and facet discovery enhancement.
   Reuses original clinical state, selectors, events and registration data. */
(function(){
'use strict';
const init=()=>{
 const root=document.querySelector('#antibioticsCatalog');
 const core=window.DRX_ANTIBIOTIC_CATALOG_CORE;
 const smart=window.DRX_ANTIBIOTIC_SMART_SEARCH;
 const data=window.DRX_ANTIBIOTIC_CATALOG;
 if(!root||!core||!smart||!data||root.dataset.smartReady)return;
 root.dataset.smartReady='true';
 const choice=window.DRX_ANTIBIOTIC_CHOICES||{sources:[],profiles:[]};
 const all=core.withChoiceReferences(data.antibiotics,choice,data.conditions);
 const search=root.querySelector('#abxCatalogSearch'),bar=root.querySelector('.abx-catalog-searchbar'),label=root.querySelector('.abx-catalog-search');
 const filter=root.querySelector('#abxFilterPanel'),workspace=root.querySelector('.abx-catalog-workspace'),resultCount=root.querySelector('#abxCatalogCount');
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const $=id=>root.querySelector('#'+id);
 if(!search||!bar||!label||!filter||!resultCount)return;
 const wrap=document.createElement('div');wrap.className='abx-smart-search-wrap';bar.insertBefore(wrap,label);wrap.appendChild(label);
 search.placeholder='Substanca, marka, kodi ATC, infeksioni…';
 search.setAttribute('role','combobox');
 search.setAttribute('aria-autocomplete','list');search.setAttribute('aria-controls','abxSmartSuggestions');search.setAttribute('aria-expanded','false');
 search.setAttribute('aria-describedby','abxSmartHint');
 const key=document.createElement('kbd');key.className='abx-smart-shortcut';key.textContent='⌘ K';label.appendChild(key);
 const clear=document.createElement('button');clear.type='button';clear.id='abxSmartClear';clear.className='abx-smart-clear';clear.textContent='×';clear.title='Pastro kërkimin';clear.setAttribute('aria-label','Pastro kërkimin');clear.hidden=true;wrap.appendChild(clear);
 const suggestions=document.createElement('div');suggestions.id='abxSmartSuggestions';suggestions.className='abx-smart-suggestions';suggestions.setAttribute('role','listbox');suggestions.setAttribute('aria-label','Sugjerime nga katalogu');suggestions.hidden=true;
 const quick=document.createElement('div');quick.className='abx-smart-quick';quick.id='abxSmartQuick';quick.innerHTML='<span id="abxSmartHint">Kërkime të shpejta</span><button type="button" data-abx-example="Amoxicillin" data-abx-scope="substance">Amoxicillin</button><button type="button" data-abx-example="Ceftriaxone" data-abx-scope="substance">Ceftriaxone</button><button type="button" data-abx-example="Cistit" data-abx-scope="indication">Cistit</button><span class="abx-smart-disclaimer">Nga të dhënat e katalogut · jo rekomandime terapeutike</span>';
 bar.insertAdjacentElement('afterend',quick);
 // Inline combobox panel keeps filters and scope tabs clickable at every viewport.
 quick.insertAdjacentElement('beforebegin',suggestions);
 const scope=document.createElement('div');scope.className='abx-smart-scopes';scope.id='abxSmartScopes';
 scope.innerHTML='<span>Fusha e kërkimit</span><div class="abx-smart-scope-switch" role="group" aria-label="Zgjidh fushën e kërkimit"><button type="button" aria-pressed="true" data-abx-scope-tab="all">Gjithçka</button><button type="button" aria-pressed="false" data-abx-scope-tab="substance">Substanca / ATC</button><button type="button" aria-pressed="false" data-abx-scope-tab="product">Produktet</button><button type="button" aria-pressed="false" data-abx-scope-tab="indication">Indikacionet</button></div><span class="abx-smart-scopes-note">Kërkimi nuk përcakton vetë indikacion terapeutik</span>';
 root.querySelector('.abx-patient').insertAdjacentElement('afterend',scope);
 root.dataset.searchScope='all';
 const chips=document.createElement('div');chips.id='abxActiveFilterChips';chips.className='abx-active-filters';chips.setAttribute('role','group');chips.setAttribute('aria-label','Filtrat aktivë');chips.hidden=true;quick.insertAdjacentElement('afterend',chips);
 const facetMap={group:['abxCatalogGroup','Grupi'],subgroup:['abxCatalogSubgroup','Nëngrupi'],indication:['abxCatalogIndication','Indikacioni'],route:['abxCatalogRoute','Rruga'],form:['abxCatalogForm','Forma'],population:['abxCatalogPopulation','Popullata']};
 const readState=()=>Object.fromEntries([...Object.entries(facetMap).map(([key,[id]])=>[key,$(id)?.value||'']),['allergies',[...root.querySelectorAll('[data-abx-allergy]:checked')].map(x=>x.value)],['search',search.value],['scope',root.dataset.searchScope||'all'],['selectedOnly',!!$('abxCatalogOnlySelected')?.checked]]);
 const raise=(el,type)=>el?.dispatchEvent(new Event(type,{bubbles:true}));
 let suggestionData=[],lastStamp='',lastFilters='',pending=false;
 const close=()=>{suggestionData=[];suggestions.hidden=true;suggestions.replaceChildren();search.setAttribute('aria-expanded','false');};
 function syncScope(){
  const active=root.dataset.searchScope||'all';
  scope.querySelectorAll('[data-abx-scope-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.abxScopeTab===active)));
 }
 function setScope(value,{focus=false}={}){
  const next=['all','substance','product','indication'].includes(value)?value:'all';
  if(root.dataset.searchScope!==next){root.dataset.searchScope=next;lastStamp='';syncScope();raise(search,'input');}
  if(focus)search.focus({preventScroll:true});
 }
 function choose(query){search.value=query;raise(search,'input');search.focus({preventScroll:true});close();}
 function chooseSuggestion(item){
  // A deliberate, unambiguous selection can fill a field. Free typing only searches.
  const id=item.kind==='Produkt'?'abxProductBrand':item.kind==='Indikacion në burim'?'abxCatalogIndication':'';
  const field=id&&$(id);
  const options=field?[...field.options].filter(o=>o.value&&!o.disabled&&o.label===item.value):[];
  if(options.length!==1)return choose(item.value);
  const value=options[0].value;
  search.value='';
  if(root.dataset.searchScope!=='all')setScope('all');else raise(search,'input');
  if(![...field.options].some(o=>o.value===value&&!o.disabled))return choose(item.value);
  field.value=value;
  raise(field,'change');
  close();
  if(!filter.hidden)$('abxFilterToggle').click();
  const target=id==='abxProductBrand'?$('abxSubstanceTrigger'):field;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'nearest'});
 }
 function show(){
  if(document.activeElement!==search||smart.fold(search.value).length<2){close();return;}
  const state=readState();if(state.selectedOnly){close();return;}
  suggestionData=smart.suggestions(all,state,[],core,6);
  if(!suggestionData.length){close();return;}
  suggestions.innerHTML=suggestionData.map((s,i)=>'<button type="button" role="option" aria-selected="false" data-abx-index="'+i+'"><span class="abx-smart-kind">'+escape(s.kind)+'</span><strong>'+escape(s.value)+'</strong><span aria-hidden="true">↗</span></button>').join('');
  suggestions.hidden=false;search.setAttribute('aria-expanded','true');
 }
 function highlightMatches(){
  const tokens=smart.queryWords(search.value).filter(x=>x.length>=3).slice(0,5);
  if(!tokens.length)return;
  const regex=new RegExp(tokens.join('|'),'gi'); // search tokens are normalized a-z0-9
  for(const parent of root.querySelectorAll('.abx-catalog-name,.abx-catalog-atc,.abx-catalog-summary')){
   const walker=document.createTreeWalker(parent,4),parts=[];
   while(walker.nextNode())parts.push(walker.currentNode);
   for(const node of parts){
    if(node.parentElement?.closest('.abx-smart-highlight'))continue;
    const source=node.nodeValue||'';regex.lastIndex=0;
    if(!regex.test(source))continue;
    regex.lastIndex=0;const fragment=document.createDocumentFragment();let end=0,match;
    while((match=regex.exec(source))){
     if(match.index>end)fragment.appendChild(document.createTextNode(source.slice(end,match.index)));
     const mark=document.createElement('mark');mark.className='abx-smart-highlight';mark.textContent=match[0];fragment.appendChild(mark);end=match.index+match[0].length;
    }
    if(end<source.length)fragment.appendChild(document.createTextNode(source.slice(end)));
    node.replaceWith(fragment);
   }
  }
 }
 function syncSearchControls(state){
  clear.hidden=!state.search;
  // Keep example suggestions out of the way once a clinician starts typing.
  quick.hidden=Boolean(state.search.trim());
  if(state.allergies.length||root.classList.contains('has-patient-context'))quick.hidden=true;
 }
 function update(){
  highlightMatches();
  const state=readState();syncSearchControls(state);
  const used=[];
  // The search, indication and patient controls remain visible outside the panel.
  for(const [key,[id,label]] of Object.entries(facetMap)){if(!state[key]||key==='population'||key==='indication')continue;const option=[...$(id).options].find(o=>o.value===state[key]);used.push({key,label:label+': '+(option?.textContent||state[key])});}
  if(state.selectedOnly)used.push({key:'selectedOnly',label:'Lista ime'});
  if(state.scope!=='all')used.push({key:'scope',label:'Kërkim: '+({'substance':'Substanca / ATC','product':'Produktet','indication':'Indikacionet'}[state.scope])});
  // Keep the same tap target and keyboard focus while results refresh.
  const filterKey=JSON.stringify(used);
  if(filterKey!==lastFilters){
   lastFilters=filterKey;
   chips.hidden=!used.length;
   chips.innerHTML=used.map(t=>'<button type="button" data-remove-filter="'+escape(t.key)+'" aria-label="Hiq '+escape(t.label)+'"><span>'+escape(t.label)+'</span><b aria-hidden="true">×</b></button>').join('')+(used.length>1?'<button type="button" class="abx-clear-everything" data-reset-all>Pastro filtrat</button>':'');
  }
  if(filter.hidden)return;
  const stamp=JSON.stringify(state);if(stamp===lastStamp)return;lastStamp=stamp;
  if(state.selectedOnly){for(const [id]of Object.values(facetMap))for(const opt of $(id).options){opt.disabled=false;opt.title='';}return;}
  for(const [key,[id]] of Object.entries(facetMap)){
   // Patient and indication options always remain selectable, independently
   // of the directory search. Only compute counts for the open filter panel.
   if(key==='indication'||key==='population')continue;
   const select=$(id);if(!select)continue;
   const values=[...select.options].filter(o=>o.value).map(o=>o.value);
   const counts=new Map(smart.optionCounts(all,state,[],core,key,values).map(o=>[o.value,o.count]));
   for(const opt of select.options){
    if(!opt.value)continue;
    const count=counts.get(opt.value)||0;
    opt.disabled=count===0&&state[key]!==opt.value;
    opt.title=count+' rezultate të mundshme';
   }
  }
 }
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;update();});}
 search.addEventListener('input',()=>{syncSearchControls(readState());schedule();show();});
 search.addEventListener('focus',show);
 search.addEventListener('keydown',event=>{
  if(event.key==='Escape'){close();return;}
  if(event.key==='ArrowDown'&&!suggestions.hidden){event.preventDefault();suggestions.querySelector('button')?.focus();}
  if(event.key==='Enter'&&!suggestions.hidden&&suggestionData[0]){
   event.preventDefault();
   if(suggestionData.length===1)chooseSuggestion(suggestionData[0]);
   else suggestions.querySelector('button')?.focus();
  }
 });
 suggestions.addEventListener('click',event=>{const btn=event.target.closest('[data-abx-index]');if(!btn)return;const item=suggestionData[Number(btn.dataset.abxIndex)];if(item)chooseSuggestion(item);});
 suggestions.addEventListener('keydown',event=>{
  if(event.key==='Escape'||event.key==='ArrowUp'&&event.target===suggestions.firstElementChild){event.preventDefault();search.focus();if(event.key==='Escape')close();}
  else if(event.key==='ArrowDown'){event.preventDefault();event.target.nextElementSibling?.focus();}
  else if(event.key==='ArrowUp'){event.preventDefault();event.target.previousElementSibling?.focus();}
 });
 clear.addEventListener('click',()=>choose(''));
 quick.addEventListener('click',event=>{const b=event.target.closest('[data-abx-example]');if(!b)return;setScope(b.dataset.abxScope||'all');choose(b.dataset.abxExample);});
 scope.addEventListener('click',event=>{const b=event.target.closest('[data-abx-scope-tab]');if(b)setScope(b.dataset.abxScopeTab,{focus:false});});
 chips.addEventListener('click',event=>{
  if(event.target.closest('[data-reset-all]')){$('abxCatalogReset')?.click();schedule();return;}
  const button=event.target.closest('[data-remove-filter]');if(!button)return;
  const key=button.dataset.removeFilter;
  if(key==='search'){choose('');return;}
  if(key==='scope'){setScope('all');return;}
  if(key==='selectedOnly'){const node=$('abxCatalogOnlySelected');node.checked=false;raise(node,'change');schedule();return;}
  const entry=facetMap[key];if(!entry)return;
  const node=$(entry[0]);node.value='';raise(node,'change');schedule();
 });
 workspace.addEventListener('change',schedule);
 root.addEventListener('abx:patient',()=>{close();schedule();});
 $('abxCatalogOnlySelected')?.addEventListener('change',schedule);
 $('abxCatalogReset')?.addEventListener('click',()=>{close();setScope('all');lastStamp='';schedule();});
 root.addEventListener('click',event=>{if(!wrap.contains(event.target)&&!suggestions.contains(event.target))close();});
 document.addEventListener('pointerdown',event=>{if(!root.contains(event.target))close();});
 document.addEventListener('keydown',event=>{
  if(root.querySelector('dialog[open]'))return;
  const tag=document.activeElement?.tagName;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'||event.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(tag)){
   event.preventDefault();search.focus();search.select();
  }
 });
 const observer=new MutationObserver(schedule);
 observer.observe(filter,{attributes:true,attributeFilter:['hidden']});
 observer.observe(resultCount,{childList:true,characterData:true,subtree:true});
 // Search the same grouped options as the native menu. A query never sets a diagnosis.
 function mountIndicationSearch(){
  const select=$('abxCatalogIndication'),trigger=$('abxFindIndication');
  const dialog=document.createElement('dialog');
  dialog.id='abxIndicationPicker';
  dialog.setAttribute('aria-labelledby','abxFindTitle');
  dialog.innerHTML='<header><div><h2 id="abxFindTitle">Kërko indikacionin</h2><span class="abx-sub-total" role="status"></span></div>'+
   '<button type="button" data-close aria-label="Mbyll kërkimin e indikacionit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>'+
   '<div class="abx-sub-search"><input type="search" autocomplete="off" autofocus aria-label="Emri i indikacionit ose sistemi" placeholder="P.sh. cistit, sytë…" aria-controls="abxDiagnosisList"></div>'+
   '<div id="abxDiagnosisList"></div>';
  root.append(dialog);
  const input=dialog.querySelector('input'),list=$('abxDiagnosisList'),count=dialog.querySelector('[role=status]');
  const groups=[...select.querySelectorAll('optgroup')].map(group=>({
   label:group.label,rows:[...group.children].map(option=>({option,terms:smart.fold(group.label+' '+option.label)}))
  }));
  function populate(){
   const words=smart.fold(input.value).split(' ');
   const content=document.createDocumentFragment();
   let size=0;
   for(const group of groups){
    const matches=group.rows.filter(row=>words.every(word=>row.terms.includes(word)));
    if(!matches.length)continue;
    const heading=document.createElement('h3');
    heading.textContent=group.label;
    content.append(heading);
    for(const {option} of matches){
     const button=document.createElement('button');
     button.type='button';
     button.dataset.diagnosis=option.value;
     button.textContent=option.label;
     if(option.selected)button.setAttribute('aria-current','true');
     content.append(button);
     size++;
    }
   }
   count.textContent=String(size);
   count.setAttribute('aria-label',size+(size===1?' indikacion':' indikacione'));
   list.replaceChildren(content);
   if(!size)list.textContent='Nuk u gjet indikacion. Provo një emër tjetër.';
   list.scrollTop=0;
  }
  trigger.hidden=false;
  trigger.addEventListener('click',()=>{close();populate();dialog.showModal();});
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{input.value='';list.replaceChildren();});
  root.addEventListener('abx:patient',()=>{if(dialog.open)dialog.close();});
  input.addEventListener('input',populate);
  list.addEventListener('click',event=>{
   const id=event.target.dataset.diagnosis;
   if(!id)return;
   dialog.close();
   if(id!==select.value){
    select.value=id;
    raise(select,'change');
   }
   select.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown',event=>{
   if(event.isComposing)return;
   if(event.key==='Enter'&&event.target===input){
    event.preventDefault();
    const buttons=list.querySelectorAll('button');
    if(buttons.length===1)buttons[0].click();
    else buttons[0]?.focus();
   }
   if(!['ArrowDown','ArrowUp'].includes(event.key))return;
   const controls=[input,...list.querySelectorAll('button')];
   const index=controls.indexOf(event.target);
   if(index<0)return;
   event.preventDefault();
   controls[index+(event.key==='ArrowDown'?1:-1)]?.focus();
  });
 }
 mountIndicationSearch();
 syncScope();update();
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();