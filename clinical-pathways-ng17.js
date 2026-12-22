/* Adult E10. Reference material only. No patient data, dose calculator or Rx. */
(function (root, build) {
  const graph = build();
  if (typeof module === 'object') module.exports = graph;
  else {
    root.DRxPathwayData.pathways.ng17 = graph;
    root.DRxSheets.ng17 = graph.sheet;
  }
})(globalThis, () => {
  'use strict';
  const base = 'https://www.nice.org.uk/guidance/ng17/chapter/Recommendations';
  const nice = ref => base+'#ng17-'+ref.replaceAll('.','_');
  const smpc = id => 'https://www.medicines.org.uk/emc/product/'+id+'/smpc';
  const foot = 'https://www.nice.org.uk/guidance/ng19/chapter/Recommendations#ng19-';
  const links = {
    'NHS · Diagnoza':'https://www.nhs.uk/conditions/type-1-diabetes/symptoms/',
    'NHS · Hipoglikemia':'https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/',
    'NHS · DKA':'https://www.nhs.uk/conditions/diabetic-ketoacidosis/',
    'NG17 · Ndryshimet':'https://www.nice.org.uk/guidance/ng17/chapter/update-information',
    'NG19 · 1.3.3':foot+'1_3_3', 'NG19 · 1.4.1':foot+'1_4_1', 'NG19 · 1.4.2':foot+'1_4_2',
    'SmPC · Semglee':smpc(100785), 'SmPC · NovoRapid':smpc(7920), 'SmPC · GlucaGen':smpc(1289)
  };
  const insulin = {
    renal:'Nevoja për insulinë mund të ulet. Intensifiko monitorimin dhe përshtat dozën individualisht.',
    hepatic:'Nevoja për insulinë mund të ulet. Rivlerëso glikeminë dhe dozën.',
    interactions:'Kortikosteroidet mund të rrisin nevojën për insulinë. Beta-bllokuesit mund të maskojnë hipoglikeminë. Alkooli mund ta ndryshojë efektin.',
    monitor:'Glikemia, episodet e hipoglikemisë, vendet dhe teknika e injektimit. Verifiko emrin, përqendrimin dhe pajisjen para çdo doze.',
    max:'Nuk ka maksimum universal në ditë. Kufiri mekanik i penës nuk përcakton dozën klinike.',
    duration:'Trajtim i vazhdueshëm me rishikim individual.'
  };
  // This is a total daily insulin requirement, never a dose of a particular pen or meal.
  const total = 'SmPC e NovoRapid përshkruan një nevojë të zakonshme totale prej 0,5–1,0 njësi/kg/ditë për të gjitha insulinat së bashku. Kjo nuk është dozë fillestare, dozë për një injeksion ose kufi maksimal.';
  const meds = {
    A10AE04:{
      ...insulin, atc:'A10AE04', name:'Insulinë glargine', source:'Semglee · SmPC UK §§4.1–4.5, 5.1',
      url:smpc(100785), date:'2025-03-20', form:'Semglee · 100 njësi/mL · penë e parambushur 3 mL',
      indication:'Shembull i insulinës bazale për të rritur me diabet tip 1, bashkë me insulinë për vaktet.',
      start:'Doza dhe orari caktohen individualisht. Mos e zëvendëso drejtpërdrejt me glarginë 300 njësi/mL.',
      frequency:'Një injeksion nënlëkuror çdo ditë në të njëjtën orë.',
      contra:'Mbindjeshmëri ndaj përbërësve. Mos e përziej ose hollo. Nuk përdoret për trajtimin akut të ketoacidozës.',
      pediatric:'SmPC përfshin moshën ≥2 vjeç. Dozimi pediatrik kërkon protokoll të veçantë.',
      example:{amount:'Dozë individuale',schedule:'1 herë në ditë',note:'Semglee 100 njësi/mL, nën lëkurë në të njëjtën orë. Mos e ndërprit bazalen kur nuk ha.'}
    },
    A10AB05:{
      ...insulin, atc:'A10AB05', name:'Insulinë aspart', source:'NovoRapid FlexPen · SmPC UK §§4.1–4.5, 5.1',
      url:smpc(7920), date:'2021-01-01', form:'NovoRapid FlexPen · 100 njësi/mL · penë e parambushur 3 mL',
      indication:'Shembull i analogut me veprim të shpejtë për vaktet në skemën bazal–bolus.',
      start:'Doza për vaktin është individuale. '+total,
      frequency:'Nën lëkurë zakonisht menjëherë para vaktit. NICE nuk këshillon përdorim rutinë pas vaktit.',
      contra:'Mbindjeshmëri ndaj përbërësve. Mos e injekto në hipoglikemi të pranishme ose të dyshuar. FlexPen nuk përdoret në pompë.',
      pediatric:'SmPC përfshin moshën ≥1 vjeç. Dozimi pediatrik kërkon protokoll të veçantë.',
      example:{amount:'Dozë për vaktin',schedule:'Para vakteve',note:'NovoRapid FlexPen 100 njësi/mL. Përshtate me karbohidratet dhe glikeminë sipas planit individual. Mos e jep në hipoglikemi.'}
    },
    H04AA01:{
      atc:'H04AA01', name:'Glukagon', source:'GlucaGen HypoKit · SmPC UK §§4.1–4.5, 5.1',
      url:smpc(1289), date:'2023-01-11', form:'GlucaGen HypoKit · 1 mg/mL pas përgatitjes',
      indication:'Vetëm për hipoglikemi të rëndë te të rriturit që marrin insulinë dhe nuk gëlltisin dot në mënyrë të sigurt.',
      start:'1 mg në muskul nga person i trajnuar, sipas NG17. SmPC lejon edhe rrugën nënlëkurore.',
      max:'Në mungesë përgjigjeje brenda 10 minutave nevojitet glukozë intravenoze nga personeli i kualifikuar.',
      frequency:'Një dozë urgjente. Kontrollo përgjigjen pas 10 minutash.',
      duration:'Për episodin akut. Jep karbohidrate sapo gëlltitja të jetë e sigurt dhe mbikëqyr për rikthim.',
      renal:'SmPC lejon përdorimin në dëmtim renal.',
      hepatic:'SmPC lejon përdorimin në dëmtim hepatik. Mund të mos veprojë kur janë shteruar rezervat e glikogjenit.',
      contra:'Feokromocitomë ose mbindjeshmëri. Kujdes në insulinomë.',
      interactions:'Indometacina mund të ulë ose përmbysë efektin. Glukagoni mund të rrisë efektin e warfarinës.',
      monitor:'Vetëdija dhe glikemia. Pas agjërimit të zgjatur ose hipoglikemisë nga alkooli efekti mund të jetë i pamjaftueshëm.',
      pediatric:'Doza e të rriturve nuk zbatohet automatikisht te fëmijët.',
      example:{amount:'1 mg në muskul',schedule:'Një dozë urgjente',note:'GlucaGen HypoKit. Asgjë nga goja kur gëlltitja është e pasigurt. Rivlerëso pas 10 minutash.'}
    }
  };
  const drugClass = (atc,label,title,body) => ({atc,label,title,body,url:meds[atc].url});
  const classes = {
    basal:drugClass('A10AE04','Bazale','Insulinë bazale me veprim të gjatë','Glargina çlirohet ngadalë nga indi nënlëkuror. Mbulon nevojën për insulinë mes vakteve dhe gjatë natës.'),
    bolus:drugClass('A10AB05','Për vaktet','Analog i insulinës me veprim të shpejtë','Asparti përthithet shpejt. Nxit përdorimin e glukozës nga indet dhe ul prodhimin e saj në mëlçi.'),
    glucagon:drugClass('H04AA01','Për urgjencë','Glukagoni për hipoglikemi të rëndë','Mobilizon glikogjenin e mëlçisë për të rritur glukozën në gjak. Mund të mos veprojë kur rezervat janë të shteruara.')
  };
  const term = (title,body,ref) => ({title,body,url:links[ref] || nice(ref)});
  const terms = {
    hypo:term('Hipoglikemia','Djersitje, uri, dridhje ose konfuzion. Në formë të rëndë mund të ketë konvulsione ose humbje të vetëdijes. Kontrollo glukozën nëse mundesh.','NHS · Hipoglikemia'),
    DKA:term('Ketoacidoza diabetike','Mungesa e insulinës çon në grumbullim të ketoneve. Dhimbja e barkut, të vjellat, frymëmarrja e thellë, era frutore e frymës ose përgjumja kërkojnë vlerësim urgjent në këtë kontekst.','NHS · DKA'),
    ketones:term('Ketonet në gjak','Sipas NHS, nën 0,6 mmol/L zakonisht është normale. Me 0,6–1,5 mmol/L rimate pas 2 orësh nëse pacienti ndihet mirë. Nëse nuk ndihet mirë kërko ndihmë tani. Pragjet janë për orientim, jo për konfirmimin e ketoacidozës.','NHS · DKA'),
    sick:term('Plani gjatë sëmundjes','Kontrollo glukozën dhe ketonet. Mos e ndërprit insulinën bazale edhe pa ushqim. Ndrysho dozat vetëm sipas planit të dakorduar dhe kontakto ekipin në paqartësi.','NHS · DKA'),
    antibodies:term('Autoantitrupat specifikë të diabetit','Rezultatet negative të rreme janë më të rralla në diagnozë. Matja sasiore e dy autoantitrupave të ndryshëm e ul këtë rrezik.','1.1.4'),
    peptide:term('Peptidi C','Ndihmon në vlerësimin e prodhimit vetjak të insulinës. Matet pa agjërim bashkë me glikeminë kur klasifikimi mbetet i paqartë dhe autoantitrupat janë negativë.','1.1.6'),
    carbs:term('Numërimi i karbohidrateve','Trajnimi për vlerësimin e karbohidrateve në vakte është pjesë e edukimit të strukturuar për përdorimin e insulinës.','1.4.1'),
    CGM:term('Monitorimi i vazhdueshëm i glukozës','Sensori jep vlera në kohë reale ose me skanim periodik. Zgjedhja varet nga nevojat, preferencat dhe funksionet e pajisjes.','1.6.10'),
    HbA1c:term('Hemoglobina e glikuar','Pasqyron ecurinë e glukozës gjatë muajve të fundit. Objektivi individual merr parasysh sëmundjet shoqëruese, rrezikun e hipoglikemisë dhe jetën e përditshme.','1.6.7'),
    awareness:term('Njohja e hipoglikemisë','Vlerëso çdo vit nëse pacienti i dallon shenjat e uljes së glukozës. Përdor pyetësorin Gold ose Clarke.','1.9.2'),
    pump:term('Pompa e insulinës','Jep insulinë vazhdimisht nën lëkurë. Vlerësimi i përshtatshmërisë dhe trajnimi bëhen nga ekipi specialist.','1.7.24'),
    loop:term('Sistem hibrid me qark të mbyllur','Lidh sensorin me pompën dhe përshtat automatikisht dhënien e insulinës. Kriteret janë të NICE për Mbretërinë e Bashkuar. Disponueshmëria dhe mbulimi në Kosovë kërkojnë verifikim.','1.7.25'),
    ACR:term('Raporti albuminë/kreatininë','Matet në mostrën e parë të urinës së mëngjesit për të zbuluar dëmtimin e veshkave.','1.14.8'),
    eGFR:term('Filtrimi glomerular i vlerësuar','Tregues i funksionit të veshkave. Vlerësoje bashkë me albuminurinë.','1.14.8'),
    TSH:term('Hormoni stimulues i tiroides','Matet çdo vit për të vlerësuar funksionin e tiroides.','1.14.34')
  };
  const nodes = [], edges = [], rows = [], caption = {}, chapters = [];
  let chapter;
  function section(id,label) {
    chapter=id;
    chapters.push({id,label});
  }
  function row(...ids) { rows.push(ids); }
  function add(id,kind,title,body,details,refs,next={}) {
    nodes.push({id,chapter,kind,title,body,details,refs:refs.split('|')});
    caption[id]=body;
    for (const [label,to] of Object.entries(next)) edges.push({from:id,label,to});
  }

  section('triage','Urgjenca');
  row('triage');
  add('triage','decision','A ka shenja urgjence?',
    'Mat glukozën tani. {hypo|Hipoglikemi} <4 mmol/L ose simptoma? Të vjella, frymëmarrje e thellë, konfuzion ose ketone >3 mmol/L në gjak → dysho për {DKA} dhe refero menjëherë.',
    'Në ulje të vetëdijes kërko ndihmë urgjente. Mos jep asgjë nga goja kur gëlltitja është e pasigurt. Në dyshim për ketoacidozë mos prit rezultatin e ketoneve për referim.',
    '1.9.10|1.9.11|1.10.2|NHS · Hipoglikemia|NHS · DKA|NHS · Diagnoza',
    {'Hipoglikemi':'swallow','Dyshim për DKA':'hospital','Asnjëra':'risk'});
  row('swallow','hospital','risk');
  add('swallow','decision','A mund të gëlltisë pa rrezik?',
    'Nëse jo, asgjë nga goja. Kërko ndihmë urgjente.',
    'Vlerëso vetëdijen. Në pavetëdije me frymëmarrje normale vendose në pozicion anësor të sigurisë.',
    '1.9.10|1.9.11|NHS · Hipoglikemia',{Po:'oral',Jo:'rescue'});
  add('hospital','urgent','Urgjencë spitalore tani',
    'Dyshim për {DKA}, {ketones|ketone} në gjak >3 mmol/L ose në urinë >2+. Mos prit analiza të tjera.',
    'Kontrollo ketonet kur mundesh pa vonuar transferimin. Shenjat klinike mjaftojnë për dyshim edhe nëse ketonet nuk dihen. Ndiq protokollin spitalor për lëngjet, insulinën intravenoze dhe kaliumin.',
    '1.10.2|1.10.4|1.10.5|1.10.7|1.10.9|NHS · DKA');
  add('risk','decision','A duhet kontakt urgjent?',
    'Në sëmundje ose glukozë të lartë mat {ketones|ketonet}. 1,6–3 mmol/L, 0,6–1,5 me gjendje të keqe ose glukozë e lartë që nuk ulet me insulinë?',
    'Këto janë pragje orientuese të NHS për ketonet në gjak. Nëse kalojnë 3 mmol/L, ketonet urinare janë mbi 2+ ose dyshohet ketoacidozë, dërgo në urgjencë.',
    '1.10.1|NHS · DKA',{Po:'contact',Jo:'stage'});
  row('oral','rescue','contact');
  add('oral','therapy','Karbohidrate me veprim të shpejtë',
    'P.sh. një gotë e vogël lëng frutash. Mat sërish glukozën pas 10–15 minutash. Nëse ende <4 mmol/L, përsërit dhe kontrollo pas 10 minutash.',
    'Vetëm kur gëlltit pa rrezik. Kur simptomat përmirësohen dhe glukoza është mbi 4 mmol/L, jep karbohidrate me veprim më të gjatë ose vaktin e radhës. Në përkeqësim kërko urgjencën.',
    '1.9.10|NHS · Hipoglikemia');
  add('rescue','urgent','Hipoglikemi e rëndë',
    'Asgjë nga goja. Urgjenca tani. Nëse disponohet, {glucagon|glukagon} 1 mg në muskul nga person i trajnuar. Rivlerëso pas 10 minutash.',
    'Personeli i kualifikuar mund të përdorë glukozë intravenoze. Nëse vetëdija nuk përmirësohet dukshëm pas 10 minutash jepet glukozë intravenoze. Jep karbohidrate sapo gëlltitja të jetë e sigurt dhe mbikëqyr për rikthim.',
    '1.9.11|NHS · Hipoglikemia|SmPC · GlucaGen');
  add('contact','urgent','Kontakto ekipin tani',
    'Kërko vlerësim urgjent edhe me ketone normale nëse glukoza e lartë nuk ulet me insulinë.',
    'Ndiq {sick|planin gjatë sëmundjes}. Në shenja të ketoacidozës kërko menjëherë urgjencën spitalore.',
    '1.7.23|NHS · DKA');

  section('stage','Diagnoza');
  row('stage');
  add('stage','decision','Dyshim i ri apo diabet i njohur?',
    'Etje, urinim i shpeshtë, lodhje dhe rënie në peshë → kontroll i menjëhershëm i glukozës.',
    'Te diabeti i njohur, me ketone në gjak 0,6–1,5 mmol/L dhe gjendje të mirë, rimati pas 2 orësh. Nëse ndihet keq kërko vlerësim urgjent.',
    '1.1.1|NHS · Diagnoza|NHS · DKA',{'Dyshim i ri':'newOnset','Tip 1 i njohur':'existing'});
  row('newOnset','existing');
  add('newOnset','action','Refero urgjent te specialisti',
    'Hiperglikemi me dyshim për tip 1 → vlerësim spitalor zakonisht po atë ditë. Mos vono trajtimin për klasifikimin.',
    'Ketoza, humbja e shpejtë në peshë dhe autoimuniteti e mbështesin dyshimin. Mos e përjashto vetëm nga mosha ose pesha. Te personat ≥60 vjeç me diabet të ri dhe humbje peshe vlerëso edhe mundësinë e kancerit të pankreasit.',
    '1.1.1|1.1.2|1.1.9|1.1.10|1.1.13|NHS · Diagnoza',{'Paralelisht':'classify'});
  add('existing','action','Rishiko skemën aktuale',
    'Vaktet, aktiviteti, injeksionet, matjet dhe hipoglikemitë. Mos e ndërprit insulinën bazale gjatë sëmundjes.',
    'Kontrollo ndryshimet e barnave, funksionin renal, vendet e injektimit dhe problemet me pajisjen. Për pompë ose sistem hibrid ndiq planin e ekipit specialist.',
    '1.7.21|1.7.22|1.7.23|1.7.24|1.9.14|NHS · DKA',{'Skema e njohur':'education'});
  row('classify');
  add('classify','decision','A mbetet i paqartë tipi?',
    'Mat {antibodies|autoantitrupat specifikë} në diagnozë. Rezultati negativ nuk e përjashton tipin 1.',
    'Rishiko nëse bëhet fjalë për një nëntip tjetër. Në diagnozën fillestare mos kërko rutinë peptidin C për konfirmim.',
    '1.1.3|1.1.4|1.1.5|1.1.6',{'Po':'uncertain','Tip 1 klinik':'plan'});
  row('uncertain','plan');
  add('uncertain','caution','Rivlerësim specialistik',
    'Me autoantitrupa negativë, shqyrto {peptide|peptidin C} pa agjërim, me glikemi të njëkohshme. Trajtimi nuk pret rezultatin.',
    'Vlera dalluese e peptidit C rritet me kohën nga diagnoza. Rishiko klasifikimin gjatë ndjekjes. Nëse konfirmohet tipi 1, vazhdo planin e tij.',
    '1.1.6|1.1.7|1.1.8|1.1.13',{'Nëse tip 1':'regimen'});
  add('plan','action','Plani i parë me ekipin',
    'Fillo kujdesin pa vonesë. Refero për kontroll të retinës dhe vlerëso këmbët që në diagnozë.',
    'Dakordo përdorimin e insulinës, matjet, ushqimin dhe kontaktin për ndihmë. Rishiko planin sipas nevojës gjatë javëve të para.',
    '1.1.10|1.1.12|1.1.13|1.14.4|NG19 · 1.3.3',{'Trajtimi':'regimen'});

  section('regimen','Insulina');
  row('regimen');
  add('regimen','therapy','Injeksione të shumta bazal–bolus',
    'Insulinë {basal|bazale} + {bolus|analog i shpejtë para vakteve}. Dozat individualizohen. Prek secilën klasë për shembullin.',
    'Në diagnozën e re mos fillo vetëm bazale, vetëm bolus ose përzierje dy herë në ditë. NG17 hoqi renditjen e insulinave bazale në dhjetor 2026. Glargina është shembull i produktit. Verifiko markën, përqendrimin dhe pajisjen.',
    '1.7.1|1.7.2|1.7.6|1.7.9|1.7.10|1.7.11|NG17 · Ndryshimet|SmPC · Semglee|SmPC · NovoRapid',
    {'Plani individual':'education'});
  row('education');
  add('education','action','Aftësitë për çdo ditë',
    '{carbs|Numërimi i karbohidrateve}, rotacioni i vendeve të injektimit dhe {sick|plani gjatë sëmundjes}. Mos ndërprit bazalen edhe kur nuk ha.',
    'Mëso matjen e glukozës dhe trajtimin e hipoglikemisë që në fillim. Ofro edukim të strukturuar 6–12 muaj pas diagnozës ose më vonë nëse nuk është ofruar.',
    '1.3.1|1.3.2|1.4.1|1.6.25|1.7.19|1.7.23|1.9.10|NHS · DKA',{'Monitorimi':'sensor'});
  section('sensor','Monitorimi');
  row('sensor');
  add('sensor','decision','Dëshiron dhe mund të përdorë sensor?',
    'Ofro zgjedhje të {CGM} sipas nevojave dhe preferencave.',
    'Ekipi me përvojë ofron trajnim. Rishiko përdorimin e sensorit dhe pengesat praktike.',
    '1.6.10|1.6.11|1.6.12|1.6.14|1.6.16',{Po:'continuous',Jo:'finger'});
  row('continuous','finger');
  add('continuous','action','Sensor dhe glukometër rezervë',
    '{CGM} në kohë reale ose me skanim. Mbaj shirita për matje nga gishti.',
    'Përdor matjen kapilare kur glukoza ndryshon shpejt, pajisja dështon ose duhet kontrolluar saktësia e sensorit.',
    '1.6.10|1.6.13',{'Synimet':'goals'});
  add('finger','action','Matje nga gishti',
    'Të paktën 4 herë në ditë, para çdo vakti dhe para gjumit.',
    'Mund të nevojiten matje më të shpeshta, veçanërisht gjatë sëmundjes, aktivitetit fizik ose episodeve të hipoglikemisë.',
    '1.6.19|1.6.20',{'Synimet':'goals'});
  row('goals');
  add('goals','action','Objektivat për të rriturit',
    'Në zgjim 5–7 mmol/L. Para vakteve të tjera 4–7 mmol/L. Nëse matet ≥90 minuta pas ngrënies, 5–9 mmol/L.',
    'Dakordo objektivin para gjumit sipas vaktit dhe insulinës. Individualizo objektivin e hemoglobinës së glikuar pa shkaktuar hipoglikemi problematike.',
    '1.6.7|1.6.8|1.6.22|1.6.23|1.6.24',{'Rivlerëso':'response'});
  row('response');
  add('response','decision','Si po ecën trajtimi?',
    '{HbA1c} çdo 3–6 muaj. NICE synon ≤48 mmol/mol (6,5%) nëse është e sigurt. Jepi përparësi parandalimit të hipoglikemisë.',
    'Individualizo synimin sipas punës, aktiviteteve, sëmundjeve shoqëruese dhe historisë së hipoglikemisë. Hipoglikemia akute trajtohet menjëherë.',
    '1.6.1|1.6.6|1.6.7|1.6.8|1.9.8',{'Hipoglikemi':'lows','Në synim':'stable','Jashtë synimit':'variable'});
  row('lows','stable','variable');
  add('lows','caution','Hipoglikemi të përsëritura',
    'Rishiko dozat, vaktet, aktivitetin dhe {awareness|njohjen e hipoglikemisë}.',
    'Në njohje të dëmtuar, përforco edukimin dhe shqyrto {pump|pompën} ose sensorin në kohë reale. Nëse vazhdojnë episode të rënda të përsëritura me njohje të dëmtuar, refero në qendër specialistike.',
    '1.9.1|1.9.2|1.9.8|1.9.9|1.9.14|1.9.15',{'Vazhdojnë':'specialist','Stabilizohet':'annual'});
  add('stable','action','Vazhdo planin',
    'Rishiko matjet, tolerancën dhe nevojat për edukim.',
    'Vazhdo monitorimin e rregullt. Ndrysho planin kur ndryshojnë rrethanat ose gjendja klinike.',
    '1.2.5|1.3.8|1.6.1',{'Ndjekja':'annual'});
  add('variable','caution','Kontroll i pamjaftueshëm',
    'Para ndryshimit kontrollo teknikën, vendet e injektimit, vetëmatjet dhe mënyrën e jetesës.',
    'Rishiko shpërndarjen e dozave me ekipin. Në luhatje të paparashikueshme vlerëso edhe shëndetin mendor, faktorët socialë dhe shkaqet organike.',
    '1.6.27|1.7.22|1.7.24|1.7.25',{'Vazhdon':'specialist','Stabilizohet':'annual'});
  row('specialist');
  add('specialist','action','Rivlerësim me diabetologun',
    'Shqyrto {pump|pompën} ose {loop|sistemin hibrid} sipas kritereve. Hipoglikemi të rënda të përsëritura me njohje të dëmtuar → qendër specialistike.',
    'Sipas NICE, sistemi hibrid është mundësi kur HbA1c ≥58 mmol/mol (7,5%) ose hipoglikemia kufizon rëndë veprimtarinë, pavarësisht menaxhimit optimal me pompë ose monitorim të vazhdueshëm. Kriteret vendore kërkojnë verifikim.',
    '1.7.24|1.7.25|1.9.8|1.9.9',{'Ndjekja':'annual'});
  row('annual');
  add('annual','action','Kontroll të paktën çdo vit',
    'Tensioni, lipidet, {ACR}, {eGFR}, {TSH}, këmbët, vendet e injektimit dhe {awareness|njohja e hipoglikemisë}. Siguro ndjekjen e retinës.',
    'Vlerëso duhanpirjen, rrezikun kardiovaskular dhe nevojat për edukim. Kontrollo këmbët më shpesh sipas rrezikut. Mos prit vizitën vjetore për shenjat e alarmit.',
    '1.2.5|1.7.21|1.9.1|1.12.2|1.14.4|1.14.5|1.14.8|1.14.34|NG19 · 1.3.3',
    {'Humbje e papritur e shikimit':'vision','Pa këto shenja':'routine','Problem aktiv i këmbës':'foot'});
  row('vision','routine','foot');
  add('vision','urgent','Urgjencë okulistike',
    'Humbja e papritur e shikimit kërkon vlerësim urgjent.',
    'Vlerësim urgjent edhe për enë të reja në iris, hemorragji para retinës ose në trupin qelqor dhe shkëputje të retinës.',
    '1.14.6');
  add('routine','end','Vazhdo ndjekjen individuale',
    'Dakordo vizitën e radhës dhe kontrollin e {HbA1c} pas 3–6 muajsh.',
    'Vlerëso më shpesh nëse po ndryshon shpejt kontrolli i glukozës.',
    '1.2.5|1.6.1|1.6.2');
  add('foot','caution','Vlerëso këmbën menjëherë',
    'Ulçerë me ethe, sepsë ose ishemi, dyshim për infeksion të thellë apo gangrenë → urgjencë spitalore.',
    'Për çdo problem tjetër aktiv të këmbës diabetike, refero te ekipi përkatës brenda 1 dite pune sipas NICE NG19.',
    'NG19 · 1.4.1|NG19 · 1.4.2');

  return {
    id:'ng17',root:'triage',status:'draft',reviewedAt:null,reviewedBy:null,sourceCheckedAt:'2026-12-22',
    population:'Të rritur ≥18 vjeç jashtë shtatzënisë. Vlerësimi fillestar dhe ndjekja ambulatore.',
    localAlignment:'Pa miratim klinik vendor. Kontrollo protokollet lokale të urgjencës dhe të insulinoterapisë.',
    source:{title:'Type 1 diabetes in adults: diagnosis and management',version:'NICE NG17',url:base,
      published:'2015-08-26',updated:'2022-08-17',sections:'1.1–1.4, 1.6–1.7, 1.9–1.10, 1.12 dhe 1.14. Ndryshim në dhjetor 2026 për insulinën bazale. NHS për triazhin dhe NG19 për këmbën diabetike.'},
    links,chapters,nodes,edges,classes,meds,terms,
    sheet:{rows,caption,examples:['basal','bolus','glucagon'],title:'Insulina dhe glukagoni',
      intro:'Përqendrimi në penë nuk është doza e injeksionit. Prek barin për kufizimet dhe monitorimin.',
      note:total,noteSource:'SmPC · NovoRapid'}
  };
});
