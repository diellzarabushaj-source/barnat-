/* Display and lookup keys only. Never replace a registered strength or a dose. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.DRX_ABX_STRENGTH=api;
})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 function label(value){
  return String(value??'').trim().replace(/\s+/g,' ').replace(/\s*([+/])\s*/g,'$1')
   .replace(/(\d)\s*(mg|ml|g|mcg|µg)\b/gi,(_,number,unit)=>number+' '+unit.toLowerCase());
 }
 // Shift decimal digits exactly, without rounding or binary floating point.
 function milligrams(number,unit){
  let [whole,frac='']=number.split('.');
  if(unit==='g'){
   whole+=frac.padEnd(3,'0').slice(0,3);
   frac=frac.slice(3);
  }
  whole=whole.replace(/^0+(?=\d)/,'');
  frac=frac.replace(/0+$/,'');
  return whole+(frac?'.'+frac:'')+' mg';
 }
 function describe(value){
  const text=label(value);
  const literal={text,key:text,masses:[]};
  // Preserve the denominator and component order. Never sum ingredients,
  // simplify ratios, or interpret percent, IU, mixed or ambiguous units.
  const parts=text.match(/^([^/]+)(\/(?:\d+(?:\.\d+)? ml|ml|vial))?$/i);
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
 const expression=new RegExp('(^|\\s)(\\('+sequence+'\\)'+denominator+'|'+sequence+denominator+')(?=\\s|$)','gi');
 function compact(value){
  return label(value).toLowerCase().replace(/(\d)\s+(mg|ml|g|mcg|µg|iu\b|%)/g,'$1$2');
 }
 function searchKey(value){
  // /ml and /1 ml specify the same denominator. Never rescale a ratio,
  // reorder components, or treat a mass denominator as an ingredient.
  const text=value.replace(/^\(([^()]+)\)(?=\/|$)/,'$1').replace(/\/1(ml|g)$/,'/$1');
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
  const literal={text:'',matches:strength=>compact(strength)===compact(raw)};
  const input=compact(raw.replace(/(\d)\s*gr\b/gi,'$1g').replace(/(\d),(?=\d)/g,'$1.'));
  // Keep annotated, mixed-unit and nonstandard registry labels searchable
  // verbatim. Do not extract an isolated number from inside a label.
  if(/^\d.* \(.+\)$|^\(\d.*\)\s*(?:%|mg)\s*(?:w\/[wv]|\/sup)$|^\d+\.(?:mg|g)$|^\d+million\b/.test(input))return literal;
  const constraints=[];
  const text=input.replace(expression,(_,space,term)=>{
   const {key}=searchKey(term);
   constraints.push({key,exact:/[+/]/.test(term)});
   return space;
  }).trim();
  // A malformed or unfinished strength must not fall back to fuzzy word hits.
  if(/\d(?:mg|g|mcg|µg|iu)\b|\d%|(?:^|\s)\d+(?:\.\d+)?\s*[+/]\d/i.test(text))return literal;
  if(!constraints.length)return {text:raw,matches:null};
  const seen=new Map();
  return {text,matches:value=>{
   if(!seen.has(value))seen.set(value,searchKey(compact(value)));
   const candidate=seen.get(value);
   return constraints.every(c=>c.exact?candidate.key===c.key:candidate.parts.includes(c.key));
  }};
 }
 return Object.freeze({label,describe,query});
});
