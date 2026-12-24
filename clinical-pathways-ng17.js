/* Adult E10. Reference material only. One fixed worked example. No patient data, dose calculator or Rx. */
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
    'Konsensusi 2024 · Ketoacidoza':'https://pmc.ncbi.nlm.nih.gov/articles/PMC11343900/',
    'JBDS 2023 · Hipoglikemia':'https://www.diabetes.org.uk/sites/default/files/2023-03/JBDS%2001%20Hypo%20Guideline%20with%20qr%20code.pdf',
    'NG242 · Retinopatia':'https://www.nice.org.uk/guidance/ng242/chapter/Recommendations',
    'NG17 · Ndryshimet':'https://www.nice.org.uk/guidance/ng17/chapter/update-information',
    'NG19 · 1.3.3':foot+'1_3_3', 'NG19 · 1.4.1':foot+'1_4_1', 'NG19 · 1.4.2':foot+'1_4_2', 'NG19 · 1.6':foot+'1_6_1',
    'SmPC · Semglee':smpc(100785), 'SmPC · NovoRapid':smpc(7920), 'SmPC · GlucaGen':smpc(1289),
    'SmPC · Tresiba':smpc(2944), 'SmPC · Toujeo':smpc(10277), 'SmPC · NovoMix 30':smpc(1600), 'SmPC · Glucophage':smpc(987),
    'NICE TA151 · Pompa':'https://www.nice.org.uk/guidance/ta151/chapter/1-Guidance',
    'ADA 2026 · Kreu 9':'https://pmc.ncbi.nlm.nih.gov/articles/PMC12690185/',
    'Formulat 500 dhe 100':'https://pmc.ncbi.nlm.nih.gov/articles/PMC2956816/',
    'Formulat · Penat e lidhura':'https://pmc.ncbi.nlm.nih.gov/articles/PMC10563601/',
    'NHS Scotland · Ditët e sëmundjes':'https://mydiabetesmyway.scot.nhs.uk/resources/internal/sick-day-guidance-for-type-1-diabetes/'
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
      example:{amount:'Dozë individuale',schedule:'1 herë në ditë',note:'Semglee 100 njësi/mL, nën lëkurë në të njëjtën orë. Mos e ndërprit kur pacienti nuk ha.'}
    },
    A10AB05:{
      ...insulin, atc:'A10AB05', name:'Insulinë aspart', source:'NovoRapid FlexPen · SmPC UK §§4.1–4.5, 5.1',
      url:smpc(7920), date:'2021-01-01', form:'NovoRapid FlexPen · 100 njësi/mL · penë e parambushur 3 mL',
      indication:'Shembull i analogut me veprim të shpejtë për vaktet në skemën bazal–bolus.',
      start:'Doza për vaktin është individuale. '+total,
      frequency:'Nën lëkurë zakonisht menjëherë para vaktit. NICE nuk këshillon përdorim rutinë pas vaktit.',
      contra:'Mbindjeshmëri ndaj përbërësve. Mos e injekto në hipoglikemi të pranishme ose të dyshuar. FlexPen nuk përdoret në pompë.',
      pediatric:'SmPC përfshin moshën ≥1 vjeç. Dozimi pediatrik kërkon protokoll të veçantë.',
      example:{amount:'Dozë për vaktin',schedule:'para vakteve',note:'NovoRapid FlexPen 100 njësi/mL. Përshtate me karbohidratet dhe glikeminë sipas planit individual. Mos e jep në hipoglikemi.'}
    },
    A10AE06:{
      ...insulin, atc:'A10AE06', name:'Insulinë degludek', source:'Tresiba · SmPC UK §§4.1–4.5, 5.1',
      url:smpc(2944), date:'2025-10-01', form:'Tresiba · 100 njësi/mL · penë e parambushur 3 mL',
      indication:'Insulinë bazale me veprim shumë të gjatë për të rritur me diabet tip 1, bashkë me insulinë për vaktet.',
      start:'Doza caktohet individualisht. Kur kalon nga një insulinë tjetër bazale, shqyrto ulje 20% të dozës së mëparshme dhe rregulloje sipas matjeve.',
      frequency:'Një injeksion nënlëkuror në ditë, mundësisht në të njëjtën orë. Nëse ora ndryshon, lër të paktën 8 orë mes dy injeksioneve.',
      contra:'Mbindjeshmëri ndaj përbërësve. Kurrë në venë ose në pompë. Tresiba ekziston edhe në 200 njësi/mL. Kontrollo etiketën para çdo doze.',
      pediatric:'SmPC përfshin moshën ≥1 vjeç. Dozimi pediatrik kërkon protokoll të veçantë.',
      example:{amount:'Dozë individuale',schedule:'1 herë në ditë',note:'Tresiba 100 njësi/mL, nën lëkurë. Shqyrtoje kur ka hipoglikemi natën ose orar të çrregullt.'}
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
      example:{amount:'1 mg në muskul',schedule:'një dozë urgjente',note:'GlucaGen HypoKit. Asgjë nga goja kur gëlltitja është e pasigurt. Rivlerëso pas 10 minutash.'}
    }
  };
  const drugClass = (atc,eg,label,title,body) => ({atc,eg,label,title,body,url:meds[atc].url});
  const classes = {
    basal:drugClass('A10AE04','Semglee','Insulinë bazale','Insulinë me veprim të gjatë','Glargina çlirohet ngadalë nga indi nënlëkuror. Mbulon nevojën për insulinë mes vakteve dhe gjatë natës.'),
    ultra:drugClass('A10AE06','Tresiba','Insulinë bazale','Insulinë me veprim shumë të gjatë','Degludeku çlirohet shumë ngadalë nga indi nënlëkuror. Në prova pati më pak hipoglikemi natën se bazalet e tjera 1 herë në ditë.'),
    bolus:drugClass('A10AB05','NovoRapid','Insulinë e shpejtë','Analog i insulinës me veprim të shpejtë','Asparti përthithet shpejt. Nxit përdorimin e glukozës nga indet dhe ul prodhimin e saj në mëlçi.'),
    glucagon:drugClass('H04AA01','GlucaGen','Glukagon','Glukagoni për hipoglikemi të rëndë','Mobilizon glikogjenin e mëlçisë për të rritur glukozën në gjak. Mund të mos veprojë kur rezervat janë të shteruara.')
  };
  const term = (title,body,ref) => ({title,body,url:links[ref] || nice(ref)});
  const terms = {
    hypo:term('Hipoglikemia','Djersitje, uri, dridhje ose konfuzion. Në formë të rëndë mund të ketë konvulsione ose humbje të vetëdijes. Kontrollo glukozën nëse mundesh.','NHS · Hipoglikemia'),
    DKA:term('Ketoacidoza diabetike','Mungesa e insulinës çon në grumbullim të ketoneve. Dhimbja e barkut, të vjellat, frymëmarrja e thellë, era frutore e frymës ose përgjumja e bëjnë të mundshme në këtë kontekst.','NHS · DKA'),
    ketones:term('Ketonet në gjak','Sipas NHS, nën 0,6 mmol/L zakonisht është normale. Me 0,6–1,5 mmol/L rimate pas 2 orësh nëse pacienti ndihet mirë. Nëse nuk ndihet mirë, vlerësoje për ketoacidozë. Pragjet janë për orientim, jo për konfirmimin e saj.','NHS · DKA'),
    sick:term('Plani gjatë sëmundjes','Kontrollo glukozën dhe ketonet. Mos e ndërprit insulinën bazale edhe pa ushqim. Insulina e shpejtë shtohet sipas ketoneve.','NHS · DKA'),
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
  const nodes = [], edges = [], caption = {}, chapters = [];
  let chapter;
  function section(id,label) {
    chapter=id;
    chapters.push({id,label});
  }
  function add(id,kind,title,body,details,refs,next={}) {
    nodes.push({id,chapter,kind,title,body,details,refs:refs.split('|')});
    for (const [label,to] of Object.entries(next)) edges.push({from:id,label,to});
  }

  section('triage','Urgjenca');
  add('triage','decision','A ka shenja urgjence?',
    'Mat glukozën tani. {hypo|Hipoglikemi} <4 mmol/L ose simptoma? Të vjella, frymëmarrje e thellë, konfuzion ose ketone >3 mmol/L në gjak → dysho për {DKA} dhe trajtoje menjëherë.',
    'Mos jep asgjë nga goja kur gëlltitja është e pasigurt. Në dyshim për ketoacidozë fillo lëngjet menjëherë, mos prit rezultatin e ketoneve.',
    '1.9.10|1.9.11|1.10.2|NHS · Hipoglikemia|NHS · DKA|NHS · Diagnoza',
    {'Hipoglikemi':'swallow','Dyshim për DKA':'hospital','Asnjëra':'risk'});
  add('swallow','decision','A mund të gëlltisë pa rrezik?',
    'Nëse jo, asgjë nga goja. Jep glukozë në venë ose glukagon.',
    'Vlerëso vetëdijen. Në pavetëdije me frymëmarrje normale vendose në pozicion anësor të sigurisë.',
    '1.9.10|1.9.11|NHS · Hipoglikemia',{Po:'oral',Jo:'rescue'});
  add('hospital','urgent','Trajto ketoacidozën',
    'Dyshim për {DKA}, {ketones|ketone} në gjak >3 mmol/L ose në urinë >2+. Fillo NaCl 0,9% dhe mat kaliumin. Pastaj jep insulinë në venë, 0,1 njësi/kg në orë.',
    'Shenjat klinike mjaftojnë për dyshim edhe kur ketonet nuk dihen ende. Mat pH, bikarbonatin, kaliumin dhe kreatininën. Radha e plotë me doza është te pjesa e urgjencës.',
    '1.10.2|1.10.4|1.10.5|1.10.7|1.10.9|NHS · DKA|Konsensusi 2024 · Ketoacidoza');
  add('risk','decision','A rrezikon ketoacidozë?',
    'Në sëmundje ose glukozë të lartë mat {ketones|ketonet}. 1,6–3 mmol/L, 0,6–1,5 me gjendje të keqe ose glukozë e lartë që nuk ulet me insulinë?',
    'Këto janë pragje orientuese të NHS për ketonet në gjak. Nëse kalojnë 3 mmol/L, ketonet urinare janë mbi 2+ ose dyshohet ketoacidozë, trajtoje si ketoacidozë.',
    '1.10.1|NHS · DKA',{Po:'contact',Jo:'stage'});
  add('oral','therapy','Karbohidrate me veprim të shpejtë',
    'P.sh. një gotë e vogël lëng frutash. Mat sërish glukozën pas 10–15 minutash. Nëse ende <4 mmol/L, përsërit dhe kontrollo pas 10 minutash.',
    'Vetëm kur gëlltit pa rrezik. Kur simptomat përmirësohen dhe glukoza është mbi 4 mmol/L, jep karbohidrate me veprim më të gjatë ose vaktin e radhës. Nuk ngrihet as pas 3 herësh? Jep glukozë në venë.',
    '1.9.10|NHS · Hipoglikemia|JBDS 2023 · Hipoglikemia');
  add('rescue','urgent','Hipoglikemi e rëndë',
    'Asgjë nga goja. Jep glukozë 20%, 100 ml në venë për 15 minuta. Pa rrugë venoze jep {glucagon|glukagon} 1 mg në muskul. Mat prapë pas 10 minutash.',
    'Në vend të saj mund të japësh glukozë 10%, 200 ml. Ende nën 4 mmol/L? Përsërite. Jep karbohidrate sapo gëlltitja të jetë e sigurt dhe mbikëqyr për rikthim.',
    '1.9.11|JBDS 2023 · Hipoglikemia|NHS · Hipoglikemia|SmPC · GlucaGen');
  add('contact','urgent','Jep insulinë shtesë',
    'Ketone 1,6–3 mmol/L: jep insulinë të shpejtë, 10% e dozës ditore. Mat prapë glukozën dhe ketonet pas 2 orësh. Insulina bazale nuk ndalet.',
    'Ndiq {sick|planin gjatë sëmundjes}. Shembull: me 35 njësi në ditë, 10% janë 3–4 njësi. Në shenja të ketoacidozës trajtoje si ketoacidozë, edhe kur glukoza nuk është shumë e lartë.',
    'NHS Scotland · Ditët e sëmundjes|1.7.23|NHS · DKA');

  section('stage','Diagnoza');
  add('stage','decision','Dyshim i ri apo diabet i njohur?',
    'Etje, urinim i shpeshtë, lodhje dhe rënie në peshë → kontroll i menjëhershëm i glukozës.',
    'Te diabeti i njohur, me ketone në gjak 0,6–1,5 mmol/L dhe gjendje të mirë, rimati pas 2 orësh. Nëse ndihet keq, vlerësoje për ketoacidozë.',
    '1.1.1|NHS · Diagnoza|NHS · DKA',{'Dyshim i ri':'newOnset','Tip 1 i njohur':'existing'});
  add('newOnset','action','Fillo insulinën sot',
    'Hiperglikemi me dyshim për tip 1 → mat {ketones|ketonet} dhe fillo insulinën po atë ditë. Mos vono trajtimin për klasifikimin.',
    'Ketoza, humbja e shpejtë në peshë dhe autoimuniteti e mbështesin dyshimin. Mos e përjashto vetëm nga mosha ose pesha. Te personat ≥60 vjeç me diabet të ri dhe humbje peshe vlerëso edhe mundësinë e kancerit të pankreasit.',
    '1.1.1|1.1.2|1.1.9|1.1.10|1.1.13|NHS · Diagnoza',{'Paralelisht':'classify'});
  add('existing','action','Rishiko skemën aktuale',
    'Vaktet, aktiviteti, injeksionet, matjet dhe hipoglikemitë. Mos e ndërprit insulinën bazale gjatë sëmundjes.',
    'Kontrollo ndryshimet e barnave, funksionin renal, vendet e injektimit dhe problemet me pajisjen. Kur ka pompë ose sistem hibrid, kontrollo edhe pajisjen.',
    '1.7.21|1.7.22|1.7.23|1.7.24|1.9.14|NHS · DKA',{'Skema e njohur':'education'});
  add('classify','decision','A mbetet i paqartë tipi?',
    'Mat {antibodies|autoantitrupat specifikë} në diagnozë. Rezultati negativ nuk e përjashton tipin 1.',
    'Rishiko nëse bëhet fjalë për një nëntip tjetër. Në diagnozën fillestare mos kërko rutinë peptidin C për konfirmim.',
    '1.1.3|1.1.4|1.1.5|1.1.6',{'Po':'uncertain','Tip 1 klinik':'plan'});
  add('uncertain','caution','Shqyrto peptidin C',
    'Me autoantitrupa negativë, shqyrto {peptide|peptidin C} pa agjërim, me glikemi të njëkohshme. Trajtimi nuk pret rezultatin.',
    'Vlera dalluese e peptidit C rritet me kohën nga diagnoza. Rishiko klasifikimin gjatë ndjekjes. Nëse konfirmohet tipi 1, vazhdo planin e tij.',
    '1.1.6|1.1.7|1.1.8|1.1.13',{'Nëse tip 1':'regimen'});
  add('plan','action','Kontrollo sytë dhe këmbët',
    'Fillo kujdesin pa vonesë. Kontrollo retinën dhe këmbët që në diagnozë.',
    'Dakordo përdorimin e insulinës, matjet dhe ushqimin. Rishiko planin sipas nevojës gjatë javëve të para.',
    '1.1.10|1.1.12|1.1.13|1.14.4|NG19 · 1.3.3',{'Trajtimi':'regimen'});

  section('regimen','Insulina');
  add('regimen','therapy','Injeksione të shumta bazal–bolus',
    '{basal|Insulinë bazale} + {bolus|insulinë e shpejtë} para vakteve. Dozat individualizohen. Prek secilën klasë për shembullin.',
    'Në diagnozën e re mos fillo vetëm me insulinë bazale, vetëm me insulinë të shpejtë ose me përzierje dy herë në ditë. NG17 hoqi renditjen e insulinave bazale (Semglee, Tresiba) në dhjetor 2026. Glargina është shembull i produktit. Verifiko markën, përqendrimin dhe pajisjen.',
    '1.7.1|1.7.2|1.7.6|1.7.9|1.7.10|1.7.11|NG17 · Ndryshimet|SmPC · Semglee|SmPC · NovoRapid',
    {'Plani individual':'education'});
  add('education','action','Aftësitë për çdo ditë',
    '{carbs|Numërimi i karbohidrateve}, rotacioni i vendeve të injektimit dhe {sick|plani gjatë sëmundjes}. Mos e ndërprit insulinën bazale edhe kur nuk ha.',
    'Mëso matjen e glukozës dhe trajtimin e hipoglikemisë që në fillim. Ofro edukim të strukturuar 6–12 muaj pas diagnozës ose më vonë nëse nuk është ofruar.',
    '1.3.1|1.3.2|1.4.1|1.6.25|1.7.19|1.7.23|1.9.10|NHS · DKA',{'Monitorimi':'sensor'});
  section('sensor','Monitorimi');
  add('sensor','decision','Dëshiron dhe mund të përdorë sensor?',
    'Ofro zgjedhje të {CGM} sipas nevojave dhe preferencave.',
    'Ekipi me përvojë ofron trajnim. Rishiko përdorimin e sensorit dhe pengesat praktike.',
    '1.6.10|1.6.11|1.6.12|1.6.14|1.6.16',{Po:'continuous',Jo:'finger'});
  add('continuous','action','Sensor dhe glukometër rezervë',
    '{CGM} në kohë reale ose me skanim. Mbaj shirita për matje nga gishti.',
    'Përdor matjen kapilare kur glukoza ndryshon shpejt, pajisja dështon ose duhet kontrolluar saktësia e sensorit.',
    '1.6.10|1.6.13',{'Synimet':'goals'});
  add('finger','action','Matje nga gishti',
    'Të paktën 4 herë në ditë, para çdo vakti dhe para gjumit.',
    'Mund të nevojiten matje më të shpeshta, veçanërisht gjatë sëmundjes, aktivitetit fizik ose episodeve të hipoglikemisë.',
    '1.6.19|1.6.20',{'Synimet':'goals'});
  add('goals','action','Objektivat për të rriturit',
    'Në zgjim 5–7 mmol/L. Para vakteve të tjera 4–7 mmol/L. Nëse matet ≥90 minuta pas ngrënies, 5–9 mmol/L.',
    'Dakordo objektivin para gjumit sipas vaktit dhe insulinës. Individualizo objektivin e hemoglobinës së glikuar pa shkaktuar hipoglikemi problematike.',
    '1.6.7|1.6.8|1.6.22|1.6.23|1.6.24',{'Rivlerëso':'response'});
  add('response','decision','Si po ecën trajtimi?',
    '{HbA1c} çdo 3–6 muaj. NICE synon ≤48 mmol/mol (6,5%) nëse është e sigurt. Jepi përparësi parandalimit të hipoglikemisë.',
    'Individualizo synimin sipas punës, aktiviteteve, sëmundjeve shoqëruese dhe historisë së hipoglikemisë. Hipoglikemia akute trajtohet menjëherë.',
    '1.6.1|1.6.6|1.6.7|1.6.8|1.9.8',{'Hipoglikemi':'lows','Në synim':'stable','Jashtë synimit':'variable'});
  add('lows','caution','Hipoglikemi të përsëritura',
    'Rishiko dozat, vaktet, aktivitetin dhe {awareness|njohjen e hipoglikemisë}.',
    'Në njohje të dëmtuar, përforco edukimin dhe shqyrto {pump|pompën} ose sensorin në kohë reale. Nëse vazhdojnë episode të rënda me njohje të dëmtuar, NICE këshillon trajtim në qendër specialistike.',
    '1.9.1|1.9.2|1.9.8|1.9.9|1.9.14|1.9.15',{'Vazhdojnë':'specialist','Stabilizohet':'annual'});
  add('stable','action','Vazhdo planin',
    'Rishiko matjet, tolerancën dhe nevojat për edukim.',
    'Vazhdo monitorimin e rregullt. Ndrysho planin kur ndryshojnë rrethanat ose gjendja klinike.',
    '1.2.5|1.3.8|1.6.1',{'Ndjekja':'annual'});
  add('variable','caution','Kontroll i pamjaftueshëm',
    'Para ndryshimit kontrollo teknikën, vendet e injektimit, vetëmatjet dhe mënyrën e jetesës.',
    'Rishiko shpërndarjen e dozave. Në luhatje të paparashikueshme vlerëso edhe shëndetin mendor, faktorët socialë dhe shkaqet organike.',
    '1.6.27|1.7.22|1.7.24|1.7.25',{'Vazhdon':'specialist','Stabilizohet':'annual'});
  add('specialist','action','Shqyrto pompën',
    'Shqyrto {pump|pompën} ose {loop|sistemin hibrid} sipas kritereve. Hipoglikemi të rënda që pacienti nuk i dallon mirë → ofro pompë ose sensor në kohë reale.',
    'Sipas NICE, sistemi hibrid është mundësi kur HbA1c ≥58 mmol/mol (7,5%) ose hipoglikemia kufizon rëndë veprimtarinë, pavarësisht menaxhimit optimal me pompë ose monitorim të vazhdueshëm. Kriteret vendore kërkojnë verifikim.',
    '1.7.24|1.7.25|1.9.8|1.9.9',{'Ndjekja':'annual'});
  add('annual','action','Kontroll të paktën çdo vit',
    'Tensioni, lipidet, {ACR}, {eGFR}, {TSH}, këmbët, vendet e injektimit dhe {awareness|njohja e hipoglikemisë}. Siguro ndjekjen e retinës.',
    'Vlerëso duhanpirjen, rrezikun kardiovaskular dhe nevojat për edukim. Kontrollo këmbët më shpesh sipas rrezikut. Mos prit vizitën vjetore për shenjat e alarmit.',
    '1.2.5|1.7.21|1.9.1|1.12.2|1.14.4|1.14.5|1.14.8|1.14.34|NG19 · 1.3.3',
    {'Humbje e papritur e shikimit':'vision','Pa këto shenja':'routine','Problem aktiv i këmbës':'foot'});
  add('vision','urgent','Humbje e papritur e shikimit',
    'Mat shikimin në secilin sy. Kontrollo bebëzat dhe fundusin menjëherë.',
    'Kërko enë të reja në iris, hemorragji para retinës ose në trupin qelqor dhe shkëputje të retinës. Okulisti e trajton po atë ditë me laser, injeksion në sy ose vitrektomi.',
    '1.14.6|NG242 · Retinopatia');
  add('routine','end','Vazhdo ndjekjen individuale',
    'Dakordo vizitën e radhës dhe kontrollin e {HbA1c} pas 3–6 muajsh.',
    'Vlerëso më shpesh nëse po ndryshon shpejt kontrolli i glukozës.',
    '1.2.5|1.6.1|1.6.2');
  add('foot','caution','Plagë në këmbë',
    'Kontrollo pulset, ndjeshmërinë dhe sa e thellë është plaga. Merr mostër nga baza e saj. Fillo antibiotikun dhe hiqe peshën nga plaga.',
    'Ulçerë me ethe ose sepsë, ishemi, infeksion i thellë apo gangrenë: fillo antibiotikun në venë dhe thirr kirurgun po atë ditë. Për problemet e tjera aktive NICE kërkon ekipin e këmbës diabetike brenda 1 dite pune.',
    'NG19 · 1.4.1|NG19 · 1.4.2|NG19 · 1.6');

  // Plain wording. The full reference text stays in each step.
  Object.assign(caption,{
    triage:'Mat glukozën tani.\n{hypo|Hipoglikemi}: <4 mmol/L ose simptoma.\nDyshim për {DKA}, trajtoje menjëherë: të vjella, frymëmarrje e thellë, konfuzion ose ketone >3 mmol/L në gjak.',
    swallow:'Nëse jo: asgjë nga goja.\nJep glukozë në venë ose glukagon.',
    hospital:'Dyshim për {DKA}, ose {ketones|ketone} >3 mmol/L në gjak, ose >2+ në urinë.\nFillo NaCl 0,9% dhe mat kaliumin.\nPastaj jep insulinë në venë, 0,1 njësi/kg në orë.',
    risk:'I sëmurë ose me glukozë të lartë? Mat {ketones|ketonet}.\nPo, nëse ka një nga këto:\n• ketone 1,6–3 mmol/L\n• ketone 0,6–1,5 mmol/L dhe ndihet keq\n• glukozë e lartë që nuk ulet me insulinë',
    oral:'Jep p.sh. një gotë të vogël lëng frutash.\nMate glukozën pas 10–15 minutash.\nEnde <4 mmol/L? Përsërite dhe kontrollo pas 10 minutash.',
    rescue:'Asgjë nga goja.\nJep glukozë 20%, 100 ml në venë për 15 minuta.\nNuk ka venë? Jep {glucagon|glukagon} 1 mg në muskul.\nMate prapë pas 10 minutash.',
    contact:'Ketone 1,6–3 mmol/L: jep insulinë të shpejtë, 10% e dozës ditore.\nMat prapë glukozën dhe ketonet pas 2 orësh.\nInsulina bazale nuk ndalet.',
    stage:'Etje, urinim i shpeshtë, lodhje dhe rënie në peshë?\nMate glukozën menjëherë.',
    newOnset:'Glukozë e lartë me dyshim për tip 1? Mat {ketones|ketonet} dhe fillo insulinën po sot.\nMos e vono trajtimin për të sqaruar tipin.',
    existing:'Shiko vaktet, aktivitetin, injeksionet, matjet dhe hipoglikemitë.\nMos e ndërprit insulinën bazale gjatë sëmundjes.',
    classify:'Mat {antibodies|autoantitrupat specifikë} në diagnozë.\nRezultati negativ nuk e përjashton tipin 1.',
    uncertain:'Autoantitrupa negativë? Shqyrto {peptide|peptidin C} pa agjërim, bashkë me glikeminë.\nTrajtimi nuk pret rezultatin.',
    plan:'Fillo kujdesin pa vonesë.\nQë në diagnozë: kontrollo retinën dhe këmbët.',
    regimen:'{basal|Insulinë bazale} çdo ditë.\n{bolus|Insulinë e shpejtë} para çdo vakti.\nDoza caktohet për secilin pacient.',
    education:'{carbs|Numërimi i karbohidrateve}, ndërrimi i vendit të injeksionit dhe {sick|plani gjatë sëmundjes}.\nMos e ndërprit insulinën bazale edhe kur nuk ha.',
    sensor:'Ofro {CGM|sensor të glukozës (CGM)} sipas nevojave dhe dëshirës së pacientit.',
    continuous:'{CGM|Sensor} në kohë reale ose me skanim.\nMbaj edhe shirita për matje nga gishti.',
    finger:'Të paktën 4 herë në ditë: para çdo vakti dhe para gjumit.',
    goals:'Në zgjim: 5–7 mmol/L\nPara vakteve të tjera: 4–7 mmol/L\n≥90 minuta pas ngrënies: 5–9 mmol/L',
    response:'Mat {HbA1c} çdo 3–6 muaj.\nSynimi i NICE: ≤48 mmol/mol (6,5%), nëse është i sigurt.\nPërparësi ka parandalimi i hipoglikemisë.',
    lows:'Rishiko dozat, vaktet dhe aktivitetin.\nA i dallon pacienti {awareness|shenjat e hipoglikemisë}?',
    stable:'Rishiko matjet, tolerancën dhe nevojat për edukim.',
    variable:'Para se ta ndryshosh planin, kontrollo teknikën, vendet e injektimit, vetëmatjet dhe mënyrën e jetesës.',
    specialist:'Shqyrto {pump|pompën} ose {loop|sistemin hibrid} sipas kritereve.\nHipoglikemi të rënda që pacienti nuk i dallon mirë? Ofro pompë ose sensor në kohë reale.',
    annual:'Tensioni, lipidet, {ACR}, {eGFR} dhe {TSH}.\nKëmbët, vendet e injektimit dhe {awareness|njohja e hipoglikemisë}.\nSiguro ndjekjen e retinës.',
    vision:'Mat shikimin në secilin sy.\nKontrollo bebëzat dhe fundusin menjëherë.',
    routine:'Cakto vizitën e radhës dhe kontrollin e {HbA1c} pas 3–6 muajsh.',
    foot:'Kontrollo pulset, ndjeshmërinë dhe sa e thellë është plaga.\nMerr mostër nga baza e saj.\nFillo antibiotikun dhe hiqe peshën nga plaga.'
  });
  // Two columns of one flowchart. A box names the steps of the graph it stands for.
  const still = {type:'ask',title:'A erdhi glukoza në synim?',say:'5–7 mmol/L në zgjim dhe 4–7 para vakteve.',nodes:['goals'],down:'Jo',side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',nodes:['stable']}]};
  const flow = [
    {id:'diagnosis',title:'Diagnoza',steps:[
      {type:'start',title:'Dyshim për diabet tip 1'},
      {type:'ask',title:'A ka shenja urgjence?',say:'Glukozë nën 4, të vjella, frymëmarrje e thellë, konfuzion ose ketone mbi 3 mmol/L.',nodes:['triage'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Trajto urgjencën tani',say:'Hipoglikemi ose ketoacidozë.',nodes:['swallow','rescue','oral','hospital'],go:'acute'}]},
      {type:'ask',title:'A janë ketonet 1,6–3 mmol/L?',say:'Ose glukoza e lartë nuk ulet me insulinë.',nodes:['risk'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Jep insulinë shtesë',say:'10% e dozës ditore, si insulinë e shpejtë. Mat prapë pas 2 orësh.',nodes:['contact'],go:'acute-sick'}]},
      {type:'ask',title:'A është diabet i ri?',say:'Etje, urinim i shpeshtë, rënie në peshë dhe glukozë e lartë.',nodes:['stage'],down:'Po',
        side:[{when:'Jo',type:'do',title:'Kontrollo insulinën që merr',say:'Shiko si injekton, si e mat dhe a ka hipoglikemi.\nVazhdo te hapi 2.',nodes:['existing']}]},
      {type:'do',title:'Fillo insulinën sot',say:'Mat ketonet dhe autoantitrupat. Mos e prit rezultatin për ta filluar trajtimin.',nodes:['newOnset']},
      {type:'ask',title:'A është i paqartë tipi?',say:'Autoantitrupat negativë nuk e përjashtojnë tipin 1.',nodes:['classify'],down:'Jo',
        side:[{when:'Po',type:'do',title:'Shqyrto peptidin C',say:'Mate bashkë me glukozën. Insulina vazhdon.',nodes:['uncertain']}]},
      {type:'do',title:'Kontrollo sytë dhe këmbët',say:'Bëje që në diagnozë, jo pas një viti.',nodes:['plan']}
    ]},
    {id:'treatment',title:'Insulina hap pas hapi',steps:[
      {type:'med',step:true,title:'Fillo me dy insulina',give:[['basal','bolus']],nodes:['regimen'],open:'first',
        say:'Shembull për 70 kg: 17 njësi {basal|insulinë bazale} dhe nga 6 njësi {bolus|insulinë e shpejtë} para 3 vakteve.',
        side:[{type:'do',title:'Mësoja pacientit',say:'Injektimin, karbohidratet, hipoglikeminë dhe matjen: me sensor, ose 4 herë në ditë nga gishti.',nodes:['education','sensor','continuous','finger']}]},
      still,
      {type:'med',step:true,title:'Rregullo dozën',open:'change',nodes:['goals'],
        say:'E lartë në mëngjes? Rrite {basal|insulinën bazale}.\nE lartë para drekës? Rrite {bolus|insulinën e shpejtë} të mëngjesit.\nE ulët? Ule po atë dozë.\nNdrysho 1–4 njësi njëherësh.',
        side:[{type:'care',title:'Ka hipoglikemi të shpeshta?',say:'Ule dozën së pari. Pyete a i ndien shenjat.',nodes:['lows']}]},
      {type:'ask',title:'A është HbA1c deri në 6,5%?',say:'Mate çdo 3–6 muaj. Synimi mund të jetë më i butë, kur ka hipoglikemi.',nodes:['response'],down:'Jo',side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',nodes:['stable']}]},
      {type:'med',step:true,title:'Ndërro insulinën bazale (Semglee)',give:[['ultra']],open:'second',nodes:['variable'],
        say:'Kontrollo së pari si injekton. Pastaj jep Tresiba në vend të Semglee, sidomos kur ka hipoglikemi natën.'},
      still,
      {type:'med',step:true,title:'Shqyrto pompën',open:'pump',nodes:['specialist'],
        say:'Kur HbA1c mbetet 8,5% ose më lart, ose kur hipoglikemitë ia pengojnë jetën e përditshme.'},
      {type:'end',title:'Kontrollo një herë në vit',say:'Sytë, këmbët, veshkat, tensionin, lipidet dhe tiroiden.',nodes:['annual','routine'],
        side:[{type:'red',title:'Humbje e papritur e shikimit',say:'Shiko fundusin tani. Okulisti e trajton sot.',nodes:['vision'],item:'eye'},
          {type:'red',title:'Plagë në këmbë',say:'Merr mostër, fillo antibiotikun dhe hiqe peshën nga plaga.',nodes:['foot'],item:'foot'}]}
    ]}
  ];

  // How the doses are worked out. Short rows on the page, the full text opens on a click.
  // One fixed example (70 kg) so that every figure can be checked by hand. See docs.
  const dosing = {
    list:['lunch','switch','technique','third'],
    lines:{items:[
      {id:'first',tag:'Linja e parë',title:'Bazal–bolus',eg:'Semglee + NovoRapid',
        short:'Bazale 1 herë në ditë dhe e shpejtë para çdo vakti.',
        more:[
          ['Kujt i jepet','Çdo të rrituri me diabet tip 1, që në diagnozë.\nMos fillo vetëm me insulinë bazale, vetëm me insulinë të shpejtë ose me përzierje.'],
          ['Çka jepet','• {basal|Insulinë bazale}: 1 herë në ditë, çdo ditë në të njëjtën orë\n• {bolus|Insulinë e shpejtë}: menjëherë para çdo vakti\nNë grupin e shpejtë është edhe Apidra (glulizinë).'],
          ['Cilën ta zgjedhësh?','NICE i hoqi në dhjetor 2026 rekomandimet se cila zgjidhet e para. Tani nuk ka renditje zyrtare mes tyre.\n• Semglee (glarginë 100): 1 herë në ditë\n• Tresiba (degludek): kur ka hipoglikemi natën, orar të çrregullt ose kur injeksionin e jep dikush tjetër\n• Levemir (detemir): mos e fillo, sepse prodhimi ndalet në fund të dhjetorit 2026'],
          ['Sa jepet','Shembull për 70 kg: 0,5 × 70 = 35 njësi në ditë.\n• {basal|insulinë bazale}: 17 njësi\n• {bolus|insulinë e shpejtë}: nga 6 njësi para 3 vakteve\nMë poshtë shihet si llogaritet.']],
        refs:['1.7.1','1.7.2','1.7.10','1.7.11','NG17 · Ndryshimet','ADA 2026 · Kreu 9']},
      {id:'second',tag:'Linja e dytë',title:'Ndërro insulinën bazale (Semglee)',eg:'Tresiba',
        short:'Kontrollo teknikën. Pastaj insulinë tjetër bazale ose pompë.',
        more:[
          ['Kur','{HbA1c} mbi synim, ose hipoglikemi që përsëriten.'],
          ['1. Kontrollo para se ta ndryshosh dozën','• teknikën dhe vendet e injektimit\n• si e mat glukozën dhe si i llogarit dozat\n• vaktet dhe mënyrën e jetesës\n• shëndetin mendor dhe problemet sociale'],
          ['2. Ndërro insulinën bazale','Ka hipoglikemi natën ose orar të çrregullt? Shqyrto {ultra|insulinën bazale} me veprim shumë të gjatë.\nKur kalon në të, shqyrto ulje 20% të dozës.'],
          ['Nëse nuk mjafton','Shqyrto pompën ose sistemin hibrid.'],
          ['Mos shto SGLT2i','Ky grup (empagliflozina, dapagliflozina) e rrit rrezikun e {DKA|ketoacidozës} në diabetin tip 1.']],
        refs:['1.7.22','1.7.26','ADA 2026 · Kreu 9','SmPC · Tresiba']},
      {id:'pump',title:'Pompa dhe sistemi hibrid',
        more:[
          ['Kur','• {pump|Pompë}: hipoglikemi që e pengojnë jetën e përditshme, ose HbA1c ≥69 mmol/mol (8,5%) me bazal–bolus\n• {loop|Sistem hibrid}: HbA1c ≥58 mmol/mol (7,5%) ose hipoglikemi që e pengojnë jetën, edhe me kujdesin më të mirë me pompë ose sensor\nKëto janë kriteret e NICE. Verifiko çka ofrohet në Kosovë.'],
          ['Shtesë: metformina','Shqyrtoje vetëm bashkë me insulinën, kur BMI është ≥25 kg/m² dhe pacienti do kontroll më të mirë me më pak insulinë.\nShembull: Glucophage 500 mg, 2–3 herë në ditë, me ushqim.\nNë diabetin tip 1 është përdorim jashtë indikacionit. Mos e jep me eGFR <30 mL/min.'],
          ['Para pompës','Kontrollo teknikën, dozat dhe mënyrën e jetesës.']],
        refs:['1.7.22','1.7.24','1.7.25','NICE TA151 · Pompa','SmPC · Glucophage']},
      {id:'third',title:'Pacienti nuk mund të injektohet 4 herë',eg:'NovoMix 30',
        short:'Jep përzierje 2 herë në ditë, para mëngjesit dhe para darkës.',
        more:[
          ['Kur','Kur disa injeksione në ditë nuk janë të mundura.\nNuk është fillimi i duhur te diagnoza e re.'],
          ['Çka jepet','Sipas NICE, shqyrto së pari përzierje humane, 2 herë në ditë.\nNëse shkakton hipoglikemi që e pengojnë jetën, provo përzierje analoge (NovoMix 30).'],
          ['Sa jepet','Nevoja e zakonshme për të gjitha insulinat është 0,5–1,0 njësi/kg/ditë. NovoMix 30 e mbulon krejt ose një pjesë të saj.\nRregulloje dozën sipas glukozës para vakteve.'],
          ['Kufizimi','Vaktet duhet të jenë çdo ditë në të njëjtën orë dhe me sasi të ngjashme.\nHipoglikemia pasdite ose natën është më e shpeshtë.']],
        refs:['1.7.2','1.7.13','1.7.14','SmPC · NovoMix 30','ADA 2026 · Kreu 9']}
    ]},
    day:{title:'Sa njësi? Shembull: pacient me 70 kg',
      say:'Pesha × 0,5 jep 35 njësi në ditë. Gjysma është insulinë bazale. Gjysma tjetër është insulinë e shpejtë, e ndarë në 3 vakte.',
      doses:{basal:17,meal:6},
      figures:[
        {id:'total',value:'35',unit:'njësi në ditë',short:'70 kg × 0,5',title:'Sa insulinë në ditë?',
          more:[
            ['Llogaria','70 kg × 0,5 njësi/kg = 35 njësi në ditë, për të gjitha insulinat bashkë.'],
            ['Sa njësi për kilogram?','• Fillimi i zakonshëm: 0,4–0,5 njësi/kg/ditë\n• Diagnozë e re: 0,2–0,6, më pak kur nuk ka ketoacidozë\n• Nevoja e mëvonshme: 0,4–1,0'],
            ['Kur duhet më pak','Me veshka ose mëlçi të dëmtuar nevoja mund të ulet.\nTe të moshuarit mat më shpesh dhe përshtate dozën.'],
            ['Kur duhet më shumë','Në pubertet, gjatë sëmundjes dhe në ditët para menstruacioneve.']],
          refs:['ADA 2026 · Kreu 9','SmPC · NovoRapid']},
        {id:'basalDose',value:'17',unit:'bazale (Semglee)',short:'1 herë në ditë',title:'Insulina bazale (Semglee): 17 njësi',
          more:[
            ['Llogaria','Gjysma e 35 është 17,5. Rrumbullakose poshtë: 17 njësi.\nMë vonë insulina bazale është zakonisht 30–50% e dozës ditore.'],
            ['Kur jepet','1 herë në ditë, gjithmonë në të njëjtën orë, p.sh. në orën 22.\nJepet edhe kur pacienti nuk ha ose është i sëmurë.'],
            ['Çka mbulon','Natën dhe kohën mes vakteve.'],
            ['A është e saktë?','Shiko glukozën në mëngjes, para ngrënies. Synimi është 5–7 mmol/L.']],
          refs:['ADA 2026 · Kreu 9','SmPC · Semglee','1.6.22']},
        {id:'mealDose',value:'6 + 6 + 6',unit:'e shpejtë (NovoRapid)',short:'para 3 vakteve',title:'Insulina e shpejtë (NovoRapid): nga 6 njësi',
          more:[
            ['Llogaria','35 − 17 = 18 njësi. Të ndara në 3 vakte, nga 6.'],
            ['Kur jepet','Menjëherë para vaktit.\nFillon pas 10–20 minutash, vepron më fort pas 1–3 orësh dhe zgjat 3–5 orë.\nMos e jep rregullisht pas ngrënies.'],
            ['Pacienti nuk ha?','Nuk e merr dozën e atij vakti.\nInsulinën bazale e merr gjithmonë.'],
            ['Glukoza <4 mmol/L para vaktit?','Trajto së pari {hypo|hipoglikeminë}.\nInsulina e shpejtë pret derisa glukoza të kthehet në synim.'],
            ['Më saktë se 6 + 6 + 6','Llogarit karbohidratet e vaktit, si te shembulli i drekës.']],
          refs:['ADA 2026 · Kreu 9','SmPC · NovoRapid','1.7.10','1.7.11']}
      ]},
    meal:{
      item:{id:'lunch',title:'Sa njësi jepen para një vakti?',
        short:'Shembull: 5 njësi për ushqimin + 2 për glukozën e lartë = 7 njësi.',
        lead:'Dreka ka 70 g karbohidrate dhe glukoza është 13 mmol/L.',
        sum:[['5','për ushqimin'],['2','për glukozën e lartë'],['7','njësi para drekës']],
        more:[
          ['1. Karbohidratet','500 ÷ 35 ≈ 14. Pra 1 njësi mbulon rreth 14 g.\n70 g ÷ 14 = 5 njësi.'],
          ['2. Glukoza e lartë','100 ÷ 35 ≈ 3. Pra 1 njësi e ul glukozën rreth 3 mmol/L.\nNga 13 në 7 mmol/L janë 6. Prandaj 6 ÷ 3 = 2 njësi.'],
          ['3. Bashkë','5 + 2 = 7 njësi, menjëherë para drekës.'],
          ['Nga vijnë 35, 500 dhe 100?','35 është doza ditore e këtij pacienti.\n500 dhe 100 janë rregulla të përafërta për fillim. Rregulloji sipas matjeve.'],
          ['Kujdes','Doza e shpejtë vepron 3–5 orë.\nLlogarite atë që ende vepron, para se ta përsëritësh korrigjimin.']],
        refs:['Formulat 500 dhe 100','Formulat · Penat e lidhura','ADA 2026 · Kreu 9','1.6.22']}},
    adjust:{
      item:{id:'change',title:'Rregullo dozën',short:'Ndrysho 1–4 njësi, 1–2 herë në javë.',
        more:[
          ['Cilën dozë ndryshon?','• E lartë në mëngjes, para ngrënies: insulinën bazale\n• E lartë para drekës: dozën e mëngjesit\n• E lartë para darkës: dozën e drekës\n• E lartë para gjumit: dozën e darkës'],
          ['Rregulli','• E lartë: rrite dozën përkatëse\n• E ulët: ule dozën përkatëse\nHipoglikemia rregullohet e para.'],
          ['Sa','5–10% ose 1–4 njësi. Disa pacientë kanë nevojë për 10–20%.'],
          ['Sa shpesh','1–2 herë në javë, sipas matjeve të 3–4 ditëve të fundit.'],
          ['Shembull','Insulina bazale është 17 njësi. Glukoza në mëngjes del 9 mmol/L disa ditë me radhë.\n10% e 17 është rreth 2, pra doza e re është 19 njësi.\nKa hipoglikemi natën? Ule në 15 njësi.'],
          ['Para se ta rritësh insulinën bazale','Shiko glukozën gjatë natës. Nëse bie natën, mos e rrit.']],
        refs:['ADA 2026 · Kreu 9','1.6.22']}},
    cases:{title:'Kur të duhet më shumë',items:[
      {id:'switch',title:'Ndërrohet insulina bazale',short:'Disa ndërrime kërkojnë më pak njësi.',
        more:[
          ['Sa njësi','• NPH 2 herë në ditë → Semglee: ule 20–30%\n• Toujeo → Semglee: ule rreth 20%\n• Semglee → Toujeo: njësi për njësi, ndonjëherë 10–18% më shumë\n• Insulinë tjetër bazale → Tresiba: shqyrto ulje 20%'],
          ['Shembull','Semglee 17 njësi → Tresiba: 17 − 20% ≈ 13,6, pra 13–14 njësi.'],
          ['Kujdes','Glargina 100 dhe glargina 300 nuk janë të barabarta.\nShkruaje insulinën me emrin e prodhimit.\nMat më shpesh gjatë javëve të para.']],
        refs:['SmPC · Semglee','SmPC · Toujeo','SmPC · Tresiba','1.7.9']},
      {id:'technique',title:'Si injektohet',short:'Nën lëkurë, me gjilpërë 4 mm. Ndërro vendin.',
        more:[
          ['Ku','Në bark, kofshë, vithe ose krahun e sipërm.'],
          ['Si','• Gjilpërë 4 mm, që të mos hyjë në muskul\n• Ndërro vendin çdo herë\n• Mos injekto në gunga të buta, sepse aty insulina përthithet çrregullt'],
          ['Penat','Mos e përziej dhe mos e hollo insulinën bazale me insulinë tjetër.\nKontrollo emrin dhe përqendrimin para çdo doze.']],
        refs:['ADA 2026 · Kreu 9','1.7.19','SmPC · Semglee']}
    ]},
    note:'Shembujt tregojnë si bëhet llogaria. Nuk janë dozë për një pacient të caktuar.'
  };

  return {
    id:'ng17',root:'triage',status:'draft',reviewedAt:null,reviewedBy:null,sourceCheckedAt:'2026-12-22',
    population:'Të rritur ≥18 vjeç jashtë shtatzënisë. Vlerësimi fillestar dhe ndjekja ambulatore.',
    localAlignment:'Pa miratim klinik vendor. Kontrollo protokollet lokale të urgjencës dhe të insulinoterapisë.',
    source:{title:'Type 1 diabetes in adults: diagnosis and management',version:'NICE NG17',url:base,
      published:'2015-08-26',updated:'2022-08-17',sections:'1.1–1.4, 1.6–1.7, 1.9–1.10, 1.12 dhe 1.14. Ndryshim në dhjetor 2026 për insulinën bazale. NHS për triazhin dhe NG19 për këmbën diabetike.'},
    links,chapters,nodes,edges,classes,meds,terms,
    sheet:{flow,caption,dosing,examples:['basal','ultra','bolus','glucagon'],
      heads:{oral:'Jep lëng frutash ose sheqer',rescue:'Jep glukozë në venë ose glukagon',existing:'Kontrollo insulinën që merr',classify:'A është i paqartë tipi?',regimen:'Fillo me dy insulina',education:'Mësoja pacientit këto',sensor:'A do pacienti sensor?',goals:'Sa duhet të jetë glukoza?',response:'A funksionon trajtimi?',lows:'Rishiko dozat dhe vaktet',stable:'Funksionon: vazhdo njësoj',variable:'Kontrollo si injekton',annual:'Kontrollo një herë në vit',routine:'Cakto vizitën e radhës'},
      medsTitle:'Barnat e përmendura',
      medsIntro:'Përqendrimi në penë nuk është doza e injeksionit. Prek barin për kufizimet dhe monitorimin.',
      note:total,noteSource:'SmPC · NovoRapid'}
  };
});
