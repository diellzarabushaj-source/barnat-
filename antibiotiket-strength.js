/* Display and lookup keys only. Never replace a registered strength or a dose. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_STRENGTH=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 function label(value){
  return String(value??'').trim().replace(/\s+/g,' ').replace(/\s*([+/])\s*/g,'$1')
   .replace(/(^|\s)(\d+)\.\s*(mg|g)(?=\s|$)/gi,'$1$2 $3')
   .replace(/\/(\d+),(\d+)(?=\s*ml$)/i,'/$1.$2')
   .replace(/(\d+(?:\.\d+)?)\s*%/g,(_,n)=>decimal(n)+'%')
   .replace(/(\d)\s*(mg|ml|g|mcg|µg)\b/gi,(_,number,unit)=>number+' '+unit.toLowerCase());
 }
 // Shift decimal digits exactly, without rounding or binary floating point.
 function decimal(number,places=0){
  let [whole,frac='']=number.split('.');
  if(places){
   whole+=frac.padEnd(places,'0').slice(0,places);
   frac=frac.slice(places);
  }
  whole=whole.replace(/^0+(?=\d)/,'');
  frac=frac.replace(/0+$/,'');
  return whole+(frac?'.'+frac:'');
 }
 const milligrams=(number,unit)=>decimal(number,unit==='g'?3:0)+' mg';
 // Only these specific substance, form and percent labels have a known mass
 // basis. A percentage alone never implies mg/g or mg/ml in another context.
 const byWeight=new Map([
  ['Betamethasone + Gentamicin|Krem','0.1%+0.1%'],
  ['Betamethasone + Gentamicin|Pomadë','0.05%+0.1%'],
  ['Chloramphenicol|Pomadë okulare','1%'],
  ['Fusidic acid|Krem','2%'],
  ['Gentamicin|Krem','0.1%'],['Gentamicin|Pomadë','0.1%'],
  ['Metronidazole|Krem','1%'],['Mupirocin|Pomadë','2%'],
  ['Silver sulfadiazine|Krem','1%'],['Tetracycline|Pomadë okulare','1%']
 ]);
 function notation(value,item,product){
  let text=label(value);
  const percent=byWeight.get(item?.name+'|'+product?.formLabel);
  if(percent&&text.startsWith(percent)){
   const amounts=percent.split('+').map(x=>decimal(x.slice(0,-1),1)+' mg');
   if(text===percent)return (amounts.length===1?amounts[0]:'('+amounts.join('+')+')')+'/1 g';
   const note=text.slice(percent.length).match(/^ \((\d+(?:\.\d+)?) mg\/(?:1(?:\.0+)? )?g\)$/);
   if(note&&amounts.length===1&&decimal(note[1])+' mg'===amounts[0])return amounts[0]+'/1 g';
  }
  // For these combinations a slash separates the two component masses.
  // A trailing volume applies to the pair. A total without the split stays separate.
  if(item?.atc==='J01CR02'&&item.name==='Amoxicillin + Clavulanic acid'){
   text=text.replace(/^(\d+(?:\.\d+)? mg)\/(\d+(?:\.\d+)? mg)(?=$|\/(?:\d+(?:\.\d+)? )?ml$)/,'$1+$2');
  }
  if(item?.atc==='J01CR05'&&item.name==='Piperacillin + Tazobactam'&&/^(?:4 g\/0\.5 g|2 g\/0\.25 g)$/.test(text)){
   text=text.replace('/','+');
  }
  // TrePharm lists BACTRE in TMP + SMX order. Display this pair in the
  // catalog heading's SMX + TMP order. Never sort arbitrary ingredient amounts.
  if(item?.atc==='J01EE01'&&item.name==='Sulfamethoxazole + Trimethoprim'&&product?.formLabel==='Tabletë'){
   if(text==='160 mg+800 mg')return '800 mg+160 mg';
   if(text==='80 mg+400 mg')return '400 mg+80 mg';
  }
  // Collapse repeated denominators only when both are exactly one identical unit.
  const repeated=text.match(/^(\d+(?:\.\d+)? mg)\/(?:1 )?(g|ml)\+(\d+(?:\.\d+)? mg)\/(?:1 )?\2$/);
  if(repeated)return '('+repeated[1]+'+'+repeated[3]+')/1 '+repeated[2];
  return text.replace(/^([^/]+)\/(ml|g)$/,'$1/1 $2')
   .replace(/^(\d+(?:\.\d+)? mg\+\d+(?:\.\d+)? mg)(\/\d+(?:\.\d+)? (?:ml|g))$/,'($1)$2');
 }
 function describe(value,item,product){
  const text=notation(value,item,product);
  const literal={text,key:text,masses:[]};
  // Preserve the denominator and component order. Never sum ingredients,
  // simplify ratios, or interpret any remaining mixed or ambiguous units.
  const parts=text.match(/^([^/]+)(\/(?:\d+(?:\.\d+)? (?:ml|g)|vial))?$/i);
  if(!parts)return literal;
  const [,numerator,suffix='']=parts;
  const wrapped=numerator.startsWith('(')&&numerator.endsWith(')');
  const masses=[];
  for(const piece of (wrapped?numerator.slice(1,-1):numerator).split('+')){
   const match=piece.match(/^(\d+(?:\.\d+)?) (mg|g)$/);
   if(!match)return literal;
   masses.push(milligrams(match[1],match[2]));
  }
  const body=masses.join('+');
  const key=(wrapped?'('+body+')':body)+suffix.toLowerCase();
  return {text,key,masses};
 }
 // A concentration is a single search constraint. Its numbers cannot be
 // satisfied by an ATC code, a brand, or another package of the substance.
 const number='\\d+(?:\\.\\d+)?';
 const amount=number+'(?:mg|g|mcg|µg|iu|%)';
 const sequence=amount+'(?:[+/]'+amount+')*';
 const denominator='(?:/(?:(?:'+number+')?(?:ml|g)|vial))?';
 const perUnit=number+'mg/(?:1)?(?:ml|g)';
 const repeatedPair=perUnit+'\\+'+perUnit;
 const expression=new RegExp('(^|\\s)('+repeatedPair+'|\\('+sequence+'\\)'+denominator+'|'+sequence+denominator+')(?=\\s|$)','gi');
 const pairInMg=new RegExp('(^|[\\s(])('+number+')([+/])('+number+'mg)(?=$|[\\s)/])','gi');
 const volume=new RegExp('(^|\\s)('+number+')ml(?=\\s|$)','gi');
 function compact(value){
  return label(value).toLowerCase().replace(/(\d)\s+(mg|ml|g|mcg|µg|iu\b|%)/g,'$1$2');
 }
 function searchKey(value){
  // /ml and /1 ml specify the same denominator. Never rescale a ratio,
  // reorder components, or treat a mass denominator as an ingredient.
  const text=value.replace(/^\(([^()]+)\)(?=\/|$)/,'$1')
   .replace(/\/(\d+(?:\.\d+)?)(ml|g)$/,(_,n,unit)=>'/'+decimal(n)+unit)
   .replace(/\/1(ml|g)$/,'/$1');
  const split=text.indexOf('/');
  const body=split<0?text:text.slice(0,split);
  const suffix=split<0?'':text.slice(split);
  const parts=body.split('+').map(part=>{
   const mass=part.match(/^(\d+(?:\.\d+)?)(mg|g)$/);
   if(mass)return milligrams(mass[1],mass[2]);
   return part.match(/^\d+(?:\.\d+)?%(?= \()/)?.[0]||part;
  });
  return {parts,key:parts.join('+')+suffix};
 }
 function query(value){
  const raw=String(value??'').trim();
  if(!/\d/.test(raw))return {text:raw,matches:null};
  // "gr" is a typing shortcut only. Never reinterpret an ambiguous source unit.
  const literal={text:'',matches:(strength,item,product)=>{
   if(compact(strength)===compact(raw))return true;
   // Only collapse annotated weight-percent labels when the annotation agrees.
   return /^\d+(?:\.\d+)?\s*%\s*\(/.test(raw)&&notation(strength,item,product)===notation(raw,item,product);
  }};
  // Accept the spaced IU notation used in signatures, and "500/125 mg"
  // as a search for two component masses. Do not infer a missing unit
  // from an unlabelled pair or alter the registered strength.
  const input=compact(raw.replace(/(\d)\s*gr\b/gi,'$1g').replace(/(\d),(?=\d)/g,'$1.')
   .replace(/(^|\s)([1-9]\d{0,2}(?:\s+\d{3})+)\s*iu\b/gi,(_,space,n)=>space+n.replace(/\s/g,'')+'IU'))
   .replace(pairInMg,'$1$2mg$3$4');
  // Keep annotated, mixed-unit and nonstandard registry labels searchable
  // verbatim. Do not extract an isolated number from inside a label.
  if(/^\d.* \(.+\)$|^\(\d.*\)\s*(?:%|mg)\s*(?:w\/[wv]|\/sup)$|^\d+\.(?:mg|g)$|^\d+million\b/.test(input))return literal;
  const constraints=[],volumes=[];
  const text=input.replace(expression,(_,space,term)=>{
   const {key}=searchKey(term);
   constraints.push({key,term,exact:/[+/]/.test(term)});
   return space;
  }).replace(volume,(_,space,n)=>{
   // A separate volume must match the actual denominator, never part
   // of another number (e.g. 5 ml inside 3.5 ml) or a numerator in mg.
   const value=decimal(n);
   volumes.push('/'+(value==='1'?'':value)+'ml');
   return space;
  }).trim();
  // A malformed or unfinished strength must not fall back to fuzzy word hits.
  if(/\d(?:mg|g|mcg|µg|iu)\b|\d%|(?:^|\s)\d+(?:\.\d+)?\s*[+/]\d/i.test(text))return literal;
  if(!constraints.length&&!volumes.length)return {text:raw,matches:null};
  const seen=new Map();
  function lookup(value){
   if(!seen.has(value))seen.set(value,searchKey(compact(value)));
   return seen.get(value);
  }
  return {text,matches:(value,item,product)=>{
   const candidate=lookup(value);
   if(!volumes.every(suffix=>candidate.key.endsWith(suffix)))return false;
   return constraints.every(c=>{
    if(c.exact?candidate.key===c.key:candidate.parts.includes(c.key))return true;
    // The same notation rules must apply on both sides, in this product's
    // context only. Never cache contextual keys by raw label alone.
    const canonical=v=>lookup(notation(v,item,product));
    const normalized=canonical(value);
    if(!c.exact&&normalized.parts.includes(c.key))return true;
    if(!c.exact&&!c.term.includes('%'))return false;
    return canonical(c.term).key===normalized.key;
   });
  }};
 }
 return Object.freeze({label,describe,query});
});
