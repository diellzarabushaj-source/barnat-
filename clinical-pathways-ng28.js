/* Adult E11. Reference material only. One fixed worked example. No patient data, dose calculator or Rx. */
(function (root, build) {
  const graph = build();
  if (typeof module === 'object') module.exports = graph;
  else {
    root.DRxPathwayData.pathways.ng28 = graph;
    root.DRxSheets.ng28 = graph.sheet;
  }
})(globalThis, () => {
  'use strict';
  const nice = (guide,ref) => 'https://www.nice.org.uk/guidance/'+guide+'/chapter/Recommendations#'+guide+'-'+ref.replaceAll('.','_');
  const smpc = id => 'https://www.medicines.org.uk/emc/product/'+id+'/smpc';
  const pmc = id => 'https://pmc.ncbi.nlm.nih.gov/articles/PMC'+id+'/';
  const links = {
    'NHS · Glukoza e lartë':'https://www.nhs.uk/conditions/high-blood-sugar-hyperglycaemia/',
    'NHS · Hipoglikemia':'https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/',
    'NICE NG28':'https://www.nice.org.uk/guidance/ng28',
    'NHS · Diabeti tip 1':'https://www.nhs.uk/conditions/type-1-diabetes/symptoms/',
    'NHS · Diabeti tip 2':'https://www.nhs.uk/conditions/type-2-diabetes/symptoms/',
    'MHRA · Ketoacidoza me SGLT2':'https://www.gov.uk/drug-safety-update/sglt2-inhibitors-updated-advice-on-the-risk-of-diabetic-ketoacidosis',
    'MHRA · Ketonet gjatë sëmundjes':'https://www.gov.uk/drug-safety-update/sglt2-inhibitors-monitor-ketones-in-blood-during-treatment-interruption-for-surgical-procedures-or-acute-serious-medical-illness',
    'JBDS 2023 · HHS':pmc(10107355), 'Konsensusi 2024 · Ketoacidoza':pmc(11343900),
    'JBDS 2023 · Hipoglikemia':'https://www.diabetes.org.uk/sites/default/files/2023-03/JBDS%2001%20Hypo%20Guideline%20with%20qr%20code.pdf',
    'NG242 · Retinopatia':'https://www.nice.org.uk/guidance/ng242/chapter/Recommendations', 'NG19 · 1.6':nice('ng19','1.6.1'),
    'ADA 2026 · Kreu 2':pmc(12690183), 'ADA 2026 · Kreu 9':pmc(12690185),
    'Rritja e dozës së insulinës':pmc(8231382),
    'NG17 · 1.1.1':nice('ng17','1.1.1'), 'NG17 · 1.1.2':nice('ng17','1.1.2'),
    'NG19 · 1.3.3':nice('ng19','1.3.3'), 'NG19 · 1.4.1':nice('ng19','1.4.1'), 'NG19 · 1.4.2':nice('ng19','1.4.2'),
    'NG203 · 1.1.21':nice('ng203','1.1.21'), 'NG203 · 1.6.7':nice('ng203','1.6.7'), 'NG203 · 1.6.12':nice('ng203','1.6.12'),
    'NG136 · Tensioni':nice('ng136','1.2.12'), 'NG238 · 1.6.7':nice('ng238','1.6.7'),
    'SmPC · Glucophage SR':smpc(6298), 'SmPC · Empagliflozin':smpc(5441), 'SmPC · Januvia':smpc(7887), 'SmPC · Ozempic':smpc(9748),
    'SmPC · Mounjaro':smpc(15481), 'SmPC · Diamicron MR':smpc(1321), 'SmPC · Pioglitazone':smpc(101047),
    'SmPC · Semglee':smpc(100785), 'SmPC · NovoRapid':smpc(7920), 'SmPC · GlucaGen':smpc(1289)
  };
  // NG28 has one page per chapter. The last section of each page tells where a recommendation stands.
  const pages = [[1,'Individualised-care'],[2,'Education'],[4,'Dietary-advice-and-interventions'],[8,'Blood-glucose-management'],
    [12,'Person-centred-medicine'],[19,'Initial-medicines'],[21,'How-to-introduce-medicines'],[24,'Reviewing-medicines'],
    [31,'Further-medication'],[36,'Insulin-based-treatments'],[45,'Complications']];

  const long = 'Trajtim i vazhdueshëm, me rishikim të rregullt.';
  const adult = 'Vetëm për të rritur në këtë udhëzues. Dozimi pediatrik kërkon protokoll të veçantë.';
  const meds = {
    A10BA02:{
      atc:'A10BA02', name:'Metforminë', source:'Glucophage SR · SmPC UK §§4.1–4.5', url:smpc(6298), date:'2025-03-13',
      form:'Glucophage SR (XR) · 500 mg · tabletë me çlirim të zgjatur',
      indication:'Diabeti tip 2 te të rriturit, vetëm ose me barna të tjera, përfshirë insulinën.',
      start:'500 mg, 1 herë në ditë. Rrite me 500 mg çdo 10–15 ditë, sipas glukozës dhe tolerancës.',
      max:'2000 mg në ditë me darkën. Nëse nuk mjafton, 1000 mg, 2 herë në ditë me ushqim.',
      frequency:'1 herë në ditë, me darkën. Tableta gëlltitet e plotë.', duration:long,
      renal:'eGFR 45–59: shqyrto rrezikun për acidozë laktike para fillimit. eGFR 30–44: maksimumi 1000 mg në ditë. eGFR <30: e kundërindikuar.',
      hepatic:'E kundërindikuar në insuficiencë hepatike.',
      contra:'eGFR <30, acidozë metabolike akute, dehidrim, infeksion i rëndë, shok, insuficiencë kardiake e dekompensuar, infarkt i freskët, insuficiencë hepatike, alkoolizëm.',
      interactions:'Kontrast me jod: ndale para ose gjatë procedurës dhe rifilloje pas të paktën 48 orësh, kur veshkat janë stabile. Kujdes me alkoolin, NSAID, diuretikë (indapamid), ACEi dhe ARB.',
      monitor:'eGFR para fillimit dhe të paktën 1 herë në vit. Vitamina B12 kur ka anemi, neuropati ose rrezik për mungesë.',
      pediatric:'Glucophage SR nuk përdoret te fëmijët.',
      example:{amount:'500 mg',schedule:'1 herë në ditë me darkën',note:'Rrite me 500 mg çdo 10–15 ditë, deri në 2000 mg në ditë nëse tolerohet.'}
    },
    A10BK03:{
      atc:'A10BK03', name:'Empagliflozinë', source:'Empagliflozin (Jardiance) · SmPC UK §§4.1–4.5', url:smpc(5441), date:'2025-12-01',
      form:'Empagliflozin · 10 mg · tabletë e veshur me film',
      indication:'Diabeti tip 2 te të rriturit. Përdoret edhe në insuficiencë kardiake dhe në sëmundje kronike të veshkave.',
      start:'10 mg, 1 herë në ditë.',
      max:'25 mg në ditë, vetëm kur eGFR është ≥60 dhe duhet ulje më e madhe e glukozës.',
      frequency:'1 herë në ditë, me ose pa ushqim.', duration:long+' NICE e vazhdon edhe për mbrojtjen e zemrës dhe veshkave.',
      renal:'eGFR <60: 10 mg në ditë. eGFR <45: e ul më pak glukozën. eGFR <20: mos e fillo.',
      hepatic:'Nuk rekomandohet në dëmtim të rëndë hepatik.',
      contra:'Mbindjeshmëri. Nuk përdoret në diabetin tip 1. Mos e rifillo pas ketoacidozës, përveç kur gjendet dhe zgjidhet një shkak tjetër.',
      interactions:'Me sulfonilure ose insulinë mund të duhet ulje e dozës së tyre. Me diuretikë (indapamid) rritet rreziku për dehidrim dhe tension të ulët. Mund ta ulë litiumin në gjak.',
      monitor:'eGFR para fillimit dhe të paktën 1 herë në vit. Ketonet kur pacienti ka shenja të ketoacidozës, edhe me glukozë pothuajse normale. Shenjat e infeksionit gjenital ose urinar.',
      pediatric:adult,
      example:{amount:'10 mg',schedule:'1 herë në ditë',note:'Fillo pasi metformina të arrijë dozën që toleron pacienti. Kontrollo së pari rrezikun për ketoacidozë.'}
    },
    A10BH01:{
      atc:'A10BH01', name:'Sitagliptinë', source:'Januvia · SmPC UK §§4.1–4.5', url:smpc(7887), date:'2023-10-12',
      form:'Januvia · 100 mg · tabletë e veshur me film',
      indication:'Diabeti tip 2 te të rriturit, vetëm ose me barna të tjera.',
      start:'100 mg, 1 herë në ditë, me eGFR ≥45.', max:'100 mg në ditë.',
      frequency:'1 herë në ditë, me ose pa ushqim.', duration:long+' Rishikoje kur nuk e ul HbA1c.',
      renal:'eGFR 30–44: 50 mg, 1 herë në ditë. eGFR <30 ose dializë: 25 mg, 1 herë në ditë.',
      hepatic:'Pa ndryshim doze në dëmtim të lehtë ose mesatar. Kujdes në dëmtim të rëndë.',
      contra:'Mbindjeshmëri. Nuk përdoret në diabetin tip 1 ose në ketoacidozë. Mos e jep bashkë me GLP-1 RA ose GIP/GLP-1 RA.',
      interactions:'Me sulfonilure ose insulinë mund të duhet ulje e dozës së tyre. Kujdes te pacienti me rrezik për toksicitet nga digoksina.',
      monitor:'eGFR para fillimit dhe rregullisht më pas. Dhimbja e fortë dhe e vazhdueshme e barkut kërkon ndalje dhe vlerësim për pankreatit.',
      pediatric:'Nuk përdoret te mosha 10–17 vjeç për shkak të efektit të pamjaftueshëm.',
      example:{amount:'100 mg',schedule:'1 herë në ditë',note:'eGFR 30–44: 50 mg. eGFR <30: 25 mg.'}
    },
    A10BJ06:{
      atc:'A10BJ06', name:'Semaglutid', source:'Ozempic · SmPC UK §§4.1–4.6', url:smpc(9748), date:'2026-07-01',
      form:'Ozempic · 0,25 mg · penë e parambushur',
      indication:'Diabeti tip 2 te të rriturit. NICE e vendos në fillim të trajtimit te sëmundja kardiovaskulare aterosklerotike.',
      start:'0,25 mg, 1 herë në javë për 4 javë, pastaj 0,5 mg, 1 herë në javë.',
      max:'NICE rekomandon deri në 1 mg në javë. SmPC lejon deri në 2 mg në javë.',
      frequency:'1 herë në javë, nën lëkurë, në të njëjtën ditë, me ose pa ushqim.', duration:long,
      renal:'Pa ndryshim doze. Përvoja në dëmtim të rëndë është e kufizuar.', hepatic:'Pa ndryshim doze. Kujdes në dëmtim të rëndë.',
      contra:'Mbindjeshmëri. Nuk përdoret në diabetin tip 1, në ketoacidozë ose në shtatzëni. Nuk rekomandohet në insuficiencë kardiake NYHA IV dhe në gastroparezë të rëndë.',
      interactions:'Me sulfonilure ose insulinë shqyrto uljen e dozës së tyre. Ngadalëson zbrazjen e stomakut. Mos e jep bashkë me DPP-4i.',
      monitor:'Vjellja, diarreja dhe dehidrimi, pesha, shenjat e pankreatitit, retina dhe humbja e papritur e shikimit. Ndale të paktën 2 muaj para shtatzënisë së planifikuar.',
      pediatric:adult,
      example:{amount:'0,25 mg',schedule:'1 herë në javë',note:'Nën lëkurë. Pas 4 javësh kalo në 0,5 mg. Pas edhe 4 javësh mund të kalosh në 1 mg.'}
    },
    A10BX16:{
      atc:'A10BX16', name:'Tirzepatid', source:'Mounjaro · SmPC UK §§4.1–4.6', url:smpc(15481), date:'2026-08-29',
      form:'Mounjaro KwikPen · 2,5 mg · penë e parambushur',
      indication:'Diabeti tip 2 te të rriturit, vetëm kur metformina nuk përshtatet ose bashkë me barna të tjera.',
      start:'2,5 mg, 1 herë në javë për 4 javë, pastaj 5 mg, 1 herë në javë.',
      max:'15 mg në javë. Rritet me 2,5 mg, jo më shpejt se çdo 4 javë.',
      frequency:'1 herë në javë, nën lëkurë, me ose pa ushqim.', duration:long,
      renal:'Pa ndryshim doze. Kujdes në dëmtim të rëndë.', hepatic:'Pa ndryshim doze. Kujdes në dëmtim të rëndë.',
      contra:'Mbindjeshmëri. Nuk përdoret në shtatzëni. Kujdes pas pankreatitit dhe në sëmundje të rënda të stomakut ose zorrëve.',
      interactions:'Me sulfonilure ose insulinë shqyrto uljen e dozës së tyre. Mund ta ulë efektin e kontraceptivëve oralë: shto metodë barrierë për 4 javë pas fillimit dhe pas çdo rritjeje të dozës. Mos e jep bashkë me DPP-4i.',
      monitor:'Vjellja, diarreja dhe dehidrimi, pesha, shenjat e pankreatitit dhe retina. Ndale të paktën 1 muaj para shtatzënisë së planifikuar.',
      pediatric:adult,
      example:{amount:'2,5 mg',schedule:'1 herë në javë',note:'Nën lëkurë. Pas 4 javësh kalo në 5 mg.'}
    },
    A10BB09:{
      atc:'A10BB09', name:'Gliklazid', source:'Diamicron 30 mg MR · SmPC UK §§4.1–4.5', url:smpc(1321), date:'2020-02-01',
      form:'Diamicron MR · 30 mg · tabletë me çlirim të modifikuar',
      indication:'Diabeti tip 2 te të rriturit kur ushqimi, lëvizja dhe barnat e mëparshme nuk mjaftojnë.',
      start:'30 mg, 1 herë në ditë me mëngjes. Rrite me 30 mg, zakonisht jo më shpejt se çdo 1 muaj.', max:'120 mg në ditë.',
      frequency:'1 herë në ditë me mëngjes. Tableta gëlltitet e plotë.', duration:long+' Rishikoje kur fillon insulina.',
      renal:'Dozë e njëjtë në dëmtim të lehtë ose mesatar, me kontroll më të shpeshtë. E kundërindikuar në dëmtim të rëndë.',
      hepatic:'E kundërindikuar në dëmtim të rëndë.',
      contra:'Diabeti tip 1, ketoacidoza, dëmtimi i rëndë i veshkave ose i mëlçisë, mikonazoli dhe gjidhënia.',
      interactions:'Mikonazoli është i kundërindikuar. Alkooli, flukonazoli, makrolidi (klaritromicinë) dhe NSAID e rrisin rrezikun për hipoglikemi. Kortikosteroidet e rrisin glukozën.',
      monitor:'Hipoglikemia, sidomos te të moshuarit dhe kur pacienti kapërcen vaktet. HbA1c dhe pesha.',
      pediatric:adult,
      example:{amount:'30 mg',schedule:'1 herë në ditë me mëngjes',note:'Formë me çlirim të modifikuar (MR). Jepe vetëm kur pacienti ha rregullisht.'}
    },
    A10BG03:{
      atc:'A10BG03', name:'Pioglitazon', source:'Pioglitazone 30 mg · SmPC UK §§4.1–4.5', url:smpc(101047), date:'2022-07-15',
      form:'Pioglitazone · 30 mg · tabletë',
      indication:'Diabeti tip 2 te të rriturit, si trajtim i linjës së dytë ose të tretë.',
      start:'15 mg ose 30 mg, 1 herë në ditë. Te të moshuarit fillo me dozën më të ulët.', max:'45 mg në ditë.',
      frequency:'1 herë në ditë, me ose pa ushqim.', duration:'Rishikoje pas 3–6 muajsh. Ndale kur nuk e ul HbA1c.',
      renal:'Pa ndryshim doze. Nuk përdoret në dializë.', hepatic:'I kundërindikuar në dëmtim të mëlçisë.',
      contra:'Insuficiencë kardiake tani ose më parë, dëmtim i mëlçisë, ketoacidozë, kancer i fshikëzës tani ose më parë, gjak në urinë pa shkak të sqaruar.',
      interactions:'Gemfibrozili e rrit dhe rifampicina e ul efektin. Me insulinë rritet rreziku për mbajtje të lëngjeve dhe insuficiencë kardiake.',
      monitor:'Pesha, edema dhe frymëmarrja. Enzimat e mëlçisë para fillimit dhe më pas. Rreziku për fraktura dhe gjaku në urinë.',
      pediatric:adult,
      example:{amount:'15 mg',schedule:'1 herë në ditë',note:'Mund të fillohet edhe me 30 mg. Kurrë në insuficiencë kardiake.'}
    },
    A10AE04:{
      atc:'A10AE04', name:'Insulinë glargine', source:'Semglee · SmPC UK §§4.1–4.5', url:smpc(100785), date:'2025-03-20',
      form:'Semglee · 100 njësi/mL · penë e parambushur 3 mL',
      indication:'Insulina e parë në diabetin tip 2 kur barnat e tjera nuk mjaftojnë.',
      start:'10 njësi në ditë, ose 0,1–0,2 njësi/kg në ditë. Kjo dozë vjen nga ADA 2026 dhe nga udhëzimi për rritjen e dozës. SmPC kërkon dozë individuale.',
      max:'Nuk ka maksimum universal në ditë. Rishiko planin kur doza rritet, por HbA1c nuk bie.',
      frequency:'1 herë në ditë, nën lëkurë, në të njëjtën orë.', duration:long,
      renal:'Nevoja për insulinë mund të ulet. Mat glukozën më shpesh.', hepatic:'Nevoja për insulinë mund të ulet. Mat glukozën më shpesh.',
      contra:'Mbindjeshmëri. Mos e përziej ose hollo. Mos e zëvendëso drejtpërdrejt me glarginë 300 njësi/mL.',
      interactions:'Kortikosteroidet e rrisin nevojën për insulinë. Beta-bllokuesit mund t’i fshehin shenjat e hipoglikemisë. Me glitazon rritet rreziku për insuficiencë kardiake.',
      monitor:'Glukoza në mëngjes, hipoglikemia dhe vendet e injektimit.', pediatric:'SmPC përfshin moshën ≥2 vjeç. Dozimi pediatrik kërkon protokoll të veçantë.',
      example:{amount:'10 njësi',schedule:'1 herë në ditë',note:'Semglee 100 njësi/mL, nën lëkurë, në të njëjtën orë. Pastaj rritet sipas glukozës në mëngjes.'}
    },
    A10AB05:{
      atc:'A10AB05', name:'Insulinë aspart', source:'NovoRapid FlexPen · SmPC UK §§4.1–4.5', url:smpc(7920), date:'2021-01-01',
      form:'NovoRapid FlexPen · 100 njësi/mL · penë e parambushur 3 mL',
      indication:'Insulinë para vaktit, kur insulina bazale nuk mjafton në diabetin tip 2.',
      start:'4 njësi ose 10% e dozës së insulinës bazale, para vaktit më të madh. Kjo dozë vjen nga ADA 2026. SmPC kërkon dozë individuale.',
      max:'Nuk ka maksimum universal në ditë.', frequency:'Nën lëkurë, menjëherë para vaktit.', duration:long,
      renal:'Nevoja për insulinë mund të ulet. Mat glukozën më shpesh.', hepatic:'Nevoja për insulinë mund të ulet. Mat glukozën më shpesh.',
      contra:'Mbindjeshmëri. Mos e injekto gjatë hipoglikemisë.',
      interactions:'Kortikosteroidet e rrisin nevojën për insulinë. Beta-bllokuesit mund t’i fshehin shenjat e hipoglikemisë.',
      monitor:'Glukoza para dhe pas vaktit, hipoglikemia dhe vendet e injektimit.', pediatric:'SmPC përfshin moshën ≥1 vjeç. Dozimi pediatrik kërkon protokoll të veçantë.',
      example:{amount:'4 njësi',schedule:'para vaktit më të madh',note:'NovoRapid 100 njësi/mL, nën lëkurë. Pacienti nuk ha? Nuk e merr dozën e atij vakti.'}
    }
  };
  const drugClass = (atc,eg,label,title,body,group) => ({atc,eg,label,title,body,group,url:meds[atc].url});
  const classes = {
    metformin:drugClass('A10BA02','metforminë','Biguanid','Metformina me çlirim të zgjatur','E ul prodhimin e glukozës në mëlçi dhe e përmirëson veprimin e insulinës. Vetë nuk shkakton hipoglikemi.','Metforminë. Forma e zgjatur (XR ose SR) tolerohet më mirë nga stomaku.'),
    sglt2:drugClass('A10BK03','empagliflozinë','SGLT2i','Frenues të SGLT2','E nxjerrin glukozën me urinë. Mbrojnë edhe zemrën dhe veshkat.','Empagliflozinë dhe dapagliflozinë.'),
    dpp4:drugClass('A10BH01','sitagliptinë','DPP-4i','Frenues të DPP-4','E shtojnë insulinën pas ushqimit. Vetë rrallë shkaktojnë hipoglikemi dhe nuk e ndryshojnë peshën.','Sitagliptinë, vildagliptinë dhe linagliptinë.'),
    glp1:drugClass('A10BJ06','Ozempic','GLP-1 RA','Agonistë të receptorit GLP-1','E shtojnë insulinën pas ushqimit, e ulin oreksin dhe peshën. Mbrojnë edhe zemrën.','Semaglutid (Ozempic), liraglutid dhe dulaglutid.'),
    tirze:drugClass('A10BX16','Mounjaro','GIP/GLP-1 RA','Agonist i dyfishtë GIP dhe GLP-1','E shton insulinën pas ushqimit dhe e ul shumë oreksin dhe peshën.','Tirzepatid (Mounjaro).'),
    sulf:drugClass('A10BB09','gliklazid','Sulfonilure','Barna që nxisin çlirimin e insulinës','E detyrojnë pankreasin të lëshojë insulinë, edhe kur pacienti nuk ka ngrënë. Prandaj mund të shkaktojnë hipoglikemi.','Gliklazid dhe glimepirid.'),
    pio:drugClass('A10BG03','pioglitazon','Glitazon','Tiazolidinedione','E përmirëson veprimin e insulinës në muskuj, yndyrë dhe mëlçi. Mund të mbajë lëngje dhe ta rrisë peshën.','Pioglitazon.'),
    basal:drugClass('A10AE04','Semglee','Insulinë bazale','Insulinë me veprim të gjatë','Glargina çlirohet ngadalë nga indi nënlëkuror. E ul glukozën gjatë natës dhe mes vakteve.','Glarginë (Semglee), degludek (Tresiba).'),
    bolus:drugClass('A10AB05','NovoRapid','Insulinë e shpejtë','Insulinë me veprim të shpejtë, para vaktit','Asparti përthithet shpejt dhe e mbulon rritjen e glukozës pas ushqimit.','Aspart (NovoRapid) dhe glulizinë (Apidra).')
  };
  function page(ref) {
    const chapter = pages.find(([last])=>Number(ref.split('.')[1])<=last);
    return chapter ? 'https://www.nice.org.uk/guidance/ng28/chapter/'+chapter[1]+'#ng28-'+ref.replaceAll('.','_') : null;
  }
  const term = (title,body,ref) => ({title,body,url:links[ref] || page(ref)});
  const terms = {
    hypo:term('Hipoglikemia','Djersitje, uri, dridhje ose konfuzion me glukozë nën 4 mmol/L. Ndodh sidomos me sulfonilure dhe me insulinë.','NHS · Hipoglikemia'),
    DKA:term('Ketoacidoza diabetike','Mungesa e insulinës grumbullon ketone. Shenjat: të vjella, dhimbje barku, frymëmarrje e thellë, erë frutash dhe përgjumje. Me SGLT2i glukoza mund të jetë pothuajse normale.','MHRA · Ketoacidoza me SGLT2'),
    HHS:term('Gjendja hiperosmolare hiperglikemike','Glukozë shumë e lartë (zakonisht ≥30 mmol/L), dehidrim i rëndë dhe osmolalitet ≥320 mOsm/kg, pa ketoacidozë të theksuar. Zhvillohet gjatë disa ditësh dhe ka vdekshmëri të lartë.','JBDS 2023 · HHS'),
    ketones:term('Ketonet në gjak','Te pacienti me SGLT2i maten në gjak, sepse matja në urinë është më pak e besueshme.','MHRA · Ketonet gjatë sëmundjes'),
    HbA1c:term('Hemoglobina e glikuar','Tregon mesataren e glukozës gjatë muajve të fundit. Nuk është e besueshme në hemoglobinopati, humbje gjaku, anemi të caktuara ose shtatzëni.','1.5.1'),
    ASCVD:term('Sëmundja kardiovaskulare aterosklerotike','Infarkti, angina e paqëndrueshme, insulti, TIA dhe sëmundja e arterieve periferike.','1.15.1'),
    eGFR:term('Filtrimi glomerular i vlerësuar','Tregon sa mirë punojnë veshkat. Prej tij varet doza e metforminës dhe e DPP-4i.','NG203 · 1.1.21'),
    ACR:term('Raporti albuminë/kreatininë','Matet në urinë, më së miri në mostrën e parë të mëngjesit. Zbulon herët dëmtimin e veshkave.','NG203 · 1.1.21'),
    frailty:term('Brishtësia','Pacient me pak forcë dhe rezervë, me rrezik për rrëzim, tension të ulët ose humbje të pavarësisë. Vlerësohet para barnave të reja.','1.11.2')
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

  section('triage','Urgjenca');
  add('triage','decision','A ka shenja urgjence?',
    'Mate glukozën tani.\nNën 4 mmol/L është {hypo|hipoglikemi}.\nVjell, merr frymë thellë, është konfuz ose shumë i dehidruar? Trajtoje si urgjencë.',
    'Dyshimi mjafton. Fillo lëngjet dhe merr gjakun menjëherë. Kur vetëdija është e ulur, mos jep asgjë nga goja.',
    'NHS · Hipoglikemia|NHS · Glukoza e lartë|JBDS 2023 · HHS',
    {'Hipoglikemi':'swallow','Shenja të rënda':'hospital','Asnjëra':'stage'});
  add('swallow','decision','A gëlltit pa rrezik?',
    'Shiko vetëdijen.\nNuk gëlltit pa rrezik? Mos jep asgjë nga goja.',
    'Në pavetëdije me frymëmarrje normale vendose në pozicion anësor të sigurisë.',
    'NHS · Hipoglikemia',{Po:'oral',Jo:'rescue'});
  add('hospital','urgent','Ketoacidozë ose gjendje hiperosmolare',
    'Të vjella, dhimbje barku dhe frymëmarrje e thellë: dyshim për {DKA|ketoacidozë}.\nGlukozë ≥30 mmol/L, dehidrim i rëndë dhe përgjumje: dyshim për {HHS|gjendje hiperosmolare}.\nMerr {sglt2|SGLT2i}? Mat {ketones|ketonet} edhe kur glukoza është pothuajse normale.\nFillo lëngjet dhe mat kaliumin para insulinës.',
    'Ndale SGLT2i. Mos e rifillo pas ketoacidozës, përveç kur gjendet dhe zgjidhet një shkak tjetër. Dozat e lëngjeve, insulinës dhe kaliumit janë te pjesa e urgjencës.',
    'NHS · Glukoza e lartë|Konsensusi 2024 · Ketoacidoza|MHRA · Ketoacidoza me SGLT2|MHRA · Ketonet gjatë sëmundjes|JBDS 2023 · HHS|SmPC · Empagliflozin');
  add('oral','therapy','Jep lëng frutash ose sheqer',
    'Jep p.sh. një gotë të vogël lëng frutash.\nMate glukozën pas 10–15 minutash.\nEnde nën 4 mmol/L? Përsërite.',
    'Kur glukoza është mbi 4 mmol/L, jep biskota ose vaktin e radhës. Merr sulfonilure? Hipoglikemia mund të zgjasë dhe të kthehet, prandaj vëzhgoje 24–48 orë.',
    'NHS · Hipoglikemia|JBDS 2023 · Hipoglikemia|SmPC · Diamicron MR',{'Pastaj':'lows'});
  add('rescue','urgent','Jep glukozë në venë',
    'Mos jep asgjë nga goja.\nJep glukozë 20%, 100 ml në venë për 15 minuta.\nNuk ka venë? Jep glukagon 1 mg në muskul.\nMate prapë pas 10 minutash.',
    'Në vend të saj mund të japësh glukozë 10%, 200 ml. Ende nën 4 mmol/L? Përsërite. Hipoglikemia nga sulfonilureja mund të kërkojë glukozë për disa ditë.',
    'JBDS 2023 · Hipoglikemia|NHS · Hipoglikemia|SmPC · GlucaGen|SmPC · Diamicron MR');

  section('stage','Diagnoza');
  add('stage','decision','Diabet i ri apo i njohur?',
    'Etje, urinim i shpeshtë, lodhje ose shikim i turbullt?\nMat {HbA1c} ose glukozën agjërueshëm.',
    'Jo çdo pacient ka simptoma. Mendo për diabet edhe kur ka mbipeshë, tension të lartë ose diabet në familje.',
    'NHS · Diabeti tip 2|ADA 2026 · Kreu 2',{'Dyshim i ri':'test','Tip 2 i njohur':'response'});
  add('test','decision','A ka simptoma të diabetit?',
    'Është diabet kur del një nga këto:\n• {HbA1c} ≥48 mmol/mol (6,5%)\n• glukoza agjërueshëm ≥7 mmol/L\n• glukoza në çdo kohë ≥11,1 mmol/L, me simptoma\nMe simptoma mjafton një rezultat.',
    'E vërteton edhe glukoza ≥11,1 mmol/L dy orë pas testit me 75 g glukozë. Mos u mbështet te HbA1c në shtatzëni, pas humbjes së gjakut, në hemoglobinopati ose në anemi të caktuara.',
    'ADA 2026 · Kreu 2|1.5.3',{Po:'type',Jo:'repeat'});
  add('repeat','action','Përsërite analizën',
    'Pa simptoma duhen dy rezultate mbi kufi.\nPërsërite të njëjtën analizë ose bëj një tjetër.',
    'Mund t’i bësh edhe në të njëjtën ditë: HbA1c dhe glukozën agjërueshëm. Kur vetëm njëra është mbi kufi, përsërite pikërisht atë.',
    'ADA 2026 · Kreu 2',{'Konfirmohet':'type'});
  add('type','decision','A mund të jetë tip 1?',
    'Mendo për tip 1 kur ka:\n• rënie të shpejtë në peshë\n• {ketones|ketone}\n• moshë nën 50 vjeç ose BMI nën 25 kg/m²\n• sëmundje autoimune te pacienti ose në familje',
    'Mosha dhe pesha vetë nuk e vërtetojnë dhe nuk e përjashtojnë tipin 1. Rishiko diagnozën edhe më vonë, kur barnat nuk veprojnë siç pritet.',
    'NG17 · 1.1.1|NG17 · 1.1.2|1.22.3',{Po:'type1',Jo:'plan'});
  add('type1','urgent','Fillo insulinën sot',
    'Mat {ketones|ketonet} dhe përjashto {DKA|ketoacidozën}.\nFillo insulinën po sot, si në diabetin tip 1.\nMos jep SGLT2i.',
    'Insulina nuk pret rezultatin e autoantitrupave. Shih udhëzuesin e diabetit tip 1.',
    'NHS · Diabeti tip 1|NG17 · 1.1.1|SmPC · Empagliflozin');
  add('plan','action','Bëji këto që në diagnozë',
    'Këshillo ushqim me shumë fibra, më shumë lëvizje dhe ulje të peshës.\nKontrollo sytë dhe këmbët.\nMat {eGFR} dhe {ACR} për veshkat.',
    'Ofro edukim për pacientin dhe familjen. Pyet për infarkt, insult, insuficiencë kardiake dhe sëmundje të veshkave, sepse prej tyre varen barnat e para.',
    '1.2.1|1.3.3|1.3.5|1.11.1|1.43.1|NG19 · 1.3.3|NG203 · 1.1.21',{'Trajtimi':'other'});

  section('other','Barnat e para');
  add('other','decision','A ka edhe sëmundje tjetër?',
    'Pyet për infarkt, insult, obezitet dhe sëmundje të veshkave.\nU shfaq diabeti para moshës 40 vjeç?\nA është pacienti i moshuar dhe {frailty|i dobët}?',
    'Me insuficiencë kardiake ndiq të njëjtat hapa si pa sëmundje tjetër, por pa glitazon.',
    '1.11.1|1.11.2|1.14.1|1.16.1|1.26.1',
    {'Asnjëra':'first','Infarkt ose insult':'heart','Nën 40 vjeç ose obezitet':'weight','Veshka të dobëta':'kidney','I moshuar dhe i dobët':'frail'});
  add('first','therapy','Fillo me metforminë',
    'Jep {metformin|metforminë XR} 500 mg me darkën.\nRrite me 500 mg çdo 10–15 ditë, deri në 2000 mg në ditë.\neGFR nën 30? Mos e jep.',
    'Forma XR çlirohet ngadalë dhe zgjidhet edhe kur forma e zakonshme nuk tolerohet. eGFR 30–44: maksimumi 1000 mg në ditë. Kur metformina nuk tolerohet ose është e kundërindikuar, jep vetëm SGLT2i.',
    '1.13.1|1.13.2|1.20.2|1.23.1|SmPC · Glucophage SR',{'Doza që toleron':'second'});
  add('second','therapy','Shto SGLT2i (empagliflozinë)',
    'Jep {sglt2|SGLT2i} 10 mg, 1 herë në ditë.\nMos prit HbA1c, sepse ky bar mbron edhe zemrën dhe veshkat.\nKontrollo së pari rrezikun për {DKA|ketoacidozë}.',
    'Rreziku është më i lartë kur ka pasur ketoacidozë, është i sëmurë, i dehidruar ose ha shumë pak karbohidrate. Rregulloji këto para fillimit. Ndërprite për operacion të madh dhe gjatë sëmundjes së rëndë. eGFR nën 20: mos e fillo.',
    '1.13.1|1.20.2|1.21.1|1.21.2|1.21.3|1.24.2|SmPC · Empagliflozin|MHRA · Ketonet gjatë sëmundjes',{'Kontrolli':'response'});

  section('heart','Me sëmundje tjetër');
  add('heart','therapy','Infarkt ose insult: shto GLP-1 RA (Ozempic)',
    'Jep metforminë, pastaj {sglt2|SGLT2i}, pastaj {glp1|GLP-1 RA}.\nGLP-1 RA fillohet me 0,25 mg në javë për 4 javë, pastaj 0,5 mg.\nPas edhe 4 javësh mund të rritet në 1 mg.',
    'Vlen për çdo {ASCVD|sëmundje aterosklerotike}. Nëse ajo shfaqet më vonë, shto GLP-1 RA atëherë. Nuk mjafton për glukozën? Shto sulfonilure, glitazon ose insulinë.',
    '1.15.1|1.15.2|1.20.2|1.27.1|1.27.2|SmPC · Ozempic',{'Kontrolli':'response'});
  add('weight','therapy','Nën 40 vjeç ose obezitet: shqyrto injeksion javor',
    'Fillo me metforminë dhe {sglt2|SGLT2i}.\nDiabeti u shfaq para moshës 40 vjeç? Shqyrto që në fillim {glp1|GLP-1 RA} ose {tirze|GIP/GLP-1 RA}.\nKa obezitet? Shqyrtoji pas 3 muajsh, kur HbA1c nuk është në synim.',
    'GIP/GLP-1 RA fillohet me 2,5 mg në javë për 4 javë, pastaj 5 mg. Mos i jep bashkë me DPP-4i. Ndali kur BMI bie nën 18,5 kg/m², ose kur nuk e ulin HbA1c dhe nuk jepen për zemrën.',
    '1.16.1|1.17.1|1.20.2|1.24.3|1.24.4|1.24.6|1.28.1|1.29.2|SmPC · Ozempic|SmPC · Mounjaro',{'Kontrolli':'response'});
  add('kidney','caution','Veshka të dobëta: doza sipas eGFR',
    'eGFR 30–44: {metformin|metforminë} deri në 1000 mg në ditë dhe {sglt2|SGLT2i} 10 mg.\neGFR 20–29: pa metforminë. Jep SGLT2i 10 mg dhe {dpp4|DPP-4i} 25 mg.\neGFR nën 20: shqyrto DPP-4i 25 mg.',
    'Nuk mjafton? Shqyrto glitazon ose insulinë. Sulfonilureja shqyrtohet vetëm me eGFR ≥30, me matje më të shpeshta. Me eGFR nën 45 SGLT2i e ul më pak glukozën, por vazhdon për zemrën dhe veshkat.',
    '1.18.1|1.18.2|1.18.3|1.18.4|1.24.2|1.30.1|SmPC · Glucophage SR|SmPC · Empagliflozin|SmPC · Januvia|SmPC · Diamicron MR',{'Kontrolli':'response'});
  add('frail','caution','I moshuar dhe i dobët: fillo me pak',
    'Fillo me {metformin|metforminë}.\nShto {sglt2|SGLT2i} vetëm kur nuk ka rrezik për dehidrim ose tension të ulët.\nZgjidh synim më të butë për {HbA1c}.',
    'Kur metformina nuk mundet dhe ka rrezik për dehidrim, shqyrto DPP-4i. Sulfonilureja dhe insulina e rrisin rrezikun për hipoglikemi dhe rrëzim. Mbaje numrin e barnave sa më të vogël.',
    '1.5.9|1.19.1|1.19.2|1.19.3|1.31.1|1.31.2',{'Kontrolli':'response'});

  section('response','Kontrolli i HbA1c');
  add('response','decision','A funksionon trajtimi?',
    'Mat {HbA1c} çdo 3–6 muaj.\nSynimi është 48 mmol/mol (6,5%).\nMerr sulfonilure ose insulinë? Synimi është 53 mmol/mol (7%).',
    'Trajtimi forcohet kur HbA1c arrin 58 mmol/mol (7,5%) ose më shumë. Te i moshuari, i dobëti ose ai që rrezikon hipoglikemi, synimi mund të jetë më i butë.',
    '1.5.1|1.5.5|1.5.7|1.5.8|1.5.9',{'Në synim':'stable','Jashtë synimit':'check','Hipoglikemi':'lows'});
  add('stable','action','Vazhdo njësoj',
    'Vazhdo barnat që e kanë ulur {HbA1c}.\nMate prapë pas 6 muajsh.',
    'SGLT2i vazhdon për zemrën dhe veshkat edhe kur nuk e ul mjaftueshëm HbA1c.',
    '1.5.1|1.24.1|1.24.2',{'Ndjekja':'annual'});
  add('check','caution','Kontrollo para se të shtosh bar',
    'A i merr barnat rregullisht dhe në dozën e duhur?\nA ka efekte anësore?\nSi ushqehet dhe sa lëviz?',
    'Metformina e zakonshme i prish stomakun? Kaloje në formën XR. Barnat nuk veprojnë siç pritet? Mendo edhe për diabetin tip 1.',
    '1.5.8|1.22.2|1.22.3|1.23.1',{'Ende jashtë synimit':'add'});
  add('lows','caution','Ule sulfonilurenë ose insulinën',
    '{hypo|Hipoglikemia} vjen zakonisht nga sulfonilureja ose nga insulina.\nUle dozën e tyre.\nPyet a kapërcen vakte.',
    'Insulinën bazale ule 2–4 njësi ose 10%. Kur hipoglikemia përsëritet, zgjidh bar që vetë rrallë e shkakton, p.sh. DPP-4i.',
    '1.24.5|1.31.2|NHS · Hipoglikemia|SmPC · Diamicron MR|SmPC · Januvia|Rritja e dozës së insulinës',{'Stabilizohet':'annual'});

  section('add','Kur nuk mjafton');
  add('add','therapy','Shto DPP-4i (sitagliptinë)',
    'Jep {dpp4|DPP-4i} 100 mg, 1 herë në ditë.\neGFR 30–44: 50 mg. eGFR nën 30: 25 mg.\nMerr {glp1|GLP-1 RA} ose {tirze|GIP/GLP-1 RA}? Mos e jep.',
    'Me GLP-1 RA ose GIP/GLP-1 RA kalo direkt te sulfonilureja, glitazoni ose insulina. Dhimbja e fortë dhe e vazhdueshme e barkut kërkon ndalje dhe vlerësim për pankreatit.',
    '1.24.6|1.25.1|1.26.1|1.28.3|1.29.4|SmPC · Januvia',{'Funksionon':'stable','Nuk funksionon':'add2'});
  add('add2','therapy','Shto sulfonilure (gliklazid) ose glitazon (pioglitazon)',
    'Jep {sulf|sulfonilure} (gliklazid MR) 30 mg me mëngjes, ose {pio|glitazon} 15 mg, 1 herë në ditë.\nSulfonilureja mund të shkaktojë {hypo|hipoglikemi}.\nGlitazoni nuk jepet në insuficiencë kardiake.',
    'Sulfonilureja rritet me 30 mg, zakonisht pas 1 muaji, deri në 120 mg në ditë. Glitazoni rritet deri në 45 mg në ditë dhe rishikohet pas 3–6 muajsh. Nuk jepet as në sëmundje të mëlçisë ose në kancer të fshikëzës. DPP-4i nuk ka ndihmuar? Rishiko a duhet të vazhdojë.',
    '1.22.2|1.25.1|1.26.1|1.27.2|SmPC · Diamicron MR|SmPC · Pioglitazone',{'Funksionon':'stable','Nuk funksionon':'insulin'});
  add('insulin','therapy','Fillo insulinë bazale (Semglee)',
    'Jep {basal|insulinë bazale} 10 njësi, 1 herë në ditë, gjithmonë në të njëjtën orë.\nVazhdo metforminën.\nNdale barnat që jepeshin vetëm për glukozën, p.sh. sulfonilurenë.',
    'SGLT2i mund të vazhdojë për zemrën dhe veshkat. HbA1c është ≥75 mmol/mol (9%)? Shqyrto që në fillim insulinë bazale bashkë me insulinë të shpejtë, ose përzierje (NovoMix 30). Mësoja pacientit injektimin, matjen e glukozës dhe trajtimin e hipoglikemisë.',
    '1.32.1|1.32.2|1.33.1|1.33.2|ADA 2026 · Kreu 9|Rritja e dozës së insulinës|SmPC · Semglee',{'Pastaj':'titrate'});
  add('titrate','decision','Rrite dozën ngadalë',
    'Mat glukozën çdo mëngjes, para ngrënies.\nRrite dozën me 2 njësi, 1–2 herë në javë, derisa glukoza të jetë 4,4–7,2 mmol/L.\nBie nën 4 mmol/L? Ule dozën 2–4 njësi.',
    'Mund të rritet edhe me 4 njësi, kur glukoza është shumë mbi synim. Doza rritet, por HbA1c nuk bie? Mos e rrit pa fund. Shiko glukozën pas vakteve.',
    'Rritja e dozës së insulinës|ADA 2026 · Kreu 9|1.35.1',{'HbA1c në synim':'annual','HbA1c jashtë synimit':'mealtime'});
  add('mealtime','therapy','Shto insulinë të shpejtë (NovoRapid)',
    'Jep {bolus|insulinë të shpejtë} 4 njësi para vaktit më të madh.\nNuk ha? Nuk e merr dozën e atij vakti.\nInsulinën bazale e merr gjithmonë.',
    'Fillimi mund të jetë edhe 10% e dozës së insulinës bazale. Pastaj shto para vakteve të tjera, sipas matjeve. Mundësi tjetër është përzierja (NovoMix 30).',
    '1.33.2|1.34.2|1.35.1|ADA 2026 · Kreu 9|SmPC · NovoRapid',{'Ndjekja':'annual'});

  section('annual','Kontrolli vjetor');
  add('annual','decision','Kontrollo një herë në vit',
    'Kontrollo sytë dhe këmbët.\nMat {eGFR}, {ACR}, tensionin dhe lipidet.\nPyet për dhëmbët dhe për jetën seksuale.',
    'Vitamina B12 matet kur ka anemi, neuropati ose rrezik për mungesë, sidomos me metforminë prej kohësh. Përsërit edukimin çdo vit.',
    '1.2.1|1.37.1|1.42.1|1.43.2|NG19 · 1.3.3|NG203 · 1.1.21|NG136 · Tensioni|NG238 · 1.6.7|SmPC · Glucophage SR',
    {'Humbje e papritur e shikimit':'vision','Problem i këmbës':'foot','Asnjëra':'protect'});
  add('vision','urgent','Humbje e papritur e shikimit',
    'Mat shikimin në secilin sy.\nKontrollo bebëzat dhe fundusin menjëherë.',
    'Kërko enë të reja në iris, hemorragji para retinës ose në trupin qelqor dhe shkëputje të retinës. Okulisti e trajton po atë ditë me laser, injeksion në sy ose vitrektomi.',
    '1.43.3|NG242 · Retinopatia');
  add('foot','caution','Plagë në këmbë',
    'Kontrollo pulset, ndjeshmërinë dhe sa e thellë është plaga.\nMerr mostër nga baza e saj.\nFillo antibiotikun dhe hiqe peshën nga plaga.',
    'Ulçerë me ethe ose sepsë, ishemi, infeksion i thellë apo gangrenë: fillo antibiotikun në venë dhe thirr kirurgun po atë ditë. Për problemet e tjera aktive NICE kërkon ekipin e këmbës diabetike brenda 1 dite pune.',
    'NG19 · 1.4.1|NG19 · 1.4.2|NG19 · 1.6');
  add('protect','end','Mbroje zemrën dhe veshkat',
    'Sëmundje e veshkave me {ACR} ≥3 mg/mmol? Jep ARB ose ACEi.\nRreziku kardiovaskular QRISK3 është ≥10%? Ofro statinë (atorvastatinë) 20 mg.\nPa sëmundje të zemrës ose enëve, mos jep antiagregant (aspirinë).',
    'ARB ose ACEi rritet deri te doza më e lartë që toleron pacienti. Mos i jep të dyja bashkë. Vazhdo me vizitën e radhës dhe me HbA1c.',
    'NG203 · 1.6.7|NG203 · 1.6.12|NG238 · 1.6.7|1.45.1');

  // Two columns of one flowchart. A box names the steps of the graph it stands for.
  const still = {type:'ask',title:'A është HbA1c në synim?',say:'Mate pas 3–6 muajsh.',nodes:['response'],down:'Jo',side:[{when:'Po',type:'ok',title:'Vazhdo njësoj',nodes:['stable']}]};
  const flow = [
    {id:'diagnosis',title:'Diagnoza',steps:[
      {type:'start',title:'Dyshim për diabet tip 2'},
      {type:'ask',title:'A ka shenja urgjence?',say:'Glukozë nën 4, të vjella, frymëmarrje e thellë, konfuzion ose dehidrim i rëndë.',nodes:['triage'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Trajto urgjencën tani',say:'Hipoglikemi, ketoacidozë ose gjendje hiperosmolare.',nodes:['swallow','rescue','oral','hospital'],go:'acute'}]},
      {type:'ask',title:'A është HbA1c 6,5% ose më shumë?',say:'Ose glukoza agjërueshëm 7 mmol/L ose më shumë. Pa simptoma duhen dy rezultate.',nodes:['stage','test','repeat'],down:'Po',
        side:[{when:'Jo',type:'ok',title:'Nuk është diabet',say:'HbA1c 5,7–6,4% është prediabet. Mate prapë çdo vit.',nodes:['test'],
          more:[
            ['Prediabet','HbA1c është 5,7–6,4% (39–47 mmol/mol).\nKëshillo ushqimin, lëvizjen dhe uljen e peshës. Mate prapë çdo vit.'],
            ['Normale','HbA1c është nën 5,7%. Mate prapë pas 3 vjetësh, ose më herët kur ka rrezik.'],
            ['Mos u mbështet te HbA1c','Në shtatzëni, pas humbjes së gjakut, në hemoglobinopati ose në anemi të caktuara. Mat glukozën.']]}]},
      {type:'ask',title:'A mund të jetë tip 1?',say:'Ka ketone ose bie shpejt në peshë, sidomos nën 50 vjeç ose me BMI nën 25.',nodes:['type'],down:'Jo',
        side:[{when:'Po',type:'red',title:'Fillo insulinën sot',say:'Mat ketonet. Mos jep SGLT2i.',nodes:['type1'],guide:['Hap udhëzuesin e tipit 1','E10']}]},
      {type:'do',title:'Kontrollo sytë, këmbët dhe veshkat',say:'Bëje që në diagnozë. Këshillo ushqimin, lëvizjen dhe uljen e peshës.',nodes:['plan']},
      {type:'ask',title:'A ka edhe sëmundje tjetër?',say:'Kjo e ndryshon zgjedhjen e barit.',nodes:['other'],down:'Jo',
        side:[
          {when:'Po',type:'med',title:'Infarkt ose insult',say:'Metforminë + SGLT2i + GLP-1 RA 0,25 mg në javë.',nodes:['heart'],open:'ascvd'},
          {when:'Po',type:'med',title:'Nën 40 vjeç ose obezitet',say:'Shqyrto edhe GLP-1 RA 0,25 mg ose GIP/GLP-1 RA 2,5 mg në javë.',nodes:['weight'],open:'young'},
          {when:'Po',type:'med',title:'Veshka të dobëta',say:'Doza varet nga eGFR. Nën 30: pa metforminë.',nodes:['kidney'],open:'renal'},
          {when:'Po',type:'med',title:'I moshuar dhe i dobët',say:'Fillo vetëm me metforminë. Synimi është më i butë.',nodes:['frail'],open:'older'}]}
    ]},
    {id:'treatment',title:'Barnat hap pas hapi',steps:[
      {type:'med',step:true,title:'Fillo me metforminë',give:[['metformin']],nodes:['first'],
        say:'Rrite me 500 mg çdo 10–15 ditë, deri në 2000 mg në ditë.',
        more:[
          ['Kujt i jepet','Çdo të rrituri me diabet tip 2 dhe eGFR ≥30, që në diagnozë, bashkë me ushqimin dhe lëvizjen.'],
          ['Sa jepet','• javët e para: 500 mg, 1 herë në ditë, me darkën\n• rrite me 500 mg çdo 10–15 ditë\n• synimi: 2000 mg në ditë, ose doza më e lartë që toleron\n• 2000 mg, 1 herë në ditë nuk mjafton? Jep 1000 mg, 2 herë në ditë\nTableta XR gëlltitet e plotë.'],
          ['Pse XR','Çlirohet ngadalë. Kur forma e zakonshme prish stomakun, kalo në XR.\nMerr metforminë të zakonshme dhe e toleron? Mund ta vazhdojë.'],
          ['Kur nuk jepet','eGFR nën 30, dehidrim, infeksion i rëndë, insuficiencë e mëlçisë, insuficiencë kardiake akute ose alkoolizëm.'],
          ['Çka kontrollohet','{eGFR} para fillimit dhe të paktën 1 herë në vit.\nVitamina B12 kur ka anemi ose neuropati.']],
        side:[{type:'care',title:'Nuk e toleron?',say:'Kalo në formën XR. As ajo? Jep vetëm SGLT2i.',nodes:['first'],
          more:[
            ['I prish stomakun?','Kalo nga forma e zakonshme në XR. Jepe me ushqim dhe rrite ngadalë.'],
            ['Nuk e toleron as XR, ose eGFR është nën 30?','Jep vetëm SGLT2i 10 mg, 1 herë në ditë. Kontrollo së pari rrezikun për ketoacidozë.']]}]},
      {type:'med',step:true,title:'Shto SGLT2i (empagliflozinë)',give:[['metformin','sglt2']],added:'sglt2',nodes:['second'],
        say:'Mos e prit HbA1c. Ky bar mbron edhe zemrën dhe veshkat.',
        more:[
          ['Kur','Sapo metformina të arrijë dozën më të lartë që toleron pacienti.\nNuk varet nga rezultati i HbA1c.'],
          ['Sa jepet','10 mg, 1 herë në ditë, me ose pa ushqim.\nMund të rritet në 25 mg vetëm kur eGFR është ≥60 dhe duhet ulje më e madhe e glukozës.'],
          ['Kontrollo para fillimit','A ka rrezik për {DKA|ketoacidozë}?\n• ka pasur ketoacidozë më parë\n• është i sëmurë ose i dehidruar\n• ha shumë pak karbohidrate'],
          ['Mësoja pacientit','Ndale barin kur vjell ose nuk ha dhe nuk pi.\nVjell, ka dhimbje barku ose merr frymë thellë? Të vijë menjëherë për matje të ketoneve, edhe kur glukoza është normale.\nMbaj higjienë, sepse infeksionet gjenitale janë më të shpeshta.'],
          ['Kur nuk fillohet','eGFR nën 20 ose diabet tip 1.'],
          ['Bari tjetër i të njëjtit grup','SGLT2i (dapagliflozinë).']]},
      {...still,say:'Mate pas 3–6 muajsh. Synimi është 6,5%. Me sulfonilure ose insulinë është 7%.'},
      {type:'med',step:true,title:'Shto DPP-4i (sitagliptinë)',give:[['metformin','sglt2','dpp4']],added:'dpp4',nodes:['check','add'],
        say:'Shiko së pari a i merr barnat rregullisht. Merr GLP-1 RA ose GIP/GLP-1 RA? Kalo te hapi 4.',
        more:[
          ['Kur','HbA1c është jashtë synimit edhe me metforminë dhe SGLT2i.\nNICE e forcon trajtimin kur HbA1c arrin 58 mmol/mol (7,5%) ose më shumë.'],
          ['Sa jepet','• eGFR ≥45: 100 mg, 1 herë në ditë\n• eGFR 30–44: 50 mg, 1 herë në ditë\n• eGFR nën 30: 25 mg, 1 herë në ditë'],
          ['Pse ky bar','Vetë rrallë shkakton hipoglikemi dhe nuk e rrit peshën.'],
          ['Kur nuk jepet','Bashkë me GLP-1 RA ose GIP/GLP-1 RA.\nDhimbje e fortë dhe e vazhdueshme barku? Ndale dhe mendo për pankreatit.'],
          ['Pacienti ka obezitet ose diabeti filloi para 40 vjeç?','Shqyrto së pari GLP-1 RA ose GIP/GLP-1 RA në vend të DPP-4i.']]},
      still,
      {type:'med',step:true,title:'Shto një nga këto',give:[['sulf','pio']],either:true,nodes:['add2'],
        say:'Glitazoni nuk jepet kurrë në insuficiencë kardiake.',
        more:[
          ['Cilin zgjedh?','• {sulf|Sulfonilure}: kur pacienti ha rregullisht dhe nuk rrezikon hipoglikemi\n• {pio|Glitazon}: kur hipoglikemia është problem dhe zemra, mëlçia e fshikëza janë në rregull'],
          ['Sulfonilureja (gliklazid MR)','30 mg me mëngjes. Rrite me 30 mg, zakonisht pas 1 muaji, deri në 120 mg në ditë.\nMos e jep me mikonazol.'],
          ['Glitazoni','15 mg ose 30 mg, 1 herë në ditë, deri në 45 mg.\nRishikoje pas 3–6 muajsh dhe ndale kur nuk e ul HbA1c.\nMund të shkaktojë edemë, shtim në peshë dhe fraktura.'],
          ['HbA1c është shumë e lartë?','Mund të kalosh direkt te insulina.'],
          ['Synimi','Me sulfonilure synimi i HbA1c është 53 mmol/mol (7%).']],
        side:[{type:'care',title:'Ka hipoglikemi?',say:'Ule sulfonilurenë ose insulinën.',nodes:['lows']}]},
      {...still,say:'Mate pas 3–6 muajsh. Me sulfonilure synimi është 7%.'},
      {type:'med',step:true,title:'Fillo insulinë bazale (Semglee)',give:[['metformin','basal']],added:'basal',nodes:['insulin','titrate'],
        say:'Rrite me 2 njësi, 1–2 herë në javë, derisa glukoza në mëngjes të jetë 4,4–7,2 mmol/L.\nNdalen sulfonilureja, DPP-4i dhe glitazoni.',
        more:[
          ['Kur','HbA1c mbetet jashtë synimit edhe me barnat e tjera, ose ato nuk mund të jepen.'],
          ['Sa jepet','10 njësi, 1 herë në ditë, ose 0,1–0,2 njësi për kilogram.\nShih shembullin për 80 kg, më poshtë.'],
          ['Çka vazhdon dhe çka ndalet','• {metformin|metformina} vazhdon\n• {sglt2|SGLT2i} mund të vazhdojë për zemrën dhe veshkat\n• ndalen {sulf|sulfonilureja}, {dpp4|DPP-4i} dhe {pio|glitazoni}, kur jepeshin vetëm për glukozën'],
          ['HbA1c ≥75 mmol/mol (9%)?','Shqyrto që në fillim insulinë bazale bashkë me insulinë të shpejtë, ose përzierje (NovoMix 30).'],
          ['Mësoja pacientit','Si injektohet, si matet glukoza, si rritet doza dhe si trajtohet hipoglikemia.']]},
      {...still,say:'Mate pas 3–6 muajsh. Me insulinë synimi është 7%.'},
      {type:'med',step:true,title:'Shto insulinë të shpejtë (NovoRapid)',give:[['bolus']],nodes:['mealtime'],open:'bolusStart',
        say:'Kur glukoza në mëngjes është mirë, por HbA1c mbetet e lartë. Nuk ha? Nuk e merr atë dozë.'},
      {type:'end',title:'Kontrollo një herë në vit',say:'Sytë, këmbët, veshkat, tensionin dhe lipidet.',nodes:['annual','protect'],
        side:[{type:'red',title:'Humbje e papritur e shikimit',say:'Shiko fundusin tani. Okulisti e trajton sot.',nodes:['vision'],item:'eye'},
          {type:'red',title:'Plagë në këmbë',say:'Merr mostër, fillo antibiotikun dhe hiqe peshën nga plaga.',nodes:['foot'],item:'foot'}]}
    ]}
  ];

  // Other diseases first, then one fixed example of an insulin start. Short rows, the full text opens on a click.
  const dosing = {
    first:'cases',
    list:['hf','sickDay','together'],
    cases:{title:'Kur pacienti ka edhe diçka tjetër',items:[
      {id:'ascvd',title:'Ka pasur infarkt ose insult',eg:'GLP-1 RA (Ozempic)',short:'Metforminë + SGLT2i + GLP-1 RA, që në fillim.',
        more:[
          ['Kujt i jepet','Kujt ka {ASCVD|sëmundje aterosklerotike}: infarkt, anginë të paqëndrueshme, insult, TIA ose sëmundje të arterieve periferike.\nJepet për zemrën, edhe kur HbA1c është në synim.'],
          ['Si fillohet','Një bar njëherësh:\n• {metformin|metforminë}, deri te doza që toleron\n• {sglt2|SGLT2i} 10 mg, 1 herë në ditë\n• {glp1|GLP-1 RA}'],
          ['Doza e GLP-1 RA','• 4 javët e para: 0,25 mg, 1 herë në javë\n• pastaj: 0,5 mg, 1 herë në javë\n• pas të paktën 4 javësh: 1 mg, 1 herë në javë, nëse duhet\nInjektohet nën lëkurë, në të njëjtën ditë të javës.'],
          ['Nuk mjafton?','Shto {sulf|sulfonilure}, {pio|glitazon} ose {basal|insulinë bazale}.\nMos shto {dpp4|DPP-4i}.'],
          ['Kujdes','Me sulfonilure ose insulinë shqyrto uljen e dozës së tyre.\nTe retinopatia kontrollo sytë para se ta ulësh shpejt glukozën.']],
        refs:['1.15.1','1.15.2','1.20.2','1.24.6','1.27.1','1.27.2','SmPC · Ozempic']},
      {id:'young',title:'Nën 40 vjeç ose me obezitet',eg:'GLP-1 RA ose GIP/GLP-1 RA',short:'Shqyrto injeksion javor pas dy barnave të para.',
        more:[
          ['Kur','• Diabeti u shfaq para moshës 40 vjeç: shqyrtoje që në fillim\n• Obezitet: pas të paktën 3 muajsh me metforminë dhe SGLT2i, kur HbA1c nuk është në synim'],
          ['Cilin?','• {glp1|GLP-1 RA}: kur do të mbrosh edhe zemrën dhe veshkat\n• {tirze|GIP/GLP-1 RA}: kur qëllimi është glukoza'],
          ['Doza e GLP-1 RA','• 4 javët e para: 0,25 mg, 1 herë në javë\n• pastaj: 0,5 mg, 1 herë në javë\n• nëse duhet, 1 mg, 1 herë në javë, pas të paktën 4 javësh'],
          ['Doza e GIP/GLP-1 RA','• 4 javët e para: 2,5 mg, 1 herë në javë\n• pastaj: 5 mg, 1 herë në javë\n• nëse duhet, rrite me 2,5 mg, jo më shpejt se çdo 4 javë, deri në 15 mg'],
          ['Kur ndalet','Kur BMI bie nën 18,5 kg/m².\nEdhe kur nuk e ul HbA1c dhe nuk jepet për zemrën.'],
          ['Kujdes','Mos e jep bashkë me DPP-4i.\nMe GIP/GLP-1 RA kontraceptivët oralë mund të mos mjaftojnë: shto metodë barrierë për 4 javë pas fillimit dhe pas çdo rritjeje.']],
        refs:['1.16.1','1.17.1','1.24.3','1.24.4','1.24.6','1.28.1','1.29.2','SmPC · Ozempic','SmPC · Mounjaro']},
      {id:'renal',title:'Veshkat janë të dobëta',short:'Zgjidh dozën sipas eGFR. Nën 30: pa metforminë.',
        more:[
          ['eGFR 45–59','• metforminë deri në 2000 mg në ditë, me kontroll më të shpeshtë\n• SGLT2i 10 mg\n• DPP-4i 100 mg, kur duhet'],
          ['eGFR 30–44','• metforminë deri në 1000 mg në ditë\n• SGLT2i 10 mg\n• DPP-4i 50 mg, kur duhet'],
          ['eGFR 20–29','• metforminën ndale\n• SGLT2i 10 mg\n• DPP-4i 25 mg'],
          ['eGFR nën 20','• mos fillo SGLT2i\n• shqyrto DPP-4i 25 mg'],
          ['Nuk mjafton?','Shqyrto glitazon ose insulinë.\nSulfonilureja shqyrtohet vetëm me eGFR ≥30.'],
          ['Pse SGLT2i?','Me eGFR nën 45 e ul më pak glukozën.\nJepet sepse mbron veshkat dhe zemrën.']],
        refs:['1.18.1','1.18.2','1.18.3','1.18.4','1.30.1','SmPC · Glucophage SR','SmPC · Empagliflozin','SmPC · Januvia','SmPC · Diamicron MR']},
      {id:'hf',title:'Ka insuficiencë kardiake',short:'Metforminë + SGLT2i, por kurrë glitazon.',
        more:[
          ['Çka jepet','{metformin|Metforminë}, pastaj {sglt2|SGLT2i} 10 mg, 1 herë në ditë.\nNë insuficiencë kardiake akute ose të paqëndrueshme metformina nuk jepet.'],
          ['Nuk mjafton?','Shto {dpp4|DPP-4i}. Pastaj {sulf|sulfonilure} ose {basal|insulinë bazale}.'],
          ['Çka nuk jepet','{pio|Glitazoni}, sepse mban lëngje dhe e përkeqëson insuficiencën kardiake.']],
        refs:['1.14.1','1.14.2','1.26.1','SmPC · Glucophage SR','SmPC · Pioglitazone']},
      {id:'older',title:'Është i moshuar dhe i dobët',eg:'metforminë',short:'Sa më pak barna dhe synim më i butë.',
        more:[
          ['Çka jepet','{metformin|Metforminë}.\n{sglt2|SGLT2i} vetëm kur nuk ka rrezik për dehidrim ose tension të ulët.'],
          ['Metformina nuk mundet?','• pa rrezik për dehidrim: shqyrto vetëm {sglt2|SGLT2i}\n• me rrezik për dehidrim: shqyrto vetëm {dpp4|DPP-4i}'],
          ['Synimi','Zgjidh HbA1c më të butë kur rrezikon hipoglikemi ose rrëzim, ose kur jetëgjatësia është e shkurtër.'],
          ['Kujdes','Sulfonilureja dhe insulina e rrisin rrezikun për hipoglikemi dhe rrëzim.']],
        refs:['1.5.9','1.11.2','1.19.1','1.19.2','1.19.3','1.31.1','1.31.2']},
      {id:'sickDay',title:'Vjell, ka diarre ose është i dehidruar',short:'Ndale përkohësisht metforminën dhe SGLT2i.',
        more:[
          ['Çka ndalet','• {metformin|metformina}, sepse rritet rreziku për acidozë laktike\n• {sglt2|SGLT2i}, sepse rritet rreziku për {DKA|ketoacidozë}'],
          ['Çka matet','Glukoza dhe {ketones|ketonet} në gjak.\nMe SGLT2i ketonet mund të jenë të larta edhe me glukozë nën 14 mmol/L.'],
          ['Insulina','Mos e ndal pa plan. Doza përshtatet sipas matjeve.'],
          ['Kur rifillohen','Kur ha dhe pi normalisht dhe gjendja është stabile.\nSGLT2i rifillohet kur ketonet janë normale.'],
          ['Para operacionit','SGLT2i ndërpritet për operacion të madh.\nMetformina ndalet për anestezi të përgjithshme, spinale ose epidurale dhe rifillohet jo më herët se 48 orë, kur veshkat janë stabile.']],
        refs:['1.10.1','MHRA · Ketonet gjatë sëmundjes','MHRA · Ketoacidoza me SGLT2','SmPC · Glucophage SR','SmPC · Empagliflozin']},
      {id:'together',title:'Çka nuk jepet bashkë',short:'GLP-1 RA ose GIP/GLP-1 RA nuk jepen me DPP-4i.',
        more:[
          ['Mos i jep bashkë','• {glp1|GLP-1 RA} ose {tirze|GIP/GLP-1 RA} me {dpp4|DPP-4i}\n• {glp1|GLP-1 RA} me {tirze|GIP/GLP-1 RA}'],
          ['Jepi me kujdes','• {sulf|sulfonilure} me insulinë: hipoglikemi\n• {pio|glitazon} me insulinë: mbajtje e lëngjeve dhe insuficiencë kardiake\n• {sglt2|SGLT2i} me diuretikë (indapamid): dehidrim dhe tension i ulët'],
          ['Kur shton bar të ri','Me sulfonilure ose insulinë, shqyrto uljen e dozës së tyre.']],
        refs:['1.24.5','1.24.6','1.29.2','SmPC · Ozempic','SmPC · Mounjaro','SmPC · Pioglitazone','SmPC · Empagliflozin','SmPC · Diamicron MR']},
      {id:'bolusStart',title:'Insulina bazale nuk mjafton',eg:'Insulinë e shpejtë',short:'Shto 4 njësi para vaktit më të madh.',
        more:[
          ['Kur','Glukoza në mëngjes është në synim, por HbA1c mbetet e lartë.\nAtëherë problemi është pas vakteve.'],
          ['Sa','{bolus|Insulinë e shpejtë} 4 njësi, ose 10% e dozës së insulinës bazale, para vaktit më të madh.\nPastaj shto para vakteve të tjera, sipas matjeve.'],
          ['Shembull','Insulina bazale është 30 njësi. 10% e saj është 3 njësi, prandaj mund të fillosh me 3–4 njësi para drekës.'],
          ['Mundësi tjetër','Pacienti nuk mund të injektohet shumë herë? Jep përzierje (NovoMix 30).'],
          ['Kujdes','Nuk ha? Nuk e merr dozën e atij vakti. Insulinën bazale e merr gjithmonë.']],
        refs:['1.33.2','1.34.2','1.35.1','ADA 2026 · Kreu 9','SmPC · NovoRapid']}
    ]},
    day:{title:'Si fillohet insulina? Shembull: pacient me 80 kg',
      say:'Fillo me 10 njësi në ditë dhe rrite ngadalë, derisa glukoza në mëngjes të vijë në synim.',
      signs:['→','→'],
      figures:[
        {id:'startDose',value:'10',unit:'njësi në ditë',short:'fillimi',title:'Fillimi: 10 njësi',
          more:[
            ['Llogaria','0,1–0,2 njësi për kilogram në ditë.\n80 kg × 0,1 = 8 njësi. 80 kg × 0,2 = 16 njësi.\n10 njësi është brenda këtij kufiri dhe është fillimi i zakonshëm.'],
            ['Si jepet','{basal|Insulinë bazale} nën lëkurë, 1 herë në ditë, gjithmonë në të njëjtën orë.'],
            ['Çka vazhdon','Metformina vazhdon.\nSGLT2i mund të vazhdojë për zemrën dhe veshkat.'],
            ['Çka ndalet','Barnat që jepeshin vetëm për glukozën, p.sh. sulfonilureja dhe DPP-4i.'],
            ['Kur duhet më pak','Te i moshuari, i dobëti ose me veshka të dëmtuara fillo nga kufiri i poshtëm.']],
          refs:['ADA 2026 · Kreu 9','Rritja e dozës së insulinës','1.24.2','1.32.2','1.33.1','SmPC · Semglee']},
        {id:'raise',value:'+2',unit:'njësi',short:'1–2 herë në javë',title:'Rritja: 2 njësi njëherësh',
          more:[
            ['Rregulli','Shiko glukozën në mëngjes, para ngrënies.\nËshtë mbi 7,2 mmol/L? Rrite dozën me 2 njësi, 1–2 herë në javë.\nËshtë shumë mbi synim? Mund ta rrisësh me 4 njësi.'],
            ['Shembull','• 10 njësi, glukoza në mëngjes 10 mmol/L: kalo në 12\n• 12 njësi, glukoza në mëngjes 8,5 mmol/L: kalo në 14\n• 14 njësi, glukoza në mëngjes 6,8 mmol/L: mbaje dozën 14'],
            ['Ka hipoglikemi?','Glukoza bie nën 4 mmol/L? Ule dozën 2–4 njësi ose 10%.\nKërko edhe shkakun, p.sh. vakt të kapërcyer.']],
          refs:['Rritja e dozës së insulinës','ADA 2026 · Kreu 9','NHS · Hipoglikemia']},
        {id:'fasting',value:'4,4–7,2',unit:'mmol/L në mëngjes',short:'ndalo rritjen',title:'Synimi: 4,4–7,2 mmol/L në mëngjes',
          more:[
            ['Kur ndalet rritja','Kur glukoza para mëngjesit mbetet 4,4–7,2 mmol/L.\nMat {HbA1c} pas 3–6 muajsh.'],
            ['Glukoza në mëngjes është mirë, por HbA1c jo?','Mos e rrit më insulinën bazale.\nMat glukozën pas vakteve dhe shto {bolus|insulinë të shpejtë} para vaktit më të madh.'],
            ['Synimi për HbA1c','Me insulinë synimi i NICE është 53 mmol/mol (7%).']],
          refs:['Rritja e dozës së insulinës','ADA 2026 · Kreu 9','1.5.1','1.5.7','1.35.1']}
      ]},
    note:'Shembulli tregon si bëhet llogaria. Nuk është dozë për një pacient të caktuar.'
  };

  return {
    id:'ng28',root:'triage',status:'draft',reviewedAt:null,reviewedBy:null,sourceCheckedAt:'2026-12-23',
    population:'Të rritur ≥18 vjeç me diabet tip 2, jashtë shtatzënisë. Vlerësimi fillestar dhe ndjekja ambulatore.',
    localAlignment:'Pa miratim klinik vendor. Nuk u gjet protokoll i Kosovës për diabetin tip 2. Kontrollo listën e rimbursimit dhe protokollet lokale.',
    source:{title:'Type 2 diabetes in adults: management',version:'NICE NG28',url:'https://www.nice.org.uk/guidance/ng28',
      published:'2015-12-02',updated:'2026-02-18',sections:'1.1–1.6, 1.10–1.11, 1.13–1.37 dhe 1.42–1.45. ADA 2026 për diagnozën dhe dozën e insulinës. SmPC për dozat e barnave. NHS, MHRA dhe JBDS për urgjencat. NG19 për këmbën, NG203 për veshkat dhe NG238 për lipidet.'},
    recommendation:page,links,chapters,nodes,edges,classes,meds,terms,
    sheet:{flow,caption,dosing,examples:['metformin','sglt2','dpp4','sulf','pio','glp1','tirze','basal','bolus'],
      heads:{},
      medsTitle:'Të gjitha barnat dhe dozat',
      medsIntro:'Doza fillestare për të rritur me veshka të mira. Prek barin për maksimumin, veshkat, kundërindikacionet dhe produktet në Kosovë.',
      note:'Dozat vlejnë vetëm për të rritur jashtë shtatzënisë. Kontrollo eGFR para se të zgjedhësh dozën.',noteSource:'NICE NG28'}
  };
});
