/* Adult J44. Reference material only. One fixed worked example. No patient data, dose calculator or Rx. */
(function (root, build) {
  const graph = build();
  if (typeof module === 'object') module.exports = graph;
  else {
    root.DRxPathwayData.pathways.ng115 = graph;
    root.DRxSheets.ng115 = graph.sheet;
  }
})(globalThis, () => {
  'use strict';
  const page = 'https://www.nice.org.uk/guidance/ng115/chapter/Recommendations';
  const smpc = id => 'https://www.medicines.org.uk/emc/product/'+id+'/smpc';
  const links = {
    'NICE NG115':'https://www.nice.org.uk/guidance/ng115',
    'NICE NG114 · Antibiotikët':'https://www.nice.org.uk/guidance/ng114/chapter/Recommendations',
    'GOLD 2027':'https://goldcopd.org/2027-gold-report-and-pocket-guide/',
    'BTS · Oksigjeni':'https://pmc.ncbi.nlm.nih.gov/articles/PMC5531304/',
    'SIGN 158 · Barna që nuk jepen':'https://www.sign.ac.uk/media/2342/sign-158-2024-british-guideline-on-the-management-of-asthma-may-2025.pdf#page=37',
    'SmPC · Ventolin':smpc(850), 'SmPC · Ultibro':smpc(3496), 'SmPC · Spiriva':smpc(1693), 'SmPC · Symbicort':smpc(1327), 'SmPC · Trimbow':smpc(761),
    'SmPC · Azithromycin':smpc(2272), 'SmPC · Prednisolone':smpc(2427), 'SmPC · Amoxicillin':smpc(526), 'SmPC · Doxycycline':smpc(13082),
    'SmPC · Carbocisteine':smpc(13511), 'SmPC · Nicorette':smpc(6205)
  };

  const long = 'Trajtim i vazhdueshëm, me rishikim të paktën një herë në vit.';
  const adult = 'Vetëm për të rritur në këtë udhëzues. COPD nuk trajtohet kështu te fëmijët.';
  const child = 'Vetëm për të rritur në këtë udhëzues. Dozimi pediatrik kërkon protokoll të veçantë.';
  const meds = {
    R03AC02:{
      atc:'R03AC02', name:'Salbutamol', source:'Ventolin Evohaler 100 µg · SmPC UK §§4.1–4.5', url:smpc(850), date:'2026-09-11',
      form:'Ventolin Evohaler · 100 µg për inhalim · spraj nën presion',
      indication:'Lehtësim i shpejtë i frymëmarrjes së vështirë kur bronket janë ngushtuar.',
      start:'1 inhalim, sipas nevojës 2.', max:'8 inhalime në 24 orë.',
      frequency:'Vetëm kur merr frymë keq. Vepron brenda 5 minutash dhe zgjat 4–6 orë.', duration:'Mbetet bar për simptomat e papritura në çdo hap.',
      renal:'SmPC nuk jep dozë të veçantë.', hepatic:'SmPC nuk jep dozë të veçantë.',
      contra:'Mbindjeshmëri. Nuk jepet për ta ndalur lindjen e parakohshme.',
      interactions:'Beta-bllokuesi (propranolol) zakonisht nuk jepet bashkë me të. Kortikosteroidi dhe diuretiku (indapamid) mund ta ulin edhe më shumë kaliumin.',
      monitor:'Sa herë e përdor. I duhet gjithnjë e më shpesh? Kontrolloje më herët.',
      pediatric:child,
      example:{amount:'1–2 inhalime',schedule:'kur merr frymë keq',note:'Deri në 8 inhalime në 24 orë. Mbetet edhe kur shtohen barna të tjera.'}
    },
    R03AL04:{
      atc:'R03AL04', name:'Indakaterol/glikopironium', source:'Ultibro Breezhaler 85/43 · SmPC UK §§4.1–4.5', url:smpc(3496), date:'2021-01-01',
      form:'Ultibro Breezhaler · kapsulë me pluhur për inhalim · 110/50 µg në kapsulë, 85/43 µg për inhalim',
      indication:'Trajtim i përditshëm i simptomave të COPD-së te të rriturit. Nuk është për astmë.',
      start:'1 kapsulë, 1 herë në ditë, në të njëjtën orë.', max:'1 kapsulë në ditë.',
      frequency:'1 herë në ditë. Doza e harruar merret po atë ditë, por kurrë 2 në një ditë.', duration:long,
      renal:'eGFR ≥30: pa ndryshim. eGFR <30 ose dializë: vetëm kur dobia është më e madhe se rreziku.', hepatic:'Pa ndryshim në dëmtim të lehtë ose mesatar. Në dëmtim të rëndë jepet me kujdes, sepse nuk ka të dhëna.',
      contra:'Mbindjeshmëri. Nuk përdoret për simptomat e papritura.',
      interactions:'Mos e jep bashkë me LABA ose LAMA tjetër. Beta-bllokuesi (bisoprolol) jepet vetëm kur duhet, me kujdes. Beta-bllokuesin (timolol) si pika për sy shmange. Me kortikosteroid ose diuretik (indapamid) mund të bjerë kaliumi.',
      monitor:'Glaukoma, prostata dhe mbajtja e urinës. Pulsi dhe aritmitë. Glukoza në fillim, kur ka diabet.',
      pediatric:adult,
      example:{amount:'1 kapsulë',schedule:'1 herë në ditë, në të njëjtën orë',note:'Kapsula thithet me inhalatorin e vet. Nuk gëlltitet.'}
    },
    R03BB04:{
      atc:'R03BB04', name:'Tiotropium', source:'Spiriva 18 µg · SmPC UK §§4.1–4.5', url:smpc(1693), date:'2023-03-01',
      form:'Spiriva · 18 µg · kapsulë me pluhur për inhalim, me HandiHaler',
      indication:'Trajtim i përditshëm i simptomave të COPD-së.',
      start:'1 kapsulë, 1 herë në ditë, në të njëjtën orë.', max:'1 kapsulë në ditë.',
      frequency:'1 herë në ditë.', duration:long,
      renal:'Klirensi i kreatininës ≤50 ml/min: vetëm kur dobia është më e madhe se rreziku.', hepatic:'Pa ndryshim doze.',
      contra:'Mbindjeshmëri, edhe ndaj atropinës ose barnave të ngjashme, p.sh. SAMA. Nuk përdoret për simptomat e papritura.',
      interactions:'Mos e jep bashkë me bar tjetër antikolinergjik, p.sh. SAMA ose LABA/LAMA.',
      monitor:'Glaukoma, prostata dhe mbajtja e urinës. Kujdes pas infarktit në 6 muajt e fundit, me aritmi të rrezikshme ose me insuficiencë të rëndë të zemrës. Pluhuri të mos bjerë në sy.',
      pediatric:adult,
      example:{amount:'1 kapsulë',schedule:'1 herë në ditë, në të njëjtën orë',note:'Kapsula 18 µg thithet me inhalatorin e vet. Nuk gëlltitet.'}
    },
    R03AK07:{
      atc:'R03AK07', name:'Budezonid/formoterol', source:'Symbicort Turbohaler 200/6 · SmPC UK §§4.1–4.5', url:smpc(1327), date:'2023-03-21',
      form:'Symbicort Turbohaler · 160/4,5 µg për inhalim (200/6) · pluhur për inhalim',
      indication:'COPD me FEV₁ nën 70% pas bronkodilatatorit dhe me përkeqësime, edhe pse merr bronkodilatator rregullisht.',
      start:'2 inhalime, 2 herë në ditë.', max:'2 inhalime, 2 herë në ditë në COPD.',
      frequency:'2 herë në ditë, edhe kur ndihet mirë.', duration:long,
      renal:'Nuk ka të dhëna.', hepatic:'Nuk ka të dhëna. Në cirrozë të rëndë pritet përqendrim më i lartë në gjak.',
      contra:'Mbindjeshmëri ndaj budezonidit, formoterolit ose laktozës, e cila përmban pak proteina të qumështit.',
      interactions:'Ketokonazoli, itrakonazoli, barnat e HIV-it dhe makrolidi (klaritromicinë) e rrisin budezonidin në gjak. Beta-bllokuesi (timolol), edhe si pika për sy, ia dobëson efektin. Me diuretik (indapamid) mund të bjerë kaliumi.',
      monitor:'Pneumonia: rreziku është më i lartë me ICS. Pacienti e shpëlan gojën me ujë pas dozës. Kujdes me hipertiroidizëm, diabet, kalium të ulët dhe sëmundje të rëndë të zemrës.',
      pediatric:adult,
      example:{amount:'2 inhalime',schedule:'2 herë në ditë',note:'Pacienti e shpëlan gojën me ujë pas dozës.'}
    },
    R03AL09:{
      atc:'R03AL09', name:'Beklometazon/formoterol/glikopironium', source:'Trimbow 87/5/9 · SmPC UK §§4.1–4.5', url:smpc(761), date:'2022-07-05',
      form:'Trimbow · 87/5/9 µg për inhalim · spraj nën presion',
      indication:'COPD mesatare ose e rëndë, kur nuk mjafton LABA/LAMA ose LABA/ICS.',
      start:'2 inhalime, 2 herë në ditë.', max:'2 inhalime, 2 herë në ditë. Kjo është edhe doza më e lartë.',
      frequency:'2 herë në ditë, edhe kur ndihet mirë.', duration:long,
      renal:'Pa ndryshim doze me GFR ≥30. GFR <30: vetëm kur dobia është më e madhe se rreziku.', hepatic:'Në dëmtim të rëndë jepet me kujdes, sepse nuk ka të dhëna.',
      contra:'Mbindjeshmëri. Nuk përdoret për simptomat e papritura.',
      interactions:'Mos e jep bashkë me LABA/LAMA. Shmang beta-bllokuesin (timolol), edhe si pika për sy. Kujdes me ritonavir, kobicistat dhe barnat që e zgjasin QT.',
      monitor:'Pneumonia: rreziku është më i lartë me ICS. Glaukoma, prostata dhe mbajtja e urinës. Pacienti e shpëlan gojën pas çdo doze.',
      pediatric:adult,
      example:{amount:'2 inhalime',schedule:'2 herë në ditë',note:'I ka të tri barnat në një inhalator. Pacienti e shpëlan gojën me ujë pas dozës.'}
    },
    J01FA10:{
      atc:'J01FA10', name:'Azitromicinë', source:'Azithromycin 250 mg · SmPC UK §§4.1–4.5', url:smpc(2272), date:'2026-05-13',
      form:'Azithromycin · 250 mg · nga goja',
      indication:'Parandalimi i përkeqësimeve të shpeshta. NICE e lejon, por ky përdorim nuk është në SmPC.',
      start:'250 mg, 3 herë në javë.', max:'250 mg, 3 herë në javë për parandalim.',
      frequency:'3 herë në javë, p.sh. të hënën, të mërkurën dhe të premten.', duration:'Rishikoje pas 3 muajsh, pastaj të paktën çdo 6 muaj. Vazhdoje vetëm kur ndihmon.',
      renal:'GFR ≥10: pa ndryshim. GFR <10: jepet me kujdes.', hepatic:'Pa ndryshim në dëmtim të lehtë ose mesatar. Në dëmtim të rëndë jepet me kujdes, sepse nuk ka të dhëna.',
      contra:'Mbindjeshmëri ndaj një makrolidi. NICE: mos e jep kur QT është e zgjatur.',
      interactions:'Kujdes me barnat që e zgjasin QT, p.sh. amiodaron dhe kinolon. I rrit digoksinën dhe kolkicinën në gjak. Me statinë (atorvastatinë) kujdes për dhimbje muskujsh. Me dabigatran kujdes për gjakderdhje.',
      monitor:'EKG dhe analizat e mëlçisë para fillimit. Dëgjimi dhe zhurma në vesh. Diarreja.',
      pediatric:adult,
      example:{amount:'250 mg',schedule:'3 herë në javë',note:'E fillon pulmonologu, pas EKG-së, analizave të mëlçisë, sputumit dhe CT-së.'}
    },
    H02AB06:{
      atc:'H02AB06', name:'Prednizolon', source:'Prednisolone 5 mg · SmPC UK §§4.1–4.5', url:smpc(2427), date:'2021-05-13',
      form:'Prednisolone · 5 mg · tabletë',
      indication:'Përkeqësimi i COPD-së kur frymëmarrja e pengon në punët e përditshme.',
      start:'30 mg, 1 herë në ditë.', max:'30 mg në ditë në përkeqësimin e COPD-së.',
      frequency:'1 herë në ditë në mëngjes, pas ushqimit. Dozën e parë jepe menjëherë.',
      duration:'5 ditë. Kura e shkurtër ndalet pa e ulur gradualisht. Pas kurave të përsëritura ose të gjata ule gradualisht.',
      renal:'Kujdes në insuficiencë të veshkave.', hepatic:'Në sëmundje të mëlçisë mund të veprojë më fort dhe më gjatë.',
      contra:'Mbindjeshmëri. Infeksion sistemik pa trajtim. Herpes në sy.',
      interactions:'Antikoagulantët: kontrollo INR. NSAID e rrit rrezikun për ulçerë. Rifampicina, fenitoina dhe karbamazepina ia ulin efektin. Barnat e diabetit mund të duan dozë tjetër.',
      monitor:'Glukoza, tensioni, gjumi dhe humori. Kaliumi, kur jepet bashkë me shumë SABA. Osteoporoza, kur kurat janë të shpeshta.',
      pediatric:child,
      example:{amount:'30 mg',schedule:'1 herë në ditë në mëngjes',note:'Vetëm në përkeqësim, 5 ditë. 30 mg janë 6 tableta nga 5 mg.'}
    },
    J01CA04:{
      atc:'J01CA04', name:'Amoksicilinë', source:'Amoxicillin 500 mg · SmPC UK §§4.1–4.5', url:smpc(526), date:'2025-03-25',
      form:'Amoxicillin · 500 mg · kapsulë',
      indication:'Përkeqësimi i COPD-së kur sputumi është i qelbosur.',
      start:'500 mg, 3 herë në ditë.', max:'500 mg, 3 herë në ditë për përkeqësimin e COPD-së.',
      frequency:'Çdo 8 orë.', duration:'5 ditë.',
      renal:'GFR 10–30: më së shumti 500 mg, 2 herë në ditë. GFR <10: më së shumti 500 mg në ditë.', hepatic:'SmPC nuk jep dozë të veçantë.',
      contra:'Alergji ndaj penicilinës. Reaksion i rëndë alergjik ndaj cefalosporinës ose karbapenemit.',
      interactions:'Antikoagulantët: kontrollo INR. Metotreksati mund të rritet në gjak. Me alopurinol shtohen reaksionet në lëkurë.',
      monitor:'Alergjia, para dozës së parë. Diarreja.',
      pediatric:child,
      example:{amount:'500 mg',schedule:'3 herë në ditë',note:'5 ditë, vetëm kur sputumi është i qelbosur.'}
    },
    J01AA02:{
      atc:'J01AA02', name:'Doksiciklinë', source:'Doxycycline 100 mg · SmPC UK §§4.1–4.5', url:smpc(13082), date:'2026-03-17',
      form:'Doxycycline · 100 mg · kapsulë',
      indication:'Përkeqësimi i COPD-së kur sputumi është i qelbosur, edhe kur ka alergji ndaj penicilinës.',
      start:'200 mg ditën e parë, pastaj 100 mg.', max:'200 mg në ditë.',
      frequency:'1 herë në ditë, larg kohës së gjumit, me shumë ujë, ulur ose në këmbë.', duration:'5 ditë gjithsej.',
      renal:'Pa ndryshim doze.', hepatic:'Jepet me kujdes.',
      contra:'Shtatzëni, gjidhënie dhe mbindjeshmëri ndaj tetraciklinave (doksiciklinë).',
      interactions:'Antacidet, kalciumi, hekuri dhe zinku ia ulin përthithjen: merri veç e veç. Antikoagulantët: kontrollo INR. Jo me izotretinoinë. Karbamazepina dhe fenitoina ia shkurtojnë efektin.',
      monitor:'Dielli: lëkura digjet më lehtë. Dhimbja gjatë gëlltitjes. Diarreja.',
      pediatric:child,
      example:{amount:'200 mg',schedule:'ditën e parë, pastaj 100 mg në ditë',note:'5 ditë gjithsej. Merret ulur ose në këmbë, me shumë ujë.'}
    },
    R05CB03:{
      atc:'R05CB03', name:'Karbocisteinë', source:'Carbocisteine 375 mg · SmPC UK §§4.1–4.5', url:smpc(13511), date:'2025-01-24',
      form:'Carbocisteine · 375 mg · kapsulë',
      indication:'Sputum i trashë dhe i shumtë çdo ditë.',
      start:'750 mg, 3 herë në ditë.', max:'2250 mg në ditë.',
      frequency:'3 herë në ditë. Kur përmirësohet: 375 mg, 4 herë në ditë.', duration:'Vazhdoje vetëm kur kolla dhe sputumi pakësohen.',
      renal:'SmPC nuk jep dozë të veçantë.', hepatic:'SmPC nuk jep dozë të veçantë.',
      contra:'Ulçerë aktive në stomak ose duoden. Mbindjeshmëri.',
      interactions:'SmPC nuk përmend ndërveprime. Kujdes me barnat që shkaktojnë gjakderdhje në stomak, p.sh. NSAID.',
      monitor:'Gjakderdhja nga stomaku, sidomos te të moshuarit dhe pas ulçerës. Shfaqet? Ndale barin.',
      pediatric:adult,
      example:{amount:'750 mg',schedule:'3 herë në ditë',note:'750 mg janë 2 kapsula nga 375 mg. Nuk ndihmoi? Ndale.'}
    },
    N07BA01:{
      atc:'N07BA01', name:'Nikotinë', source:'Nicorette Freshmint · SmPC UK §§4.1–4.5', url:smpc(6205), date:'2026-04-13',
      form:'Nicorette Freshmint · 2 mg ose 4 mg · çamçakëz',
      indication:'Ndihmë për ta lënë duhanin.',
      start:'20 cigare në ditë ose më pak: 2 mg. Mbi 20 cigare në ditë: 4 mg.', max:'15 copa në ditë.',
      frequency:'Kur i vjen dëshira për duhan. E përtyp ngadalë dhe e lë të pushojë, rreth 30 minuta.', duration:'Pakësoji copat dora-dorës, derisa të mos i duhen më.',
      renal:'Kujdes në dëmtim të rëndë.', hepatic:'Kujdes në dëmtim mesatar ose të rëndë.',
      contra:'Mbindjeshmëri.',
      interactions:'Kur lihet duhani, teofilina, klozapina dhe ropiniroli mund të rriten në gjak.',
      monitor:'Glukoza më shpesh, kur ka diabet. Kujdes pas infarktit të freskët, me aritmi të rëndë, ulçerë ose epilepsi. Ruhet larg fëmijëve.',
      pediatric:child,
      example:{amount:'1 copë nga 2 mg',schedule:'kur i vjen dëshira për duhan',note:'Deri në 15 copa në ditë. Pi mbi 20 cigare në ditë? Fillo me 4 mg.'}
    }
  };
  const drugClass = (atc,eg,label,title,body,group) => ({atc,eg,label,title,body,group,url:meds[atc].url});
  const classes = {
    saba:drugClass('R03AC02','salbutamol','SABA','Bronkodilatator me veprim të shkurtër','I hap bronket brenda 5 minutash, për 4–6 orë. Jepet vetëm kur merr frymë keq.','Salbutamol.'),
    dual:drugClass('R03AL04','Ultibro','LABA/LAMA','Dy bronkodilatatorë me veprim të gjatë','I hap bronket në dy mënyra, për 24 orë. I pakëson simptomat dhe përkeqësimet.','Indakaterol/glikopironium (Ultibro). Vetëm kjo LABA/LAMA është në listën e barnave të Kosovës.'),
    lama:drugClass('R03BB04','tiotropium','LAMA','Bronkodilatator antikolinergjik me veprim të gjatë','E mban bronkun të hapur për 24 orë. Mjafton kur ka pak simptoma.','Tiotropium.'),
    labaics:drugClass('R03AK07','Symbicort','LABA/ICS','Bronkodilatator dhe bar kundër inflamacionit, në një inhalator','E hap bronkun dhe e qetëson inflamacionin. Në COPD jepet kur ka edhe shenja të astmës.','Budezonid/formoterol (Symbicort) dhe beklometazon/formoterol (Foster).'),
    triple:drugClass('R03AL09','Trimbow','LABA/LAMA/ICS','Tre barna në një inhalator','I hap bronket në dy mënyra dhe e qetëson inflamacionin. Jepet kur përkeqësimet vazhdojnë dhe eozinofilet janë 100/µl ose më shumë.','Beklometazon/formoterol/glikopironium (Trimbow).'),
    macro:drugClass('J01FA10','azitromicinë','Makrolid','Antibiotik për parandalim','Me dozë të vogël 3 herë në javë i pakëson përkeqësimet. E fillon pulmonologu.','Azitromicinë. Për përkeqësimin: klaritromicinë.'),
    ocs:drugClass('H02AB06','prednizolon','Kortikosteroid','Bar i fortë kundër inflamacionit, nga goja','E ul inflamacionin në përkeqësim. Jepet vetëm 5 ditë.','Prednizolon. Në venë: hidrokortizon.'),
    penicillin:drugClass('J01CA04','amoksicilinë','Penicilinë','Antibiotik beta-laktam','Zgjedhje e parë në përkeqësim, kur sputumi është i qelbosur.','Amoksicilinë.'),
    tetra:drugClass('J01AA02','doksiciklinë','Tetraciklinë','Antibiotik për përkeqësimin','Zgjedhje e parë në përkeqësim, edhe kur ka alergji ndaj penicilinës.','Doksiciklinë.'),
    muco:drugClass('R05CB03','karbocisteinë','Mukolitik','Bar që e hollon sputumin','E hollon sputumin, që të dalë më lehtë. Nuk i parandalon përkeqësimet.','Karbocisteinë.'),
    nrt:drugClass('N07BA01','Nicorette','Nikotinë','Zëvendësues i nikotinës','E lehtëson dëshirën për duhan derisa pacienti të mësohet pa të.','Çamçakëz me nikotinë (Nicorette).')
  };
  const term = (title,body,ref) => ({title,body,url:links[ref] || page+'#ng115-'+ref.replaceAll('.','_')});
  const terms = {
    ratio:term('Raporti FEV₁/FVC','Sa pjesë të ajrit e nxjerr pacienti në sekondën e parë. Nën 0,7 pas bronkodilatatorit do të thotë që bronket janë të ngushtuara vazhdimisht.','1.1.5'),
    FEV1:term('Ajri i nxjerrë në sekondën e parë','Matet me spirometri dhe krahasohet me vlerën e pritur për moshën, gjininë dhe gjatësinë.','1.1.26'),
    PEF:term('Rrjedha maksimale e nxjerrjes','Sa shpejt e nxjerr pacienti ajrin. Matet në shtëpi me një aparat të vogël (peak flow).','1.1.21'),
    MRC:term('Shkalla MRC e frymëmarrjes','1: merr frymë keq vetëm në lodhje të madhe. 2: kur nxiton ose në të përpjetë. 3: ec më ngadalë se moshatarët. 4: ndalet pas rreth 100 metrash. 5: nuk del dot nga shtëpia ose lodhet kur vishet.','1.1.3'),
    gases:term('Gazrat në gjakun arterial','Tregojnë PaO₂, PaCO₂ dhe pH. SpO₂ nuk tregon a po mbahet CO₂.','1.2.58'),
    ltot:term('Oksigjeni në shtëpi','Oksigjen me kanjulë për të paktën 15 orë në ditë, për pacientin që e ka PaO₂ vazhdimisht të ulët.','1.2.63'),
    rehab:term('Rehabilitimi pulmonar','Program me ushtrime, mësim për sëmundjen, ushqim dhe ndihmë psikologjike.','1.2.85'),
    plan:term('Plani për përkeqësimin','Një fletë për pacientin: si e di që po rëndohet, çka merr vetë dhe kur lajmëron.','1.2.127')
  };

  const chapters = [], nodes = [], edges = [], caption = {};
  let chapter;
  function section(id,label) {
    chapters.push({id,label,node:id});
    chapter = id;
  }
  // The first text is already the plain wording: one thought per line.
  function add(id,kind,title,body,details,refs,next={}) {
    nodes.push({id,chapter,kind,title,body,details,refs:refs.split('|')});
    caption[id] = body;
    for (const [label,to] of Object.entries(next)) edges.push({from:id,label,to});
  }

  section('flare','Urgjenca');
  add('flare','decision','A u përkeqësua papritur?',
    'Pyet: a merr frymë më keq, a kollitet më shumë dhe a ka më shumë sputum se zakonisht?\nA ndryshoi ngjyra e sputumit?\nMat SpO₂, pulsin dhe frymëmarrjen.',
    'Përkeqësimi vendoset nga klinika.\nPneumonia, embolia pulmonare, insuficienca e zemrës dhe pneumotoraksi duken njësoj. Mendo për to para se ta trajtosh.',
    'NICE NG114 · Antibiotikët|1.3.2|GOLD 2027',{Po:'exacerbation',Jo:'suspect'});
  add('exacerbation','urgent','Trajto përkeqësimin tani',
    'Jep SABA më shpesh se zakonisht.\nJep {ocs|kortikosteroid} 30 mg në ditë, 5 ditë.\nAntibiotikun jepe kur sputumi ndryshon ngjyrë dhe shtohet ose trashet.\nSpO₂ është e ulët? Jep oksigjen me synim 88–92%.',
    'Radha e plotë me doza është te pjesa e urgjencës, nën diagramë.\nPastaj rishiko inhalatorin, duhanin dhe barnat e përditshme.',
    '1.3.8|1.3.14|1.3.16|1.3.27|1.3.42|NICE NG114 · Antibiotikët|BTS · Oksigjeni');

  section('suspect','Diagnoza');
  add('suspect','action','Kur të dyshosh për COPD',
    'Pacienti është mbi 35 vjeç dhe pi ose ka pirë duhan.\nKa të paktën njërën nga këto:\n• merr frymë keq kur lodhet\n• kollitet prej kohësh\n• ka sputum rregullisht\n• ka "bronkit" çdo dimër\n• fishkëllen',
    'Pyet edhe për peshën, zgjimin natën, këmbët e ënjtura dhe pluhurin ose gazrat në punë.\nDhimbja në gjoks dhe kolla me gjak janë të rralla në COPD. Kërko shkak tjetër.',
    '1.1.1|1.1.2|1.1.28',{'Spirometri':'spirometry'});
  add('spirometry','decision','A është FEV₁/FVC nën 0,7?',
    'Bëj spirometri pasi pacienti ka marrë SABA.\n{ratio|FEV₁/FVC} nën 0,7 bashkë me simptomat e vërteton COPD-në.',
    'I moshuar me vlerë nën 0,7, por pa simptoma tipike? Mendo për shkak tjetër.\nI ri me simptoma dhe vlerë mbi 0,7? COPD mbetet e mundur, prandaj ndiqe.',
    '1.1.4|1.1.5|1.1.6|1.1.7',{'Nën 0,7':'tests','0,7 ose më shumë':'notcopd'});
  add('notcopd','caution','Kërko shkak tjetër',
    'Spirometria nuk e vërteton COPD-në.\nMendo për astmë, insuficiencë kardiake, anemi, bronkiektazi ose tumor.\nPi ende duhan? Ndihmoje ta lërë dhe kontrolloje kur shfaqen simptoma të reja.',
    'Astma: simptomat vijnë e shkojnë dhe e zgjojnë natën. Shih udhëzuesin e astmës.\nZemra: bëj EKG dhe peptidet natriuretike.\nKollitet me gjak ose bie në peshë: bëj radiografi dhe CT.',
    '1.1.2|1.1.7|1.1.13|1.1.16|1.1.19');
  add('tests','action','Bëj radiografi dhe hemogram',
    'Radiografia e gjoksit: përjashto tumorin dhe sëmundje të tjera.\nHemogrami: kërko anemi ose poliglobuli dhe shkruaj numrin e eozinofileve.\nMat edhe peshën dhe SpO₂.',
    'Dyshon për zemrën? Bëj EKG dhe peptidet natriuretike, pastaj ekokardiografi.\nFilloi herët, pi pak duhan ose ka raste në familje? Mat alfa-1 antitripsinën.\nSimptomat janë më të rënda se spirometria? Bëj CT.',
    '1.1.15|1.1.16|1.2.57|GOLD 2027',{'Pastaj':'stage'});
  add('stage','action','Vlerëso sa e rëndë është',
    'Shiko {FEV1|FEV₁}, në përqindje të vlerës së pritur:\n• 80% ose më shumë: e lehtë\n• 50–79%: mesatare\n• 30–49%: e rëndë\n• nën 30%: shumë e rëndë\nPyet sa larg ecën ({MRC|shkalla MRC}) dhe sa përkeqësime pati në vitin e fundit.',
    'Bari zgjidhet sipas simptomave dhe përkeqësimeve, jo vetëm sipas FEV₁.\nE lehtë, pa simptoma? Mos e quaj COPD.',
    '1.1.3|1.1.25|1.1.26|1.1.27|1.2.9',{'Para barit':'basics'});

  section('basics','Para barit');
  add('basics','action','Ndihmoje ta lërë duhanin',
    'Lënia e duhanit e ndryshon ecurinë e COPD-së më shumë se çdo gjë tjetër.\nPyete në çdo vizitë dhe jepi ndihmë, p.sh. {nrt|nikotinë}.\nVaksinoje kundër gripit çdo vit dhe kundër pneumokokut.\nEc më ngadalë se moshatarët? Jepi {rehab|rehabilitim pulmonar}.',
    'Rehabilitimi nuk bëhet me anginë të paqëndrueshme, pas infarktit të freskët ose kur pacienti nuk ecën dot.',
    '1.2.2|1.2.3|1.2.4|1.2.83|1.2.87|GOLD 2027|SmPC · Nicorette',{'Barnat':'asthma'});
  add('asthma','decision','A ka edhe shenja të astmës?',
    'Kërko:\n• astmë ose alergji më parë\n• eozinofile të larta në gjak\n• FEV₁ që ndryshon 400 ml ose më shumë\n• {PEF} që ndryshon 20% ose më shumë gjatë ditës',
    'Me shenja të astmës duhet ICS. Pa to fillo pa ICS, sepse e rrit rrezikun për pneumoni.',
    '1.1.21|1.2.10|1.2.11|1.2.8|GOLD 2027',{Jo:'reliever',Po:'labaics'});

  section('reliever','Barnat hap pas hapi');
  add('reliever','therapy','Hapi 1: SABA kur merr frymë keq',
    'Jep SABA 1–2 inhalime, vetëm kur merr frymë keq.\nMësoja inhalatorin dhe shikoje si e merr.',
    'Deri në 8 inhalime në 24 orë. SABA mbetet edhe në hapat e tjerë, për simptomat e papritura.',
    '1.2.6|1.2.20|1.2.22|SmPC · Ventolin',{'Kontrolli':'enough'});
  add('enough','decision','A mjafton vetëm SABA?',
    'Pyet a merr frymë keq në punët e përditshme dhe a pati përkeqësim.\nNjëra nga këto do të thotë që nuk mjafton.',
    'Vendos sipas simptomave, lëvizjes dhe përkeqësimeve, jo vetëm sipas spirometrisë.',
    '1.2.9|1.2.10',{Po:'stable',Jo:'dual'});
  add('dual','therapy','Hapi 2: shto LABA/LAMA',
    'Jep LABA/LAMA 1 kapsulë, 1 herë në ditë, në të njëjtën orë.\nKapsula thithet me inhalatorin e vet. Nuk gëlltitet.\nSABA mbetet për simptomat e papritura.',
    'Ka pak simptoma? Mjafton LAMA, 1 kapsulë 18 µg, 1 herë në ditë.\nGlaukomë, prostatë e zmadhuar ose vështirësi me urinimin? Jepe me kujdes.',
    '1.2.10|1.2.18|1.2.19|SmPC · Ultibro|SmPC · Spiriva|GOLD 2027',{'Kontrolli':'response'});
  add('labaics','therapy','Me shenja të astmës: LABA/ICS',
    'Jep LABA/ICS 2 inhalime, 2 herë në ditë.\nPacienti e shpëlan gojën me ujë pas çdo doze.\nSABA mbetet për simptomat e papritura.',
    'ICS e rrit rrezikun për pneumoni. Shkruaje në kartelë pse e merr dhe rishikoje të paktën një herë në vit.',
    '1.2.11|1.2.8|1.2.17|SmPC · Symbicort|GOLD 2027',{'Kontrolli':'response'});
  add('response','decision','A u ndalën përkeqësimet?',
    'Përgjigjja është "jo" kur brenda 1 viti pati:\n• 2 përkeqësime mesatare, ose\n• 1 përkeqësim me shtrim në spital\nEdhe kur simptomat e pengojnë çdo ditë.',
    'Përkeqësim mesatar: iu desh kortikosteroid ose antibiotik.\nPara hapit tjetër kontrollo duhanin, inhalatorin, a i merr barnat dhe a ka shkak tjetër, p.sh. insuficiencë kardiake.',
    '1.2.13|1.2.14|1.2.15|1.2.16|NICE NG115',{Po:'stable',Jo:'triple'});
  add('triple','therapy','Hapi 3: kalo në LABA/LAMA/ICS',
    'Shiko së pari eozinofilet në gjak.\nJanë 100/µl ose më shumë? Jep LABA/LAMA/ICS 2 inhalime, 2 herë në ditë.\nJanë nën 100/µl? Mos jep ICS, sepse ndihmon pak dhe e rrit rrezikun për pneumoni. Vazhdo LABA/LAMA dhe kalo te hapi 4.',
    'Kufiri i eozinofileve është nga GOLD. NICE vendos sipas përkeqësimeve dhe simptomave.\nE jep vetëm për simptomat? Provoje 3 muaj. Nuk ndihmoi? Kthehu te LABA/LAMA.\nShkruaje në kartelë pse e merr dhe rishikoje të paktën një herë në vit.',
    '1.2.8|1.2.13|1.2.14|1.2.15|1.2.16|1.2.17|GOLD 2027|SmPC · Trimbow',{'Funksionon':'stable','Nuk funksionon':'azithro'});
  add('azithro','therapy','Hapi 4: shto makrolid',
    'E fillon pulmonologu, kur përkeqësimet vazhdojnë dhe pacienti nuk pi duhan.\nJep makrolid 250 mg, 3 herë në javë.\nPara tij bëj EKG, analizat e mëlçisë, kulturën e sputumit dhe CT të gjoksit.',
    'Jepet zakonisht me 4 ose më shumë përkeqësime në vit, me përkeqësime të zgjatura ose me shtrim në spital.\nQT e zgjatur? Mos e jep.\nRishikoje pas 3 muajsh, pastaj të paktën çdo 6 muaj. Ky përdorim nuk është në SmPC.',
    '1.2.44|1.2.45|1.2.46|1.2.47|1.2.48|1.2.49|1.2.50|SmPC · Azithromycin',{'Ndjekja':'annual'});

  section('stable','Ndjekja');
  add('stable','action','Vazhdo njësoj',
    'Vazhdo të njëjtat barna, edhe kur ndihet mirë.\nKontrollo inhalatorin në çdo vizitë.\nMerr ICS? Shiko të paktën një herë në vit a i duhet ende.',
    'Kur barnat ndihmojnë, nuk ka arsye të ndërrohen vetëm sepse ka të rinj.',
    '1.2.12|1.2.17|1.2.23|GOLD 2027',{'Kontrolli vjetor':'annual'});
  add('annual','decision','A është SpO₂ 92% ose më pak?',
    'Kontrolloje të paktën një herë në vit.\nMat SpO₂, FEV₁ dhe peshën.\nPyet për duhanin, përkeqësimet dhe lëvizjen.\nShiko inhalatorin dhe vaksinat.',
    'Shumë e rëndë (FEV₁ nën 30%)? Kontrolloje të paktën 2 herë në vit.\nFEV₁ ra 500 ml ose më shumë brenda 5 vjetësh? Sëmundja po ecën shpejt, prandaj shihe bashkë me pulmonologun.',
    '1.2.57|1.2.139|1.2.140|1.2.142',{'92% ose më pak':'oxygen','Mbi 92%':'plan'});
  add('oxygen','caution','Shqyrto oksigjen në shtëpi',
    'Mat {gases|gazrat në gjak} 2 herë, me të paktën 3 javë mes tyre, kur COPD është e qetë.\nPaO₂ është nën 7,3 kPa? Jep {ltot|oksigjen në shtëpi}, të paktën 15 orë në ditë.\nPi ende duhan? Mos e jep, sepse mund të marrë zjarr.',
    'PaO₂ 7,3–8 kPa: jepe kur ka edhe poliglobuli, këmbë të ënjtura ose hipertension pulmonal.\nMate edhe kur FEV₁ është nën 30% ose ka cianozë.',
    '1.2.57|1.2.58|1.2.59|1.2.60|1.2.62|1.2.63');
  add('plan','end','Jepi plan për përkeqësimin',
    'Shkruaja çka bën kur rëndohet: më shumë SABA, kortikosteroid dhe, kur sputumi ndryshon, antibiotik.\nPati përkeqësim në vitin e fundit? Le t’i ketë barnat në shtëpi.',
    'Jepi vetëm kur e kupton si dhe kur t’i marrë. Të të lajmërojë sapo t’i marrë.',
    '1.2.126|1.2.127|1.2.128|1.2.132');

  // Two columns of one flowchart. A box names the steps of the graph it stands for.
  const calm = {type:'ask',title:'A u ndalën përkeqësimet?',nodes:['response'],down:'Jo',side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',nodes:['stable']}]};
  const flow = [
    {id:'diagnosis',title:'Diagnoza',steps:[
      {type:'start',title:'Dyshim për COPD',say:'Mbi 35 vjeç, pi ose ka pirë duhan, dhe merr frymë keq, kollitet ose ka sputum prej kohësh.',nodes:['suspect']},
      {type:'ask',title:'A u përkeqësua papritur?',say:'Merr frymë më keq, kollitet më shumë ose ka më shumë sputum se zakonisht.',nodes:['flare'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Trajto përkeqësimin tani',say:'SABA dhe kortikosteroid. Antibiotik kur sputumi është i qelbosur.',nodes:['exacerbation'],go:'acute'}]},
      {type:'ask',title:'A është FEV₁/FVC nën 0,7?',say:'Bëj spirometri pasi pacienti ka marrë SABA.',nodes:['spirometry'],down:'Po',
        side:[{when:'Jo',type:'care',title:'Kërko shkak tjetër',say:'Astmë, insuficiencë kardiake, anemi ose tumor.',nodes:['notcopd'],guide:['Hap udhëzuesin e astmës','J45']}]},
      {type:'do',title:'Bëj radiografi dhe hemogram',say:'Përjashto tumorin dhe shkruaj numrin e eozinofileve. Do të duhet te hapi 3.',nodes:['tests']},
      {type:'do',title:'Vlerëso sa e rëndë është',say:'FEV₁ 80% ose më shumë: e lehtë. 50–79%: mesatare.\n30–49%: e rëndë. Nën 30%: shumë e rëndë.',nodes:['stage']},
      {type:'do',title:'Ndihmoje ta lërë duhanin',say:'Vaksinoje kundër gripit dhe pneumokokut. Ec më ngadalë se moshatarët? Jepi rehabilitim.',nodes:['basics'],open:'smoking'},
      {type:'ask',title:'A ka edhe shenja të astmës?',say:'Astmë ose alergji më parë, eozinofile të larta, ose FEV₁ që ndryshon shumë.',nodes:['asthma'],down:'Jo',
        side:[{when:'Po',type:'med',title:'Fillo LABA/ICS',give:[['labaics']],say:'Nuk mjafton? Kalo te hapi 3.',nodes:['labaics'],open:'overlap'}]}
    ]},
    {id:'treatment',title:'Barnat hap pas hapi',steps:[
      {type:'med',step:true,title:'Fillo SABA',give:[['saba']],nodes:['reliever'],
        say:'Vetëm kur merr frymë keq. Mësoja inhalatorin dhe shikoje si e merr.',
        more:[
          ['Kujt i jepet','Çdo pacienti me COPD, për simptomat e papritura.'],
          ['Sa jepet','1–2 inhalime kur merr frymë keq. Deri në 8 në 24 orë.\nI duhet gjithnjë e më shpesh? Kontrolloje më herët.'],
          ['Inhalatori','Jepja vetëm pasi ta ketë mësuar dhe ta ketë treguar para teje.\nNuk e përdor dot mirë? Jepi spacer ose inhalator tjetër.']]},
      {type:'ask',title:'A mjafton vetëm SABA?',say:'Jo: merr frymë keq në punët e përditshme ose pati përkeqësim.',nodes:['enough'],down:'Jo',
        side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',nodes:['stable']}]},
      {type:'med',step:true,title:'Shto LABA/LAMA',give:[['saba','dual']],added:'dual',nodes:['dual'],
        say:'Kapsula thithet me inhalatorin e vet. Nuk gëlltitet.',
        more:[
          ['Kur','SABA nuk mjafton: merr frymë keq në punët e përditshme ose pati përkeqësim.'],
          ['Sa jepet','1 kapsulë, 1 herë në ditë, gjithmonë në të njëjtën orë.\nE harroi? Le ta marrë po atë ditë, por kurrë 2 në një ditë.'],
          ['Për simptomat e papritura','SABA 1–2 inhalime. LABA/LAMA nuk vepron mjaft shpejt.'],
          ['Ka pak simptoma?','Mjafton LAMA: 1 kapsulë 18 µg, 1 herë në ditë.\nNuk mjafton më? Ndërroje me LABA/LAMA. Mos i jep bashkë.'],
          ['Kujdes','Glaukomë, prostatë e zmadhuar, vështirësi me urinimin, infarkt i freskët ose aritmi.\neGFR nën 30? Jepe vetëm kur dobia është më e madhe se rreziku.']],
        side:[{type:'med',title:'Ka pak simptoma?',chips:[['LAMA (tiotropium)','1 kapsulë, 1 herë në ditë']],say:'Mjafton vetëm ky bar.',nodes:['dual']}]},
      {...calm,say:'Jo: 2 përkeqësime mesatare ose 1 shtrim në spital brenda 1 viti, ose simptoma çdo ditë.'},
      {type:'med',step:true,title:'Kalo në LABA/LAMA/ICS',give:[['triple']],nodes:['triple'],
        say:'Vetëm kur eozinofilet janë 100/µl ose më shumë. ICS e rrit rrezikun për pneumoni.',
        more:[
          ['Kur','Me LABA/LAMA ose LABA/ICS pati brenda 1 viti 2 përkeqësime mesatare, ose 1 me shtrim në spital.'],
          ['Shiko eozinofilet','• 100/µl ose më shumë: jepe\n• 300/µl ose më shumë: ndihmon më së shumti\n• nën 100/µl: mos e jep, sepse ndihmon pak'],
          ['Sa jepet','2 inhalime, 2 herë në ditë.\nNdale LABA/LAMA ose LABA/ICS, sepse të tri barnat janë brenda.'],
          ['E jep vetëm për simptomat?','Provoje 3 muaj. Nuk ndihmoi? Kthehu te LABA/LAMA.'],
          ['Pneumonia','Rrezikojnë më shumë: kush pi duhan, i moshuari, kush ka peshë të ulët dhe kush e ka COPD-në të rëndë.\nShkruaje në kartelë pse e merr dhe rishikoje të paktën një herë në vit.']],
        side:[{type:'care',title:'Eozinofile nën 100/µl?',say:'Mos jep ICS. Vazhdo LABA/LAMA dhe kalo te hapi 4.',nodes:['triple']}]},
      calm,
      {type:'med',step:true,title:'Shto makrolid',give:[['macro']],nodes:['azithro'],
        say:'E fillon pulmonologu, vetëm kur nuk pi duhan. Para tij bëj EKG, kulturën e sputumit dhe CT.',
        more:[
          ['Kur','Inhalatorët, vaksinat dhe rehabilitimi janë në rregull dhe nuk pi duhan, por përkeqësimet vazhdojnë: zakonisht 4 ose më shumë në vit, të zgjatura, ose me shtrim në spital.'],
          ['Sa jepet','250 mg, 3 herë në javë, p.sh. të hënën, të mërkurën dhe të premten.\nInhalatorët vazhdojnë.\nNICE e lejon, por ky përdorim nuk është në SmPC.'],
          ['Para fillimit','• EKG: QT e zgjatur? Mos e jep\n• analizat e mëlçisë\n• kultura e sputumit, edhe për tuberkuloz\n• CT e gjoksit, për bronkiektazi'],
          ['Kontrolli','Pas 3 muajsh, pastaj të paktën çdo 6 muaj. Vazhdoje vetëm kur ndihmon.\nDëgjon më keq ose i bie zhurmë në vesh? Të të lajmërojë menjëherë.'],
          ['Përkeqësim gjatë kurës?','Makrolidi nuk ka nevojë të ndalet. Për përkeqësimin jep antibiotik të një grupi tjetër.'],
          ['Eozinofile 300/µl ose më shumë?','Kur përkeqësimet vazhdojnë me LABA/LAMA/ICS, NICE lejon edhe bar biologjik (dupilumab). Nuk është në listën e barnave të Kosovës.']]},
      {type:'end',title:'Kontrollo një herë në vit',say:'Duhanin, inhalatorin, vaksinat, peshën dhe SpO₂. Jepi plan me shkrim për përkeqësimin.',nodes:['annual','plan'],
        side:[{type:'care',title:'SpO₂ 92% ose më pak?',say:'Mat gazrat në gjak. Shqyrto oksigjen në shtëpi.',nodes:['oxygen'],open:'ltot'}]}
    ]}
  ];

  // Special cases first, then one fixed example. Short rows, the full text opens on a click.
  const dosing = {
    first:'cases',
    list:['rescue','sputum','heart','pneumonia'],
    cases:{title:'Kur pacienti ka edhe diçka tjetër',items:[
      {id:'smoking',title:'Duhani, vaksinat dhe lëvizja',short:'Këto jepen para çdo inhalatori dhe vazhdojnë gjithmonë.',
        more:[
          ['Duhani','Pyete në çdo vizitë dhe jepi ndihmë.\nShkruaj sa ka pirë: cigare në ditë ÷ 20 × vite.\nShembull: 20 cigare në ditë për 30 vite janë 30 paketa-vite.'],
          ['Nikotina','Çamçakëz {nrt|nikotinë} 2 mg kur i vjen dëshira. Pi mbi 20 cigare në ditë? Fillo me 4 mg.\nE përtyp ngadalë dhe e lë të pushojë, rreth 30 minuta. Deri në 15 copa në ditë.'],
          ['Vaksinat','Kundër gripit çdo vit. Kundër pneumokokut.'],
          ['Rehabilitimi','Jepja kur ec më ngadalë se moshatarët ose ndalet për frymë (MRC 3 ose më shumë), edhe pas shtrimit në spital.\nJo me anginë të paqëndrueshme, pas infarktit të freskët ose kur nuk ecën dot.']],
        refs:['1.2.2','1.2.3','1.2.4','1.2.82','1.2.83','1.2.87','SmPC · Nicorette','GOLD 2027']},
      {id:'overlap',title:'Ka edhe shenja të astmës',eg:'LABA/ICS (Symbicort)',short:'Fillo LABA/ICS në vend të LABA/LAMA.',
        more:[
          ['Pse','Kur ka edhe astmë, ICS është i domosdoshëm. SABA vetëm nuk mjafton.'],
          ['Sa jepet','LABA/ICS 2 inhalime, 2 herë në ditë.\nPacienti e shpëlan gojën me ujë pas çdo doze.\nPër simptomat e papritura: SABA 1–2 inhalime.'],
          ['Nuk mjafton?','Simptoma çdo ditë, 2 përkeqësime mesatare ose 1 shtrim në spital brenda 1 viti: kalo në LABA/LAMA/ICS, 2 inhalime, 2 herë në ditë.'],
          ['Leja e barit','LABA/ICS (Symbicort) ka leje për COPD kur FEV₁ është nën 70% dhe pacienti pati përkeqësime.'],
          ['Kujdes','Beta-bllokuesin shmange kur ka edhe astmë.']],
        refs:['1.1.21','1.2.8','1.2.11','1.2.14','SmPC · Symbicort','SmPC · Trimbow','GOLD 2027','SIGN 158 · Barna që nuk jepen']},
      {id:'ltot',title:'Oksigjen në shtëpi',short:'Vetëm sipas gazrave në gjak dhe vetëm kur nuk pi duhan.',
        more:[
          ['Kur ta mendosh','SpO₂ 92% ose më pak, FEV₁ nën 30%, cianozë, poliglobuli ose këmbë të ënjtura.'],
          ['Si vendoset','Mat gazrat 2 herë, me të paktën 3 javë mes tyre, kur COPD është e qetë dhe barnat janë të rregulluara.\n• PaO₂ nën 7,3 kPa: jepe\n• PaO₂ 7,3–8 kPa: jepe kur ka edhe poliglobuli, këmbë të ënjtura ose hipertension pulmonal'],
          ['Sa zgjat','Të paktën 15 orë në ditë.'],
          ['Duhani','Ende pi duhan? Mos e jep. Oksigjeni bashkë me duhanin shkakton zjarr dhe djegie.\nPi dikush tjetër në shtëpi? Ndihmoje edhe atë ta lërë.'],
          ['Rreziku','Kontrollo edhe rrezikun për rrëzim nga gypat.\nTepër oksigjen mund ta ngadalësojë frymëmarrjen, prandaj mos e fillo pa gazra.']],
        refs:['1.2.56','1.2.57','1.2.58','1.2.59','1.2.60','1.2.61','1.2.62','1.2.63']},
      {id:'rescue',title:'Pati përkeqësim në vitin e fundit',short:'Jepi barna për shtëpi dhe mësoja kur t’i marrë.',
        more:[
          ['Kujt i jepen','Kush pati përkeqësim në vitin e fundit dhe e kupton si dhe kur t’i marrë.'],
          ['Çka i jep','• {ocs|kortikosteroid} 30 mg, 1 herë në ditë, 5 ditë\n• {penicillin|penicilinë} 500 mg, 3 herë në ditë, 5 ditë\nAlergji ndaj penicilinës? {tetra|Tetraciklinë} 200 mg ditën e parë, pastaj 100 mg, gjithsej 5 ditë.'],
          ['Kur i merr','Kortikosteroidin kur frymëmarrja e pengon në punët e përditshme.\nAntibiotikun vetëm kur sputumi ndryshon ngjyrë dhe shtohet ose trashet.\nTë të lajmërojë sapo t’i marrë.'],
          ['Merr makrolid 3 herë në javë?','Për shtëpi jepi antibiotik të një grupi tjetër.'],
          ['3 ose më shumë kura në vit?','Kërko pse. Kurat e shpeshta me kortikosteroid i dobësojnë kockat, prandaj mendo për osteoporozën.']],
        refs:['1.2.51','1.2.128','1.2.130','1.2.132','1.3.16','1.3.18','NICE NG114 · Antibiotikët','SmPC · Prednisolone','SmPC · Amoxicillin','SmPC · Doxycycline']},
      {id:'sputum',title:'Nxjerr sputum çdo ditë',eg:'mukolitik (karbocisteinë)',short:'Provo mukolitik. Vazhdoje vetëm kur ndihmon.',
        more:[
          ['Sa jepet','{muco|Mukolitik} 750 mg, 3 herë në ditë. Janë 2 kapsula nga 375 mg.\nU përmirësua? Ule në 375 mg, 4 herë në ditë.'],
          ['Vazhdoje kur','Kolla dhe sputumi pakësohen. Nuk ndihmoi? Ndale.'],
          ['Çka nuk bën','Nuk jepet për t’i parandaluar përkeqësimet.\nMos jep barna që e ndalin kollën.'],
          ['Mos e jep','Me ulçerë aktive në stomak ose duoden.'],
          ['Sputum i qelbosur prej kohësh?','Bëj kulturën e sputumit dhe mendo për bronkiektazi.']],
        refs:['1.2.39','1.2.40','1.2.41','1.2.43','1.1.16','1.1.30','SmPC · Carbocisteine']},
      {id:'heart',title:'Ka edhe sëmundje të zemrës',eg:'beta-bllokues (bisoprolol)',short:'Beta-bllokuesi mund të jepet kur duhet për zemrën.',
        more:[
          ['Beta-bllokuesi','Beta-bllokuesi (bisoprolol) vepron kryesisht në zemër dhe është i sigurt në COPD. Mos ia ndal vetëm për shkak të COPD-së.\nKa edhe astmë? Atëherë shmange.'],
          ['Merr frymë keq pa sputum?','Mendo edhe për zemrën: bëj EKG dhe peptidet natriuretike, pastaj ekokardiografi.'],
          ['Këmbë të ënjtura nga COPD','Jep diuretik (furosemid) dhe mat SpO₂, sepse mund t’i duhet oksigjen.\nACEi, CCB dhe alfa-bllokuesi nuk e trajtojnë këtë gjendje.'],
          ['LABA/LAMA','Jepe me kujdes pas infarktit të freskët, me aritmi ose me insuficiencë të rëndë të zemrës.']],
        refs:['GOLD 2027','SIGN 158 · Barna që nuk jepen','1.1.16','1.2.80','1.2.81','SmPC · Ultibro']},
      {id:'pneumonia',title:'Pati pneumoni me ICS',short:'Shiko eozinofilet dhe vendos a i duhet ende ICS.',
        more:[
          ['Pse','ICS e rrit rrezikun për pneumoni në COPD.'],
          ['Kur hiqet ICS','Pneumonia ishte e rëndë ose u përsërit, nuk ka shenja të astmës dhe eozinofilet janë nën 100/µl: kalo në LABA/LAMA, 1 kapsulë, 1 herë në ditë.'],
          ['Eozinofile 300/µl ose më shumë?','Pa ICS përkeqësimet mund të shtohen. Vendose bashkë me pulmonologun.'],
          ['Ka edhe astmë?','ICS vazhdon.']],
        refs:['1.2.8','1.2.17','GOLD 2027','SmPC · Trimbow','SmPC · Ultibro']}
    ]},
    day:{title:'Sa tableta kortikosteroid i duhen? Shembull',
      say:'Përkeqësim i trajtuar në shtëpi: kortikosteroid 30 mg në ditë, me tableta nga 5 mg.',
      signs:['×','='],
      figures:[
        {id:'tablets',value:'6',unit:'tableta',short:'çdo mëngjes',title:'Çdo mëngjes: 6 tableta',
          more:[
            ['Llogaria','30 mg ÷ 5 mg = 6 tableta.'],
            ['Si merren','Të gjitha bashkë në mëngjes, pas ushqimit. Dozën e parë jepe menjëherë.']],
          refs:['1.3.16','SmPC · Prednisolone']},
        {id:'days',value:'5',unit:'ditë',short:'pastaj ndalet',title:'5 ditë',
          more:[
            ['Pse 5 ditë','Kura më e gjatë se 7 ditë nuk sjell dobi, por sjell më shumë efekte anësore.'],
            ['Si ndalet','Pas 5 ditësh ndalet pa e ulur gradualisht.\nMerr kortikosteroid çdo ditë prej kohësh, ose pati shumë kura? Ule gradualisht.']],
          refs:['1.3.16','1.3.17','1.3.19','SmPC · Prednisolone']},
        {id:'total',value:'30',unit:'tableta',short:'për krejt kurën',title:'Krejt kura: 30 tableta',
          more:[
            ['Llogaria','6 tableta × 5 ditë = 30 tableta nga 5 mg.'],
            ['Ka diabet?','Glukoza rritet gjatë kurës. Mate më shpesh.']],
          refs:['1.3.16','SmPC · Prednisolone']}
      ]},
    note:'Shembulli tregon si bëhet llogaria. Nuk është dozë për një pacient të caktuar.'
  };

  return {
    id:'ng115',root:'flare',status:'draft',reviewedAt:null,reviewedBy:null,sourceCheckedAt:'2026-12-24',
    population:'Të rritur me COPD ose dyshim për COPD. Diagnoza, trajtimi dhe ndjekja ambulatore.',
    localAlignment:'Pa miratim klinik vendor. Nuk u gjet protokoll i Kosovës për COPD-në. Kontrollo listën e rimbursimit dhe protokollet lokale.',
    source:{title:'Chronic obstructive pulmonary disease in over 16s: diagnosis and management',version:'NICE NG115',url:page,
      published:'2018-12-05',updated:'2019-07-26',sections:'1.1–1.3. NICE NG114 për antibiotikët. GOLD 2027 për eozinofilet, zemrën dhe duhanin. BTS për oksigjenin. SmPC për dozat e barnave.'},
    links,chapters,nodes,edges,classes,meds,terms,
    sheet:{flow,caption,dosing,examples:['saba','dual','lama','labaics','triple','macro','ocs','penicillin','tetra','muco','nrt'],
      heads:{},
      medsTitle:'Të gjitha barnat dhe dozat',
      medsIntro:'Doza e shembullit për të rritur. Prek barin për maksimumin, kundërindikacionet dhe produktet në Kosovë.',
      note:'ICS jepet vetëm kur ka shenja të astmës, ose përkeqësime dhe eozinofile 100/µl ose më shumë.',noteSource:'NICE NG115 dhe GOLD 2027'}
  };
});
