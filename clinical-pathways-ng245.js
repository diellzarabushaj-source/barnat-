/* Adult J45. Reference material only. One fixed worked example. No patient data, dose calculator or Rx. */
(function (root, build) {
  const graph = build();
  if (typeof module === 'object') module.exports = graph;
  else {
    root.DRxPathwayData.pathways.ng245 = graph;
    root.DRxSheets.ng245 = graph.sheet;
  }
})(globalThis, () => {
  'use strict';
  const page = 'https://www.nice.org.uk/guidance/ng245/chapter/Recommendations';
  const smpc = id => 'https://www.medicines.org.uk/emc/product/'+id+'/smpc';
  // NG245 replaced the diagnosis and the regular treatment of SIGN 158. The attack, work and other causes still stand there.
  const sign = p => 'https://www.sign.ac.uk/media/2342/sign-158-2024-british-guideline-on-the-management-of-asthma-may-2025.pdf#page='+p;
  const links = {
    'NICE NG245':'https://www.nice.org.uk/guidance/ng245',
    'NG245 · Astma pa kontroll':page+'#uncontrolled-asthma',
    'NG245 · Tabela e dozave':'https://www.nice.org.uk/guidance/ng245/resources/inhaled-corticosteroid-doses-for-the-bts-nice-and-sign-asthma-guideline-pdf-13558148029',
    'SIGN 158 · Shkaqe të tjera':sign(15), 'SIGN 158 · Aspirina':sign(36), 'SIGN 158 · Barna që nuk jepen':sign(37),
    'SIGN 158 · Sa e rëndë është kriza':sign(42), 'SIGN 158 · Trajtimi i krizës':sign(44), 'SIGN 158 · Pas krizës':sign(51), 'SIGN 158 · Astma nga puna':sign(68),
    'MHRA · Montelukast':'https://www.gov.uk/drug-safety-update/montelukast-reminder-of-the-risk-of-neuropsychiatric-reactions',
    'SmPC · Symbicort':smpc(1327), 'SmPC · Ventolin':smpc(850), 'SmPC · Montelukast':smpc(13555), 'SmPC · Trimbow':smpc(761),
    'SmPC · Prednisolone':smpc(2427), 'SmPC · Xolair':smpc(4725), 'SmPC · Fostair':smpc(6318), 'SmPC · Spiriva Respimat':smpc(407)
  };

  const long = 'Trajtim i vazhdueshëm, me rishikim të rregullt.';
  const adult = 'Vetëm për të rritur në këtë udhëzues. Dozimi pediatrik kërkon protokoll të veçantë.';
  const meds = {
    R03AK07:{
      atc:'R03AK07', name:'Budezonid/formoterol', source:'Symbicort Turbohaler 200/6 · SmPC UK §§4.1–4.5', url:smpc(1327), date:'2023-03-21',
      form:'Symbicort Turbohaler · 160/4,5 µg për inhalim (200/6) · pluhur për inhalim',
      indication:'Astma, si bar vetëm kur ka simptoma në astmën e lehtë, dhe si bar i përditshëm.',
      start:'Kur ka simptoma: 1 inhalim. Nuk kalojnë pas disa minutash? Edhe 1. Çdo ditë: 1 inhalim, 2 herë në ditë.',
      max:'Jo më shumë se 6 inhalime njëherësh. Zakonisht deri në 8 në ditë. Deri në 12 në ditë vetëm për pak kohë.',
      frequency:'Kur ka simptoma, ose 2 herë në ditë dhe kur ka simptoma.', duration:long,
      renal:'Nuk ka të dhëna.', hepatic:'Nuk ka të dhëna. Në cirrozë të rëndë pritet përqendrim më i lartë në gjak.',
      contra:'Mbindjeshmëri ndaj budezonidit, formoterolit ose laktozës, e cila përmban pak proteina të qumështit.',
      interactions:'Ketokonazoli, itrakonazoli, barnat e HIV-it dhe makrolidi (klaritromicinë) e rrisin budezonidin në gjak. Beta-bllokuesi (timolol), edhe si pika për sy, ia dobëson efektin. Me diuretik (indapamid) mund të bjerë kaliumi.',
      monitor:'Kontrolli i astmës dhe teknika e inhalimit. Pacienti e shpëlan gojën me ujë pas dozës së përditshme. Kujdes me hipertiroidizëm, diabet, kalium të ulët dhe sëmundje të rëndë të zemrës.',
      pediatric:adult,
      example:{amount:'1 inhalim',schedule:'kur ka simptoma',note:'Nuk kalojnë pas disa minutash? Edhe 1. Nga hapi 2 merret çdo ditë.'}
    },
    R03DC03:{
      atc:'R03DC03', name:'Montelukast', source:'Montelukast 10 mg · SmPC UK §§4.1–4.5', url:smpc(13555), date:'2026-07-01',
      form:'Montelukast · 10 mg · tabletë e veshur me film',
      indication:'Shtesë kur astma nuk mbahet nën kontroll me ICS.',
      start:'10 mg, 1 herë në ditë në mbrëmje.', max:'10 mg në ditë.',
      frequency:'1 herë në ditë në mbrëmje, me ose pa ushqim.', duration:'Provoje 8–12 javë. Vazhdoje vetëm kur ndihmon.',
      renal:'Pa ndryshim doze.', hepatic:'Pa ndryshim doze në dëmtim të lehtë ose mesatar. Nuk ka të dhëna për dëmtim të rëndë.',
      contra:'Mbindjeshmëri. Nuk e trajton krizën dhe nuk e zëvendëson ICS.',
      interactions:'Kujdes me fenitoinë, fenobarbital dhe rifampicinë, sepse ia ulin përqendrimin.',
      monitor:'Sjellja, humori dhe gjumi: ankth, depresion, agresivitet, ëndrra të këqija ose mendime për vetëvrasje. Kur shfaqen, ndale barin.',
      pediatric:adult,
      example:{amount:'10 mg',schedule:'1 herë në ditë në mbrëmje',note:'Ndryshon sjellja, humori ose gjumi? Ndale menjëherë.'}
    },
    R03AL09:{
      atc:'R03AL09', name:'Beklometazon/formoterol/glikopironium', source:'Trimbow 87/5/9 · SmPC UK §§4.1–4.5', url:smpc(761), date:'2022-07-05',
      form:'Trimbow · 87/5/9 µg për inhalim · spraj nën presion',
      indication:'Astma që nuk mbahet nën kontroll me LABA dhe dozë mesatare të ICS, me të paktën 1 përkeqësim në vitin e fundit.',
      start:'2 inhalime, 2 herë në ditë.', max:'2 inhalime, 2 herë në ditë. Kjo është edhe doza më e lartë.',
      frequency:'2 herë në ditë, edhe kur nuk ka simptoma.', duration:long,
      renal:'Pa ndryshim doze me GFR ≥30. GFR <30: vetëm kur dobia është më e madhe se rreziku.', hepatic:'Në dëmtim të rëndë jepet me kujdes, sepse nuk ka të dhëna.',
      contra:'Mbindjeshmëri.',
      interactions:'Shmang beta-bllokuesin (timolol), edhe si pika për sy. Kujdes me ritonavir, kobicistat dhe barnat që e zgjasin QT.',
      monitor:'Glaukoma, prostata dhe mbajtja e urinës. Pacienti e shpëlan gojën pas çdo doze. Mos e ndal papritur.',
      pediatric:adult,
      example:{amount:'2 inhalime',schedule:'2 herë në ditë',note:'Nuk përdoret për krizë. Për simptomat duhet SABA.'}
    },
    R03AC02:{
      atc:'R03AC02', name:'Salbutamol', source:'Ventolin Evohaler 100 µg · SmPC UK §§4.1–4.5', url:smpc(850), date:'2026-09-11',
      form:'Ventolin Evohaler · 100 µg për inhalim · spraj nën presion',
      indication:'Lehtësim i shpejtë i simptomave dhe para ushtrimit ose alergjenit.',
      start:'1 inhalim, sipas nevojës 2.', max:'8 inhalime në 24 orë.',
      frequency:'Vetëm kur ka simptoma. Vepron brenda 5 minutash dhe zgjat 4–6 orë.', duration:'Nuk është trajtim i përditshëm i astmës.',
      renal:'SmPC nuk jep dozë të veçantë.', hepatic:'SmPC nuk jep dozë të veçantë.',
      contra:'Mbindjeshmëri. Nuk jepet për ta ndalur lindjen e parakohshme.',
      interactions:'Beta-bllokuesi (propranolol) zakonisht nuk jepet bashkë me të. Kortikosteroidi dhe diuretiku (indapamid) mund ta ulin edhe më shumë kaliumin.',
      monitor:'Sa herë e përdor. Përdorimi i shpeshtë tregon që astma nuk është nën kontroll. Në krizë të rëndë kontrollo kaliumin.',
      pediatric:adult,
      example:{amount:'1–2 inhalime',schedule:'kur ka simptoma',note:'Në astmë jepet vetëm bashkë me ICS, kurrë vetë.'}
    },
    H02AB06:{
      atc:'H02AB06', name:'Prednizolon', source:'Prednisolone 5 mg · SmPC UK §§4.1–4.5', url:smpc(2427), date:'2021-05-13',
      form:'Prednisolone · 5 mg · tabletë',
      indication:'Kriza e astmës te të rriturit.',
      start:'40 mg, 1 herë në ditë. SIGN lejon 40–50 mg.', max:'50 mg në ditë në krizën e astmës.',
      frequency:'1 herë në ditë në mëngjes, pas ushqimit. Në krizë dozën e parë jepe menjëherë.',
      duration:'Të paktën 5 ditë, derisa të kalojë kriza. Deri në 40 mg në ditë dhe deri në 3 javë ndalet pa e ulur gradualisht.',
      renal:'Kujdes në insuficiencë të veshkave.', hepatic:'Në sëmundje të mëlçisë mund të veprojë më fort dhe më gjatë.',
      contra:'Mbindjeshmëri. Infeksion sistemik pa trajtim. Herpes në sy.',
      interactions:'Antikoagulantët: kontrollo INR. NSAID e rrit rrezikun për ulçerë. Rifampicina, fenitoina dhe karbamazepina ia ulin efektin. Barnat e diabetit mund të duan dozë tjetër.',
      monitor:'Glukoza, tensioni, gjumi dhe humori. Kaliumi, kur jepet bashkë me shumë SABA.',
      pediatric:adult,
      example:{amount:'40 mg',schedule:'1 herë në ditë në mëngjes',note:'Vetëm në krizë, të paktën 5 ditë. 40 mg janë 8 tableta nga 5 mg.'}
    },
    R03DX05:{
      atc:'R03DX05', name:'Omalizumab', source:'Xolair · SmPC UK §§4.1–4.5', url:smpc(4725), date:'2024-02-28',
      form:'Xolair · 150 mg · injeksion nën lëkurë',
      indication:'Astma e rëndë alergjike me test pozitiv për një alergjen gjithëvjetor, FEV₁ nën 80%, simptoma të shpeshta dhe disa përkeqësime të rënda, edhe pse merr dozë të lartë të ICS dhe LABA.',
      start:'Doza caktohet nga IgE në gjak dhe nga pesha.', max:'600 mg çdo 2 javë.',
      frequency:'Nën lëkurë, çdo 2 ose 4 javë.', duration:'Vlerësoje pas 16 javësh. Vazhdoje vetëm kur astma u përmirësua dukshëm.',
      renal:'Nuk është studiuar. Kujdes.', hepatic:'Nuk është studiuar. Kujdes.',
      contra:'Mbindjeshmëri. Nuk e trajton krizën e astmës.',
      interactions:'Mund ta ulë efektin e barnave kundër parazitëve. Kortikosteroidi dhe ICS nuk ndalen papritur kur fillon ky bar.',
      monitor:'Reaksioni alergjik, sidomos brenda 2 orësh pas dozave të para.',
      pediatric:adult,
      example:{amount:'sipas IgE dhe peshës',schedule:'çdo 2 ose 4 javë',note:'E fillon pulmonologu. Vlerësoje pas 16 javësh.'}
    }
  };
  const drugClass = (atc,eg,label,title,body,group) => ({atc,eg,label,title,body,group,url:meds[atc].url});
  const classes = {
    icsform:drugClass('R03AK07','Symbicort','ICS/formoterol','Bar kundër inflamacionit dhe bronkodilatator i shpejtë, në një inhalator','E qetëson inflamacionin dhe i hap bronket brenda pak minutash. Prandaj i njëjti inhalator jepet çdo ditë dhe kur ka simptoma.','Budezonid/formoterol (Symbicort) dhe beklometazon/formoterol (Foster).'),
    ltra:drugClass('R03DC03','montelukast','LTRA','Bllokues të receptorit të leukotrieneve','E ulin inflamacionin dhe ngushtimin e bronkeve. Merren nga goja.','Montelukast.'),
    triple:drugClass('R03AL09','Trimbow','LABA/LAMA/ICS','Tre barna në një inhalator','I hap bronket në dy mënyra dhe e qetëson inflamacionin. Nuk përdoret kur ka krizë.','Beklometazon/formoterol/glikopironium (Trimbow).'),
    saba:drugClass('R03AC02','salbutamol','SABA','Bronkodilatator me veprim të shkurtër','I hap bronket brenda 5 minutash, për 4–6 orë. Nuk e trajton inflamacionin, prandaj në astmë nuk jepet kurrë vetë.','Salbutamol.'),
    ocs:drugClass('H02AB06','prednizolon','Kortikosteroid','Bar i fortë kundër inflamacionit, nga goja','E ul fort inflamacionin në bronke. Jepet në krizë, sa më herët.','Prednizolon. Në venë: hidrokortizon.'),
    biologic:drugClass('R03DX05','omalizumab','Bar biologjik','Antitrup për astmën e rëndë','E bllokon një hallkë të inflamacionit alergjik. Jepet me injeksion nën lëkurë dhe e fillon pulmonologu.','Omalizumab. Vetëm ky bar biologjik për astmë është në listën e barnave të Kosovës.')
  };
  const term = (title,body,ref) => ({title,body,url:links[ref] || page+'#ng245-'+ref.replaceAll('.','_')});
  const terms = {
    PEF:term('Rrjedha maksimale e nxjerrjes','Sa shpejt e nxjerr pacienti ajrin. Matet me një aparat të vogël (peak flow), 3 herë radhazi, dhe merret vlera më e lartë. Krahasohet me vlerën më të mirë të pacientit.','1.2.3'),
    FeNO:term('Oksidi nitrik në frymë','Pacienti fryn në aparat. Vlera e lartë tregon inflamacion alergjik në bronke.','1.2.1'),
    FEV1:term('Ajri i nxjerrë në sekondën e parë','Matet me spirometri. Në astmë rritet dukshëm pasi hapen bronket.','1.2.2'),
    plan:term('Plani me shkrim për astmën','Një fletë për pacientin: çka merr çdo ditë, si e di që po rëndohet, çka shton atëherë dhe kur vjen menjëherë te mjeku.','1.14.1'),
    control:term('Astma nën kontroll','Bari për simptoma i duhet më pak se 3 ditë në javë, zgjohet natën më pak se 1 herë në javë dhe nuk ka pasur krizë me kortikosteroid nga goja.','NG245 · Astma pa kontroll')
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

  section('crisis','Urgjenca');
  add('crisis','decision','A ka krizë tani?',
    'Pyet: a u rëndua frymëmarrja gjatë orëve ose ditëve të fundit?\nMat {PEF}, SpO₂, pulsin dhe frymëmarrjen.\nPEF ra nën 75%, ose nuk e mbaron fjalinë? Është krizë.',
    'Krizë mesatare: PEF 50–75%, pa shenja të rënda.\nKrizë e rëndë: PEF 33–50%, 25 ose më shumë frymëmarrje në minutë, puls 110 ose më shumë, ose nuk e mbaron fjalinë me një frymë.\nPEF krahasohet me vlerën më të mirë të pacientit. Kur nuk dihet, krahasoje me vlerën e pritur.',
    'SIGN 158 · Sa e rëndë është kriza|1.1.1',{Po:'attack',Jo:'history'});
  add('attack','urgent','Trajtoje krizën tani',
    'Jep oksigjen. Synimi për SpO₂ është 94–98%.\nJep SABA me nebulizator ose me spacer.\nJep kortikosteroid menjëherë, 40 mg.\nMate PEF prapë pas 15–30 minutash.',
    'Radha e plotë me doza është te pjesa e urgjencës, nën diagramë.\nPas krizës nis hapin 2 dhe kontrolloje brenda 2 ditësh pune.',
    'SIGN 158 · Trajtimi i krizës|SIGN 158 · Sa e rëndë është kriza|SIGN 158 · Pas krizës|1.7.2');

  section('history','Diagnoza');
  add('history','action','Pyet për astmën',
    'Pyet për fishkëllimë, kollë, frymëmarrje të vështirë dhe shtrëngim në gjoks.\nNë astmë vijnë e shkojnë, dhe shpesh janë më të forta natën ose herët në mëngjes.\nPyet çka i nxit dhe a ka astmë ose rinit alergjik në familje.\nDëgjo mushkëritë. Edhe kur janë pastër, mund të jetë astmë.',
    'Simptomat vetë nuk mjaftojnë. Diagnoza duhet edhe një test pozitiv. Deri atëherë shkruaj "dyshim për astmë".\nPacienti merr tashmë ICS? Testet mund të dalin normale edhe kur ka astmë.',
    '1.1.1|1.1.2|1.1.4|1.1.7',{'Testet':'blood'});
  add('blood','decision','A janë të larta eozinofilet ose FeNO?',
    'Numëro eozinofilet në gjak, ose mat {FeNO}.\nEozinofilet janë mbi kufirin e laboratorit? Është astmë.\nFeNO është 50 ppb ose më shumë? Është astmë.',
    'Mjafton njëri test, bashkë me simptomat e astmës. Atëherë nuk duhet test tjetër.',
    '1.2.1|1.1.2',{Po:'confirmed',Jo:'spiro'});
  add('spiro','decision','A hapen bronket pas SABA?',
    'Bëj spirometri para dhe pas SABA.\n{FEV1|FEV₁} rritet 12% ose më shumë dhe të paktën 200 ml? Është astmë.',
    'Vlen edhe kur FEV₁ rritet 10% ose më shumë e vlerës së pritur.',
    '1.2.2',{Po:'confirmed','Jo ose nuk ka spirometri':'peak'});
  add('peak','decision','A ndryshon PEF gjatë ditës?',
    'Spirometria mungon ose vonon? Mat {PEF} 2 herë në ditë, për 2 javë.\nNdryshon 20% ose më shumë? Është astmë.',
    'Si llogaritet: vlera e lartë minus vlera e ulët, pjesëtuar me mesataren e tyre.\nShembull: 400 në mëngjes dhe 500 në mbrëmje. 500 − 400 = 100, mesatarja është 450, dhe 100 ÷ 450 = 22%.',
    '1.2.3',{Po:'confirmed',Jo:'challenge'});
  add('challenge','decision','A është pozitiv testi i provokimit?',
    'Testet janë normale, por ende dyshon për astmë?\nPulmonologu bën testin e provokimit të bronkeve.\nPozitiv: është astmë.\nNegativ: kërko shkak tjetër.',
    'Në test pacienti merr një substancë që i ngushton bronket. Në astmë ngushtohen shumë më lehtë.',
    '1.2.4',{Pozitiv:'confirmed',Negativ:'other'});
  add('other','caution','Kërko shkak tjetër',
    'Mos e mbaj si astmë pa një test pozitiv.\nMe bronke të ngushta mendo për COPD, bronkiektazi, trup të huaj, tumor ose sarkoidozë.\nPa bronke të ngushta mendo për refluks, rinit, kollë të zgjatur ose insuficiencë kardiake.',
    'COPD: pi duhan prej vitesh dhe filloi pas moshës 35 vjeç. Shih udhëzuesin e COPD-së.\nInsuficiencë kardiake: nuk fle dot shtrirë dhe ka këmbë të ënjtura.\nTumor: bie në peshë ose kollitet me gjak.',
    'SIGN 158 · Shkaqe të tjera|1.1.1|1.1.2');

  section('confirmed','Para barit');
  add('confirmed','action','Është astmë',
    'Shkruaje në kartelë testin që e vërtetoi.\nPyet: a është më mirë në ditët pa punë ose në pushim? Atëherë kërko shkak në punë.',
    'Pyetja për punën bëhet te çdo astmë që fillon te i rrituri, kthehet pas fëmijërisë ose nuk mbahet nën kontroll.',
    '1.1.3|1.4.1',{'Trajtimi':'prepare'});
  add('prepare','action','Mësoja inhalatorin dhe planin',
    'Zgjidh një inhalator që di ta përdorë dhe shikoje si e merr.\nJepi {plan|plan me shkrim}: çka merr çdo ditë, çka shton kur rëndohet dhe kur vjen menjëherë.\nNdihmoje ta lërë duhanin, edhe cigaren elektronike.',
    'Tregoji çka ia nxit simptomat, p.sh. duhani, pluhuri, poleni, kafshët ose ajri i ndotur, dhe si t’i shmangë.',
    '1.14.1|1.14.2|1.6.1',{'Barnat':'severity'});

  section('severity','Barnat hap pas hapi');
  add('severity','decision','A janë simptomat të shpeshta?',
    'Zgjohet shpesh natën, ka shumë simptoma, ose erdhi me krizë të rëndë? Fillo direkt me bar çdo ditë.\nPërndryshe fillo me bar vetëm kur ka simptoma.',
    'Kur astma qetësohet, mund të kthehesh te bari vetëm kur ka simptoma.',
    '1.7.1|1.7.2',{Jo:'needed',Po:'low'});
  add('needed','therapy','Hapi 1: vetëm kur ka simptoma',
    'Jep {icsform|ICS/formoterol}, 1 inhalim kur ka simptoma.\nNuk kalojnë pas disa minutash? Merr edhe 1.\nMos jep SABA pa ICS.',
    'I njëjti inhalator e hap bronkun dhe e qetëson inflamacionin. Duhet më shumë se 8 inhalime në ditë? Astma nuk është nën kontroll.',
    '1.7.1|1.6.3|NG245 · Tabela e dozave|SmPC · Symbicort',{'Pas 8–12 javësh':'review'});
  add('review','decision','A është astma nën kontroll?',
    'Kontrolloje pas 8–12 javësh.\n{control|Nuk është nën kontroll} kur ka njërën nga këto:\n• i duhet bari për simptoma 3 ditë në javë ose më shumë\n• zgjohet natën 1 herë në javë ose më shumë\n• ka pasur krizë me kortikosteroid nga goja',
    'E njëjta pyetje bëhet pas çdo hapi. Përgjigjja vendos: vazhdon njësoj ose kalon te hapi tjetër.',
    '1.6.4|1.5.1|NG245 · Astma pa kontroll',{Po:'stable',Jo:'check'});
  add('check','caution','Para se ta rritësh dozën',
    'Kontrollo së pari:\n• a i merr barnat rregullisht\n• si e përdor inhalatorin\n• duhanin, alergjenët dhe punën\n• a është vërtet astmë',
    'FeNO e lartë mund të tregojë që nuk e merr barin rregullisht, ose që i duhet më shumë ICS.',
    '1.6.1|1.6.2',{'Janë në rregull':'low'});
  add('low','therapy','Hapi 2: çdo ditë, dozë e ulët',
    'Jep ICS/formoterol 1 inhalim, 2 herë në ditë.\nI njëjti inhalator merret edhe kur ka simptoma: 1 inhalim.',
    'Çdo ditë janë 2 × 200 µg = 400 µg ICS (budezonid). Kjo është dozë e ulët.',
    '1.7.3|1.7.2|NG245 · Tabela e dozave|SmPC · Symbicort',{'Nën kontroll':'stable','Nuk mjafton':'moderate'});
  add('moderate','therapy','Hapi 3: çdo ditë, dozë mesatare',
    'Jep ICS/formoterol 2 inhalime, 2 herë në ditë.\nMerret edhe kur ka simptoma: 1 inhalim.\nZakonisht deri në 8 inhalime në ditë, kurrë mbi 12.',
    'Çdo ditë janë 4 × 200 µg = 800 µg ICS (budezonid). Kjo është dozë mesatare.',
    '1.7.4|NG245 · Tabela e dozave|SmPC · Symbicort',{'Nën kontroll':'stable','Nuk mjafton':'markers'});
  add('markers','decision','Eozinofile ose FeNO ende të larta?',
    'E merr rregullisht dozën mesatare, por astma nuk qetësohet?\nNumëro eozinofilet dhe mat {FeNO}, nëse mundesh.\nTë larta: mendo për {biologic|bar biologjik}.\nNormale: shto {ltra|LTRA}.',
    'Vlera e lartë tregon që inflamacioni alergjik vazhdon, edhe pse merr ICS.',
    '1.7.5',{Po:'biologic',Jo:'ltra'});
  add('ltra','therapy','Hapi 4: shto LTRA',
    'Vazhdo dozën mesatare dhe shto LTRA 10 mg, 1 herë në ditë në mbrëmje.\nProvoje 8–12 javë. Nuk ndihmoi fare? Ndale.\nNdryshon sjellja, humori ose gjumi? Ndale menjëherë.',
    'Pyet për ankth, depresion dhe mendime për vetëvrasje para fillimit dhe në çdo kontroll.',
    '1.7.5|SmPC · Montelukast|MHRA · Montelukast',{'Nën kontroll':'stable','Nuk mjafton':'triple'});
  add('triple','therapy','Hapi 5: kalo në LABA/LAMA/ICS',
    'Jep LABA/LAMA/ICS 2 inhalime, 2 herë në ditë.\nAi e zëvendëson ICS/formoterol.\nPër simptomat jep SABA, sepse ky inhalator nuk përdoret kur ka krizë.\nProvoje 8–12 javë.',
    'NICE e shton LAMA te doza mesatare e ICS/formoterol. Inhalatori Respimat, forma e LAMA (tiotropium) për astmë, nuk është në listën e barnave të Kosovës. LABA/LAMA/ICS i ka të tri barnat bashkë.\nLTRA ndihmoi pak? Vazhdoje. Nuk ndihmoi? Ndale.',
    '1.7.5|1.7.6|SmPC · Trimbow|SmPC · Spiriva Respimat|SmPC · Ventolin',{'Nën kontroll':'stable','Nuk mjafton':'biologic'});
  add('biologic','caution','Shqyrto bar biologjik',
    'Shqyrtoje bashkë me pulmonologun. Barnat e tjera vazhdojnë.\nJepet në astmë të rëndë alergjike, me injeksion nën lëkurë çdo 2 ose 4 javë.\nDoza caktohet nga IgE në gjak dhe nga pesha.',
    'Para tij kontrollo edhe një herë diagnozën, inhalatorin dhe a i merr barnat rregullisht.\nPërgatit: eozinofilet, IgE, testin e alergjisë, spirometrinë dhe numrin e krizave në vitin e fundit. Vlerësoje pas 16 javësh.',
    '1.7.5|1.7.6|1.6.1|SmPC · Xolair',{'Ndjekja':'annual'});

  section('stable','Ndjekja');
  add('stable','action','Vazhdo njësoj',
    'Vazhdo të njëjtin bar dhe të njëjtën dozë.\nKontrollo inhalatorin në çdo vizitë.',
    'Bari i përditshëm merret edhe kur ndihet mirë. Kështu nuk vjen kriza.',
    '1.5.1|1.6.4',{'Pas një viti mirë':'down'});
  add('down','action','Nën kontroll prej kohësh? Ule dozën',
    'Ule nga një hap, te kontrolli vjetor.\nPrit 8–12 javë para uljes tjetër.\nNga hapi 2 kthehu te hapi 1: vetëm kur ka simptoma.\nICS nuk hiqet krejt.',
    'Hiq së pari barin që ndihmoi më pak ose që ka efekte anësore. Përditëso planin me shkrim.',
    '1.10.1|1.10.2|1.10.3|1.10.4',{'Ndjekja':'annual'});
  add('annual','end','Kontrollo një herë në vit',
    'Kontrollo edhe pas çdo krize.\nPyet për simptomat, ditët pa punë, kurat me kortikosteroid dhe shtrimet në spital.\nShiko sa inhalatorë ka marrë, si i përdor dhe a pi duhan.\nPërditëso {plan|planin me shkrim}.',
    'Rrezik i lartë: më shumë se 2 inhalatorë SABA në vit, 2 ose më shumë kura me kortikosteroid në vit, 2 vizita në urgjencë ose 1 shtrim në spital. Këta pacientë kontrolloji më shpesh.',
    '1.16.1|1.5.1|1.15.1|1.14.2');

  // Two columns of one flowchart. A box names the steps of the graph it stands for.
  const still = {type:'ask',title:'A është astma nën kontroll?',say:'Kontrolloje pas 8–12 javësh.',nodes:['review'],down:'Jo',side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',nodes:['stable']}]};
  const flow = [
    {id:'diagnosis',title:'Diagnoza',steps:[
      {type:'start',title:'Dyshim për astmë',say:'Fishkëllimë, kollë, frymëmarrje e vështirë ose shtrëngim në gjoks, që vijnë e shkojnë.',nodes:['history']},
      {type:'ask',title:'A ka krizë tani?',say:'Frymëmarrja u rëndua shpejt, nuk e mbaron fjalinë, ose PEF ra nën 75%.',nodes:['crisis'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Trajtoje krizën tani',say:'Oksigjen, SABA dhe kortikosteroid.',nodes:['attack'],go:'acute'}]},
      {type:'ask',title:'Eozinofile ose FeNO të larta?',say:'Eozinofile mbi kufirin e laboratorit, ose FeNO 50 ppb ose më shumë.',nodes:['blood'],down:'Jo',
        side:[{when:'Po',type:'ok',title:'Është astmë',say:'Nuk duhet test tjetër. Vazhdo te inhalatori dhe plani.',nodes:['confirmed']}]},
      {type:'ask',title:'A rritet FEV₁ ose ndryshon PEF?',say:'FEV₁ rritet 12% dhe 200 ml pas SABA.\nPa spirometri: PEF ndryshon 20% gjatë 2 javëve.',nodes:['spiro','peak'],down:'Po',
        side:[{when:'Jo',type:'care',title:'Ende dyshon për astmë?',say:'Pulmonologu bën testin e provokimit. Negativ? Kërko shkak tjetër.',nodes:['challenge','other']}]},
      {type:'ok',title:'Është astmë',say:'Shkruaje testin në kartelë. Është më mirë në ditët pa punë? Kërko shkak në punë.',nodes:['confirmed']},
      {type:'do',title:'Mësoja inhalatorin dhe planin',say:'Shikoje si e merr inhalatorin. Jepi plan me shkrim. Ndihmoje ta lërë duhanin.',nodes:['prepare']},
      {type:'ask',title:'A janë simptomat të shpeshta?',say:'Zgjohet shpesh natën, ka shumë simptoma, ose erdhi me krizë të rëndë.',nodes:['severity'],down:'Jo',
        side:[{when:'Po',type:'med',title:'Fillo direkt te hapi 2',chips:[['ICS/formoterol (Symbicort)','1 inhalim, 2 herë në ditë']],say:'Dhe 1 inhalim kur ka simptoma.',nodes:['low']}]}
    ]},
    {id:'treatment',title:'Barnat hap pas hapi',steps:[
      {type:'med',step:true,title:'Fillo ICS/formoterol',give:[['icsform']],nodes:['needed'],
        say:'Vetëm kur ka simptoma. Nuk kalojnë pas disa minutash? Merr edhe 1 inhalim.',
        more:[
          ['Kujt i jepet','Çdo të rrituri me astmë të re dhe me simptoma të rralla.'],
          ['Sa jepet','• kur ka simptoma: 1 inhalim\n• nuk kalojnë pas disa minutash: edhe 1\n• jo më shumë se 6 njëherësh\n• zakonisht deri në 8 në ditë'],
          ['Pse jo vetëm SABA','SABA e hap bronkun, por nuk e trajton inflamacionin.\nMe SABA vetëm, krizat e rënda janë më të shpeshta. Prandaj nuk jepet kurrë pa ICS.'],
          ['Mësoja pacientit','Ta mbajë gjithmonë me vete.\nI duhet pothuajse çdo ditë? Të vijë në kontroll më herët.'],
          ['Cili inhalator','Për përdorim vetëm kur ka simptoma, leje kanë vetëm disa inhalatorë ICS/formoterol.']],
        side:[{type:'care',title:'Përdorte vetëm SABA?',say:'Ndërroje me ICS/formoterol, edhe kur ndihet mirë.',nodes:['needed'],open:'sabaOnly'}]},
      {...still,say:'Kontrolloje pas 8–12 javësh.\nJo: bar për simptoma 3 ditë në javë ose më shumë, ose zgjohet natën 1 herë në javë.'},
      {type:'med',step:true,title:'Jepe çdo ditë, dozë e ulët',chips:[['ICS/formoterol (Symbicort)','1 inhalim, 2 herë në ditë']],nodes:['check','low'],
        say:'Dhe 1 inhalim kur ka simptoma. Kontrollo së pari si e përdor inhalatorin.',
        more:[
          ['Para se ta rritësh','A e merr rregullisht? Si e përdor inhalatorin? A pi duhan? A ka diçka në shtëpi ose në punë që e nxit?'],
          ['Sa jepet','• çdo ditë: 1 inhalim në mëngjes dhe 1 në mbrëmje\n• kur ka simptoma: 1 inhalim nga i njëjti inhalator\n2 × 200 µg = 400 µg ICS (budezonid) në ditë. Kjo është dozë e ulët.'],
          ['Sa është shumë','Jo më shumë se 6 inhalime njëherësh dhe zakonisht deri në 8 në ditë, bashkë me ato të përditshmet.'],
          ['Mësoja pacientit','Ta marrë edhe kur ndihet mirë.\nTa shpëlajë gojën me ujë pas dozës së përditshme.']]},
      still,
      {type:'med',step:true,title:'Rrite në dozë mesatare',chips:[['ICS/formoterol (Symbicort)','2 inhalime, 2 herë në ditë']],nodes:['moderate'],
        say:'Dhe 1 inhalim kur ka simptoma. Zakonisht deri në 8 në ditë, kurrë mbi 12.',
        more:[
          ['Kur','Astma nuk është nën kontroll me dozën e ulët, edhe pse barin e merr rregullisht dhe mirë.'],
          ['Sa jepet','• çdo ditë: 2 inhalime në mëngjes dhe 2 në mbrëmje\n• kur ka simptoma: 1 inhalim\n4 × 200 µg = 800 µg ICS (budezonid) në ditë. Kjo është dozë mesatare.'],
          ['Sa është shumë','Zakonisht deri në 8 inhalime në ditë. Deri në 12 vetëm për pak ditë.\nI duhen më shumë? Është krizë ose astma nuk është nën kontroll.']]},
      still,
      {type:'ask',title:'Eozinofile ose FeNO ende të larta?',say:'Kontrolloji kur doza mesatare nuk mjafton.',nodes:['markers'],down:'Jo',
        side:[{when:'Po',type:'med',title:'Shqyrto bar biologjik',say:'Bashkë me pulmonologun. Doza mesatare vazhdon.',nodes:['biologic']}]},
      {type:'med',step:true,title:'Shto LTRA (montelukast)',chips:[['ICS/formoterol (Symbicort)','2 inhalime, 2 herë në ditë'],['LTRA (montelukast)','10 mg në mbrëmje']],nodes:['ltra'],
        say:'Provoje 8–12 javë. Ndryshon sjellja, humori ose gjumi? Ndale menjëherë.',
        more:[
          ['Kur','Astma nuk është nën kontroll me dozën mesatare, dhe eozinofilet e FeNO janë normale.'],
          ['Sa jepet','LTRA (montelukast) 10 mg, 1 herë në ditë në mbrëmje, me ose pa ushqim.\nICS/formoterol vazhdon: 2 inhalime, 2 herë në ditë.'],
          ['Pas 8–12 javësh','• nën kontroll: vazhdoje\n• ndihmoi pak: vazhdoje dhe kalo te hapi 5\n• nuk ndihmoi: ndale dhe kalo te hapi 5'],
          ['Paralajmërimi','Mund të shkaktojë ankth, depresion, ëndrra të këqija, agresivitet dhe mendime për vetëvrasje.\nTregoja pacientit dhe familjes. Shfaqen? Ndale barin menjëherë.']]},
      still,
      {type:'med',step:true,title:'Kalo në LABA/LAMA/ICS',give:[['triple']],nodes:['triple'],
        say:'E zëvendëson ICS/formoterol. Për simptomat jep SABA.',
        more:[
          ['Kur','Astma nuk është nën kontroll me dozën mesatare, dhe pati të paktën 1 krizë në vitin e fundit.'],
          ['Sa jepet','2 inhalime, 2 herë në ditë. Kjo është edhe doza më e lartë.'],
          ['Kur ka simptoma','SABA 1–2 inhalime. LABA/LAMA/ICS nuk përdoret kur ka krizë.'],
          ['Pse ky inhalator','NICE e shton LAMA te ICS/formoterol. LAMA (tiotropium) për astmë jepet me inhalatorin Respimat, që nuk është në listën e barnave të Kosovës.\nLABA/LAMA/ICS i ka të tri barnat bashkë.'],
          ['Kujdes','Glaukomë, prostatë e zmadhuar ose vështirësi me urinimin.\nPas dozës pacienti e shpëlan gojën me ujë.']]},
      {type:'end',title:'Kontrollo një herë në vit',say:'Edhe pas çdo krize. Shiko inhalatorin, duhanin dhe planin me shkrim.',nodes:['annual'],
        side:[{type:'care',title:'Ende pa kontroll?',say:'Shqyrto bar biologjik me pulmonologun.',nodes:['biologic']},
          {type:'care',title:'Nën kontroll prej kohësh?',say:'Ule nga një hap. Prit 8–12 javë para uljes tjetër.',nodes:['down'],open:'stepDown'}]}
    ]}
  ];

  // Special cases first, then one fixed example of a day. Short rows, the full text opens on a click.
  const dosing = {
    first:'cases',
    list:['pregnant','sport','work','avoid','twoPumps','noInhaler'],
    cases:{title:'Kur pacienti ka edhe diçka tjetër',items:[
      {id:'sabaOnly',title:'Përdorte vetëm SABA',eg:'ICS/formoterol (Symbicort)',short:'Ndërroje me ICS/formoterol, edhe kur ndihet mirë.',
        more:[
          ['Pse','SABA e hap bronkun, por inflamacioni mbetet. Pacienti ndihet mirë derisa vjen kriza.'],
          ['Çka bën','Jep ICS/formoterol 1 inhalim kur ka simptoma, në vend të SABA.\nKa simptoma të shpeshta? Fillo te hapi 2: 1 inhalim, 2 herë në ditë.'],
          ['Shenjë rreziku','Më shumë se 2 inhalatorë SABA në vit.']],
        refs:['1.7.7','1.7.2','1.6.3','1.15.1','SmPC · Symbicort']},
      {id:'stepDown',title:'Astma është nën kontroll prej kohësh',short:'Ule nga një hap, me nga 8–12 javë pritje.',
        more:[
          ['Kur','Te kontrolli vjetor, kur astma është mirë nën kontroll me dozën e tanishme.'],
          ['Si','• hapi 3: 2 inhalime 2 herë në ditë → 1 inhalim 2 herë në ditë\n• hapi 2: 1 inhalim 2 herë në ditë → vetëm kur ka simptoma\n• barin e shtuar hiqe së pari kur ndihmoi pak ose ka efekte anësore'],
          ['Pas uljes','Prit 8–12 javë. U kthyen simptomat? Kthehu te doza e mëparshme.\nPërditëso {plan|planin me shkrim}.'],
          ['Çka nuk bën','ICS nuk hiqet krejt. Hapi më i ulët është ICS/formoterol kur ka simptoma.']],
        refs:['1.10.1','1.10.2','1.10.3','1.10.4','1.7.1']},
      {id:'pregnant',title:'Është shtatzënë ose jep gji',short:'Barnat e astmës vazhdojnë njësoj.',
        more:[
          ['Çka vazhdon','ICS, LABA dhe SABA vazhdojnë njësoj.\nLTRA dhe LAMA nuk ndalen, kur duhen për ta mbajtur astmën nën kontroll.'],
          ['Krizë?','Trajtoje njësoj si jashtë shtatzënisë, edhe me kortikosteroid nga goja.\nDobia e kortikosteroidit është më e madhe se rreziku.'],
          ['Kontrolli','Shihe në fillim të shtatzënisë dhe pas lindjes. Ndihmoje ta lërë duhanin.'],
          ['Gjidhënia','Barnat e astmës jepen si zakonisht.']],
        refs:['1.12.1','1.12.2','1.12.3','1.12.4','1.12.5','1.12.6']},
      {id:'sport',title:'I vijnë simptomat gjatë sportit',short:'Shiko së pari a është astma nën kontroll.',
        more:[
          ['Së pari','Kontrollo a e merr barin rregullisht dhe si e përdor inhalatorin.\nSimptomat janë edhe jashtë sportit? Kalo te hapi tjetër.'],
          ['Para sportit','Me ICS/formoterol caktoje bashkë me pacientin kur e merr para sportit.\nMe SABA: 2 inhalime 10–15 minuta para. Jep edhe ICS, sepse SABA nuk jepet kurrë vetë.']],
        refs:['1.6.1','1.6.3','SmPC · Symbicort','SmPC · Ventolin']},
      {id:'work',title:'Është më mirë në ditët pa punë',short:'Mat PEF në ditët me punë dhe pa punë, rreth 3 javë.',
        more:[
          ['Pyet','A janë simptomat më të lehta në ditët pa punë? Po në pushim?'],
          ['Kush rrezikon më shumë','Bukëpjekësit, lyerësit me spraj, salduesit, infermieret, punëtorët e kimisë, të drurit, të ushqimit dhe ata që punojnë me kafshë.'],
          ['Si matet','{PEF} të paktën 4 herë në ditë, rreth 3 javë, në ditët me punë dhe pa punë.'],
          ['Pastaj','Vlerëson specialisti i sëmundjeve të punës. Mos e këshillo ta lërë punën para se të vërtetohet.']],
        refs:['1.4.1','1.4.2','SIGN 158 · Astma nga puna']},
      {id:'avoid',title:'Barna që e rëndojnë astmën',short:'Beta-bllokuesi dhe, te disa pacientë, NSAID.',
        more:[
          ['Beta-bllokuesi','Mos e jep në astmë, as si pika për sy: beta-bllokues (timolol).\nKa tension të lartë? Zgjidh CCB ose ARB, sipas udhëzuesit të hipertensionit.'],
          ['NSAID','Pyet: a pati frymëmarrje të vështirë pas NSAID ose aspirinës?\nPo: mos i jep më asnjë NSAID.\nJo: mund të jepet.']],
        refs:['SIGN 158 · Barna që nuk jepen','SIGN 158 · Aspirina']},
      {id:'twoPumps',title:'Merr tashmë ICS dhe SABA veç e veç',eg:'ICS/formoterol (Symbicort)',short:'Nuk është nën kontroll? Kalo në një inhalator të vetëm.',
        more:[
          ['Me dozë të ulët të ICS','Me ose pa LABA ose LTRA, dhe nuk është nën kontroll? Kalo te hapi 2: ICS/formoterol 1 inhalim, 2 herë në ditë.'],
          ['Me dozë mesatare të ICS','Me ose pa LABA, LTRA ose LAMA, dhe nuk është nën kontroll? Kalo te hapi 3: ICS/formoterol 2 inhalime, 2 herë në ditë.'],
          ['SABA','Nuk duhet më. Për simptomat përdoret i njëjti ICS/formoterol.'],
          ['Barnat shtesë','LTRA ose LAMA mbaji vetëm nëse kanë ndihmuar.']],
        refs:['1.7.8','1.7.9','1.7.10','NG245 · Tabela e dozave']},
      {id:'noInhaler',title:'Nuk mund ta përdorë inhalatorin me pluhur',eg:'ICS/formoterol (Foster)',short:'Jep spraj ICS/formoterol (Foster), por jo te hapi 1.',
        more:[
          ['Kur','Nuk thith dot mjaft fort. Spraji përdoret edhe me spacer.'],
          ['Sa jepet','ICS/formoterol (Foster 100/6), te hapi 2: 1 inhalim, 2 herë në ditë, dhe 1 kur ka simptoma. Deri në 8 në ditë.\nPër të rritur nga 18 vjeç.'],
          ['Çka nuk mundet','Nuk ka leje për përdorim vetëm kur ka simptoma, prandaj nuk jepet te hapi 1.']],
        refs:['1.7.3','NG245 · Tabela e dozave','SmPC · Fostair']}
    ]},
    day:{title:'Sa inhalime merr në ditë? Shembull te hapi 2',
      say:'Pacienti merr dozën e përditshme dhe sot pati simptoma 2 herë.',
      signs:['+','='],
      figures:[
        {id:'daily',value:'2',unit:'inhalime',short:'çdo ditë',title:'Çdo ditë: 2 inhalime',
          more:[
            ['Llogaria','1 inhalim në mëngjes + 1 inhalim në mbrëmje = 2 inhalime.'],
            ['Merren gjithmonë','Edhe kur nuk ka simptoma.']],
          refs:['1.7.3','NG245 · Tabela e dozave','SmPC · Symbicort']},
        {id:'extra',value:'2',unit:'inhalime',short:'kur pati simptoma',title:'Kur pati simptoma: 2 inhalime',
          more:[
            ['Llogaria','Pati simptoma 2 herë, nga 1 inhalim çdo herë.'],
            ['Nuk kalojnë?','Edhe 1 inhalim pas disa minutash. Jo më shumë se 6 njëherësh.\nNuk kalon as pas tyre? Është krizë.']],
          refs:['NG245 · Tabela e dozave','SmPC · Symbicort']},
        {id:'total',value:'4',unit:'inhalime',short:'sot, deri në 8',title:'Sot: 4 inhalime',
          more:[
            ['Kufiri','Zakonisht deri në 8 inhalime në ditë. Deri në 12 vetëm për pak ditë.'],
            ['Kur është shumë','I duhen inhalime shtesë 3 ditë në javë ose më shumë? Astma nuk është nën kontroll. Kalo te hapi 3.']],
          refs:['NG245 · Tabela e dozave','NG245 · Astma pa kontroll','SmPC · Symbicort']}
      ]},
    note:'Shembulli tregon si bëhet llogaria. Nuk është dozë për një pacient të caktuar.'
  };

  return {
    id:'ng245',root:'crisis',status:'draft',reviewedAt:null,reviewedBy:null,sourceCheckedAt:'2026-12-24',
    population:'Të rritur ≥18 vjeç me astmë ose dyshim për astmë. Diagnoza, trajtimi dhe ndjekja ambulatore.',
    localAlignment:'Pa miratim klinik vendor. Nuk u gjet protokoll i Kosovës për astmën. Kontrollo listën e rimbursimit dhe protokollet lokale.',
    source:{title:'Asthma: diagnosis, monitoring and chronic asthma management',version:'NICE NG245',url:page,
      published:'2024-11-27',sections:'1.1–1.2, 1.4–1.7, 1.10, 1.12 dhe 1.14–1.16. SIGN 158 për krizën, punën dhe shkaqet e tjera. SmPC për dozat e barnave. MHRA për sigurinë.'},
    links,chapters,nodes,edges,classes,meds,terms,
    sheet:{flow,caption,dosing,examples:['icsform','ltra','triple','saba','ocs','biologic'],
      heads:{},
      medsTitle:'Të gjitha barnat dhe dozat',
      medsIntro:'Doza e shembullit për të rritur. Prek barin për maksimumin, kundërindikacionet dhe produktet në Kosovë.',
      note:'Në astmë SABA nuk jepet kurrë pa ICS. Dozat vlejnë vetëm për të rritur.',noteSource:'NICE NG245'}
  };
});
