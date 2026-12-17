/* DRx Antibiotikët — presentation-only layout orchestration; never computes clinical recommendations. */
(()=>{
'use strict';
function init(){
 const root=document.getElementById('antibioticsCatalog');
 if(!root||root.dataset.finishReady)return;
 const scope=root.querySelector('#abxSmartScopes');
 const route=root.querySelector('.abx-shortcuts');
 const workspace=root.querySelector('.abx-catalog-workspace');
 const filter=root.querySelector('#abxFilterPanel');
 const heading=root.querySelector('.abx-catalog-heading');
 const search=root.querySelector('#abxCatalogSearch');
 if(!scope||!route||!workspace||!filter||!heading||!search)return;
 const rail=document.createElement('div');
 rail.className='abx-discovery-rail';
 rail.setAttribute('role','group');
 rail.setAttribute('aria-label','Filtra të shpejtë për kërkimin klinik');
 workspace.insertBefore(filter,root.querySelector('.abx-patient'));
 rail.append(scope,route);
 const facetHeading=document.createElement('div');
 facetHeading.className='abx-facet-heading';
 const title=document.createElement('strong');
 title.textContent='Filtrat e kërkimit';
 const done=document.createElement('button');
 done.type='button';
 done.dataset.closeFilters='';
 done.textContent='Mbyll';
 facetHeading.append(title,done);
 filter.prepend(rail);
 filter.prepend(facetHeading);
 filter.querySelector('.abx-filter-foot').append(Object.assign(document.createElement('button'),{
  type:'button',className:'abx-apply-filters',textContent:'Shih rezultatet'
 }));
 filter.querySelector('.abx-apply-filters').dataset.closeFilters='';
 // Leave the editorial header and both source-derived metrics untouched.
 const small=window.matchMedia('(max-width:540px)');
 const updatePrompt=()=>{search.placeholder=small.matches?'Kërko bar…':'Kërko bar, substancë, ATC ose indikacion…';};
 small.addEventListener('change',updatePrompt);
 updatePrompt();
 route.querySelector('.abx-shortcuts-label').textContent='Rrugët e shpeshta';
 // Respect the operating system in the existing search shortcut hint.
 const key=root.querySelector('.abx-smart-shortcut');
 if(key)key.textContent=/Mac|iPhone|iPad/.test(navigator.platform||'')?'⌘ K':'Ctrl K';

 // The directory holds 135 substances: offer a nonintrusive return to search
 // only after the clinician has scrolled down, with keyboard and reduced-motion support.
 const back=document.createElement('button');
 back.type='button';
 back.className='abx-back-to-search';
 back.setAttribute('aria-label','Kthehu te kërkimi i antibiotikëve');
 back.innerHTML='<span aria-hidden="true">↑</span><span>Kthehu te kërkimi</span>';
 back.hidden=true;
 root.appendChild(back);
 const motionReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const onScroll=()=>{
  if(!back.isConnected)return;
  const top=search.getBoundingClientRect().top;
  // Keep the floating button clear of dose references and patient actions.
  back.hidden=top>-420||workspace.getBoundingClientRect().bottom>0;
 };
 back.addEventListener('click',()=>{
  search.scrollIntoView({behavior:motionReduced.matches?'auto':'smooth',block:'center'});
  if(window.matchMedia('(pointer: fine)').matches)search.focus({preventScroll:true});
 });
 window.addEventListener('scroll',onScroll,{passive:true});
 if(window.ResizeObserver)new ResizeObserver(onScroll).observe(workspace);
 onScroll();
 root.dataset.finishReady='true';
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
})();