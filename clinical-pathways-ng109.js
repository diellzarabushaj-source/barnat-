/* Adult N39.0. Reference material only. One fixed worked example. No patient data, dose calculator or Rx. */
(function (root, build) {
  const graph = build();
  if (typeof module === 'object') module.exports = graph;
  else {
    root.DRxPathwayData.pathways.ng109 = graph;
    root.DRxSheets.ng109 = graph.sheet;
  }
})(globalThis, () => {
  'use strict';
  const page = 'https://www.nice.org.uk/guidance/ng109/chapter/Recommendations';
  const smpc = id => 'https://www.medicines.org.uk/emc/product/'+id+'/smpc';
  const links = {
    'NICE NG109':'https://www.nice.org.uk/guidance/ng109',
    'UKHSA · Diagnoza':'https://www.gov.uk/government/publications/urinary-tract-infection-diagnosis/diagnosis-of-urinary-tract-infections-quick-reference-tools-for-primary-care',
    'EAU 2026':'https://uroweb.org/guidelines/urological-infections/chapter/the-guideline',
    'NICE NG111 · Pielonefriti':'https://www.nice.org.uk/guidance/ng111/chapter/Recommendations',
    'NICE NG110 · Prostatiti':'https://www.nice.org.uk/guidance/ng110/chapter/Recommendations',
    'NICE NG112 · Përsëritja':'https://www.nice.org.uk/guidance/ng112/chapter/Recommendations',
    'NICE NG113 · Kateteri':'https://www.nice.org.uk/guidance/ng113/chapter/Recommendations',
    'NICE NG253 · Sepsa':'https://www.nice.org.uk/guidance/ng253/chapter/Managing-suspected-sepsis',
    'NICE NG12 · Gjaku në urinë':'https://www.nice.org.uk/guidance/ng12/chapter/Recommendations-organised-by-site-of-cancer#ng12-1_6_4',
    'SmPC · Nitrofurantoin':smpc(437), 'SmPC · Monuril':smpc(7329), 'SmPC · Cefalexin':smpc(554), 'SmPC · Co-Trimoxazole':smpc(6997),
    'SmPC · Ciprofloxacin':smpc(7257), 'SmPC · Estriol':smpc(15128)
  };

  const child = 'Vetëm për të rritur në këtë udhëzues. Dozimi pediatrik kërkon protokoll të veçantë.';
  const adult = 'Vetëm për të rritur në këtë udhëzues.';
  const meds = {
    J01XE01:{
      atc:'J01XE01', name:'Nitrofurantoinë', source:'Nitrofurantoin 50 mg · SmPC UK §§4.1–4.6', url:smpc(437), date:'2025-08-01',
      form:'Nitrofurantoin · 50 mg · kapsulë',
      indication:'Cistiti i pakomplikuar. Nuk jepet për pielonefrit ose prostatit.',
      start:'50 mg, 4 herë në ditë.', max:'50 mg, 4 herë në ditë për cistitin e thjeshtë.',
      frequency:'Çdo 6 orë, gjithmonë me ushqim ose qumësht.', duration:'Grua: 3 ditë sipas NICE, 5 ditë sipas EAU, 7 ditë sipas SmPC. Shtatzënë, burrë ose me kateter: 7 ditë.',
      renal:'eGFR <45: e kundërindikuar. eGFR 30–44: vetëm kurë e shkurtër, kur bakteri u reziston barnave të tjera.', hepatic:'Jepet me kujdes. Hepatit? Ndale menjëherë.',
      contra:'eGFR nën 45, mungesë e G6PD, porfiri akute, afër lindjes dhe gjatë saj, foshnja nën 3 muaj, mbindjeshmëri.',
      interactions:'Antacidi me magnez trisilikat ia ul përthithjen. Kinoloni ia dobëson efektin. Probenecidi ia ul nxjerrjen me urinë.',
      monitor:'Kolla, frymëmarrja, mpirja e duarve ose këmbëve dhe zverdhja: shfaqen? Ndale. Urina mund të bëhet e verdhë ose kafe, dhe kjo nuk është e rrezikshme.',
      pediatric:child,
      example:{amount:'50 mg',schedule:'4 herë në ditë, me ushqim',note:'Grua: 3 ditë. Shtatzënë ose burrë: 7 ditë. Vetëm kur eGFR është 45 ose më shumë.'}
    },
    J01XX01:{
      atc:'J01XX01', name:'Fosfomicinë', source:'Monuril 3 g · SmPC UK §§4.1–4.6', url:smpc(7329), date:'2021-05-17',
      form:'Monuril · 3 g · granula për tretje në ujë',
      indication:'Cistiti akut i pakomplikuar te gratë.',
      start:'3 g, vetëm një herë.', max:'Një dozë 3 g për një cistit.',
      frequency:'Një herë, mundësisht para gjumit, me fshikëz të zbrazët dhe 2–3 orë para ose pas ushqimit.', duration:'Një dozë.',
      renal:'Klirensi i kreatininës <10 ml/min: nuk rekomandohet.', hepatic:'SmPC nuk jep dozë të veçantë.',
      contra:'Mbindjeshmëri. Nuk është për burra dhe as për infeksion të komplikuar.',
      interactions:'Metoklopramidi ia ul përqendrimin në urinë: mos i jep bashkë. Antikoagulantët: kontrollo INR.',
      monitor:'Diarreja dhe reaksioni alergjik.',
      pediatric:child,
      example:{amount:'3 g',schedule:'vetëm një herë, para gjumit',note:'Qeska tretet në një gotë ujë dhe pihet menjëherë.'}
    },
    J01DB01:{
      atc:'J01DB01', name:'Cefaleksinë', source:'Cefalexin 500 mg · SmPC UK §§4.1–4.6', url:smpc(554), date:'2024-09-18',
      form:'Cefalexin · 500 mg · kapsulë',
      indication:'Cistiti kur zgjedhja e parë nuk ndihmon ose nuk lejohet. Pielonefriti që trajtohet nga goja.',
      start:'500 mg, 2 herë në ditë.', max:'500 mg, 2 herë në ditë për cistitin. Për pielonefrit 500 mg, 3 herë në ditë. Doza më e lartë në SmPC është 4 g në ditë.',
      frequency:'Cistit: çdo 12 orë. Pielonefrit: çdo 8 orë.', duration:'Cistit pas dështimit të barnave të tjera ose në shtatzëni: 7 ditë. Pielonefrit: 7–10 ditë.',
      renal:'Ule dozën kur veshkat janë shumë të dobëta.', hepatic:'SmPC nuk jep dozë të veçantë.',
      contra:'Alergji ndaj cefalosporinave (cefaleksinë). Kujdes kur ka pasur alergji ndaj penicilinës.',
      interactions:'Probenecidi e rrit në gjak. Metformina mund të rritet pak. Me diuretik (furosemid) ose aminoglikozid rritet rreziku për veshkat.',
      monitor:'Alergjia dhe diarreja. Veshkat te të moshuarit.',
      pediatric:child,
      example:{amount:'500 mg',schedule:'2 herë në ditë',note:'7 ditë. Për pielonefrit: 3 herë në ditë, 7–10 ditë.'}
    },
    J01EE01:{
      atc:'J01EE01', name:'Ko-trimoksazol', source:'Co-Trimoxazole Forte 160/800 mg · SmPC UK §§4.1–4.6', url:smpc(6997), date:'2026-09-01',
      form:'Co-Trimoxazole Forte · 160 mg trimetoprim + 800 mg sulfametoksazol · tabletë',
      indication:'Infeksioni urinar kur bakteri është i ndjeshëm.',
      start:'160/800 mg, 2 herë në ditë.', max:'160/800 mg, 2 herë në ditë për infeksionin urinar.',
      frequency:'Çdo 12 orë, me ushqim ose pije.', duration:'Grua: 7 ditë pas dështimit të barnave të tjera. Burrë: 7 ditë. Prostatit: 14 ditë, bashkë me urologun.',
      renal:'Klirensi i kreatininës 15–30: 1 tabletë në ditë. <15: nuk rekomandohet.', hepatic:'Në dëmtim të rëndë është e kundërindikuar.',
      contra:'Tremujori i parë i shtatzënisë. Dëmtim i rëndë i mëlçisë ose i veshkave. Porfiri. Trombocitopeni nga ky bar më parë. Mbindjeshmëri ndaj sulfonamideve (ko-trimoksazol).',
      interactions:'Me ACEi, ARB ose MRA rritet kaliumi. Varfarina: kontrollo INR më shpesh. Fenitoina dhe digoksina mund të rriten në gjak. Shmange me metotreksat.',
      monitor:'Skuqja e lëkurës me fshikëza: ndale menjëherë dhe mos e jep më kurrë. Kaliumi te i moshuari dhe kur veshkat janë të dobëta.',
      pediatric:child,
      example:{amount:'160/800 mg',schedule:'2 herë në ditë',note:'7 ditë. Janë 1 tabletë forte, ose 2 tableta nga 80/400 mg, për çdo dozë.'}
    },
    J01MA02:{
      atc:'J01MA02', name:'Ciprofloksacinë', source:'Ciprofloxacin 500 mg · SmPC UK §§4.1–4.6', url:smpc(7257), date:'2026-05-29',
      form:'Ciprofloxacin · 500 mg · tabletë e veshur',
      indication:'Prostatiti akut. Pielonefriti vetëm kur antibiotikët e tjerë nuk përshtaten. Nuk jepet për cistit të thjeshtë.',
      start:'500 mg, 2 herë në ditë.', max:'750 mg, 2 herë në ditë sipas SmPC. NICE jep 500 mg, 2 herë në ditë.',
      frequency:'Çdo 12 orë. Jo me qumësht, kos ose lëngje me kalcium.', duration:'Prostatit: 14 ditë, pastaj rishikoje. Pielonefrit: 7 ditë.',
      renal:'Klirensi 30–60: 250–500 mg çdo 12 orë. <30: 250–500 mg çdo 24 orë.', hepatic:'Pa ndryshim doze.',
      contra:'Mbindjeshmëri ndaj kinoloneve (ciprofloksacinë). Mos e jep bashkë me tizanidin. Dëmtim i tetivës nga një kinolon më parë: shmange.',
      interactions:'Kalciumi, magnezi, hekuri, zinku dhe antacidet ia ulin përthithjen: jepe 1–2 orë para tyre ose 4 orë pas tyre. Varfarina: kontrollo INR. Teofilina dhe klozapina rriten në gjak. Kujdes me barnat që e zgjasin QT.',
      monitor:'Dhimbje e tetivës, mpirje ose hutim? Ndale menjëherë. Dhimbje e papritur në gjoks, shpinë ose bark? Mendo për aortën. Glukoza, kur merr barna për diabet. Ruhet nga dielli.',
      pediatric:child,
      example:{amount:'500 mg',schedule:'2 herë në ditë',note:'Prostatit: 14 ditë. Pielonefrit: 7 ditë, vetëm kur antibiotikët e tjerë nuk përshtaten.'}
    },
    G03CA04:{
      atc:'G03CA04', name:'Estriol', source:'Estriol 0,5 mg pessary · SmPC UK §§4.1–4.4', url:smpc(15128), date:'2025-07-01',
      form:'Estriol · 0,5 mg · ovulë vaginale',
      indication:'Mungesa e estrogjenit në vaginë pas menopauzës. Parandalimi i infeksioneve urinare: NICE e lejon, por ky përdorim nuk është në SmPC.',
      start:'1 ovulë 0,5 mg në mbrëmje.', max:'1 ovulë në ditë, më së shumti 4 javë.',
      frequency:'Në mbrëmje, para gjumit. Pastaj 2 herë në javë.', duration:'Rishikoje brenda 12 muajsh.',
      renal:'SmPC nuk jep dozë të veçantë.', hepatic:'E kundërindikuar me sëmundje akute të mëlçisë, ose derisa analizat e mëlçisë të normalizohen.',
      contra:'Kancer i gjirit ose tumor që varet nga estrogjeni, gjakderdhje vaginale e pasqaruar, hiperplazi endometriale e patrajtuar, trombozë, infarkt ose anginë, porfiri.',
      interactions:'Përthithet shumë pak kur jepet 2 herë në javë. Kontrollo barnat e tjera në SmPC.',
      monitor:'Gjakderdhje nga vagina? Gjej shkakun. Trajto infeksionin vaginal para fillimit.',
      pediatric:adult,
      example:{amount:'0,5 mg',schedule:'1 ovulë në mbrëmje',note:'Deri në 4 javë, pastaj 2 herë në javë. Vetëm pas menopauzës.'}
    }
  };
  const drugClass = (atc,eg,label,title,body,group) => ({atc,eg,label,title,body,group,url:meds[atc].url});
  const classes = {
    nitro:drugClass('J01XE01','nitrofurantoinë','Nitrofuran','Antibiotik që vepron në fshikëz','Zgjedhja e parë për cistitin. Kërkon eGFR 45 ose më shumë.','Nitrofurantoinë.'),
    fosfo:drugClass('J01XX01','fosfomicinë','Fosfonik','Antibiotik me një dozë','Pihet vetëm një herë. Zgjedhje e dytë për cistitin te gratë.','Fosfomicinë.'),
    ceph:drugClass('J01DB01','cefaleksinë','Cefalosporinë','Antibiotik beta-laktam','Për pielonefritin nga goja, për shtatzënat dhe kur dy barnat e para nuk ndihmojnë.','Cefaleksinë. Në venë: ceftriakson.'),
    sulfa:drugClass('J01EE01','ko-trimoksazol','Sulfonamid','Dy antibiotikë në një tabletë','Jepet kur bakteri është i ndjeshëm. Kujdes me kaliumin dhe lëkurën.','Ko-trimoksazol.'),
    quin:drugClass('J01MA02','ciprofloksacinë','Kinolon','Antibiotik fluorokinolon','Hyn mirë në prostatë. Mund të dëmtojë tetivat dhe nervat, prandaj nuk jepet për cistit të thjeshtë.','Ciprofloksacinë.'),
    estro:drugClass('G03CA04','estriol','Estrogjen vaginal','Estrogjen që vepron në vaginë','I pakëson infeksionet e përsëritura pas menopauzës.','Estriol.')
  };
  const term = (title,body,ref) => ({title,body,url:links[ref] || page+'#ng109-'+ref.replaceAll('.','_')});
  const terms = {
    culture:term('Urinokultura','Tregon cili bakter është dhe cilët antibiotikë ndihmojnë. Merret urina e mesit, para antibiotikut.','UKHSA · Diagnoza'),
    strip:term('Shiriti i urinës','Tregon nitrite, leukocite dhe gjak. Ndihmon te gratë nën 65 vjeç. Te i moshuari dhe me kateter nuk vlen.','UKHSA · Diagnoza'),
    backup:term('Receta rezervë','Pacientja e merr recetën sot, por antibiotikun e fillon vetëm kur simptomat nuk përmirësohen brenda 48 orësh ose rëndohen.','1.1.3'),
    silent:term('Bakterie pa simptoma','Më shumë se 10⁵ bakterie për ml në urinë, pa asnjë simptomë.','1.2.1')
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

  section('fever','Urgjenca');
  add('fever','decision','A ka ethe ose dhimbje në ijë?',
    'Mat temperaturën, tensionin, pulsin dhe frymëmarrjen.\nPyet për të dridhura, të vjella dhe dhimbje në ijë.',
    '37,9 °C ose më shumë, të dridhura, të vjella ose dhimbje në ijë tregojnë pielonefrit.\nHutimi i ri, frymëmarrja e shpejtë dhe tensioni i ulët tregojnë sepsë.',
    'UKHSA · Diagnoza|1.1.15|1.1.16|NICE NG253 · Sepsa',{Po:'pyelo',Jo:'who'});
  add('pyelo','urgent','Trajto pielonefritin tani',
    'Merr {culture|urinokulturë}, pastaj jep antibiotikun menjëherë. Mos e prit rezultatin.\nJep cefalosporinë 500 mg, 3 herë në ditë, 7–10 ditë.\nMos jep nitrofurantoinë ose fosfomicinë, sepse nuk ka mjaft të dhëna që e shërojnë veshkën.',
    'Radha e plotë me doza, edhe në venë, është te pjesa e urgjencës, nën diagramë.\nBurrë me ethe dhe dhimbje në perineum? Mendo për prostatit.',
    'NICE NG111 · Pielonefriti|NICE NG110 · Prostatiti|EAU 2026|UKHSA · Diagnoza');

  section('who','Diagnoza');
  add('who','decision','Grua nën 65 vjeç, jo shtatzënë?',
    'Pyet për moshën, shtatzëninë dhe kateterin.\nKëto e ndryshojnë testin, barin dhe kohën e trajtimit.',
    'Shtatzënat dhe burrat kanë gjithmonë nevojë për urinokulturë dhe për antibiotik menjëherë.\nMbi 65 vjeç dhe me kateter shiriti i urinës nuk vlen.',
    '1.1.5|1.1.6|UKHSA · Diagnoza|NICE NG113 · Kateteri',{Po:'vaginal','Shtatzënë':'pregnant','Burrë':'man','Mbi 65 vjeç':'older','Me kateter':'catheter'});
  add('vaginal','decision','A ka sekrecion ose kruarje vaginale?',
    'Pyet për sekrecion, kruarje dhe partner të ri.\nMe sekrecion vaginal, 75–80% e grave nuk kanë infeksion urinar.',
    'Djegia mund të vijë edhe nga uretra ose nga thatësia pas menopauzës.',
    'UKHSA · Diagnoza',{Po:'sti',Jo:'signs'});
  add('sti','caution','Mendo për vaginit ose IST',
    'Ekzaminoje dhe gjej shkakun e sekrecionit.\nPyet për jetën seksuale. Me rrezik, testo për klamidie dhe gonorre.\nMos jep antibiotik për cistit pa e sqaruar këtë.',
    'Pas menopauzës mendo edhe për thatësi vaginale.',
    'UKHSA · Diagnoza');
  add('signs','decision','A ka 2 ose 3 nga këto shenja?',
    'Kërko këto tri shenja:\n• djegie kur urinon\n• çohet natën për të urinuar, dhe kjo është e re\n• urinë e turbullt',
    'Me 2 ose 3 shenja infeksioni ka gjasa të jetë i vërtetë, prandaj shiriti nuk duhet.\nMe 1 shenjë, ose me urinim të shpeshtë, gjak a dhimbje mbi pubis, bëj shiritin.',
    'UKHSA · Diagnoza',{'2 ose 3':'cystitis','1 ose asnjë':'dipstick'});
  add('dipstick','decision','Çka tregon shiriti i urinës?',
    'Lexo nitritet, leukocitet dhe gjakun te {strip|shiriti i urinës}.\n• Nitrite, ose leukocite bashkë me gjak: ka gjasa të jetë infeksion.\n• Vetëm leukocite: nuk dihet, merr urinokulturë.\n• Të gjitha negative: infeksioni ka pak gjasa.',
    'Urina e mëngjesit është më e saktë, sepse nitritet duan të paktën 4 orë në fshikëz.',
    'UKHSA · Diagnoza',{'Nitrite, ose leukocite me gjak':'cystitis','Vetëm leukocite':'culture','Të gjitha negative':'unlikely'});
  add('unlikely','caution','Kërko shkak tjetër',
    'Mos jep antibiotik dhe mos merr urinokulturë.\nJep paracetamol dhe këshilloje të pijë ujë mjaftueshëm.\nPas 48 orësh nuk është më mirë? Kontrolloje prapë.',
    'Vetëm gjak në shirit, pa nitrite dhe pa leukocite? Përsërite dhe kërko shkakun.',
    'UKHSA · Diagnoza|1.3.1|1.3.2');
  add('culture','action','Merr urinokulturë',
    'Vetëm leukocitet nuk e vërtetojnë infeksionin.\nSimptoma të forta? Fillo antibiotikun menjëherë.\nSimptoma të lehta? Jep {backup|recetën rezervë}.',
    'Ndrysho antibiotikun kur urinokultura tregon rezistencë dhe simptomat nuk po përmirësohen.',
    'UKHSA · Diagnoza|1.1.3|1.1.4',{'Antibiotiku':'first'});
  add('cystitis','action','Është cistit',
    'Urinokultura nuk duhet te çdo grua me cistit të thjeshtë.\nMerre kur ka rrezik për rezistencë:\n• mori antibiotik në 6 muajt e fundit\n• infeksioni u përsërit ose ishte rezistent më parë\n• ka probleme me veshkat ose rrugët urinare\n• ishte në spital mbi 7 ditë në 6 muajt e fundit',
    'Këshilloje të pijë ujë mjaftueshëm. Për dhimbje jep paracetamol ose NSAID, kur i lejohet.',
    'UKHSA · Diagnoza|1.1.2|1.1.3|1.3.1|1.3.2',{'Barnat':'first'});

  section('first','Barnat hap pas hapi');
  add('first','therapy','Hapi 1: nitrofurantoinë',
    'Jep nitrofurantoinë 50 mg, 4 herë në ditë, 3 ditë, me ushqim.\neGFR nën 45? Mos e jep dhe kalo te hapi 2.\nSimptoma të lehta? Mund t’i japësh {backup|recetë rezervë}.',
    'Mos e jep me mungesë të G6PD ose me porfiri.\nMerr frymë keq, i mpihen duart ose zverdhet? Të ndalet menjëherë.\nEAU rekomandon 5 ditë, NICE 3 ditë.',
    '1.1.3|1.4.1|SmPC · Nitrofurantoin|EAU 2026',{'Kontrolli':'review'});
  add('review','decision','A është më mirë pas 48 orësh?',
    'Pyet a po pakësohet djegia dhe urinimi i shpeshtë.\nEthe ose dhimbje në ijë? Trajtoje si pielonefrit.',
    'Nuk është më mirë: merr urinokulturë dhe mendo edhe për diagnozë tjetër.',
    '1.1.14|1.1.15',{Po:'finish',Jo:'second'});
  add('second','therapy','Hapi 2: fosfomicinë',
    'Merr urinokulturë, pastaj jep fosfomicinë 3 g, vetëm një herë.\nE pi para gjumit, me fshikëz të zbrazët dhe 2–3 orë pas ushqimit.',
    'Qeska tretet në një gotë ujë dhe pihet menjëherë.\nMos e jep me metoklopramid ose kur klirensi i kreatininës është nën 10.\nNuk është për burra.',
    '1.1.15|1.4.1|SmPC · Monuril',{'Funksionon':'finish','Nuk funksionon':'bysens'});
  add('bysens','therapy','Hapi 3: sipas urinokulturës',
    'Jep vetëm barin që tregon urinokultura, 7 ditë:\n• cefalosporinë 500 mg, 2 herë në ditë, ose\n• sulfonamid 160/800 mg, 2 herë në ditë',
    'Pas dështimit, EAU këshillon 7 ditë me një bar tjetër.\nSulfonamidi e rrit kaliumin bashkë me ACEi, ARB ose MRA.\nUrinokultura negative? Kërko shkak tjetër.',
    '1.1.4|1.1.15|EAU 2026|SmPC · Cefalexin|SmPC · Co-Trimoxazole',{'Kontrolli':'finish'});
  add('finish','decision','A u shërua?',
    'Le t’i përfundojë ditët e caktuara.\nSimptomat kaluan? Mos bëj urinokulturë kontrolli.\nU kthyen brenda 2 javësh? Merr urinokulturë dhe jep 7 ditë bar tjetër.',
    'Kontrollo prapë urinën vetëm kur ka pasur gjak.',
    'EAU 2026|NICE NG12 · Gjaku në urinë',{'Përsëritet':'recurrent','Ka gjak në urinë':'blood'});

  section('pregnant','Shtatzënë, burrë, mbi 65 ose me kateter');
  add('pregnant','therapy','Shtatzënë: trajto menjëherë',
    'Merr urinokulturë, pastaj jep nitrofurantoinë 50 mg, 4 herë në ditë, 7 ditë.\nËshtë afër lindjes? Jep cefalosporinë 500 mg, 2 herë në ditë, 7 ditë.\nBakteriet trajtohen edhe pa simptoma.',
    'Nitrofurantoina nuk jepet afër lindjes dhe gjatë saj. Në tremujorin e tretë jepet vetëm kur dobia është më e madhe se rreziku.\nMos jep kinolon. Sulfonamidin mos e jep në tremujorin e parë dhe afër lindjes.',
    '1.1.5|1.1.6|1.1.7|1.2.2|1.4.1|SmPC · Nitrofurantoin|SmPC · Co-Trimoxazole|SmPC · Ciprofloxacin');
  add('man','therapy','Burrë: trajto 7 ditë',
    'Merr urinokulturë, pastaj jep antibiotikun menjëherë.\nJep sulfonamid 160/800 mg, 2 herë në ditë, 7 ditë.\nEthe ose dhimbje në perineum? Mendo për prostatit.',
    'Pa shenja të prostatës mund të japësh edhe nitrofurantoinë 50 mg, 4 herë në ditë, 7 ditë.\nShiriti negativ nuk e përjashton infeksionin.\nU përsërit? Kërko pengesë bashkë me urologun.',
    '1.1.5|1.1.6|1.1.8|1.4.1|EAU 2026|UKHSA · Diagnoza|SmPC · Co-Trimoxazole');
  add('older','action','Mbi 65 vjeç: shiko simptomat',
    'Mos bëj shirit të urinës, sepse bakteriet janë të shpeshta edhe pa infeksion.\nTrajto kur ka djegie të re, ose 2 a më shumë shenja të tjera të reja.\nMerr urinokulturë para antibiotikut.',
    'Shenja të tjera të reja: ethe, urinim i shpeshtë, mosmbajtje, hutim, dhimbje mbi pubis ose gjak i dukshëm.\nKa vetëm hutim? Kërko dhimbje, infeksion tjetër, kapsllëk, dehidrim ose bar të ri.',
    'UKHSA · Diagnoza|1.2.1|1.4.1');
  add('catheter','action','Me kateter: ndërroje kateterin',
    'Trajto vetëm kur ka simptoma. Mos bëj shirit të urinës.\nKateteri ka mbi 7 ditë? Hiqe ose ndërroje.\nMerr urinokulturë nga kateteri i ri, pastaj jep antibiotikun menjëherë.',
    'Pa ethe dhe pa dhimbje në ijë: nitrofurantoinë 50 mg, 4 herë në ditë, 7 ditë.\nMe ethe ose dhimbje në ijë: cefalosporinë 500 mg, 2 ose 3 herë në ditë, 7–10 ditë.',
    'NICE NG113 · Kateteri|UKHSA · Diagnoza');

  section('recurrent','Kur përsëritet');
  add('recurrent','end','Kërko pse përsëritet',
    'Është e përsëritur kur ka 2 infeksione në 6 muaj ose 3 në 1 vit.\nVërtetoje me urinokulturë.\nPas menopauzës provo estrogjen vaginal.\nKa shkaktar, p.sh. marrëdhënie seksuale? Jep një dozë antibiotik vetëm atëherë.',
    'Burrë, shtatzënë, pielonefrit i përsëritur ose shkak i panjohur? Bëj ekografi dhe shihe bashkë me urologun.',
    'NICE NG112 · Përsëritja|EAU 2026|SmPC · Estriol');
  add('blood','caution','Ende ka gjak në urinë?',
    'Kontrollo urinën prapë pasi të shërohet infeksioni.\n45 vjeç ose më shumë, dhe gjaku i dukshëm mbetet ose kthehet? Bëj ekografi dhe cistoskopi me urologun.',
    '60 vjeç ose më shumë: bëje edhe kur gjaku shihet vetëm në test dhe ka djegie ose leukocite të larta në gjak.',
    'NICE NG12 · Gjaku në urinë');

  // Two columns of one flowchart. A box names the steps of the graph it stands for.
  const flow = [
    {id:'diagnosis',title:'Diagnoza',steps:[
      {type:'start',title:'Dyshim për infeksion urinar',say:'Djegie kur urinon, urinim i shpeshtë, urinë e turbullt, gjak ose dhimbje mbi pubis.',nodes:['fever']},
      {type:'ask',title:'A ka ethe ose dhimbje në ijë?',say:'Edhe të dridhura ose të vjella.',nodes:['fever'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Trajto pielonefritin tani',say:'Urinokulturë dhe antibiotik menjëherë.',nodes:['pyelo'],go:'acute'}]},
      {type:'ask',title:'Grua nën 65 vjeç, jo shtatzënë?',say:'Dhe nuk ka kateter.',nodes:['who'],down:'Po',
        side:[
          {when:'Jo',type:'med',title:'Shtatzënë?',give:[['nitro']],say:'7 ditë. Merr urinokulturë para barit. Afër lindjes jep cefalosporinë.',nodes:['pregnant'],open:'pregnant'},
          {when:'Jo',type:'med',title:'Burrë?',give:[['sulfa']],say:'7 ditë. Merr urinokulturë para barit.',nodes:['man'],open:'man'},
          {when:'Jo',type:'care',title:'Mbi 65 vjeç?',say:'Mos bëj shirit. Shiko simptomat e reja.',nodes:['older'],open:'older'},
          {when:'Jo',type:'care',title:'Me kateter?',say:'Ndërroje kateterin. Trajto vetëm me simptoma.',nodes:['catheter'],open:'catheter'}]},
      {type:'ask',title:'A ka sekrecion ose kruarje vaginale?',nodes:['vaginal'],down:'Jo',
        side:[{when:'Po',type:'care',title:'Mendo për vaginit ose IST',say:'Ekzaminoje. Me sekrecion, shumica nuk kanë infeksion urinar.',nodes:['sti']}]},
      {type:'ask',title:'A ka 2 ose 3 nga këto shenja?',say:'Djegie kur urinon.\nÇohet natën për të urinuar, dhe kjo është e re.\nUrinë e turbullt.',nodes:['signs'],down:'Po',
        side:[{when:'Jo',type:'do',title:'Bëj shiritin e urinës',say:'Nitrite, ose leukocite me gjak: është cistit. Vetëm leukocite: merr urinokulturë. Negativ: kërko shkak tjetër.',nodes:['dipstick','culture','unlikely']}]},
      {type:'ok',title:'Është cistit',say:'Urinokulturë vetëm kur ka rrezik për rezistencë, p.sh. mori antibiotik në 6 muajt e fundit.',nodes:['cystitis']}
    ]},
    {id:'treatment',title:'Barnat hap pas hapi',steps:[
      {type:'med',step:true,title:'Fillo nitrofurantoinë',give:[['nitro']],nodes:['first'],
        say:'3 ditë. Merret me ushqim. eGFR nën 45? Mos e jep dhe kalo te hapi 2.',
        more:[
          ['Kujt i jepet','Gruas nën 65 vjeç me cistit të thjeshtë dhe eGFR 45 ose më shumë.'],
          ['Sa jepet','50 mg, 4 herë në ditë, 3 ditë. Gjithmonë me ushqim ose qumësht.\nTableta me çlirim të zgjatur (100 mg, 2 herë në ditë) nuk është në listën e barnave të Kosovës.'],
          ['Mos e jep','eGFR nën 45, mungesë e G6PD, porfiri, afër lindjes, ose kur dyshon për pielonefrit a prostatit.'],
          ['Tregoji pacientes','Urina mund të bëhet e verdhë ose kafe.\nMerr frymë keq, i mpihen duart ose zverdhet? Ta ndalë dhe të vijë menjëherë.'],
          ['Pse 3 ditë?','NICE jep 3 ditë. EAU jep 5 ditë dhe SmPC 7 ditë.']],
        side:[{type:'care',title:'Simptoma të lehta?',say:'Jepi recetë rezervë. E fillon barin vetëm kur nuk është më mirë brenda 48 orësh.',nodes:['first'],
          more:[['Receta rezervë','E merr recetën sot, por barin e fillon vetëm kur simptomat nuk përmirësohen brenda 48 orësh, ose kur rëndohen.'],['Kujt jo','Shtatzënës, burrit dhe pacientes me rrezik për komplikime, p.sh. me imunitet të dobët. Atyre jepua antibiotikun menjëherë.']],refs:['1.1.3','1.1.5','1.1.13']}]},
      {type:'ask',title:'A është më mirë pas 48 orësh?',say:'Ethe ose dhimbje në ijë? Trajtoje si pielonefrit.',nodes:['review'],down:'Jo',
        side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',say:'Përfundoji ditët. Urinokulturë kontrolli nuk duhet.',nodes:['finish']}]},
      {type:'med',step:true,title:'Kalo në fosfomicinë',give:[['fosfo']],nodes:['second'],
        say:'Merr urinokulturë para saj. E pi me fshikëz të zbrazët.',
        more:[
          ['Kur','Nitrofurantoina nuk ndihmoi pas 48 orësh, ose nuk i lejohet.'],
          ['Sa jepet','3 g, vetëm një herë. Qeska tretet në një gotë ujë dhe pihet menjëherë.\nMë së miri para gjumit, me fshikëz të zbrazët dhe 2–3 orë pas ushqimit.'],
          ['Urinokultura','Merre para barit. Rezultati duhet për hapin tjetër.'],
          ['Mos e jep','Burrit, me klirens të kreatininës nën 10 ose bashkë me metoklopramid.']]},
      {type:'ask',title:'A kaluan simptomat?',say:'Prit rezultatin e urinokulturës.',nodes:['finish'],down:'Jo',
        side:[{when:'Po',type:'ok',title:'Mjafton kaq',say:'Një dozë mjafton. Urinokulturë kontrolli nuk duhet.',nodes:['finish']}]},
      {type:'med',step:true,title:'Zgjidhe sipas urinokulturës',give:[['ceph','sulfa']],either:true,nodes:['bysens'],
        say:'7 ditë. Jep vetëm barin ndaj të cilit bakteri është i ndjeshëm.',
        more:[
          ['Kur','Dy barnat e para nuk ndihmuan, ose bakteri u reziston atyre.'],
          ['Sa jepet','• Cefalosporinë 500 mg, 2 herë në ditë, 7 ditë\n• Sulfonamid 160/800 mg, 2 herë në ditë, 7 ditë\nJep vetëm njërin.'],
          ['Pse 7 ditë','Pas dështimit EAU këshillon 7 ditë me një bar tjetër.'],
          ['Kujdes','Sulfonamidi e rrit kaliumin bashkë me ACEi, ARB ose MRA. Mos e jep kur ka pasur alergji ndaj tij.\nCefalosporina nuk jepet kur ka pasur alergji ndaj saj.'],
          ['Urinokultura negative?','Mos jep antibiotik tjetër. Kërko vaginit, IST, gurë ose fshikëz të dhimbshme.']]},
      {type:'end',title:'Kërko pse përsëritet',say:'2 herë në 6 muaj, ose 3 herë në 1 vit.',nodes:['recurrent'],open:'recurrent',
        side:[{type:'care',title:'Ende ka gjak në urinë?',say:'45 vjeç ose më shumë: bëj ekografi dhe cistoskopi me urologun.',nodes:['blood']}]}
    ]}
  ];

  // Special cases first, then one fixed example. Short rows, the full text opens on a click.
  const dosing = {
    first:'cases',
    list:['renal','menopause','silent','together'],
    cases:{title:'Kur pacienti ka edhe diçka tjetër',items:[
      {id:'pregnant',title:'Shtatzënë',eg:'nitrofurantoinë',short:'Merr urinokulturë dhe jep antibiotikun menjëherë, 7 ditë.',
        more:[
          ['Para antibiotikut','Merr urinokulturë. Mos e prit rezultatin.'],
          ['Zgjedhja e parë','Nitrofurantoinë 50 mg, 4 herë në ditë, 7 ditë, me ushqim, kur eGFR është 45 ose më shumë.\nNë tremujorin e tretë jepe vetëm kur dobia është më e madhe se rreziku.'],
          ['Nuk ndihmoi, ose është afër lindjes?','Cefalosporinë 500 mg, 2 herë në ditë, 7 ditë.\nPenicilinë 500 mg, 3 herë në ditë, 7 ditë, vetëm kur urinokultura tregon që ndihmon.'],
          ['Mos jep','• kinolon\n• sulfonamid në tremujorin e parë dhe afër lindjes'],
          ['Bakterie pa simptoma','Trajtoji edhe ato, sepse mund të shkaktojnë pielonefrit dhe lindje të parakohshme. Zgjidhe barin sipas urinokulturës.'],
          ['Ethe ose dhimbje në ijë?','Është pielonefrit. Shih urgjencën nën diagramë.']],
        refs:['1.1.5','1.1.6','1.1.7','1.2.1','1.2.2','1.4.1','SmPC · Nitrofurantoin','SmPC · Co-Trimoxazole','SmPC · Ciprofloxacin']},
      {id:'man',title:'Burrë',eg:'sulfonamid (ko-trimoksazol)',short:'Merr urinokulturë dhe jep antibiotikun menjëherë, 7 ditë.',
        more:[
          ['Para antibiotikut','Merr urinokulturë. Shiriti negativ nuk e përjashton infeksionin.\nI ri dhe aktiv seksualisht? Testo edhe për klamidie dhe gonorre.'],
          ['Sa jepet','Sulfonamid 160/800 mg, 2 herë në ditë, 7 ditë.\nPa shenja të prostatës mund të japësh edhe nitrofurantoinë 50 mg, 4 herë në ditë, 7 ditë.'],
          ['Ethe ose dhimbje në perineum?','Mendo për prostatit. Mos jep nitrofurantoinë, sepse nuk arrin mjaft në prostatë. Shih urgjencën nën diagramë.'],
          ['Përsëritet?','Kërko pengesë, gurë ose mbetje të urinës me ekografi, bashkë me urologun.']],
        refs:['1.1.5','1.1.6','1.1.8','1.4.1','EAU 2026','UKHSA · Diagnoza','NICE NG112 · Përsëritja','SmPC · Co-Trimoxazole']},
      {id:'older',title:'Mbi 65 vjeç',short:'Mos bëj shirit të urinës. Vendos sipas simptomave të reja.',
        more:[
          ['Pse jo shiriti','Me moshën, bakteriet në urinë janë të shpeshta edhe pa infeksion.'],
          ['Kur është infeksion','Djegie e re kur urinon, ose 2 a më shumë nga këto të reja:\n• ethe, edhe vetëm 1,5 °C mbi të zakonshmen, 2 herë në 12 orë\n• urinim i shpeshtë ose urgjent\n• mosmbajtje e urinës\n• hutim ose dobësim i shpejtë\n• dhimbje mbi pubis\n• gjak i dukshëm në urinë'],
          ['Çka jep','Merr urinokulturë para antibiotikut.\nGrua: nitrofurantoinë 50 mg, 4 herë në ditë, 3 ditë, kur eGFR është 45 ose më shumë.\nBurrë: antibiotik menjëherë, 7 ditë.'],
          ['Ka vetëm hutim?','Kërko shkak tjetër: dhimbje, infeksion tjetër, kapsllëk, dehidrim ose bar të ri.']],
        refs:['UKHSA · Diagnoza','1.1.3','1.1.5','1.4.1','SmPC · Nitrofurantoin']},
      {id:'catheter',title:'Me kateter',short:'Trajto vetëm kur ka simptoma. Hiqe ose ndërroje kateterin.',
        more:[
          ['Pa simptoma','Mos bëj shirit dhe mos jep antibiotik. Pas 1 muaji me kateter pothuajse të gjithë kanë bakterie në urinë.'],
          ['Kur ka simptoma','Ethe, të dridhura, hutim i ri, dhimbje mbi pubis ose në ijë, ose gjak i dukshëm.'],
          ['Kateteri','Ka mbi 7 ditë? Hiqe ose ndërroje. Mos e vono antibiotikun për këtë.\nMerr urinokulturën nga kateteri i ri, ose nga urina e mesit kur kateteri hiqet.'],
          ['Pa ethe dhe pa dhimbje në ijë','Nitrofurantoinë 50 mg, 4 herë në ditë, 7 ditë, kur eGFR është 45 ose më shumë.'],
          ['Me ethe ose dhimbje në ijë','Cefalosporinë 500 mg, 2 ose 3 herë në ditë, 7–10 ditë. I sëmurë rëndë ose vjell? Shih urgjencën nën diagramë.']],
        refs:['NICE NG113 · Kateteri','UKHSA · Diagnoza','SmPC · Nitrofurantoin','SmPC · Cefalexin']},
      {id:'recurrent',title:'Infeksioni përsëritet',eg:'estrogjen vaginal (estriol)',short:'2 herë në 6 muaj, ose 3 herë në 1 vit.',
        more:[
          ['Së pari','Vërtetoje me urinokulturë dhe trajtoje infeksionin e tanishëm.\nKëshilloje: të pijë ujë mjaftueshëm, të mos e mbajë urinën, të urinojë pas marrëdhënies seksuale dhe të fshihet nga para prapa.'],
          ['Pas menopauzës','Estrogjen vaginal: 1 ovulë 0,5 mg në mbrëmje deri në 4 javë, pastaj 2 herë në javë. Rishikoje brenda 12 muajsh.\nNICE e lejon, por ky përdorim nuk është në SmPC.'],
          ['Ka shkaktar, p.sh. marrëdhënie seksuale?','Nitrofurantoinë 100 mg, vetëm një herë pas shkaktarit, kur eGFR është 45 ose më shumë.\nOse cefalosporinë 500 mg, vetëm një herë.'],
          ['Nuk mjafton?','Nitrofurantoinë 50–100 mg çdo mbrëmje. Rishikoje brenda 6 muajsh.\nNë përdorim të gjatë pyet për kollë, frymëmarrje dhe mpirje, dhe kontrollo mëlçinë.'],
          ['Kërko shkakun','Burrë, shtatzënë, pielonefrit i përsëritur ose shkak i panjohur: bëj ekografi dhe shihe bashkë me urologun.']],
        refs:['NICE NG112 · Përsëritja','EAU 2026','SmPC · Estriol','SmPC · Nitrofurantoin']},
      {id:'renal',title:'Veshkat janë të dobëta',eg:'fosfomicinë',short:'eGFR nën 45: mos jep nitrofurantoinë. Jep fosfomicinë.',
        more:[
          ['eGFR nën 45','Mos jep nitrofurantoinë. Është e kundërindikuar.\neGFR 30–44: vetëm kurë e shkurtër, kur bakteri u reziston barnave të tjera.'],
          ['Fosfomicina','3 g, vetëm një herë. Jo kur klirensi i kreatininës është nën 10.'],
          ['Sulfonamidi','Klirensi 15–30: 160/800 mg, 1 herë në ditë. Nën 15: mos e jep.\nKontrollo kaliumin.'],
          ['Cefalosporina','Ule dozën kur veshkat janë shumë të dobëta.'],
          ['Kinoloni','Klirensi 30–60: 250–500 mg çdo 12 orë. Nën 30: 250–500 mg çdo 24 orë.']],
        refs:['1.4.1','SmPC · Nitrofurantoin','SmPC · Monuril','SmPC · Co-Trimoxazole','SmPC · Cefalexin','SmPC · Ciprofloxacin']},
      {id:'menopause',title:'Djegie dhe thatësi pas menopauzës',eg:'estrogjen vaginal (estriol)',short:'Mund të mos jetë infeksion. Provo estrogjen vaginal.',
        more:[
          ['Pse','Pa estrogjen vagina dhe uretra hollohen. Kjo shkakton djegie dhe e rrit rrezikun për infeksion.'],
          ['Sa jepet','1 ovulë 0,5 mg në mbrëmje deri në 4 javë, pastaj 2 herë në javë.'],
          ['Mos e jep','Me kancer të gjirit, tumor që varet nga estrogjeni, trombozë, infarkt, ose gjakderdhje vaginale të pasqaruar.'],
          ['Kontrolli','Rishikoje brenda 12 muajsh. Gjakderdhje nga vagina? Gjej shkakun menjëherë.']],
        refs:['UKHSA · Diagnoza','NICE NG112 · Përsëritja','SmPC · Estriol']},
      {id:'silent',title:'Bakterie në urinë, pa simptoma',short:'Mos jep antibiotik. Trajtohet vetëm në shtatzëni.',
        more:[
          ['Çka bën','Mos jep antibiotik, as te i moshuari, as me diabet, as me kateter. Nuk ndihmon dhe e rrit rezistencën.'],
          ['Përjashtimet','Trajtohet vetëm në shtatzëni dhe para një operacioni urologjik që e dëmton mukozën.'],
          ['Mos e kërko','Pa simptoma mos bëj shirit dhe urinokulturë.']],
        refs:['1.2.1','1.2.2','EAU 2026','UKHSA · Diagnoza','NICE NG113 · Kateteri']},
      {id:'together',title:'Merr edhe barna të tjera',short:'Shiko kaliumin, INR dhe barnat që nuk jepen bashkë.',
        more:[
          ['Sulfonamidi','E rrit kaliumin bashkë me ACEi, ARB ose MRA. Zgjidh bar tjetër ose kontrollo kaliumin.\nVarfarina: kontrollo INR. Metotreksati: shmange.'],
          ['Kinoloni','Mos e jep me tizanidin.\nKalciumin, hekurin dhe antacidet merri veç: kinoloni 1–2 orë para tyre ose 4 orë pas tyre.\nVarfarina: kontrollo INR. Kujdes me barnat që e zgjasin QT.'],
          ['Nitrofurantoina','Mos e jep bashkë me antacid me magnez trisilikat.'],
          ['Fosfomicina','Mos e jep bashkë me metoklopramid.']],
        refs:['SmPC · Co-Trimoxazole','SmPC · Ciprofloxacin','SmPC · Nitrofurantoin','SmPC · Monuril']}
    ]},
    day:{title:'Sa kapsula nitrofurantoinë i duhen? Shembull',
      say:'Grua me cistit të thjeshtë: nitrofurantoinë 50 mg, 4 herë në ditë, 3 ditë.',
      signs:['×','='],
      figures:[
        {id:'capsules',value:'4',unit:'kapsula',short:'çdo ditë, me ushqim',title:'Çdo ditë: 4 kapsula',
          more:[
            ['Si merren','1 kapsulë 50 mg, 4 herë në ditë: me mëngjes, drekë, darkë dhe para gjumit me pak ushqim ose qumësht.']],
          refs:['1.4.1','SmPC · Nitrofurantoin']},
        {id:'days',value:'3',unit:'ditë',short:'grua, jo shtatzënë',title:'3 ditë',
          more:[
            ['Grua, jo shtatzënë','3 ditë sipas NICE. EAU jep 5 ditë.'],
            ['Shtatzënë ose burrë','7 ditë: 4 × 7 = 28 kapsula.']],
          refs:['1.4.1','EAU 2026']},
        {id:'total',value:'12',unit:'kapsula',short:'për krejt kurën',title:'Krejt kura: 12 kapsula',
          more:[
            ['Llogaria','4 kapsula × 3 ditë = 12 kapsula nga 50 mg.'],
            ['Shtatzënë ose burrë','4 kapsula × 7 ditë = 28 kapsula.']],
          refs:['1.4.1','SmPC · Nitrofurantoin']}
      ]},
    note:'Shembulli tregon si bëhet llogaria. Nuk është dozë për një pacient të caktuar.'
  };

  return {
    id:'ng109',root:'fever',status:'draft',reviewedAt:null,reviewedBy:null,sourceCheckedAt:'2026-12-24',
    population:'Të rritur ≥18 vjeç me dyshim për infeksion urinar: gra, shtatzëna, burra, mbi 65 vjeç dhe me kateter.',
    localAlignment:'Pa miratim klinik vendor. Nuk u gjet protokoll i Kosovës për infeksionet urinare. Kontrollo rezistencën lokale, listën e rimbursimit dhe protokollet lokale.',
    source:{title:'Urinary tract infection (lower): antimicrobial prescribing',version:'NICE NG109',url:page,
      published:'2018-10-31',sections:'1.1–1.4. UKHSA për diagnozën. NICE NG110–NG113 për prostatitin, pielonefritin, përsëritjen dhe kateterin. EAU 2026 për hapin 3 dhe burrat. SmPC për dozat e barnave.'},
    links,chapters,nodes,edges,classes,meds,terms,
    sheet:{flow,caption,dosing,examples:['nitro','fosfo','ceph','sulfa','quin','estro'],
      heads:{},
      medsTitle:'Të gjitha barnat dhe dozat',
      medsIntro:'Doza e shembullit për të rritur. Prek barin për maksimumin, kundërindikacionet dhe produktet në Kosovë.',
      note:'Bakteriet pa simptoma trajtohen vetëm në shtatzëni.',noteSource:'NICE NG109 · 1.2'}
  };
});
