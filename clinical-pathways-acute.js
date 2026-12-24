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
    eye:['NICE NG242 · Retinopatia','https://www.nice.org.uk/guidance/ng242/chapter/Recommendations']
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

  const intro = 'Radha e trajtimit me doza. Kliko një kuti për llogarinë dhe burimin.';
  return {
    src, items,
    ng17:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[hypo,dka,sick]},
    ng28:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[hypo,dka,hhs]},
    esc:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[pressure({limit:'180/110',ref:src.esc,calm:calmEsc})]},
    nice:{title:'Urgjenca: çka bën menjëherë',intro,lanes:[pressure({limit:'180/120',ref:src.alarm,calm:calmNice})]}
  };
});
