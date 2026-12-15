'use strict';

// Restrict already verified oral options only. Never enable a product or change
// the original audit. See docs/pediatric-calculator-safety-20261215.md.
const {policy} = require('./pediatric-workflow.js');
const version = 'oral-limits-20261215-v1';
const msf = 'https://medicalguidelines.msf.org/en/viewport/EssDr/english/';
const reviews = {
  Paracetamol:{
    fingerprint:'34f3bff296abdde984ac59e1e93bf18f23b56795476ba217c5683a957cbc34d0',
    url:msf+'paracetamol-acetaminophen-oral-16684400.html',
    warning:'Mblidh paracetamolin nga të gjitha produktet dhe rrugët e dhënies brenda 24 orëve.',
    groups:{'0':{maxPerDose:1000,maxPerDay:4000}},
  },
  Ibuprofen:{
    fingerprint:'d8fc08155a729ae029555765f382c0fcbad6e275961256f130132fb38851665c',
    url:msf+'ibuprofen-oral-16683877.html',
    warning:'Mos përdor në dehidratim të rëndë, insuficiencë renale, gjakderdhje gastrointestinale ose ethe hemorragjike/dengue.',
    groups:{
      '0,2':{minKg:5,maxPerDose:400,maxPerDay:1200,maxDailyPerKg:30,dosesPerDay:3},
      '1,3':{minKg:5,maxPerDose:300,maxPerDay:1200,maxDailyPerKg:30,dosesPerDay:4},
    },
  },
  Amoxicillin:{
    fingerprint:'b1004c2f66d4a6f75e4bd6d38264e2f025723bebbee2c5a399246d5d7eb915d1',
    url:msf+'amoxicillin-oral-16685094.html',
    groups:{'0':{},'1':{}},
  },
};

function restrictRule(rule, limits) {
  const restricted={...rule};
  for (const key of ['maxPerDose','maxPerDay','maxDailyPerKg']) {
    if (limits[key]) restricted[key]=Math.min(rule[key] ?? Infinity, limits[key]);
  }
  if (limits.minKg) {
    restricted.minKg=Math.max(rule.minKg ?? 0, limits.minKg);
    if (restricted.minKg===limits.minKg) restricted.minKgInclusive=false;
  }
  if (limits.dosesPerDay) restricted.dosesPerDay=limits.dosesPerDay;
  return restricted;
}

function applyOralReviews(drugs) {
  for (const [name, review] of Object.entries(reviews)) {
    const audit=drugs[name];
    if (!audit?.workflowSourceVerified || audit.calculator?.disabled) continue;
    const options=audit.calculator.options.map(option=>{
      if (option.route!=='oral' || option.marketRouteVersion) return option;
      const limits=review.groups[option.sourceOptionIndexes?.join(',')];
      if (!limits || policy.drugs[name].sourceOptionsSha256!==review.fingerprint ||
          !option.rules?.every(rule=>rule.unit==='mg' && rule.period==='dose')) return null;
      const confirmation=review.warning
        ? 'Kam verifikuar produktin për këtë moshë e peshë dhe dozat e marra në 24 orët e fundit.'
        : '';
      return {...option,sourceUrl:review.url,marketWarning:review.warning,
        safetyConfirmation:option.safetyConfirmation?.includes(confirmation)
          ? option.safetyConfirmation : [option.safetyConfirmation,confirmation].filter(Boolean).join(' '),
        requireInfantDays:name==='Paracetamol',
        rules:option.rules.map(rule=>restrictRule(rule,limits)),
        ...(name==='Ibuprofen'?{eligibilitySq:'Mbi 3 muaj dhe mbi 5 kg. Kontrollo kufijtë e produktit.'}:{})};
    }).filter(Boolean);
    const sources=audit.sources.map(source=>source.authority==='MSF' && source.title===name+' oral'
      ? {...source,url:review.url} : source);
    if (name==='Ibuprofen') {
      const url='https://www.nhs.uk/medicines/ibuprofen-for-children/';
      if (!sources.some(source=>source.url===url)) sources.push({authority:'NHS',title:'Kufizimet sipas peshës dhe moshës',url});
    }
    const updated={...audit,sources,calculator:{...audit.calculator,options}};
    if (name==='Ibuprofen' && audit.warningsSq) {
      updated.warningsSq=audit.warningsSq.map(text=>text.includes('dozën e katërt')
        ? 'Kur jepen katër doza të barabarta, kufiri ditor ndahet në katër për të kufizuar secilën dozë.'
        : text);
    }
    drugs[name]=updated;
  }
}

module.exports={applyOralReviews,version};
