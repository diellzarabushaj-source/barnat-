/* Presentation only. The patient filter owns the set of eligible AKPPM records. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_SUBSTANCES=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 const order=new Intl.Collator('sq',{sensitivity:'base',numeric:true});
 const compare=(a,b)=>Number(b.linked)-Number(a.linked)||order.compare(a.name,b.name);
 function organize(groups,linked,query,normalize){
  const fold=value=>normalize(value).replace(/[®™]/g,'');
  const terms=fold(query).split(/\s+/).filter(Boolean);
  const parents=new Map();
  for(const g of groups){
   // Merge identical display names only. Preserve every composition/ATC/brand id.
   const name=g.item.name;
   const text=fold([name,g.item.atc,g.brand].join(' '));
   if(!terms.every(t=>text.includes(t)))continue;
   if(!parents.has(name))parents.set(name,{name,choices:[],linked:false});
   const parent=parents.get(name);
   const match=g.products.some(p=>linked.has(p.id));
   parent.linked=parent.linked||match;
   parent.choices.push({name:g.brand,linked:match,group:g});
  }
  const rows=[...parents.values()].sort(compare);
  for(const row of rows)row.choices.sort(compare);
  return rows;
 }
 function mount({view,brand,core}){
  const trigger=view.querySelector('#abxSubstanceTrigger');
  const text=view.querySelector('#abxSubstanceText');
  const dialog=document.createElement('dialog');
  dialog.id='abxSubstancePicker';
  dialog.setAttribute('aria-labelledby','abxSubstanceTitle');
  dialog.innerHTML='<header><div><h2 id="abxSubstanceTitle">Substancat aktive</h2>'+
   '<span id="abxSubstanceCount" role="status"></span></div>'+
   '<button type="button" aria-label="Mbyll" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>'+
   '<div class="abx-sub-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'+
   '<input type="search" autocomplete="off" aria-label="Kërko substancë, produkt ose kod ATC" placeholder="Substanca, produkti ose ATC…" aria-controls="abxSubstanceList"></div>'+
   '<div id="abxSubstanceList"></div>';
  view.append(dialog);
  const list=dialog.querySelector('#abxSubstanceList'),count=dialog.querySelector('#abxSubstanceCount');
  const search=dialog.querySelector('input'),dismiss=dialog.querySelector('[data-close]');
  let groups=[],linked=new Set(),rows=[];
  const node=(tag,cls,content)=>{
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   if(content)el.textContent=content;
   return el;
  };
  function productButton(choice){
   const g=choice.group;
   const button=node('button','abx-sub-option');
   button.type='button';
   button.dataset.brandId=g.id;
   if(brand.value===g.id)button.setAttribute('aria-current','true');
   const body=node('span','abx-sub-body');
   body.append(node('strong','',g.brand));
   const seen=new Set();
   for(const p of g.products){
    const label=[p.formLabel,p.strength].filter(Boolean).join(' · ');
    if(seen.has(label))continue;
    seen.add(label);
    const meta=node('span','abx-sub-meta',label);
    if(g.products.some(v=>v.formLabel===p.formLabel&&v.strength===p.strength&&linked.has(v.id)))
     meta.append(node('span','abx-sub-reference','Me referencë'));
    body.append(meta);
   }
   const side=node('span','abx-sub-atc',g.item.atc);
   const arrow=node('span','abx-sub-arrow',brand.value===g.id?'✓':'›');
   arrow.setAttribute('aria-hidden','true');
   button.append(body,side,arrow);
   return button;
  }
  function populate(){
   rows=organize(groups,linked,search.value,core.normalize);
   count.textContent=String(rows.length);
   count.setAttribute('aria-label',rows.length+(rows.length===1?' substancë':' substanca'));
   const fragment=document.createDocumentFragment();
   rows.forEach((row,index)=>{
    const section=node('section','abx-sub-group');
    const head=node('button','abx-sub-parent');
    head.type='button';
    head.dataset.substance=String(index);
    head.setAttribute('aria-expanded','false');
    const children=node('div','abx-sub-children');
    children.id='abxSubstanceOptions'+index;
    children.hidden=true;
    head.setAttribute('aria-controls',children.id);
    const size=row.choices.length;
    const mark=node('span','abx-sub-chevron');
    mark.setAttribute('aria-hidden','true');
    head.append(mark,node('strong','',row.name),node('span','abx-sub-total',size+(size===1?' produkt':' produkte')));
    if(row.choices.some(c=>c.group.id===brand.value))head.classList.add('is-selected');
    section.append(head,children);
    fragment.append(section);
   });
   if(!rows.length){
    const empty=node('div','abx-sub-empty','Nuk u gjet asnjë substancë.');
    const reset=node('button','','Pastro kërkimin');
    reset.type='button';
    reset.addEventListener('click',()=>{search.value='';populate();search.focus();});
    empty.append(reset);fragment.append(empty);
   }
   list.replaceChildren(fragment);
   list.scrollTop=0;
  }
  function collapse(head){
   head.setAttribute('aria-expanded','false');
   head.nextElementSibling.hidden=true;
   head.nextElementSibling.replaceChildren();
  }
  function expand(head){
   const current=list.querySelector('[aria-expanded="true"]');
   if(current===head){collapse(head);return;}
   const top=head.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(current)collapse(current);
   const panel=head.nextElementSibling;
   panel.replaceChildren(...rows[Number(head.dataset.substance)].choices.map(productButton));
   panel.hidden=false;
   head.setAttribute('aria-expanded','true');
   const newTop=head.getBoundingClientRect().top-list.getBoundingClientRect().top;
   const space=Math.max(0,list.clientHeight-head.offsetHeight-Math.min(panel.offsetHeight,150));
   list.scrollTop+=newTop-Math.max(0,Math.min(top,space));
  }
  function close(){
   if(dialog.open){dialog.close();trigger.focus({preventScroll:true});}
   trigger.setAttribute('aria-expanded','false');
   list.replaceChildren();rows=[];search.value='';
  }
  function open(){
   if(trigger.disabled||dialog.open)return;
   search.value='';populate();
   // Let touch users browse immediately without raising the software keyboard.
   const touch=window.matchMedia('(pointer:coarse)').matches;
   search.autofocus=!touch;
   dismiss.autofocus=touch;
   dialog.showModal();
   trigger.setAttribute('aria-expanded','true');
  }
  function sync(nextGroups,nextLinked,selected){
   groups=nextGroups;linked=nextLinked;
   trigger.disabled=brand.disabled;
   text.textContent=selected?selected.item.name+' · '+selected.brand:
    groups.length?'Zgjidh substancën aktive':'Pa produkt të përputhshëm';
   trigger.title=text.textContent;
   if(dialog.open){
    if(brand.disabled)close();
    else populate();
   }
  }
  trigger.addEventListener('click',open);
  trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();open();}});
  dismiss.addEventListener('click',close);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  search.addEventListener('input',populate);
  list.addEventListener('click',e=>{
   const head=e.target.closest('[data-substance]');
   if(head){expand(head);return;}
   const option=e.target.closest('[data-brand-id]');
   if(!option)return;
   const id=option.dataset.brandId;
   if(!groups.some(group=>group.id===id))return;
   close();
   if(brand.value===id)return;
   brand.value=id;
   brand.dispatchEvent(new Event('change',{bubbles:true}));
  });
  dialog.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close();return;}
   const head=e.target.closest('[data-substance]');
   if(e.key==='ArrowRight'&&head&&head.getAttribute('aria-expanded')==='false'){
    e.preventDefault();expand(head);return;
   }
   if(e.key==='ArrowLeft'&&list.contains(e.target)){
    const parent=e.target.closest('.abx-sub-group')?.querySelector('[aria-expanded="true"]');
    if(parent){e.preventDefault();collapse(parent);parent.focus();}
    return;
   }
   if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
   const options=[search,...list.querySelectorAll('button')],index=options.indexOf(e.target);
   if(index<0)return;
   e.preventDefault();
   options[index+(e.key==='ArrowDown'?1:-1)]?.focus();
  });
  return {sync,close};
 }
 return Object.freeze({organize,mount});
});
