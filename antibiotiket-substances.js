/* Presentation only. The patient filter owns the set of eligible AKPPM records. */
(function(root,factory){
 const common=typeof module==='object'&&module.exports;
 const api=common?factory(require('./antibiotiket-strength'),require('./antibiotiket-smart-search')):
  factory(root.DRX_ABX_STRENGTH,root.DRX_ANTIBIOTIC_SMART_SEARCH);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_SUBSTANCES=api;
})(typeof window==='object'?window:globalThis,function(units,smart){
 'use strict';
 const order=new Intl.Collator('sq',{sensitivity:'base',numeric:true});
 const compare=(a,b)=>Number(b.linked)-Number(a.linked)||order.compare(a.name,b.name);
 function add(rows,name,group,linked,key=name){
  if(!rows.has(key))rows.set(key,{name,choices:[],linked:false});
  const row=rows.get(key);
  const match=group.products.some(p=>linked.has(p.id));
  row.linked=row.linked||match;
  row.choices.push({name:group.brand,linked:match,group});
  return row;
 }
 function ordered(rows){
  const result=[...rows.values()].sort(compare);
  for(const row of result)row.choices.sort(compare);
  return result;
 }
 function organize(groups,linked,query,normalize){
  const fold=value=>normalize(value).replace(/[®™]/g,'');
  const registration=smart.registrationPrefix(query);
  const {text:rest,matches}=units.query(query);
  const ids=smart.exactLabel(query);
  const terms=ids||registration?[]:smart.queryWords(rest);
  const accepts=smart.ingredientFilter(terms,groups);
  const parents=new Map();
  for(const g of groups){
   if(accepts&&!accepts(g.item))continue;
   // Each search hit must come from a single eligible registration.
   const products=registration||ids||terms.length||matches?g.products.filter(p=>{
    if(registration)return p.registration?.startsWith(registration);
    if(ids)return ids.has(p.id);
    if(matches&&!matches(p.strength,g.item,p))return false;
    const text=smart.fold(fold([g.item.name,g.item.atc,g.brand,p.formLabel,units.label(p.strength)].join(' ')));
    const compactStrength=fold(p.strength).replace(/\s/g,'');
    return terms.every(t=>/^\d+$/.test(t)?text.split(' ').some(word=>word.match(/^\d+/)?.[0]===t):
     text.includes(t)||compactStrength.includes(t));
   }):g.products;
   if(products.length)add(parents,g.item.name,{...g,products},linked);
  }
  return ordered(parents);
 }
 // Partition only the current branch. Retain the exact source strings in each
 // leaf for the existing form, strength and package controls.
 function variants(choices,field,linked){
  const rows=new Map();
  for(const {group} of choices){
   const byValue=new Map();
   for(const p of group.products){
    const value=p[field];
    if(!byValue.has(value))byValue.set(value,[]);
    byValue.get(value).push(p);
   }
   for(const [value,products] of byValue){
    const info=field==='strength'?units.describe(value,group.item,products[0]):{text:value,key:value};
    const row=add(rows,info.text,{...group,products},linked,info.key);
    // Only a simple mass gets a two-unit heading. For a compound expression
    // keep a single heading, without inventing a total or a new ratio.
    if(row.name!==info.text&&/^\d+(?:\.\d+)? mg$/.test(info.key)){
     const grams=[row.name,info.text].find(name=>name.endsWith(' g'));
     if(grams)row.alias=grams;
     row.name=info.key;
    }
   }
  }
  return ordered(rows);
 }
 function mount({view,brand,form,strength,core,onChoose}){
  const trigger=view.querySelector('#abxSubstanceTrigger');
  const text=view.querySelector('#abxSubstanceText');
  const dialog=document.createElement('dialog');
  dialog.id='abxSubstancePicker';
  dialog.setAttribute('aria-labelledby','abxSubstanceTitle');
  dialog.innerHTML='<header><div><h2 id="abxSubstanceTitle">Substancat aktive</h2>'+
   '<span id="abxSubstanceCount" role="status"></span></div>'+
   '<button type="button" aria-label="Mbyll" data-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>'+
   '<div class="abx-sub-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'+
   '<input type="search" autocomplete="off" aria-label="Kërko substancë, formë, fortësi, produkt, ATC ose numër autorizimi" placeholder="Substanca, fortësia, autorizimi…" aria-controls="abxSubstanceList"></div>'+
   '<button type="button" id="abxOnlyLinked" aria-pressed="false" aria-controls="abxSubstanceList" hidden>Vetëm me referencë</button>'+
   '<div id="abxSubstanceList"></div>';
  view.append(dialog);
  const list=dialog.querySelector('#abxSubstanceList'),count=dialog.querySelector('#abxSubstanceCount');
  const search=dialog.querySelector('input'),dismiss=dialog.querySelector('[data-close]');
  let groups=[],linked=new Set(),states=new Map(),serial=0;
  const node=(tag,cls,content)=>{
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   if(content)el.textContent=content;
   return el;
  };
  function isSelected({group}){
   return group.id===brand.value&&group.products.some(p=>
    (!form.value||p.formLabel===form.value)&&(!strength.value||p.strength===strength.value));
  }
  function productButton(choice,exact=false){
   const g=choice.group,p=g.products[0];
   const button=node('button','abx-sub-option');
   button.type='button';
   const current=exact?view.querySelector('#abxProductPack').value===p.id:Boolean(form.value&&strength.value&&isSelected(choice));
   if(current)button.setAttribute('aria-current','true');
   const body=node('span','abx-sub-body');
   body.append(node('strong','',g.brand));
   const meta=node('span','abx-sub-meta',[p.formLabel,units.describe(p.strength,g.item,p).text,g.item.atc].join(' · '));
   if(g.products.length>1)meta.append(' · '+g.products.length+' paketime');
   const labels=new Set(g.products.map(product=>states.get(product.id)?.label).filter(Boolean));
   if(labels.size)meta.append(node('span',choice.linked?'abx-sub-reference':'abx-status-label',
    labels.size===1?[...labels][0]:'Kontrollo paketimin'));
   if(exact)meta.append(node('span','abx-sub-meta',[p.packaging,p.registration].filter(Boolean).join(' · ')));
   body.append(meta);
   const arrow=node('span','abx-sub-arrow',current?'✓':'›');
   arrow.setAttribute('aria-hidden','true');
   button.append(body,arrow);
   button.addEventListener('click',()=>{
    if(!list.contains(button)||!groups.some(group=>group.id===g.id&&group.products.includes(p)))return;
    close();
    if(!current)onChoose(g.id,exact?p:{formLabel:p.formLabel,strength:p.strength});
   });
   return button;
  }
  const levels=[
   {key:'parent',label:'Forma',next:'formLabel'},
   {key:'form',label:'Fortësia',next:'strength'},
   {key:'strength',label:'Produkti'}
  ];
  function branch(row,depth){
   const level=levels[depth];
   const section=node('section','abx-sub-group');
   const head=node('button','abx-sub-branch abx-sub-'+level.key);
   head.type='button';
   head.setAttribute('aria-expanded','false');
   const children=node('div','abx-sub-children');
   children.id='abxSubstanceOptions'+(++serial);
   children.hidden=true;
   head.setAttribute('aria-controls',children.id);
   const mark=node('span','abx-sub-chevron');
   mark.setAttribute('aria-hidden','true');
   const size=row.choices.length;
   const title=node('strong','',row.name);
   if(row.alias)title.append(' ',node('span','abx-sub-equivalent','('+row.alias+')'));
   const statuses=new Set(row.choices.flatMap(c=>c.group.products.map(p=>states.get(p.id)?.label)).filter(Boolean));
   const badge=statuses.size===1&&!row.linked?[...statuses][0]:size+(size===1?' produkt':' produkte');
   head.append(mark,title,node('span','abx-sub-total',badge));
   if(row.choices.some(isSelected))head.classList.add('is-selected');
   head.addEventListener('click',()=>{
    if(!children.hidden){collapse(head);return;}
    const choices=level.next?variants(row.choices,level.next,linked).map(r=>branch(r,depth+1)):
     row.choices.map(choice=>productButton(choice));
    children.replaceChildren(node('div','abx-sub-label',level.label),...choices);
    expand(head);
   });
   section.append(head,children);
   return section;
  }
  // Comparative monographs belong in the reference filter, but never in
  // the list of products that can supply a draft.
  const hasSource=p=>linked.has(p.id)||Boolean(states.get(p.id)?.facts);
  const onlyLinked=dialog.querySelector('#abxOnlyLinked');
  onlyLinked.addEventListener('click',()=>{
   onlyLinked.setAttribute('aria-pressed',String(onlyLinked.getAttribute('aria-pressed')!=='true'));
   populate();
  });
  function populate(){
   const source=onlyLinked.getAttribute('aria-pressed')==='true'?
    groups.map(g=>({...g,products:g.products.filter(hasSource)})).filter(g=>g.products.length):groups;
   const rows=organize(source,linked,search.value,core.normalize);
   const exactPack=onlyLinked.getAttribute('aria-pressed')==='true'||smart.registrationPrefix(search.value);
   count.textContent=String(rows.length);
   count.setAttribute('aria-label',rows.length+(rows.length===1?' substancë':' substanca'));
   const fragment=document.createDocumentFragment();
   for(const row of rows){
    if(!exactPack){
     fragment.append(branch(row,0));
     continue;
    }
    // A shortcut still identifies the exact registration, even for duplicate brand strengths.
    const section=node('section','abx-sub-group');
    section.append(node('h3','abx-sub-label',row.name));
    for(const choice of row.choices)for(const p of choice.group.products){
     section.append(productButton({...choice,group:{...choice.group,products:[p]}},true));
    }
    fragment.append(section);
   }
   if(!rows.length){
    const empty=node('div','abx-sub-empty','Nuk u gjet asnjë substancë.');
    const reset=node('button','','Pastro kërkimin');
    reset.type='button';
    reset.addEventListener('click',()=>{search.value='';populate();search.focus();});
    empty.append(reset);fragment.append(empty);
   }
   list.style.removeProperty('--pinned');
   list.replaceChildren(fragment);
   list.scrollTop=0;
  }
  function collapse(head){
   if(head.classList.contains('abx-sub-parent')){
    // Closing a pinned header should leave that substance within reach.
    const offset=head.parentElement.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(offset<0)list.scrollTop+=offset;
    list.style.removeProperty('--pinned');
   }
   head.setAttribute('aria-expanded','false');
   head.nextElementSibling.hidden=true;
   head.nextElementSibling.replaceChildren();
  }
  function expand(head){
   const siblings=head.parentElement.parentElement;
   const current=siblings.querySelector(':scope > .abx-sub-group > [aria-expanded="true"]');
   const top=head.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(current)collapse(current);
   const panel=head.nextElementSibling;
   panel.hidden=false;
   head.setAttribute('aria-expanded','true');
   if(head.classList.contains('abx-sub-parent'))list.style.setProperty('--pinned',head.offsetHeight+'px');
   const newTop=head.getBoundingClientRect().top-list.getBoundingClientRect().top;
   const space=Math.max(0,list.clientHeight-head.offsetHeight-Math.min(panel.offsetHeight+12,list.clientHeight*.55));
   list.scrollTop+=newTop-Math.max(0,Math.min(top,space));
  }
  function close(){
   if(dialog.open){dialog.close();trigger.focus({preventScroll:true});}
   trigger.setAttribute('aria-expanded','false');
   list.replaceChildren();search.value='';
  }
  function open(){
   if(trigger.disabled||dialog.open)return;
   onlyLinked.setAttribute('aria-pressed','false');
   search.value='';populate();
   // Let touch users browse immediately without raising the software keyboard.
   const touch=window.matchMedia('(pointer:coarse)').matches;
   search.autofocus=!touch;
   dismiss.autofocus=touch;
   dialog.showModal();
   trigger.setAttribute('aria-expanded','true');
  }
  function sync(nextGroups,nextLinked,selected,nextStates=new Map()){
   states=nextStates;
   onlyLinked.hidden=!nextLinked.size&&!nextGroups.some(g=>g.products.some(p=>nextStates.get(p.id)?.facts));
   if(onlyLinked.hidden)onlyLinked.setAttribute('aria-pressed','false');
   groups=nextGroups;linked=nextLinked;
   trigger.disabled=brand.disabled;
   text.textContent=selected?selected.item.name+' · '+selected.brand:
    groups.length?'Zgjidh substancën aktive':brand.options[0].textContent;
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
  dialog.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close();return;}
   const head=e.target.closest('.abx-sub-branch');
   if(e.key==='ArrowRight'&&head&&head.getAttribute('aria-expanded')==='false'){
    e.preventDefault();head.click();return;
   }
   if(e.key==='ArrowLeft'&&list.contains(e.target)){
    const parent=head?.getAttribute('aria-expanded')==='true'?head:
     e.target.closest('.abx-sub-children')?.previousElementSibling;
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
 return Object.freeze({organize,variants,mount});
});
