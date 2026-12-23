/* NICE NG136 only. A labelled edge opens a section for review. It never evaluates a patient. */
(function (root, build) {
  const content = build();
  if (typeof module === 'object') module.exports = content;
  else root.DRxPathwayData.pathways.nice = content;
})(globalThis, () => {
  'use strict';
  const chapters = [
    { id:'triage', label:'Vlerësimi' },
    { id:'office', label:'Diagnoza' },
    { id:'initiate', label:'Trajtimi' },
    { id:'target', label:'Ndjekja' }
  ];
  const nodes = [], edges = [];
  function add(chapter, id, kind, title, body, refs, choices = {}, details = '') {
    nodes.push({id, chapter, kind, title, body, details, refs:refs.split(' ')});
    for (const [label, to] of Object.entries(choices)) edges.push({from:id, label, to});
  }
  const assess = add.bind(null, 'triage');
  const diagnose = add.bind(null, 'office');
  const treat = add.bind(null, 'initiate');
  const follow = add.bind(null, 'target');

  assess('triage','decision','A ka urgjencë hipertensive?',
    '{severe|Hipertension i rëndë} me {alarm|shenja alarmi}, ose dyshim për {pheo|feokromocitomë} në çdo vlerë të tensionit.',
    '1.5.2 1.5.3', {Po:'today', Jo:'severe'},
    'Në ordinancë, sistolik ≥180 ose diastolik ≥120 {mmHg} me {retinal|hemorragji retinale}, {disc|papiledemë}, konfuzion të ri, dhimbje gjoksi, shenja të insuficiencës kardiake ose {kidney|dëmtim akut renal}. Simptomat kërcënuese për jetën trajtohen si urgjencë edhe nën këto pragje.');
  assess('today','urgent','Trajto urgjencën tani',
    'Gjej organin e prekur dhe ul tensionin sipas tij. Dyshon për {pheo|feokromocitomë}? Mos jep vetëm beta-bllokues.',
    '1.5.2 1.5.3', {},
    'NICE kërkon që ky pacient të vlerësohet nga specialisti po atë ditë dhe nuk jep doza. Barnat dhe dozat te pjesa e urgjencës vijnë nga ESC, një përmbledhje e BJA Education dhe SmPC-të.');
  assess('severe','decision','A është tensioni në nivel të rëndë?',
    'Në ordinancë, sistolik ≥180 ose diastolik ≥120 {mmHg}, pa shenjat e mësipërme.',
    '1.5.1 1.5.2', {Po:'organs', Jo:'office'});
  assess('organs','caution','Ka dëmtim të organeve shënjestër?',
    'Kryej {tests|ekzaminimet} sa më shpejt. Mos e trajto rezultatin e panjohur si mungesë dëmtimi.',
    '1.5.1 1.3.3', {Po:'immediate', Jo:'week', 'Pa rezultat':'pending'});
  assess('pending','caution','Plotëso vlerësimin urgjent',
    'Kërko {damage|dëmtimin e organeve}. Nëse shfaqen {alarm|shenja alarmi}, trajtoje si urgjencë.',
    '1.5.1 1.5.2 1.3.3');
  assess('immediate','caution','Shqyrto fillimin e menjëhershëm',
    'Organet janë dëmtuar, por nuk ka shenja alarmi? Shqyrto barnat menjëherë, pa pritur {ABPM} ose {HBPM}.',
    '1.5.1 1.4.29 1.4.31', {'Pas vendimit klinik':'scope'});
  assess('week','action','Rivlerësim brenda 7 ditëve',
    'Përsërit matjen në ordinancë brenda 7 ditëve ose shqyrto {ABPM} dhe siguro kontroll klinik brenda 7 ditëve. Nëse nuk tolerohet, përdor {HBPM}.',
    '1.5.1 1.2.6 1.2.7');

  diagnose('office','decision','A është TA në ordinancë ≥140/90?',
    'Pas {measure|matjes së saktë}, sistolik ≥140 ose diastolik ≥90 {mmHg}. Ky hap vlen pas përjashtimit të {severe|hipertensionit të rëndë} dhe urgjencës.',
    '1.2.1 1.2.2 1.2.3 1.5.1', {Po:'outside', Jo:'negative'},
    'Përsërit matjen. Kur dy vlerat dallojnë ndjeshëm, mat për herë të tretë. Shëno vlerën më të ulët nga dy matjet e fundit.');
  diagnose('outside','action','Konfirmo jashtë ordinancës',
    'Ofro {ABPM}. Nëse nuk përshtatet ose nuk tolerohet, ofro {HBPM}. Ndërkohë vlerëso {damage|dëmtimin organor}, pastaj {risk|rrezikun kardiovaskular}.',
    '1.2.3 1.2.4 1.2.5 1.2.6 1.2.7 1.3.3', {'Me matje të vlefshme':'confirm'},
    'Për {ABPM} duhen ≥2 matje në orë dhe mesatarja e ≥14 matjeve gjatë zgjimit. Për {HBPM} duhen 2 matje ulur me ≥1 minutë ndërmjet, dy herë në ditë për 4–7 ditë, idealisht 7. Hiq ditën e parë dhe nxirr mesataren e të tjerave.');
  diagnose('confirm','decision','Mesatarja ≥135/85 mmHg?',
    'Sistolik ≥135 ose diastolik ≥85 në {ABPM} gjatë zgjimit ose në {HBPM}, bashkë me {TA} ≥140/90 në ordinancë.',
    '1.2.8 1.4.18', {Po:'workup', Jo:'negative'});
  diagnose('negative','end','Diagnoza nuk është konfirmuar',
    'Në mospërputhje vlerëso {masked|hipertensionin e maskuar} ose {white|efektin e bluzës së bardhë}. Në dëmtim organor kërko shkaqe të tjera.',
    '1.2.9 1.2.10 1.2.11 1.2.12 1.4.18', {},
    'Nëse hipertensioni përjashtohet, mat tensionin të paktën një herë në 5 vjet, më shpesh nëse është i ngritur. Te {T2|diabeti tip 2} pa hipertension të diagnostikuar ose sëmundje renale, të paktën çdo vit. Këshillo {lifestyle|mënyrën e jetesës}.');
  diagnose('workup','action','Vlerëso organet dhe rrezikun',
    '{tests|Analizat dhe ekzaminimet} për të gjithë. Vlerëso {risk|rrezikun kardiovaskular} me matje nga ordinanca dhe këshillo {lifestyle|mënyrën e jetesës}.',
    '1.3.1 1.3.2 1.3.3 1.4.1 1.2.13 1.4.14', {'Përcakto stadin':'initiate'},
    'Urina për {ACR} dhe hematuri. Në gjak kontrollo {HbA1c}, elektrolitet, kreatininën, {eGFR}, kolesterolin total dhe {HDL}. Ekzamino {fundus|fundusin} dhe bëj {EKG} me 12 derivacione. Nën 40 vjeç ose kur ka dyshim, kërko {secondary|shkakun dytësor}.');

  treat('initiate','decision','Cili stad është konfirmuar?',
    'Pas përjashtimit të urgjencës, krahaso ordinancën me mesataren jashtë saj. Vlerëso {persistent|qëndrueshmërinë} e vlerave të larta.',
    '1.2.8 1.4.9 1.4.10 1.4.28', {'Stadi 1':'risk', 'Stadi 2':'offer','E paqartë':'unclear'},
    '{stage1|Stadi 1} kërkon 140/90–159/99 në ordinancë dhe 135/85–149/94 jashtë saj. {stage2|Stadi 2} kërkon ≥160/100 në ordinancë nën kufirin e rëndë dhe ≥150/95 jashtë saj. Hipertensioni sistolik i izoluar ≥160 trajtohet si ai i kombinuar.');
  treat('unclear','caution','Rishiko matjet dhe kontekstin',
    'Në vlera që nuk përputhen, rishiko teknikën dhe konfirmimin me {ABPM} ose {HBPM}. Vlerëso veçmas {severe|vlerat e rënda}.',
    '1.4.18 1.5.1 1.5.2');
  treat('risk','decision','Stadi 1 · A ka rrezik të shtuar?',
    'Nën 80 vjeç me {stage1|stad 1} të qëndrueshëm dhe të paktën një nga këto kritere. {damage|Dëmtim organor}, {CVD|sëmundje kardiovaskulare}, sëmundje renale, diabet ose {risk|rrezik 10-vjeçar} ≥10%.',
    '1.4.10 1.4.11 1.4.12 1.4.13', {Po:'discuss','Jo ose ≥80 vjeç':'individual'});
  treat('discuss','action','Diskuto fillimin e barnave',
    'Shpjego përfitimet dhe rreziqet individuale, përfshirë mundësinë pa barna. Vazhdo këshillat për {lifestyle|jetesën}.',
    '1.4.10 1.4.11', {'Kur zgjidhet bari':'scope','Pa bar':'annual'});
  treat('individual','caution','Vendim individual për stadin 1',
    'Shqyrto barna nën 60 vjeç me rrezik <10%, ose mbi 80 vjeç kur {TA} në ordinancë është mbi 150/90. Vlerëso {frailty|brishtësinë} dhe sëmundjet shoqëruese.',
    '1.4.11 1.4.12 1.4.13 1.4.14', {'Kur zgjidhet bari':'scope','Pa bar':'annual'},
    'Rreziku 10-vjeçar mund të nënvlerësojë rrezikun gjatë jetës. Për moshën saktësisht 80 vjeç, rekomandimi 1.4.13 nuk vendos prag automatik. Nën 40 vjeç kërko shkaqet dytësore dhe peshoje përfitimin afatgjatë me rrezikun. NICE e këshillon këtë bashkë me specialistin.');
  treat('offer','therapy','Stadi 2 · Ofro trajtim',
    'Për {stage2|stadin 2} të qëndrueshëm, ofro terapi dhe këshillim për {lifestyle|jetesën} në çdo moshë madhore. Individualizo në {frailty|brishtësi} apo shumë sëmundje.',
    '1.4.9 1.4.11 1.4.14', {'Kur pranohet':'scope','Pa bar':'annual'},
    'Nën 40 vjeç kërko shkaqet dytësore dhe peshoje përfitimin afatgjatë me rrezikun. NICE e këshillon këtë bashkë me specialistin.');
  treat('scope','decision','Nevojitet udhëzim i veçantë?',
    'Shtatzëni, planifikim ose gjidhënie, diabet tip 1, {CKD|sëmundje kronike renale} ose {CVD|sëmundje kardiovaskulare} me indikacion specifik.',
    '1.4.29 1.4.31 1.4.37', {Po:'special', Jo:'first'});
  treat('special','caution','Zgjidh barin sipas gjendjes',
    '{preg|Shtatzënia}, {type1|diabeti tip 1}, {renal|veshkat} dhe {heart|insuficienca kardiake} kërkojnë barna të caktuara. Mos përdor {ACEi} ose {ARB} në shtatzëni.',
    '1.4.29 1.4.30 1.4.31 1.4.37', {},
    'Në sëmundje kardiovaskulare, trajto fillimisht indikacionet specifike. Nëse tensioni ende nuk kontrollohet, shqyrto trajtimin shtesë sipas NG136. Për shenja të insuficiencës kardiake shih edhe rekomandimin 1.4.37.');
  treat('first','decision','Hapi 1 · Cili grup përshtatet?',
    '{T2|Diabet tip 2} në çdo moshë e prejardhje, ose moshë nën 55 vjeç pa prejardhje familjare afrikane të zezë apo afrikano‑karaibiane?',
    '1.4.30 1.4.32 1.4.35', {Po:'ras', Jo:'calcium'},
    'Vetëm kur përjashtohen situatat që kërkojnë udhëzim të veçantë. Kur ka mundësi, prefero preparat gjenerik të përshtatshëm një herë në ditë.');
  treat('ras','therapy','Hapi 1 · Zgjidh vetëm njërin',
    '{ACEi} ose {ARB}. Në intolerancë ndaj ACEi, si kollë, ofro ARB. Mos i kombino dhe mos i përdor në shtatzëni.',
    '1.4.30 1.4.32 1.4.33 1.4.34 1.4.40 1.4.41', {'Në objektiv':'target','Mbi objektiv':'addRas','Nuk tolerohet':'review'},
    'Në prejardhje familjare afrikane të zezë ose afrikano‑karaibiane, shqyrto ARB me përparësi ndaj ACEi.');
  treat('calcium','therapy','Hapi 1 · Bllokues i kalciumit',
    '{CCB} në mungesë të diabetit tip 2, kur mosha është ≥55 vjeç ose ka prejardhje familjare afrikane të zezë apo afrikano‑karaibiane.',
    '1.4.35 1.4.36 1.4.40 1.4.42', {'Në objektiv':'target','Mbi objektiv':'addCcb','Nuk tolerohet':'diuretic'});
  treat('diuretic','therapy','Alternativë kur CCB nuk tolerohet',
    'Për shembull në edemë, ofro {thiazide|diuretik të ngjashëm me tiazidet}. Rishiko përgjigjen dhe tolerancën.',
    '1.4.36 1.4.38 1.4.39', {'Në objektiv':'target','Pa kontroll':'review'},
    'Kur nis ose ndryshon diuretikun, prefero atë të ngjashëm me tiazidet (indapamid). Te personat tashmë të kontrolluar mirë me hidroklorotiazid ose bendroflumetiazid, vazhdo trajtimin ekzistues.');
  treat('addRas','therapy','Hapi 2 · Shto një bar',
    'Kur nuk arrihet objektivi me {ACEi} ose {ARB}, kontrollo {adherence|marrjen e rregullt}. Nëse duhet, shto {CCB} ose {thiazide|diuretik të ngjashëm me tiazidet}.',
    '1.4.40 1.4.41 1.4.44', {'Në objektiv':'target','Pa kontroll':'optimize','Intolerancë':'review'});
  treat('addCcb','therapy','Hapi 2 · Shto një bar te CCB',
    'Pas kontrollit të {adherence|marrjes së rregullt}, shto vetëm një nga këto barna. {ACEi}, {ARB} ose {thiazide|diuretik i ngjashëm me tiazidet}.',
    '1.4.40 1.4.42 1.4.43 1.4.44', {'Në objektiv':'target','Pa kontroll':'optimize','Intolerancë':'review'},
    'Kur ka prejardhje familjare afrikane të zezë ose afrikano‑karaibiane dhe mungon diabeti tip 2, shqyrto ARB me përparësi ndaj ACEi. Mos kombino ACEi me ARB.');
  treat('optimize','decision','Mbi objektiv me dy barna?',
    'Rishiko {adherence|marrjen e rregullt} dhe dozat optimale të toleruara. A mbetet tensioni i pakontrolluar edhe pas këtij kontrolli?',
    '1.4.44 1.4.45', {Po:'triple','Jo ose e paqartë':'review'});
  treat('review','caution','Rivlerëso trajtimin',
    'Rishiko tolerancën, dozat, {adherence|marrjen e rregullt}, matjet dhe indikacionet shoqëruese para ndryshimit të terapisë.',
    '1.4.31 1.4.40 1.4.44 1.4.47');
  treat('triple','therapy','Hapi 3 · Kombinimi i trefishtë',
    '{ACEi} ose {ARB}, bashkë me {CCB} dhe {thiazide|diuretik të ngjashëm me tiazidet}. Mos kombino ACEi me ARB.',
    '1.4.34 1.4.45 1.4.46', {'Në objektiv':'target','Pa kontroll':'resistance','Intolerancë':'review'});
  treat('resistance','decision','Rezistencë e konfirmuar?',
    'Mbi objektiv me tre barnat në doza optimale të toleruara. Konfirmo me {ABPM} ose {HBPM}, vlerëso {postural|ortostatizmin} dhe {adherence|marrjen e rregullt}.',
    '1.4.46 1.4.47 1.4.48', {Po:'potassium','Jo ose e paqartë':'review'});
  treat('potassium','decision','Hapi 4 · Sa është kaliumi?',
    'Për {resistant|hipertension rezistent} të konfirmuar shto barin e katërt. Mat së pari {K|kaliumin} dhe funksionin renal.',
    '1.4.48 1.4.49 1.4.51', {'≤4,5 mmol/L':'spirono','>4,5 mmol/L':'blocker','Asnjëri nuk mund të jepet':'refer'},
    'Në vend të barit të katërt NICE lejon edhe këshillimin me specialistin.');
  treat('spirono','caution','Shqyrto MRA (spironolakton) në dozë të ulët',
    'Me {K|kalium} ≤4,5 mmol/L, shqyrto {MRA}. Kujdes për hiperkalemi në {eGFR} të ulët. Verifiko indikacionin e produktit.',
    '1.4.49 1.4.50', {'Nëse shtohet':'labs'});
  treat('labs','action','Kontroll brenda muajit të parë',
    'Pas diuretikut shtesë (spironolakton) mat {Na|natriumin}, {K|kaliumin} dhe funksionin renal brenda 1 muaji, pastaj sipas nevojës.',
    '1.4.50 1.4.52', {'Në objektiv':'target','Pa kontroll me 4 barna':'refer'});
  treat('blocker','therapy','Shqyrto një bllokues',
    'Kur kaliumi është >4,5 mmol/L, shqyrto {alpha|alfa-bllokues} ose {beta|beta-bllokues}.',
    '1.4.51 1.4.52', {'Në objektiv':'target','Pa kontroll me 4 barna':'refer'});
  treat('refer','caution','Kërko shkakun',
    'Tensioni nuk kontrollohet me 4 barna në dozat optimale të toleruara? Kontrollo prapë {adherence|marrjen e barnave}, matjet jashtë ordinancës dhe {secondary|shkaqet dytësore}.',
    '1.4.48 1.4.52', {},
    'Në këtë hap NICE kërkon edhe mendimin e specialistit të hipertensionit.');

  follow('target','decision','Cili është objektivi i tensionit?',
    'Në {T2|diabet tip 2}, moshë ≥80 vjeç ose simptoma, kontrollo {postural|hipotensionin ortostatik}. Kur rënia është domethënëse ose ka simptoma, përdor matjet në këmbë.',
    '1.4.16 1.4.20 1.4.21 1.4.22', {'Nën 80 vjeç':'young','≥80 vjeç':'older','Veshkat ose tipi 1':'otherTargets'},
    'Objektivat e zakonshme vlejnë me ose pa sëmundje kardiovaskulare. Në sëmundje kronike renale ose diabet tip 1 synimi është i veçantë, sipas {ACR}. Në shtatzëni shih {preg|NG133}.');
  follow('young','action','Nën 80 vjeç',
    'Në ordinancë <140/90 {mmHg}. Gjatë zgjimit me {ABPM} ose në {HBPM} <135/85 mmHg. Përjashto rastet me objektiva të posaçme.',
    '1.4.20 1.4.22 1.4.23', {'Ndjekja':'annual'});
  follow('older','action','80 vjeç e lart',
    'Në ordinancë <150/90 {mmHg}. Gjatë zgjimit me {ABPM} ose në {HBPM} <145/85 mmHg. Individualizo në {frailty|brishtësi}. Kontrollo veçmas sëmundjen renale.',
    '1.4.21 1.4.22 1.4.23', {'Ndjekja':'annual'});
  follow('otherTargets','caution','Objektiva të posaçme në ordinancë',
    'Për {CKD|sëmundje kronike renale} në çdo moshë madhore, ose diabet tip 1 nën 80 vjeç, syno <140/90 kur {ACR} <70 mg/mmol dhe <130/80 kur ACR ≥70 mg/mmol.',
    '1.4.20 1.4.21', {'Ndjekja':'annual'},
    'Në diabet tip 1, ≥80 vjeç, tabela 2 jep <150/90 mmHg pavarësisht ACR. Kur gjendjet bashkëekzistojnë, konsulto udhëzimet specifike {renal|NG203} dhe {type1|NG17}.');
  follow('annual','end','Rishikim të paktën çdo vit',
    'Rishiko tensionin, simptomat, barnat dhe {lifestyle|mënyrën e jetesës}. Përshtat kontrollin pas ndryshimit të terapisë sipas barit dhe gjendjes.',
    '1.4.15 1.4.17 1.4.19 1.4.24 1.4.25', {},
    'Në vetëmatje, ofro trajnim për {HBPM} dhe diskuto çfarë duhet bërë nëse objektivi nuk arrihet. Në diabet tip 2 të sapodiagnostikuar, ndrysho terapinë ekzistuese vetëm për kontroll të dobët ose kur nuk përshtatet për shkak të problemeve metabolike apo mikrovaskulare.');

  return {
    id:'nice', root:'triage', status:'draft', reviewedAt:null, reviewedBy:null,
    sourceCheckedAt:'2026-12-22', population:'Hipertension primar, ≥18 vjeç, përfshirë diabetin tip 2. Jashtë shtatzënisë, planifikimit dhe gjidhënies.',
    localAlignment:'Harmonizimi me udhëzimet në Kosovë mbetet për shqyrtim.',
    source:{title:'Hypertension in adults: diagnosis and management', version:'NICE NG136',
      url:'https://www.nice.org.uk/guidance/ng136/chapter/Recommendations',
      published:'2019-08-28', updated:'2026-02-26', sections:'1.1–1.5 · Tabelat 1 dhe 2'},
    chapters, nodes, edges
  };
});
