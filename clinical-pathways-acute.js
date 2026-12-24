/* Emergency treatment under the flowcharts: what the treating physician does, in order, with doses.
   Reference material only. Fixed worked examples (80 kg, 35 units a day), no patient data and no calculator. */
(function (root, build) {
  const acute = build();
  if (typeof module === 'object') module.exports = acute;
  else root.DRxAcute = acute;
})(globalThis, () => {
  'use strict';
  const smpc = id => 'https://www.medicines.org.uk/emc/product/'+id+'/smpc';
  const pmc = id => 'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/';
  const sign = p => 'https://www.sign.ac.uk/media/2342/sign-158-2024-british-guideline-on-the-management-of-asthma-may-2025.pdf#page='+p;
  const nice = (guide,ref) => 'https://www.nice.org.uk/guidance/'+guide+'/chapter/Recommendations#'+guide+'-'+ref.replaceAll('.','_');
  // A source is a name and its page, so the same texts can stand under more than one guide.
  const src = {
    crisis:['Konsensusi 2024 · ADA, EASD, JBDS',pmc(11343900)],
    hhs:['JBDS 2023 · Gjendja hiperosmolare',pmc(10107355)],
    hypo:['JBDS 2023 · Hipoglikemia','https://www.diabetes.org.uk/sites/default/files/2023-03/JBDS%2001%20Hypo%20Guideline%20with%20qr%20code.pdf'],
    sick:['NHS Scotland · Ditët e sëmundjes','https://mydiabetesmyway.scot.nhs.uk/resources/internal/sick-day-guidance-for-type-1-diabetes/'],
    nhs:['NHS · Ketoacidoza','https://www.nhs.uk/conditions/diabetic-ketoacidosis/'],
    actrapid:['SmPC · Actrapid',smpc(3849)], novorapid:['SmPC · NovoRapid',smpc(7920)],
    glucagen:['SmPC · GlucaGen',smpc(1289)], enoxaparin:['SmPC · Enoksaparinë',smpc(15670)],
    esc:['ESC 2024 · §10','https://doi.org/10.1093/eurheartj/ehae178'],
    review:['BJA Education 2024 · Urgjencat hipertensive',pmc(11522727)],
    ng136:['NICE 1.5.1',nice('ng136','1.5.1')], alarm:['NICE 1.5.2',nice('ng136','1.5.2')],
    ng133:['NICE NG133','https://www.nice.org.uk/guidance/ng133/chapter/Recommendations'],
    labetalol:['SmPC · Labetalol në venë',smpc(10831)], labetalolPreg:['SmPC · Labetalol në shtatzëni',smpc(9165)],
    gtn:['SmPC · Nitroglicerinë',smpc(6296)], furosemide:['SmPC · Furosemid',smpc(102194)],
    morphine:['SmPC · Morfinë',smpc(3576)], diazepam:['SmPC · Diazepam',smpc(6274)], captopril:['SmPC · Captopril',smpc(14008)],
    foot:['NICE NG19 · 1.4.1',nice('ng19','1.4.1')], footDrug:['NICE NG19 · 1.6',nice('ng19','1.6.1')], footLoad:['NICE NG19 · 1.5',nice('ng19','1.5.5')],
    eye:['NICE NG242 · Retinopatia','https://www.nice.org.uk/guidance/ng242/chapter/Recommendations'],
    asthmaGrade:['SIGN 158 · Sa e rëndë është',sign(42)], asthmaCheck:['SIGN 158 · Matjet',sign(43)], asthmaOxygen:['SIGN 158 · Oksigjeni dhe shtrimi',sign(44)],
    asthmaDrugs:['SIGN 158 · Barnat e para në krizë',sign(45)], asthmaMore:['SIGN 158 · Ipratropiumi dhe magnezi',sign(46)], asthmaPef:['SIGN 158 · PEF gjatë trajtimit',sign(49)],
    asthmaMonitor:['SIGN 158 · Ndjekja dhe dalja',sign(50)], asthmaFollow:['SIGN 158 · Kontrolli pas krizës',sign(51)], asthmaPrimary:['SIGN 158 · Kriza te mjeku familjar',sign(96)], asthmaHospital:['SIGN 158 · Kriza në spital',sign(98)],
    copdPlace:['NICE NG115 · 1.3.1',nice('ng115','1.3.1')], copdTests:['NICE NG115 · 1.3.3',nice('ng115','1.3.3')], copdNeb:['NICE NG115 · 1.3.8–1.3.12',nice('ng115','1.3.11')], copdSteroid:['NICE NG115 · 1.3.13–1.3.19',nice('ng115','1.3.16')],
    copdOxygen:['NICE NG115 · 1.3.27–1.3.29',nice('ng115','1.3.29')], copdNiv:['NICE NG115 · 1.3.30–1.3.32',nice('ng115','1.3.30')], copdDischarge:['NICE NG115 · 1.3.41–1.3.47',nice('ng115','1.3.41')], copdRehab:['NICE NG115 · 1.2.82',nice('ng115','1.2.82')],
    copdAntibiotic:['NICE NG114 · 1.1.2',nice('ng114','1.1.2')], copdChoice:['NICE NG114 · 1.2.1',nice('ng114','1.2.1')],
    oxygen:['BTS · Oksigjeni',pmc(5531304)], gold:['GOLD 2027','https://goldcopd.org/2027-gold-report-and-pocket-guide/'],
    salbutamolNeb:['SmPC · Salbutamol për nebulizator',smpc(10257)], ipratropium:['SmPC · Ipratropium për nebulizator',smpc(3818)], prednisolone:['SmPC · Prednisolone',smpc(2427)],
    hydrocortisone:['SmPC · Hydrocortisone',smpc(14379)], magnesium:['SmPC · Magnesium sulfate 50%',smpc(1990)],
    utiSigns:['UKHSA · Diagnoza','https://www.gov.uk/government/publications/urinary-tract-infection-diagnosis/diagnosis-of-urinary-tract-infections-quick-reference-tools-for-primary-care'],
    utiMen:['NICE NG109 · 1.4.1',nice('ng109','1.4.1')], eau:['EAU 2026','https://uroweb.org/guidelines/urological-infections/chapter/the-guideline'],
    pyeloCulture:['NICE NG111 · 1.1.2–1.1.6',nice('ng111','1.1.2')], pyeloReview:['NICE NG111 · 1.1.8',nice('ng111','1.1.8')], pyeloRisk:['NICE NG111 · 1.1.10',nice('ng111','1.1.10')], pyeloCare:['NICE NG111 · 1.2',nice('ng111','1.2.1')],
    pyeloChoice:['NICE NG111 · 1.3.1',nice('ng111','1.3.1')], pyeloRoute:['NICE NG111 · 1.3.2–1.3.3',nice('ng111','1.3.2')],
    prostateCulture:['NICE NG110 · 1.1.3',nice('ng110','1.1.3')], prostateAdvice:['NICE NG110 · 1.1.5',nice('ng110','1.1.5')], prostateRisk:['NICE NG110 · 1.1.6–1.1.7',nice('ng110','1.1.6')], prostateCare:['NICE NG110 · 1.2',nice('ng110','1.2.1')], prostateChoice:['NICE NG110 · 1.3.1',nice('ng110','1.3.1')], prostateReview:['NICE NG110 · 1.3.4',nice('ng110','1.3.4')],
    sepsisSigns:['NICE NG253 · Rreziku i sepsës','https://www.nice.org.uk/guidance/ng253/chapter/Evaluating-risk'], sepsisDrugs:['NICE NG253 · 1.8.3','https://www.nice.org.uk/guidance/ng253/chapter/Managing-suspected-sepsis#ng253-1_8_3'], sepsisFluids:['NICE NG253 · 1.8.4–1.8.9','https://www.nice.org.uk/guidance/ng253/chapter/Managing-suspected-sepsis#ng253-1_8_4'],
    ceftriaxone:['SmPC · Ceftriaxone',smpc(1361)], gentamicin:['SmPC · Gentamicin',smpc(12877)], cefalexin:['SmPC · Cefalexin',smpc(554)], ciprofloxacin:['SmPC · Ciprofloxacin',smpc(7257)], cotrimoxazole:['SmPC · Co-Trimoxazole',smpc(6997)], paracetamol:['SmPC · Paracetamol',smpc(742)]
  };

  // Low glucose. The same steps for both types of diabetes.
  const hypo = {id:'hypo',title:'Hipoglikemi',steps:[
    {type:'start',title:'Glukoza nën 4 mmol/L',say:'Ose djersitje, dridhje, uri, konfuzion.'},
    {type:'ask',title:'A gëlltit pa rrezik?',down:'Jo',
      more:[['Si e shikon','Është i zgjuar, i qartë dhe i ndjek udhëzimet? Mund të marrë sheqer nga goja.\nËshtë i përgjumur, ka konvulsione ose është pa vetëdije? Asgjë nga goja.']],refs:[src.hypo],
      side:[{when:'Po',type:'do',title:'Jep 15–20 g sheqer',say:'150–200 ml lëng frutash. Mate pas 10–15 minutash. Ende nën 4? Përsërite, deri në 3 herë.',
        more:[
          ['Çka jepet','15–20 g sheqer që vepron shpejt:\n• 150–200 ml lëng frutash, ose\n• 3–4 lugë çaji sheqer në ujë, ose\n• 5–7 tableta glukoze\nMerr akarbozë? Jep glukozë, sepse sheqeri i zakonshëm nuk vepron mjaft.\nËshtë në dietë me pak kalium? Mos jep lëng frutash.'],
          ['Kontrollo','Mate glukozën pas 10–15 minutash.\nEnde nën 4 mmol/L? Përsërite, deri në 3 herë.\nNuk ngrihet as pas 3 herësh? Jep glukozë në venë.'],
          ['Është konfuz, por gëlltit?','Jep 2 tuba xhel me glukozë 40%.']],
        refs:[src.hypo]}]},
    {type:'med',title:'Jep glukozë në venë',chips:[['Glukozë 20%','100 ml në 15 minuta']],
      say:'Ose glukozë 10%, 200 ml. Mate pas 10 minutash. Ende nën 4? Përsërite.',
      more:[
        ['Sa jepet','• glukozë 20%: 100 ml në 15 minuta, ose\n• glukozë 10%: 200 ml në 15 minuta\nTë dyja japin 20 g glukozë.\nZemër ose veshka të dobëta? Jep vëllimin më të vogël.'],
        ['Kontrollo','Mate pas 10 minutash. Ende nën 4 mmol/L? Përsërite.'],
        ['Merr insulinë në venë?','Ndale infuzionin derisa të kalojë hipoglikemia.']],
      refs:[src.hypo],
      side:[{type:'med',title:'Nuk ka venë?',chips:[['Glukagon (GlucaGen)','1 mg në muskul, një herë']],say:'Vepron brenda 15 minutash. Nuk është në regjistrin e barnave të Kosovës.',
        more:[
          ['Kur','Kur nuk gjen venë dhe pacienti nuk gëlltit pa rrezik.'],
          ['Sa jepet','1 mg në muskul, vetëm një herë. Vepron brenda 15 minutash.\nVepron më dobët kur pacienti merr sulfonilure, pi alkool, ka sëmundje të mëlçisë ose ushqehet keq.'],
          ['Pastaj','Vazhdo të kërkosh venën.\nKur gëlltit pa rrezik, jep 40 g karbohidrate të ngadalta.']],
        refs:[src.hypo,src.glucagen]}]},
    {type:'do',title:'Kaloi 4 mmol/L? Jep ushqim',say:'20 g karbohidrate të ngadalta, p.sh. 1 fetë bukë. Pas glukagonit jep 40 g.',
      more:[
        ['Çka jepet','Sapo glukoza ta kalojë 4 mmol/L, jep 20 g karbohidrate të ngadalta:\n• 1 fetë bukë, ose\n• 2 biskota, ose\n• 200–300 ml qumësht\nËshtë koha e vaktit? Mjafton vakti.'],
        ['Pas glukagonit','Jep dyfish, pra 40 g, sepse glukagoni i harxhon rezervat e mëlçisë.'],
        ['Nuk guxon të hajë?','Jep glukozë 10% në venë, 100 ml në orë.']],
      refs:[src.hypo]},
    {type:'end',title:'Gjej shkakun dhe vëzhgo',say:'Mos e kapërce insulinën e radhës. Merr sulfonilure ose insulinë bazale? Mat glukozën 24–48 orë.',
      more:[
        ['Shkaku','Vakt i kapërcyer, dozë e madhe, alkool, lëvizje më e madhe se zakonisht ose veshka të dobësuara.'],
        ['Insulina e radhës','Jepet, por shqyrto uljen e dozës.'],
        ['Sa zgjat rreziku','Me sulfonilure ose insulinë bazale hipoglikemia mund të kthehet për 24–36 orë.\nMat glukozën 24–48 orë.']],
      refs:[src.hypo]}
  ]};

  // Ketoacidosis. Worked example for 80 kg.
  const dka = {id:'dka',title:'Ketoacidozë',steps:[
    {type:'start',title:'Duhen të tri',say:'Glukozë ≥11,1 ose diabet i njohur. Ketone ≥3 mmol/L. pH <7,30 ose HCO₃\u00a0<18.',
      more:[
        ['Diagnoza','• glukozë ≥11,1 mmol/L, ose diabet i njohur\n• ketone (β-hidroksibutirat) në gjak ≥3 mmol/L\n• pH <7,30 ose bikarbonat <18 mmol/L'],
        ['Sa e rëndë është?','• e lehtë: pH 7,25–7,30 dhe pacienti është i qartë\n• mesatare: pH 7,0–7,25\n• e rëndë: pH <7,0, bikarbonat <10 mmol/L ose vetëdije e humbur. Kërkon monitorim intensiv.'],
        ['Merr SGLT2i?','Glukoza mund të jetë pothuajse normale.\nNdale barin dhe jep glukozë 5–10% bashkë me NaCl që në fillim.'],
        ['Kërko shkakun','Infeksion, insulinë e harruar, pompë e prishur, infarkt.']],
      refs:[src.crisis]},
    {type:'med',title:'Fillo lëngjet',chips:[['NaCl 0,9%','500–1000 ml në orë']],
      say:'Për 2–4 orët e para. I moshuar, zemër ose veshka të dobëta? Jep nga 250 ml dhe kontrolloje çdo herë.',
      more:[
        ['Sa jepet','NaCl 0,9% ose tretësirë e balancuar, 500–1000 ml në orë, 2–4 orët e para.\nPastaj vendos sipas tensionit, pulsit, urinimit dhe natriumit.\nMungesa zëvendësohet brenda 24–48 orëve.'],
        ['Kujdes','I moshuar, shtatzënë, zemër ose veshka të dobëta: jep nga 250 ml dhe kontrollo pas çdo dhënieje.']],
      refs:[src.crisis]},
    {type:'ask',title:'Sa është kaliumi?',say:'Mate para insulinës.',
      more:[
        ['Pse para insulinës','Insulina e fut kaliumin në qeliza. Kur është i ulët që në fillim, mund të bjerë rrezikshëm.'],
        ['Sa jepet','• nën 3,5 mmol/L: 10 mmol në orë, dhe insulina pret\n• 3,5–5,0: 20–30 mmol në çdo litër\n• mbi 5,0: mos shto, mate prapë pas 2 orësh\nSynimi është 4–5 mmol/L.'],
        ['Sa shpesh matet','2 orë pas fillimit të insulinës, pastaj çdo 4 orë.']],refs:[src.crisis],
      side:[
        {type:'care',title:'Nën 3,5: prit me insulinën',say:'Jep 10 mmol kalium në orë derisa të kalojë 3,5.'},
        {type:'do',title:'3,5–5,0: shto kalium',say:'20–30 mmol në çdo litër.'},
        {type:'do',title:'Mbi 5,0: mos shto',say:'Mate prapë pas 2 orësh.'}]},
    {type:'med',title:'Fillo insulinën në venë',chips:[['Insulinë e shpejtë (NovoRapid)','0,1 njësi/kg në orë']],
      say:'80 kg: 8 njësi në orë. Përziej 50 njësi në 50 ml NaCl 0,9%, pra 8 ml në orë.',
      more:[
        ['Llogaria','0,1 × 80 kg = 8 njësi në orë.\n50 njësi në 50 ml NaCl 0,9% japin 1 njësi në çdo ml, pra 8 ml në orë.'],
        ['Cila insulinë','Insulinë e shpejtë (NovoRapid ose Actrapid), nga flakoni.\nPenat janë vetëm për nën lëkurë.'],
        ['Vena vonohet?','Jep një herë 0,1 njësi/kg në muskul. Për 80 kg janë 8 njësi.'],
        ['Insulina bazale','E merrte më parë? Vazhdoje nën lëkurë.'],
        ['Çka matet','• glukoza çdo 1–2 orë\n• kaliumi pas 2 orësh, pastaj çdo 4 orë\n• ketonet, pH dhe kreatinina çdo 4 orë'],
        ['Rast i lehtë ose mesatar','Mund të trajtohet edhe me insulinë të shpejtë nën lëkurë çdo 1–2 orë, me të njëjtat matje.'],
        ['Bikarbonati','Vetëm kur pH është <7,0: 100 mmol në 400 ml ujë steril, çdo 2 orë.']],
      refs:[src.crisis,src.novorapid,src.actrapid]},
    {type:'do',title:'Nën 13,9 mmol/L? Shto glukozë 5–10%',say:'Ule insulinën në 0,05 njësi/kg në orë. 80 kg: 4 njësi në orë.',
      more:[
        ['Çka bën','Glukoza ra nën 13,9 mmol/L? Bëji të tria:\n• shto glukozë 5–10% bashkë me NaCl\n• ule insulinën në 0,05 njësi/kg në orë, pra 4 njësi për 80 kg\n• mbaje glukozën rreth 11 mmol/L derisa të kalojë ketoacidoza'],
        ['Pse shtohet glukoza','Ketonet zhduken më ngadalë se glukoza. Insulina duhet të vazhdojë, prandaj glukoza jepet bashkë me të.']],refs:[src.crisis]},
    {type:'ask',title:'Ketone <0,6 dhe pH ≥7,3?',say:'Ose HCO₃ ≥18 mmol/L.',down:'Po',
      more:[['Kur ka kaluar','Ketonet janë <0,6 mmol/L dhe pH është ≥7,3, ose bikarbonati ≥18 mmol/L.']],refs:[src.crisis],
      side:[{when:'Jo',type:'do',title:'Vazhdo insulinën',say:'Mat ketonet, pH dhe kaliumin çdo 4 orë.',
        more:[['Çka bën','Vazhdo lëngjet, insulinën dhe kaliumin.\nMat ketonet, pH dhe kaliumin çdo 4 orë.']],refs:[src.crisis]}]},
    {type:'end',title:'Kalo në insulinë nën lëkurë',say:'Jep insulinën bazale 1–2 orë para se ta ndalësh infuzionin. Nuk e merrte më parë? Për 80 kg: 12–24 njësi.',
      more:[
        ['Insulina bazale','Jepe 1–2 orë para se ta ndalësh infuzionin, që të mos mbetet pa insulinë.\n• e merrte më parë: rifillo dozën që merrte\n• nuk e merrte më parë: 0,15–0,3 njësi/kg në ditë. Për 80 kg janë 12–24 njësi.'],
        ['Krejt doza ditore','Nuk ka marrë insulinë më parë? 0,5–0,6 njësi/kg në ditë. Për 80 kg janë 40–48 njësi, për të gjitha insulinat bashkë.'],
        ['SGLT2i','Mos e rifillo pas ketoacidozës.']],
      refs:[src.crisis]}
  ]};

  // Hyperosmolar state. Worked example for 80 kg.
  const hhs = {id:'hhs',title:'Gjendje hiperosmolare',steps:[
    {type:'start',title:'Glukozë ≥30 dhe osmolalitet ≥320',say:'Dehidrim i rëndë dhe ketone ≤3. Zhvillohet për disa ditë.',
      more:[
        ['Diagnoza','• glukozë ≥30 mmol/L\n• osmolalitet ≥320 mOsm/kg\n• dehidrim i rëndë\n• ketone ≤3 mmol/L dhe pH ≥7,3'],
        ['Llogarite osmolalitetin','2 × natriumi + glukoza + ureja, të gjitha në mmol/L.\nShembull: 2 × 145 + 40 + 15 = 345 mOsm/kg.'],
        ['Kërko shkakun','Infeksion, infarkt, insult ose barna, p.sh. kortikosteroide.\nAntibiotiku jepet vetëm kur ka infeksion.']],
      refs:[src.hhs]},
    {type:'med',title:'Fillo lëngjet',chips:[['NaCl 0,9%','500–1000 ml në orë']],
      say:'Jep gjysmën e mungesës në 12 orët e para. Zemër ose veshka të dobëta? Jep nga 250 ml.',
      more:[
        ['Sa jepet','NaCl 0,9%, 500–1000 ml në orë, 2–4 orët e para.\nPastaj vendos sipas tensionit, pulsit, urinimit dhe natriumit.'],
        ['Sa mungon','100–220 ml për kilogram.\n80 kg × 100 ml = 8 litra. Gjysma, pra 4 litra, jepet në 12 orët e para. Pjesa tjetër jepet në 12 orët pastaj.'],
        ['Zemër ose veshka të dobëta','Jep nga 250 ml, më ngadalë, dhe kontrollo pas çdo dhënieje.'],
        ['Glukoza','Bie edhe vetëm nga lëngjet. Të mos bjerë më shpejt se 5 mmol/L në orë.']],
      refs:[src.hhs,src.crisis]},
    {type:'ask',title:'A po bie glukoza vetëm me lëngje?',down:'Jo',
      more:[['Pse pret insulina','Lëngjet e ulin vetë glukozën. Insulina e hershme pa lëngje mund ta ulë shumë tensionin.'],['Sa shpejt bie','Jo më shpejt se 5 mmol/L në orë.\nNuk po bie më, edhe pse ka marrë mjaft lëngje? Fillo insulinën.']],refs:[src.hhs],
      side:[
        {when:'Po',type:'do',title:'Prit me insulinën',say:'Vazhdo lëngjet. Jo më shpejt se 5 mmol/L në orë.'},
        {type:'care',title:'Ketone mbi 3? Mos prit',say:'Jep insulinë 0,1 njësi/kg në orë menjëherë.',
          more:[['Kur','Ketone >3 mmol/L ose pH <7,3 bashkë me osmolalitet ≥320: ketoacidoza dhe gjendja hiperosmolare janë njëkohësisht.'],['Sa jepet','0,1 njësi/kg në orë, menjëherë bashkë me lëngjet. Për 80 kg janë 8 njësi në orë.']],refs:[src.hhs,src.crisis]}]},
    {type:'med',title:'Fillo insulinën në venë',chips:[['Insulinë e shpejtë (NovoRapid)','0,05 njësi/kg në orë']],
      say:'80 kg: 4 njësi në orë. Me 50 njësi në 50 ml NaCl 0,9% janë 4 ml në orë.',
      more:[
        ['Llogaria','0,05 × 80 kg = 4 njësi në orë.\n50 njësi në 50 ml NaCl 0,9% japin 1 njësi në çdo ml, pra 4 ml në orë.'],
        ['Nuk bie mjaft?','Kontrollo së pari a ka marrë mjaft lëngje. Pastaj rrite me 1 njësi në orë.']],
      refs:[src.hhs,src.crisis,src.novorapid,src.actrapid]},
    {type:'do',title:'Nën 14 mmol/L? Shto glukozë 5–10%',say:'Mbaje glukozën 10–15 mmol/L në 24 orët e para.',
      more:[['Si jepet','Glukoza në gjak ra nën 14 mmol/L? Jep glukozë 5–10% bashkë me NaCl 0,9%, jo në vend të tij.\nSynimi në 24 orët e para është 10–15 mmol/L. Vazhdo derisa pacienti të hajë e të pijë.']],refs:[src.hhs]},
    {type:'do',title:'Ruaje natriumin dhe kaliumin',say:'Natriumi të mos bjerë mbi 10 mmol/L në 24 orë. Kaliumi 3,5–5,5: shto 40 mmol në litër.',
      more:[
        ['Natriumi','Në fillim mund të rritet, sepse glukoza po bie. Vetë kjo nuk kërkon tretësirë më të dobët.\nTë mos bjerë më shumë se 10 mmol/L në 24 orë.'],
        ['Osmolaliteti','Në fillim llogarite çdo orë. Të bjerë 3–8 mOsm/kg në orë.'],
        ['Kaliumi','• mbi 5,5 mmol/L: mos shto\n• 3,5–5,5: 40 mmol në çdo litër\n• nën 3,5: duhet më shumë, me monitorim të zemrës']],
      refs:[src.hhs,src.crisis]},
    {type:'med',title:'Parandalo trombozën',chips:[['Heparinë (enoksaparinë)','40 mg, 1 herë në ditë']],
      say:'Nën lëkurë, gjatë gjithë qëndrimit. Veshka shumë të dobëta: 20 mg. Shiko këmbët çdo ditë.',
      more:[
        ['Sa jepet','Heparinë me peshë të ulët molekulare (enoksaparinë): 40 mg, 1 herë në ditë nën lëkurë.\nKlirensi i kreatininës 15–30 mL/min: 20 mg, 1 herë në ditë.'],
        ['Kur nuk jepet','Kur ka gjakderdhje ose rrezik të lartë për gjakderdhje.'],
        ['Këmbët','Kontrolloji çdo ditë për plagë dhe skuqje.']],
      refs:[src.hhs,src.enoxaparin]},
    {type:'end',title:'Ka kaluar kur',say:'Osmolalitet <300, glukozë <13,9, urinim >0,5 ml/kg në orë dhe vetëdije e qartë.',
      more:[['Duhen të gjitha','• osmolaliteti nën 300 mOsm/kg\n• glukoza nën 13,9 mmol/L\n• urinimi mbi 0,5 ml/kg në orë\n• vetëdija është e qartë'],['Pastaj','Kalo në insulinë nën lëkurë 1–2 orë para se ta ndalësh infuzionin.\nRishiko barnat e diabetit para kthimit në shtëpi.']],refs:[src.crisis,src.hhs]}
  ]};

  // Type 1 on a sick day. Worked example: 35 units a day, the patient of 70 kg from the dosing part.
  const sick = {id:'sick',title:'I sëmurë ose glukozë e lartë',steps:[
    {type:'start',title:'Mat ketonet në gjak',say:'Kur ka ethe, infeksion, të vjella ose glukozë që nuk ulet.'},
    {type:'ask',title:'Sa janë ketonet?',
      more:[
        ['Doza ditore','Mblidhi të gjitha njësitë e djeshme: insulinë bazale dhe insulinë e shpejtë.\nShembull: 17 + 6 + 6 + 6 = 35 njësi.'],
        ['Çka bën sipas ketoneve','• nën 0,6 mmol/L: insulina e zakonshme, mat çdo 4–6 orë\n• 0,6–1,5 mmol/L: rimati pas 2 orësh\n• 1,6–3 mmol/L: 10% e 35 është 3,5, pra jep 3–4 njësi\n• mbi 3 mmol/L: 20% e 35 është 7 njësi\nDoza shtesë jepet si insulinë e shpejtë, përveç dozave të zakonshme.']],refs:[src.sick,src.nhs],
      side:[
        {type:'ok',title:'Nën 0,6: normale',say:'Insulina e zakonshme. Mat çdo 4–6 orë.'},
        {type:'do',title:'0,6–1,5: rimati pas 2 orësh',say:'Glukoza është e lartë? Jep dozën e korrigjimit.'},
        {type:'med',title:'1,6–3: 10% e dozës ditore',say:'Si insulinë e shpejtë. 35 njësi në ditë: jep 3–4 njësi.'},
        {type:'red',title:'Mbi 3: 20% e dozës ditore',say:'35 njësi në ditë: jep 7 njësi. Kërko ketoacidozën.'}]},
    {type:'do',title:'Mat prapë pas 2 orësh',say:'Ende të larta? Përsërite dozën. Lër të paktën 2 orë mes dy dozave.',
      more:[['Sa shpesh matet','Ketone ≥1,6 mmol/L ose sëmundje e rëndë: çdo 2 orë.\nPërndryshe çdo 4–6 orë, edhe natën.'],['Nuk ulen ose vjell?','Trajtoje si ketoacidozë: lëngje dhe insulinë në venë.']],refs:[src.sick,src.nhs]},
    {type:'end',title:'Insulina bazale nuk ndalet',say:'As kur pacienti nuk ha. Le të pijë të paktën 100 ml lëngje në orë.',
      more:[['Ushqimi','Nuk ha? Insulina bazale vazhdon, kurse insulina e shpejtë jepet sipas ketoneve dhe glukozës.\nLe të pijë të paktën 100 ml në orë pa sheqer. Kur glukoza bie, pije me sheqer.']],refs:[src.sick]}
  ]};

  // One problem of the yearly check each: look, treat, and only then who else is needed.
  const items = {
    foot:{title:'Plagë ose infeksion në këmbë',
      more:[
        ['Shiko','Pulset, ndjeshmërinë, sa e thellë dhe sa e madhe është plaga.\nPreket kocka me sondë ose plaga zgjat? Mendo për osteomielit dhe bëj radiografi.'],
        ['Merr mostrën, pastaj antibiotikun','Pastroje plagën dhe merr mostër nga baza e saj.\nFillo antibiotikun menjëherë pas mostrës, mos e prit rezultatin.'],
        ['Infeksion i lehtë, 7 ditë','NICE fillon me penicilinë (flukloksacilinë) 500 mg–1 g, 4 herë në ditë. Nuk është në regjistrin e barnave të Kosovës.\nNë vend të saj:\n• makrolid (klaritromicinë) 500 mg, 2 herë në ditë, ose\n• tetraciklinë (doksiciklinë) 200 mg ditën e parë, pastaj 100 mg, 1 herë në ditë'],
        ['Infeksion mesatar ose i rëndë, të paktën 7 ditë','• penicilinë (amoksicilinë/klavulanat) 500/125 mg, 3 herë në ditë nga goja, ose 1,2 g, 3 herë në ditë në venë\n• ose cefalosporinë (ceftriakson) 2 g, 1 herë në ditë në venë + nitroimidazol (metronidazol) 500 mg, 3 herë në ditë në venë\nKur është i rëndë, fillo në venë së paku 48 orë.\nOsteomielit: deri në 6 javë.'],
        ['Hiqe peshën nga plaga','Pa ecur mbi plagë. Vendos gips ose këpucë që e shkarkon atë vend.'],
        ['Duhet kirurgu sot','Ethe ose sepsë me ulçerë, ishemi, infeksion i thellë ose gangrenë.\nFillo antibiotikun në venë ndërkohë, mos e prit konsultën.']],
      refs:[src.foot,src.footLoad,src.footDrug]},
    eye:{title:'Humbje e papritur e shikimit',
      more:[
        ['Shiko menjëherë','Mat shikimin në secilin sy. Kontrollo bebëzat dhe fundusin.\nMat tensionin dhe glukozën.'],
        ['Çka kërkon','• enë të reja në iris\n• hemorragji para retinës ose në trupin qelqor\n• shkëputje të retinës'],
        ['Trajtimi po atë ditë','E bën okulisti: laser, injeksion anti-VEGF në sy ose vitrektomi.\nLaseri i retinës është zakonisht trajtimi i parë në retinopatinë proliferative.']],
      refs:[src.eye]}
  };

  // Very high blood pressure. The threshold and the calm branch follow the guide on the page.
  const pressure = ({limit,ref,calm}) => ({id:'pressure',title:'Tensioni '+limit+' ose më shumë',steps:[
    {type:'start',title:'Tensioni '+limit+' ose më shumë'},
    {type:'ask',title:'A ka dëmtim akut të organeve?',say:'Dhimbje gjoksi, dispne, konfuzion, dobësi e një ane? Bëj EKG, troponinë, kreatininë, urinë dhe fundus.',down:'Po',
      more:[
        ['Shenjat','• zemra: dhimbje gjoksi, vështirësi në frymëmarrje\n• truri: konfuzion, konvulsione, dobësi e një ane, dhimbje e fortë koke\n• sytë: shikim i turbullt, hemorragji në retinë, papiledemë\n• veshkat: urinim i pakët, kreatininë e lartë\n• aorta: dhimbje e fortë në gjoks ose shpinë'],
        ['Mate prapë','Mate në të dy krahët, me manshetë të duhur.'],
        ['Vendos klinika, jo vetëm numri','Dëmtimi akut e bën urgjencë. Pa të, tensioni ulet me barna nga goja.']],
      refs:[ref,src.review],
      side:[{when:'Jo',...calm}]},
    {type:'do',title:'Ule me bar në venë, pak nga pak',say:'Ora e parë: jo më shumë se 25%. Pastaj nën 160/100 brenda 2–6 orësh.',
      more:[
        ['Sa shpejt','• ora e parë: jo më shumë se 25%\n• 2–6 orë: nën 160/100 mmHg\n• 24 orë: drejt vlerave normale\nPërjashtim bëjnë gjendjet poshtë, që e kanë synimin e vet.'],
        ['Si','Me infuzion dhe matje të vazhdueshme të tensionit.\nUlja e tepërt mund të shkaktojë insult, infarkt ose dëmtim të veshkave.'],
        ['Nuk ke bar në venë?','ACEi (captopril) nga goja në dozë të ulët, 6,25–12,5 mg, me matje të shpeshta.'],
        ['Mos jep','CCB (nifedipinë) nën gjuhë.'],
        ['Pastaj','Kalo te barnat nga goja, p.sh. ARB dhe CCB, dhe kërko shkakun dytësor.']],
      refs:[src.review,src.esc,src.captopril]}
  ],organs:{title:'Cili organ është prekur?',items:[
    {id:'lungs',title:'Edemë pulmonare',aim:'Sistoliku nën 140, menjëherë',chips:[['Nitrat (nitroglicerinë)','20 µg/min në venë'],['Diuretik i ansës (furosemid)','20–50 mg në venë']],
      say:'Rrite nitratin (nitroglicerinë) çdo 15–30 minuta. Merr frymë keq? Jep CPAP.',
      more:[
        ['Synimi','Sistoliku nën 140 mmHg, menjëherë.'],
        ['Nitrati (nitroglicerinë)','50 mg në 500 ml janë 100 µg në çdo ml. 20 µg/min = 12 ml në orë.\nRrite me 20–25 µg/min çdo 15–30 minuta, deri në 200 µg/min.'],
        ['Diuretiku i ansës (furosemid)','20–50 mg në venë, jo më shpejt se 4 mg në minutë.\nNuk mjafton? Shto 20 mg, jo më shpesh se çdo 2 orë.'],
        ['Mos jep','Alfa/beta-bllokues, kur insuficienca kardiake nuk është nën kontroll.']],
      refs:[src.review,src.gtn,src.furosemide,src.labetalol]},
    {id:'heart',title:'Infarkt ose anginë e paqëndrueshme',aim:'Sistoliku nën 140, menjëherë',chips:[['Nitrat (nitroglicerinë)','10 µg/min në venë'],['Opioid (morfinë)','2,5–10 mg në venë']],
      say:'Rrite nitratin (nitroglicerinë) çdo 30 minuta. Trajto infarktin sipas EKG-së.',
      more:[
        ['Synimi','Sistoliku nën 140 mmHg, menjëherë.'],
        ['Nitrati (nitroglicerinë)','10 µg/min = 6 ml në orë, me 50 mg në 500 ml.\nRrite me 10 µg/min çdo 30 minuta.'],
        ['Opioidi (morfinë)','2,5–10 mg në venë për së paku 5 minuta, kur dhimbja vazhdon.'],
        ['Në vend të nitratit (nitroglicerinë)','Alfa/beta-bllokues 50 mg në venë brenda 1 minute. Përsërite çdo 5 minuta, deri në 200 mg.\nJo në astmë, bllok AV ose insuficiencë kardiake pa kontroll.'],
        ['Mos jep','Vazodilatator (nitroprusid).']],
      refs:[src.review,src.gtn,src.morphine,src.labetalol]},
    {id:'aorta',title:'Diseksion i aortës',aim:'Sistoliku nën 120, pulsi 60–80',chips:[['Opioid (morfinë)','2,5–10 mg në venë'],['Alfa/beta-bllokues (labetalol)','50 mg në venë']],
      say:'Përsërite alfa/beta-bllokuesin çdo 5 minuta, deri në 200 mg. Bëj CT me kontrast dhe thirr kirurgun vaskular.',
      more:[
        ['Radha','• së pari qetësoje dhimbjen me opioid (morfinë), 2,5–10 mg në venë\n• pastaj ule pulsin me alfa/beta-bllokues\n• sistoliku ende mbi 120? Shto nitrat (nitroglicerinë) në venë'],
        ['Pulsi','Synimi ndryshon sipas udhëzuesve. Përmbledhja e cituar jep 60–80 në minutë.\nKa regurgitim aortal? Shmange bradikardinë.'],
        ['Alfa/beta-bllokuesi','50 mg në venë brenda 1 minute, çdo 5 minuta, deri në 200 mg.\nInfuzion: 2 mg në minutë.\nJo në astmë ose bllok AV.'],
        ['Kirurgjia','Diseksioni i aortës ascendente operohet sa më shpejt.']],
      refs:[src.review,src.labetalol,src.morphine,src.gtn]},
    {id:'brain',title:'Encefalopati hipertensive',aim:'Tensioni mesatar 20–25% më i ulët',chips:[['Alfa/beta-bllokues (labetalol)','50 mg në venë, pastaj 2 mg/min']],
      say:'Konfuzion, konvulsione, dhimbje e fortë koke. Përjashto gjakderdhjen me CT.',
      more:[
        ['Synimi','Ule tensionin mesatar 20–25%, menjëherë.\nTensioni mesatar është (sistoliku + 2 × diastoliku) ÷ 3.\nShembull: 220/130 jep 160. Ule deri në 120–128.'],
        ['Alfa/beta-bllokuesi','50 mg në venë brenda 1 minute, çdo 5 minuta, deri në 200 mg. Pastaj infuzion 2 mg në minutë.\nPacienti rri shtrirë edhe 3 orë pas dozës.'],
        ['Konvulsione?','Benzodiazepinë (diazepam) 10 mg në venë. Përsërite pas 10 minutash, nëse duhet.']],
      refs:[src.review,src.labetalol,src.diazepam]},
    {id:'stroke',title:'Insult ishemik',aim:'Ule vetëm mbi 220/120',chips:[['Alfa/beta-bllokues (labetalol)','20–40 mg në venë']],
      say:'Ule 10–15% gjatë disa orëve. Me trombolizë: nën 185/110 para saj, nën 180/105 për 24 orë.',
      more:[
        ['Pa trombolizë','Tensioni është nën 220/120? Mos e ul.\nMbi këtë vlerë ule 10–15% gjatë disa orëve.'],
        ['Me trombolizë','Nën 185/110 para trombolizës, pastaj nën 180/105 për 24 orë.'],
        ['Alfa/beta-bllokuesi','0,25–0,5 mg/kg në venë. Për 80 kg janë 20–40 mg.'],
        ['Pas 3 ditësh','Pacienti është stabil dhe tensioni ≥140/90? Fillo ose rifillo barnat nga goja.']],
      refs:[src.esc,src.review]},
    {id:'bleed',title:'Hemorragji në tru',aim:'Sistoliku 140–160 brenda 6 orëve',chips:[['Alfa/beta-bllokues (labetalol)','20–40 mg në venë']],
      say:'Sistoliku ishte 220 ose më shumë? Mos e ul më shumë se 70 mmHg në orën e parë.',
      more:[
        ['Synimi','Sistoliku 140–160 mmHg brenda 6 orëve. Kështu hematoma rritet më pak.\nSistoliku ishte 220 mmHg ose më shumë? Në orën e parë mos e ul më shumë se 70 mmHg.'],
        ['Alfa/beta-bllokuesi','0,25–0,5 mg/kg në venë. Për 80 kg janë 20–40 mg. Pastaj infuzion 2–4 mg në minutë.']],
      refs:[src.esc,src.review]},
    {id:'pregnant',title:'Preeklampsi e rëndë',aim:'Nën 160/105',chips:[['Alfa/beta-bllokues (labetalol)','20 mg/orë në venë'],['Magnez sulfat','4 g në 5–15 min, pastaj 1 g/orë']],
      say:'Dyfishoje alfa/beta-bllokuesin çdo 30 minuta, deri në 160 mg/orë. Planifiko lindjen.',
      more:[
        ['Synimi','Nën 160/105 mmHg.'],
        ['Alfa/beta-bllokuesi','20 mg në orë në venë. Dyfishoje çdo 30 minuta, deri në 160 mg në orë.'],
        ['Nuk ka alfa/beta-bllokues?','CCB (nifedipinë) nga goja. Bashkë me magnezin mund ta ulë shumë tensionin, prandaj mate shpesh.'],
        ['Magnez sulfati','4 g në venë për 5–15 minuta, pastaj 1 g në orë për 24 orë, ose 24 orë pas konvulsionit të fundit.\nKonvulsioni përsëritet? Jep edhe 2–4 g në venë për 5–15 minuta.\nPër konvulsionet jepet magnez, jo benzodiazepinë (diazepam).'],
        ['Mos jep','ARB, ACEi ose diuretikë (indapamid).'],
        ['Shërimi','Lindja. Vendoset bashkë me obstetrin.']],
      refs:[src.esc,src.ng133,src.labetalolPreg,src.review]},
    {id:'pheo',title:'Feokromocitomë',aim:'Alfa-bllokuesi (urapidil) jepet i pari',chips:[['Alfa-bllokues (urapidil)','5–40 mg/orë në venë']],
      say:'Ose alfa-bllokues (fentolaminë). Beta-bllokuesi jepet vetëm pas tij, kurrë vetëm.',
      more:[
        ['Pse kjo radhë','Kur jepet i vetëm, beta-bllokuesi e rrit tensionin edhe më shumë.'],
        ['Barnat','Alfa-bllokues (urapidil) me infuzion 5–40 mg në orë, ose alfa-bllokues (fentolaminë).\nTë dy barnat nuk janë në regjistrin e barnave të Kosovës. Kontrollo çka ka spitali.'],
        ['Jep edhe lëngje','Këta pacientë kanë zakonisht mungesë lëngjesh.']],
      refs:[src.review,src.esc]},
    {id:'toxic',title:'Kokainë ose amfetaminë',aim:'Qetësoje së pari',chips:[['Benzodiazepinë (diazepam)','10 mg në venë, ngadalë']],
      say:'Ende i lartë? Jep alfa-bllokues (fentolaminë) ose CCB (nikardipinë). Kujdes me beta-bllokuesit.',
      more:[
        ['Benzodiazepina (diazepam)','10 mg ngadalë në venë. Shpesh mjafton vetë për ta ulur tensionin.'],
        ['Beta-bllokuesit','Vetëm mund ta rrisin tensionin. Jepen me kujdes.']],
      refs:[src.review,src.esc,src.diazepam]}
  ]}});

  const calmEsc = {type:'med',title:'Jep barna nga goja sot',chips:[['ARB (losartan)','50 mg'],['CCB (amlodipinë)','5 mg']],say:'Kontrolloje brenda 1 jave. Mos jep CCB (nifedipinë) nën gjuhë.',
    more:[['Çka jepet','Barnat e zakonshme, si te hapi 1: ARB 50 mg dhe CCB 5 mg, nga 1 herë në ditë.'],['Pse nga goja','Pa dëmtim akut, ulja e shpejtë bën më shumë dëm se dobi.'],['Kontrolli','Mate prapë brenda 1 jave dhe konfirmoje në shtëpi ose me holter.'],['Mos jep','CCB (nifedipinë) nën gjuhë. E ul tensionin papritur dhe është e rrezikshme.']],refs:[src.esc,src.review]};
  const calmNice = {type:'care',title:'Mate prapë brenda 7 ditëve',say:'Kontrollo sot urinën, kreatininën, EKG-në dhe fundusin. Janë dëmtuar? Fillo barnat pa pritur holterin.',
    more:[['Organet janë mirë','Përsërite matjen brenda 7 ditëve, ose bëj holter dhe kontrolloje brenda 7 ditëve.'],['Organet janë dëmtuar','Fillo barnat menjëherë, pa pritur holterin ose matjen në shtëpi.'],['Mos jep','CCB (nifedipinë) nën gjuhë.']],refs:[src.ng136,src.review]};

  // Asthma attack in an adult. The nebuliser runs on oxygen.
  const attack = {id:'attack',title:'Krizë e astmës',steps:[
    {type:'start',title:'Frymëmarrja u rëndua shpejt',say:'Mat SpO₂, PEF, pulsin dhe frymëmarrjen.',
      more:[
        ['Sa e rëndë është?','• mesatare: PEF 50–75% dhe asnjë shenjë e rëndë\n• e rëndë: PEF 33–50%, 25 ose më shumë frymëmarrje në minutë, puls 110 ose më shumë, ose nuk e përfundon fjalinë me një frymë\n• rrezik për jetën: krizë e rëndë me SpO₂ nën 92%, PEF nën 33% ose pacient që po lodhet'],
        ['PEF','Krahasoje me vlerën më të mirë të pacientit, ose me vlerën e pritur.'],
        ['Radiografia','Bëje kur dyshon për pneumotoraks ose pneumoni, kur ka rrezik për jetën ose kur trajtimi nuk ndihmon.']],
      refs:[src.asthmaGrade,src.asthmaCheck]},
    {type:'ask',title:'A ka rrezik për jetën?',say:'SpO₂ nën 92%, PEF nën 33%, gjoks i heshtur, cianozë, lodhje ose hutim.',down:'Jo',
      more:[['Shenjat','Mjafton njëra nga këto në krizë të rëndë:\n• SpO₂ nën 92% ose PaO₂ nën 8 kPa\n• PEF nën 33%\n• gjoks i heshtur ose frymëmarrje e dobët\n• cianozë, aritmi ose tension i ulët\n• lodhje, hutim ose përgjumje\n• PaCO₂ "normale" (4,6–6,0 kPa)']],refs:[src.asthmaGrade],
      side:[{when:'Po',type:'red',title:'Jepi të gjitha menjëherë',say:'Oksigjen, SABA, SAMA, kortikosteroid dhe magnez. Thirr reanimatorin te pacienti.',
        more:[
          ['Çka bën','Jepi bashkë, pa pritur njërën pas tjetrës:\n• oksigjen\n• SABA 5 mg dhe SAMA 0,5 mg me nebulizator, me oksigjen\n• kortikosteroid 40 mg nga goja, ose kortikosteroid (hidrokortizon) 100 mg në venë\n• magnez sulfat 2 g në venë, në 20 minuta'],
          ['Gazrat në gjak','Mati menjëherë. PaCO₂ "normale" ose e lartë do të thotë që pacienti po lodhet.'],
          ['Reanimatori','Duhet te pacienti kur PaCO₂ rritet, kur pacienti lodhet ose hutohet, ose kur PEF vazhdon të bjerë. Mund t’i duhet intubim.'],
          ['Mos jep','Qetësues. Mund ta ndalin frymëmarrjen.']],
        refs:[src.asthmaGrade,src.asthmaOxygen,src.asthmaHospital]}]},
    {type:'med',title:'Jep oksigjen',chips:[['Oksigjen','SpO₂ 94–98%']],say:'Me maskë ose kanjulë. Mos e vono kur nuk ke pulsoksimetër.',
      more:[
        ['Si jepet','Me maskë, Venturi ose kanjulë. Rregullo rrjedhën që SpO₂ të mbetet 94–98%.\nMos jep më shumë se sa duhet, sepse edhe teprica dëmton.'],
        ['SpO₂ nën 92%?','Mat gazrat në gjak.']],
      refs:[src.asthmaOxygen,src.asthmaCheck]},
    {type:'med',title:'Jep SABA me nebulizator',chips:[['SABA (salbutamol)','5 mg']],say:'Me oksigjen, të paktën 6 L/min. Përsërite çdo 15–30 minuta.',
      more:[
        ['Sa jepet','5 mg me nebulizator, me oksigjen 6 L/min ose më shumë.\n5 mg janë 1 ml nga tretësira 5 mg/ml, ose 2 ampula nga 2,5 mg.'],
        ['Nuk mjafton?','Përsërite çdo 15–30 minuta. Ose jep pa ndërprerje 5–10 mg në orë, kur ke nebulizator të posaçëm.\nDeri në 40 mg në ditë, me mbikëqyrje në spital.'],
        ['Nuk ke oksigjen?','Jepe nebulizatorin me ajër. Mos e vono barin.'],
        ['Kujdes','Mat kaliumin dhe glukozën. SABA e ul kaliumin.']],
      refs:[src.asthmaDrugs,src.asthmaMonitor,src.salbutamolNeb],
      side:[{type:'med',title:'Krizë mesatare, pa nebulizator?',chips:[['SABA (salbutamol)','deri në 10 inhalime']],say:'Me spacer, 1 inhalim çdo 60 sekonda.',
        more:[
          ['Si jepet','Shtyp 1 inhalim në spacer dhe pacienti merr frymë normalisht.\nSipas përgjigjes, shto 1 inhalim çdo 60 sekonda, deri në 10 inhalime.'],
          ['Nuk përmirësohet?','Kalo te nebulizatori.']],
        refs:[src.asthmaPrimary]}]},
    {type:'med',title:'Jep kortikosteroid',chips:[['Kortikosteroid (prednizolon)','40 mg nga goja']],say:'Jepe sa më herët. Vazhdo 1 herë në ditë, të paktën 5 ditë.',
      more:[
        ['Sa jepet','40–50 mg, 1 herë në ditë, të paktën 5 ditë ose derisa të shërohet.\n40 mg ÷ 5 mg = 8 tableta.'],
        ['Si ndalet','Pas shërimit ndalet pa e ulur gradualisht, kur pacienti merr ICS.\nZgjati 3 javë ose më shumë? Ule gradualisht.'],
        ['Inhalatori me ICS','Mos e ndal gjatë kësaj kure.']],
      refs:[src.asthmaDrugs,src.asthmaMore,src.prednisolone],
      side:[{type:'med',title:'Nuk gëlltit ose vjell?',chips:[['Kortikosteroid (hidrokortizon)','100 mg në venë, çdo 6 orë']],say:'Vepron njësoj si tabletat.',
        more:[
          ['Sa jepet','100 mg në venë çdo 6 orë, pra 400 mg në ditë. Çdo dozë jepet ngadalë, në 1–10 minuta.'],
          ['Pastaj','Kalo në tableta sapo të gëlltitë.']],
        refs:[src.asthmaDrugs,src.hydrocortisone]}]},
    {type:'ask',title:'A po përmirësohet?',say:'Mat PEF 15–30 minuta pas fillimit.',down:'Jo',
      more:[['Si e vlerëson','Mat PEF 15–30 minuta pas fillimit, pastaj sipas përgjigjes.\nShiko edhe SpO₂, pulsin dhe a flet lehtë.']],refs:[src.asthmaPef],
      side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',say:'Jep SABA më rrallë. Kortikosteroidi vazhdon të paktën 5 ditë.',
        more:[['Çka vazhdon','• oksigjeni, derisa SpO₂ të mbetet 94–98% pa të\n• SABA, gjithnjë më rrallë, jo më shpesh se çdo 4 orë para se të shkojë në shtëpi\n• kortikosteroidi, të paktën 5 ditë']],refs:[src.asthmaMonitor,src.asthmaDrugs]}]},
    {type:'med',title:'Shto SAMA',chips:[['SAMA (ipratropium)','0,5 mg, çdo 4–6 orë']],say:'Me nebulizator, bashkë me SABA. Në krizë të rëndë jepe që në fillim.',
      more:[
        ['Sa jepet','0,5 mg me nebulizator, çdo 4–6 orë.\n0,5 mg ÷ 0,25 mg = 2 ampula.'],
        ['Bashkë me SABA','Përzieji në të njëjtin nebulizator dhe përdori menjëherë.'],
        ['Kujdes','Mbi 2 mg në ditë vetëm me mbikëqyrje. Ka glaukomë? Mbroji sytë nga avulli.']],
      refs:[src.asthmaMore,src.ipratropium]},
    {type:'med',title:'PEF ende nën 50%? Jep magnez',chips:[['Magnez sulfat','2 g në venë, në 20 minuta']],say:'Vetëm një herë. Shiko sa përqind është ampula.',
      more:[
        ['Kur','Krizë e rëndë me PEF nën 50%, kur SABA dhe SAMA nuk ndihmuan mjaft.'],
        ['Sa jepet','1,2–2 g në venë në 20 minuta, vetëm një herë.\nHolloje gjithmonë në 20% ose më pak, p.sh. në 100 ml NaCl 0,9%.\n• ampulë 50%: 2 g = 4 ml\n• ampulë 25%: 2 g = 8 ml'],
        ['Mos e jep','Me bllok të zemrës, miasteni ose dëmtim të rëndë të veshkave.'],
        ['Nuk ndihmoi?','Vendosni bashkë me reanimatorin për kujdes intensiv.']],
      refs:[src.asthmaMore,src.magnesium]},
    {type:'end',title:'Kur shkon në shtëpi?',say:'PEF mbi 75% një orë pas trajtimit. Shihe prapë brenda 2 ditëve të punës.',
      more:[
        ['Mund të shkojë','PEF është mbi 75% 1 orë pas trajtimit dhe simptomat janë të lehta.'],
        ['Mbaje më gjatë','• ende ka simptoma të forta\n• është shtatzënë ose jeton vetëm\n• pati më parë krizë që ia rrezikoi jetën\n• kriza erdhi natën, ose edhe pse merrte kortikosteroid nga goja'],
        ['Para se të shkojë','• kortikosteroid për të paktën 5 ditë\n• inhalator me ICS për çdo ditë\n• shiko si e merr inhalatorin\n• plan me shkrim'],
        ['Kontrolli','Brenda 2 ditëve të punës. Gjej pse ndodhi kriza dhe ndrysho trajtimin.']],
      refs:[src.asthmaOxygen,src.asthmaMonitor,src.asthmaFollow]}
  ]};

  // COPD exacerbation. Less oxygen, and the nebuliser runs on air.
  const flare = {id:'flare',title:'Përkeqësim i COPD-së',steps:[
    {type:'start',title:'COPD u përkeqësua papritur',say:'Merr frymë më keq, kollitet më shumë ose ka më shumë sputum.',
      more:[
        ['Çka mat','SpO₂, frymëmarrjen, pulsin, tensionin dhe temperaturën.'],
        ['Duket njësoj','Pneumoni, emboli pulmonare, insuficiencë kardiake, pneumotoraks. Mendo për to para se ta trajtosh.']],
      refs:[src.copdPlace,src.gold]},
    {type:'ask',title:'A ka shenja të rënda?',say:'SpO₂ nën 90%, cianozë, hutim, gjendje e rëndë ose këmbë që po enjten.',down:'Jo',
      more:[
        ['Shenjat','• SpO₂ nën 90% ose cianozë\n• hutim ose përgjumje\n• gjendje e përgjithshme e rëndë, nuk ngrihet nga shtrati\n• këmbë që po enjten\n• filloi shumë shpejt'],
        ['Mund të trajtohet në shtëpi','Kur frymëmarrja është rënduar pak, gjendja është e mirë dhe nuk është vetëm.']],refs:[src.copdPlace],
      side:[{when:'Po',type:'red',title:'Jep oksigjen me kujdes',chips:[['Oksigjen','SpO₂ 88–92%']],say:'Venturi 24% ose 28%, ose kanjulë 1–2 L/min. Mat gazrat pas 30–60 minutash. Pastaj vazhdo me hapat poshtë.',
        more:[
          ['Sa jepet','• Venturi 24%: 2–3 L/min\n• Venturi 28%: 4 L/min\n• kanjulë: 1–2 L/min\nSynimi është SpO₂ 88–92%.'],
          ['Pse jo më shumë','Tepër oksigjen e rrit PaCO₂ dhe shkakton acidozë.'],
          ['Gazrat në gjak','Mati menjëherë dhe prapë pas 30–60 minutash.\nPaCO₂ është normale? Synimi bëhet 94–98%.\nMbetet 88–92% kur ka pasur më parë nevojë për ventilim, ose kur SpO₂ e zakonshme është nën 94%.'],
          ['Bëj edhe','Radiografi, EKG, hemogram, elektrolite dhe kreatininë.\nSputum i qelbosur? Kulturë e sputumit. Ethe? Hemokulturë.']],
        refs:[src.oxygen,src.copdTests,src.copdOxygen]}]},
    {type:'med',title:'Hapi bronket',chips:[['SABA (salbutamol)','2,5–5 mg'],['SAMA (ipratropium)','0,5 mg']],say:'Jepe nebulizatorin me ajër, jo me oksigjen. Në shtëpi jep SABA me spacer.',
      more:[
        ['Sa jepet','• SABA 2,5–5 mg, deri në 4 herë në ditë\n• SAMA 0,5 mg, 3–4 herë në ditë\nMund të përzihen në të njëjtin nebulizator. Në spital jepen më shpesh, me mbikëqyrje.'],
        ['Pse me ajër','Oksigjeni i fortë e rrit PaCO₂. I duhet oksigjen? Jepe njëkohësisht me kanjulë.'],
        ['Në shtëpi','SABA me spacer, më shpesh se zakonisht. Nebulizatori nuk është i domosdoshëm.'],
        ['Kur qetësohet','Kalo te inhalatori sa më shpejt.']],
      refs:[src.copdNeb,src.salbutamolNeb,src.ipratropium]},
    {type:'med',title:'Jep kortikosteroid',chips:[['Kortikosteroid (prednizolon)','30 mg, 1 herë në ditë']],say:'5 ditë, në mëngjes. Dozën e parë jepe menjëherë.',
      more:[
        ['Kujt','Çdo pacienti në spital. Në shtëpi, kur frymëmarrja e pengon në punët e përditshme.'],
        ['Sa jepet','30 mg, 1 herë në ditë, 5 ditë. Pastaj ndalet.\n30 mg ÷ 5 mg = 6 tableta.\nGOLD jep 40 mg, 5 ditë.'],
        ['Kujdes','Ka diabet? Mate glukozën më shpesh.']],
      refs:[src.copdSteroid,src.gold,src.prednisolone],
      side:[{type:'med',title:'Nuk gëlltit ose vjell?',chips:[['Kortikosteroid (hidrokortizon)','100 mg në venë']],say:'Kalo në tableta sapo të gëlltitë.',
        more:[['Sa jepet','100 mg në venë, ngadalë, në 1–10 minuta. Mund të përsëritet çdo 6 orë.\nKalo në tableta sapo të gëlltitë.']],
        refs:[src.hydrocortisone]}]},
    {type:'ask',title:'A është sputumi më i qelbosur?',say:'Ndryshoi ngjyrë, dhe u shtua ose u trash.',down:'Jo',
      more:[
        ['Pse pyet','Shumë përkeqësime vijnë nga viruset. Atëherë antibiotiku nuk ndihmon.'],
        ['Vendos sipas','Ngjyrës, sasisë dhe trashësisë së sputumit, sa i sëmurë është, dhe shtrimeve të mëparshme.']],refs:[src.copdAntibiotic],
      side:[{when:'Po',type:'med',title:'Jep antibiotik, 5 ditë',either:true,chips:[['Penicilinë (amoksicilinë)','500 mg, 3 herë në ditë'],['Tetraciklinë (doksiciklinë)','200 mg ditën e parë, pastaj 100 mg']],say:'Jep vetëm njërin. Vazhdo me hapat poshtë.',
        more:[
          ['Zgjidh njërin','• penicilinë 500 mg, 3 herë në ditë, 5 ditë\n• tetraciklinë 200 mg ditën e parë, pastaj 100 mg, 1 herë në ditë, 5 ditë gjithsej\n• makrolid (klaritromicinë) 500 mg, 2 herë në ditë, 5 ditë'],
          ['Alergji ndaj penicilinës?','Jep tetraciklinë ose makrolid (klaritromicinë).'],
          ['Merr makrolid për parandalim?','Zgjidh një grup tjetër.'],
          ['Nuk është më mirë pas 2–3 ditësh?','Merr kulturë të sputumit dhe kalo në një grup tjetër.']],
        refs:[src.copdAntibiotic,src.copdChoice]}]},
    {type:'ask',title:'A ka acidozë respiratore?',say:'Gazrat: pH nën 7,35 dhe PaCO₂ mbi 6 kPa, edhe pas trajtimit.',down:'Jo',
      more:[['Kur mat gazrat','Te çdo pacient në spital, dhe prapë pas 30–60 minutash kur merr oksigjen.\nAcidozë respiratore: pH nën 7,35 dhe PaCO₂ mbi 6 kPa.']],refs:[src.oxygen,src.copdOxygen],
      side:[{when:'Po',type:'red',title:'Fillo ventilim jo-invaziv',say:'Bashkë me reanimatorin, kur acidoza vazhdon mbi 30 minuta me trajtim të plotë.',
        more:[
          ['Kur','pH nën 7,35 dhe PaCO₂ mbi 6 kPa vazhdojnë mbi 30 minuta, edhe pse merr trajtim të plotë.'],
          ['Si bëhet','Në repart me staf të trajnuar. Vendosni që në fillim çka bëhet nëse nuk ndihmon.'],
          ['Vazhdo','Oksigjenin me synim 88–92%, SABA, SAMA dhe kortikosteroidin.']],
        refs:[src.oxygen,src.copdNiv]}]},
    {type:'end',title:'Kur shkon në shtëpi?',say:'SpO₂ është e qëndrueshme, merr prapë inhalatorët e përditshëm dhe ka plan me shkrim.',
      more:[
        ['Para se të shkojë','• bëj spirometri\n• SpO₂ ose gazrat janë në rregull\n• merr prapë inhalatorët e përditshëm\n• di si t’i marrë barnat'],
        ['Pastaj','Shiko duhanin, vaksinat dhe hapin e barnave në diagramë. Jepi rehabilitim pulmonar.']],
      refs:[src.copdDischarge,src.copdRehab]}
  ]};

  // Pyelonephritis. Worked example for 80 kg.
  const pyelo = {id:'pyelo',title:'Pielonefrit',steps:[
    {type:'start',title:'Ethe ose dhimbje në ijë',say:'37,9 °C ose më shumë, të dridhura, të vjella ose dhimbje në ijë.',
      more:[['Çka mat','Temperaturën, tensionin, pulsin, frymëmarrjen dhe vetëdijen.\nPyet a është shtatzënë, sepse antibiotiku në venë është tjetër.']],
      refs:[src.utiSigns]},
    {type:'ask',title:'A ka shenja të sepsës?',say:'Hutim i ri, 25 ose më shumë frymëmarrje në minutë, ose tension sistolik 90 ose më pak.',down:'Jo',
      more:[['Shenjat e rrezikut të lartë','• hutim i ri\n• 25 ose më shumë frymëmarrje në minutë\n• tension sistolik 90 mmHg ose më pak\nEdhe lëkurë me njolla, cianozë ose pak urinë.']],refs:[src.sepsisSigns],
      side:[{when:'Po',type:'red',title:'Trajto sepsën brenda 1 ore',chips:[['Cefalosporinë (ceftriakson)','2 g në venë'],['Aminoglikozid (gentamicinë)','5–7 mg/kg në venë'],['NaCl 0,9%','250 ml në 10–15 minuta']],say:'Merr hemokulturë, urinokulturë dhe laktat, por mos e vono antibiotikun.',
        more:[
          ['Antibiotikët','• cefalosporinë (ceftriakson) 2 g në venë, 1 herë në ditë\n• aminoglikozid 5–7 mg/kg në venë, 1 herë në ditë'],
          ['Aminoglikozidi për 80 kg','5 mg × 80 kg = 400 mg, deri në 7 mg × 80 kg = 560 mg.\nMat kreatininën para tij dhe nivelin në gjak para dozës së dytë. Te obeziteti llogarite me peshë të korrigjuar.'],
          ['Lëngjet','NaCl 0,9% ose tretësirë e balancuar, 250 ml në 10–15 minuta. Shikoje pas çdo dhënieje dhe përsërite kur duhet, deri në 1000 ml: 4 × 250 ml = 1000 ml.\nTensioni mbetet i ulët? Vendosni për vazopresor bashkë me reanimatorin.'],
          ['Cefalosporina (ceftriakson) në venë','Mos e përziej me Ringer ose tretësirë tjetër me kalcium, sepse krijon kristale.'],
          ['Shtatzënë?','Cefalosporinë (cefuroksim) 1,5 g në venë, 3–4 herë në ditë. Bar tjetër zgjidhe bashkë me gjinekologun dhe mikrobiologun.']],
        refs:[src.sepsisDrugs,src.sepsisFluids,src.pyeloChoice,src.ceftriaxone,src.gentamicin]}]},
    {type:'do',title:'Merr urinokulturë',say:'Para antibiotikut, por mos e prit rezultatin. Bëj hemogram dhe kreatininë.',
      more:[
        ['Pse','Rezultati tregon cili antibiotik ndihmon.'],
        ['Ka pasur gurë, ose i ka veshkat të dobëta?','Bëj ekografi. Bllokimi kërkon drenim nga urologu.']],
      refs:[src.pyeloCulture,src.eau]},
    {type:'ask',title:'A mund ta mbajë barin nga goja?',say:'Nuk vjell dhe nuk është i sëmurë rëndë.',down:'Po',
      more:[['Si vendos','Nga goja, kur pacienti pi lëngje, nuk vjell dhe nuk ka shenja të sepsës.\nNë venë, kur vjell, dehidrohet ose është i sëmurë rëndë.']],refs:[src.pyeloRoute],
      side:[{when:'Jo',type:'med',title:'Jep antibiotik në venë',chips:[['Cefalosporinë (ceftriakson)','1–2 g, 1 herë në ditë']],say:'Kalo te goja brenda 48 orësh, kur nuk vjell më.',
        more:[
          ['Sa jepet','Cefalosporinë (ceftriakson) 1–2 g në venë, 1 herë në ditë.\nRishikoje brenda 48 orësh dhe kalo te goja sapo të mundet. Krejt kura zgjat 7–10 ditë.'],
          ['Mos e përziej','Me Ringer ose tretësirë tjetër me kalcium.'],
          ['Shtatzënë?','Cefalosporinë (cefuroksim) 750 mg–1,5 g në venë, 3–4 herë në ditë.']],
        refs:[src.pyeloChoice,src.pyeloRoute,src.ceftriaxone]}]},
    {type:'med',title:'Jep cefalosporinë',chips:[['Cefalosporinë (cefaleksinë)','500 mg, 3 herë në ditë']],say:'7–10 ditë. Mos jep nitrofurantoinë ose fosfomicinë.',
      more:[
        ['Sa jepet','500 mg, 2 ose 3 herë në ditë, 7–10 ditë. Infeksion më i rëndë: 1 g, 3 ose 4 herë në ditë.\nEdhe shtatzëna merr të njëjtën dozë.'],
        ['Mos jep','Nitrofurantoinë ose fosfomicinë. Nuk ka mjaft të dhëna që e shërojnë veshkën.'],
        ['Dhimbja dhe ethet','Paracetamol 500–1000 mg, deri në 4 herë në ditë, me të paktën 4 orë mes dozave. Lëngje mjaftueshëm.']],
      refs:[src.pyeloChoice,src.pyeloCare,src.cefalexin,src.paracetamol,src.eau],
      side:[{type:'med',title:'Nuk i përshtatet?',chips:[['Kinolon (ciprofloksacinë)','500 mg, 2 herë në ditë']],say:'7 ditë, vetëm kur antibiotikët e tjerë nuk përshtaten.',
        more:[
          ['Sa jepet','500 mg, 2 herë në ditë, 7 ditë.'],
          ['NICE dhe EAU ndryshojnë','NICE: vetëm kur antibiotikët e tjerë nuk përshtaten, sepse mund të dëmtojë tetivat, nervat dhe aortën.\nEAU e jep si zgjedhje të parë, aty ku rezistenca është nën 10%.'],
          ['Mos e jep','Shtatzënës, me tizanidin, ose kur ka pasur dëmtim të tetivës nga një kinolon.']],
        refs:[src.pyeloChoice,src.eau,src.ciprofloxacin]}]},
    {type:'ask',title:'A është më mirë pas 48 orësh?',say:'Ethet bien dhe dhimbja pakësohet.',down:'Po',
      more:[['Çka shikon','Pas 48 orësh shiko ethet, dhimbjen, të vjellat dhe tensionin. Më herët, kur rëndohet.\nKrahaso antibiotikun me urinokulturën.']],refs:[src.pyeloReview],
      side:[{when:'Jo',type:'care',title:'Kërko bllokim ose absces',say:'Bëj ekografi ose CT. Ka gurë ose bllokim? Urologu e drenon urinën.',
        more:[
          ['Çka bën','• shiko urinokulturën dhe ndrysho antibiotikun\n• bëj ekografi, dhe CT kur ethet vazhdojnë mbi 72 orë\n• bllokim ose absces: drenim nga urologu'],
          ['Rrezikojnë më shumë','Shtatzëna, dhe pacienti me diabet, me imunitet të dobët ose me probleme të rrugëve urinare.']],
        refs:[src.pyeloReview,src.pyeloRisk,src.eau]}]},
    {type:'end',title:'Përfundo sipas urinokulturës',say:'Ndrysho antibiotikun kur bakteri i reziston. Urinokulturë kontrolli nuk duhet.',
      more:[
        ['Kur vjen rezultati','Bakteri i reziston antibiotikut? Kalo në atë që tregon urinokultura, sa më të ngushtë.'],
        ['Pas kurës','Pa simptoma nuk duhet urinokulturë kontrolli.']],
      refs:[src.pyeloCulture,src.eau]}
  ]};

  // Acute prostatitis.
  const prostate = {id:'prostate',title:'Prostatit akut',steps:[
    {type:'start',title:'Ethe dhe dhimbje në perineum',say:'Burrë me djegie kur urinon, urinim të vështirë ose dhimbje në fund të shpinës.',
      more:[['Çka shikon','Temperaturën, tensionin dhe a është e mbushur fshikëza.\nEkzaminoje prostatën butë. Zakonisht është e ënjtur dhe dhemb.']],
      refs:[src.utiSigns,src.eau]},
    {type:'do',title:'Merr urinokulturë',say:'Para antibiotikut. Me ethe merr edhe hemokulturë dhe hemogram. Mos e masazho prostatën.',
      more:[
        ['Pse jo masazh','Masazhi i prostatës mund t’i fusë bakteriet në gjak.'],
        ['PSA','Mos e mat tani. Rritet nga inflamacioni dhe nuk ndihmon për diagnozën.'],
        ['I ri dhe aktiv seksualisht?','Testo edhe për klamidie dhe gonorre.']],
      refs:[src.prostateCulture,src.eau,src.utiSigns]},
    {type:'ask',title:'A mund të urinojë?',say:'Shiko a është e mbushur fshikëza.',down:'Po',
      more:[['Pse pyet','Rreth 10% e burrave me prostatit akut nuk urinojnë dot.']],refs:[src.eau],
      side:[{when:'Jo',type:'red',title:'Vendos kateter',say:'Më mirë mbi pubis, kur e bën urologu. Përndryshe nga uretra, butë. Pastaj vazhdo me hapat poshtë.',
        more:[['Cili kateter','Të dy ndihmojnë. Kateteri mbi pubis e ul rrezikun që prostatiti të bëhet kronik.']],refs:[src.eau,src.prostateRisk]}]},
    {type:'med',title:'Jep kinolon',chips:[['Kinolon (ciprofloksacinë)','500 mg, 2 herë në ditë']],say:'14 ditë, pastaj rishikoje. Mos jep nitrofurantoinë, sepse nuk arrin mjaft në prostatë.',
      more:[
        ['Sa jepet','500 mg, 2 herë në ditë, 14 ditë. Pastaj rishikoje.'],
        ['Kujdes','Dhimbje e tetivës, mpirje ose hutim? Ndale menjëherë.\nMos e jep me tizanidin. Kalciumin, hekurin dhe antacidet merri veç.'],
        ['Mos jep','Nitrofurantoinë ose fosfomicinë, sepse nuk arrijnë mjaft në prostatë.'],
        ['Dhimbja','Paracetamol 500–1000 mg, deri në 4 herë në ditë. Ose NSAID, kur i lejohet.']],
      refs:[src.prostateChoice,src.prostateCare,src.utiMen,src.ciprofloxacin,src.paracetamol],
      side:[
        {type:'med',title:'Nuk i lejohet kinoloni?',chips:[['Sulfonamid (ko-trimoksazol)','160/800 mg, 2 herë në ditë']],say:'14 ditë, sipas urinokulturës dhe bashkë me urologun.',
          more:[['Sa jepet','160/800 mg, 2 herë në ditë, 14 ditë. Pastaj rishikoje.\nVetëm kur urinokultura tregon që bakteri është i ndjeshëm.'],['Kujdes','E rrit kaliumin bashkë me ACEi, ARB ose MRA.']],refs:[src.prostateChoice,src.cotrimoxazole]},
        {type:'red',title:'I sëmurë rëndë ose vjell?',chips:[['Cefalosporinë (ceftriakson)','2 g në venë, 1 herë në ditë']],say:'Me shenja të sepsës shto aminoglikozid. Shih pielonefritin.',
          more:[['Sa jepet','Cefalosporinë (ceftriakson) 2 g në venë, 1 herë në ditë.\nMe shenja të sepsës shto aminoglikozid 5–7 mg/kg në venë, si te pielonefriti.\nRishikoje brenda 48 orësh dhe kalo te goja, gjithsej 14 ditë.']],refs:[src.prostateChoice,src.ceftriaxone,src.gentamicin]}]},
    {type:'ask',title:'A është më mirë pas 48 orësh?',say:'Ethet bien dhe urinon më lehtë.',down:'Po',
      more:[['Çka shikon','Pas 48 orësh shiko ethet, dhimbjen dhe urinimin. Më herët, kur rëndohet.\nKrahaso antibiotikun me urinokulturën.']],refs:[src.prostateRisk],
      side:[{when:'Jo',type:'care',title:'Kërko absces',say:'Bëj ekografi nga rektumi. Absces mbi 1 cm? Urologu e drenon.',
        more:[['Çka bën','• ndrysho antibiotikun sipas urinokulturës\n• bëj ekografi nga rektumi\n• absces nën 1 cm: vazhdo antibiotikun\n• absces mbi 1 cm: urologu e drenon']],refs:[src.eau,src.prostateRisk]}]},
    {type:'end',title:'Rishikoje pas 14 ditësh',say:'Pa simptoma ndale antibiotikun. Ende ka? Vazhdo edhe 14 ditë.',
      more:[
        ['Si vendos','Pyet për simptomat, ekzaminoje, dhe përsërit urinën e gjakun.\n• pa simptoma: ndale\n• ende ka simptoma: vazhdo edhe 14 ditë'],
        ['Tregoji','Shërimi mund të zgjasë disa javë.']],
      refs:[src.prostateReview,src.prostateAdvice]}
  ]};

  const intro = 'Radha e trajtimit me doza. Kliko një kuti për llogarinë dhe burimin.';
  return {
    src, items,
    ng17:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[hypo,dka,sick]},
    ng28:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[hypo,dka,hhs]},
    esc:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[pressure({limit:'180/110',ref:src.esc,calm:calmEsc})]},
    nice:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[pressure({limit:'180/120',ref:src.alarm,calm:calmNice})]},
    ng245:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[attack]},
    ng115:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[flare]},
    ng109:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[pyelo,prostate]}
  };
});
