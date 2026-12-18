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
 function query(value){
  const raw=String(value??'').trim();
  // Interpret "gr" only as the user's search shorthand. Registry fields
  // require an explicit metric unit. Keep free text separate from strength.
  const masses=[];
  const text=/\d\s*(?:mg|gr?)\s*[+/]|[+/]\s*\d/i.test(raw)?raw:raw.replace(/(^|\s)(\d+(?:[.,]\d+)?)\s*(mg|g|gr)(?=\s|$)/gi,
   (_,space,number,unit)=>{
    masses.push(milligrams(number.replace(',','.'),unit.toLowerCase()==='mg'?'mg':'g'));
    return space;
   }).trim();
  return {text,matches:masses.length?value=>{
   const available=describe(value).masses;
   return masses.every(mass=>available.includes(mass));
  }:null};
 }
 return Object.freeze({label,describe,query});
});
